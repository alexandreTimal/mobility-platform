# API REST (`/api/v1`) — catalogue, fiches, vœux

Contrôle des endpoints de l'issue **#14**. Le contrat est défini en **Zod** dans
`packages/shared/src/api` (AD-2) ; la spécification **OpenAPI 3.1 est générée** depuis ces
schémas (jamais écrite à la main) et servie par `GET /api/v1/openapi.json`.

## Général

- Base : `/api/v1` (route handlers Next.js, AD-3). Une route n'a pas de logique métier :
  elle authentifie, valide l'entrée, appelle **un cas d'usage** (`apps/web/server/use-cases/`),
  puis sérialise une sortie validée (AD-2).
- Authentification : Supabase Auth (AD-5). Cookie de session (web) ou `Authorization: Bearer`
  (mobile). Le rôle est lu en base (`profiles`), jamais depuis le client. L'identifiant
  d'étudiant vient du profil lié au compte, jamais du corps/URL.
- Erreurs : toujours `{ "error": { "code", "message" (français), "details"? } }` (AD-2,
  conventions). Codes : `UNAUTHORIZED`, `FORBIDDEN`, `INVALID_ORIGIN`, `VALIDATION_ERROR`,
  `NOT_FOUND`, `INTERNAL_ERROR`, `WISH_VERSION_CONFLICT`, `WISHES_CLOSED`.
- Validation Zod aux frontières : entrée **et** sortie. Une erreur de validation répond
  `422 VALIDATION_ERROR` ; un refus d'autorisation `401`/`403`/`403 INVALID_ORIGIN`
  (CSRF sur requête mutante par cookie).
- Champs de fiche (`seats`, `minGpa`, `minEnglishLevel`, `teachingLanguages`,
  `durationMonths`, `period`, `tuitionFeesEur`, `description`, `costOfLiving`) sont
  `null` tant que l'issue **#12** n'a pas rempli `data/` ; le contrat les prévoit
  nullable.

## Catalogue — `GET /api/v1/destinations`

Publique. Filtres (tous optionnels) et pagination :

| Paramètre | Type | Description |
|-----------|------|-------------|
| `continent` | enum | `europe`, `asia`, `north-america`, `africa`, `south-america`, `oceania` |
| `country` | string | sous-chaîne insensible à la casse du pays |
| `countryCode` | string | code ISO 3166-1 alpha-2 (`^[A-Z]{2}$`) |
| `language` | string | langue d'enseignement (tableau `teachingLanguages`) ; efficace après #12 |
| `englishLevel` | `A2\|B1\|B2\|C1\|C2` | destinations accessibles avec ce niveau (seuil nul ou ≤) |
| `maxCostOfLiving` | int ≥ 0 | coût de la vie mensuel ≤ valeur ; exclut les `null` |
| `limit` | int 1..100 | défaut `50` |
| `offset` | int ≥ 0 | défaut `0` |

Réponse `200` :

```json
{
  "items": [ { "id": "uuid", "slug": "...", "name": "...", "countryCode": "FR", "continent": "europe", "ranking": { "...": "..." } } ],
  "total": 100,
  "limit": 50,
  "offset": 0
}
```

`422` si un filtre est invalide.

## Fiche — `GET /api/v1/destinations/{slug}`

Publique. Réponse `200` : fiche complète (identité réelle + colonnes de fiche nullable,
voir ci-dessus). `404 NOT_FOUND` si le slug n'existe pas.

## Vœux — `GET /api/v1/me/wishes` et `PUT /api/v1/me/wishes`

Rôle **student** obligatoire. Le CRUD est exposé en **lecture (GET) + remplacement
atomique (PUT)** : AD-9 impose un seul chemin d'écriture par entité, pas de
POST/PATCH/DELETE par vœu.

### `GET /api/v1/me/wishes`

Réponse `200` : la liste ordonnée + la version courante (pour `If-Match`).

```json
{ "version": 3, "wishes": [ { "id": "uuid-vœu", "rank": 1, "destination": { "slug": "...", "...": "..." } } ] }
```

`401` sans session ; `403` si le compte n'est pas un étudiant ; `404` si aucun profil
étudiant n'est associé.

### `PUT /api/v1/me/wishes`

Corps : `{ "destinationSlugs": string[] }` — **1 à 5 slugs ordonnés** (l'ordre = rangs 1..n).
Contraintes (API, modele-donnees.md) : 1..5 vœux, slugs non vides et **distincts**,
destinations existantes. Le rang est attribué par l'API (contigu 1..n par construction).

En-tête obligatoire : **`If-Match`** = version courante (`wishes_version`), entier ≥ 1.

Résolution (AD-16 puis AD-9) :
1. campagne ≠ `open` → **`409 WISHES_CLOSED`** (les vœux ne sont modifiables qu'à `open`) ;
2. `If-Match` ≠ version courante → **`409 WISH_VERSION_CONFLICT`** (indice
   `details.currentVersion`) ;
3. sinon, transaction : suppression des anciens vœux, insertion des nouveaux (rangs 1..n),
   incrément de `wishes_version` ; réponse `200` avec la nouvelle liste et la nouvelle version.

Autres cas : `422` si la liste est invalide (>5, doublon, slug vide) ou si un slug
n'existe pas (`details.unknownSlugs`) ; `404` si aucun profil étudiant ; `401`/`403`
/ `403 INVALID_ORIGIN` (CSRF sur requête mutante par cookie).

Exemple :

```
PUT /api/v1/me/wishes
If-Match: 3
Content-Type: application/json

{ "destinationSlugs": ["univ-paris", "univ-saclay", "nus"] }
```

→ `200` `{ "version": 4, "wishes": [ ... ] }`

## Spécification OpenAPI

Le document est **généré** depuis les schémas Zod (`packages/shared/src/api/openapi.ts`,
basé sur `z.toJSONSchema`) et servi par `GET /api/v1/openapi.json`.

Pour produire l'artefact statique (à partir de l'app lancée), générer via le service —
pas de saisie manuelle :

```bash
curl -s http://localhost:3000/api/v1/openapi.json > docs/api/openapi.json
```

## Dépendances et hors périmètre

- Le catalogue filtre les colonnes de fiche (`englishLevel`, `maxCostOfLiving`,
  `language`) qui sont `null` avant **#12** : les filtres renvoient alors moins de
  résultats (celui qui a des données). Le contrat reste valide.
- L'ouverture/fermeture de la campagne passe par l'espace administrateur (**#24/#58**)
  ; cette API ne lit que l'état (`open` → écritures autorisées).
- Le moteur d'affectation (**#21/#22/#58**) et les exécutions sont hors périmètre de #14.
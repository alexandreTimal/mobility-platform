# Modèle de données et dictionnaire des champs

Ce document décrit toutes les entités de la base (Postgres, via Supabase) et chacun de leurs champs. Il complète les règles de l'[architecture](architecture.md), en particulier AD-4 (RLS), AD-8 (critères et configurations), AD-9 (qui écrit quoi), AD-10 (données sourcées), AD-15 (tri stable) et AD-16 (campagne).

- **Source de vérité du schéma** : `packages/db/src/schema/` (Drizzle). Les migrations SQL de `packages/db/migrations/` en sont **générées** (`pnpm db:generate`) : jamais écrites à la main (AD-12).
- **Tout changement de schéma met ce document à jour dans la même PR.**

## Conventions

| Sujet | Règle |
|---|---|
| Nommage | Tables et colonnes en `snake_case` en base, `camelCase` en TypeScript (`casing: 'snake_case'`) |
| Identifiants | `id` : `uuid` généré par Postgres (`gen_random_uuid()`). Il n'est jamais utilisé pour trier (AD-15) |
| Clés naturelles | `destinations.slug`, `students.external_id`, `criteria.key` : `not null unique`. Toutes trois sont **immuables** : `slug` et `external_id` servent au tri et aux instantanés du moteur, `criteria.key` est référencée par les configurations |
| Dates | `timestamptz` (UTC). Chaque table a `created_at` (insertion) et `updated_at` (dernière modification). Le seed ne change `updated_at` que si l'une des valeurs qu'il fournit change ; les autres écrivains (API) le mettent à jour par Drizzle (`$onUpdate`) à chaque `update` |
| RLS | Activé sur **chaque** table, **aucune** politique pour `anon` ni `authenticated` (AD-4) : seul le serveur, connecté en propriétaire, lit et écrit. Pas de `FORCE ROW LEVEL SECURITY`. Un test automatique (`schema.test.ts`) vérifie chaque table exportée, y compris les futures |
| Bornes | Les bornes des valeurs (GPA, scores, rangs, places) sont des contraintes `check` : la base refuse une valeur hors bornes, quel que soit l'écrivain |

## Diagramme entité-association

Les relations marquées d'un numéro d'issue (#13, #58) ou « mobile » concernent des tables **documentées mais pas encore créées** : voir [Tables à venir](#tables-à-venir).

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : "a un profil"
  PROFILES |o--o| STUDENTS : "représente (rôle student)"
  STUDENTS ||--o{ WISHES : "classe (1 à 5)"
  DESTINATIONS ||--o{ WISHES : "est visée par"
  DESTINATIONS ||--o{ PHOTOS : "illustrée par (#13)"
  CRITERIA ||..o{ STUDENTS : "colonne ou attributes[key]"
  CAMPAIGNS ||--o{ RUNS : "contient (#58)"
  CONFIG_VERSIONS ||--o{ RUNS : "utilisée par (#58)"
  RUNS ||--|| RUN_SNAPSHOTS : "fige son entrée (#58)"
  RUNS ||--o{ ASSIGNMENTS : "produit (#58)"
  STUDENTS ||--o{ ASSIGNMENTS : "reçoit (#58)"
  DESTINATIONS ||--o{ ASSIGNMENTS : "accueille (#58)"
  PROFILES ||--o{ PUSH_TOKENS : "enregistre (mobile)"

  DESTINATIONS {
    uuid id PK
    text slug UK "immuable"
    text name
    continent continent
    int seats "fictif"
    numeric min_gpa "fictif"
  }
  STUDENTS {
    uuid id PK
    text external_id UK "immuable"
    numeric gpa
    english_test english_test
    numeric english_score
    int associative_score
    jsonb attributes
    int wishes_version
  }
  WISHES {
    uuid id PK
    uuid student_id FK
    uuid destination_id FK
    smallint rank "1 à 5"
  }
  CRITERIA {
    uuid id PK
    text key UK
    criterion_source source
    bool is_system
  }
  CAMPAIGNS {
    uuid id PK
    campaign_state state
    bool is_active "une seule à true"
  }
  PROFILES {
    uuid id PK "= auth.users.id"
    user_role role
    uuid student_id FK "si rôle student"
  }
```

## Légende du dictionnaire

| Colonne | Signification |
|---|---|
| **Nature** | **Réel** : donnée vraie et sourcée (AD-10). **Fictif** : inventé de façon cohérente (projet pédagogique). **Technique** : propre à l'application |
| **Source** | D'où vient la valeur : `data/raw` (et son champ `sources`), générateur (`packages/generator`), base, administrateur… |
| **Écrit par** | Le seul chemin d'écriture (AD-9) |

## Types énumérés

| Type Postgres | Valeurs | Utilisé par |
|---|---|---|
| `continent` | `europe`, `asia`, `north-america`, `africa`, `south-america`, `oceania` | `destinations.continent` |
| `cefr_level` | `A2`, `B1`, `B2`, `C1`, `C2` (CECRL) | `destinations.min_english_level` |
| `exchange_period` | `S1` (premier semestre), `S2` (second semestre), `year` (année complète) | `destinations.period` |
| `english_test` | `TOEIC`, `IELTS` | `students.english_test` |
| `criterion_source` | `column` (colonne de `students`), `attribute` (clé de `students.attributes`) | `criteria.source` |
| `campaign_state` | `draft`, `open`, `closed`, `published` | `campaigns.state` |
| `user_role` | `student`, `admin` | `profiles.role` |

## `destinations`

Les 100 universités partenaires : identité **réelle** (data/raw, issue #9), partenariat et conditions **fictifs**. Écrite **uniquement par le seed** depuis `data/` (AD-9, AD-10) ; l'API ne fait que lire. `updated_at` sert aussi au mobile pour invalider son cache hors connexion du catalogue.

Les colonnes de la fiche (#12) viennent de `data/` par le mapping du seed (`packages/db/src/seed-data.ts`), jamais de l'API. Les conditions d'accès et les infos pratiques, fictives, sont calculées par `pnpm data:fiches` ([règle](../../data/README.md#champs-fictifs)) et toujours renseignées. Le descriptif, les langues et le coût de la vie, réels, valent `null` pour une destination dont le lot n'est pas encore collecté.

| Champ | Type | Contrainte | Nature | Source | Écrit par |
|---|---|---|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` | Technique | base | base |
| `slug` | `text` | `not null`, unique, **immuable** | Technique | `data/raw` : `id` | seed |
| `name` | `text` | `not null` | Réel | `data/raw` : `name` (`sources.identity`) | seed |
| `name_local` | `text` | nullable : `null` quand le nom local est identique à `name` (pas une donnée manquante) | Réel | `data/raw` : `name_local` (`sources.identity`) | seed |
| `city` | `text` | `not null` | Réel | `data/raw` : `city` (`sources.identity`) | seed |
| `country` | `text` | `not null` | Réel | `data/raw` : `country` (`sources.identity`) | seed |
| `country_code` | `text` | `not null`, `^[A-Z]{2}$` (ISO 3166-1 alpha-2) | Réel | `data/raw` : `country_code` | seed |
| `continent` | `continent` | `not null` | Réel | `data/raw` : fichier du continent | seed |
| `latitude` | `double precision` | `not null`, entre -90 et 90 | Réel | `data/raw` (`sources.coordinates`) | seed |
| `longitude` | `double precision` | `not null`, entre -180 et 180 | Réel | `data/raw` (`sources.coordinates`) | seed |
| `wikidata_id` | `text` | `not null`, unique | Réel | `data/raw` : `wikidata_id` | seed |
| `website` | `text` | `not null` | Réel | `data/raw` (`sources.website`) | seed |
| `ranking` | `jsonb` | `not null` ; objet `{name, rank, tied, status, the_name, source}` (format de [`data/README.md`](../../data/README.md#classement)) | Réel | THE World University Rankings 2027 (`ranking.source`) | seed |
| `engineering_programs` | `text` | `not null`, ≤ 300 caractères (validé à la lecture de `data/`) | Réel (résumé rédigé par nous) | `data/raw` (`sources.engineering_programs`) | seed |
| `sources` | `jsonb` | `not null` ; URL par donnée réelle (`identity`, `coordinates`, `website`, `engineering_programs`, et pour la fiche `description` (tableau) et `teaching_languages`) | Réel | `data/raw` : `sources` | seed |
| `notes` | `text` | nullable | Réel (précision ou doute) | `data/raw` : `notes` | seed |
| `seats` | `integer` | nullable, `> 0` (toujours renseigné par le seed) | Fictif (cohérent avec la sélectivité) | `pnpm data:fiches` | seed |
| `min_gpa` | `numeric(3,2)` | nullable, entre 0 et 4 | Fictif | `pnpm data:fiches` | seed |
| `min_english_level` | `cefr_level` | nullable | Fictif | `pnpm data:fiches` | seed |
| `teaching_languages` | `text[]` | nullable ; codes ISO 639-1, langue principale d'abord | Réel | `data/raw` (`sources.teaching_languages`) | seed |
| `duration_months` | `integer` | nullable, `> 0` | Fictif | `pnpm data:fiches` | seed |
| `period` | `exchange_period` | nullable | Fictif | `pnpm data:fiches` | seed |
| `tuition_fees_eur` | `integer` | nullable, `>= 0` (0 : exonéré en échange) | Fictif | `pnpm data:fiches` | seed |
| `description` | `text` | nullable ; 80 à 120 mots | Réel (rédigé par nous, sourcé) | `data/raw` (`sources.description`) | seed |
| `cost_of_living` | `jsonb` | nullable ; `{housing_eur, food_eur, transport_eur, total_monthly_eur, original, fx_rate, source, source_type, retrieved_on}` (montants mensuels en €, un poste absent de la source vaut `null` ; [format](../../data/README.md#fiche-complète-12)) | Réel (estimation sourcée) | `data/raw`, URL dans `source` | seed |
| `created_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | base |
| `updated_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | seed (si une valeur change) |

Le seed **ne supprime jamais** de destination : une destination présente en base mais absente de `data/` arrête le seed avant toute écriture (`DestinationsError` qui la nomme). La clé étrangère `wishes.destination_id` est en `restrict` pour la même raison.

## `students`

Les 1 000 étudiants fictifs de 4e année, produits par [`packages/generator`](../../packages/generator/README.md) (graine `2026`, scénario `reference`). **Tout est fictif**, aucune donnée personnelle réelle. Écrite par le seed (AD-9) ; l'administrateur saisit ensuite les valeurs des critères ajoutés (`attributes`) via l'API.

| Champ | Type | Contrainte | Nature | Source | Écrit par |
|---|---|---|---|---|---|
| `id` | `uuid` | PK | Technique | base | base |
| `external_id` | `text` | `not null`, unique, **immuable** (`etu-0001`…) | Technique | générateur : `id` | seed |
| `first_name` | `text` | `not null` | Fictif | générateur (liste de prénoms courants) | seed |
| `last_name` | `text` | `not null` | Fictif | générateur (liste de noms courants) | seed |
| `email` | `text` | `not null`, unique, domaine réservé `@etudiants.example` | Fictif | générateur | seed |
| `gpa` | `numeric(3,2)` | `not null`, entre 0 et 4 | Fictif | générateur (loi normale tronquée) | seed |
| `english_test` | `english_test` | `not null` | Fictif | générateur | seed |
| `english_score` | `numeric(4,1)` | `not null` ; TOEIC : entier de 10 à 990 ; IELTS : de 0 à 9 par pas de 0,5 | Fictif | générateur | seed |
| `associative_score` | `integer` | `not null`, entre 0 et 100 | Fictif | générateur (loi bêta) | seed |
| `attributes` | `jsonb` | `not null`, objet, défaut `{}` ; valeurs des critères `source = attribute`, indexées par `criteria.key` | Fictif | administrateur | seed (`{}` à l'insertion seulement), puis administrateur via `/api/v1/admin/...` |
| `wishes_version` | `integer` | `not null`, `>= 1`, défaut 1 | Technique | base | seed (1 à l'insertion seulement), puis API (incrémentée à chaque `PUT /api/v1/me/wishes`, contrôlée par `If-Match`) |
| `created_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | base |
| `updated_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | seed (si une valeur change), API (`$onUpdate`) |

Le score d'anglais est stocké **brut** ; sa conversion en niveau CECRL est faite par une seule fonction du moteur (AD-15).

## `wishes`

Les vœux ordonnés d'un étudiant (5 au plus, destinations distinctes). Pas de `campaign_id` : il n'existe qu'une campagne (AD-16) ; une seconde campagne demanderait une migration.

| Champ | Type | Contrainte | Nature | Source | Écrit par |
|---|---|---|---|---|---|
| `id` | `uuid` | PK | Technique | base | base |
| `student_id` | `uuid` | `not null`, FK `students.id` **en cascade** | Technique | base | seed, API |
| `destination_id` | `uuid` | `not null`, FK `destinations.id` **en `restrict`**, indexée | Technique | base | seed, API |
| `rank` | `smallint` | `not null`, entre 1 et 5 ; unique par étudiant | Fictif (vœux initiaux) puis saisi par l'étudiant | générateur, puis étudiant | seed (vœux initiaux), puis l'étudiant via `PUT /api/v1/me/wishes` (campagne `open`) |
| `created_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | base |
| `updated_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | seed (insertion), API (`$onUpdate`) |

Contraintes de table : `unique(student_id, rank)`, `unique(student_id, destination_id)`. La **contiguïté** des rangs (1, 2, 3… sans trou) n'est pas une contrainte de base : elle est vérifiée par l'API (#14), qui remplace toujours la liste entière.

## `criteria`

Catalogue des critères utilisables par les configurations du moteur (AD-8). Ajouter un critère (projet personnel, absences…) revient à ajouter une ligne `source = attribute`, puis des valeurs dans `students.attributes` : **sans modifier le code**. Le format détaillé d'un critère dans une configuration est défini par #21.

| Champ | Type | Contrainte | Nature | Source | Écrit par |
|---|---|---|---|---|---|
| `id` | `uuid` | PK | Technique | base | base |
| `key` | `text` | `not null`, unique ; nom de colonne de `students` (`column`) ou clé de `attributes` (`attribute`) | Technique | seed ou administrateur | seed (critères système), administrateur |
| `label` | `text` | `not null` | Technique (libellé affiché) | seed ou administrateur | seed, administrateur |
| `description` | `text` | nullable | Technique | seed ou administrateur | seed, administrateur |
| `source` | `criterion_source` | `not null` | Technique | — | seed, administrateur |
| `is_system` | `boolean` | `not null`, défaut `false` ; `true` : critère du sujet, non modifiable par l'API (appliqué par #21) | Technique | — | seed |
| `created_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | base |
| `updated_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | seed (si une valeur change), administrateur (`$onUpdate`) |

Critères système écrits par le seed (`source = column`, `is_system = true`) : `gpa`, `english_score` (le test est dans `english_test`), `associative_score`.

## `campaigns`

La campagne de vœux et son cycle de vie (AD-16). Une seule campagne active (index unique partiel `campaigns_single_active` sur `is_active` `where is_active`).

| Champ | Type | Contrainte | Nature | Source | Écrit par |
|---|---|---|---|---|---|
| `id` | `uuid` | PK | Technique | base | base |
| `name` | `text` | `not null` | Technique | seed (nom par défaut), puis administrateur | seed (insertion), administrateur |
| `state` | `campaign_state` | `not null`, défaut `draft` ; ne fait qu'avancer `draft → open → closed → published` (vérifié par l'API) | Technique | — | seed (insertion), puis administrateur via `/api/v1/admin/campaign` |
| `is_active` | `boolean` | `not null`, défaut `true` ; une seule ligne à `true` | Technique | — | seed (insertion), administrateur |
| `created_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | base |
| `updated_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | seed (insertion), administrateur (`$onUpdate`) |

Le seed insère une campagne `draft` **uniquement si aucune n'existe** et ne modifie jamais son état.

## `profiles`

Le profil applicatif d'un compte Supabase Auth : son rôle et, pour un étudiant, la ligne `students` qu'il représente. Le rôle est **toujours lu ici**, jamais depuis le client (AD-5).

| Champ | Type | Contrainte | Nature | Source | Écrit par |
|---|---|---|---|---|---|
| `id` | `uuid` | PK, FK `auth.users.id` **en cascade** | Technique | Supabase Auth | seed (comptes de démo, #11) |
| `role` | `user_role` | `not null` | Technique | — | seed (#11) |
| `student_id` | `uuid` | nullable, unique, FK `students.id` **en `restrict`** | Technique | — | seed (#11) |
| `created_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | base |
| `updated_at` | `timestamptz` | `not null`, défaut `now()` | Technique | base | seed (#11) |

Contrainte de cohérence : `(role = 'student') = (student_id is not null)` (un administrateur n'a pas d'étudiant, un étudiant en a exactement un). La table existe dès #8, les comptes de démo arrivent avec #11.

## Tables à venir

Documentées ici pour fixer le modèle ; **non créées** par #8.

| Table | Issue | Contenu prévu | Écrit par |
|---|---|---|---|
| `photos` | #13 | Photos d'une destination : URL, auteur, licence, URL de la source, texte alternatif (réel, sous licence libre, AD-10) | seed, depuis `data/` |
| `config_versions` | #58 (format : #21) | Version **immuable** d'une configuration : numéro, document JSON validé par Zod (pondérations, seuils, bonus, départages), auteur, date | administrateur |
| `runs` | #58 | Exécution d'affectation : campagne, version de configuration, algorithme, graine, empreinte de l'instantané, durée, date de publication éventuelle (une seule exécution publiée, AD-16) | administrateur, via le moteur |
| `run_snapshots` | #58 (format : #21, #22) | Instantané immuable de toute l'entrée (étudiants et attributs, vœux, destinations avec places et seuils), trié par `slug` / `external_id` ; rejouer = relancer le moteur sur cet instantané (AD-8) | administrateur, via le moteur |
| `assignments` | #58 | Résultat par étudiant : destination obtenue (ou aucune), rang du vœu, explications (`Explanation`, AD-7) | administrateur, via le moteur |
| `push_tokens` | mobile | Jetons de notification d'un appareil, rattachés au profil | l'étudiant, `PUT /api/v1/me/push-tokens` |

Chacune aura RLS activé sans politique : le test `schema.test.ts` le vérifiera automatiquement dès son ajout au schéma.

## Seed

`pnpm db:seed` (`packages/db/src/seed.ts`, écritures dans `seed-run.ts`, logique pure dans `seed-data.ts`) peut tourner sur une base qui a déjà vécu (preview, production). Toutes les validations sont faites avant la première écriture, puis tout s'écrit dans **une seule transaction**. Il ne supprime jamais rien.

| Entité | Règle d'écriture |
|---|---|
| `destinations` | Upsert sur `slug`. `data/` fait foi pour les seules colonnes qu'il fournit ; une ligne n'est réécrite que si une valeur change |
| `students` | Upsert sur `external_id`. Le générateur fait foi pour ses colonnes ; `attributes` et `wishes_version` ne sont renseignés qu'à l'insertion |
| `criteria` (système) | Upsert sur `key` |
| `wishes` | Vœux initiaux insérés **uniquement pour un étudiant qui n'en a aucun et dont `wishes_version` vaut 1** : un étudiant qui a vidé sa liste via l'API (version incrémentée) ne retrouve pas ses vœux générés |
| `campaigns` | Insérée **uniquement si aucune n'existe** ; état jamais modifié |

Le seed échoue (sortie ≠ 0, aucune écriture) si `data/raw` est invalide (dont un continent manquant), si une destination présente en base a disparu de `data/`, ou si un vœu généré vise un slug inconnu.

Sur une base vide, il produit 100 destinations, 1 000 étudiants, 5 000 vœux, 3 critères système et une campagne `draft`. Relancé, il produit les mêmes comptes.

La graine (`2026`), le scénario et le nombre d'étudiants sont figés : la liste des `external_id` ne change pas d'un passage à l'autre. Un étudiant présent en base mais absent du générateur ne serait ni signalé ni supprimé (contrairement à une destination retirée de `data/`).

Ces règles et les contraintes de la base sont vérifiées par `seed-run.int.test.ts` sur la base locale, dans des transactions annulées (aucune trace laissée). Sans base joignable, ces tests sont ignorés et le signalent dans leur titre.

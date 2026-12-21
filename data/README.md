# Jeu de données — destinations

Ce dossier contient les 100 universités partenaires (réelles) de l'école fictive. Les **partenariats sont fictifs** ; les informations d'identité sont réelles et sourcées. La méthode de collecte est décrite dans [`docs/donnees/collecte-destinations.md`](../docs/donnees/collecte-destinations.md).

## Arborescence

| Chemin | Contenu |
|---|---|
| `raw/<continent>.json` | Fiches des universités, un fichier par continent : identité (#9) et fiche complète (#12) |

## Répartition par continent

| Continent | Code | Nombre |
|---|---|---|
| Europe | `europe` | 40 |
| Asie | `asia` | 20 |
| Amérique du Nord | `north-america` | 14 |
| Afrique | `africa` | 10 |
| Amérique du Sud | `south-america` | 10 |
| Océanie | `oceania` | 6 |

## Format d'une entrée : identité

Chaque fichier `raw/<continent>.json` est un tableau d'objets :

```json
{
  "id": "tu-delft",
  "name": "Delft University of Technology",
  "name_local": "Technische Universiteit Delft",
  "city": "Delft",
  "country": "Pays-Bas",
  "country_code": "NL",
  "continent": "europe",
  "latitude": 52.0017,
  "longitude": 4.3725,
  "wikidata_id": "Q752663",
  "website": "https://www.tudelft.nl/en",
  "ranking": {
    "name": "THE World University Rankings 2027",
    "rank": "50",
    "tied": false,
    "status": "ranked",
    "the_name": "Delft University of Technology",
    "source": "https://www.timeshighereducation.com/world-university-rankings/delft-university-technology"
  },
  "engineering_programs": "<résumé en français>",
  "sources": {
    "identity": "https://www.wikidata.org/wiki/Q752663",
    "coordinates": "https://www.wikidata.org/wiki/Q752663#P625",
    "website": "https://www.wikidata.org/wiki/Q752663#P856",
    "engineering_programs": "<URL de la page consultée>"
  },
  "notes": null
}
```

| Champ | Règle |
|---|---|
| `id` | Slug unique en minuscules (`a-z0-9-`) |
| `name` | Nom officiel actuel en anglais (ou nom usuel international) |
| `name_local` | Nom dans la langue locale, `null` s'il est identique |
| `city` | Ville (ou commune) du campus retenu, nom usuel français s'il existe |
| `country` / `country_code` | Nom du pays en français / code ISO 3166-1 alpha-2 |
| `latitude` / `longitude` | Degrés décimaux (WGS 84, 4 décimales) du **campus où sont dispensés les enseignements d'ingénierie** |
| `wikidata_id` | Identifiant Wikidata de l'université |
| `website` | Page d'accueil officielle |
| `ranking` | Classement **THE World University Rankings 2027** pour les 100 entrées (voir ci-dessous) |
| `engineering_programs` | Résumé en français (≤ 300 caractères) des domaines ingénierie/informatique, rédigé d'après la page citée |
| `sources` | URL vérifiables pour chaque donnée réelle |
| `notes` | Précisions utiles (campus, fusion, multicampus…) ou doute restant ; `null` sinon |

### Classement

Une seule source pour les 100 universités, afin que les rangs soient comparables (ils servent à calibrer la sélectivité fictive) : la table officielle du **THE World University Rankings 2027**.

| Champ | Contenu |
|---|---|
| `rank` | Rang en texte, sans le `=` d'ex aequo (`"50"`, `"601-650"`, `"2001+"`) ; `null` si `status` vaut `reporter` |
| `tied` | `true` si THE indique un ex aequo (`=106`) |
| `status` | `ranked` (classée) ou `reporter` (évaluée par THE mais non classée, faute de remplir les critères) |
| `the_name` | Nom de l'établissement dans la table THE (peut différer de `name`) |
| `source` | Page de l'établissement sur le site THE |

Aucun champ réel n'est inventé : en cas de doute, la valeur est `null` et le doute est expliqué dans `notes`.

## Fiche complète (#12)

Chaque entrée porte aussi les champs de sa fiche. Les champs **réels** sont collectés par lots de continent ; ils restent facultatifs tant que la collecte est en cours ([plan](../docs/plans/2026-12-21-fiches-universites-plan.md)).

| Champ | Nature | Règle |
|---|---|---|
| `description` | Réel, rédigé par nous | 80 à 120 mots en français : l'université, ses points forts en ingénierie, la ville et la vie étudiante. Sources dans `sources.description` (tableau d'URL) |
| `teaching_languages` | Réel | Codes ISO 639-1 des langues des cours ouverts aux étudiants en échange, langue principale d'abord (`["en", "nl"]`). Source dans `sources.teaching_languages` |
| `cost_of_living` | Réel, estimation sourcée | Voir ci-dessous |
| `seats`, `min_gpa`, `min_english_level`, `duration_months`, `period`, `tuition_fees_eur` | **Fictif** | Écrits par `pnpm data:fiches`, jamais à la main (voir ci-dessous) |

Coût de la vie, montants mensuels en euros arrondis à l'unité :

```json
{
  "housing_eur": 900,
  "food_eur": 350,
  "transport_eur": null,
  "total_monthly_eur": 1400,
  "original": { "currency": "EUR", "total_monthly": 1400 },
  "fx_rate": null,
  "source": "<URL de la page consultée>",
  "source_type": "university",
  "retrieved_on": "2026-12-21"
}
```

- Un poste que la source ne donne pas vaut `null` ; le total est celui de la source.
- `original` garde le total dans la devise de la source ; `fx_rate` donne le taux utilisé, ou `null` si la source est en euros : taux de référence de la BCE du 1er décembre 2026, ou, pour les devises que la BCE ne publie pas, taux comptable mensuel InforEuro de la Commission européenne pour décembre 2026.
- `source_type` : `university` quand l'université publie un budget (on retient la colocation, milieu des fourchettes, tarifs hebdomadaires ramenés au mois par × 52/12) ; sinon `government`, le minimum annuel officiel exigé pour le visa étudiant, ramené au mois (un total sans détail par poste, identique pour tout le pays).
- `cost_of_living` vaut `null` quand aucune source officielle récente n'existe ; la raison est dans `notes`. Les agrégateurs (Numbeo, Expatistan) ne sont pas utilisés : leurs conditions interdisent la collecte automatisée.
- Le détail du calcul (scénario retenu, conversion) est consigné dans `notes`.

### Champs fictifs

`pnpm data:fiches` calcule les conditions d'accès et les infos pratiques à partir du rang THE (`packages/generator/src/conditions.ts`) et les écrit dans `raw/*.json`. La commande est idempotente ; on la relance après chaque lot, car l'exigence d'anglais baisse d'un cran (sans descendre sous B1) quand l'anglais n'est pas langue d'enseignement. `pnpm test` échoue si les fichiers ne sont pas à jour.

| Palier | Rang THE | Places | GPA min | Anglais min | Période |
|---|---|---|---|---|---|
| A | ≤ 100 | 2 à 4 | 3,4 | C1 | semestre |
| B | 101 à 300 | 5 à 7 | 3,0 | B2 | semestre |
| C | 301 à 800 | 8 à 11 | 2,6 | B2 | semestre |
| D | au-delà, ou non classée | 12 à 14 | 2,2 | B1 | semestre, ou année pour un tiers |

Le rang d'une tranche est son milieu (`601-650` donne 625,5) ; une université non classée compte pour 1 500. Les places et la période varient selon un hash de l'`id` : le résultat est reproductible. Une période d'un semestre (`S1` ou `S2`) dure 5 mois, une année 10 mois. Les frais valent 0 : en échange, l'étudiant reste inscrit dans son école. Total actuel : 888 places pour 1 000 étudiants.

## Validation

Le format ci-dessus est vérifié par un schéma Zod, dans [`packages/db/src/destinations.ts`](../packages/db/src/destinations.ts) (`loadDestinations`, que le seed utilisera). `pnpm test` le lance sur les fichiers réels. Il vérifie :

- le nombre d'universités par continent, et que chaque université est dans le fichier de son continent ;
- le type et le format de chaque champ ; un champ inconnu est refusé ;
- le classement : THE 2027, rang sans `=`, rang absent si et seulement si `status` vaut `reporter` ;
- la présence d'une URL de source pour l'identité, les coordonnées, le site et les domaines d'ingénierie ;
- l'unicité des `id` et des `wikidata_id` ;
- pour la fiche : longueur du descriptif, codes de langue, format du coût de la vie (`fx_rate` absent si et seulement si la devise est l'euro), valeurs permises des champs fictifs.

Ce test ne vérifie pas que les valeurs sont justes. Ce contrôle a été fait à la collecte (voir la méthode).

## En base

Le seed (`pnpm db:seed`) charge ces fichiers dans la table `destinations`. La correspondance champ par champ et le caractère réel ou fictif de chaque colonne sont décrits dans le [dictionnaire des champs](../docs/technique/modele-donnees.md#destinations).

# Moteur de règles

Le moteur de règles (`packages/engine`) transforme une **configuration** réglée par l'administrateur en **scores** et en **éligibilités**, que les algorithmes d'affectation ([Gale-Shapley](algorithmes.md) et les suivants) consomment. Il est fait de fonctions pures (AD-6) et définit en un seul endroit l'éligibilité, le score et l'ordre des candidats (AD-15).

```mermaid
flowchart LR
  config[Configuration JSON] --> build[buildAssignmentInput]
  etu[Étudiants + attributs] --> build
  dest[Destinations] --> build
  build -- "score, inéligibilité, départage<br/>par vœu" --> algo[Algorithme<br/>galeShapley]
  algo --> res[Résultat + explications]
```

## La configuration

Un document JSON, validé par `ruleConfigSchema` (`packages/shared/src/rules.ts`). Une version enregistrée n'est jamais modifiée : l'éditer crée une nouvelle version (AD-8, stockage dans #58). Exemple complet : [`exemples/regles-exemple.json`](exemples/regles-exemple.json), vérifié par un test.

| Bloc | Rôle | Champs |
|---|---|---|
| `criteria` | Le score : somme pondérée de critères | `key`, `weight` (> 0, relatif), `min`, `max`, `direction` (`higher` par défaut, ou `lower`), `missing` |
| `thresholds` | Seuils éliminatoires globaux (en plus de ceux de la destination) | `key`, `min`, `missing` |
| `bonuses` | Points ajoutés au score si la valeur est égale à `equals` | `key`, `equals` (nombre ou booléen), `points` |
| `tiebreakers` | Départages à score égal, dans l'ordre | `key`, `direction`, `missing` |

- `key` désigne une ligne du **catalogue de critères** (table `criteria`, voir le [modèle de données](modele-donnees.md)).
- Les poids sont **relatifs** : `60 / 25 / 15` et `6 / 2,5 / 1,5` donnent les mêmes scores.
- `min` et `max` ramènent la valeur dans [0, 1] ; une valeur hors intervalle est bornée. Les critères système ont des bornes par défaut : `gpa` 0 à 4, `english_score` 1 à 6 (rang CECRL), `associative_score` 0 à 100.
- `direction: "lower"` inverse l'échelle (moins d'absences = meilleur score).
- `missing` est la valeur utilisée quand l'étudiant n'en a pas pour ce critère. Il est **obligatoire** pour un critère ajouté (attribut) dans `criteria`, `thresholds` et `tiebreakers` : sans lui, créer un critère avant d'avoir saisi les valeurs ferait échouer le calcul de tous les étudiants.

### Calcul du score

```
score = 100 × Σ (poids × valeur normalisée) / Σ poids  +  Σ points des bonus
```

Exemple avec la configuration d'exemple. L'étudiant a un GPA de 3, un TOEIC de 800 (niveau B2, rang 4), un score associatif de 50, 6 absences et un projet personnel :

| Critère | Valeur normalisée | Poids | Contribution |
|---|---|---|---|
| `gpa` | 3 / 4 = 0,75 | 60 | 45 |
| `english_score` | (4 − 1) / 5 = 0,6 | 25 | 15 |
| `associative_score` | 50 / 100 = 0,5 | 15 | 7,5 |
| `absences` (`lower`) | 1 − 6 / 30 = 0,8 | 10 | 8 |

Score = 100 × 75,5 / 110 + 5 (bonus `personal_project`) ≈ **73,64**.

### Éligibilité

`eligibility(étudiant, destination, configuration)` renvoie le **premier** seuil non atteint, ou `null`. L'ordre est fixe : GPA minimum de la destination, niveau d'anglais minimum de la destination, puis les `thresholds` de la configuration dans l'ordre. Une valeur égale au seuil est acceptée. Le résultat alimente l'explication `ineligible` (critère et seuil, voir [algorithmes](algorithmes.md)). Une destination sans seuil (`null`) n'en applique pas.

Pour un seuil sur un attribut absent : `missing` s'il est fourni, sinon l'étudiant est jugé inéligible.

### Départages

À score égal, les valeurs de `tiebreakers` départagent dans l'ordre (la plus grande valeur d'abord ; `direction: "lower"` inverse). En cas d'égalité totale, un tirage au sort initialisé par la graine tranche (AD-15). Les valeurs de départage voyagent avec chaque vœu (`tiebreak` dans `packages/shared/src/assignment.ts`).

## Niveau d'anglais

Les scores TOEIC et IELTS sont convertis vers une seule échelle, le rang CECRL (A1 = 1 … C2 = 6), par `cefrRank` (`packages/engine/src/english.ts`).

| Rang | Niveau | TOEIC (total Listening & Reading) | IELTS |
|---|---|---|---|
| 2 | A2 | ≥ 225 | ≥ 3 |
| 3 | B1 | ≥ 550 | ≥ 4 |
| 4 | B2 | ≥ 785 | ≥ 5,5 |
| 5 | C1 | ≥ 945 | ≥ 7 |
| 6 | C2 | aucun | ≥ 8,5 |

Sources :
- TOEIC : [tableau de correspondance ETS](https://www.ets.org/pdfs/toeic/toeic-mapping-cefr-reference.pdf). Le total d'un niveau est la somme de ses seuils d'écoute et de lecture.
- IELTS : [IELTS et le CECRL](https://ielts.org/news-and-insights/everything-you-need-to-know-about-ielts-and-the-cefr). ielts.org précise que la correspondance n'est pas exacte. Les seuils B2, C1 et C2 viennent de cette page ; **A2 (3) et B1 (4) viennent de tableaux non officiels** (IDP, British Council).

**Limite connue :** ETS ne publie aucun niveau C2 pour le TOEIC, donc un étudiant TOEIC n'atteint jamais C2 (rang 5 au maximum) et ne peut pas être éligible à une destination exigeant C2.

## Ajouter un critère sans modifier le code

Exemple : prendre en compte les absences.

1. **Catalogue.** L'administrateur ajoute une ligne à `criteria` : `key = absences`, `source = attribute`, avec un libellé (`/api/v1/admin/...`, AD-9).
2. **Valeurs.** Il renseigne la valeur de chaque étudiant dans `students.attributes` (`{"absences": 4}`).
3. **Configuration.** Il crée une nouvelle version de configuration qui référence la clé :
   `{ "key": "absences", "weight": 10, "min": 0, "max": 30, "direction": "lower", "missing": 0 }`.
4. `validateConfig(configuration, catalogue)` vérifie la cohérence avant l'enregistrement : clé inconnue du catalogue, `missing` absent, `min` ou `max` absent pour un attribut, colonne inconnue du moteur. Elle renvoie des messages en français.

Aucune de ces étapes ne modifie le code. Le test `build-input.test.ts` le vérifie : même code, deux configurations, deux affectations différentes, sans paire bloquante dans les deux cas.

## Utilisation

```ts
import { buildAssignmentInput, galeShapley, validateConfig } from '@mobility/engine';

const problems = validateConfig(config, catalog); // [] si la configuration est valide
const input = buildAssignmentInput({ seed, config, destinations, students });
const result = galeShapley(input); // même interface pour tous les algorithmes (AD-7)
```

`buildAssignmentInput` renvoie une entrée **canonique** : étudiants et destinations triés par identifiant, donc indépendante de l'ordre reçu. C'est ce qui permet le rejeu à l'identique (#59).

## Limites

- Le stockage des versions de configuration et des exécutions est dans #58, le rejeu dans #59.
- Les places et les seuils des destinations sont `null` tant que les fiches complètes (#12) ne sont pas chargées : aucun seuil de destination n'est alors appliqué.
- Les critères non numériques (texte) ne sont pas pris en charge : un attribut est un nombre ou un booléen.

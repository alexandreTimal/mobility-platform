# Algorithmes d'affectation

Le moteur (`packages/engine`) est fait de fonctions pures (AD-6). Tous les algorithmes ont la même interface (AD-7) : une `AssignmentInput` en entrée, une `AssignmentResult` en sortie, deux schémas de `packages/shared` (`assignment.ts`).

## Entrée et résultat

L'entrée contient la graine, les destinations (`id`, `places`) et les étudiants avec leurs vœux ordonnés. Chaque vœu porte le **score** de l'étudiant pour cette destination et son **inéligibilité** (critère et seuil), ou `null`. L'algorithme ne calcule ni l'un ni l'autre : c'est le rôle du [moteur de règles](moteur.md) (`buildAssignmentInput`).

Le résultat donne, pour chaque étudiant, la destination obtenue (ou `null`) et une explication par vœu mieux classé :

| `reason` | Signification |
|---|---|
| `ineligible` | Seuil non atteint (`criterion`, `threshold`) |
| `outranked` | Places prises par des candidats prioritaires (`lastAdmittedScore`, `null` si la destination n'offre aucune place) |
| `full` | Destination déjà pleine au tour où le vœu a été examiné (`round`), sans que le candidat ait été comparé : propre aux algorithmes non stables (Boston) |

## Départage

Le meilleur score passe en premier. À score égal, les critères de départage de la configuration (valeur `tiebreak` du vœu, voir le [moteur de règles](moteur.md)) tranchent dans l'ordre ; si l'égalité persiste, un tirage au sort initialisé par la graine tranche ; il porte sur les identifiants triés, donc l'ordre de l'entrée ne change pas le résultat. Chaque étudiant garde le même numéro de tirage pour toutes les destinations. Le score du dernier admis peut donc être égal à celui d'un étudiant refusé.

## Gale-Shapley (mariage stable)

Acceptation différée, les étudiants proposant :

1. un étudiant libre propose à son meilleur vœu pas encore essayé, en sautant ceux où il est inéligible ;
2. la destination le garde provisoirement ; si elle dépasse ses places, elle rejette le moins prioritaire, qui redevient libre ;
3. l'algorithme s'arrête quand chaque étudiant est admis ou a épuisé ses vœux.

Propriétés :

- **stable** : aucune paire bloquante, c'est-à-dire aucun étudiant qui préfère une destination ayant une place libre ou un admis moins prioritaire que lui ;
- **optimal pour les étudiants** : chacun obtient la meilleure destination possible dans une affectation stable ;
- **complexité** : avec `n` étudiants, `k = 5` vœux et `c` places par destination, au plus `n × k` propositions, chacune en `O(c)` (insertion dans la liste triée des admis).

La stabilité est vérifiée par `findBlockingPairs`, séparément de l'algorithme. Un test l'applique à plusieurs cohortes de 1 000 étudiants.

## Boston (acceptation immédiate)

Tour par tour, un tour par vœu :

1. au tour `r`, chaque étudiant encore sans place propose son `r`-ième vœu (en sautant ceux où il est inéligible) ;
2. chaque destination accepte **définitivement** les mieux classés parmi les candidats du tour, dans la limite de ses places restantes, et refuse les autres ;
3. un étudiant admis ne propose plus rien. L'algorithme s'arrête après le dernier vœu.

Propriétés :

- **non stable** : une place prise au tour 1 n'est jamais reprise, même par un étudiant de meilleur score qui n'arrive qu'au tour 2. Un étudiant qui place une destination en second vœu est donc pénalisé : l'algorithme récompense le premier vœu plutôt que le mérite ;
- **explications** : un vœu refusé à un tour où la destination avait encore des places donne `outranked` ; s'il était déjà pleine, `full` ;
- **complexité** : au plus 5 tours, chacun triant les candidats par destination, soit `O(k × n log n)` avec `n` étudiants et `k = 5` vœux. Mêmes départages que Gale-Shapley (score, critères de départage de la configuration, tirage seedé).

## Métriques

`computeMetrics(entrée, résultat)` (`packages/engine/src/metrics.ts`) est la seule fonction qui calcule les indicateurs, pour tous les algorithmes :

| Métrique | Définition |
|---|---|
| Premiers vœux (%) | Étudiants qui obtiennent leur 1er vœu, sur **tous** les étudiants |
| Non-affectés (%) | Étudiants sans destination, sur **tous** les étudiants |
| Rang moyen | Rang du vœu obtenu (1 = premier), sur les **seuls étudiants affectés** |
| Paires bloquantes | Nombre de paires `(étudiant, destination)` détectées par `findBlockingPairs` ; 0 = affectation stable |

## Comparatif chiffré

```bash
pnpm data:compare            # graine 2026 ; --seed <entier> pour une autre graine
```

**Protocole** (`scripts/compare-algorithms.ts`) :

- **Étudiants** : 1 000 étudiants du générateur (`@mobility/generator`, graine 2026) sur les 100 universités de `data/raw`, pour chacun des trois scénarios (`reference`, `destinations-surdemandees`, `cohorte-faible-anglais`).
- **Règles** : le [moteur de règles](moteur.md) avec la même configuration partout (GPA 60, anglais 25, vie associative 15, départage par GPA).
- **Destinations** : les places et les seuils ne sont pas encore dans `data/` (issue #12). Le protocole les **déduit du prestige** de l'université (rang THE) : `places = max(2, round(16 − 12 × prestige))`, GPA minimum `2 + 1,5 × prestige` (arrondi au dixième), anglais minimum B2 au-dessus de 0,6 de prestige, B1 au-dessus de 0,3. **Ces valeurs sont des hypothèses fictives de comparaison**, pas des données réelles ; elles donnent 1 358 places. Les chiffres changeront quand #12 fournira les vraies conditions d'accès.
- **Temps** : médiane de 30 exécutions de l'algorithme seul (après échauffement), sans le calcul des scores.

Résultats du 18/12/2026 (Node 24.22, Intel Core i5-11300H) :

| Scénario | Algorithme | Premiers vœux (%) | Non-affectés (%) | Rang moyen | Paires bloquantes | Temps (ms) |
|---|---|---|---|---|---|---|
| reference | Gale-Shapley | 72,7 | 5,1 | 1,36 | 0 | 2,4 |
| reference | Boston | 74,3 | 5,2 | 1,36 | 29 | 2,6 |
| destinations-surdemandees | Gale-Shapley | 21,4 | 34,3 | 2,53 | 0 | 2,5 |
| destinations-surdemandees | Boston | 29,6 | 37,6 | 2,15 | 352 | 2,6 |
| cohorte-faible-anglais | Gale-Shapley | 72,2 | 5,3 | 1,37 | 0 | 2,0 |
| cohorte-faible-anglais | Boston | 73,3 | 5,2 | 1,37 | 22 | 2,2 |

Lecture :

- **Boston donne plus de premiers vœux** (+1 à +8 points) mais **crée des paires bloquantes** : 22 à 29 en situation normale, 352 quand les destinations sont surdemandées. Gale-Shapley en a toujours 0 (propriété de l'algorithme, vérifiée par test).
- **Dans le scénario surdemandé, Boston laisse aussi plus d'étudiants sans place** (37,6 % contre 34,3 %) : une place prise au premier tour n'est jamais reprise.
- Les deux algorithmes sont aussi rapides l'un que l'autre à cette échelle (quelques millisecondes pour 1 000 étudiants).
- Ces chiffres dépendent des hypothèses sur les places ci-dessus : ils montrent un ordre de grandeur et un contraste, pas une prévision.

## Temps de calcul

```bash
pnpm --filter @mobility/engine bench
```

Mesure du 18/12/2026, 1 000 étudiants et 100 destinations, 100 exécutions, validation de l'entrée comprise (Node 24.22, Intel Core i5-11300H) :

| Algorithme | Médiane | 95e centile | Maximum |
|---|---|---|---|
| Gale-Shapley | 2,1 ms | 2,9 ms | 4,9 ms |
| Boston | 2,4 ms | 5,7 ms | 7,0 ms |

La cohorte mesurée est synthétique (`src/synthetic-input.ts`) : demande concentrée, scores avec égalités, environ un vœu sur dix inéligible.

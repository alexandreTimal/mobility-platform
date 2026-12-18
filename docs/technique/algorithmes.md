# Algorithmes d'affectation

Le moteur (`packages/engine`) est fait de fonctions pures (AD-6). Tous les algorithmes ont la même interface (AD-7) : une `AssignmentInput` en entrée, une `AssignmentResult` en sortie, deux schémas de `packages/shared` (`assignment.ts`).

## Entrée et résultat

L'entrée contient la graine, les destinations (`id`, `places`) et les étudiants avec leurs vœux ordonnés. Chaque vœu porte le **score** de l'étudiant pour cette destination et son **inéligibilité** (critère et seuil), ou `null`. L'algorithme ne calcule ni l'un ni l'autre : c'est le rôle du [moteur de règles](moteur.md) (`buildAssignmentInput`).

Le résultat donne, pour chaque étudiant, la destination obtenue (ou `null`) et une explication par vœu mieux classé :

| `reason` | Signification |
|---|---|
| `ineligible` | Seuil non atteint (`criterion`, `threshold`) |
| `outranked` | Places prises par des candidats prioritaires (`lastAdmittedScore`, `null` si la destination n'offre aucune place) |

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

## Temps de calcul

```bash
pnpm --filter @mobility/engine bench
```

Mesure du 12/12/2026, 1 000 étudiants et 100 destinations, 100 exécutions, validation de l'entrée comprise (Node 24.22, Intel Core i5-11300H) :

| Algorithme | Médiane | 95e centile | Maximum |
|---|---|---|---|
| Gale-Shapley | 2,9 ms | 4,2 ms | 5,5 ms |

La cohorte mesurée est synthétique (`src/synthetic-input.ts`) : demande concentrée, scores avec égalités, environ un vœu sur dix inéligible.

## À venir

Second algorithme, métriques et comparatif chiffré (#23).

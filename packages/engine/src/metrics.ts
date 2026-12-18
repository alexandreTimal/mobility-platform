// Métriques du comparatif (AD-7) : une seule fonction, quel que soit l'algorithme et l'écran.
import type { AssignmentInput, AssignmentResult } from '@mobility/shared';
import { findBlockingPairs } from './stability';

export interface AssignmentMetrics {
  readonly students: number;
  /** Part des étudiants (en %) qui obtiennent leur premier vœu, sur tous les étudiants. */
  readonly firstChoicePercent: number;
  /** Part des étudiants (en %) sans destination, sur tous les étudiants. */
  readonly unassignedPercent: number;
  /** Rang moyen du vœu obtenu (1 = premier vœu), sur les seuls étudiants affectés ; `null` si aucun. */
  readonly averageRank: number | null;
  /** Nombre de paires (étudiant, destination) bloquantes : 0 pour une affectation stable. */
  readonly blockingPairs: number;
}

export function computeMetrics(input: AssignmentInput, result: AssignmentResult): AssignmentMetrics {
  const wishes = new Map(input.students.map((s) => [s.id, s.wishes.map((w) => w.destinationId)]));
  const total = result.assignments.length;
  let first = 0;
  let unassigned = 0;
  let rankSum = 0;
  let assigned = 0;
  for (const { studentId, destinationId } of result.assignments) {
    if (destinationId === null) {
      unassigned += 1;
      continue;
    }
    const rank = (wishes.get(studentId) ?? []).indexOf(destinationId) + 1;
    assigned += 1;
    rankSum += rank;
    if (rank === 1) first += 1;
  }
  return {
    students: total,
    firstChoicePercent: total === 0 ? 0 : (100 * first) / total,
    unassignedPercent: total === 0 ? 0 : (100 * unassigned) / total,
    averageRank: assigned === 0 ? null : rankSum / assigned,
    blockingPairs: findBlockingPairs(input, result).length,
  };
}

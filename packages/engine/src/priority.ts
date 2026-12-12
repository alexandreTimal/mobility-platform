// Ordre des candidats, partagé par les algorithmes et la vérification de stabilité (AD-15).
import type { AssignmentInput } from '@mobility/shared';
import { createRandom } from './random';

export const compareIds = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export interface Candidate {
  readonly studentId: string;
  readonly score: number;
}

/** Négatif si `a` passe avant `b`. */
export type CompareCandidates = (a: Candidate, b: Candidate) => number;

/**
 * Meilleur score d'abord ; à score égal, tirage au sort seedé. Le tirage porte sur les
 * identifiants triés : il ne dépend pas de l'ordre des étudiants dans l'entrée.
 */
export function createPriority(input: AssignmentInput): CompareCandidates {
  const random = createRandom(input.seed);
  const order = input.students.map((s) => s.id).sort(compareIds);
  // Mélange de Fisher-Yates.
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j] as string, order[i] as string];
  }
  const lot = new Map(order.map((id, position) => [id, position]));
  return (a, b) => b.score - a.score || (lot.get(a.studentId) as number) - (lot.get(b.studentId) as number);
}

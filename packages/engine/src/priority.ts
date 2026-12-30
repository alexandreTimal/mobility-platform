// Ordre des candidats, partagé par les algorithmes et la vérification de stabilité (AD-15).
import type { AssignmentInput } from '@mobility/shared';
import { createRandom } from './random';

export const compareIds = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export interface Candidate {
  readonly studentId: string;
  readonly score: number;
  /** Valeurs de départage : la plus grande passe en premier (absent = aucun). */
  readonly tiebreak?: readonly number[] | undefined;
}

/** Négatif si `a` passe avant `b`. */
export type CompareCandidates = (a: Candidate, b: Candidate) => number;

/** Comparaison lexicographique : négatif si `a` passe avant `b` (la plus grande valeur d'abord). */
function compareTiebreak(a: readonly number[] = [], b: readonly number[] = []): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (b[i] ?? 0) - (a[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

/**
 * Meilleur score d'abord ; à score égal, valeurs de départage de la configuration, puis tirage
 * au sort seedé. Le tirage porte sur les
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
  return (a, b) =>
    b.score - a.score ||
    compareTiebreak(a.tiebreak, b.tiebreak) ||
    (lot.get(a.studentId) as number) - (lot.get(b.studentId) as number);
}

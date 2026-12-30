// Vérification de stabilité, indépendante de l'algorithme qui a produit le résultat.
import type { AssignmentInput, AssignmentResult } from '@mobility/shared';
import { type Candidate, createPriority } from './priority';

export interface BlockingPair {
  readonly studentId: string;
  readonly destinationId: string;
}

/**
 * Paires (étudiant, destination) bloquantes : l'étudiant y est éligible, la préfère à ce
 * qu'il a obtenu, et elle a une place libre ou un admis moins prioritaire que lui.
 */
export function findBlockingPairs(input: AssignmentInput, result: AssignmentResult): BlockingPair[] {
  const compare = createPriority(input);
  const obtained = new Map(result.assignments.map((a) => [a.studentId, a.destinationId]));

  const admitted = new Map<string, Candidate[]>(input.destinations.map((d) => [d.id, []]));
  for (const student of input.students) {
    const wish = student.wishes.find((w) => w.destinationId === obtained.get(student.id));
    if (wish !== undefined)
      admitted.get(wish.destinationId)?.push({ studentId: student.id, score: wish.score, tiebreak: wish.tiebreak });
  }

  const places = new Map(input.destinations.map((d) => [d.id, d.places]));
  const pairs: BlockingPair[] = [];
  for (const student of input.students) {
    for (const wish of student.wishes) {
      if (wish.destinationId === obtained.get(student.id)) break; // les suivants sont moins désirés
      if (wish.ineligibility !== null) continue;
      const others = admitted.get(wish.destinationId) as Candidate[];
      const capacity = places.get(wish.destinationId) as number;
      const candidate = { studentId: student.id, score: wish.score, tiebreak: wish.tiebreak };
      if (others.length < capacity || others.some((other) => compare(candidate, other) < 0)) {
        pairs.push({ studentId: student.id, destinationId: wish.destinationId });
      }
    }
  }
  return pairs;
}

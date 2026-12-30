// Entrée d'affectation fictive pour les tests et la mesure de performance. Le moteur ne
// peut pas importer `@mobility/generator` (AD-1) ; ce module n'est pas exporté.
import type { AssignmentInput } from '@mobility/shared';
import { createRandom } from './random';

/**
 * Cohorte sous tension : demande concentrée sur les premières destinations, scores
 * arrondis (beaucoup d'égalités) et environ un vœu sur dix inéligible.
 */
export function syntheticInput(seed: number, studentCount = 1000, destinationCount = 100): AssignmentInput {
  const random = createRandom(seed);
  const slug = (i: number): string => `destination-${String(i).padStart(3, '0')}`;
  const destinations = Array.from({ length: destinationCount }, (_, i) => ({
    id: slug(i),
    places: 1 + Math.floor(random() * 18),
  }));
  const students = Array.from({ length: studentCount }, (_, i) => {
    const score = Math.round(random() * 100);
    const chosen = new Set<number>();
    while (chosen.size < Math.min(5, destinationCount)) chosen.add(Math.floor(random() ** 2 * destinationCount));
    const wishes = [...chosen].map((destination) => ({
      destinationId: slug(destination),
      score,
      ineligibility: random() < 0.1 ? { criterion: 'gpa', threshold: 3 } : null,
    }));
    return { id: `etu-${String(i + 1).padStart(4, '0')}`, wishes };
  });
  return { seed, destinations, students };
}

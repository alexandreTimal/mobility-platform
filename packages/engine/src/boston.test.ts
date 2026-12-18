import { type AssignmentInput, assignmentResultSchema } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { boston } from './boston';
import { galeShapley } from './gale-shapley';
import { findBlockingPairs } from './stability';
import { syntheticInput } from './synthetic-input';

const wish = (destinationId: string, score: number, eligible = true) => ({
  destinationId,
  score,
  ineligibility: eligible ? null : { criterion: 'gpa', threshold: 3 },
});

const destinationOf = (input: AssignmentInput, algorithm = boston): Record<string, string | null> =>
  Object.fromEntries(algorithm(input).assignments.map((a) => [a.studentId, a.destinationId]));

/** Y préfère `a` à `b`, mais `b` est son premier vœu... jamais : X occupe `a` dès le tour 1. */
const instable: AssignmentInput = {
  seed: 1,
  destinations: [
    { id: 'a', places: 1 },
    { id: 'b', places: 1 },
  ],
  students: [
    { id: 'x', wishes: [wish('a', 10)] },
    { id: 'y', wishes: [wish('b', 50), wish('a', 90)] },
    { id: 'z', wishes: [wish('b', 80)] },
  ],
};

describe('boston', () => {
  it('accepte définitivement dès le tour 1 : un meilleur score arrivé plus tard ne déloge pas', () => {
    // Tour 1 : x prend `a` ; y et z visent `b`, z (80) l’emporte. Tour 2 : y vise `a`, déjà pleine.
    expect(destinationOf(instable)).toEqual({ x: 'a', y: null, z: 'b' });
    // Gale-Shapley, lui, donne `a` à y (score 90 contre 10).
    expect(destinationOf(instable, galeShapley)).toEqual({ x: null, y: 'a', z: 'b' });
  });

  it('n’est pas stable : la paire bloquante est détectée par le même contrôle que Gale-Shapley', () => {
    expect(findBlockingPairs(instable, boston(instable))).toEqual([{ studentId: 'y', destinationId: 'a' }]);
  });

  it('explique « déjà pleine au tour examiné » (round 2) pour un vœu perdu face à un admis du tour 1', () => {
    const y = boston(instable).assignments.find((a) => a.studentId === 'y');
    expect(y?.explanations).toEqual([
      { reason: 'outranked', destinationId: 'b', lastAdmittedScore: 80 },
      { reason: 'full', destinationId: 'a', round: 2 },
    ]);
  });

  it('explique « outranked » quand la concurrence est du même tour, et « ineligible » avec le seuil', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [
        { id: 'a', places: 1 },
        { id: 'b', places: 1 },
      ],
      students: [
        { id: 'faible', wishes: [wish('a', 10), wish('b', 10)] },
        { id: 'fort', wishes: [wish('a', 20)] },
        { id: 'refuse', wishes: [wish('a', 99, false), wish('b', 5)] },
      ],
    };
    const result = boston(input).assignments;
    expect(result.find((a) => a.studentId === 'faible')).toEqual({
      studentId: 'faible',
      destinationId: 'b',
      explanations: [{ reason: 'outranked', destinationId: 'a', lastAdmittedScore: 20 }],
    });
    expect(result.find((a) => a.studentId === 'refuse')).toEqual({
      studentId: 'refuse',
      destinationId: null,
      explanations: [
        { reason: 'ineligible', destinationId: 'a', criterion: 'gpa', threshold: 3 },
        { reason: 'outranked', destinationId: 'b', lastAdmittedScore: 10 },
      ],
    });
  });

  it('respecte les places, n’affecte qu’une destination par étudiant et jamais un inéligible', () => {
    const input = syntheticInput(5);
    const result = boston(input);
    expect(assignmentResultSchema.safeParse(result).success).toBe(true);
    expect(result.assignments).toHaveLength(input.students.length);
    const seats = new Map(input.destinations.map((d) => [d.id, d.places]));
    const taken = new Map<string, number>();
    for (const { studentId, destinationId } of result.assignments) {
      if (destinationId === null) continue;
      taken.set(destinationId, (taken.get(destinationId) ?? 0) + 1);
      const wish = input.students
        .find((s) => s.id === studentId)
        ?.wishes.find((w) => w.destinationId === destinationId);
      expect(wish?.ineligibility).toBeNull();
    }
    for (const [id, count] of taken) expect(count).toBeLessThanOrEqual(seats.get(id) as number);
  });

  it('ne dépend ni de l’ordre des étudiants ni de celui des destinations', () => {
    const input = syntheticInput(9);
    const shuffled: AssignmentInput = {
      ...input,
      destinations: [...input.destinations].reverse(),
      students: [...input.students].reverse(),
    };
    expect(boston(shuffled)).toEqual(boston(input));
  });

  it('donne le même résultat que Gale-Shapley quand personne n’est en concurrence', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [
        { id: 'a', places: 1 },
        { id: 'b', places: 1 },
      ],
      students: [
        { id: 'x', wishes: [wish('a', 10)] },
        { id: 'y', wishes: [wish('b', 10)] },
      ],
    };
    expect(boston(input)).toEqual(galeShapley(input));
  });

  it('applique les valeurs de départage comme Gale-Shapley', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [{ id: 'a', places: 1 }],
      students: [
        { id: 'x', wishes: [{ ...wish('a', 10), tiebreak: [1] }] },
        { id: 'y', wishes: [{ ...wish('a', 10), tiebreak: [2] }] },
      ],
    };
    expect(destinationOf(input)).toEqual({ x: null, y: 'a' });
  });
});

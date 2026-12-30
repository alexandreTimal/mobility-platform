import { type AssignmentInput, assignmentResultSchema } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { galeShapley } from './gale-shapley';
import { findBlockingPairs } from './stability';
import { syntheticInput } from './synthetic-input';

const wish = (destinationId: string, score: number) => ({ destinationId, score, ineligibility: null });

const destinationOf = (input: AssignmentInput): Record<string, string | null> =>
  Object.fromEntries(galeShapley(input).assignments.map((a) => [a.studentId, a.destinationId]));

describe('galeShapley', () => {
  it('évince un admis provisoire au profit d’un meilleur score, qui passe au vœu suivant', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [
        { id: 'a', places: 1 },
        { id: 'b', places: 1 },
      ],
      students: [
        { id: 'faible', wishes: [wish('a', 10), wish('b', 10)] },
        { id: 'fort', wishes: [wish('a', 20)] },
      ],
    };

    expect(galeShapley(input).assignments).toEqual([
      {
        studentId: 'faible',
        destinationId: 'b',
        explanations: [{ reason: 'outranked', destinationId: 'a', lastAdmittedScore: 20 }],
      },
      { studentId: 'fort', destinationId: 'a', explanations: [] },
    ]);
  });

  it('n’affecte jamais un étudiant inéligible et explique le seuil', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [{ id: 'a', places: 1 }],
      students: [
        { id: 'x', wishes: [{ destinationId: 'a', score: 99, ineligibility: { criterion: 'gpa', threshold: 3.5 } }] },
      ],
    };

    expect(galeShapley(input).assignments[0]).toEqual({
      studentId: 'x',
      destinationId: null,
      explanations: [{ reason: 'ineligible', destinationId: 'a', criterion: 'gpa', threshold: 3.5 }],
    });
  });

  it('laisse vide une destination sans place', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [{ id: 'a', places: 0 }],
      students: [{ id: 'x', wishes: [wish('a', 50)] }],
    };

    expect(galeShapley(input).assignments[0]?.explanations).toEqual([
      { reason: 'outranked', destinationId: 'a', lastAdmittedScore: null },
    ]);
  });

  it('départage les égalités par un tirage qui dépend de la graine', () => {
    const tie = (seed: number): AssignmentInput => ({
      seed,
      destinations: [{ id: 'a', places: 1 }],
      students: ['x', 'y'].map((id) => ({ id, wishes: [wish('a', 50)] })),
    });
    const winners = new Set(Array.from({ length: 20 }, (_, seed) => (destinationOf(tie(seed)).x === 'a' ? 'x' : 'y')));

    expect(winners).toEqual(new Set(['x', 'y']));
  });

  it('refuse un vœu vers une destination inconnue', () => {
    const input: AssignmentInput = {
      seed: 1,
      destinations: [],
      students: [{ id: 'x', wishes: [wish('a', 50)] }],
    };

    expect(() => galeShapley(input)).toThrow('destination inconnue');
  });

  describe('sur 1000 étudiants', () => {
    const seeds = [1, 2, 3, 42, 2026];

    it.each(seeds)('ne laisse aucune paire bloquante (graine %i)', (seed) => {
      const input = syntheticInput(seed);

      expect(findBlockingPairs(input, galeShapley(input))).toEqual([]);
    });

    it.each(seeds)('respecte les places, l’éligibilité et le contrat (graine %i)', (seed) => {
      const input = syntheticInput(seed);
      const result = assignmentResultSchema.parse(galeShapley(input));
      const admitted = new Map<string, number>();

      for (const [i, { destinationId, explanations }] of result.assignments.entries()) {
        const wishes = input.students[i]?.wishes ?? [];
        const rank = wishes.findIndex((w) => w.destinationId === destinationId);
        expect(explanations).toHaveLength(destinationId === null ? wishes.length : rank);
        if (destinationId === null) continue;
        expect(wishes[rank]?.ineligibility).toBeNull();
        admitted.set(destinationId, (admitted.get(destinationId) ?? 0) + 1);
      }
      for (const { id, places } of input.destinations) expect(admitted.get(id) ?? 0).toBeLessThanOrEqual(places);
    });

    it('rend le même résultat quel que soit l’ordre de l’entrée', () => {
      const input = syntheticInput(7);
      const reversed = {
        ...input,
        destinations: [...input.destinations].reverse(),
        students: [...input.students].reverse(),
      };

      expect(JSON.stringify(galeShapley(reversed))).toBe(JSON.stringify(galeShapley(input)));
    });
  });
});

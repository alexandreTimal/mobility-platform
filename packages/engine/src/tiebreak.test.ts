import type { AssignmentInput } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { galeShapley } from './gale-shapley';
import { findBlockingPairs } from './stability';
import { syntheticInput } from './synthetic-input';

const wish = (destinationId: string, score: number, tiebreak?: number[]) => ({
  destinationId,
  score,
  ineligibility: null,
  ...(tiebreak === undefined ? {} : { tiebreak }),
});

/** Une place, deux étudiants à score égal : renvoie l'identifiant de l'admis. */
const winner = (a: number[] | undefined, b: number[] | undefined): string | null => {
  const input: AssignmentInput = {
    seed: 7,
    destinations: [{ id: 'd', places: 1 }],
    students: [
      { id: 'a', wishes: [wish('d', 10, a)] },
      { id: 'b', wishes: [wish('d', 10, b)] },
    ],
  };
  return galeShapley(input).assignments.find((x) => x.destinationId === 'd')?.studentId ?? null;
};

describe('départage par critères configurés', () => {
  it('à score égal, la plus grande valeur de départage passe devant', () => {
    expect(winner([2], [1])).toBe('a');
    expect(winner([1], [2])).toBe('b');
  });

  it('en cas d’égalité sur la première valeur, la suivante tranche', () => {
    expect(winner([5, 1], [5, 2])).toBe('b');
    expect(winner([5, 3], [5, 2])).toBe('a');
  });

  it('le score prime sur le départage', () => {
    const input: AssignmentInput = {
      seed: 7,
      destinations: [{ id: 'd', places: 1 }],
      students: [
        { id: 'a', wishes: [wish('d', 11, [0])] },
        { id: 'b', wishes: [wish('d', 10, [99])] },
      ],
    };
    expect(galeShapley(input).assignments.find((x) => x.destinationId === 'd')?.studentId).toBe('a');
  });

  it('sans valeur de départage, le tirage au sort seedé décide, indépendamment de l’ordre', () => {
    expect(winner(undefined, undefined)).not.toBeNull();
    expect(winner([], [])).toBe(winner(undefined, undefined));
  });

  it('le score du dernier admis reste celui du score, pas du départage', () => {
    const input: AssignmentInput = {
      seed: 7,
      destinations: [
        { id: 'd', places: 1 },
        { id: 'e', places: 1 },
      ],
      students: [
        { id: 'a', wishes: [wish('d', 10, [2]), wish('e', 5)] },
        { id: 'b', wishes: [wish('d', 10, [1]), wish('e', 4)] },
      ],
    };
    const b = galeShapley(input).assignments.find((x) => x.studentId === 'b');
    expect(b?.destinationId).toBe('e');
    expect(b?.explanations).toEqual([{ reason: 'outranked', destinationId: 'd', lastAdmittedScore: 10 }]);
  });

  it('reste stable sur une cohorte à nombreuses égalités', () => {
    const base = syntheticInput(11);
    const input: AssignmentInput = {
      ...base,
      students: base.students.map((student, index) => ({
        ...student,
        wishes: student.wishes.map((w) => ({ ...w, tiebreak: [index % 4, index % 7] })),
      })),
    };
    expect(findBlockingPairs(input, galeShapley(input))).toEqual([]);
  });
});

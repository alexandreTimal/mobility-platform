import type { AssignmentInput } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { findBlockingPairs } from './stability';

const input: AssignmentInput = {
  seed: 1,
  destinations: [
    { id: 'a', places: 1 },
    { id: 'b', places: 1 },
  ],
  students: [
    { id: 'faible', wishes: [{ destinationId: 'a', score: 10, ineligibility: null }] },
    { id: 'fort', wishes: [{ destinationId: 'a', score: 20, ineligibility: null }] },
  ],
};

const result = (faible: string | null, fort: string | null) => ({
  assignments: [
    { studentId: 'faible', destinationId: faible, explanations: [] },
    { studentId: 'fort', destinationId: fort, explanations: [] },
  ],
});

describe('findBlockingPairs', () => {
  it('signale un étudiant mieux classé qu’un admis', () => {
    expect(findBlockingPairs(input, result('a', null))).toEqual([{ studentId: 'fort', destinationId: 'a' }]);
  });

  it('signale une place libre demandée', () => {
    expect(findBlockingPairs(input, result(null, null))).toHaveLength(2);
  });

  it('accepte une affectation stable', () => {
    expect(findBlockingPairs(input, result(null, 'a'))).toEqual([]);
  });
});

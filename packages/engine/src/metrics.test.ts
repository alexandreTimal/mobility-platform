import type { AssignmentInput, AssignmentResult } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { boston } from './boston';
import { galeShapley } from './gale-shapley';
import { computeMetrics } from './metrics';
import { syntheticInput } from './synthetic-input';

const wish = (destinationId: string, score: number) => ({ destinationId, score, ineligibility: null });

// 4 étudiants, une place par destination : a1 → rang 1, a2 → rang 2, a3 → rang 1, a4 → aucune.
const input: AssignmentInput = {
  seed: 1,
  destinations: [
    { id: 'd1', places: 1 },
    { id: 'd2', places: 1 },
    { id: 'd3', places: 1 },
  ],
  students: [
    { id: 'a1', wishes: [wish('d1', 40)] },
    { id: 'a2', wishes: [wish('d1', 30), wish('d2', 30)] },
    { id: 'a3', wishes: [wish('d3', 20)] },
    { id: 'a4', wishes: [wish('d1', 10)] },
  ],
};

const result: AssignmentResult = {
  assignments: [
    { studentId: 'a1', destinationId: 'd1', explanations: [] },
    { studentId: 'a2', destinationId: 'd2', explanations: [] },
    { studentId: 'a3', destinationId: 'd3', explanations: [] },
    { studentId: 'a4', destinationId: null, explanations: [] },
  ],
};

describe('computeMetrics', () => {
  it('calcule les pourcentages de premiers vœux et de non-affectés, sur tous les étudiants', () => {
    const m = computeMetrics(input, result);
    expect(m.students).toBe(4);
    expect(m.firstChoicePercent).toBe(50);
    expect(m.unassignedPercent).toBe(25);
  });

  it('calcule le rang moyen sur les seuls étudiants affectés', () => {
    // (1 + 2 + 1) / 3
    expect(computeMetrics(input, result).averageRank).toBeCloseTo(4 / 3, 10);
  });

  it('vaut null pour le rang moyen quand personne n’est affecté', () => {
    const nobody: AssignmentResult = {
      assignments: result.assignments.map((a) => ({ ...a, destinationId: null })),
    };
    expect(computeMetrics(input, nobody).averageRank).toBeNull();
    expect(computeMetrics(input, nobody).unassignedPercent).toBe(100);
  });

  it('compte les paires bloquantes avec le contrôle de stabilité', () => {
    // a4 préfère d1 (seul vœu) à rien, et son score (10) est inférieur à celui de l’admis : pas bloquant.
    expect(computeMetrics(input, result).blockingPairs).toBe(0);
    // Inversion : a4 (score 10) occupe d1 alors que a1 (40) et a2 (30, qui préfère d1 à d2) la méritent davantage.
    const inverted: AssignmentResult = {
      assignments: [
        { studentId: 'a1', destinationId: null, explanations: [] },
        { studentId: 'a2', destinationId: 'd2', explanations: [] },
        { studentId: 'a3', destinationId: 'd3', explanations: [] },
        { studentId: 'a4', destinationId: 'd1', explanations: [] },
      ],
    };
    expect(computeMetrics(input, inverted).blockingPairs).toBe(2);
  });

  it('donne 0 paire bloquante à Gale-Shapley et un taux de premiers vœux cohérent sur une cohorte', () => {
    const cohort = syntheticInput(21);
    const gs = computeMetrics(cohort, galeShapley(cohort));
    const bo = computeMetrics(cohort, boston(cohort));
    expect(gs.blockingPairs).toBe(0);
    expect(bo.blockingPairs).toBeGreaterThanOrEqual(0);
    for (const m of [gs, bo]) {
      expect(m.firstChoicePercent + m.unassignedPercent).toBeLessThanOrEqual(100);
    }
  });

  it('ne signale aucune paire pour un résultat vide', () => {
    expect(computeMetrics({ seed: 1, destinations: [], students: [] }, { assignments: [] })).toEqual({
      students: 0,
      firstChoicePercent: 0,
      unassignedPercent: 0,
      averageRank: null,
      blockingPairs: 0,
    });
  });
});

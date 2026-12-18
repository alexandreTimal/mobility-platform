import type { RuleConfig, RuleDestination, RuleStudent } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { buildAssignmentInput } from './build-input';
import { galeShapley } from './gale-shapley';
import { findBlockingPairs } from './stability';

const baseConfig: RuleConfig = {
  criteria: [
    { key: 'gpa', weight: 60, min: 0, max: 4, direction: 'higher' },
    { key: 'english_score', weight: 25, direction: 'higher' },
    { key: 'associative_score', weight: 15, min: 0, max: 100, direction: 'higher' },
  ],
  thresholds: [],
  bonuses: [],
  tiebreakers: [],
};

/** Même configuration plus un critère ajouté par l'administrateur : seul le JSON change. */
const configWithAbsences: RuleConfig = {
  ...baseConfig,
  criteria: [...baseConfig.criteria, { key: 'absences', weight: 120, min: 0, max: 30, direction: 'lower', missing: 0 }],
};

const destinations = (count = 10, places = 8): RuleDestination[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `dest-${String(i).padStart(2, '0')}`,
    places,
    minGpa: null,
    minEnglishLevel: null,
  }));

/** Cohorte déterministe où tout le monde vise les mêmes premières destinations. */
const cohort = (count: number, destinationCount = 10): RuleStudent[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `etu-${String(i + 1).padStart(4, '0')}`,
    gpa: 2 + ((i * 37) % 21) / 10,
    englishTest: i % 3 === 0 ? 'IELTS' : 'TOEIC',
    englishScore: i % 3 === 0 ? 5 + ((i * 3) % 9) / 2 : 400 + ((i * 53) % 590),
    associativeScore: (i * 17) % 101,
    attributes: { absences: (i * 7) % 31 },
    wishes: [0, 1, 2, 3, 4]
      .map((k) => `dest-${String((i + k) % Math.min(3, destinationCount)).padStart(2, '0')}`)
      .filter((id, k, all) => all.indexOf(id) === k),
  }));

const oneStudent = (): RuleStudent => cohort(1)[0] as RuleStudent;

const destinationOf = (result: ReturnType<typeof galeShapley>): Record<string, string | null> =>
  Object.fromEntries(result.assignments.map((a) => [a.studentId, a.destinationId]));

describe('buildAssignmentInput', () => {
  it('un critère ajouté par la configuration change l’affectation sans modifier le code', () => {
    const params = { seed: 3, destinations: destinations(), students: cohort(100) };
    const sans = buildAssignmentInput({ ...params, config: baseConfig });
    const avec = buildAssignmentInput({ ...params, config: configWithAbsences });

    expect(destinationOf(galeShapley(avec))).not.toEqual(destinationOf(galeShapley(sans)));
    expect(findBlockingPairs(sans, galeShapley(sans))).toEqual([]);
    expect(findBlockingPairs(avec, galeShapley(avec))).toEqual([]);
  });

  it('est reproductible et indépendant de l’ordre des étudiants, des destinations et des clés', () => {
    const students = cohort(100);
    const shuffled = [...students].reverse().map((s) => ({
      ...s,
      attributes: Object.fromEntries(Object.entries({ zzz: 1, ...s.attributes }).reverse()),
    }));
    const a = buildAssignmentInput({ seed: 3, config: configWithAbsences, destinations: destinations(), students });
    const b = buildAssignmentInput({
      seed: 3,
      config: configWithAbsences,
      destinations: [...destinations()].reverse(),
      students: shuffled,
    });
    expect(b).toEqual(a);
    expect(galeShapley(b)).toEqual(galeShapley(a));
    expect(
      buildAssignmentInput({ seed: 3, config: configWithAbsences, destinations: destinations(), students }),
    ).toEqual(a);
  });

  it('un seuil éliminatoire écarte l’étudiant et l’explication donne le seuil', () => {
    const input = buildAssignmentInput({
      seed: 1,
      config: baseConfig,
      destinations: [
        { id: 'exigeante', places: 5, minGpa: 3, minEnglishLevel: null },
        { id: 'ouverte', places: 5, minGpa: null, minEnglishLevel: null },
      ],
      students: [
        { ...oneStudent(), id: 'etu-0001', gpa: 2, wishes: ['exigeante', 'ouverte'] },
        { ...oneStudent(), id: 'etu-0002', gpa: 3.5, wishes: ['exigeante', 'ouverte'] },
      ],
    });
    const [faible, fort] = galeShapley(input).assignments;
    expect(faible).toEqual({
      studentId: 'etu-0001',
      destinationId: 'ouverte',
      explanations: [{ reason: 'ineligible', destinationId: 'exigeante', criterion: 'gpa', threshold: 3 }],
    });
    expect(fort?.destinationId).toBe('exigeante');
  });

  it('transmet les critères de départage, inversés pour « lower », avec `missing`', () => {
    const input = buildAssignmentInput({
      seed: 1,
      config: {
        ...baseConfig,
        tiebreakers: [
          { key: 'absences', direction: 'lower', missing: 0 },
          { key: 'gpa', direction: 'higher' },
        ],
      },
      destinations: destinations(1),
      students: [{ ...oneStudent(), gpa: 3, attributes: {}, wishes: ['dest-00'] }],
    });
    expect(input.students[0]?.wishes[0]?.tiebreak).toEqual([0, 3]);
  });

  it('refuse un vœu qui vise une destination inconnue, avec un message explicite', () => {
    expect(() =>
      buildAssignmentInput({
        seed: 1,
        config: baseConfig,
        destinations: destinations(1),
        students: [{ ...oneStudent(), wishes: ['nulle-part'] }],
      }),
    ).toThrow('nulle-part');
  });

  it('prépare 1 000 étudiants et 100 destinations en moins d’une demi-seconde', () => {
    const start = performance.now();
    buildAssignmentInput({
      seed: 1,
      config: configWithAbsences,
      destinations: destinations(100, 12),
      students: cohort(1000, 100),
    });
    expect(performance.now() - start).toBeLessThan(500);
  });
});

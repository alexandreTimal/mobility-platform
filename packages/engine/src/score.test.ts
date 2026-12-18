import type { RuleConfig, RuleDestination, RuleStudent } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { score } from './score';
import { normalize, studentValue } from './values';

const destination: RuleDestination = { id: 'a', places: 5, minGpa: null, minEnglishLevel: null };

const student = (overrides: Partial<RuleStudent> = {}): RuleStudent => ({
  id: 'etu-0001',
  gpa: 3,
  englishTest: 'TOEIC',
  englishScore: 800, // B2 : rang 4
  associativeScore: 50,
  attributes: {},
  wishes: ['a'],
  ...overrides,
});

const base: RuleConfig = {
  criteria: [
    { key: 'gpa', weight: 60, min: 0, max: 4, direction: 'higher' },
    { key: 'english_score', weight: 25, direction: 'higher' },
    { key: 'associative_score', weight: 15, min: 0, max: 100, direction: 'higher' },
  ],
  thresholds: [],
  bonuses: [],
  tiebreakers: [],
};

const withAbsences: RuleConfig = {
  ...base,
  criteria: [...base.criteria, { key: 'absences', weight: 10, min: 0, max: 30, direction: 'lower', missing: 0 }],
};

describe('normalize', () => {
  it('ramène la valeur dans [0, 1] et borne les valeurs hors intervalle', () => {
    expect(normalize(1, 0, 4, 'higher')).toBe(0.25);
    expect(normalize(-3, 0, 4, 'higher')).toBe(0);
    expect(normalize(9, 0, 4, 'higher')).toBe(1);
  });

  it('inverse l’échelle pour direction « lower »', () => {
    expect(normalize(0, 0, 30, 'lower')).toBe(1);
    expect(normalize(30, 0, 30, 'lower')).toBe(0);
    expect(normalize(50, 0, 30, 'lower')).toBe(0);
  });
});

describe('studentValue', () => {
  it('lit les colonnes, convertit l’anglais en rang CECRL et lit les attributs', () => {
    const s = student({ attributes: { absences: 4, personal_project: true } });
    expect(studentValue(s, 'gpa')).toBe(3);
    expect(studentValue(s, 'associative_score')).toBe(50);
    expect(studentValue(s, 'english_score')).toBe(4);
    expect(studentValue(s, 'absences')).toBe(4);
    expect(studentValue(s, 'personal_project')).toBe(true);
    expect(studentValue(s, 'inconnu')).toBeUndefined();
  });
});

describe('score', () => {
  it('somme les critères normalisés pondérés, sur 100', () => {
    // gpa 3/4 = 0,75 ; anglais (4 - 1) / 5 = 0,6 ; vie associative 0,5
    // (60 × 0,75 + 25 × 0,6 + 15 × 0,5) / 100 × 100 = 45 + 15 + 7,5
    expect(score(student(), destination, base)).toBeCloseTo(67.5, 10);
  });

  it('ne dépend que des rapports entre poids', () => {
    const scaled: RuleConfig = { ...base, criteria: base.criteria.map((c) => ({ ...c, weight: c.weight / 10 })) };
    expect(score(student(), destination, scaled)).toBeCloseTo(score(student(), destination, base), 10);
  });

  it('un critère ajouté (« absences ») change le score sans modifier le code', () => {
    const assidu = student({ attributes: { absences: 0 } });
    const absent = student({ attributes: { absences: 30 } });
    expect(score(assidu, destination, withAbsences)).toBeGreaterThan(score(absent, destination, withAbsences));
    expect(score(absent, destination, withAbsences)).toBeLessThan(score(absent, destination, base));
  });

  it('utilise `missing` quand l’étudiant n’a pas de valeur, jamais NaN', () => {
    const sansValeur = student(); // aucune valeur « absences »
    const result = score(sansValeur, destination, withAbsences);
    expect(Number.isNaN(result)).toBe(false);
    expect(result).toBeCloseTo(score(student({ attributes: { absences: 0 } }), destination, withAbsences), 10);
  });

  it('refuse un critère sans valeur ni `missing`, avec un message explicite', () => {
    const config: RuleConfig = {
      ...base,
      criteria: [{ key: 'absences', weight: 1, min: 0, max: 30, direction: 'lower' }],
    };
    expect(() => score(student(), destination, config)).toThrow('absences');
  });

  it('borne une valeur hors intervalle au lieu de sortir de l’échelle', () => {
    const tropAbsent = student({ attributes: { absences: 50 } });
    const auMaximum = student({ attributes: { absences: 30 } });
    expect(score(tropAbsent, destination, withAbsences)).toBe(score(auMaximum, destination, withAbsences));
  });

  it('ajoute les points d’un bonus quand la valeur correspond', () => {
    const config: RuleConfig = { ...base, bonuses: [{ key: 'personal_project', equals: true, points: 5 }] };
    const sans = score(student(), destination, config);
    const avec = score(student({ attributes: { personal_project: true } }), destination, config);
    const non = score(student({ attributes: { personal_project: false } }), destination, config);
    expect(avec - sans).toBeCloseTo(5, 10);
    expect(non).toBe(sans);
  });
});

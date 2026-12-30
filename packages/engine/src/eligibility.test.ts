import type { RuleConfig, RuleDestination, RuleStudent } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { eligibility } from './eligibility';

const student = (overrides: Partial<RuleStudent> = {}): RuleStudent => ({
  id: 'etu-0001',
  gpa: 3,
  englishTest: 'TOEIC',
  englishScore: 600, // B1 : rang 3
  associativeScore: 50,
  attributes: {},
  wishes: ['a'],
  ...overrides,
});

const destination = (overrides: Partial<RuleDestination> = {}): RuleDestination => ({
  id: 'a',
  places: 5,
  minGpa: null,
  minEnglishLevel: null,
  ...overrides,
});

const config = (thresholds: RuleConfig['thresholds'] = []): RuleConfig => ({
  criteria: [{ key: 'gpa', weight: 1, direction: 'higher' }],
  thresholds,
  bonuses: [],
  tiebreakers: [],
});

describe('eligibility', () => {
  it('accepte un étudiant sans aucun seuil à franchir', () => {
    expect(eligibility(student(), destination(), config())).toBeNull();
  });

  it('refuse un GPA sous le minimum de la destination', () => {
    expect(eligibility(student({ gpa: 2.9 }), destination({ minGpa: 3 }), config())).toEqual({
      criterion: 'gpa',
      threshold: 3,
    });
  });

  it('accepte une valeur exactement égale au seuil', () => {
    expect(eligibility(student({ gpa: 3 }), destination({ minGpa: 3 }), config())).toBeNull();
  });

  it('refuse un niveau d’anglais sous le minimum de la destination (rang CECRL)', () => {
    expect(eligibility(student(), destination({ minEnglishLevel: 'B2' }), config())).toEqual({
      criterion: 'english_score',
      threshold: 4,
    });
    expect(eligibility(student(), destination({ minEnglishLevel: 'B1' }), config())).toBeNull();
  });

  it('applique les seuils globaux de la configuration', () => {
    const thresholds = [{ key: 'associative_score', min: 60 }];
    expect(eligibility(student(), destination(), config(thresholds))).toEqual({
      criterion: 'associative_score',
      threshold: 60,
    });
  });

  it('renvoie le premier échec : destination avant configuration, puis dans l’ordre', () => {
    const thresholds = [
      { key: 'associative_score', min: 60 },
      { key: 'gpa', min: 3.5 },
    ];
    expect(eligibility(student(), destination({ minGpa: 3.2 }), config(thresholds))?.criterion).toBe('gpa');
    expect(eligibility(student(), destination(), config(thresholds))?.criterion).toBe('associative_score');
  });

  it('utilise `missing` pour un seuil sur un attribut absent, sinon refuse', () => {
    const avecMissing = config([{ key: 'absences', min: -5, missing: 0 }]);
    const sansMissing = config([{ key: 'absences', min: -5 }]);
    expect(eligibility(student(), destination(), avecMissing)).toBeNull();
    expect(eligibility(student(), destination(), sansMissing)).toEqual({ criterion: 'absences', threshold: -5 });
  });
});

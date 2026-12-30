import type { CriterionCatalog, RuleConfig } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { validateConfig } from './validate-config';

const catalog: CriterionCatalog = [
  { key: 'gpa', source: 'column' },
  { key: 'english_score', source: 'column' },
  { key: 'associative_score', source: 'column' },
  { key: 'absences', source: 'attribute' },
  { key: 'personal_project', source: 'attribute' },
];

const config = (overrides: Partial<RuleConfig> = {}): RuleConfig => ({
  criteria: [
    { key: 'gpa', weight: 60, direction: 'higher' },
    { key: 'absences', weight: 10, min: 0, max: 30, direction: 'lower', missing: 0 },
  ],
  thresholds: [],
  bonuses: [],
  tiebreakers: [],
  ...overrides,
});

describe('validateConfig', () => {
  it('ne signale rien pour une configuration valide', () => {
    const valid = config({
      thresholds: [{ key: 'absences', min: -10, missing: 0 }],
      bonuses: [{ key: 'personal_project', equals: true, points: 5 }],
      tiebreakers: [{ key: 'gpa', direction: 'higher' }],
    });
    expect(validateConfig(valid, catalog)).toEqual([]);
  });

  it('signale une clé absente du catalogue, où qu’elle apparaisse', () => {
    const problems = validateConfig(
      config({
        criteria: [
          { key: 'gpa', weight: 1, direction: 'higher' },
          { key: 'sport', weight: 1, direction: 'higher' },
        ],
        bonuses: [{ key: 'benevolat', equals: true, points: 1 }],
      }),
      catalog,
    );
    expect(problems).toEqual([
      'Le critère « sport » n’existe pas dans le catalogue.',
      'Le critère « benevolat » n’existe pas dans le catalogue.',
    ]);
  });

  it('exige `missing` pour un critère, un seuil ou un départage sur un attribut', () => {
    const problems = validateConfig(
      config({
        criteria: [{ key: 'absences', weight: 1, min: 0, max: 30, direction: 'lower' }],
        thresholds: [{ key: 'absences', min: 0 }],
        tiebreakers: [{ key: 'absences', direction: 'lower' }],
      }),
      catalog,
    );
    expect(problems).toHaveLength(3);
    expect(problems.every((p) => p.includes('absences') && p.includes('missing'))).toBe(true);
  });

  it('exige `min` et `max` pour un critère sur un attribut', () => {
    const problems = validateConfig(
      config({ criteria: [{ key: 'absences', weight: 1, direction: 'lower', missing: 0 }] }),
      catalog,
    );
    expect(problems).toEqual(['Le critère « absences » est un attribut : « min » et « max » sont obligatoires.']);
  });

  it('refuse une colonne que le moteur ne sait pas lire', () => {
    const problems = validateConfig(config({ criteria: [{ key: 'age', weight: 1, direction: 'higher' }] }), [
      ...catalog,
      { key: 'age', source: 'column' },
    ]);
    expect(problems).toEqual(['Le critère « age » est une colonne que le moteur ne sait pas lire.']);
  });
});

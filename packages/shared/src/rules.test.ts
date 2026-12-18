import { describe, expect, it } from 'vitest';
import { criterionCatalogSchema, ruleConfigSchema, ruleDestinationSchema, ruleStudentSchema } from './rules';

const config = {
  criteria: [
    { key: 'gpa', weight: 60, min: 0, max: 4 },
    { key: 'english_score', weight: 25 },
    { key: 'associative_score', weight: 15, min: 0, max: 100 },
    { key: 'absences', weight: 10, min: 0, max: 30, direction: 'lower', missing: 0 },
  ],
};

describe('ruleConfigSchema', () => {
  it('accepte la configuration d’exemple et applique les valeurs par défaut', () => {
    const parsed = ruleConfigSchema.parse(config);
    expect(parsed.thresholds).toEqual([]);
    expect(parsed.bonuses).toEqual([]);
    expect(parsed.tiebreakers).toEqual([]);
    expect(parsed.criteria[0]?.direction).toBe('higher');
    expect(parsed.criteria[3]?.direction).toBe('lower');
  });

  it('refuse une configuration sans critère', () => {
    expect(ruleConfigSchema.safeParse({ criteria: [] }).success).toBe(false);
  });

  it.each([0, -5])('refuse un poids de %s', (weight) => {
    expect(ruleConfigSchema.safeParse({ criteria: [{ key: 'gpa', weight }] }).success).toBe(false);
  });

  it('refuse min supérieur ou égal à max', () => {
    const result = ruleConfigSchema.safeParse({ criteria: [{ key: 'gpa', weight: 1, min: 4, max: 4 }] });
    expect(result.success).toBe(false);
    expect(JSON.stringify(result.error?.issues)).toContain('min doit être inférieur à max');
  });

  it('refuse deux critères de même clé', () => {
    const result = ruleConfigSchema.safeParse({
      criteria: [
        { key: 'gpa', weight: 1 },
        { key: 'gpa', weight: 2 },
      ],
    });
    expect(result.success).toBe(false);
    expect(JSON.stringify(result.error?.issues)).toContain('critère en double');
  });
});

describe('ruleStudentSchema', () => {
  const student = {
    id: 'etu-0001',
    gpa: 3.2,
    englishTest: 'TOEIC',
    englishScore: 800,
    associativeScore: 40,
    attributes: { absences: 2, personal_project: true },
    wishes: ['a', 'b'],
  };

  it('accepte un étudiant valide', () => {
    expect(ruleStudentSchema.safeParse(student).success).toBe(true);
  });

  it('refuse plus de 5 vœux et les vœux en double', () => {
    expect(ruleStudentSchema.safeParse({ ...student, wishes: ['a', 'b', 'c', 'd', 'e', 'f'] }).success).toBe(false);
    expect(ruleStudentSchema.safeParse({ ...student, wishes: ['a', 'a'] }).success).toBe(false);
  });

  it('refuse un GPA hors de 0 à 4', () => {
    expect(ruleStudentSchema.safeParse({ ...student, gpa: 4.5 }).success).toBe(false);
  });
});

describe('ruleDestinationSchema', () => {
  it('accepte des seuils absents (null)', () => {
    expect(ruleDestinationSchema.safeParse({ id: 'a', places: 0, minGpa: null, minEnglishLevel: null }).success).toBe(
      true,
    );
  });

  it('refuse un niveau CECRL inconnu', () => {
    expect(ruleDestinationSchema.safeParse({ id: 'a', places: 3, minGpa: 3, minEnglishLevel: 'D1' }).success).toBe(
      false,
    );
  });
});

describe('criterionCatalogSchema', () => {
  it('accepte les sources column et attribute', () => {
    expect(
      criterionCatalogSchema.safeParse([
        { key: 'gpa', source: 'column' },
        { key: 'absences', source: 'attribute' },
      ]).success,
    ).toBe(true);
  });
});

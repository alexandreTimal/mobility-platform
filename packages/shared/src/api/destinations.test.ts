import { describe, expect, it } from 'vitest';
import { destinationFiltersSchema } from './destinations';

describe('destinationFiltersSchema', () => {
  it('applique les défauts limit=50 / offset=0 quand absents', () => {
    const parsed = destinationFiltersSchema.parse({});
    expect(parsed.limit).toBe(50);
    expect(parsed.offset).toBe(0);
  });

  it('accepte un filtre valide par valeur', () => {
    const parsed = destinationFiltersSchema.parse({
      continent: 'asia',
      countryCode: 'SG',
      englishLevel: 'B2',
      maxCostOfLiving: 1200,
      limit: 10,
      offset: 20,
    });
    expect(parsed.continent).toBe('asia');
    expect(parsed.englishLevel).toBe('B2');
    expect(parsed.maxCostOfLiving).toBe(1200);
  });

  it('refuse un continent inconnu', () => {
    expect(destinationFiltersSchema.safeParse({ continent: 'atlantis' }).success).toBe(false);
  });

  it('refuse un niveau CECRL inconnu', () => {
    expect(destinationFiltersSchema.safeParse({ englishLevel: 'M3' }).success).toBe(false);
  });

  it('refuse un countryCode mal formé', () => {
    expect(destinationFiltersSchema.safeParse({ countryCode: 'fr' }).success).toBe(false);
    expect(destinationFiltersSchema.safeParse({ countryCode: 'FRX' }).success).toBe(false);
  });

  it('refuse un limit hors bornes', () => {
    expect(destinationFiltersSchema.safeParse({ limit: 0 }).success).toBe(false);
    expect(destinationFiltersSchema.safeParse({ limit: 101 }).success).toBe(false);
  });
});

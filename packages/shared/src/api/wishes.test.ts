import { describe, expect, it } from 'vitest';
import { replaceWishesCommandSchema, replaceWishesSchema } from './wishes';

describe('replaceWishesSchema', () => {
  it('accepte 1 à 5 slugs ordonnés', () => {
    expect(replaceWishesSchema.safeParse({ destinationSlugs: ['a'] }).success).toBe(true);
    expect(replaceWishesSchema.safeParse({ destinationSlugs: ['a', 'b', 'c', 'd', 'e'] }).success).toBe(true);
  });

  it('refuse plus de 5 vœux', () => {
    const result = replaceWishesSchema.safeParse({ destinationSlugs: ['a', 'b', 'c', 'd', 'e', 'f'] });
    expect(result.success).toBe(false);
  });

  it('refuse une liste vide', () => {
    expect(replaceWishesSchema.safeParse({ destinationSlugs: [] }).success).toBe(false);
  });

  it('refuse les doublons (insensible à la casse)', () => {
    expect(replaceWishesSchema.safeParse({ destinationSlugs: ['a', 'A'] }).success).toBe(false);
    expect(replaceWishesSchema.safeParse({ destinationSlugs: ['a', 'b', 'a'] }).success).toBe(false);
  });

  it('refuse un slug vide', () => {
    expect(replaceWishesSchema.safeParse({ destinationSlugs: ['   '] }).success).toBe(false);
  });

  it('rejette un corps non conforme (pas un tableau)', () => {
    expect(replaceWishesSchema.safeParse({ destinationSlugs: 'abc' }).success).toBe(false);
    expect(replaceWishesSchema.safeParse({}).success).toBe(false);
  });
});

describe('replaceWishesCommandSchema', () => {
  it('requiert une version attendue ≥ 1', () => {
    const ok = replaceWishesCommandSchema.safeParse({ destinationSlugs: ['a'], expectedVersion: 2 });
    expect(ok.success).toBe(true);
    expect(replaceWishesCommandSchema.safeParse({ destinationSlugs: ['a'], expectedVersion: 0 }).success).toBe(false);
    expect(replaceWishesCommandSchema.safeParse({ destinationSlugs: ['a'] }).success).toBe(false);
  });
});

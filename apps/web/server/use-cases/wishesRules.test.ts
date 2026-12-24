import { describe, expect, it } from 'vitest';
import { buildNewWishes, decideWishesWrite, MAX_WISHES, parseIfMatchVersion } from './wishesRules';

describe('decideWishesWrite (AD-16 puis AD-9)', () => {
  it('autorise quand la campagne est open et la version correspond', () => {
    expect(decideWishesWrite('open', 3, 3)).toEqual({ kind: 'ok' });
  });

  it('refuse quand la campagne n’est pas open (WISHES_CLOSED prioritaire)', () => {
    expect(decideWishesWrite('draft', 3, 3)).toEqual({ kind: 'campaign_closed' });
    expect(decideWishesWrite('closed', 3, 3)).toEqual({ kind: 'campaign_closed' });
    expect(decideWishesWrite('published', 3, 3)).toEqual({ kind: 'campaign_closed' });
    expect(decideWishesWrite(null, 3, 3)).toEqual({ kind: 'campaign_closed' });
  });

  it('refuse sur conflit de version (409) même si campagne open', () => {
    expect(decideWishesWrite('open', 4, 3)).toEqual({ kind: 'version_conflict', currentVersion: 4 });
  });

  it('priorise la fermeture de campagne sur le conflit de version', () => {
    expect(decideWishesWrite('draft', 4, 3)).toEqual({ kind: 'campaign_closed' });
  });
});

describe('parseIfMatchVersion', () => {
  it('accepte un entier positif', () => {
    expect(parseIfMatchVersion('3')).toBe(3);
    expect(parseIfMatchVersion(' 4 ')).toBe(4);
  });

  it('renvoie null si absent, vide, non numérique ou < 1', () => {
    expect(parseIfMatchVersion(null)).toBeNull();
    expect(parseIfMatchVersion('')).toBeNull();
    expect(parseIfMatchVersion('abc')).toBeNull();
    expect(parseIfMatchVersion('1.5')).toBeNull();
    expect(parseIfMatchVersion('0')).toBeNull();
    expect(parseIfMatchVersion('-1')).toBeNull();
  });
});

describe('buildNewWishes', () => {
  const resolved: [{ slug: string; id: string }, { slug: string; id: string }] = [
    { slug: 'a', id: '11111111-1111-4111-8111-111111111111' },
    { slug: 'b', id: '22222222-2222-4222-8222-222222222222' },
  ];

  it('attribue les rangs 1..n dans l’ordre', () => {
    const rows = buildNewWishes('student-1', resolved);
    expect(rows).toEqual([
      { studentId: 'student-1', destinationId: resolved[0].id, rank: 1 },
      { studentId: 'student-1', destinationId: resolved[1].id, rank: 2 },
    ]);
  });

  it('refuse une liste vide ou > MAX_WISHES', () => {
    expect(() => buildNewWishes('s', [])).toThrow();
    const tooMany = Array.from({ length: MAX_WISHES + 1 }, (_, i) => ({ slug: `u${i}`, id: `id${i}` }));
    expect(() => buildNewWishes('s', tooMany)).toThrow();
  });

  it('refuse les doublons d’id', () => {
    expect(() => buildNewWishes('s', [resolved[0], { slug: 'a2', id: resolved[0].id }])).toThrow();
  });

  it('expose MAX_WISHES = 5', () => {
    expect(MAX_WISHES).toBe(5);
  });
});

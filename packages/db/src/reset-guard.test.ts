import { describe, expect, it } from 'vitest';
import { assertResetAllowed, RESET_SQL } from './reset-guard';

describe('assertResetAllowed', () => {
  it('autorise la réinitialisation quand DB_RESET_ALLOWED vaut preview', () => {
    expect(() => assertResetAllowed({ DB_RESET_ALLOWED: 'preview' })).not.toThrow();
  });

  it.each([
    ['absente', {}],
    ['vide', { DB_RESET_ALLOWED: '' }],
    ['production', { DB_RESET_ALLOWED: 'production' }],
    ['casse différente', { DB_RESET_ALLOWED: 'Preview' }],
    ['valeur booléenne', { DB_RESET_ALLOWED: 'true' }],
  ])('refuse quand la variable est %s', (_label, env) => {
    expect(() => assertResetAllowed(env)).toThrow(/Réinitialisation refusée/);
  });
});

describe('RESET_SQL', () => {
  it('ne supprime ni le schéma public ni les objets d’extension', () => {
    expect(RESET_SQL).not.toMatch(/drop schema (if exists )?public/i);
    expect(RESET_SQL.match(/deptype = 'e'/g)).toHaveLength(3);
  });

  it('vide le journal des migrations drizzle', () => {
    expect(RESET_SQL).toMatch(/drop schema if exists drizzle cascade/);
  });
});

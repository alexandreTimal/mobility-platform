import { is } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import * as schema from './index';

const tables = (Object.values(schema) as unknown[]).filter((value): value is PgTable => is(value, PgTable));

describe('schéma', () => {
  it('exporte les tables du socle', () => {
    expect(tables.map((t) => getTableConfig(t).name).sort()).toEqual([
      'campaigns',
      'criteria',
      'destinations',
      'profiles',
      'students',
      'wishes',
    ]);
  });

  // AD-4 : RLS activé partout, sans politique (seul le serveur, propriétaire, accède à la base).
  it.each(tables.map((t) => [getTableConfig(t).name, t] as const))('%s : RLS activé, aucune politique', (_, table) => {
    const config = getTableConfig(table);
    expect(config.enableRLS).toBe(true);
    expect(config.policies).toEqual([]);
  });

  it('ne réexporte aucune table du schéma auth (sinon drizzle-kit la créerait)', () => {
    expect(tables.filter((t) => getTableConfig(t).schema !== undefined).map((t) => getTableConfig(t).name)).toEqual([]);
  });

  it('a created_at et updated_at sur chaque table', () => {
    for (const table of tables) {
      // Noms TypeScript : `casing: 'snake_case'` les convertit en created_at / updated_at.
      const names = getTableConfig(table).columns.map((c) => c.name);
      expect(names).toEqual(expect.arrayContaining(['createdAt', 'updatedAt']));
    }
  });
});

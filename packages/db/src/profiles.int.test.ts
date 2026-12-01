// Tests d'intégration de la lecture de profil, sur la base locale (mêmes conventions
// que seed-run.int.test.ts : ignorés sans base joignable, transaction toujours annulée).

import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import type { Database } from './client';
import { loadRootEnvFile } from './env';
import { findProfile } from './profiles';
import * as schema from './schema';
import { profiles } from './schema';

loadRootEnvFile();
const url = process.env.DATABASE_URL;

async function connect(): Promise<Database | undefined> {
  if (!url) return undefined;
  const client = postgres(url, { prepare: false, max: 1, connect_timeout: 3, onnotice: () => {} });
  const db = drizzle({ client, schema, casing: 'snake_case' }) as Database;
  try {
    await db.execute(sql`select 1 from ${profiles} limit 0`);
    return db;
  } catch {
    await client.end();
    return undefined;
  }
}

const db = await connect();
const REASON =
  'base locale injoignable ou non migrée (DATABASE_URL) : lancez `pnpm bootstrap` ou `pnpm db:start && pnpm db:migrate`';
const SKIPPED = db ? '' : ` [IGNORÉ : ${REASON}]`;
if (!db && process.env.CI) {
  throw new Error(`Tests d’intégration des profils impossibles en CI : ${REASON}`);
}
if (!db) console.warn(`⚠ Tests d’intégration des profils${SKIPPED}`);

afterAll(async () => {
  await db?.$client.end();
});

class Rollback extends Error {}

async function inRollback(fn: (tx: Database) => Promise<void>): Promise<void> {
  if (!db) throw new Error('base absente');
  try {
    await db.transaction(async (tx) => {
      await fn(tx as unknown as Database);
      throw new Rollback();
    });
  } catch (error) {
    if (!(error instanceof Rollback)) throw error;
  }
}

/** Crée un compte dans `auth.users` (cible de la clé étrangère de `profiles`). */
async function insertAuthUser(tx: Database, id: string): Promise<void> {
  await tx.execute(
    sql`insert into auth.users (id, instance_id, aud, role, email)
        values (${id}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${`${id}@ecole.example`})`,
  );
}

describe.skipIf(!db)(`findProfile (base locale, transaction annulée)${SKIPPED}`, () => {
  it('renvoie le rôle et null pour studentId d’un admin', () =>
    inRollback(async (tx) => {
      const id = randomUUID();
      await insertAuthUser(tx, id);
      await tx.insert(profiles).values({ id, role: 'admin', studentId: null });
      expect(await findProfile(tx, id)).toEqual({ role: 'admin', studentId: null });
    }));

  it('renvoie null pour un compte sans profil', () =>
    inRollback(async (tx) => {
      expect(await findProfile(tx, randomUUID())).toBeNull();
    }));
});

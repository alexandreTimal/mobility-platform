// Tests d'intégration des comptes de démo, sur la base locale (mêmes conventions que
// seed-run.int.test.ts : ignorés sans base joignable, transaction toujours annulée).
// GoTrue n'est pas appelé : un faux AuthAdmin insère directement dans auth.users,
// ce qui vérifie aussi la clé étrangère profiles → auth.users.

import { randomUUID } from 'node:crypto';
import { asc, eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import type { Database } from './client';
import { loadRootEnvFile } from './env';
import * as schema from './schema';
import { profiles, students } from './schema';
import { type AuthAdmin, DEMO_ADMIN_EMAIL, DEMO_STUDENT_COUNT, seedDemoAccounts } from './seed-accounts';
import { runSeed, type SeedTransaction } from './seed-run';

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
  throw new Error(`Tests d’intégration des comptes de démo impossibles en CI : ${REASON}`);
}
if (!db) console.warn(`⚠ Tests d’intégration des comptes de démo${SKIPPED}`);

afterAll(async () => {
  await db?.$client.end();
});

class Rollback extends Error {}

async function inRollback(fn: (tx: SeedTransaction) => Promise<void>): Promise<void> {
  if (!db) throw new Error('base absente');
  try {
    await db.transaction(async (tx) => {
      await fn(tx);
      throw new Rollback();
    });
  } catch (error) {
    if (!(error instanceof Rollback)) throw error;
  }
}

/** Faux AuthAdmin : lit et écrit auth.users au sein de la transaction du test,
 * comme le ferait le vrai GoTrue (robuste à une base déjà seedée). */
function fakeAuthAdmin(tx: SeedTransaction): AuthAdmin {
  return {
    async findUserIdByEmail(email) {
      const rows = (await tx.execute(sql`select id from auth.users where email = ${email} limit 1`)) as {
        id: string;
      }[];
      return rows[0]?.id ?? null;
    },
    async createUser(email) {
      const id = randomUUID();
      await tx.execute(
        sql`insert into auth.users (id, instance_id, aud, role, email)
            values (${id}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${email})`,
      );
      return id;
    },
  };
}

const TIMEOUT = 60_000;

describe.skipIf(!db)(`seedDemoAccounts (base locale, transaction annulée)${SKIPPED}`, () => {
  it(
    'aboutit à l’admin et aux premiers étudiants, et est idempotent',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        const auth = fakeAuthAdmin(tx);

        await seedDemoAccounts(tx, auth);

        // Invariants, que la base ait déjà été seedée (poste local) ou non (CI) :
        // un profil admin sans étudiant pour le compte de démo…
        const adminId = await auth.findUserIdByEmail(DEMO_ADMIN_EMAIL);
        expect(adminId).not.toBeNull();
        const adminProfile = await tx
          .select({ role: profiles.role, studentId: profiles.studentId })
          .from(profiles)
          .where(eq(profiles.id, adminId as string));
        expect(adminProfile).toEqual([{ role: 'admin', studentId: null }]);

        // … et un profil étudiant lié à chacun des premiers external_id.
        const firstStudents = await tx
          .select({ id: students.id, email: students.email })
          .from(students)
          .orderBy(asc(students.externalId))
          .limit(DEMO_STUDENT_COUNT);
        expect(firstStudents).toHaveLength(DEMO_STUDENT_COUNT);
        for (const student of firstStudents) {
          const linked = await tx
            .select({ role: profiles.role })
            .from(profiles)
            .where(eq(profiles.studentId, student.id));
          expect(linked, `profil manquant pour ${student.email}`).toEqual([{ role: 'student' }]);
        }

        // Relance : rien n'est créé ni dupliqué.
        expect(await seedDemoAccounts(tx, auth)).toEqual({ createdUsers: 0, createdProfiles: 0 });
      }),
    TIMEOUT,
  );

  it(
    'recrée le profil manquant d’un compte Auth déjà présent',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        const auth = fakeAuthAdmin(tx);
        await seedDemoAccounts(tx, auth);
        const adminId = (await auth.findUserIdByEmail(DEMO_ADMIN_EMAIL)) as string;

        // Profil admin supprimé (par exemple à la main) : le compte Auth, lui, existe toujours.
        await tx.delete(profiles).where(eq(profiles.id, adminId));

        const summary = await seedDemoAccounts(tx, auth);
        expect(summary.createdUsers).toBe(0);
        expect(summary.createdProfiles).toBe(1);
        const restored = await tx.select({ role: profiles.role }).from(profiles).where(eq(profiles.id, adminId));
        expect(restored).toEqual([{ role: 'admin' }]);
      }),
    TIMEOUT,
  );
});

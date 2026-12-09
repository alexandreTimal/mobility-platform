// Tests d'intégration du seed et des contraintes de la base, sur la base locale (`pnpm db:start`,
// migrations appliquées). Chaque test travaille dans une transaction annulée à la fin : la base
// locale n'est jamais modifiée. Sans base joignable, les tests sont ignorés (message ci-dessous).

import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { count, eq, isNull, type SQL, sql } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import type { Database } from './client';
import { DestinationsError } from './destinations';
import { loadRootEnvFile } from './env';
import * as schema from './schema';
import { campaigns, criteria, destinations, profiles, students, wishes } from './schema';
import { runSeed, type SeedTransaction } from './seed-run';

loadRootEnvFile();
const url = process.env.DATABASE_URL;

/** Client dédié, avec un délai de connexion court pour détecter vite l'absence de base. */
async function connect(): Promise<Database | undefined> {
  if (!url) return undefined;
  const client = postgres(url, { prepare: false, max: 1, connect_timeout: 3, onnotice: () => {} });
  const db = drizzle({ client, schema, casing: 'snake_case' }) as Database;
  try {
    await db.execute(sql`select 1 from ${destinations} limit 0`);
    return db;
  } catch {
    await client.end();
    return undefined;
  }
}

const db = await connect();
const REASON =
  'base locale injoignable ou non migrée (DATABASE_URL) : lancez `pnpm bootstrap` ou `pnpm db:start && pnpm db:migrate`';
/** Ajouté au titre des suites ignorées : vitest n'affiche pas les logs d'un fichier ignoré. */
const SKIPPED = db ? '' : ` [IGNORÉ : ${REASON}]`;
if (!db && process.env.CI) {
  // En CI, la base doit être démarrée et migrée : ignorer ces tests masquerait une régression.
  throw new Error(`Tests d’intégration du seed impossibles en CI : ${REASON}`);
}
if (!db) console.warn(`⚠ Tests d’intégration du seed${SKIPPED}`);

afterAll(async () => {
  await db?.$client.end();
});

class Rollback extends Error {}

/** Exécute `fn` dans une transaction toujours annulée. */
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

/** Vérifie que l'instruction est refusée par la base, dans un savepoint (la transaction reste utilisable). */
async function expectRefused(tx: SeedTransaction, statement: SQL, reason: RegExp): Promise<void> {
  const error = await tx
    .transaction((sp) => sp.execute(statement))
    .then(
      () => undefined,
      (e: unknown) => e,
    );
  expect(error, `instruction acceptée alors qu'elle devait être refusée (${reason})`).toBeInstanceOf(Error);
  const cause = (error as Error).cause instanceof Error ? ((error as Error).cause as Error) : (error as Error);
  expect(cause.message).toMatch(reason);
}

async function counts(tx: SeedTransaction) {
  const one = async (table: PgTable) => (await tx.select({ n: count() }).from(table))[0]?.n;
  return {
    destinations: await one(destinations),
    students: await one(students),
    wishes: await one(wishes),
    criteria: await one(criteria),
    campaigns: await one(campaigns),
  };
}

const EXPECTED = { destinations: 100, students: 1000, wishes: 5000, criteria: 3, campaigns: 1 };
const TIMEOUT = 60_000;

describe.skipIf(!db)(`runSeed (base locale, transaction annulée)${SKIPPED}`, () => {
  it(
    'produit les mêmes comptes quand il est lancé deux fois',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        expect(await counts(tx)).toEqual(EXPECTED);
        const second = await runSeed(tx);
        expect(second.insertedWishes).toBe(0);
        expect(second.campaignCreated).toBe(false);
        expect(await counts(tx)).toEqual(EXPECTED);
      }),
    TIMEOUT,
  );

  it(
    'conserve, après usage, l’état de la campagne, les vœux modifiés, attributes et wishes_version',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        const [student] = await tx.select().from(students).where(eq(students.externalId, 'etu-0001'));
        if (!student) throw new Error('etu-0001 absent');
        const [target] = await tx
          .select({ id: destinations.id })
          .from(destinations)
          .orderBy(destinations.slug)
          .limit(1);
        if (!target) throw new Error('aucune destination');

        await tx.update(campaigns).set({ state: 'open' }).where(eq(campaigns.isActive, true));
        await tx
          .update(students)
          .set({ attributes: { projet: 12 }, wishesVersion: 3 })
          .where(eq(students.id, student.id));
        await tx.delete(wishes).where(eq(wishes.studentId, student.id));
        await tx.insert(wishes).values({ studentId: student.id, destinationId: target.id, rank: 1 });

        await runSeed(tx);

        const active = await tx.select({ state: campaigns.state }).from(campaigns).where(eq(campaigns.isActive, true));
        expect(active.map((c) => c.state)).toEqual(['open']);
        const [after] = await tx.select().from(students).where(eq(students.id, student.id));
        expect(after?.attributes).toEqual({ projet: 12 });
        expect(after?.wishesVersion).toBe(3);
        const kept = await tx
          .select({ destinationId: wishes.destinationId, rank: wishes.rank })
          .from(wishes)
          .where(eq(wishes.studentId, student.id));
        expect(kept).toEqual([{ destinationId: target.id, rank: 1 }]);
        expect((await counts(tx)).wishes).toBe(EXPECTED.wishes - 4);
      }),
    TIMEOUT,
  );

  it(
    'ne réinsère pas les vœux d’un étudiant qui a vidé sa liste (wishes_version > 1)',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        const [student] = await tx.select().from(students).where(eq(students.externalId, 'etu-0002'));
        if (!student) throw new Error('etu-0002 absent');
        await tx.delete(wishes).where(eq(wishes.studentId, student.id));
        await tx.update(students).set({ wishesVersion: 2 }).where(eq(students.id, student.id));

        const summary = await runSeed(tx);

        expect(summary.insertedWishes).toBe(0);
        expect(await tx.select().from(wishes).where(eq(wishes.studentId, student.id))).toEqual([]);
      }),
    TIMEOUT,
  );

  it(
    'réinsère les vœux d’un étudiant sans vœu qui n’a jamais modifié sa liste (wishes_version = 1)',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        const [student] = await tx.select().from(students).where(eq(students.externalId, 'etu-0003'));
        if (!student) throw new Error('etu-0003 absent');
        await tx.delete(wishes).where(eq(wishes.studentId, student.id));

        const summary = await runSeed(tx);

        expect(summary.insertedWishes).toBe(5);
        expect((await tx.select().from(wishes).where(eq(wishes.studentId, student.id))).length).toBe(5);
      }),
    TIMEOUT,
  );

  it(
    'rétablit au reseed les colonnes fournies par data/ et le générateur',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        const [student] = await tx
          .select({ id: students.id, gpa: students.gpa })
          .from(students)
          .where(eq(students.externalId, 'etu-0001'));
        const [destination] = await tx
          .select({ id: destinations.id, city: destinations.city })
          .from(destinations)
          .orderBy(destinations.slug)
          .limit(1);
        if (!student || !destination) throw new Error('données de démo absentes');

        await tx.update(students).set({ gpa: 0.01 }).where(eq(students.id, student.id));
        await tx.update(destinations).set({ city: 'Ville modifiée' }).where(eq(destinations.id, destination.id));
        await runSeed(tx);

        const [studentAfter] = await tx.select({ gpa: students.gpa }).from(students).where(eq(students.id, student.id));
        const [destinationAfter] = await tx
          .select({ city: destinations.city })
          .from(destinations)
          .where(eq(destinations.id, destination.id));
        expect(studentAfter?.gpa).toBe(student.gpa);
        expect(destinationAfter?.city).toBe(destination.city);
      }),
    TIMEOUT,
  );

  it(
    'ne change pas updated_at quand le reseed ne change aucune valeur',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        // now() est constant dans une transaction : on force une date passée pour voir une réécriture.
        const past = new Date('2000-01-01T00:00:00Z');
        await tx.execute(sql`update ${destinations} set updated_at = ${past.toISOString()}`);
        await tx.execute(sql`update ${students} set updated_at = ${past.toISOString()}`);
        await runSeed(tx);

        const dates = await tx.execute<{ d: string; s: string }>(
          sql`select (select max(updated_at) from ${destinations})::text as d, (select max(updated_at) from ${students})::text as s`,
        );
        expect(dates[0]).toEqual({ d: '2000-01-01 00:00:00+00', s: '2000-01-01 00:00:00+00' });
      }),
    TIMEOUT,
  );

  it(
    'refuse une destination présente en base mais absente de data/, sans rien écrire',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        // Une modification que le seed corrigerait s'il écrivait : elle doit survivre à l'échec.
        await tx.update(students).set({ gpa: 0.01 }).where(eq(students.externalId, 'etu-0001'));
        await tx.insert(destinations).values({
          slug: 'universite-retiree',
          name: 'Université retirée',
          city: 'Nulle part',
          country: 'Fictif',
          countryCode: 'FR',
          continent: 'europe',
          latitude: 0,
          longitude: 0,
          wikidataId: 'Q0',
          website: 'https://exemple.test',
          ranking: {
            name: 'THE World University Rankings 2027',
            rank: null,
            tied: false,
            status: 'reporter',
            the_name: 'x',
            source: 'https://www.timeshighereducation.com/world-university-rankings/x',
          },
          engineeringPrograms: 'x',
          sources: {
            identity: 'https://x.test',
            coordinates: 'https://x.test',
            website: 'https://x.test',
            engineering_programs: 'https://x.test',
          },
        });
        const before = await counts(tx);

        const error = await runSeed(tx).then(
          () => undefined,
          (e: unknown) => e,
        );
        expect(error).toBeInstanceOf(DestinationsError);
        expect((error as DestinationsError).message).toContain('universite-retiree');

        expect(await counts(tx)).toEqual(before);
        const [student] = await tx
          .select({ gpa: students.gpa })
          .from(students)
          .where(eq(students.externalId, 'etu-0001'));
        expect(student?.gpa).toBe(0.01);
      }),
    TIMEOUT,
  );

  it(
    'échoue sans écrire si data/raw est invalide (continent manquant)',
    () =>
      inRollback(async (tx) => {
        const before = await counts(tx);
        const raw = fileURLToPath(new URL('../../../data/raw', import.meta.url));
        const dir = join(tmpdir(), `mobility-seed-${process.pid}-${Date.now()}`);
        mkdirSync(dir, { recursive: true });
        for (const continent of ['europe', 'asia', 'north-america', 'africa', 'south-america']) {
          writeFileSync(join(dir, `${continent}.json`), readFileSync(join(raw, `${continent}.json`)));
        }
        try {
          await expect(runSeed(tx, dir)).rejects.toThrow(/oceania\.json : fichier absent/);
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
        expect(await counts(tx)).toEqual(before);
      }),
    TIMEOUT,
  );
});

describe.skipIf(!db)(`contraintes de la base (transaction annulée)${SKIPPED}`, () => {
  it(
    'refuse les valeurs hors bornes et les incohérences',
    () =>
      inRollback(async (tx) => {
        await runSeed(tx);
        // Les comptes de démo (seed-accounts) lient un profil aux premiers étudiants : on teste
        // les contraintes sur des étudiants sans profil, pour rester valide sur une base seedée.
        const [a, b] = await tx
          .select({ id: students.id })
          .from(students)
          .leftJoin(profiles, eq(profiles.studentId, students.id))
          .where(isNull(profiles.id))
          .orderBy(students.externalId)
          .limit(2);
        const [d1, d2] = await tx
          .select({ id: destinations.id })
          .from(destinations)
          .orderBy(destinations.slug)
          .limit(2);
        if (!a || !b || !d1 || !d2) throw new Error('données de démo absentes');
        // Un étudiant sans vœu, pour tester chaque règle de `wishes` isolément.
        await tx.delete(wishes).where(eq(wishes.studentId, a.id));
        await tx.insert(wishes).values({ studentId: a.id, destinationId: d1.id, rank: 1 });

        /** `update students set <assignments>` sur l'étudiant b (valeurs littérales de test). */
        const s = (assignments: string) =>
          sql`update ${students} set ${sql.raw(assignments)} where ${students.id} = ${b.id}`;

        // Vœux : rang 6, rang en double, même destination deux fois.
        await expectRefused(
          tx,
          sql`insert into ${wishes} (student_id, destination_id, rank) values (${a.id}, ${d2.id}, 6)`,
          /wishes_rank_range/,
        );
        await expectRefused(
          tx,
          sql`insert into ${wishes} (student_id, destination_id, rank) values (${a.id}, ${d2.id}, 1)`,
          /wishes_student_rank_unique/,
        );
        await expectRefused(
          tx,
          sql`insert into ${wishes} (student_id, destination_id, rank) values (${a.id}, ${d1.id}, 2)`,
          /wishes_student_destination_unique/,
        );

        // Étudiants : GPA 4,5 ; IELTS 7,3 ; TOEIC 1000 ; score associatif 120.
        await expectRefused(tx, s('gpa = 4.5'), /students_gpa_range/);
        await expectRefused(tx, s("english_test = 'IELTS', english_score = 7.3"), /students_english_score_range/);
        // numeric(4,1) ne peut pas contenir 1000 : refus avant même la contrainte check.
        await expectRefused(
          tx,
          s("english_test = 'TOEIC', english_score = 1000"),
          /numeric field overflow|students_english_score_range/,
        );
        await expectRefused(tx, s("english_test = 'TOEIC', english_score = 700.5"), /students_english_score_range/);
        await expectRefused(tx, s('associative_score = 120'), /students_associative_score_range/);

        // Destinations : seats 0.
        await expectRefused(
          tx,
          sql`update ${destinations} set seats = 0 where ${destinations.id} = ${d1.id}`,
          /destinations_seats_positive/,
        );

        // Destinations : formats et bornes.
        const d = (assignments: string) =>
          sql`update ${destinations} set ${sql.raw(assignments)} where ${destinations.id} = ${d1.id}`;
        await expectRefused(tx, d("country_code = 'fr'"), /destinations_country_code_format/);
        await expectRefused(tx, d('latitude = 91'), /destinations_latitude_range/);
        await expectRefused(tx, d('longitude = 181'), /destinations_longitude_range/);
        await expectRefused(tx, d('min_gpa = 4.5'), /destinations_min_gpa_range/);
        await expectRefused(tx, d('duration_months = 0'), /destinations_duration_months_positive/);
        await expectRefused(tx, d('tuition_fees_eur = -1'), /destinations_tuition_fees_eur_non_negative/);

        // Étudiants : attributes doit être un objet, wishes_version >= 1.
        await expectRefused(tx, s("attributes = '[]'::jsonb"), /students_attributes_object/);
        await expectRefused(tx, s('wishes_version = 0'), /students_wishes_version_positive/);

        // Clé étrangère restrict : une destination visée par un vœu ne peut pas être supprimée.
        await expectRefused(
          tx,
          sql`delete from ${destinations} where ${destinations.id} = ${d1.id}`,
          /wishes_destination_id_destinations_id_fk/,
        );

        // Profils : admin avec student_id, student sans.
        const userId = randomUUID();
        await tx.execute(sql`insert into auth.users (id) values (${userId})`);
        await expectRefused(
          tx,
          sql`insert into ${profiles} (id, role, student_id) values (${userId}, 'admin', ${a.id})`,
          /profiles_role_student/,
        );
        await expectRefused(
          tx,
          sql`insert into ${profiles} (id, role) values (${userId}, 'student')`,
          /profiles_role_student/,
        );
        await tx.insert(profiles).values({ id: userId, role: 'student', studentId: a.id });

        // Clé étrangère restrict : un étudiant lié à un profil ne peut pas être supprimé.
        await expectRefused(
          tx,
          sql`delete from ${students} where ${students.id} = ${a.id}`,
          /profiles_student_id_students_id_fk/,
        );
        // Clé étrangère en cascade : supprimer un étudiant (sans profil) supprime ses vœux.
        expect((await tx.select({ n: count() }).from(wishes).where(eq(wishes.studentId, b.id)))[0]?.n).toBe(5);
        await tx.delete(students).where(eq(students.id, b.id));
        expect((await tx.select({ n: count() }).from(wishes).where(eq(wishes.studentId, b.id)))[0]?.n).toBe(0);

        // Campagnes : une seule active.
        await expectRefused(
          tx,
          sql`insert into ${campaigns} (name) values ('Deuxième campagne')`,
          /campaigns_single_active/,
        );
        await tx.insert(campaigns).values({ name: 'Campagne archivée', isActive: false });
      }),
    TIMEOUT,
  );
});

// Écriture du seed (AD-9, AD-10, AD-13), séparée de la commande (seed.ts) pour être testable. Relançable sur une base qui a déjà vécu :
// toutes les validations sont faites avant la première écriture, et tout s'écrit dans une
// seule transaction. Règle d'écriture par entité :
// - destinations, étudiants, critères système : upsert sur la clé naturelle, pour les seules
//   colonnes fournies par data/ ou le générateur (`attributes` et `wishes_version` des
//   étudiants ne sont renseignés qu'à l'insertion) ;
// - vœux : insérés seulement pour un étudiant qui n'en a aucun et dont `wishes_version` vaut 1
//   (un étudiant qui a vidé sa liste via l'API ne retrouve pas ses vœux générés) ;
// - campagne : insérée seulement si aucune n'existe, son état n'est jamais modifié.
// Le seed ne supprime jamais rien.
import { fileURLToPath } from 'node:url';
import { getTableColumns, gt, type SQL, sql } from 'drizzle-orm';
import { toSnakeCase } from 'drizzle-orm/casing';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import type { Database } from './client';
import { loadDestinations } from './destinations';
import { campaigns, criteria, destinations, students, wishes } from './schema';
import { assertNoRemovedDestinations, buildSeedData, initialWishRows } from './seed-data';

const RAW_DIR = fileURLToPath(new URL('../../../data/raw', import.meta.url));

/**
 * Clause `on conflict do update` limitée aux colonnes fournies : chaque colonne reprend
 * `excluded.<colonne>`, et la ligne n'est réécrite (avec `updated_at = now()`) que si
 * l'une d'elles a changé. `updated_at` reste ainsi fiable pour le cache du mobile.
 */
function upsertSet<T extends PgTable>(table: T, keys: readonly string[]): { set: Record<string, SQL>; setWhere: SQL } {
  const columns = getTableColumns(table) as Record<string, PgColumn>;
  const set: Record<string, SQL> = { updatedAt: sql`now()` };
  const current: SQL[] = [];
  const incoming: SQL[] = [];
  for (const key of keys) {
    const column = columns[key];
    if (!column) throw new Error(`colonne inconnue : ${key}`);
    // Nom en base : le client applique `casing: 'snake_case'` (client.ts).
    const name = sql.identifier(toSnakeCase(column.name));
    set[key] = sql`excluded.${name}`;
    current.push(sql`${table}.${name}`);
    incoming.push(sql`excluded.${name}`);
  }
  return { set, setWhere: sql`(${sql.join(current, sql`, `)}) is distinct from (${sql.join(incoming, sql`, `)})` };
}

/** Colonnes fournies par au moins une ligne (union des clés), hors clé naturelle. */
const updatableKeys = (rows: readonly object[], naturalKey: string): string[] =>
  [...new Set(rows.flatMap((row) => Object.keys(row)))].filter((key) => key !== naturalKey);

/** Base ou transaction : `runSeed` ouvre une transaction (ou un savepoint dans une transaction fournie). */
export type SeedTransaction = Parameters<Parameters<Database['transaction']>[0]>[0];
export type SeedExecutor = Database | SeedTransaction;

export interface SeedSummary {
  readonly destinations: number;
  readonly students: number;
  readonly insertedWishes: number;
  readonly criteria: number;
  readonly campaignCreated: boolean;
}

/**
 * Charge data/ et le générateur, valide tout, puis écrit dans une seule transaction.
 * Lève DestinationsError ou SeedError sans rien écrire si les données sont incohérentes.
 */
export async function runSeed(db: SeedExecutor, rawDir: string = RAW_DIR): Promise<SeedSummary> {
  // 1. Validations sans écriture : data/ (6 continents, quotas, sources), vœux résolus.
  const data = buildSeedData(loadDestinations(rawDir));
  if (data.destinations.length === 0 || data.students.length === 0 || data.criteria.length === 0) {
    throw new Error('données de démo vides');
  }

  return db.transaction(async (tx) => {
    // 2. Dernière validation, avant la première écriture : aucune destination retirée de data/.
    const existing = await tx.select({ slug: destinations.slug }).from(destinations);
    assertNoRemovedDestinations(
      existing.map((d) => d.slug),
      data.destinations,
    );

    // 3. Upserts sur clé naturelle.
    const destinationIds = await tx
      .insert(destinations)
      .values([...data.destinations])
      .onConflictDoUpdate({
        target: destinations.slug,
        ...upsertSet(destinations, updatableKeys(data.destinations, 'slug')),
      })
      .returning({ id: destinations.id, slug: destinations.slug });

    const studentIds = await tx
      .insert(students)
      .values([...data.students])
      .onConflictDoUpdate({
        target: students.externalId,
        ...upsertSet(students, updatableKeys(data.students, 'externalId')),
      })
      .returning({ id: students.id, externalId: students.externalId });

    await tx
      .insert(criteria)
      .values([...data.criteria])
      .onConflictDoUpdate({ target: criteria.key, ...upsertSet(criteria, updatableKeys(data.criteria, 'key')) });

    // `returning` ne renvoie pas les lignes inchangées (setWhere faux) : on relit les identifiants.
    const allDestinations =
      destinationIds.length === data.destinations.length
        ? destinationIds
        : await tx.select({ id: destinations.id, slug: destinations.slug }).from(destinations);
    const allStudents =
      studentIds.length === data.students.length
        ? studentIds
        : await tx.select({ id: students.id, externalId: students.externalId }).from(students);

    // 4. Vœux initiaux, pour les seuls étudiants sans vœu qui n'ont jamais modifié leur liste
    //    (wishes_version = 1) : un étudiant qui a vidé sa liste via l'API la garde vide.
    const withWishes = await tx.selectDistinct({ studentId: wishes.studentId }).from(wishes);
    const edited = await tx.select({ studentId: students.id }).from(students).where(gt(students.wishesVersion, 1));
    const wishRows = initialWishRows(
      data.wishes,
      new Map(allStudents.map((s) => [s.externalId, s.id])),
      new Map(allDestinations.map((d) => [d.slug, d.id])),
      new Set([...withWishes, ...edited].map((w) => w.studentId)),
    );
    if (wishRows.length > 0) await tx.insert(wishes).values(wishRows);

    // 5. Campagne, seulement si aucune n'existe.
    const [anyCampaign] = await tx.select({ id: campaigns.id }).from(campaigns).limit(1);
    if (!anyCampaign) await tx.insert(campaigns).values(data.campaign);

    return {
      destinations: data.destinations.length,
      students: data.students.length,
      insertedWishes: wishRows.length,
      criteria: data.criteria.length,
      campaignCreated: !anyCampaign,
    };
  });
}

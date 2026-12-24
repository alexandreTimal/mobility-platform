// Cas d'usage : remplacement atomique de la liste de vœux de l'étudiant (AD-3, AD-9, AD-16).
// La route a validé la entrée (Zod) et l'en-tête `If-Match` ; ici :
// 1. étudiant + version courante (lecture hors transaction) ;
// 2. résolution des slugs → ids (ordre conservé) ;
// 3. transaction : lecture de l'état de la campagne, incrément conditionnel de
//    `wishes_version` (WHERE id AND wishes_version), suppression des anciens vœux,
//    insertion des nouveaux (rangs 1..n) ; réponse reconstruite.

import { findProfile, schema } from '@mobility/db';
import { and, eq, inArray } from 'drizzle-orm';

const { campaigns, destinations, students, wishes } = schema;

import type { Database } from '@mobility/db';
import { type ReplaceWishesCommand, type WishesResponse, wishesResponseSchema } from '@mobility/shared';
import { type CatalogueRow, toSummary } from './destinationMappers';
import { buildNewWishes } from './wishesRules';

export type ReplaceWishesResult =
  | { readonly kind: 'ok'; readonly response: WishesResponse }
  | { readonly kind: 'student_not_found' }
  | { readonly kind: 'unknown_destination'; readonly slugs: string[] }
  | { readonly kind: 'campaign_closed' }
  | { readonly kind: 'version_conflict'; readonly currentVersion: number };

export async function replaceWishes(
  db: Database,
  userId: string,
  command: ReplaceWishesCommand,
): Promise<ReplaceWishesResult> {
  const profile = await findProfile(db, userId);
  if (!profile?.studentId) return { kind: 'student_not_found' };

  const [student] = await db
    .select({ id: students.id, wishesVersion: students.wishesVersion })
    .from(students)
    .where(eq(students.id, profile.studentId))
    .limit(1);
  if (!student) return { kind: 'student_not_found' };

  // Résolution des slugs dans l'ordre de la liste (ordre = rangs).
  const rows = await db.select().from(destinations).where(inArray(destinations.slug, command.destinationSlugs));
  const bySlug = new Map<string, CatalogueRow>();
  for (const row of rows) bySlug.set(row.slug, row as unknown as CatalogueRow);
  const ordered: { slug: string; id: string }[] = [];
  const unknown: string[] = [];
  for (const slug of command.destinationSlugs) {
    const row = bySlug.get(slug);
    if (!row) unknown.push(slug);
    else ordered.push({ slug, id: row.id });
  }
  if (unknown.length > 0) return { kind: 'unknown_destination', slugs: unknown };

  const newWishes = buildNewWishes(student.id, ordered);
  const summaryById = new Map<string, CatalogueRow>();
  for (const row of rows) summaryById.set(row.id, row as unknown as CatalogueRow);

  return await db.transaction(async (tx): Promise<ReplaceWishesResult> => {
    // 1. Lire l'état de la campagne dans la transaction (AD-16).
    const [campaign] = await tx
      .select({ state: campaigns.state })
      .from(campaigns)
      .where(eq(campaigns.isActive, true))
      .limit(1);
    if (campaign?.state !== 'open') return { kind: 'campaign_closed' };

    // 2. Incrément conditionnel de la version : évite l'écriture perdue sur PUT
    //    simultanés (même If-Match). Si aucune ligne n'est modifiée, la version
    //    attendue ne correspond plus → version_conflict.
    const updated = await tx
      .update(students)
      .set({ wishesVersion: student.wishesVersion + 1 })
      .where(and(eq(students.id, student.id), eq(students.wishesVersion, command.expectedVersion)))
      .returning({ wishesVersion: students.wishesVersion });

    if (updated.length === 0) {
      return { kind: 'version_conflict', currentVersion: student.wishesVersion };
    }

    // 3. Suppression des anciens vœux, insertion des nouveaux (rangs 1..n).
    await tx.delete(wishes).where(eq(wishes.studentId, student.id));
    const inserted = await tx
      .insert(wishes)
      .values(newWishes)
      .returning({ id: wishes.id, rank: wishes.rank, destinationId: wishes.destinationId });

    const response: WishesResponse = {
      version: student.wishesVersion + 1,
      wishes: inserted.map((row) => {
        const destination = summaryById.get(row.destinationId);
        if (!destination) throw new Error(`destination ${row.destinationId} introuvable après insertion`);
        return { id: row.id, rank: row.rank, destination: toSummary(destination) };
      }),
    };
    return { kind: 'ok', response: wishesResponseSchema.parse(response) };
  });
}

// Cas d'usage : remplacement atomique de la liste de vœux de l'étudiant (AD-3, AD-9, AD-16).
// La route a validé la entrée (Zod) et l'en-tête `If-Match` ; ici :
// 1. étudiant + version courante + état de la campagne ;
// 2. décision pure (campaign/version) ;
// 3. résolution des slugs → ids (ordre conservé) ;
// 4. transaction : suppression des anciens vœux, insertion des nouveaux (rangs 1..n),
//    incrément de `wishes_version` ; réponse reconstruite.

import { findProfile, schema } from '@mobility/db';
import { eq, inArray } from 'drizzle-orm';

const { campaigns, destinations, students, wishes } = schema;

import type { Database } from '@mobility/db';
import { type ReplaceWishesCommand, type WishesResponse, wishesResponseSchema } from '@mobility/shared';
import { type CatalogueRow, toSummary } from './destinationMappers';
import { buildNewWishes, decideWishesWrite } from './wishesRules';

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

  const [campaign] = await db
    .select({ state: campaigns.state })
    .from(campaigns)
    .where(eq(campaigns.isActive, true))
    .limit(1);
  const campaignState = campaign?.state ?? null;

  const decision = decideWishesWrite(campaignState, student.wishesVersion, command.expectedVersion);
  if (decision.kind === 'campaign_closed') return { kind: 'campaign_closed' };
  if (decision.kind === 'version_conflict') {
    return { kind: 'version_conflict', currentVersion: decision.currentVersion };
  }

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
    await tx.delete(wishes).where(eq(wishes.studentId, student.id));
    const inserted = await tx
      .insert(wishes)
      .values(newWishes)
      .returning({ id: wishes.id, rank: wishes.rank, destinationId: wishes.destinationId });
    await tx
      .update(students)
      .set({ wishesVersion: student.wishesVersion + 1 })
      .where(eq(students.id, student.id));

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

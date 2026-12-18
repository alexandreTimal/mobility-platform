// Cas d'usage : lecture des vœux de l'étudiant authentifié (AD-3, AD-9).
// Prend l'identifiant Auth (`userId`) ; résout le profil → étudiant (le rôle et le lien
// sont lus en base, AD-5). Renvoie `null` si l'étudiant n'existe pas (route → 404).

import type { Database } from '@mobility/db';
import { findProfile, schema } from '@mobility/db';
import { type WishesResponse, wishesResponseSchema } from '@mobility/shared';
import { asc, eq, inArray } from 'drizzle-orm';
import { type CatalogueRow, toSummary } from './destinationMappers';

const { destinations, students, wishes } = schema;

export async function getWishes(db: Database, userId: string): Promise<WishesResponse | null> {
  const profile = await findProfile(db, userId);
  if (!profile?.studentId) return null;

  const [student] = await db
    .select({ id: students.id, wishesVersion: students.wishesVersion })
    .from(students)
    .where(eq(students.id, profile.studentId))
    .limit(1);
  if (!student) return null;

  const wishRows = await db
    .select({ id: wishes.id, rank: wishes.rank, destinationId: wishes.destinationId })
    .from(wishes)
    .where(eq(wishes.studentId, student.id))
    .orderBy(asc(wishes.rank));

  if (wishRows.length === 0) {
    return wishesResponseSchema.parse({ version: student.wishesVersion, wishes: [] });
  }

  const destinationIds = [...new Set(wishRows.map((w) => w.destinationId))];
  const rows = await db.select().from(destinations).where(inArray(destinations.id, destinationIds));
  const byId = new Map<string, CatalogueRow>();
  for (const row of rows) byId.set(row.id, row as unknown as CatalogueRow);

  return wishesResponseSchema.parse({
    version: student.wishesVersion,
    wishes: wishRows.map((wish) => {
      const destination = byId.get(wish.destinationId);
      if (!destination) throw new Error(`destination ${wish.destinationId} introuvable pour un vœu`);
      return { id: wish.id, rank: wish.rank, destination: toSummary(destination) };
    }),
  });
}

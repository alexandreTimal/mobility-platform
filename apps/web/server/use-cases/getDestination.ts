// Cas d'usage : fiche détaillée d'une destination par slug (AD-3, AD-10).
// Lecture seule ; renvoie `null` si le slug n'existe pas (la route répond 404).

import { schema } from '@mobility/db';
import { eq } from 'drizzle-orm';

const { destinations } = schema;

import type { Database } from '@mobility/db';
import type { DestinationDetail } from '@mobility/shared';
import { type CatalogueRow, toDetail } from './destinationMappers';

export async function getDestination(db: Database, slug: string): Promise<DestinationDetail | null> {
  const rows = await db.select().from(destinations).where(eq(destinations.slug, slug)).limit(1);
  if (rows.length === 0) return null;
  return toDetail(rows[0] as unknown as CatalogueRow);
}

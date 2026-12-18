// Cas d'usage : catalogue des destinations avec filtres et pagination (AD-3, AD-10).
// La route n'authentifie/valide/serielle que ; ici : lecture base + construction de la
// réponse via le mapper pur (filtre/ tri/ pagination). Aucune écriture (AD-9).
//
// Le catalogue compte 100 lignes : on lit tout (trié par slug) et on applique les
// filtres en mémoire via `buildCatalogue`. À plus grande échelle, il faudra repasser
// les filtres en SQL (index) ; le comportement reste identique.

import { schema } from '@mobility/db';
import { asc } from 'drizzle-orm';

const { destinations } = schema;

import type { Database } from '@mobility/db';
import type { DestinationFilters, DestinationListResponse } from '@mobility/shared';
import { buildCatalogue, type CatalogueRow } from './destinationMappers';

export async function listDestinations(db: Database, filters: DestinationFilters): Promise<DestinationListResponse> {
  const rows = await db.select().from(destinations).orderBy(asc(destinations.slug));
  return buildCatalogue(rows as unknown as CatalogueRow[], filters);
}

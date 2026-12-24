// `GET /api/v1/destinations` — catalogue avec filtres et pagination (AD-2, AD-3).
// Route publique : valide les filtres (Zod), appelle un cas d'usage, sérialise (AD-2).

import { getDb } from '@mobility/db';
import {
  apiError,
  type DestinationFilters,
  destinationFiltersSchema,
  destinationListResponseSchema,
} from '@mobility/shared';
import { authorizeRequest } from '@/server/auth';
import { listDestinations } from '@/server/use-cases/listDestinations';

export const dynamic = 'force-dynamic';

type FilterParse =
  | { readonly ok: true; readonly filters: DestinationFilters }
  | { readonly ok: false; readonly details: unknown };

function readFilters(request: Request): FilterParse {
  const url = new URL(request.url);
  const search = url.searchParams;
  const raw = {
    continent: search.get('continent') ?? undefined,
    country: search.get('country') ?? undefined,
    countryCode: search.get('countryCode') ?? undefined,
    language: search.get('language') ?? undefined,
    englishLevel: search.get('englishLevel') ?? undefined,
    maxCostOfLiving: search.get('maxCostOfLiving') ? Number(search.get('maxCostOfLiving')) : undefined,
    limit: search.get('limit') ? Number(search.get('limit')) : undefined,
    offset: search.get('offset') ? Number(search.get('offset')) : undefined,
  };
  const parsed = destinationFiltersSchema.safeParse(raw);
  return parsed.success ? { ok: true, filters: parsed.data } : { ok: false, details: parsed.error.flatten() };
}

export async function GET(request: Request): Promise<Response> {
  const auth = await authorizeRequest(request, 'public');
  if (!auth.ok) return auth.response;

  const parsed = readFilters(request);
  if (!parsed.ok) {
    return Response.json(apiError('VALIDATION_ERROR', 'Filtres invalides.', parsed.details), { status: 422 });
  }

  const body = await listDestinations(getDb(), parsed.filters);
  const validated = destinationListResponseSchema.parse(body);
  return Response.json(validated);
}

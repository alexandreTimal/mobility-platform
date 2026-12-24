// `GET /api/v1/destinations/{slug}` — fiche détaillée (AD-2, AD-3).
// Route publique ; `null` du cas d'usage → 404. Sortie validée par le schéma (AD-2).

import { getDb } from '@mobility/db';
import { apiError, destinationDetailSchema } from '@mobility/shared';
import { authorizeRequest } from '@/server/auth';
import { getDestination } from '@/server/use-cases/getDestination';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }): Promise<Response> {
  const auth = await authorizeRequest(request, 'public');
  if (!auth.ok) return auth.response;

  const { slug } = await params;
  const detail = await getDestination(getDb(), slug);
  if (!detail) {
    return Response.json(apiError('NOT_FOUND', 'Destination introuvable.'), { status: 404 });
  }
  // Validation de sortie (AD-2) : toute sortie conforme passe, sinon on échoue bruyamment.
  return Response.json(destinationDetailSchema.parse(detail));
}

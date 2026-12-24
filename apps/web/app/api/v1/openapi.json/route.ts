// `GET /api/v1/openapi.json` — spécification générée depuis les schémas Zod (AD-2).
// Publique et sans logique métier : elle renvoie le document construit par `buildOpenApiDocument`.
import { buildOpenApiDocument } from '@mobility/shared';
import { authorizeRequest } from '@/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const auth = await authorizeRequest(request, 'public');
  if (!auth.ok) return auth.response;
  return Response.json(buildOpenApiDocument());
}

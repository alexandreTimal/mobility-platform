// Première route protégée de l'API (AD-3, AD-5) : l'identité de l'utilisateur
// connecté. Accessible à tout rôle (étudiant comme admin), par cookie ou Bearer.
import { meResponseSchema } from '@mobility/shared';
import { authorizeRequest } from '@/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const result = await authorizeRequest(request, 'authenticated');
  if (!result.ok) {
    return result.response;
  }
  // `authenticated` garantit une identité : la sortie est validée par le schéma (AD-2).
  const body = meResponseSchema.parse({ user: result.user });
  return Response.json(body);
}

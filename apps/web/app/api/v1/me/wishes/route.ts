// `GET /api/v1/me/wishes` et `PUT /api/v1/me/wishes` — vœux de l'étudiant connecté
// (AD-2, AD-3, AD-9, AD-16). Rôle `student` ; le remplacement atomique (PUT) utilise
// `If-Match` = version courante et exige la campagne `open` (409 sinon). La route
// n'orchestre pas la règle : elle délègue au cas d'usage + aux règles pures.

import { getDb } from '@mobility/db';
import { apiError, type ReplaceWishesCommand, replaceWishesSchema } from '@mobility/shared';
import { authorizeRequest } from '@/server/auth';
import { getWishes } from '@/server/use-cases/getWishes';
import { replaceWishes } from '@/server/use-cases/replaceWishes';
import { parseIfMatchVersion } from '@/server/use-cases/wishesRules';

export const dynamic = 'force-dynamic';

function conflict(code: 'WISH_VERSION_CONFLICT' | 'WISHES_CLOSED', message: string, details?: unknown): Response {
  return Response.json(apiError(code, message, details), { status: 409 });
}

export async function GET(request: Request): Promise<Response> {
  const auth = await authorizeRequest(request, 'student');
  if (!auth.ok) return auth.response;
  if (!auth.user) return Response.json(apiError('UNAUTHORIZED', 'Authentification requise.'), { status: 401 });

  const wishes = await getWishes(getDb(), auth.user.id);
  if (!wishes) {
    return Response.json(apiError('NOT_FOUND', 'Aucun profil étudiant associé à ce compte.'), { status: 404 });
  }
  return Response.json(wishes);
}

export async function PUT(request: Request): Promise<Response> {
  const auth = await authorizeRequest(request, 'student');
  if (!auth.ok) return auth.response;
  if (!auth.user) return Response.json(apiError('UNAUTHORIZED', 'Authentification requise.'), { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(apiError('VALIDATION_ERROR', 'Corps de requête non valide (JSON attendu).'), { status: 422 });
  }
  const parsed = replaceWishesSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(apiError('VALIDATION_ERROR', 'Liste de vœux invalide.', parsed.error.flatten()), {
      status: 422,
    });
  }

  const expectedVersion = parseIfMatchVersion(request.headers.get('if-match'));
  if (expectedVersion === null) {
    return conflict('WISH_VERSION_CONFLICT', 'En-tête If-Match (version courante) requis et numérique.');
  }

  const command: ReplaceWishesCommand = {
    destinationSlugs: parsed.data.destinationSlugs,
    expectedVersion,
  };
  const result = await replaceWishes(getDb(), auth.user.id, command);

  switch (result.kind) {
    case 'ok':
      return Response.json(result.response, { status: 200 });
    case 'student_not_found':
      return Response.json(apiError('NOT_FOUND', 'Aucun profil étudiant associé à ce compte.'), { status: 404 });
    case 'unknown_destination':
      return Response.json(
        apiError('VALIDATION_ERROR', 'Une ou plusieurs destinations sont introuvables.', {
          unknownSlugs: result.slugs,
        }),
        { status: 422 },
      );
    case 'campaign_closed':
      return conflict('WISHES_CLOSED', 'La campagne n’est pas ouverte : les vœux ne sont pas modifiables.');
    case 'version_conflict':
      return conflict('WISH_VERSION_CONFLICT', 'La liste de vœux a changé ; rechargez et réessayez.', {
        currentVersion: result.currentVersion,
      });
  }
}

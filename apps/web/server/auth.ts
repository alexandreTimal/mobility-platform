import type { RequiredRole, Role } from '@mobility/shared';
import { type AuthorizeResult, authorize, type SessionClaims } from './authorize';
import { createBearerSupabaseClient, createCookieSupabaseClient } from './supabase';

// Câblage du helper d'autorisation sur Supabase Auth (AD-5) : jeton Bearer
// (mobile) prioritaire, sinon cookie de session (web). La vérification se fait
// côté serveur via `getClaims()`.

function toClaims(claims: { sub?: string; email?: string }, via: SessionClaims['via']): SessionClaims | null {
  if (!claims.sub) {
    return null;
  }
  return { userId: claims.sub, email: claims.email ?? null, via };
}

async function getClaimsFromRequest(request: Request): Promise<SessionClaims | null> {
  const header = request.headers.get('authorization');
  if (header?.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (token === '') {
      return null;
    }
    const { data, error } = await createBearerSupabaseClient().auth.getClaims(token);
    if (error || !data) {
      return null;
    }
    return toClaims(data.claims, 'bearer');
  }

  const client = await createCookieSupabaseClient();
  const { data, error } = await client.auth.getClaims();
  if (error || !data) {
    return null;
  }
  return toClaims(data.claims, 'cookie');
}

/**
 * Lecture du rôle en base. La table `profiles` n'existe pas encore (#8) :
 * aucun rôle ne peut être lu, toute route non publique répond donc 403.
 * TODO(#8) : remplacer par une requête `packages/db` sur `profiles`.
 */
async function getRoleFromDatabase(_userId: string): Promise<Role | null> {
  return null;
}

/**
 * Point d'entrée unique des routes de l'API (AD-5) : chaque route déclare son
 * exigence (`public`, `student`, `admin`) et appelle ce helper en premier.
 */
export function authorizeRequest(request: Request, required: RequiredRole): Promise<AuthorizeResult> {
  return authorize(request, required, {
    getClaims: getClaimsFromRequest,
    getRole: getRoleFromDatabase,
  });
}

export type { AuthenticatedUser, AuthorizeResult } from './authorize';

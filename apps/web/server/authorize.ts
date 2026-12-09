import { apiError, type ErrorCode, type RequiredRole, type Role } from '@mobility/shared';

// Cœur du helper d'autorisation unique (AD-5), sans I/O : les dépendances
// (vérification du jeton, lecture du rôle en base) sont injectées, ce qui le
// rend testable et indépendant de Supabase.

/** Identité vérifiée côté serveur, avant lecture du rôle. */
export interface SessionClaims {
  /** Identifiant utilisateur (claim `sub`), jamais lu depuis le corps ou l'URL. */
  userId: string;
  email: string | null;
  /** Mode d'authentification : cookie (web) ou jeton Bearer (mobile). */
  via: 'cookie' | 'bearer';
}

/** Utilisateur autorisé : identité + rôle lu en base. */
export interface AuthenticatedUser {
  id: string;
  email: string | null;
  role: Role;
}

export interface AuthorizeDeps {
  /** Vérifie la session (cookie ou Bearer) et renvoie les claims, ou null. */
  getClaims: (request: Request) => Promise<SessionClaims | null>;
  /** Lit le rôle en base (table `profiles`, #8), ou null si aucun profil. */
  getRole: (userId: string) => Promise<Role | null>;
}

export type AuthorizeResult = { ok: true; user: AuthenticatedUser | null } | { ok: false; response: Response };

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function deny(status: 401 | 403, code: ErrorCode, message: string): AuthorizeResult {
  return { ok: false, response: Response.json(apiError(code, message), { status }) };
}

/**
 * Une requête mutante authentifiée par cookie doit venir de notre origine
 * (protection CSRF, en plus de `SameSite=Lax`, AD-5). Les navigateurs envoient
 * toujours `Origin` sur ces requêtes ; son absence vaut refus.
 */
export function hasValidOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (origin === null) {
    return false;
  }
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

/**
 * Autorise (ou non) une requête pour l'exigence déclarée par la route.
 *
 * - `public` : toujours autorisé, sans identité.
 * - `authenticated` : session vérifiée et profil existant, quel que soit le rôle.
 * - `student` / `admin` : comme `authenticated`, plus égalité stricte du rôle
 *   (un admin n'accède pas aux routes étudiant : les données `/me/...` n'ont
 *   de sens que pour un étudiant).
 */
export async function authorize(
  request: Request,
  required: RequiredRole,
  deps: AuthorizeDeps,
): Promise<AuthorizeResult> {
  if (required === 'public') {
    return { ok: true, user: null };
  }

  const claims = await deps.getClaims(request);
  if (claims === null) {
    return deny(401, 'UNAUTHORIZED', 'Authentification requise.');
  }

  if (claims.via === 'cookie' && MUTATING_METHODS.has(request.method) && !hasValidOrigin(request)) {
    return deny(403, 'INVALID_ORIGIN', "L'origine de la requête n'est pas autorisée.");
  }

  const role = await deps.getRole(claims.userId);
  if (role === null) {
    return deny(403, 'FORBIDDEN', 'Aucun profil n’est associé à ce compte.');
  }
  if (required !== 'authenticated' && role !== required) {
    return deny(403, 'FORBIDDEN', 'Vous n’avez pas les droits nécessaires pour cette action.');
  }

  return { ok: true, user: { id: claims.userId, email: claims.email, role } };
}

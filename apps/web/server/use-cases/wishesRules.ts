// Règles pures des vœux (AD-9, AD-16) : testables sans base ni HTTP. Les cas d'usage
// orchestrent la base ; ici seule la décision et la construction des lignes sont pures.

/** Nombre maximal de vœux (cohérent avec la contrainte de base). */
export const MAX_WISHES = 5;

/** Une ligne de vœu prête à être insérée (rang attribué par l'ordre de la liste). */
export interface NewWish {
  readonly studentId: string;
  readonly destinationId: string;
  readonly rank: number;
}

/** Issue d'une écriture de vœux. */
export type WishesWriteDecision =
  | { readonly kind: 'ok' }
  | { readonly kind: 'campaign_closed' }
  | { readonly kind: 'version_conflict'; readonly currentVersion: number };

/**
 * Décide si une écriture est autorisée (AD-16 puis AD-9) :
 * 1. campagne ≠ `open` → `WISHES_CLOSED` (vœux non modifiables) ;
 * 2. version attendue (If-Match) ≠ version courante → `WISH_VERSION_CONFLICT` ;
 * 3. sinon autorisé.
 */
export function decideWishesWrite(
  campaignState: string | null,
  currentVersion: number,
  expectedVersion: number,
): WishesWriteDecision {
  if (campaignState !== 'open') return { kind: 'campaign_closed' };
  if (expectedVersion !== currentVersion) {
    return { kind: 'version_conflict', currentVersion };
  }
  return { kind: 'ok' };
}

/**
 * Parse l'en-tête `If-Match` : renvoie la version attendue, ou `null` si absent/
 * non numérique (l'appelant répond `409 WISH_VERSION_CONFLICT`).
 */
export function parseIfMatchVersion(header: string | null): number | null {
  if (header === null) return null;
  const trimmed = header.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value >= 1 ? value : null;
}

/**
 * Construit les lignes de vœux à insérer, dans l'ordre de la liste (rangs 1..n),
 * à partir des destinations résolues. Lève si la liste dépasse MAX_WISHES ou si
 * une destination est manquante — garde-fou défensif (le Zod limite déjà à 5).
 */
export function buildNewWishes(studentId: string, resolved: ReadonlyArray<{ slug: string; id: string }>): NewWish[] {
  if (resolved.length === 0 || resolved.length > MAX_WISHES) {
    throw new Error(`liste de vœux invalide : attendu 1..${MAX_WISHES}, reçu ${resolved.length}`);
  }
  if (new Set(resolved.map((r) => r.id)).size !== resolved.length) {
    throw new Error('destination en double dans les vœux');
  }
  return resolved.map((destination, index) => ({
    studentId,
    destinationId: destination.id,
    rank: index + 1,
  }));
}

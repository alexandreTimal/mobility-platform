/**
 * Contrat des vœux de l'étudiant connecté (AD-2, AD-9, AD-16) :
 * - `GET /api/v1/me/wishes` : lit la liste courante + sa version.
 * - `PUT /api/v1/me/wishes` : remplace la liste entière (en-tête `If-Match` = version
 *   courante, sinon `409 WISH_VERSION_CONFLICT` ; campagne ≠ `open` → `409 WISHES_CLOSED`).
 *
 * Le CRUD est exposé en lecture (GET) + remplacement atomique (PUT) : AD-9 impose un
 * seul chemin d'écriture par entité, donc pas de POST/PATCH/DELETE par vœu.
 */
import { z } from 'zod';
import { destinationSummarySchema } from './destinations';

/** Un vœu : rang 1..5 + destination (résumé joint pour affichage). */
export const wishItemSchema = z.object({
  id: z.uuid(),
  rank: z.number().int().min(1).max(5),
  destination: destinationSummarySchema,
});
export type WishItem = z.infer<typeof wishItemSchema>;

/** Réponse de lecture : version courante (pour `If-Match`) + liste ordonnée. */
export const wishesResponseSchema = z.object({
  version: z.number().int().min(1),
  wishes: z.array(wishItemSchema),
});
export type WishesResponse = z.infer<typeof wishesResponseSchema>;

/**
 * Requête de remplacement : liste ordonnée de slugs (l'ordre = rang 1..n).
 * Contraintes (vérifiées par l'API, cf. modele-donnees.md) :
 * - 1 à 5 vœux (MAX_WISHES = 5) ;
 * - slugs non vides et distincts (pas de doublon) ;
 * - les slugs doivent exister (résolus par le cas d'usage, sinon 422/404).
 * Le rang est attribué par l'API (contigu 1..n par construction).
 */
export const replaceWishesSchema = z.object({
  destinationSlugs: z
    .array(z.string().trim().min(1))
    .min(1)
    .max(5, 'au plus 5 vœux')
    .superRefine((slugs, ctx) => {
      const seen = new Set<string>();
      slugs.forEach((slug, index) => {
        const key = slug.toLowerCase();
        if (seen.has(key)) {
          ctx.addIssue({ code: 'custom', path: [index], message: 'destination en double dans les vœux' });
        }
        seen.add(key);
      });
    }),
});
export type ReplaceWishesInput = z.infer<typeof replaceWishesSchema>;

/** Requête interne au cas d'usage : entrée validée + version attendue (If-Match). */
export const replaceWishesCommandSchema = z.object({
  destinationSlugs: z.array(z.string().trim().min(1)).min(1).max(5),
  expectedVersion: z.number().int().min(1),
});
export type ReplaceWishesCommand = z.infer<typeof replaceWishesCommandSchema>;

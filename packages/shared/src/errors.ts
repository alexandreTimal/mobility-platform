import { z } from 'zod';

/**
 * Liste fermée des codes d'erreur de l'API (AD-2). Toute réponse d'erreur de
 * `/api/v1` utilise un de ces codes ; la liste s'étend au fil des routes.
 */
export const ERROR_CODES = [
  'UNAUTHORIZED',
  'FORBIDDEN',
  'INVALID_ORIGIN',
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'INTERNAL_ERROR',
  // Codes ajoutés par les routes (#14) : conflit de version des vœux et campagne fermée.
  'WISH_VERSION_CONFLICT',
  'WISHES_CLOSED',
] as const;

export const errorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Forme unique des erreurs de l'API : `{ error: { code, message, details? } }`. */
export const apiErrorSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string().min(1),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

/** Construit un corps d'erreur conforme au contrat, `message` lisible en français. */
export function apiError(code: ErrorCode, message: string, details?: unknown): ApiError {
  return {
    error: details === undefined ? { code, message } : { code, message, details },
  };
}

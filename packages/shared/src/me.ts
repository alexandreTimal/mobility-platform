import { z } from 'zod';
import { roleSchema } from './roles';

/** Réponse de `GET /api/v1/me` : l'identité de l'utilisateur connecté (AD-2). */
export const meResponseSchema = z.object({
  user: z.object({
    id: z.uuid(),
    email: z.email().nullable(),
    role: roleSchema,
  }),
});
export type MeResponse = z.infer<typeof meResponseSchema>;

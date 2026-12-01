import { z } from 'zod';

/**
 * Rôles applicatifs (AD-5). Le rôle est lu en base (table `profiles`, #8),
 * jamais depuis le client. `public` n'est pas un rôle : c'est l'absence
 * d'exigence d'authentification sur une route.
 */
export const ROLES = ['student', 'admin'] as const;

export const roleSchema = z.enum(ROLES);
export type Role = z.infer<typeof roleSchema>;

/**
 * Exigence d'accès déclarée par chaque route de l'API :
 * un rôle précis, `authenticated` (n'importe quel rôle) ou `public` (aucune exigence).
 */
export type RequiredRole = Role | 'authenticated' | 'public';

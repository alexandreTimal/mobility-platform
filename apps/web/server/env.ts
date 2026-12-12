import { z } from 'zod';

// Validation des variables Supabase (AD-5, conventions : Zod aux frontières).
// Même style de messages que packages/db/src/env.ts : courts, en français,
// avec la marche à suivre.

const required = (name: string) =>
  z
    .string({ error: `variable absente : lancez \`pnpm bootstrap\` ou renseignez ${name} dans .env` })
    .min(1, `variable vide : lancez \`pnpm bootstrap\` ou renseignez ${name} dans .env`);

const supabaseEnvSchema = z.object({
  /** URL de l'API Supabase (publique, sert aussi à construire la CSP). */
  NEXT_PUBLIC_SUPABASE_URL: required('NEXT_PUBLIC_SUPABASE_URL').refine((value) => /^https?:\/\//.test(value), {
    message: 'doit être une URL http(s) (API_URL de `supabase status`)',
  }),
  /** Clé publique, seule clé autorisée côté client (AD-4). */
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: required('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY').refine(
    (value) => value.startsWith('sb_publishable_'),
    { message: 'doit commencer par `sb_publishable_` (jamais la clé secrète ici)' },
  ),
  /** Clé secrète, serveur uniquement : contourne RLS, ne sort jamais du serveur (AD-4). */
  SUPABASE_SECRET_KEY: required('SUPABASE_SECRET_KEY').refine((value) => value.startsWith('sb_secret_'), {
    message: 'doit commencer par `sb_secret_`',
  }),
});

export type SupabaseEnv = z.infer<typeof supabaseEnvSchema>;

/** Valide les variables Supabase et lève une erreur lisible si l'une est invalide. */
export function parseSupabaseEnv(source: Record<string, string | undefined>): SupabaseEnv {
  const result = supabaseEnvSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues.map((issue) => `  - ${issue.path.join('.')} : ${issue.message}`).join('\n');
    throw new Error(`Variables d'environnement Supabase invalides :\n${details}`);
  }
  return result.data;
}

let cached: SupabaseEnv | undefined;

/** Variables Supabase validées, mises en cache au premier accès. */
export function getSupabaseEnv(): SupabaseEnv {
  cached ??= parseSupabaseEnv(process.env);
  return cached;
}

// Configuration de l'app, lue depuis `extra` (alimenté par app.config.ts à partir du .env racine).
// Validée à l'exécution : un `.env` absent ne casse ni le build ni l'export, il affiche un écran explicite.
import { z } from 'zod';

function isHttpUrl(value: string): boolean {
  try {
    return /^https?:$/.test(new URL(value).protocol);
  } catch {
    return false;
  }
}

const httpUrl = z.string().refine(isHttpUrl, { message: 'URL http(s) attendue' });

const configSchema = z.object({
  apiUrl: httpUrl,
  supabaseUrl: httpUrl,
  /** Clé publique `sb_publishable_…` : la seule autorisée côté client (AD-4). */
  supabasePublishableKey: z.string().min(1),
});
export type AppConfig = z.infer<typeof configSchema>;

/** Nom de la variable d'environnement de chaque champ, pour des messages parlants. */
const VARIABLES: Record<keyof AppConfig, string> = {
  apiUrl: 'MOBILE_API_URL',
  supabaseUrl: 'NEXT_PUBLIC_SUPABASE_URL',
  supabasePublishableKey: 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
};

export type ConfigResult = { ok: true; config: AppConfig } | { ok: false; missing: string[] };

export function readConfig(extra: unknown): ConfigResult {
  const parsed = configSchema.safeParse(typeof extra === 'object' && extra !== null ? extra : {});
  if (parsed.success) return { ok: true, config: parsed.data };
  const invalid = new Set(parsed.error.issues.map((issue) => issue.path[0]));
  const missing = (Object.keys(VARIABLES) as Array<keyof AppConfig>).filter((key) => invalid.has(key));
  return { ok: false, missing: missing.map((key) => VARIABLES[key]) };
}

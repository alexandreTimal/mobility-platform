// Adaptateur GoTrue de l'interface AuthAdmin du seed : API d'administration de
// Supabase Auth, appelée avec la clé secrète (serveur uniquement, AD-4).
import { createClient } from '@supabase/supabase-js';
import type { AuthAdmin } from './seed-accounts';

export interface SupabaseAdminEnv {
  url: string;
  secretKey: string;
}

/**
 * Variables nécessaires à la création des comptes de démo, ou null si absentes
 * (base seule, sans stack Supabase : le seed saute alors cette étape).
 */
export function readSupabaseAdminEnv(source: Record<string, string | undefined>): SupabaseAdminEnv | null {
  const url = source.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = source.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    return null;
  }
  return { url, secretKey };
}

/** Client d'administration GoTrue conforme à l'interface du seed. */
export function createAuthAdmin({ url, secretKey }: SupabaseAdminEnv): AuthAdmin {
  const client = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return {
    async findUserIdByEmail(email: string): Promise<string | null> {
      // Les comptes de démo se comptent sur les doigts d'une main : une page suffit.
      const { data, error } = await client.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) {
        throw new Error(`Supabase Auth injoignable (listUsers) : ${error.message}`);
      }
      return data.users.find((user) => user.email === email)?.id ?? null;
    },
    async createUser(email: string, password: string): Promise<string> {
      const { data, error } = await client.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (error || !data.user) {
        throw new Error(`Création du compte ${email} refusée : ${error?.message ?? 'réponse vide'}`);
      }
      return data.user.id;
    },
  };
}

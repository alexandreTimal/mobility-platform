import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getSupabaseEnv } from './env';

// Les SDK Supabase côté serveur servent uniquement à l'authentification (AD-4) :
// toute lecture/écriture de données passe par packages/db.

/**
 * Client lié à la session du navigateur (cookie `@supabase/ssr`).
 * À utiliser dans les route handlers et les pages serveur du web.
 */
export async function createCookieSupabaseClient(): Promise<SupabaseClient> {
  const env = getSupabaseEnv();
  const cookieStore = await cookies();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Appel depuis un composant serveur : les cookies sont en lecture seule,
          // le rafraîchissement de session est géré par les route handlers.
        }
      },
    },
  });
}

/**
 * Client sans état pour un jeton `Authorization: Bearer` (mobile, AD-5).
 * Aucune session persistée : le jeton est vérifié à chaque requête.
 */
export function createBearerSupabaseClient(): SupabaseClient {
  const env = getSupabaseEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

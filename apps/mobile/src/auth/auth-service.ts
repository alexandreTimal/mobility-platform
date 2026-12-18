// Service d'authentification : seul endroit qui connaît Supabase Auth côté mobile (AD-4 : le SDK ne
// sert qu'à l'authentification). Le reste de l'app dépend de l'interface `AuthService`.
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import type { AppConfig } from '@/config/config';
import type { AsyncStorage } from './secure-storage';

export interface AuthSession {
  readonly accessToken: string;
  readonly email: string | null;
}

export type SignInResult = { ok: true } | { ok: false; reason: 'invalid-credentials' | 'network' | 'unknown' };

export interface AuthService {
  getSession(): Promise<AuthSession | null>;
  signIn(email: string, password: string): Promise<SignInResult>;
  signOut(): Promise<void>;
  /** Appelle `callback` à chaque changement de session ; renvoie la fonction de désabonnement. */
  onChange(callback: (session: AuthSession | null) => void): () => void;
}

interface SupabaseSessionLike {
  access_token: string;
  user: { email?: string | undefined };
}

const toSession = (session: SupabaseSessionLike | null): AuthSession | null =>
  session === null ? null : { accessToken: session.access_token, email: session.user.email ?? null };

export function createSupabaseAuthService(
  config: Pick<AppConfig, 'supabaseUrl' | 'supabasePublishableKey'>,
  storage: AsyncStorage,
): AuthService {
  // Seule la clé publique `sb_publishable_…` arrive ici (AD-4).
  const { auth } = createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });

  // Le renouvellement du jeton ne tourne que lorsque l'app est au premier plan.
  AppState.addEventListener('change', (state) => {
    if (state === 'active') auth.startAutoRefresh();
    else auth.stopAutoRefresh();
  });

  return {
    async getSession() {
      const { data } = await auth.getSession();
      return toSession(data.session);
    },
    async signIn(email, password) {
      const { error } = await auth.signInWithPassword({ email, password });
      if (error === null) return { ok: true };
      if (error.code === 'invalid_credentials') return { ok: false, reason: 'invalid-credentials' };
      if (error.name === 'AuthRetryableFetchError') return { ok: false, reason: 'network' };
      return { ok: false, reason: 'unknown' };
    },
    async signOut() {
      await auth.signOut();
    },
    onChange(callback) {
      const { data } = auth.onAuthStateChange((_event, session) => callback(toSession(session)));
      return () => data.subscription.unsubscribe();
    },
  };
}

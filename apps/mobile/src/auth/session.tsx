// Session de l'utilisateur pour toute l'app : l'état vient du service d'authentification (AD-5, jeton Bearer).
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthService, AuthSession, SignInResult } from './auth-service';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

interface AuthContextValue {
  readonly status: AuthStatus;
  readonly session: AuthSession | null;
  /** Renvoie un message d'erreur en français, ou `null` si la connexion a réussi. */
  signIn(email: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;
  /** Jeton d'accès à envoyer à l'API, `null` sans session. */
  getToken(): Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Le message d'identifiants incorrects ne dit pas si l'adresse existe (pas d'énumération de comptes).
const MESSAGES: Record<Exclude<SignInResult, { ok: true }>['reason'], string> = {
  'invalid-credentials': 'Adresse e-mail ou mot de passe incorrect. Vérifiez votre saisie, puis réessayez.',
  network: 'Impossible de joindre le serveur. Vérifiez votre connexion, puis réessayez.',
  unknown: 'La connexion a échoué. Réessayez dans un instant.',
};

export function AuthProvider({ service, children }: { service: AuthService; children: ReactNode }) {
  const [state, setState] = useState<{ loaded: boolean; session: AuthSession | null }>({
    loaded: false,
    session: null,
  });

  useEffect(() => {
    let active = true;
    const unsubscribe = service.onChange((session) => {
      if (active) setState({ loaded: true, session });
    });
    service.getSession().then((session) => {
      if (active) setState({ loaded: true, session });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [service]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const result = await service.signIn(email, password);
      return result.ok ? null : MESSAGES[result.reason];
    },
    [service],
  );
  const signOut = useCallback(() => service.signOut(), [service]);
  const getToken = useCallback(async () => (await service.getSession())?.accessToken ?? null, [service]);

  const value = useMemo<AuthContextValue>(() => {
    const status: AuthStatus = !state.loaded ? 'loading' : state.session ? 'signedIn' : 'signedOut';
    return { status, session: state.session, signIn, signOut, getToken };
  }, [state, signIn, signOut, getToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return value;
}

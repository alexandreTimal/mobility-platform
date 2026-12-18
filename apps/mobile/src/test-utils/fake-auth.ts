// Faux service d'authentification pour les tests d'interface (aucun réseau, aucun SDK).
import type { AuthService, AuthSession, SignInResult } from '@/auth/auth-service';

export function createFakeAuth(
  initial: AuthSession | null = null,
  signInResult: SignInResult = { ok: true },
): AuthService & { signIn: jest.Mock; signOut: jest.Mock } {
  let session = initial;
  const listeners = new Set<(session: AuthSession | null) => void>();
  const publish = () => {
    for (const listener of listeners) listener(session);
  };
  return {
    getSession: async () => session,
    signIn: jest.fn(async (email: string) => {
      if (signInResult.ok) {
        session = { accessToken: 'jeton-test', email };
        publish();
      }
      return signInResult;
    }),
    signOut: jest.fn(async () => {
      session = null;
      publish();
    }),
    onChange: (callback) => {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
  };
}

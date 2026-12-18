import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { createFakeAuth } from '@/test-utils/fake-auth';
import type { AuthService, SignInResult } from './auth-service';
import { AuthProvider, useAuth } from './session';

const setup = async (service: AuthService) =>
  renderHook(() => useAuth(), {
    wrapper: ({ children }: { children: ReactNode }) => <AuthProvider service={service}>{children}</AuthProvider>,
  });

const student = { accessToken: 'jeton-persisté', email: 'etu@etudiants.example' };

describe('AuthProvider', () => {
  it('passe de « loading » à « signedOut » sans session persistée', async () => {
    const { result } = await setup(createFakeAuth());
    await waitFor(() => expect(result.current.status).toBe('signedOut'));
  });

  it('reprend la session persistée au lancement', async () => {
    const { result } = await setup(createFakeAuth(student));
    await waitFor(() => expect(result.current.status).toBe('signedIn'));
    expect(result.current.session?.email).toBe('etu@etudiants.example');
    expect(await result.current.getToken()).toBe('jeton-persisté');
  });

  it('connecte l’utilisateur et ne renvoie aucune erreur', async () => {
    const { result } = await setup(createFakeAuth());
    await waitFor(() => expect(result.current.status).toBe('signedOut'));
    let message: string | null = 'à remplacer';
    await act(async () => {
      message = await result.current.signIn('etu@etudiants.example', 'mot-de-passe');
    });
    expect(message).toBeNull();
    expect(result.current.status).toBe('signedIn');
  });

  it.each<[SignInResult, RegExp]>([
    [{ ok: false, reason: 'invalid-credentials' }, /incorrect/],
    [{ ok: false, reason: 'network' }, /connexion/],
    [{ ok: false, reason: 'unknown' }, /Réessayez/],
  ])('renvoie un message lisible pour %j et reste déconnecté', async (outcome, expected) => {
    const { result } = await setup(createFakeAuth(null, outcome));
    await waitFor(() => expect(result.current.status).toBe('signedOut'));
    let message: string | null = null;
    await act(async () => {
      message = await result.current.signIn('etu@etudiants.example', 'mauvais');
    });
    expect(message).toMatch(expected);
    expect(result.current.status).toBe('signedOut');
  });

  it('ne révèle pas si l’adresse e-mail existe', async () => {
    const { result } = await setup(createFakeAuth(null, { ok: false, reason: 'invalid-credentials' }));
    await waitFor(() => expect(result.current.status).toBe('signedOut'));
    let message: string | null = null;
    await act(async () => {
      message = await result.current.signIn('inconnu@exemple.fr', 'x');
    });
    expect(message).toMatch(/adresse e-mail ou mot de passe/i);
  });

  it('déconnecte l’utilisateur', async () => {
    const service = createFakeAuth(student);
    const { result } = await setup(service);
    await waitFor(() => expect(result.current.status).toBe('signedIn'));
    await act(async () => {
      await result.current.signOut();
    });
    expect(result.current.status).toBe('signedOut');
    expect(await result.current.getToken()).toBeNull();
  });
});

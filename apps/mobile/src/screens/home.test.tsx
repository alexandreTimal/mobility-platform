import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { type ApiClient, ApiClientError } from '@/api/client';
import { ApiProvider } from '@/api/provider';
import { AuthProvider } from '@/auth/session';
import { createFakeAuth } from '@/test-utils/fake-auth';
import { ThemeProvider } from '@/theme/theme';
import { Home } from './home';

const me = {
  user: { id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301', email: 'etu@etudiants.example', role: 'student' as const },
};

const setup = async (getMe: ApiClient['getMe']) => {
  const auth = createFakeAuth({ accessToken: 'jeton', email: me.user.email });
  const client: ApiClient = { request: jest.fn(), getMe };
  await render(
    <ThemeProvider>
      <AuthProvider service={auth}>
        <ApiProvider client={client}>
          <Home />
        </ApiProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
  return { auth, client };
};

describe("Écran d'accueil", () => {
  it('a le logo, un titre principal et la mention obligatoire', async () => {
    await setup(async () => me);
    expect(screen.getByRole('image', { name: 'Isthme, école d’ingénieurs' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Mobilité internationale' })).toBeOnTheScreen();
    expect(screen.getByText('Projet pédagogique : partenariats fictifs')).toBeOnTheScreen();
  });

  it('affiche l’identité renvoyée par l’API', async () => {
    await setup(async () => me);
    expect(await screen.findByText('Connecté en tant que etu@etudiants.example (étudiant)')).toBeOnTheScreen();
  });

  it('annonce le chargement du profil', async () => {
    await setup(() => new Promise(() => undefined));
    const status = screen.getByText('Chargement de votre profil…');
    expect(status).toBeOnTheScreen();
    expect(status.parent?.props.accessibilityLiveRegion).toBe('polite');
  });

  it('affiche l’erreur de l’API dans une alerte et permet de réessayer', async () => {
    const getMe = jest
      .fn<ReturnType<ApiClient['getMe']>, []>()
      .mockRejectedValueOnce(
        new ApiClientError('NETWORK', 'Impossible de joindre le serveur. Vérifiez votre connexion.', null),
      )
      .mockResolvedValueOnce(me);
    await setup(getMe);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Impossible de joindre le serveur/);
    await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Connecté en tant que etu@etudiants.example (étudiant)')).toBeOnTheScreen();
    expect(getMe).toHaveBeenCalledTimes(2);
  });

  it('déconnecte l’utilisateur', async () => {
    const { auth } = await setup(async () => me);
    await fireEvent.press(await screen.findByRole('button', { name: 'Se déconnecter' }));
    await waitFor(() => expect(auth.signOut).toHaveBeenCalled());
  });
});

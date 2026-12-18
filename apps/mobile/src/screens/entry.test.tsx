import { render, screen, waitFor } from '@testing-library/react-native';
import type { ApiClient } from '@/api/client';
import { ApiProvider } from '@/api/provider';
import type { AuthService } from '@/auth/auth-service';
import { AuthProvider } from '@/auth/session';
import { MissingConfigProvider } from '@/config/status';
import { createFakeAuth } from '@/test-utils/fake-auth';
import { ThemeProvider } from '@/theme/theme';
import { Entry } from './entry';

const me = {
  user: { id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301', email: 'etu@etudiants.example', role: 'student' as const },
};
const client: ApiClient = { request: jest.fn(), getMe: async () => me };

const renderRoute = (
  session: { accessToken: string; email: string } | null,
  missing: string[] = [],
  service: AuthService = createFakeAuth(session),
) =>
  render(
    <ThemeProvider>
      <MissingConfigProvider missing={missing}>
        <AuthProvider service={service}>
          <ApiProvider client={client}>
            <Entry />
          </ApiProvider>
        </AuthProvider>
      </MissingConfigProvider>
    </ThemeProvider>,
  );

describe("Point d'entrée", () => {
  it('affiche la configuration manquante avant toute chose', async () => {
    await renderRoute(null, ['MOBILE_API_URL']);
    expect(screen.getByRole('header', { name: 'Configuration manquante' })).toBeOnTheScreen();
  });

  it('propose la connexion sans session', async () => {
    await renderRoute(null);
    expect(await screen.findByRole('header', { name: 'Connexion' })).toBeOnTheScreen();
  });

  it('affiche l’accueil avec une session', async () => {
    await renderRoute({ accessToken: 'jeton', email: 'etu@etudiants.example' });
    await waitFor(() => expect(screen.getByRole('header', { name: 'Mobilité internationale' })).toBeOnTheScreen());
  });

  it('annonce le chargement pendant la lecture de la session', async () => {
    const pending: AuthService = { ...createFakeAuth(), getSession: () => new Promise(() => undefined) };
    await renderRoute(null, [], pending);
    expect(screen.getByText('Chargement…')).toBeOnTheScreen();
  });
});

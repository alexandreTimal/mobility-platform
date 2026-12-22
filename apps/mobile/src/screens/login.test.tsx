import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { SignInResult } from '@/auth/auth-service';
import { AuthProvider } from '@/auth/session';
import { createFakeAuth } from '@/test-utils/fake-auth';
import { ThemeProvider } from '@/theme/theme';
import { Login } from './login';

const setup = async (outcome: SignInResult = { ok: true }) => {
  const service = createFakeAuth(null, outcome);
  await render(
    <ThemeProvider>
      <AuthProvider service={service}>
        <Login />
      </AuthProvider>
    </ThemeProvider>,
  );
  await waitFor(() => expect(screen.getByRole('button', { name: 'Se connecter' })).toBeOnTheScreen());
  return service;
};

const fill = async (email: string, password: string) => {
  await fireEvent.changeText(screen.getByLabelText('Adresse e-mail'), email);
  await fireEvent.changeText(screen.getByLabelText('Mot de passe'), password);
};
const submit = () => fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));

describe('Écran de connexion', () => {
  it('a un titre, des champs libellés, la mention obligatoire et un bouton de 48 dp minimum', async () => {
    await setup();
    expect(screen.getByRole('header', { name: 'Connexion' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Adresse e-mail')).toBeOnTheScreen();
    expect(screen.getByLabelText('Mot de passe')).toBeOnTheScreen();
    expect(screen.getByText('Projet pédagogique : partenariats fictifs')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Se connecter' })).toHaveStyle({ minHeight: 48 });
  });

  it('masque le mot de passe', async () => {
    await setup();
    expect(screen.getByLabelText('Mot de passe').props.secureTextEntry).toBe(true);
  });

  it('signale une adresse vide avec une suggestion, sans appeler le serveur', async () => {
    const service = await setup();
    await fill('', 'secret');
    await submit();
    expect(screen.getByText(/Saisissez votre adresse e-mail/)).toBeOnTheScreen();
    // L'erreur est annoncée par sa région live, pas répétée en indice du champ (sinon lue deux fois).
    expect(screen.getByLabelText('Adresse e-mail').props.accessibilityHint).toBeUndefined();
    expect(screen.getByText(/Saisissez votre adresse e-mail/).parent?.props.accessibilityLiveRegion).toBe('polite');
    expect(service.signIn).not.toHaveBeenCalled();
  });

  it('signale un mot de passe vide', async () => {
    const service = await setup();
    await fill('etu@etudiants.example', '');
    await submit();
    expect(screen.getByText(/Saisissez votre mot de passe/)).toBeOnTheScreen();
    expect(service.signIn).not.toHaveBeenCalled();
  });

  it('envoie l’adresse sans espaces superflus', async () => {
    const service = await setup();
    await fill('  etu@etudiants.example ', 'secret');
    await submit();
    await waitFor(() => expect(service.signIn).toHaveBeenCalledWith('etu@etudiants.example', 'secret'));
  });

  it('annonce l’échec de connexion dans une alerte', async () => {
    await setup({ ok: false, reason: 'invalid-credentials' });
    await fill('etu@etudiants.example', 'mauvais');
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(/incorrect/);
  });
});

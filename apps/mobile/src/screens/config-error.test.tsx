import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@/theme/theme';
import { ConfigError } from './config-error';

describe('Écran de configuration manquante', () => {
  it('nomme chaque variable à renseigner et la mention obligatoire reste affichée', async () => {
    await render(
      <ThemeProvider>
        <ConfigError missing={['MOBILE_API_URL', 'NEXT_PUBLIC_SUPABASE_URL']} />
      </ThemeProvider>,
    );
    expect(screen.getByRole('header', { name: 'Configuration manquante' })).toBeOnTheScreen();
    expect(screen.getByText('MOBILE_API_URL')).toBeOnTheScreen();
    expect(screen.getByText('NEXT_PUBLIC_SUPABASE_URL')).toBeOnTheScreen();
    expect(screen.getByText('Projet pédagogique : partenariats fictifs')).toBeOnTheScreen();
  });
});

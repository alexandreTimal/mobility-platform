import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@/theme/theme';
import { Home } from './home';

describe("Écran d'accueil", () => {
  it('a le logo, un titre principal et la mention obligatoire', async () => {
    await render(
      <ThemeProvider>
        <Home />
      </ThemeProvider>,
    );
    expect(screen.getByRole('image', { name: 'Isthme, école d’ingénieurs' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Mobilité internationale' })).toBeOnTheScreen();
    expect(screen.getByText('Projet pédagogique : partenariats fictifs')).toBeOnTheScreen();
  });
});

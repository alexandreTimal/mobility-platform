import { render, screen } from '@testing-library/react-native';
import { Text } from '@/components/text';
import { ThemeProvider } from '@/theme/theme';
import { Screen } from './screen';

const renderScreen = () =>
  render(
    <ThemeProvider>
      <Screen>
        <Text variant="h1" heading>
          Catalogue
        </Text>
      </Screen>
    </ThemeProvider>,
  );

describe('Screen', () => {
  it('affiche toujours la mention « Projet pédagogique : partenariats fictifs »', async () => {
    await renderScreen();
    expect(screen.getByLabelText('Mention')).toBeOnTheScreen();
    expect(screen.getByText('Projet pédagogique : partenariats fictifs')).toBeOnTheScreen();
  });

  it('affiche son contenu avec un titre accessible', async () => {
    await renderScreen();
    expect(screen.getByRole('header', { name: 'Catalogue' })).toBeOnTheScreen();
  });
});

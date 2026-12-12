import { colors } from '@mobility/shared/design/tokens';
import { render, screen } from '@testing-library/react-native';
import { useColorScheme } from 'react-native';
import { Text } from '@/components/text';
import { ThemeProvider, useTheme } from './theme';

jest.mock('react-native/Libraries/Utilities/useColorScheme');

const mockedScheme = jest.mocked(useColorScheme);

function ThemeName() {
  return <Text>{useTheme().name}</Text>;
}

describe('ThemeProvider', () => {
  it('utilise le thème clair par défaut', async () => {
    mockedScheme.mockReturnValue(null);
    await render(
      <ThemeProvider>
        <ThemeName />
      </ThemeProvider>,
    );
    expect(screen.getByText('clair')).toBeOnTheScreen();
  });

  it('passe au thème sombre quand le système le demande', async () => {
    mockedScheme.mockReturnValue('dark');
    await render(
      <ThemeProvider>
        <ThemeName />
      </ThemeProvider>,
    );
    expect(screen.getByText('sombre')).toBeOnTheScreen();
  });

  it('applique la couleur de texte de la charte selon le thème', async () => {
    mockedScheme.mockReturnValue('dark');
    await render(
      <ThemeProvider>
        <Text>Bonjour</Text>
      </ThemeProvider>,
    );
    expect(screen.getByText('Bonjour')).toHaveStyle({ color: colors.sombre.texte });
  });

  it("refuse d'être utilisé hors du ThemeProvider", async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(render(<ThemeName />)).rejects.toThrow('ThemeProvider');
  });
});

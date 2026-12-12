import { colors, type ThemeName } from '@mobility/shared/design/tokens';
import { createContext, type ReactNode, useContext } from 'react';
import { useColorScheme } from 'react-native';

type Theme = { name: ThemeName; colors: (typeof colors)[ThemeName] };

const ThemeContext = createContext<Theme | null>(null);

// Thème clair par défaut ; sombre si le système le demande (charte Isthme).
export function ThemeProvider({ children }: { children: ReactNode }) {
  const name: ThemeName = useColorScheme() === 'dark' ? 'sombre' : 'clair';
  return <ThemeContext.Provider value={{ name, colors: colors[name] }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme doit être utilisé dans un ThemeProvider');
  return theme;
}

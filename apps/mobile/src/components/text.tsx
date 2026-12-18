import { textStyle, type as typography } from '@mobility/shared/design/tokens';
import type { ReactNode } from 'react';
import { Text as RNText, type TextStyle, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme/theme';

type Variant = keyof typeof typography;

type Props = {
  variant?: Variant;
  color?: 'texte' | 'texte-secondaire' | 'texte-sur-action' | 'erreur-texte';
  // Un titre est annoncé comme tel par TalkBack.
  heading?: boolean;
  style?: TextStyle;
  children: ReactNode;
};

// Texte de la charte : police, taille et interligne suivent la taille de police du système, plafonnée par style.
export function Text({ variant = 'corps', color = 'texte', heading = false, style, children }: Props) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const base = textStyle(variant, fontScale);
  return (
    <RNText
      accessibilityRole={heading ? 'header' : undefined}
      maxFontSizeMultiplier={typography[variant].maxFontSizeMultiplier}
      style={[base, { color: colors[color] }, style]}
    >
      {children}
    </RNText>
  );
}

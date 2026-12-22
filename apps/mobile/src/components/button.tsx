import { radius, size, space } from '@mobility/shared/design/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/theme';
import { Text } from './text';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  /** Action en cours : le bouton est annoncé comme occupé et ne réagit plus. */
  busy?: boolean;
};

// Bouton de la charte : zone tactile d'au moins 48 dp (WCAG 2.2, charte), focus visible au clavier.
export function Button({ label, onPress, variant = 'primary', busy = false }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.button,
        {
          backgroundColor: primary ? colors.action : 'transparent',
          borderColor: focused ? colors.focus : colors.action,
          borderWidth: focused ? size['focus-ring-width'] : size['border-width'],
          opacity: busy ? 0.7 : 1,
        },
      ]}
    >
      <Text variant="libelle" color={primary ? 'texte-sur-action' : 'texte'} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: size['target-min-mobile'],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { textAlign: 'center' },
});

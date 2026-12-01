import { space } from '@mobility/shared/design/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/theme';
import { PedagogicalNotice } from './pedagogical-notice';

// Mise en page commune : la mention obligatoire est affichée en haut de chaque écran (AD-10, charte).
export function Screen({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.fond }]}>
      <PedagogicalNotice />
      <View style={styles.content}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flex: 1, padding: space[4], gap: space[2] },
});

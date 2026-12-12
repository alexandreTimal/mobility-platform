import { size, space } from '@mobility/shared/design/tokens';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { Text } from './text';

// Bandeau obligatoire de la charte (BandeauPedagogique) : texte fixe, jamais fermable.
export function PedagogicalNotice() {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="summary"
      accessibilityLabel="Mention"
      style={[styles.container, { backgroundColor: colors['accent-fond'], borderColor: colors['bordure-subtile'] }]}
    >
      <Text variant="petit">Projet pédagogique : partenariats fictifs</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: size['banner-height'],
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: space[4],
    paddingVertical: space[1],
    borderBottomWidth: size['border-width'],
  },
});

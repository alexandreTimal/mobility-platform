import { radius, size, space } from '@mobility/shared/design/tokens';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme';
import { Text } from './text';

// Erreur annoncée par TalkBack dès son apparition ; l'icône n'est pas nécessaire : le libellé « Erreur » porte l'information.
export function ErrorMessage({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[styles.box, { backgroundColor: colors['erreur-fond'], borderColor: colors['erreur-bordure'] }]}
    >
      <Text color="erreur-texte">{`Erreur : ${children}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: space[3], borderRadius: radius.md, borderWidth: size['border-width'] },
});

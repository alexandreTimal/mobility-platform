import { space } from '@mobility/shared/design/tokens';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';

export function Home() {
  return (
    <Screen>
      {/* Centré verticalement, et défilable pour ne rien perdre avec un texte agrandi. */}
      <ScrollView contentContainerStyle={styles.content}>
        {/* La marge respecte la zone de protection du logo (charte). */}
        <View style={styles.logo}>
          <Logo />
        </View>
        <Text variant="h1" heading style={styles.centered}>
          Mobilité internationale
        </Text>
        <Text style={styles.centered}>Le catalogue des universités partenaires arrive bientôt.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', gap: space[2] },
  logo: { paddingVertical: space[8] },
  centered: { textAlign: 'center' },
});

import { space } from '@mobility/shared/design/tokens';
import { ScrollView, StyleSheet } from 'react-native';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';

// Affiché quand le `.env` ne renseigne pas toutes les variables : mieux qu'un plantage au lancement.
export function ConfigError({ missing }: { missing: readonly string[] }) {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="h1" heading>
          Configuration manquante
        </Text>
        <Text>L’application ne peut pas démarrer : ces variables ne sont pas renseignées ou sont invalides.</Text>
        {missing.map((name) => (
          <Text key={name} variant="libelle">
            {name}
          </Text>
        ))}
        <Text color="texte-secondaire">
          Renseignez-les dans le fichier .env à la racine du dépôt (modèle : .env.example), puis relancez l’application.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', gap: space[4] },
});

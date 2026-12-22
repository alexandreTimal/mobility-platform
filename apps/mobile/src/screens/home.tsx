import type { MeResponse } from '@mobility/shared';
import { space } from '@mobility/shared/design/tokens';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useApi } from '@/api/provider';
import { useAuth } from '@/auth/session';
import { Button } from '@/components/button';
import { ErrorMessage } from '@/components/error-message';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';

type Profile = { kind: 'loading' } | { kind: 'ready'; me: MeResponse } | { kind: 'failed'; message: string };

const ROLE_LABELS: Record<MeResponse['user']['role'], string> = { student: 'étudiant', admin: 'administrateur' };

export function Home() {
  const api = useApi();
  const { signOut } = useAuth();
  const [profile, setProfile] = useState<Profile>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // `attempt` relance la requête quand l'utilisateur appuie sur « Réessayer ».
  // biome-ignore lint/correctness/useExhaustiveDependencies: déclencheur volontaire
  useEffect(() => {
    let active = true;
    setProfile({ kind: 'loading' });
    api.getMe().then(
      (me) => active && setProfile({ kind: 'ready', me }),
      (error: unknown) =>
        active &&
        setProfile({ kind: 'failed', message: error instanceof Error ? error.message : 'Une erreur est survenue.' }),
    );
    return () => {
      active = false;
    };
  }, [api, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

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
        {/* Région toujours présente : le lecteur d'écran annonce le passage du chargement à l'identité. */}
        <View accessibilityLiveRegion="polite">
          {profile.kind === 'loading' ? <Text style={styles.centered}>Chargement de votre profil…</Text> : null}
          {profile.kind === 'ready' ? (
            <Text style={styles.centered}>
              {`Connecté en tant que ${profile.me.user.email ?? 'utilisateur'} (${ROLE_LABELS[profile.me.user.role]})`}
            </Text>
          ) : null}
        </View>
        {profile.kind === 'failed' ? (
          <>
            <ErrorMessage>{profile.message}</ErrorMessage>
            <Button label="Réessayer" onPress={retry} />
          </>
        ) : null}
        <Button label="Se déconnecter" variant="secondary" onPress={signOut} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', gap: space[4] },
  logo: { paddingVertical: space[8] },
  centered: { textAlign: 'center' },
});

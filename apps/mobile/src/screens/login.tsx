import { radius, size, space } from '@mobility/shared/design/tokens';
import { type ComponentRef, type RefObject, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useAuth } from '@/auth/session';
import { Button } from '@/components/button';
import { ErrorMessage } from '@/components/error-message';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useTheme } from '@/theme/theme';

type Field = { label: string; value: string; onChange: (value: string) => void; error: string | null };

function TextField({
  label,
  value,
  onChange,
  error,
  secure = false,
  onSubmit,
  inputRef,
}: Field & {
  secure?: boolean;
  onSubmit: () => void;
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text variant="libelle">{label}</Text>
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        // L'erreur est lue avec le champ par TalkBack, puis annoncée au moment où elle apparaît.
        accessibilityHint={error ?? undefined}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmit}
        secureTextEntry={secure}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={secure ? 'current-password' : 'email'}
        keyboardType={secure ? 'default' : 'email-address'}
        returnKeyType={secure ? 'go' : 'next'}
        style={[
          styles.input,
          {
            color: colors.texte,
            backgroundColor: colors.surface,
            borderColor: error ? colors['erreur-bordure'] : focused ? colors.focus : colors.bordure,
            borderWidth: focused ? size['focus-ring-width'] : size['border-width'],
          },
        ]}
      />
      {error ? (
        <View accessibilityLiveRegion="polite">
          <Text variant="petit" color="erreur-texte">{`Erreur : ${error}`}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  async function submit() {
    const trimmed = email.trim();
    const emailProblem =
      trimmed === '' ? 'Saisissez votre adresse e-mail, par exemple prenom.nom@etudiants.example.' : null;
    const passwordProblem = password === '' ? 'Saisissez votre mot de passe.' : null;
    setEmailError(emailProblem);
    setPasswordError(passwordProblem);
    setFailure(null);
    if (emailProblem || passwordProblem) return;
    setBusy(true);
    const message = await signIn(trimmed, password);
    setBusy(false);
    setFailure(message);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="h1" heading>
          Connexion
        </Text>
        <Text color="texte-secondaire">Connectez-vous avec le compte de votre école pour accéder à vos vœux.</Text>
        <TextField
          label="Adresse e-mail"
          value={email}
          onChange={setEmail}
          error={emailError}
          onSubmit={() => passwordRef.current?.focus()}
        />
        <TextField
          label="Mot de passe"
          value={password}
          onChange={setPassword}
          error={passwordError}
          secure
          onSubmit={submit}
          inputRef={passwordRef}
        />
        {failure ? <ErrorMessage>{failure}</ErrorMessage> : null}
        <Button label="Se connecter" onPress={submit} busy={busy} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', gap: space[4] },
  field: { gap: space[1] },
  input: {
    minHeight: size['target-min-mobile'],
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    fontFamily: 'SourceSans3_400Regular',
    fontSize: 16,
  },
});

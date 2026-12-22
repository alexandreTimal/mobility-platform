import { useAuth } from '@/auth/session';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useMissingConfig } from '@/config/status';
import { ConfigError } from './config-error';
import { Home } from './home';
import { Login } from './login';

function AuthGate() {
  const { status } = useAuth();
  if (status === 'loading') {
    return (
      <Screen>
        <Text>Chargement…</Text>
      </Screen>
    );
  }
  return status === 'signedIn' ? <Home /> : <Login />;
}

/** Choisit l'écran : configuration manquante, chargement, connexion ou accueil. */
export function Entry() {
  const missing = useMissingConfig();
  return missing.length > 0 ? <ConfigError missing={missing} /> : <AuthGate />;
}

// Complète app.json : charge le `.env` unique de la racine du dépôt et expose les valeurs publiques
// à l'app (via expo-constants). Aucun secret ici : seule la clé publique Supabase (AD-4).
// Pas de `.env` (CI, `expo export`) : les valeurs restent vides, l'app l'affichera au lancement.
import { join } from 'node:path';
import type { ConfigContext, ExpoConfig } from 'expo/config';

try {
  process.loadEnvFile(join(__dirname, '../../.env'));
} catch {
  // .env absent : voir ci-dessus.
}

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  extra: {
    apiUrl: process.env.MOBILE_API_URL,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
});

import { SourceSans3_400Regular, SourceSans3_600SemiBold } from '@expo-google-fonts/source-sans-3';
import { SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4';
import Constants from 'expo-constants';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { type ApiClient, createApiClient } from '@/api/client';
import { ApiProvider } from '@/api/provider';
import { type AuthService, createSupabaseAuthService } from '@/auth/auth-service';
import { createChunkedStorage } from '@/auth/secure-storage';
import { AuthProvider } from '@/auth/session';
import { readConfig } from '@/config/config';
import { MissingConfigProvider } from '@/config/status';
import { ThemeProvider } from '@/theme/theme';

SplashScreen.preventAutoHideAsync();

// Configuration lue une fois (app.config.ts → `extra`). Si elle est incomplète, l'accueil l'explique.
const configResult = readConfig(Constants.expoConfig?.extra);
const runtime: { auth: AuthService; api: ApiClient } | null = configResult.ok
  ? (() => {
      const auth = createSupabaseAuthService(configResult.config, createChunkedStorage(SecureStore));
      const api = createApiClient({
        baseUrl: configResult.config.apiUrl,
        getToken: async () => (await auth.getSession())?.accessToken ?? null,
      });
      return { auth, api };
    })()
  : null;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
    SourceSerif4_600SemiBold,
  });
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const stack = <Stack screenOptions={{ headerShown: false }} />;
  return (
    <ThemeProvider>
      <StatusBar style="auto" />
      <MissingConfigProvider missing={configResult.ok ? [] : configResult.missing}>
        {runtime ? (
          <AuthProvider service={runtime.auth}>
            <ApiProvider client={runtime.api}>{stack}</ApiProvider>
          </AuthProvider>
        ) : (
          stack
        )}
      </MissingConfigProvider>
    </ThemeProvider>
  );
}

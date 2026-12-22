# ADR-0014 — Mobile : stockage du jeton et configuration

- **Statut :** accepté
- **Date :** 2026-12-18
- **Règles concernées :** AD-4, AD-5 (`apps/mobile/README.md`, choix « Stockage du jeton »)

## Contexte

L'app mobile s'authentifie avec Supabase Auth et envoie le jeton d'accès à l'API en `Authorization: Bearer` (AD-5). Deux questions se posent :

- où conserver la session pour que l'utilisateur ne se reconnecte pas à chaque lancement, sans l'exposer ;
- comment fournir à l'app l'URL de l'API et les clés publiques alors que le projet impose un `.env` unique à la racine, qu'Expo ne lit pas (il ne lit que celui de `apps/mobile`).

Une session Supabase (jeton d'accès, jeton de renouvellement, profil) dépasse souvent 2 Ko, limite recommandée d'une clé de `expo-secure-store`.

## Options

Stockage de la session :

1. **`expo-secure-store` avec un adaptateur qui découpe la valeur en morceaux** : chiffré par le système (Keystore Android), pas de dépendance native en plus, la session reste lisible en un seul `getItem`.
2. `AsyncStorage` : simple, mais la session y serait en clair sur le stockage de l'application.
3. `expo-secure-store` sans découpage : échoue ou tronque dès que la session dépasse la limite.

Configuration :

1. **`app.config.ts` charge le `.env` racine** (`process.loadEnvFile`) et l'expose à l'app par `extra` (`expo-constants`) ; la validation (Zod) se fait **au lancement de l'app**.
2. Un second `.env` dans `apps/mobile` : deux sources de vérité à synchroniser, contraire à « un `.env` unique ».
3. Valider dans `app.config.ts` : `expo export` (CI) n'a pas de `.env` et échouerait.

## Décision

La session Supabase est stockée dans `expo-secure-store`, découpée en morceaux de 1 800 caractères (`<clé>.0`, `<clé>.1`… et `<clé>.count`). Une session dont un morceau manque est traitée comme absente. La configuration vient du `.env` racine via `app.config.ts` : `MOBILE_API_URL` est nouvelle, `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sont réutilisées. Une configuration incomplète affiche un écran « Configuration manquante » au lieu de planter.

## Conséquences

- Seule la clé publique `sb_publishable_…` atteint l'app (AD-4) ; aucun secret n'est lu par `app.config.ts`.
- Pour joindre l'hôte depuis l'émulateur, on utilise `adb reverse` (ports 3000 et 54421) plutôt qu'une adresse `10.0.2.2` : les URL locales du `.env` restent identiques à celles du web.
- Le découpage suppose une session en ASCII (JSON de jetons), ce qui est le cas de Supabase Auth.
- `app.config.ts` n'est pas couvert par `pnpm typecheck` (hors de `src`) ; il est vérifié par `expo config` et par l'export du bundle dans la CI.

# Application mobile

Application **Android** de la plateforme de mobilité, développée avec **Expo**. Elle couvre l'espace étudiant : catalogue, fiches, carte, vœux, résultat et explication.

> L'app est initialisée (Expo SDK 58, Expo Router, `StyleSheet` + tokens : [ADR-0013](../../docs/adr/0013-mobile-styles-navigation.md)) et se connecte à l'API ([ADR-0014](../../docs/adr/0014-mobile-jeton-et-configuration.md)). Ce README liste **ce qui est déjà fixé** pour tout le projet, **la procédure de lancement** et **les choix qui restent à faire par Ethan**, responsable du mobile.

## Ce qui est déjà fixé

Ces règles viennent du sujet ou de l'[architecture commune](../../docs/technique/architecture.md). On n'y déroge pas sans en discuter en équipe.

| Règle | Détail |
|---|---|
| Expo, Android uniquement | Pas de Mac dans l'équipe. Interdits par le sujet : PWA, Ionic/Capacitor, Cordova, WebView affichant le site |
| Même API que le web | L'app appelle uniquement `/api` (Next.js). Elle ne lit **jamais** la base Supabase directement |
| Contrat d'API partagé | Les types et schémas Zod viennent de `packages/shared`. Pas de type d'API redéfini à la main dans l'app |
| Authentification | Supabase Auth. Le jeton (JWT) est envoyé à `/api`, qui vérifie le rôle côté serveur |
| Synchronisation web/mobile | Le serveur est la seule source de vérité. Un vœu saisi sur mobile apparaît sur le web, et inversement. Les écritures se font en ligne uniquement |
| Campagne et résultats | L'app lit l'état de la campagne dans l'API (`open`, `closed`, `published`) et n'utilise jamais une date locale. Les explications s'affichent avec `formatExplanation` de `packages/shared` |
| Mention obligatoire | « Projet pédagogique : partenariats fictifs » visible sur chaque écran |
| Identité visuelle | Les couleurs, typographies et espacements viennent des tokens partagés de la charte. Pas de couleur codée en dur |
| Accessibilité | WCAG 2.2 AA : TalkBack, tailles de texte dynamiques, zones tactiles ≥ 48 dp, contrastes ≥ 4,5:1 |
| Tests | Tests de logique et d'interface, lancés par la commande de test commune du dépôt |
| CI/CD | Chaque PR lance le lint, les types, les tests mobiles et l'export du bundle Android. Chaque merge sur `main` produit un **APK installable en artefact** du pipeline |
| Secrets | Uniquement dans les secrets GitHub et un `.env` local (jamais commité) |

## Lancer l'app sur un émulateur Android

Prérequis : Node ≥ 24.3, pnpm 12 (voir le README racine), le SDK Android (Android Studio ou ses outils en ligne de commande), un appareil virtuel (AVD) Android 15 (API 35) avec Google Play, et la variable `ANDROID_HOME` (par exemple `~/Android/Sdk`) avec `emulator` et `platform-tools` dans le `PATH`.

```bash
pnpm install                         # à la racine du dépôt
emulator -avd Medium_Phone_API_35    # nom de votre AVD ; `emulator -list-avds` pour les lister
pnpm --filter @mobility/mobile android
```

Attendez l'écran d'accueil d'Android avant de lancer la dernière commande : si Expo ouvre l'émulateur lui-même, il interroge ADB trop tôt et échoue (`Expo stopped waiting for the ADB package query operation to finish`), ce qui laisse un écran noir. Si l'erreur persiste alors que l'émulateur est démarré, relancez ADB (`adb kill-server && adb devices`, l'appareil doit apparaître en `device`).

La dernière commande démarre Metro et ouvre l'app dans l'émulateur. Sur Linux, l'accélération matérielle (KVM) doit être accessible à votre utilisateur. Pour que l'émulateur joigne l'API et Supabase qui tournent sur votre PC, voir « Configuration et connexion » ci-dessous.

## Configuration et connexion

L'app lit le **`.env` unique de la racine** (`app.config.ts` le charge, voir [ADR-0014](../../docs/adr/0014-mobile-jeton-et-configuration.md)). Elle utilise trois variables, toutes publiques :

| Variable | Rôle |
|---|---|
| `MOBILE_API_URL` | URL de l'API de la plateforme (`http://localhost:3000` en local) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL de Supabase, pour l'authentification seulement (AD-4) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publique `sb_publishable_…` : jamais de clé secrète dans l'app |

`pnpm bootstrap` crée le `.env` et renseigne ces trois variables pour l'environnement local. Si une variable manque, l'app affiche « Configuration manquante » avec son nom. **Après toute modification du `.env`, relancez Metro** (`pnpm --filter @mobility/mobile android`).

Avec le web lancé (`pnpm dev`) et l'émulateur démarré, redirigez les ports de l'émulateur vers votre PC pour que `localhost` y fonctionne comme sur le web :

```bash
adb reverse tcp:3000 tcp:3000      # l'API
adb reverse tcp:54421 tcp:54421    # Supabase local
adb reverse tcp:8081 tcp:8081      # Metro
```

Comptes de démo (créés par `pnpm db:seed`) : `etu-0001@etudiants.example` et `etu-0002@etudiants.example` (étudiants), mot de passe `isthme-demo-2027` (données fictives, jamais utilisées en ligne). La session est conservée dans le stockage sécurisé : elle survit à un redémarrage de l'app.

## Tests

```bash
pnpm --filter @mobility/mobile test    # Jest (preset jest-expo) + React Native Testing Library
```

Les tests sont à côté du code (`*.test.tsx`) et interrogent les écrans par **rôle et libellé accessibles** (`getByRole`, `getByLabelText`), comme l'exige AD-11. Ils sont aussi lancés par `pnpm test` à la racine.

## Icône de l'app

Les PNG de `assets/` (icône, premier plan et calque monochrome de l'icône adaptative, fond `#00353f`) sont rendus en 1024 × 1024 à partir des SVG de la charte dans `packages/shared/assets/logos/` (`isthme-icone-app`, `isthme-icone-android-avant-plan`, `isthme-icone-android-monochrome`). Si le logo change, les régénérer depuis ces SVG.

## Logo de l'accueil

`assets/logo-clair*.png` et `assets/logo-sombre*.png` (160 dp de large, densités 1x à 3x) sont rendus à partir de `isthme-logo-empile.svg` et `isthme-logo-empile-blanc.svg`. Des images évitent d'ajouter une dépendance SVG ; si le logo change, les régénérer.

Vérifications sans émulateur : `pnpm --filter @mobility/mobile typecheck` et `pnpm --filter @mobility/mobile exec expo export --platform android` (bundle de production).

## Choix à faire

Pour chaque point : choisis, puis note ta décision dans un ADR (`docs/adr/`, à partir du numéro 0014, avec le modèle `0000-modele.md`) avec le contexte, les options, le choix et les conséquences. Les recommandations sont des suggestions, pas des obligations.

### 1. Build de l'APK en CI

| Option | Pour | Contre |
|---|---|---|
| **`expo prebuild` + Gradle dans GitHub Actions** *(suggéré)* | Illimité et gratuit sur un dépôt public, APK directement en artefact du pipeline | Build plus long (Android SDK à installer), signature à gérer (une clé de debug suffit pour la démo) |
| **EAS Build** (service Expo) | Simple à configurer, signature gérée | Quota gratuit mensuel limité, file d'attente lente : un build à chaque merge risque de l'épuiser |

### 2. Styles

**Décidé : `StyleSheet` + tokens** ([ADR-0013](../../docs/adr/0013-mobile-styles-navigation.md)). Le tableau ci-dessous garde les options étudiées.

| Option | Pour | Contre |
|---|---|---|
| **NativeWind v4** (stable) | Même syntaxe que le Tailwind du web | Repose sur Tailwind 3, alors que le web sera en Tailwind 4 |
| **NativeWind v5** | Tailwind 4 comme le web | Encore en version candidate (RC) à l'automne 2026 : vérifier son statut avant de l'adopter |
| **`StyleSheet` + tokens** | Natif, aucune dépendance | Pas de classes utilitaires, plus verbeux |

Quel que soit le choix, les valeurs viennent des tokens partagés.

### 3. Catalogue hors connexion

Le sujet exige de pouvoir **consulter le catalogue hors connexion**.

| Option | Pour | Contre |
|---|---|---|
| **Cache persistant TanStack Query** (AsyncStorage ou MMKV) *(suggéré)* | Simple, la même librairie gère aussi le mode en ligne | Lecture seule du dernier état téléchargé |
| **Base locale** (`expo-sqlite`) | Recherche et filtres hors connexion plus poussés | Schéma local à maintenir et à synchroniser |

Suggestion : catalogue lisible hors connexion, **saisie des vœux uniquement en ligne**, pour éviter les conflits de synchronisation.

### 4. Notification à la publication des résultats

| Option | Pour | Contre |
|---|---|---|
| **Push distant** : service Expo + FCM *(suggéré)* | Vraie notification envoyée par le serveur au moment de la publication | Projet Firebase (gratuit) à créer, partager et configurer ; ne fonctionne pas dans Expo Go (un build de développement est nécessaire) |
| **Notification locale** déclenchée par une vérification en arrière-plan | Aucun compte supplémentaire | Délai non garanti : Android limite les tâches en arrière-plan |

### 5. Autres choix laissés à Ethan

- **Navigation** : Expo Router (fourni par défaut) ou React Navigation.
- **Carte** : `react-native-maps` ou une alternative (MapLibre…). Les points doivent rester accessibles à TalkBack, avec une vue liste équivalente.
- **Stockage du jeton** : décidé, `expo-secure-store` avec découpage ([ADR-0014](../../docs/adr/0014-mobile-jeton-et-configuration.md)).
- **Outils de test** : Jest + React Native Testing Library, ou équivalent.

## Prochaines étapes

1. Prendre les décisions restantes ci-dessus (build de l'APK, hors connexion, notifications, carte, tests) et les consigner en ADR.
2. Construire l'espace étudiant (#28) sur le client API et l'authentification déjà en place (`src/api`, `src/auth`).

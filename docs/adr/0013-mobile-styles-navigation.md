# ADR-0013 — Mobile : Expo Router et `StyleSheet` avec tokens

- **Statut :** accepté
- **Date :** 2026-11-30
- **Règles concernées :** AD-2, AD-11 (`apps/mobile/README.md`, choix 2 et navigation)

## Contexte

L'app Expo (ADR-0007) doit appliquer les tokens de la charte (couleurs, espacements, typographies) sans couleur codée en dur (AD-11), être accessible (zones tactiles ≥ 48 dp, contrastes, TalkBack) et rester simple à défendre en soutenance. Le web est en Tailwind 4.

## Options

1. **`StyleSheet` + tokens TypeScript** : natif, aucune dépendance, les tokens sont importés tels quels.
2. NativeWind v4 : stable, mais repose sur Tailwind 3 alors que le web est en Tailwind 4, et demande de recopier les tokens dans une config Tailwind (deuxième source de vérité).
3. NativeWind v5 : Tailwind 4, mais encore en version candidate (`5.0.0-rc.2`, la documentation le déconseille en production) et sans compatibilité confirmée avec Expo SDK 58.

Navigation : Expo Router (fourni par Expo, routes par fichiers) retenu plutôt que React Navigation seul.

## Décision

Les styles sont écrits avec `StyleSheet.create` en bas de chaque composant, à partir des tokens de la charte Isthme (`@mobility/shared/design/tokens` : couleurs clair et sombre, espaces, typographies, `textStyle()`), via un `ThemeProvider` qui suit le thème du système. La navigation utilise Expo Router sous `src/app`, qui ne contient que des routes.

## Conséquences

- Aucune dépendance de style, aucun plugin Metro ou Babel supplémentaire.
- Un peu plus de verbosité qu'avec des classes utilitaires, compensée par des composants réutilisables (`Screen`, etc.) dans `src/components`.
- La mention « Projet pédagogique : partenariats fictifs » est portée par le composant `Screen`, donc présente sur chaque écran (AD-10).
- Les peer dependencies de `react-dom` (React ≥ 19.3.1 côté web) ne sont pas satisfaites par la version de React imposée par Expo SDK 58 (19.3.0) : sans effet sur Android.

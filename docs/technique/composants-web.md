# Composants web — guide d'usage

Bibliothèque de composants UI accessibles de la plateforme web (#40). Les spécifications de conception (anatomie, tokens, à faire / à éviter) sont dans [la charte](../charte/composants.md) ; cette page explique comment les utiliser dans `apps/web`.

## Où et comment

- **Composants** : `apps/web/components/ui/` (un fichier `kebab-case` par composant, export groupé dans `index.ts`).
- **Styles** : classes `.is-*` définies dans `apps/web/app/components.css`, construites uniquement sur les tokens de `@mobility/shared/design/theme.css`. Aucune couleur ni taille codée en dur.
- **Icônes** : [Lucide](https://lucide.dev/) (`lucide-react`, licence ISC), trait de 2 px, toujours `aria-hidden` quand un libellé porte l'information.

```tsx
import { Button, PedagogicalBanner, StatusBadge, TextField } from '@/components/ui';
```

## Correspondance charte → code

Le code est en anglais (convention du dépôt) ; la charte nomme les composants en français.

| Charte | Composant | Classes |
|---|---|---|
| BandeauPedagogique | `PedagogicalBanner` | `.is-banner` |
| Bouton | `Button` | `.is-btn`, `.is-btn--primary\|secondary\|tertiary\|danger` |
| BadgeEtat | `StatusBadge` | `.is-badge`, `.is-badge--succes\|alerte\|erreur\|info\|neutre` |
| ChampTexte | `TextField` | `.is-field`, `.is-field__label\|help\|input`, `.is-error` |

Les autres composants de la charte (CarteVoeu, ExplicationAffectation, TableauStatistiques…) seront ajoutés avec les écrans qui les utilisent.

## Exemples

```tsx
// Bouton : libellé verbal, un seul primaire par zone.
<Button icon={Send}>Valider mes vœux</Button>
<Button variant="secondary">Comparer les scénarios</Button>

// Badge d'état : le libellé nomme l'état, l'icône est choisie par le composant.
<StatusBadge state="succes">Vœux enregistrés</StatusBadge>
<StatusBadge state="neutre">Brouillon · 3/5</StatusBadge>

// Champ : l'erreur dit comment corriger ; « Erreur : » est ajouté automatiquement.
<TextField
  label="Moyenne générale"
  help="Utilise une virgule pour les décimales."
  error="utilise une virgule pour les décimales. Essaie 14,62."
/>
```

`PedagogicalBanner` est déjà posé par la mise en page racine (`app/layout.tsx`) : ne pas le répéter dans les pages.

## Accessibilité intégrée

- Le focus visible (anneau de 3 px) et `prefers-reduced-motion` viennent du thème partagé : rien à faire dans les composants.
- `Button` force `type="button"` par défaut et une cible ≥ 44 px ; s'il est désactivé, écrire la raison à côté.
- `TextField` relie libellé, aide et erreur au champ (`for`/`id`, `aria-describedby`, `aria-invalid`) ; jamais de placeholder en guise de libellé.
- `StatusBadge` n'est jamais cliquable et porte toujours icône + libellé : la couleur seule ne transmet rien.

## Tests

Chaque composant a son test à côté de lui (`*.test.tsx`), exécuté par `pnpm --filter @mobility/web test` dans l'environnement jsdom (`// @vitest-environment jsdom` en tête de fichier). Les requêtes passent par les rôles et noms accessibles (`getByRole`, `getByLabelText`) : un composant introuvable ainsi est un bug d'accessibilité. Les tests Playwright + axe par page (AD-11) arrivent avec les premières pages (#15).

## Ajouter un composant

1. Lire sa spécification dans [la charte](../charte/composants.md) (anatomie, tokens, interdits).
2. Créer `apps/web/components/ui/<nom>.tsx` (identifiants en anglais, JSDoc citant le nom de la charte) et ses classes `.is-*` dans `components.css`, uniquement avec des tokens.
3. Écrire son test par rôles et noms accessibles, puis l'exporter dans `index.ts` et l'ajouter au tableau ci-dessus.

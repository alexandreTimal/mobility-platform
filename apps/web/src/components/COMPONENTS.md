# Bibliothèque de composants UI — Isthme

Composants React accessibles, typés, testés, basés sur les tokens de la charte Isthme (`@mobility/shared/design/theme.css`).

## Installation

```tsx
import {
  Button,
  Input,
  Textarea,
  Select,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Modal,
  AlertDialog,
  Navigation,
  PedagogicalBanner,
  Breadcrumbs,
  Pagination,
  DestinationCard,
  DestinationCardList,
  FilterGroup,
  FilterBar,
  FilterDrawer,
} from '@/src/components';
```

Les styles sont fournis par `globals.css` qui importe `@mobility/shared/design/theme.css` et `banner.css`.

---

## Bandeau pédagogique

Composant de mise en page qui affiche la mention obligatoire « Projet pédagogique : partenariats fictifs » en haut de chaque écran (AD-10). Il est rendu automatiquement par `app/layout.tsx`, comme premier enfant de `<body>` ; il ne doit pas être répété page par page.

```tsx
import { PedagogicalBanner } from '@/src/components';

<PedagogicalBanner />
```

- `role="note"` et `aria-label="Mention"` ; l'icône est `aria-hidden`.
- Texte fixe, aucune prop, aucun bouton de fermeture ni animation.
- Les styles `.is-banner` et `.is-banner__text` sont dans `app/banner.css`, importé par `globals.css`.

---

## Button

Bouton accessible avec 5 variantes, 3 tailles, état loading, fullWidth.

```tsx
import { Button } from '@/src/components';

<Button variant="primary" size="md" onClick={handleClick}>
  Valider
</Button>

<Button variant="secondary" loading disabled>
  En cours...
</Button>

<Button variant="outline" fullWidth>
  Lien stylisé bouton
</Button>

<Button variant="danger" onClick={deleteAction}>
  Supprimer
</Button>

<Button variant="ghost" size="sm">
  Action secondaire
</Button>
```

### Props

| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'primary'` | Style visuel |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Taille |
| `fullWidth` | `boolean` | `false` | `width: 100%` |
| `loading` | `boolean` | `false` | Affiche spinner, désactive |
| `disabled` | `boolean` | `false` | Désactive le bouton |

### Accessibilité

- `aria-busy="true"` en loading
- `disabled` natif + styles
- Focus visible : `focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]`

---

## Input / Textarea / Select / Label

Champs de formulaire avec label, erreur, indice, required, ARIA complet.

```tsx
import { Input, Textarea, Select, Label } from '@/src/components';

<Input
  label="Email"
  type="email"
  placeholder="etudiant@isthme.fr"
  required
  error={errors.email}
  hint="Votre email universitaire"
  value={values.email}
  onChange={handleChange}
/>

<Textarea
  label="Motivation"
  placeholder="Expliquez votre choix..."
  rows={4}
  error={errors.motivation}
/>

<Select
  label="Continent"
  placeholder="Choisir un continent"
  options={[
    { value: 'europe', label: 'Europe' },
    { value: 'asie', label: 'Asie' },
  ]}
  value={values.continent}
  onChange={handleChange}
  error={errors.continent}
/>

<Label htmlFor="custom-input" required size="lg">
  Champ personnalisé
</Label>
```

### Props communes

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Texte du label (obligatoire) |
| `error` | `string` | Message d'erreur → `aria-invalid`, `role="alert"` |
| `hint` | `string` | Indice affiché sous le champ (masqué si error) |
| `required` | `boolean` | Affiche `*`, `aria-required` |
| `disabled` | `boolean` | Désactive + styles |
| `readOnly` | `boolean` (Input/Textarea) | Lecture seule + styles |

### Accessibilité

- `aria-describedby` lie error/hint au champ
- `role="alert"` sur le message d'erreur
- `aria-invalid="true"` en cas d'erreur
- IDs générés automatiquement : `label-error`, `label-hint`

---

## Card

Carte flexible avec sous-composants sémantiques.

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/src/components';

<Card variant="default" padding="md" interactive onClick={handleClick}>
  <CardHeader>
    <CardTitle as="h3">Titre de la carte</CardTitle>
    <CardDescription>Description optionnelle</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Contenu principal</p>
  </CardContent>
  <CardFooter>
    <Button variant="outline" fullWidth>Action</Button>
  </CardFooter>
</Card>
```

### Variantes

| Variant | Usage |
|---------|-------|
| `default` | Fond surface, bordure subtile |
| `outlined` | Transparent, bordure 2px |
| `elevated` | Ombre `shadow-2` |

### Padding

| Valeur | Classe |
|--------|--------|
| `none` | — |
| `sm` | `p-3` |
| `md` | `p-5` |
| `lg` | `p-7` |

### Interactive

`interactive={true}` ajoute :
- `cursor-pointer`
- `tabIndex={0}`
- `role="button"`
- Gestion clavier (Enter/Space → onClick)
- Hover/focus visible

---

## Modal / AlertDialog

Modale accessible avec focus trap, restauration du focus, verrouillage scroll.

```tsx
import { Modal, AlertDialog } from '@/src/components';

<Modal
  isOpen={isOpen}
  onClose={onClose}
  title="Confirmation"
  description="Êtes-vous sûr ?"
  size="md"
  closeOnOverlayClick={true}
  closeOnEscape={true}
>
  <p>Contenu de la modale</p>
  <div className="flex gap-2 justify-end mt-4">
    <Button variant="ghost" onClick={onClose}>Annuler</Button>
    <Button variant="primary" onClick={confirmAction}>Confirmer</Button>
  </div>
</Modal>

// AlertDialog : modale de confirmation pré-configurée
<AlertDialog
  isOpen={isDeleteOpen}
  onClose={closeDelete}
  onConfirm={deleteItem}
  title="Supprimer cet élément ?"
  description="Cette action est irréversible."
  variant="danger"
  confirmText="Supprimer"
  cancelText="Annuler"
/>
```

### Props Modal

| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `isOpen` | `boolean` | — | Visibilité |
| `onClose` | `() => void` | — | Fermeture |
| `title` | `string` | — | Titre (heading level 2) |
| `description` | `string` | — | Description (aria-describedby) |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'` | Largeur max |
| `closeOnOverlayClick` | `boolean` | `true` | Clic overlay = close |
| `closeOnEscape` | `boolean` | `true` | Echap = close |

### Accessibilité

- `role="dialog" aria-modal="true"`
- Focus trap (Tab/Shift+Tab boucle)
- Focus initial sur premier élément focusable
- Restauration focus élément déclencheur à la fermeture
- `body.style.overflow = 'hidden'` pendant l'ouverture
- Animation `animate-in fade-in-0 zoom-in-95`

---

## Navigation / Breadcrumbs / Pagination

### Navigation

Barre de navigation responsive avec menu mobile drawer.

```tsx
import { Navigation } from '@/src/components';

<Navigation
  brand={<span className="font-serif text-xl">Isthme</span>}
  brandHref="/"
  items={[
    { href: '/catalogue', label: 'Catalogue' },
    { href: '/voeux', label: 'Mes vœux', badge: 3 },
    { href: '/resultats', label: 'Résultats' },
  ]}
  userMenu={<UserMenu />}
/>
```

### Breadcrumbs

Fil d'Ariane sémantique.

```tsx
import { Breadcrumbs } from '@/src/components';

<Breadcrumbs
  items={[
    { label: 'Accueil', href: '/' },
    { label: 'Catalogue', href: '/catalogue' },
    { label: 'Université de Paris' },
  ]}
  separator=">"
/>
```

### Pagination

Pagination accessible avec ellipsis.

```tsx
import { Pagination } from '@/src/components';

<Pagination
  currentPage={3}
  totalPages={20}
  baseUrl="/catalogue"
  maxVisible={5}
  ariaLabel="Pagination du catalogue"
/>
```

Génère des liens `/catalogue?page=N` avec `aria-current="page"` sur la page active.

---

## DestinationCard / DestinationCardList

Composants spécialisés pour le catalogue des universités partenaires.

```tsx
import { DestinationCard, DestinationCardList, type DestinationData } from '@/src/components';

const destinations: DestinationData[] = [
  {
    id: '1',
    slug: 'univ-paris',
    name: 'Université Paris-Saclay',
    city: 'Paris',
    country: 'France',
    countryCode: 'FR',
    continent: 'europe',
    website: 'https://www.universite-paris-saclay.fr',
    engineeringPrograms: 'Informatique, Mécanique, Électronique',
    description: "L'une des meilleures universités françaises...",
    ranking: { the2027: 12, qs2027: 15 },
    teachingLanguages: ['Français', 'Anglais'],
    seats: 15,
    minGpa: 3.2,
    minEnglishLevel: 'B2',
    tuitionFeesEur: 0,
    costOfLiving: { total_monthly_eur: 1300, housing_eur: 700, food_eur: 400, transport_eur: 200 },
    selectivityLabel: 'selective',
  },
];

// Carte individuelle
<DestinationCard
  destination={destinations[0]}
  variant="detailed"
  showRanking={true}
  showCostOfLiving={true}
  showSelectivity={true}
  onClick={() => router.push(`/catalogue/${destinations[0].slug}`)}
/>

// Liste avec grille responsive
<DestinationCardList
  destinations={destinations}
  variant="default"
  onDestinationClick={(d) => router.push(`/catalogue/${d.slug}`)}
  emptyMessage="Aucune destination trouvée"
/>
```

### Variantes

| Variant | Usage |
|---------|-------|
| `default` | Carte complète avec bouton "Voir la fiche" |
| `compact` | Version condensée pour grilles denses |
| `detailed` | Affiche description + rankings + coût de vie |

### DestinationData

```ts
interface DestinationData {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;      // ISO 2 lettres
  continent: string;        // 'europe' | 'afrique' | 'asie' | 'oceanie' | 'amerique-nord' | 'amerique-sud'
  website: string;
  engineeringPrograms: string;
  description?: string;
  ranking?: { the2027?: number; qs2027?: number; shanghai2027?: number };
  teachingLanguages?: string[];
  seats?: number;
  minGpa?: number;
  minEnglishLevel?: string;
  tuitionFeesEur?: number;
  costOfLiving?: { total_monthly_eur: number; housing_eur: number; food_eur: number; transport_eur: number };
  photos?: string[];
  selectivityLabel?: 'accessible' | 'selective' | 'tres_selective';
}
```

---

## FilterGroup / FilterBar / FilterDrawer

Système de filtres accessible, responsive, avec tiroir mobile.

### FilterGroup

Groupe de filtres (checkbox, radio, select) avec recherche, compteurs, pliable.

```tsx
import { FilterGroup } from '@/src/components';

const continents = [
  { value: 'europe', label: 'Europe', count: 30 },
  { value: 'afrique', label: 'Afrique', count: 15 },
  { value: 'asie', label: 'Asie', count: 20 },
];

<FilterGroup
  name="continent"
  label="Continent"
  options={continents}
  type="checkbox"        // 'checkbox' | 'radio' | 'select'
  multiple={true}
  searchable={true}
  value={selectedContinents}
  onChange={setSelectedContinents}
/>
```

### FilterBar

Barre d'actions pour les filtres (bouton "Effacer", déclencheur mobile).

```tsx
import { FilterBar } from '@/src/components';

<FilterBar
  hasActiveFilters={hasFilters}
  onClear={clearAllFilters}
  mobileTrigger={
    <Button variant="outline" onClick={() => setDrawerOpen(true)}>
      Filtres (<span className="font-medium">{activeCount}</span>)
    </Button>
  }
>
  <FilterGroup ... />
  <FilterGroup ... />
</FilterBar>
```

### FilterDrawer

Tiroir mobile pour les filtres (masqué sur desktop).

```tsx
import { FilterDrawer } from '@/src/components';

<FilterDrawer
  isOpen={drawerOpen}
  onClose={() => setDrawerOpen(false)}
  title="Filtres"
>
  <FilterGroup ... />
  <FilterGroup ... />
  <Button variant="primary" fullWidth onClick={applyFilters}>
    Appliquer
  </Button>
</FilterDrawer>
```

### Pattern complet (desktop + mobile)

```tsx
const [drawerOpen, setDrawerOpen] = useState(false);
const [filters, setFilters] = useState({ continent: [], language: [] });
const hasFilters = Object.values(filters).some((v) => v.length > 0);

return (
  <>
    <FilterBar
      hasActiveFilters={hasFilters}
      onClear={() => setFilters({ continent: [], language: [] })}
      mobileTrigger={
        <Button variant="outline" onClick={() => setDrawerOpen(true)}>
          Filtres {hasFilters && <span className="ml-1">({totalActive})</span>}
        </Button>
      }
    >
      <FilterGroup
        name="continent"
        label="Continent"
        options={continentOptions}
        value={filters.continent}
        onChange={(v) => setFilters((f) => ({ ...f, continent: v }))}
        searchable
      />
      <FilterGroup
        name="language"
        label="Langue d'enseignement"
        options={languageOptions}
        value={filters.language}
        onChange={(v) => setFilters((f) => ({ ...f, language: v }))}
      />
    </FilterBar>

    <FilterDrawer
      isOpen={drawerOpen}
      onClose={() => setDrawerOpen(false)}
    >
      <FilterGroup ... />
      <FilterGroup ... />
      <div className="flex gap-2 mt-4">
        <Button variant="ghost" fullWidth onClick={() => setDrawerOpen(false)}>Annuler</Button>
        <Button variant="primary" fullWidth onClick={() => { applyFilters(); setDrawerOpen(false); }}>Appliquer</Button>
      </div>
    </FilterDrawer>
  </>
);
```

---

## Bonnes pratiques accessibilité

1. **Toujours utiliser `label`** sur Input/Select/Textarea — pas de placeholder seul
2. **Lier erreurs/indices** : les composants gèrent `aria-describedby` automatiquement
3. **Focus visible** : ne pas supprimer `focus-visible:ring-2` (WCAG 2.4.7)
4. **Contrastes** : utiliser uniquement les tokens `var(--color-*)` (validés AA)
5. **Mouvement réduit** : `prefers-reduced-motion` géré globalement ; ajouter `.fondu-reduit` pour les transitions autorisées
6. **Modales** : toujours fournir `title`, utiliser `AlertDialog` pour confirmations
7. **Navigation** : `aria-current="page"` sur Breadcrumbs/Pagination, `aria-label` sur Navigation
8. **Tests** : lancer `pnpm test` — les tests vérifient ARIA, focus, clavier

---

## Tests

```bash
# Tous les tests composants
pnpm --filter @mobility/web test

# Un fichier spécifique
pnpm --filter @mobility/web test Button.test.tsx

# Watch mode
pnpm --filter @mobility/web test --watch
```

Les tests utilisent **Vitest + @testing-library/react** et couvrent :
- Rendu et props
- États (loading, disabled, error)
- Interactions (clic, clavier, focus)
- Accessibilité (ARIA, rôles, focus trap)
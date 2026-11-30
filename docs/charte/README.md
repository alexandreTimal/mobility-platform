# Mini charte graphique : Isthme

![Logo Isthme, version horizontale](../../packages/shared/assets/logos/isthme-logo-horizontal.svg)

**Isthme** est l'école d'ingénieurs **fictive** du projet. Son nom vient de l'isthme, la bande de terre qui relie deux rives. Le symbole montre deux mondes : ici (sphère terracotta) et ailleurs (sphère abysse). Un col abricot les relie et se resserre entre les deux : c'est le passage d'ici vers ailleurs. Le nom, le logo et les couleurs ont été créés pour ce projet. Ils ne reprennent ni ne rappellent aucune école ni aucune marque existante.

Cette page résume la charte. Le détail est dans trois autres documents : les [règles détaillées](regles.md), la [référence des couleurs](couleurs.md), avec tous les ratios de contraste, et les [spécifications des composants](composants.md).

## Logo

- Les versions **horizontale** et **empilée** existent en couleur, pour fond foncé (`-blanc`), en noir et en blanc monochrome. Le **symbole** existe seul, et en **favicon**. L'**icône Android** est adaptative : fond, premier plan et calque monochrome. Tous les fichiers sont dans [`packages/shared/assets/logos/`](../../packages/shared/assets/logos/).
- **Zone de protection** : laisser un espace libre égal au diamètre de la petite sphère.
- **Tailles minimales** : 180 px de large pour la version horizontale, 140 px pour l'empilée, 24 px pour le symbole. En dessous, utiliser le symbole seul.
- **Interdits** : inverser les sphères ou leurs couleurs, déformer le logo, ou le poser en couleur sur une photo ou sur un aplat de marque (utiliser alors une version monochrome). On n'associe jamais le logo d'une université réelle à celui d'Isthme.

## Couleurs

On écrit toujours les **tokens sémantiques** (`fond`, `texte`, `action`…), jamais un code hexadécimal. Il y a deux thèmes : clair (par défaut) et sombre.

| Rôle | Token | Clair | Sombre | Contraste (clair) |
|---|---|---|---|---|
| Fond de page | `fond` | `#f8f5ef` | `#071a1e` | — |
| Cartes, champs | `surface` | `#ffffff` | `#0e262b` | — |
| Texte principal (Cacao) | `texte` | `#430c05` | `#f8f5ef` | 16,24:1 sur `surface` |
| Texte secondaire | `texte-secondaire` | `#6e5049` | `#c3b8b0` | 6,01:1 sur `surface-alt` |
| Boutons, liens (Abysse) | `action` | `#00353f` | `#70d5dd` | 12,21:1 sur `fond` |
| Focus clavier (Lagon foncé) | `focus` | `#027984` | `#70d5dd` | ≥ 4,24:1 |
| Accent (Abricot) | `accent` | `#ffbf66` | `#ffbf66` | décoratif, jamais de texte |
| Secondaire (Terracotta) | `secondaire` | `#d46f4d` | `#df8d71` | décoratif, jamais de texte |

Chaque **état** a un token de fond, un token de texte et un token de bordure : succès, alerte, erreur et info. Le domaine métier a ses propres tokens : les 4 états de la campagne, les 3 résultats d'affectation, les 3 niveaux de sélectivité, les 6 continents et les palettes de graphiques.

**Jamais la couleur seule** : un état, un résultat, un niveau ou un continent porte toujours aussi une icône et un libellé. Les palettes ont été simulées en deutéranopie et en protanopie.

## Typographie

| Style | Police | Web | Mobile | Usage |
|---|---|---|---|---|
| `display`, `h1`, `h2` | **Source Serif 4**, graisse 600 | 48 / 36 / 28 px | 36 / 28 / 24 | Titres de page et de section, un seul `display` par écran |
| `h3`, `h4` | Source Sans 3, graisse 600 | 22 / 18 px | 20 / 18 | Cartes, panneaux, modales |
| `corps` | **Source Sans 3**, graisse 400 | 16 px | 16 | Tout texte à lire (taille minimale) |
| `petit`, `legende`, `libelle` | Source Sans 3 | 14 / 12 / 14 px | idem | Métadonnées, crédits, libellés |
| `kpi` | Source Sans 3, graisse 600 | 40 px | 32 | Chiffres clés de l'administration |

Les deux polices sont libres (licence OFL). Elles couvrent tous les accents français et ont des chiffres tabulaires. Sur le web, les tailles sont en `rem`, et le texte reste lisible jusqu'à 200 % de zoom. Sur mobile, les tailles suivent le réglage de taille de police du système. Les icônes viennent toutes de **Lucide** (licence ISC), avec un trait de 2 px.

## Ton

L'école accompagne l'étudiant, elle ne lui notifie pas des décisions : le ton est institutionnel mais chaleureux.

1. On **tutoie** l'étudiant et on **vouvoie** le personnel administratif, sans jamais mélanger les deux sur un même écran.
2. Une idée par phrase. Les boutons commencent par un verbe : « Valider mes vœux », pas « OK ».
3. Une erreur dit ce qui se passe et comment corriger : « Erreur : utilise une virgule pour les décimales. Essaie 14,62. »
4. Un résultat défavorable s'annonce dans cet ordre : le résultat, les faits du calcul, puis la suite possible. Sans emoji et sans fausse consolation.
5. On explique le moteur avec des mots courants et les vrais chiffres (places, rang, critère), sans jargon.
6. Les dates sont exactes, jamais « bientôt ».
7. Le français est soigné et inclusif : espaces insécables, guillemets « », formulations épicènes plutôt que le point médian.
8. On ne fait jamais croire à un vrai partenariat : le bandeau **« Projet pédagogique : partenariats fictifs »** est présent sur chaque écran.

## Accessibilité intégrée à la charte

- **Contrastes** : au moins 4,5:1 pour le texte et 3:1 pour les éléments d'interface, dans les deux thèmes. Un test automatique les vérifie (`packages/shared/src/design/tokens.test.ts`).
- **Focus** : un anneau `focus` de 3 px, décalé de 2 px, sur tout élément interactif. Il n'est jamais masqué par l'en-tête collant.
- **Zones cliquables** : au moins 44 × 44 px sur le web et 48 × 48 dp sur Android. Le glisser-déposer a toujours une alternative par boutons « Monter » et « Descendre ».
- **Mouvement** : 320 ms au plus. Avec `prefers-reduced-motion`, il n'y a plus de déplacement, au mieux un fondu.
- **Photos** : Wikimedia Commons uniquement, avec le crédit « Photo : auteur · licence · via Wikimedia Commons » sous chaque image et un texte alternatif qui décrit le lieu.

## Utilisation dans le code

- **Source unique** : [`packages/shared/src/design/tokens.json`](../../packages/shared/src/design/tokens.json).
- **Web** : `@mobility/shared/design/theme.css`, importé par `apps/web/app/globals.css`. Ce fichier fournit les classes Tailwind (`bg-fond`, `text-texte`, `bg-action`, `text-corps`…), le thème sombre, le focus et `prefers-reduced-motion`.
- **Mobile** : `@mobility/shared/design/tokens`, qui exporte `colors.clair` et `colors.sombre`, ainsi que `space`, `radius`, `type`, `textStyle()` et `focusRing()`.
- **Conception** : la charte a été produite avec Claude Design, à partir d'un cahier des charges rédigé par l'équipe, puis relue et intégrée par l'équipe (voir la déclaration d'usage de l'IA dans le README).

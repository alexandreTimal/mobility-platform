# Charte Isthme : règles détaillées

Référence complète pour les développeurs web et mobile. La synthèse est dans la [mini charte](README.md).

Isthme est une école d'ingénieurs **fictive**, créée pour un projet pédagogique : la plateforme de mobilité internationale où 1 000 étudiants de 4ᵉ année classent 5 vœux parmi 100 universités partenaires et reçoivent une affectation expliquée. Ce système sert la plateforme web (Next.js + Tailwind CSS 4) et l'application Android (React Native / Expo) : mêmes tokens, mêmes règles.

Le nom vient de l'isthme, la bande de terre qui relie deux rives. Le symbole montre deux mondes, ici (`secondaire`) et ailleurs (`action`), reliés par un col `accent` qui se resserre : le passage d'ici vers ailleurs.

## Mention obligatoire

- Affichez le composant **BandeauPedagogique** (voir [composants](composants.md)) en haut de **chaque écran**, web et mobile, connecté ou non : « Projet pédagogique : partenariats fictifs ».
- Web : pleine largeur au-dessus de l'en-tête, hauteur `banner-height`. Mobile : sous l'en-tête d'application, pleine largeur.
- Fond `accent-fond`, texte `texte` en `libelle`, icône Lucide `flask-conical`, filet inférieur `accent`. Ni bouton de fermeture ni animation.
- Balisez-le `role="note"` : il est lu par les lecteurs d'écran sans voler le focus.
- Sur les exports (PDF de résultat, captures d'écran de démo), reprenez la mention en `legende` en pied de page.

## Ton et rédaction

Institutionnel mais chaleureux : une école qui accompagne, pas une administration qui notifie. Huit règles :

**1. Tutoyer l'étudiant, vouvoyer le personnel.** L'espace étudiant tutoie (21-23 ans, ton proche) ; l'espace administrateur vouvoie. Jamais de mélange dans un même écran.

| À faire | À éviter |
|---|---|
| « Classe tes vœux du plus souhaité au moins souhaité. » | « Veuillez procéder au classement de vos vœux. » |
| (admin) « Lancez la simulation pour comparer les deux scénarios. » | (admin) « Lance la simu ! » |

**2. Une idée par phrase, un verbe d'action.** Phrases de moins de 20 mots. Les boutons commencent par un verbe à l'infinitif et disent ce qui va se passer.

| À faire | À éviter |
|---|---|
| Bouton « Valider mes vœux » | Bouton « OK », « Suivant », « Cliquez ici » |
| « Tu peux modifier tes vœux jusqu'au 15 mars à 23 h 59. » | « Les vœux peuvent faire l'objet de modifications jusqu'à la date de clôture de la campagne. » |

**3. Un message d'erreur dit ce qui se passe et comment corriger.** Commencez par « Erreur : » (lu par les lecteurs d'écran), sans blâme, sans jargon technique, sans point d'exclamation ni majuscules. Proposez la correction quand on peut la deviner.

| À faire | À éviter |
|---|---|
| « Erreur : utilise une virgule pour les décimales. Essaie 14,62. » | « Format invalide ! » |
| « Erreur : la connexion a été coupée, tes vœux n'ont pas été envoyés. Réessaie dans un instant. » | « Erreur 500 : internal server error. » |

**4. Un résultat défavorable s'annonce clairement, puis s'explique, puis ouvre une suite.** D'abord le résultat, sans détour ni euphémisme ; ensuite les faits du calcul ; enfin ce que l'étudiant peut faire et quand. Ton humain et sobre : pas de fausse consolation, pas d'emoji, un seul « malheureusement » au plus.

| À faire | À éviter |
|---|---|
| « Tu n'as pas obtenu d'affectation à ce tour. Tes 5 vœux étaient complets avant ton rang. Un second tour ouvre le 2 avril : tu pourras choisir parmi les 18 places restantes. » | « Malheureusement, votre dossier n'a pas été retenu. 😢 » |
| « Ton vœu n°1 était complet : 4 places, tu étais 5ᵉ. » | « Votre moyenne était insuffisante. » |

**5. Expliquer le moteur avec des mots communs et les vrais chiffres.** Places, rang, critère, date : jamais de vocabulaire interne (« score composite », « solveur », « itération ») sans traduction.

| À faire | À éviter |
|---|---|
| « Classement selon ta moyenne pondérée de S5 à S7 (14,62). » | « Score composite S = 0,7·M + 0,3·L. » |

**6. Des dates et des délais exacts.** Jour, mois, heure et fuseau quand ça compte ; jamais « bientôt » ou « prochainement ».

| À faire | À éviter |
|---|---|
| « Résultats publiés le 28 mars à 10 h (heure de Paris). » | « Les résultats seront bientôt disponibles. » |

**7. Un français soigné et inclusif.** Espace insécable avant `: ; ! ?` et dans les nombres (`1 000`, `87,3 %`), guillemets « », apostrophe ’, `n°`, virgule décimale. Formulations épicènes plutôt que le point médian, mieux lu par les lecteurs d'écran. Pas de virgule avant « et ».

| À faire | À éviter |
|---|---|
| « Les personnes affectées recevront un courriel. » | « Les étudiant·e·s affecté·e·s recevront un mail. » |

**8. Ne jamais faire croire à un vrai partenariat.** Le bandeau « Projet pédagogique : partenariats fictifs » reste sur chaque écran. Les universités sont nommées par leur nom réel en texte, sans logo ; aucun nom de programme d'échange existant.

| À faire | À éviter |
|---|---|
| « Université de Melbourne · partenaire fictif » dans les exports | Le logo de l'université sur sa fiche |

## Couleurs

Les valeurs, usages et ratios de chaque token sont dans [la référence des couleurs](couleurs.md). Règles d'usage :

- **Deux thèmes.** Clair (obligatoire, par défaut) et sombre. Écrivez toujours les tokens sémantiques ci-dessous, jamais une valeur d'échelle ou un hexadécimal : le thème sombre ne fonctionne que si le code passe par eux.
- **Marque.** Trois échelles de 50 à 900 : `primaire` (bleu-vert, Lagon en 400, Abysse en 800), `secondaire` (terre, Terracotta en 500, Cacao en 900), `accent` (Abricot en 300). Les échelles servent à construire les tokens sémantiques ; dans les écrans, n'utilisez une valeur d'échelle que pour une illustration.
- **Neutres.** `fond` pour la page ; `surface` pour les cartes, champs, modales ; `surface-alt` pour les zones en retrait ; `bordure` pour délimiter un contrôle (≥ 3:1) ; `bordure-subtile` uniquement décorative. Textes : `texte` (Cacao en clair), `texte-secondaire`, `texte-desactive` (contrôles désactivés seulement).
- **Interaction.** `action` porte les boutons primaires, liens et sélections, avec `texte-sur-action` dessus ; `action-survol` pour le survol ; `selection` pour un élément choisi ; `entete` et `texte-entete` pour l'en-tête d'application et la barre de navigation. `accent` (Abricot) et `secondaire` (Terracotta) ne portent jamais de texte courant ni d'état.
- **États.** Succès, alerte, erreur, info : chacun a `-fond`, `-texte` et `-bordure`. Un badge d'état = `-fond` + `-texte` + bordure `-bordure` + icône + libellé.
- **Métier.**
  - Campagne : `campagne-brouillon`, `campagne-ouverte`, `campagne-close`, `campagne-publiee` (chacun `-fond` et `-texte`), avec les icônes `pencil-line`, `door-open`, `lock`, `megaphone`.
  - Résultat : `resultat-premier` (aplat plein, `circle-check-big`), `resultat-autre` (teinte claire, `circle-check`), `resultat-non-affecte` (`circle-x`). Le premier vœu se distingue par sa clarté, pas seulement par sa teinte.
  - Sélectivité : `selectivite-accessible`, `selectivite-selective`, `selectivite-tres-selective`, une seule teinte du clair au foncé, avec leur `-texte` et les icônes `signal-low`, `signal-medium`, `signal-high`.
  - Continents : `continent-europe`, `continent-afrique`, `continent-oceanie`, `continent-asie`, `continent-amerique-nord`, `continent-amerique-sud`. Toujours accompagnés du nom écrit (légende, puce de filtre, étiquette directe).
- **Graphiques.** Palette catégorielle `graphique-1` à `graphique-6` (les couleurs des continents, dans un ordre fixe, jamais recyclé ; au-delà de 6 séries, regroupez en « Autres » ou découpez en petits multiples). Palette séquentielle `sequentiel-1` à `sequentiel-7`, une seule teinte, avec `sequentiel-N-texte` pour écrire dans une cellule. Les valeurs et légendes restent en `texte` ou `texte-secondaire`, jamais dans la couleur de la série. Un seul axe vertical par graphique ; toujours une vue tableau.
- **Jamais la couleur seule.** Tout état, résultat, niveau ou continent porte aussi une icône et/ou un libellé.

### Daltonisme

- Les palettes ont été simulées en deutéranopie et protanopie (Machado 2009, sévérité maximale) et mesurées en ΔE OKLab × 100 : continents et graphiques ≥ 9,7 entre toutes les paires dans les deux thèmes ; sélectivité ordonnée par la clarté ; résultat n°1 distinct par la clarté (aplat foncé contre teintes claires).
- Les couleurs d'état restent ≥ 6,3 en clair et ≥ 15,3 en sombre : c'est suffisant uniquement parce que l'icône et le libellé sont obligatoires.

## États

| État | Tokens | Icône Lucide | Libellé type |
|---|---|---|---|
| Succès, validé | `succes-texte` sur `succes-fond`, bordure `succes-bordure` | `circle-check` | « Vœux enregistrés » |
| Alerte, attente | `alerte-texte` sur `alerte-fond`, bordure `alerte-bordure` | `clock` ou `triangle-alert` | « En attente » |
| Erreur | `erreur-texte` sur `erreur-fond`, bordure `erreur-bordure` | `circle-x` ou `circle-alert` (champ) | « Erreur : … » |
| Information | `info-texte` sur `info-fond`, bordure `info-bordure` | `info` | « Vœux soumis » |
| Brouillon, neutre | `texte-secondaire` sur `surface-alt`, bordure `bordure` | `list-ordered` | « Brouillon · 3/5 » |

## Focus clavier

- Tout élément interactif a un focus visible : anneau plein `focus` de `focus-ring-width` (3 px), décalé de `focus-ring-offset` (2 px), avec un liseré `focus-ecart` qui remplit le décalage.
- Web : `outline: 3px solid var(--focus); outline-offset: 2px; box-shadow: 0 0 0 2px var(--focus-ecart);` sur `:focus-visible`. Ne supprimez jamais `outline` sans ce remplacement.
- `focus` est un lagon foncé en clair (`primaire-600`, ≥ 4,24:1 sur tous les fonds clairs) et un lagon clair en sombre (`primaire-300`). Les ratios exacts sont dans [la référence des couleurs](couleurs.md).
- Android : `focusRing` dans [`packages/shared/src/design/tokens.ts`](../../packages/shared/src/design/tokens.ts) (cadre de 3 dp, écart de 2 dp), appliqué sur `onFocus` pour la navigation clavier et le D-pad.
- Le focus ne doit jamais être masqué par l'en-tête collant ou le bandeau (WCAG 2.4.11) : prévoyez `scroll-padding-top` égal à leur hauteur cumulée.

## Typographie

- **Deux polices.** Titres `display`, `h1` et `h2` en **Source Serif 4** : un ton institutionnel et chaleureux. Tout le reste en **Source Sans 3** : interface, texte, chiffres. Les deux sont libres (OFL), couvrent tous les accents français (majuscules accentuées comprises) et ont des **chiffres tabulaires par défaut** : les colonnes de chiffres s'alignent sans réglage. Ajoutez quand même `font-variant-numeric: tabular-nums` aux tableaux.
- **Échelle.** Web à partir de 768 px (`bp-md`) ; mobile et web sous 768 px dans la colonne Mobile (dp sur Android). Taille / interligne.

| Style | Police | Web | Mobile | Graisse | Usage |
|---|---|---|---|---|---|
| `display` | Source Serif 4 | 48/56 px | 36/44 | 600 | Un seul par écran : accueil, annonce du résultat d'affectation. |
| `h1` | Source Serif 4 | 36/44 px | 28/36 | 600 | Titre de page. |
| `h2` | Source Serif 4 | 28/36 px | 24/32 | 600 | Titre de section. |
| `h3` | Source Sans 3 | 22/30 px | 20/28 | 600 | Titre de carte, de panneau, de modale. |
| `h4` | Source Sans 3 | 18/26 px | 18/26 | 600 | Sous-titre, intertitre dans une carte. |
| `corps` | Source Sans 3 | 16/24 px | 16/24 | 400 | Texte courant, champs de saisie, messages. Taille minimale du texte de lecture. |
| `petit` | Source Sans 3 | 14/20 px | 14/20 | 400 | Aides, métadonnées, cellules de tableau. Jamais pour un paragraphe à lire. |
| `legende` | Source Sans 3 | 12/16 px | 12/16 | 400 | Légendes de photo, crédits, horodatages. Jamais pour une information indispensable. |
| `libelle` | Source Sans 3 | 14/20 px | 14/20 | 600 | Libellés de champs, boutons, badges, en-têtes de colonnes. |
| `kpi` | Source Sans 3 | 40/48 px | 32/40 | 600 | Chiffre clé de l'espace administrateur, chiffres tabulaires. |

- **Corps minimal : 16 px sur le web.** `corps` est la taille de tout texte à lire ; `petit` (14 px) se limite aux métadonnées et cellules, `legende` (12 px) aux crédits et horodatages. Une seule `display` par écran ; pas de texte en capitales sauf dans le logo.
- **Tailles en `rem` sur le web**, jamais en `px` figés dans le code : le zoom et la taille de texte du navigateur s'appliquent (WCAG 1.4.4, jusqu'à 200 % sans perte). Les paragraphes s'arrêtent à `measure-max` (68 caractères).
- **Tailles dynamiques sur mobile.** Laissez `allowFontScaling` actif (par défaut) et suivez le réglage « Taille de police » d'Android jusqu'à 200 %. Utilisez `textStyle(nom, fontScale)` de [`packages/shared/src/design/tokens.ts`](../../packages/shared/src/design/tokens.ts) : React Native agrandit la taille mais pas l'interligne, la fonction corrige. Les titres sont plafonnés (`maxFontSizeMultiplier` 1,3 à 1,5) pour ne pas déborder ; le corps monte jusqu'à 2. Aucune hauteur fixe sur un conteneur de texte : il doit grandir ; les lignes de boutons passent à la verticale si elles ne tiennent plus.

## Espacement, rayons, élévations

- **Grille de 4 px** : `space-1` (4) à `space-20` (80). Pas pairs par défaut (8, 16, 24, 32) ; 4 et 12 pour les détails. Cartes : `space-4` de padding sur mobile, `space-6` sur web ; `space-8` entre sections.
- **Rayons** : `radius-none` pour tableaux, bandeau et photos pleine largeur ; `radius-sm` pour cases et barres de graphiques ; `radius-md` pour boutons, champs, badges et photos en carte ; `radius-lg` pour cartes et modales ; `radius-xl` pour le haut des feuilles mobiles ; `radius-pill` pour pastilles et puces.
- **Élévations** : `shadow-0` (bordure seule), `shadow-1` (cartes, 1 dp), `shadow-2` (menus, glisser-déposer, 4 dp), `shadow-3` (modales et feuilles, 8 dp, voile derrière). Ombres teintées Cacao en clair, plus denses en sombre, où la surface plus claire porte aussi l'élévation. Une ombre n'est jamais la seule limite d'un contrôle.

## Points de rupture

- Mobile d'abord : les styles de base visent moins de 640 px.
- `bp-sm` 640 px : cartes d'université sur 2 colonnes. `bp-md` 768 px : échelle typographique web. `bp-lg` 1024 px : navigation latérale ouverte, tableaux complets, gouttière `space-8`. `bp-xl` 1280 px : contenu plafonné à `content-max` (1 200 px) et centré.
- Mêmes valeurs que les points de rupture par défaut de Tailwind CSS 4 (`sm`, `md`, `lg`, `xl`).
- Tout reste utilisable à 320 px de large et à 400 % de zoom sans défilement horizontal (WCAG 1.4.10), sauf les tableaux de données, qui défilent dans leur propre conteneur.

## Zones tactiles

- **Web : 44 × 44 px minimum** (`target-min`) pour toute cible cliquable, liens isolés et icônes comprises.
- **Android : 48 × 48 dp minimum** (`target-min-mobile`). Une icône dessinée en 24 dp garde une zone de 48 dp (`hitSlop` ou padding).
- `target-gap` (8 px) au moins entre deux cibles voisines.
- Le glisser-déposer a toujours une alternative par boutons (« Monter » / « Descendre ») de la même taille (WCAG 2.5.7).

## Mouvement

- Le mouvement explique un changement (apparition, déplacement, réordonnancement), jamais pour décorer.
- Durées : `duree-rapide` (120 ms) pour survol, appui et couleurs ; `duree-moyenne` (200 ms) pour menus, accordéons et vœu réordonné ; `duree-lente` (320 ms) pour modales, feuilles et changements de page. Rien au-delà.
- Courbes : `courbe-standard` pour un élément qui se déplace en restant à l'écran, `courbe-entree` pour ce qui apparaît, `courbe-sortie` pour ce qui disparaît.
- **Sans mouvement** (`prefers-reduced-motion: reduce` sur le web, `AccessibilityInfo.isReduceMotionEnabled()` sur Android) : aucune translation, aucun zoom, aucun défilement animé ; les apparitions deviennent un fondu de 120 ms au plus ou un changement instantané (`duree-instant`). Rien ne clignote plus de 3 fois par seconde.

## Iconographie

- **Lucide** uniquement : trait de 2 px, extrémités et angles arrondis, grille de 24. Tailles : 16 px dans les badges et le texte `petit`, 20 px dans les boutons et le `corps`, 24 px seules (24 dp sur Android, dans une zone de 48 dp).
- Les icônes prennent la couleur du texte qu'elles accompagnent (`currentColor`). Pas d'icône pleine, pas d'emoji, pas de mélange avec une autre bibliothèque.
- Une icône seule (bouton sans texte) a toujours un `aria-label` ; une icône à côté d'un libellé est `aria-hidden`.
- En code, utilisez `lucide-react` (web) ou `lucide-react-native` (mobile).

## Illustrations

- Construites avec les formes du logo : sphères, cols, pastilles. Aplats des couleurs de marque (`secondaire`, `action`, `accent`, `primaire-400`), sans dégradé, contour ni texture.
- Réservées aux états vides, aux pages d'accueil et aux messages de résultat. Pas de personnages, de drapeaux ni de monuments reconnaissables.
- Toujours décoratives (`aria-hidden`) : le titre et le texte portent le message. Elles utilisent les tokens et changent donc avec le thème.

## Photos et crédits

- Les photos d'universités viennent de **Wikimedia Commons**. Chaque photo a son crédit juste en dessous, en `legende` et `texte-secondaire` : « Photo : Auteur · Licence · via Wikimedia Commons », chacun lié (page de l'auteur, texte de la licence, page du fichier). Composant **PhotoUniversite** (voir [composants](composants.md)).
- Format 3:2 (`photo-ratio`), `object-fit: cover`, coins `radius-md` dans une carte. Fond `surface-alt` et icône `image` tant que la photo charge ou si elle manque.
- Texte alternatif qui décrit le lieu (« Bâtiment principal de l'université, vu depuis le parvis ») ; vide si la photo est décorative, le crédit restant visible.
- Respectez la licence : attribution toujours ; pour les licences « partage dans les mêmes conditions » (BY-SA), pas de retouche au-delà du recadrage. Ne remplacez jamais une photo manquante par le logo de l'université.

## Logo

- **Le symbole** : deux sphères, la grande en `secondaire` à gauche (ici), la petite en `action` à droite (ailleurs), reliées par un col `accent` aux courbes tangentes. L'ordre et les couleurs ne changent jamais. Tous les fichiers sont en SVG, textes vectorisés.
- **Fichiers** : tous dans [`packages/shared/assets/logos/`](../../packages/shared/assets/logos/) ; le favicon du web est copié dans `apps/web/app/icon.svg`.
- **Versions** :
  - `isthme-logo-horizontal` : version principale, sur fonds clairs (`surface`, `fond`). En-têtes web, documents.
  - `isthme-logo-empile` : symbole au-dessus du nom. Écran d'accueil mobile, couvertures, formats carrés.
  - `…-blanc` : sur `action` ou `action-survol` ; la sphère abysse et le texte passent en blanc, le terracotta et l'abricot restent.
  - `…-noir` et `…-mono-blanc` : monochromes (une seule encre, le symbole devient une silhouette pleine) pour l'impression noir et blanc, la gravure, les fonds photo ou de couleur non prévus.
  - `isthme-symbole` (et ses variantes) : symbole seul, à partir de 24 px de large. `isthme-favicon` : symbole centré dans un carré, pour l'onglet du navigateur.
- **Icône Android adaptative** (108 × 108 dp) : `isthme-icone-android-fond` (aplat `action`) et `isthme-icone-android-avant-plan` (symbole couleur, sphère droite en blanc, tenu dans le cercle de sécurité central de 66 dp quel que soit le masque). `isthme-icone-android-monochrome` sert aux icônes à thème d'Android 13 et plus. `isthme-icone-app` est la version aplatie pour les aperçus et le store.
- **Zone de protection** : x = diamètre de la petite sphère, à laisser vide tout autour du logo.
- **Tailles minimales** : horizontal 180 px de large, empilé 140 px, symbole 24 px, favicon 16 px. En dessous, passez au symbole seul.
- **Interdits** : inverser les sphères ou leurs couleurs ; déformer, étirer ou pivoter le symbole ; épaissir ou supprimer le col ; poser le logo couleur sur `accent`, `secondaire`, `primaire-400` ou une photo (utilisez une version monochrome) ; ajouter ombre, contour ou dégradé ; changer la police du nom.
- Le nom, le symbole et les couleurs sont originaux : n'y associez aucun logo d'université réelle, ni dans les fiches partenaires (utilisez le nom en texte et l'icône `globe`).

## Ressources et licences

| Ressource | Usage | Licence |
|---|---|---|
| Source Serif 4 (Adobe, via Google Fonts / Fontsource) | Titres | SIL Open Font License 1.1 |
| Source Sans 3 (Adobe, via Google Fonts / Fontsource) | Texte, interface, chiffres | SIL Open Font License 1.1 |
| Lucide (lucide-static 1.84.0, lucide-react, lucide-react-native) | Icônes | ISC ; `clock`, `info`, `search`, `chevron-right` dérivent de Feather (MIT) |
| Logo et symbole Isthme | Identité | Créés pour ce projet pédagogique |

Les polices sont chargées depuis Google Fonts (`next/font/google` sur le web, `@expo-google-fonts` sur mobile) ; la licence de Lucide est livrée avec ses paquets npm.

## Consommer ces tokens

- Web : [`packages/shared/src/design/theme.css`](../../packages/shared/src/design/theme.css) déclare les tokens dans `@theme` (Tailwind CSS 4) : `bg-fond`, `text-texte`, `bg-action`, `text-erreur-texte`, `rounded-lg`, `text-corps`… plus le focus et `prefers-reduced-motion` dans `@layer base`. Le thème sombre s'active avec `data-theme="sombre"` sur `<html>` ou suit `prefers-color-scheme`. Chargez les polices avec `next/font/google` (`Source_Sans_3`, `Source_Serif_4`).
- Mobile : [`packages/shared/src/design/tokens.ts`](../../packages/shared/src/design/tokens.ts) exporte `colors.clair` et `colors.sombre` (à choisir avec `useColorScheme()`), `space`, `radius`, `size`, `type` et `focusRing(theme)`. Polices : `@expo-google-fonts/source-sans-3` et `@expo-google-fonts/source-serif-4`.
- Les deux fichiers sont générés depuis [`tokens.json`](../../packages/shared/src/design/tokens.json) : modifiez d'abord `tokens.json`, puis reportez la valeur dans ces deux fichiers. Le test `packages/shared/src/design/tokens.test.ts` vérifie que les trois fichiers concordent et que les contrastes restent AA.

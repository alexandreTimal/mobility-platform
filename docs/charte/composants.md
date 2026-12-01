# Composants de la charte Isthme
Spécifications d'usage des composants, exportées du système de design « Isthme » (Claude Design). Elles servent de référence à la bibliothèque de composants web (#40) et aux écrans mobiles. Les tokens cités (`action`, `surface`, `space-4`…) sont définis dans [`packages/shared/src/design/tokens.json`](../../packages/shared/src/design/tokens.json) ; les règles générales sont dans la [charte](README.md) et ses [règles détaillées](regles.md).

## Statuts

### BadgeEtat

Affiche l'état d'un dossier ou d'un vœu : toujours icône + libellé + couleur.

- **Fournir** : l'état (`succes-texte`, `alerte-texte`, `erreur-texte`, `info`, `neutral`) et un libellé court qui le nomme (« Non affecté »).
- Classes : `.is-badge .is-badge--<état>` ; icône 16 px `aria-hidden`, l'information est portée par le texte.
- Correspondance état → icône : success `circle-check`, warning `clock`, danger `circle-x`, info `info`, neutral `list-ordered`.
- **À éviter** : un badge sans texte, une pastille de couleur seule, un badge cliquable (utilisez un bouton).

### BadgesMetier

Badges des états métier : campagne, résultat de l'étudiant, sélectivité d'une université.

- **Fournir** : le type (`brouillon`, `ouverte`, `close`, `publiee`, `premier`, `autre`, `nonaffecte`, `sel1`, `sel2`, `sel3`), l'icône Lucide associée et un libellé.
- Classes : `.is-badge .is-badge--<type>` ; icône 16 px `aria-hidden`, le texte porte l'information.
- Icônes : `pencil-line`, `door-open`, `lock`, `megaphone` (campagne) ; `circle-check-big`, `circle-check`, `circle-x` (résultat) ; `signal-low`, `signal-medium`, `signal-high` (sélectivité).
- Le résultat « 1er vœu » est un aplat plein : il se distingue des autres par sa clarté, pas seulement par sa teinte.
- **À éviter** : une pastille de couleur sans texte, la couleur `erreur` pour autre chose qu'un résultat négatif ou une erreur.

## Identité

### BandeauPedagogique

Bandeau obligatoire qui affiche « Projet pédagogique : partenariats fictifs » en haut de chaque écran.

- **Fournir** : rien, le texte est fixe. Conteneur : pleine largeur, premier enfant de `<body>` (web) ou juste sous l'en-tête (mobile).
- Classes : `.is-banner` + `.is-banner__text` ; icône `flask-conical` en 16 px, `aria-hidden`.
- `role="note"` et `aria-label="Mention"`. Hauteur `banner-height`, fond `accent-fond`, texte `texte` (15,27:1 en clair, 12,70:1 en sombre).
- **À faire** : le garder visible en permanence, y compris sur les écrans de connexion, d'erreur et de résultat.
- **À éviter** : bouton de fermeture, animation, texte raccourci, position en pied de page.

### Logo

Toutes les déclinaisons du logo Isthme et leur usage.

- Horizontal en version principale ; empilé pour les formats carrés et l'accueil mobile.
- Couleur sur fonds clairs, blanc sur `action`, noir ou blanc monochrome pour l'impression et les fonds non prévus.
- Icône Android : deux calques (fond `action`, premier plan) plus un calque monochrome pour les icônes à thème.
- Texte alternatif : « Isthme, école d'ingénieurs » (logo), « Isthme » (symbole seul), vide s'il est répété à côté du nom en texte.

### LogoRegles

Règles d'usage du logo : zone de protection, tailles minimales et interdits.

- Zone de protection : x = diamètre de la petite sphère, vide tout autour.
- Tailles minimales : horizontal 180 px, empilé 140 px, symbole 24 px, favicon 16 px.
- Interdits : inverser ou recolorer les sphères, déformer le symbole, toucher au col, poser le logo couleur sur un accent ou une photo, ajouter des effets, changer la police.

## Actions

### Bouton

Déclenche une action ; un seul bouton primaire par zone.

- **Fournir** : un libellé verbal (« Valider mes vœux ») ; une icône Lucide optionnelle avant le texte.
- Variantes : `.is-btn--primary` (`action`, texte `texte-sur-action` 13,28:1 en clair, 9,71:1 en sombre), `--secondary` (bordure et texte `action`), `--tertiary` (lien souligné), `--danger` (bordure et texte `erreur-texte`, actions destructives seulement).
- Hauteur et largeur minimales `target-min` (44 px). Désactivé : `disabled` ou `aria-disabled="true"`, avec la raison écrite à côté.
- Focus : anneau `focus` décalé + liseré `focus-ecart`, sur `:focus-visible`.
- **À éviter** : bouton icône seule sans `aria-label` ; deux primaires côte à côte ; `--danger` pour une simple annulation.

## Vœux

### CarteVoeu

Un vœu dans la liste ordonnée des 5 vœux de l'étudiant.

- **Fournir** : le rang (1 à 5), le nom de l'université, ville, pays et continent ; les actions Monter / Descendre.
- Conteneur : `<ol class="is-wishlist">` avec un `aria-label` qui explique l'ordre ; chaque vœu est un `<li class="is-wish">`.
- Le rang n°1 prend `.is-wish--first` (pastille `accent`, texte `texte-sur-accent`) ; les autres pastilles sont en `action`.
- Le glisser-déposer (poignée `grip-vertical`) est un raccourci : les boutons Monter / Descendre (`target-min`, `aria-label` nommant l'université) restent toujours présents. Annoncez le nouveau rang dans une région `aria-live="polite"`.
- **À éviter** : drapeaux ou logos d'universités, rang indiqué par la seule couleur.

### ExplicationAffectation

Le résultat d'affectation et son explication pas à pas, l'écran le plus sensible de la plateforme.

- **Fournir** : l'état (badge), l'université obtenue, une phrase de chapeau, puis une étape par vœu examiné (`.is-step--ok`, `--no`, `--skip`) avec les faits du moteur de règles (places, rang, critère).
- Ordre fixe : résultat → « Pourquoi ce résultat ? » → actions. Titre en `h2` (serif), chapeau en `corps`.
- Chaque étape a une icône avec `aria-label` (« Retenu », « Non retenu », « Non examiné ») et un titre qui reprend le mot.
- Les chiffres donnés doivent être ceux du calcul ; jamais de formule approximative.
- **À éviter** : annoncer un refus sans l'étape qui l'explique ; ton culpabilisant (« votre moyenne était insuffisante ») ; masquer la voie de recours (lien vers le service RI).

## Formulaires

### ChampTexte

Champ de saisie avec libellé visible, aide et message d'erreur.

- **Fournir** : `label` relié par `for`/`id`, une aide optionnelle reliée par `aria-describedby`, l'erreur éventuelle.
- Bordure `bordure` (4,72:1 sur `surface` en clair, 5,06:1 en sombre) ; en erreur, bordure 2 px `erreur-texte` + `aria-invalid="true"` + message `.is-error` avec l'icône `circle-alert` et le mot « Erreur : ».
- Le message d'erreur dit comment corriger (« doit être compris entre 10 et 990 »), pas seulement ce qui ne va pas.
- **À éviter** : placeholder à la place du libellé, erreur signalée par la seule couleur rouge.

## Données

### Continents

Couleurs des six continents dans les filtres, la carte du monde et les graphiques.

- **Fournir** : le continent ; la couleur vient de `continent-<nom>` et le nom est toujours écrit (puce, légende, étiquette directe).
- Puce de filtre : `.is-chip` + `.is-chip__dot`, `aria-pressed` pour l'état sélectionné (fond `selection`, bordure `action`).
- La couleur suit le continent : un filtre qui retire des continents ne repeint jamais ceux qui restent.
- Carte : remplissage des pays en `continent-<nom>`, frontières de 1 px en `surface`, étiquettes en `texte`.

### PaletteGraphique

Palettes des graphiques de l'espace administrateur.

- **Catégorielle** : `graphique-1` à `graphique-6` dans cet ordre, sans jamais recycler ; au-delà de 6 séries, regroupez en « Autres » ou passez en petits multiples. Légende toujours présente dès 2 séries ; étiquettes directes jusqu'à 4.
- **Séquentielle** : `sequentiel-1` (faible) à `sequentiel-7` (fort), une seule teinte ; dans une cellule, écrivez la valeur en `sequentiel-N-texte`.
- Les valeurs, axes et légendes restent en `texte` ou `texte-secondaire`. Un seul axe vertical. Toujours une vue tableau accessible.

## Fondations

### Elevations

Les quatre niveaux d'élévation et leur usage.

- Classes `.is-elev-0` à `.is-elev-3`, ombres `shadow-0` à `shadow-3` ; Android : elevation 0, 1, 4, 8 dp.
- Niveau 0 et 1 gardent une bordure `bordure-subtile` : l'ombre seule ne délimite jamais un élément.
- Niveau 3 (modale, feuille mobile) s'accompagne d'un voile `rgba(0,0,0,0.4)` et piège le focus jusqu'à la fermeture.

### ZonesTactiles

Tailles minimales des cibles tactiles et cliquables.

- Web : 44 × 44 px (`target-min`), y compris les liens isolés et les boutons icône.
- Android : 48 × 48 dp (`target-min-mobile`) ; une icône de 24 dp garde une zone de 48 dp via `hitSlop` ou un padding.
- `target-gap` (8 px) au moins entre deux cibles voisines.

## Contenu

### Illustration

Illustrations d'états vides et d'accueil, construites avec les formes du logo.

- **Fournir** : l'illustration SVG en ligne (`aria-hidden`), un titre en `h3`, un texte en `corps`, une action principale.
- Conteneur `.is-empty` ; formes en `secondaire`, `action`, `accent`, `primaire-400` : elles suivent le thème.
- **À éviter** : personnages, drapeaux, monuments, dégradés, illustration qui porte seule le message.

### PhotoUniversite

Photo d'université issue de Wikimedia Commons, avec son crédit obligatoire.

- **Fournir** : l'URL de l'image, un texte alternatif qui décrit le lieu, l'auteur, la licence et les trois liens (auteur, licence, page du fichier).
- Structure : `<figure class="is-photo">`, image `.is-photo__img` au format `photo-ratio` (3:2), `<figcaption class="is-photo__credit">` juste en dessous.
- Crédit au format « Photo : Auteur · Licence · via Wikimedia Commons », en `legende` et `texte-secondaire` (≥ 4,5:1 sur `fond` et `surface`).
- **À éviter** : crédit caché au survol, crédit regroupé en bas de page, logo d'université à la place d'une photo manquante.

## Administration

### TableauStatistiques

Tableau de chiffres de l'espace administrateur : résultats d'un scénario, comparaison A / B.

- **Fournir** : une `caption` qui nomme le scénario, des `th scope="col"` et `scope="row"`, des valeurs déjà formatées en français (`1 000`, `94,2 %`).
- `.is-table` : chiffres tabulaires, colonnes numériques en `.is-num` (alignées à droite), lignes alternées `surface-alt`.
- Écarts : `.is-delta--up|down|flat` avec signe (+ / −), flèche ▲ ▼ ＝ et un texte `.is-sr` (« points, hausse »). Couleur `succes-texte` / `erreur-texte` en plus, jamais seule.
- **À éviter** : couleur de cellule comme seul indicateur, chiffres centrés, séparateur de milliers en virgule.

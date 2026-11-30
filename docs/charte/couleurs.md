# Couleurs

Référence complète des tokens de couleur, thème **clair** (obligatoire) et thème **sombre**. Les contrastes sont calculés avec la formule de luminance relative WCAG 2 ; seuils : 4,5:1 pour le texte, 3:1 pour les éléments d'interface (bordures de contrôles, icônes, focus, marques de graphique). Chaque ratio est mesuré contre le fond prévu par l'usage du token. Un token sans ratio est décoratif ou n'est jamais seul porteur d'information.

## Marque — échelles

Trois échelles de 50 à 900 tirées de la palette d'origine : Lagon = `primaire-400`, Abysse = `primaire-800`, Terracotta = `secondaire-500`, Cacao = `secondaire-900`, Abricot = `accent-300`. Le ratio indiqué est celui de la couleur sur `surface` (blanc) : à partir de 4,5:1 elle peut porter du texte ; entre 3 et 4,5:1, seulement des icônes, bordures ou textes de 24 px et plus ; en dessous, des aplats.

| Token | Valeur | Contraste sur `surface` | Peut porter |
|---|---|---|---|
| `primaire-50` | `#ecfafb` | 1,07:1 | aplats seulement |
| `primaire-100` | `#d5f3f5` | 1,17:1 | aplats seulement |
| `primaire-200` | `#a6e4e9` | 1,41:1 | aplats seulement |
| `primaire-300` | `#70d5dd` | 1,71:1 | aplats seulement |
| `primaire-400` · Lagon | `#08c5d1` | 2,12:1 | aplats seulement |
| `primaire-500` | `#049eaa` | 3,24:1 | icônes, bordures, texte ≥ 24 px |
| `primaire-600` | `#027984` | 5,16:1 | texte |
| `primaire-700` | `#015661` | 8,38:1 | texte |
| `primaire-800` · Abysse | `#00353f` | 13,28:1 | texte |
| `primaire-900` | `#00222a` | 16,64:1 | texte |
| `secondaire-50` | `#fcf2ed` | 1,10:1 | aplats seulement |
| `secondaire-100` | `#f9e4db` | 1,22:1 | aplats seulement |
| `secondaire-200` | `#f2c7b7` | 1,54:1 | aplats seulement |
| `secondaire-300` | `#e9aa94` | 1,97:1 | aplats seulement |
| `secondaire-400` | `#df8d71` | 2,57:1 | aplats seulement |
| `secondaire-500` · Terracotta | `#d46f4d` | 3,40:1 | icônes, bordures, texte ≥ 24 px |
| `secondaire-600` | `#ad5539` | 5,08:1 | texte |
| `secondaire-700` | `#883c27` | 7,71:1 | texte |
| `secondaire-800` | `#652415` | 11,56:1 | texte |
| `secondaire-900` · Cacao | `#430c05` | 16,24:1 | texte |
| `accent-50` | `#fff7ea` | 1,06:1 | aplats seulement |
| `accent-100` | `#ffecd1` | 1,16:1 | aplats seulement |
| `accent-200` | `#ffd69f` | 1,37:1 | aplats seulement |
| `accent-300` · Abricot | `#ffbf66` | 1,63:1 | aplats seulement |
| `accent-400` | `#dea354` | 2,22:1 | aplats seulement |
| `accent-500` | `#bf8842` | 3,08:1 | icônes, bordures, texte ≥ 24 px |
| `accent-600` | `#a06e31` | 4,40:1 | icônes, bordures, texte ≥ 24 px |
| `accent-700` | `#825520` | 6,42:1 | texte |
| `accent-800` | `#653e0f` | 9,34:1 | texte |
| `accent-900` | `#4a2700` | 13,28:1 | texte |

## Neutres

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `fond` | `#f8f5ef` | `#071a1e` | Fond de page. | 14,92:1 `texte` sur `fond` ✓ | 16,42:1 ✓ |
| `surface` | `#ffffff` | `#0e262b` | Cartes, panneaux, champs, modales. | 16,24:1 `texte` sur `surface` ✓ | 14,50:1 ✓ |
| `surface-alt` | `#f1e9df` | `#15323a` | Zones en retrait : lignes alternées, puits de filtres, badge brouillon. | 13,50:1 `texte` sur `surface-alt` ✓ | 12,46:1 ✓ |
| `bordure` | `#80706b` | `#7f969b` | Bordure des contrôles (champs, cases, interrupteurs) : ≥ 3:1 sur fond, surface et surface-alt. | 3,93:1 sur `surface-alt` ✓ | 4,35:1 ✓ |
| `bordure-subtile` | `#e2d8cc` | `#24434b` | Séparateurs décoratifs uniquement (cartes, filets de tableau). Ne délimite jamais seul un contrôle. | — (décoratif) | — (décoratif) |
| `texte` | `#430c05` (= `secondaire-900`) | `#f8f5ef` | Texte principal, titres, icônes (Cacao en clair). | 13,50:1 sur `surface-alt` ✓ | 12,46:1 ✓ |
| `texte-secondaire` | `#6e5049` | `#c3b8b0` | Texte secondaire : aides, légendes, en-têtes de colonnes. | 6,01:1 sur `surface-alt` ✓ | 6,97:1 ✓ |
| `texte-desactive` | `#9a8681` | `#6c7f84` | Contrôles désactivés uniquement (exemptés par WCAG 1.4.3). Jamais pour une information. | — (décoratif) | — (décoratif) |

## Interaction

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `action` | `#00353f` (= `primaire-800`) | `#70d5dd` (= `primaire-300`) | Boutons primaires, liens, onglet actif, élément sélectionné (Abysse en clair, lagon clair en sombre). | 12,21:1 sur `fond` ✓ | 10,42:1 ✓ |
| `action-survol` | `#00222a` (= `primaire-900`) | `#a6e4e9` (= `primaire-200`) | Survol et appui des éléments action ; en-tête d'application mobile en clair. | 16,64:1 `texte-sur-action` sur `action-survol` ✓ | 11,80:1 ✓ |
| `texte-sur-action` | `#ffffff` | `#00222a` (= `primaire-900`) | Texte et icônes posés sur action et action-survol. | 13,28:1 sur `action` ✓ | 9,71:1 ✓ |
| `entete` | `#00222a` (= `primaire-900`) | `#15323a` (= `surface-alt`) | En-tête d'application mobile et barre de navigation web. | 16,64:1 `texte-entete` sur `entete` ✓ | 12,46:1 ✓ |
| `texte-entete` | `#ffffff` | `#f8f5ef` (= `texte`) | Texte et icônes de l'en-tête. | 16,64:1 sur `entete` ✓ | 12,46:1 ✓ |
| `selection` | `#ecfafb` (= `primaire-50`) | `#12414a` | Fond d'élément sélectionné, ligne survolée. | 12,42:1 `action` sur `selection` ✓ | 6,51:1 ✓ |
| `accent` | `#ffbf66` (= `accent-300`) | `#ffbf66` (= `accent-300`) | Abricot : vœu n°1, filet du bandeau, détails décoratifs. Jamais en texte. | 9,97:1 `texte-sur-accent` sur `accent` ✓ | 9,97:1 ✓ |
| `accent-fond` | `#fff7ea` (= `accent-50`) | `#3a2a12` | Fond du bandeau « Projet pédagogique », encarts d'aide. | 15,27:1 `texte` sur `accent-fond` ✓ | 12,70:1 ✓ |
| `texte-sur-accent` | `#430c05` (= `secondaire-900`) | `#430c05` (= `secondaire-900`) | Texte et icônes sur accent (Cacao dans les deux thèmes). | 9,97:1 sur `accent` ✓ | 9,97:1 ✓ |
| `secondaire` | `#d46f4d` (= `secondaire-500`) | `#df8d71` (= `secondaire-400`) | Terracotta : illustrations, repères, icônes et chiffres de 24 px et plus. Jamais en texte courant ni comme couleur d'état. | 3,40:1 sur `surface` ✓ | 6,15:1 ✓ |
| `focus` | `#027984` (= `primaire-600`) | `#70d5dd` (= `primaire-300`) | Anneau de focus clavier, 3 px décalé de 2 px. Réservé au focus. | 4,29:1 sur `surface-alt` ✓ | 7,91:1 ✓ |
| `focus-ecart` | `#ffffff` | `#071a1e` (= `fond`) | Liseré de 2 px entre l'élément et l'anneau de focus. | 5,16:1 `focus` sur `focus-ecart` ✓ | 10,42:1 ✓ |

## États

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `succes-texte` | `#37735a` | `#acf2b2` | Succès, validation : texte et icône, sur succes-fond, surface ou fond. | 4,74:1 sur `succes-fond` ✓ | 9,67:1 ✓ |
| `succes-fond` | `#ddf1ea` | `#0f3a2e` | Succès, validation : fond de badge ou d'encart. | 4,74:1 `succes-texte` sur `succes-fond` ✓ | 9,67:1 ✓ |
| `succes-bordure` | `#63907c` | `#58876d` | Succès, validation : bordure de badge ou d'encart, ≥ 3:1 sur son fond et sur surface. | 3,07:1 sur `succes-fond` ✓ | 3,06:1 ✓ |
| `alerte-texte` | `#764308` | `#e59a2e` | Alerte, attente : texte et icône, sur alerte-fond, surface ou fond. | 7,19:1 sur `alerte-fond` ✓ | 5,74:1 ✓ |
| `alerte-fond` | `#fdefd8` | `#3d2c0f` | Alerte, attente : fond de badge ou d'encart. | 7,19:1 `alerte-texte` sur `alerte-fond` ✓ | 5,74:1 ✓ |
| `alerte-bordure` | `#a78465` | `#987139` | Alerte, attente : bordure de badge ou d'encart, ≥ 3:1 sur son fond et sur surface. | 3,02:1 sur `alerte-fond` ✓ | 3,04:1 ✓ |
| `erreur-texte` | `#8e1a4a` | `#cc7da1` | Erreur, action destructive : texte et icône, sur erreur-fond, surface ou fond. | 7,26:1 sur `erreur-fond` ✓ | 5,11:1 ✓ |
| `erreur-fond` | `#fce4e8` | `#46131f` | Erreur, action destructive : fond de badge ou d'encart. | 7,26:1 `erreur-texte` sur `erreur-fond` ✓ | 5,11:1 ✓ |
| `erreur-bordure` | `#bb6f85` | `#8f627a` | Erreur, action destructive : bordure de badge ou d'encart, ≥ 3:1 sur son fond et sur surface. | 3,04:1 sur `erreur-fond` ✓ | 3,06:1 ✓ |
| `info-texte` | `#03496c` | `#adc9fb` | Information neutre : texte et icône, sur info-fond, surface ou fond. | 8,09:1 sur `info-fond` ✓ | 8,13:1 ✓ |
| `info-fond` | `#e2ecf8` | `#132e52` | Information neutre : fond de badge ou d'encart. | 8,09:1 `info-texte` sur `info-fond` ✓ | 8,13:1 ✓ |
| `info-bordure` | `#688ba3` | `#5f7994` | Information neutre : bordure de badge ou d'encart, ≥ 3:1 sur son fond et sur surface. | 3,03:1 sur `info-fond` ✓ | 3,02:1 ✓ |

## Métier — campagne

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `campagne-brouillon-fond` | `#f1e9df` (= `surface-alt`) | `#15323a` (= `surface-alt`) | Brouillon (campagne en préparation) · icône pencil-line. | 6,01:1 `campagne-brouillon-texte` sur `campagne-brouillon-fond` ✓ | 6,97:1 ✓ |
| `campagne-brouillon-texte` | `#6e5049` (= `texte-secondaire`) | `#c3b8b0` (= `texte-secondaire`) | Texte et icône du badge Brouillon (campagne en préparation). | 6,01:1 sur `campagne-brouillon-fond` ✓ | 6,97:1 ✓ |
| `campagne-ouverte-fond` | `#d5f3f5` (= `primaire-100`) | `#12414a` | Vœux ouverts · icône door-open. | 11,36:1 `campagne-ouverte-texte` sur `campagne-ouverte-fond` ✓ | 7,92:1 ✓ |
| `campagne-ouverte-texte` | `#00353f` (= `primaire-800`) | `#a6e4e9` (= `primaire-200`) | Texte et icône du badge Vœux ouverts. | 11,36:1 sur `campagne-ouverte-fond` ✓ | 7,92:1 ✓ |
| `campagne-close-fond` | `#ffecd1` (= `accent-100`) | `#3a2a12` | Vœux clos · icône lock. | 8,08:1 `campagne-close-texte` sur `campagne-close-fond` ✓ | 10,11:1 ✓ |
| `campagne-close-texte` | `#653e0f` (= `accent-800`) | `#ffd69f` (= `accent-200`) | Texte et icône du badge Vœux clos. | 8,08:1 sur `campagne-close-fond` ✓ | 10,11:1 ✓ |
| `campagne-publiee-fond` | `#00353f` (= `primaire-800`) | `#70d5dd` (= `primaire-300`) | Résultats publiés · icône megaphone (aplat foncé : l'étape qui compte). | 13,28:1 `campagne-publiee-texte` sur `campagne-publiee-fond` ✓ | 9,71:1 ✓ |
| `campagne-publiee-texte` | `#ffffff` | `#00222a` (= `primaire-900`) | Texte et icône du badge Résultats publiés. | 13,28:1 sur `campagne-publiee-fond` ✓ | 9,71:1 ✓ |

## Métier — résultat

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `resultat-premier-fond` | `#37735a` (= `succes-texte`) | `#acf2b2` (= `succes-texte`) | Affecté au 1er vœu · icône circle-check-big (aplat plein). | 5,58:1 `resultat-premier-texte` sur `resultat-premier-fond` ✓ | 11,45:1 ✓ |
| `resultat-premier-texte` | `#ffffff` | `#062d22` | Texte et icône de affecté au 1er vœu. | 5,58:1 sur `resultat-premier-fond` ✓ | 11,45:1 ✓ |
| `resultat-autre-fond` | `#ddf1ea` (= `succes-fond`) | `#0f3a2e` (= `succes-fond`) | Affecté à un autre vœu · icône circle-check (teinte claire). | 4,74:1 `resultat-autre-texte` sur `resultat-autre-fond` ✓ | 9,67:1 ✓ |
| `resultat-autre-texte` | `#37735a` (= `succes-texte`) | `#acf2b2` (= `succes-texte`) | Texte et icône de affecté à un autre vœu. | 4,74:1 sur `resultat-autre-fond` ✓ | 9,67:1 ✓ |
| `resultat-non-affecte-fond` | `#fce4e8` (= `erreur-fond`) | `#46131f` (= `erreur-fond`) | Non affecté · icône circle-x. | 7,26:1 `resultat-non-affecte-texte` sur `resultat-non-affecte-fond` ✓ | 5,11:1 ✓ |
| `resultat-non-affecte-texte` | `#8e1a4a` (= `erreur-texte`) | `#cc7da1` (= `erreur-texte`) | Texte et icône de non affecté. | 7,26:1 sur `resultat-non-affecte-fond` ✓ | 5,11:1 ✓ |

## Métier — sélectivité

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `selectivite-accessible` | `#d46f4d` (= `secondaire-500`) | `#ad5539` (= `secondaire-600`) | Accessible · icône signal-low : pastille, jauge, point sur la carte. Échelle ordonnée d'une seule teinte, du clair au foncé. | 3,40:1 sur `surface` ✓ | 3,11:1 ✓ |
| `selectivite-accessible-texte` | `#430c05` (= `secondaire-900`) | `#ffffff` | Texte posé sur selectivite-accessible. | 4,78:1 sur `selectivite-accessible` ✓ | 5,08:1 ✓ |
| `selectivite-selective` | `#883c27` (= `secondaire-700`) | `#df8d71` (= `secondaire-400`) | Sélective · icône signal-medium : pastille, jauge, point sur la carte. Échelle ordonnée d'une seule teinte, du clair au foncé. | 7,71:1 sur `surface` ✓ | 6,15:1 ✓ |
| `selectivite-selective-texte` | `#ffffff` | `#430c05` (= `secondaire-900`) | Texte posé sur selectivite-selective. | 7,71:1 sur `selectivite-selective` ✓ | 6,33:1 ✓ |
| `selectivite-tres-selective` | `#430c05` (= `secondaire-900`) | `#f2c7b7` (= `secondaire-200`) | Très sélective · icône signal-high : pastille, jauge, point sur la carte. Échelle ordonnée d'une seule teinte, du clair au foncé. | 16,24:1 sur `surface` ✓ | 10,24:1 ✓ |
| `selectivite-tres-selective-texte` | `#ffffff` | `#430c05` (= `secondaire-900`) | Texte posé sur selectivite-tres-selective. | 16,24:1 sur `selectivite-tres-selective` ✓ | 10,54:1 ✓ |

## Métier — continents

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `continent-europe` | `#175cb0` | `#599df6` | Europe : carte du monde, puce de filtre, série de graphique. Toujours avec le nom écrit. | 6,57:1 sur `surface` ✓ | 5,69:1 ✓ |
| `continent-afrique` | `#c47c26` | `#9d5e01` | Afrique : carte du monde, puce de filtre, série de graphique. Toujours avec le nom écrit. | 3,36:1 sur `surface` ✓ | 3,03:1 ✓ |
| `continent-oceanie` | `#079d80` | `#07816a` | Océanie : carte du monde, puce de filtre, série de graphique. Toujours avec le nom écrit. | 3,42:1 sur `surface` ✓ | 3,27:1 ✓ |
| `continent-asie` | `#8d3178` | `#d674bb` | Asie : carte du monde, puce de filtre, série de graphique. Toujours avec le nom écrit. | 7,39:1 sur `surface` ✓ | 5,32:1 ✓ |
| `continent-amerique-nord` | `#a07bc7` | `#8561ab` | Amérique du Nord : carte du monde, puce de filtre, série de graphique. Toujours avec le nom écrit. | 3,41:1 sur `surface` ✓ | 3,23:1 ✓ |
| `continent-amerique-sud` | `#5e6c02` | `#8f9f46` | Amérique du Sud : carte du monde, puce de filtre, série de graphique. Toujours avec le nom écrit. | 5,80:1 sur `surface` ✓ | 5,42:1 ✓ |

## Graphiques

| Token | Clair | Sombre | Usage | Contraste clair | Contraste sombre |
|---|---|---|---|---|---|
| `graphique-1` | `#175cb0` (= `continent-europe`) | `#599df6` (= `continent-europe`) | Série n°1 de la palette catégorielle (= Europe). Ordre fixe, jamais recyclé ; au-delà de 6 séries, regrouper en « Autres ». | 6,57:1 sur `surface` ✓ | 5,69:1 ✓ |
| `graphique-2` | `#c47c26` (= `continent-afrique`) | `#9d5e01` (= `continent-afrique`) | Série n°2 de la palette catégorielle (= Afrique). Ordre fixe, jamais recyclé ; au-delà de 6 séries, regrouper en « Autres ». | 3,36:1 sur `surface` ✓ | 3,03:1 ✓ |
| `graphique-3` | `#079d80` (= `continent-oceanie`) | `#07816a` (= `continent-oceanie`) | Série n°3 de la palette catégorielle (= Océanie). Ordre fixe, jamais recyclé ; au-delà de 6 séries, regrouper en « Autres ». | 3,42:1 sur `surface` ✓ | 3,27:1 ✓ |
| `graphique-4` | `#8d3178` (= `continent-asie`) | `#d674bb` (= `continent-asie`) | Série n°4 de la palette catégorielle (= Asie). Ordre fixe, jamais recyclé ; au-delà de 6 séries, regrouper en « Autres ». | 7,39:1 sur `surface` ✓ | 5,32:1 ✓ |
| `graphique-5` | `#a07bc7` (= `continent-amerique-nord`) | `#8561ab` (= `continent-amerique-nord`) | Série n°5 de la palette catégorielle (= Amérique du Nord). Ordre fixe, jamais recyclé ; au-delà de 6 séries, regrouper en « Autres ». | 3,41:1 sur `surface` ✓ | 3,23:1 ✓ |
| `graphique-6` | `#5e6c02` (= `continent-amerique-sud`) | `#8f9f46` (= `continent-amerique-sud`) | Série n°6 de la palette catégorielle (= Amérique du Sud). Ordre fixe, jamais recyclé ; au-delà de 6 séries, regrouper en « Autres ». | 5,80:1 sur `surface` ✓ | 5,42:1 ✓ |
| `sequentiel-1` | `#d5f3f5` (= `primaire-100`) | `#00353f` (= `primaire-800`) | Palette séquentielle, palier 1/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-2` | `#a6e4e9` (= `primaire-200`) | `#015661` (= `primaire-700`) | Palette séquentielle, palier 2/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-3` | `#70d5dd` (= `primaire-300`) | `#027984` (= `primaire-600`) | Palette séquentielle, palier 3/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-4` | `#08c5d1` (= `primaire-400`) | `#049eaa` (= `primaire-500`) | Palette séquentielle, palier 4/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-5` | `#049eaa` (= `primaire-500`) | `#08c5d1` (= `primaire-400`) | Palette séquentielle, palier 5/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-6` | `#027984` (= `primaire-600`) | `#70d5dd` (= `primaire-300`) | Palette séquentielle, palier 6/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-7` | `#015661` (= `primaire-700`) | `#a6e4e9` (= `primaire-200`) | Palette séquentielle, palier 7/7 (de faible à fort) : cartes de chaleur, taux, densités. | — (décoratif) | — (décoratif) |
| `sequentiel-1-texte` | `#430c05` (= `texte`) | `#f8f5ef` | Valeur écrite sur sequentiel-1 (cellule de carte de chaleur). | 13,89:1 sur `sequentiel-1` ✓ | 12,21:1 ✓ |
| `sequentiel-2-texte` | `#430c05` (= `texte`) | `#f8f5ef` | Valeur écrite sur sequentiel-2 (cellule de carte de chaleur). | 11,52:1 sur `sequentiel-2` ✓ | 7,70:1 ✓ |
| `sequentiel-3-texte` | `#430c05` (= `texte`) | `#f8f5ef` | Valeur écrite sur sequentiel-3 (cellule de carte de chaleur). | 9,47:1 sur `sequentiel-3` ✓ | 4,74:1 ✓ |
| `sequentiel-4-texte` | `#430c05` (= `texte`) | `#00222a` (= `primaire-900`) | Valeur écrite sur sequentiel-4 (cellule de carte de chaleur). | 7,67:1 sur `sequentiel-4` ✓ | 5,13:1 ✓ |
| `sequentiel-5-texte` | `#430c05` (= `texte`) | `#00222a` (= `primaire-900`) | Valeur écrite sur sequentiel-5 (cellule de carte de chaleur). | 5,01:1 sur `sequentiel-5` ✓ | 7,86:1 ✓ |
| `sequentiel-6-texte` | `#ffffff` | `#00222a` (= `primaire-900`) | Valeur écrite sur sequentiel-6 (cellule de carte de chaleur). | 5,16:1 sur `sequentiel-6` ✓ | 9,71:1 ✓ |
| `sequentiel-7-texte` | `#ffffff` | `#00222a` (= `primaire-900`) | Valeur écrite sur sequentiel-7 (cellule de carte de chaleur). | 8,38:1 sur `sequentiel-7` ✓ | 11,80:1 ✓ |

## Vérifications

- **Tous les couples de ce document passent AA dans les deux thèmes**, ainsi que les vérifications croisées : texte d'état sur `surface`, bordure d'état sur `surface`, `focus` sur tous les fonds, `bordure` sur `fond` et `surface`, continents sur `fond` et `surface`.
- **Continents et palette catégorielle** (validateur de palette de graphiques, simulation Machado 2009, ΔE en OKLab × 100, toutes les paires comparées car sur une carte n'importe quels deux continents peuvent se toucher) : clair, pire paire 9,9 en daltonisme (cible ≥ 8) et 16,1 en vision normale (plancher 15) ; sombre, 9,7 et 15,5. Lumière dans la bande, chroma ≥ 0,10, contraste ≥ 3:1 sur la surface dans les deux thèmes.
- **Sélectivité** (échelle ordonnée) : une seule teinte, clarté monotone, écarts ≥ 0,06, palier le plus clair à 3,40:1 (clair) et 3,11:1 (sombre) sur `surface`.
- **États** : les quatre couleurs de texte d'état ont été choisies pour rester séparées en deutéranopie et protanopie (pire paire ΔE 6,3 en clair, `erreur`/`info` ; 15,3 en sombre). En clair, la séparation reste dans la zone 6–8 : l'icône et le libellé sont donc **obligatoires**, comme pour toute information.
- **Séquentielle** : une teinte (primaire), clarté monotone ; le sens s'inverse en sombre (palier 1 le plus proche du fond). Chaque palier a son token de texte (`sequentiel-N-texte`) à ≥ 4,5:1.

# Maquettes UX (#39)

Maquettes des parcours étudiant et administrateur, sur le web et le mobile, construites avec la [charte Isthme](../charte/README.md) (#7). Elles se trouvent dans trois documents en ligne, publics (aucun compte nécessaire). Le dépôt n'en garde que cet index : les exports, lourds et régénérables, ne sont pas versionnés.

| Document | Contenu |
|---|---|
| [Maquettes et planches](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1) | Propositions comparées, choix retenus, démo assemblée du catalogue, planches finales A à F en thème clair et sombre |
| [Fiches des nouveaux composants](https://claude.ai/artifact/2wyeJHrw2XWhEXayTH5BRF) | 35 composants : rôle, données à fournir, structure, couleurs, accessibilité, à faire, à éviter ; nouveaux tokens |
| [Design system Isthme](https://claude.ai/artifact/BcjaZCxrMQzpDD477jJAhj) | Tokens, thème CSS, polices, composants de base (bouton, champ, carte de vœu, explication d'affectation, tableau de statistiques…) |

## Pages des maquettes

| Page | Contenu | Choix retenu |
|---|---|---|
| [A · Layout](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-layout) | En-tête étudiant et admin, mobile web, états de la campagne, place du bandeau « Projet pédagogique : partenariats fictifs », gabarits de page (marges, colonnes, points de rupture) | A1 · barre unique |
| [B · Navigation et recherche](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-navigation) | Barre de filtres (continent, pays, langue, anglais, coût de la vie), filtres sur mobile, bascule Liste / Carte, pagination, fil d'Ariane | B1 · barre de menus déroulants |
| [C.12 · Carte de destination](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-carte) | Carte d'université en grille, en liste compacte et sur mobile | C2 · Équilibre |
| [C.13 à C.15](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-c-suite) | Marqueur de la carte du monde, tuile de chiffre clé, bloc « Source » | M2 · épingle, K1, S2 |
| [D · Retours et dialogues](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-retours) | Modales de confirmation, toasts, bannières, squelettes de chargement, états vides et pages d'erreur | Modale A (retaper « PUBLIER »), toasts T2 sur ordinateur, T1 sur mobile |
| [E · Formulaires admin](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-formulaires) | Pondération des critères, règles de départage, contrôles de formulaire, version mobile | P1 · curseurs indépendants |
| [F · Android](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-android) | En-tête, onglets, feuille de filtres, bandeau hors connexion, snackbar, carte de destination native | N1 · Material 3 avec bouton Filtres ; hors connexion O1 |
| [Démo Catalogue](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-demo) | Catalogue assemblé sur ordinateur et sur mobile web | A1 + B1 + C2 |
| [Planches finales](https://claude.ai/artifact/RzzYcSdjeti8tYt6fq1nc1#page-planches) | Planches A à F, thème clair et thème sombre | Référence pour le développement |

## Couverture des parcours

Les écrans marqués « composants » n'ont pas de maquette de page complète : on les assemble à partir des composants et des gabarits ci-dessus.

| Parcours | Couverture | Où regarder |
|---|---|---|
| Catalogue (web et mobile) | Écran complet | Démo Catalogue, planches B et C |
| Carte du monde et vue liste équivalente | Composants | Marqueur (C.13), bascule Liste / Carte (B), mêmes filtres que la liste (B.8) |
| Fiche université | Composants | Gabarit « colonne de lecture » (A.7), tuiles de chiffres clés (C.14), bloc Source (C.15) |
| Saisie des 5 vœux | Composants | Carte de vœu et liste réordonnable (design system, E), modales et toasts (D) |
| Résultat avec explication | Composants | Explication d'affectation (design system), gabarit « colonne de lecture » (A.7) |
| Administration : règles, simulations, statistiques | Composants | Formulaires (E), tuiles de chiffres clés (C.14), gabarit « admin large » (A.7), états de la campagne (A) |
| Mode « et si » (deux configurations côte à côte) | À dessiner | #75 (milestone M3) |
| Application Android | Écrans de base et composants natifs | Page F, planche F |

## Accessibilité anticipée

Chaque fiche de composant a une section **Accessibilité**. Les points structurants pour les parcours :

- **Alternative à la carte** : la vue liste affiche les mêmes informations avec les mêmes filtres. La bascule Liste / Carte est faite de deux liens (`aria-current` sur la vue courante), garde les filtres, laisse le focus sur le contrôle et annonce la vue et le nombre de résultats (`role="status"`).
- **Ordre de focus** : ordre vertical fixé pour chaque écran web (bandeau pédagogique, en-tête collant, bandeau de campagne, contenu, pied de page), `scroll-padding-top` pour que le focus ne passe pas sous l'en-tête, anneau de focus visible ; Échap ferme les menus et rend le focus à leur déclencheur.
- **Erreurs de formulaire** : message d'erreur relié au champ par `aria-describedby` (E.23) ; les actions irréversibles passent par une modale `alertdialog` de confirmation (D.16).
- **Couleur jamais seule** : règle commune à toutes les fiches, une icône ou un libellé accompagne toujours la couleur.
- **Cibles tactiles** : 44 px sur le web, 48 dp sur Android. Bandeau hors connexion et thème sombre prévus sur mobile.

Les contrastes du thème sont vérifiés automatiquement par les tests de la charte (#7). Les audits complets sont prévus en M4 (#31 pour le web, #32 pour le mobile).

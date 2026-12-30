# Documentation

Toute la documentation est en français, versionnée ici en Markdown.

## Technique (pour les développeurs)

| Document | Contenu |
|---|---|
| [Architecture](technique/architecture.md) | Règles du projet (AD-1…), conventions, stack, structure, environnements |
| [Décisions (ADR)](adr/README.md) | Contexte, options et justification de chaque choix |
| [Modèle de données](technique/modele-donnees.md) | Diagramme entité-association, dictionnaire des champs (réel/fictif, source, écrivain), règles du seed (#8) |
| Moteur de règles, algorithmes | À venir (#21, #23) |
| API (OpenAPI) | À venir (#14) |
| Données et sources | [`data/README.md`](../data/README.md), à compléter (#9, #12, #13) |
| Générateur d'étudiants fictifs | [`packages/generator/README.md`](../packages/generator/README.md) : modèle, paramètres, scénarios (#10) |
| Application mobile | [`apps/mobile/README.md`](../apps/mobile/README.md) |
| [Déploiement continu du web](technique/deploiement.md) | Preview et production sur Vercel, secrets attendus, base preview réinitialisée, procédure de repli (#19) |
| Exploitation (CI, APK) | CI de PR : [`ci.yml`](../.github/workflows/ci.yml) (voir le [README](../README.md#intégration-continue)) ; APK à venir (#20) |

## Charte graphique

| Document | Contenu |
|---|---|
| [Mini charte Isthme](charte/README.md) | Nom, logo, couleurs, typographie, ton et accessibilité, en deux pages (#7) |
| [Règles détaillées](charte/regles.md), [couleurs](charte/couleurs.md), [composants](charte/composants.md) | Référence complète pour le web et le mobile ; tokens dans `packages/shared/src/design/` |
| [Maquettes UX](design/README.md) | Parcours étudiant et admin, web et Android : planches finales, démo du catalogue, fiches des composants, couverture des parcours (#39) |

## Guides

| Guide | Contenu |
|---|---|
| [Travailler avec BMad](guide/bmad.md) | Installation obligatoire et usage des skills IA |
| Documentation utilisateur | À venir (#34) |

## Perdu ?

Dans Claude Code, tape `/mobility-help` : la commande dit où en est le projet, où se trouve quoi et quoi faire ensuite.

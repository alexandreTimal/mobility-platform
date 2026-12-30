# Journal des modifications

Toutes les évolutions notables du projet sont consignées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/). Un tag est posé à chaque milestone : `v0.1.0` (M1 — Fondations), `v0.2.0` (M2 — Follow-up), `v0.3.0` (M3 — Fonctionnalités complètes), `v1.0.0` (M4 — Soutenance).

## [Non publié]

### Ajouté

- Moteur d'affectation (`packages/engine`) : algorithme de Gale-Shapley avec explication par vœu, vérification de stabilité et mesure du temps de calcul (`docs/technique/algorithmes.md`).
- Moteur de règles configurable (`packages/engine`) : pondérations, seuils éliminatoires, bonus, départages et ajout d'un critère sans modifier le code (`docs/technique/moteur.md`).
- Dépôt initialisé : README, modèles d'issue et de pull request.
- Synchronisation automatique du tableau GitHub Projects et vérification des conventions de PR (Action « Suivi du projet »).
- `CLAUDE.md` commun au groupe.
- Rituel de suivi des tâches (`scripts/task.sh`).
- `CONTRIBUTING.md`, `LICENSE` (MIT), `CODE_OF_CONDUCT.md` et ce journal.
- Les 100 universités partenaires et leurs données d'identité sourcées (`data/raw`), avec leur validation (`packages/db`) et la méthode de collecte (`docs/donnees`).
- Lint et format avec Biome (`pnpm lint`, `pnpm format`), hooks git Lefthook : Biome avant chaque commit, commitlint (Conventional Commits, scopes du projet) sur chaque message.
- Déploiement continu du web sur Vercel par GitHub Actions (`deploy-web.yml`) : preview sur chaque PR avec base preview réinitialisée (`pnpm db:reset`, protégé par `DB_RESET_ALLOWED=preview`), production à chaque merge sur `main` (`docs/technique/deploiement.md`).
- Modèle de données (`packages/db` : destinations, étudiants, vœux, critères, campagne, profils, RLS sur chaque table), migration initiale, seed des 100 destinations et des 1 000 étudiants fictifs avec leurs vœux, et dictionnaire des champs (`docs/technique/modele-donnees.md`).
- Application mobile Android initialisée avec Expo (`apps/mobile`) : charte Isthme en thèmes clair et sombre, accueil avec le logo, mention « Projet pédagogique : partenariats fictifs », icône d'application, tests Jest, export du bundle dans la CI et procédure de lancement sur émulateur.

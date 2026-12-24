# Journal des modifications

Toutes les évolutions notables du projet sont consignées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/). Un tag est posé à chaque milestone : `v0.1.0` (M1 — Fondations), `v0.2.0` (M2 — Follow-up), `v0.3.0` (M3 — Fonctionnalités complètes), `v1.0.0` (M4 — Soutenance).

## [Non publié]

### Ajouté

- Dépôt initialisé : README, modèles d'issue et de pull request.
- Synchronisation automatique du tableau GitHub Projects et vérification des conventions de PR (Action « Suivi du projet »).
- `CLAUDE.md` commun au groupe.
- Rituel de suivi des tâches (`scripts/task.sh`).
- `CONTRIBUTING.md`, `LICENSE` (MIT), `CODE_OF_CONDUCT.md` et ce journal.
- Les 100 universités partenaires et leurs données d'identité sourcées (`data/raw`), avec leur validation (`packages/db`) et la méthode de collecte (`docs/donnees`).
- Lint et format avec Biome (`pnpm lint`, `pnpm format`), hooks git Lefthook : Biome avant chaque commit, commitlint (Conventional Commits, scopes du projet) sur chaque message.
- Déploiement continu du web sur Vercel par GitHub Actions (`deploy-web.yml`) : preview sur chaque PR avec base preview réinitialisée (`pnpm db:reset`, protégé par `DB_RESET_ALLOWED=preview`), production à chaque merge sur `main` (`docs/technique/deploiement.md`).
- Modèle de données (`packages/db` : destinations, étudiants, vœux, critères, campagne, profils, RLS sur chaque table), migration initiale, seed des 100 destinations et des 1 000 étudiants fictifs avec leurs vœux, et dictionnaire des champs (`docs/technique/modele-donnees.md`).

### Corrigé

- Concurrence des vœux (AD-9, AD-16) : `PUT /api/v1/me/wishes` utilise un incrément conditionnel de `wishes_version` dans la transaction, évitant une écriture perdue sur deux PUT simultanés avec le même `If-Match` (409 `WISH_VERSION_CONFLICT`).
- URL OpenAPI : la route est servie sur `/api/v1/openapi.json` (dossier `openapi.json/`).
- Sortie du catalogue : `GET /api/v1/destinations` valide la réponse avec `destinationListResponseSchema.parse` (AD-2) et renvoie les détails d'erreur Zod sur 422.
- Résumé du catalogue enrichi (coordonnées, langues, niveau d'anglais, coût de la vie) pour la carte (#27) et la vue liste.
- Remplacement des types recopiés par le type inféré du schéma Drizzle (`$inferSelect`).

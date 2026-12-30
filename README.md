# Mobility Platform

[![CI](https://github.com/alexandreTimal/mobility-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/alexandreTimal/mobility-platform/actions/workflows/ci.yml)

> **Projet pédagogique : partenariats fictifs.**

Plateforme web et application mobile de répartition de 1 000 étudiants fictifs sur 100 universités partenaires réelles, avec un moteur de règles configurable.

🚧 Projet en cours de développement : le socle (monorepo, web, base locale) est en place, les fonctionnalités arrivent au fil des issues.

## Prérequis

| Outil | Version | Vérifier |
|---|---|---|
| [Node.js](https://nodejs.org/) | 24.3 ou plus récent (`.nvmrc` : `nvm install`) | `node -v` |
| [pnpm](https://pnpm.io/) | 12 (version exacte fixée par `packageManager`, sélectionnée automatiquement) | `pnpm -v` |
| [Docker](https://docs.docker.com/get-docker/) | démarré (Supabase local tourne dans Docker) | `docker info` |

Pour installer pnpm 12 : `npm install -g pnpm@12`, ou `corepack enable pnpm` avec Node ≥ 24.15 (les Corepack plus anciens ne savent pas lancer pnpm 12). Un pnpm 10 ou 11 global bascule bien sur la version du dépôt, mais Turborepo ne peut alors pas lancer les tâches : `pnpm bootstrap` le détecte et l'indique.

## Installation

```bash
git clone https://github.com/alexandreTimal/mobility-platform.git
cd mobility-platform
pnpm bootstrap
```

`pnpm bootstrap` (script [`scripts/bootstrap.sh`](scripts/bootstrap.sh)) :

1. vérifie Node, pnpm et Docker (et s'arrête avec un message clair sinon) ;
2. installe les dépendances et les hooks git (Lefthook : Biome avant chaque commit, commitlint sur chaque message) ;
3. installe BMad (étape ignorée en CI ou avec `SKIP_BMAD=1`, utile pour un relecteur sans Claude Code : `SKIP_BMAD=1 pnpm bootstrap`) ;
4. crée `.env` depuis [`.env.example`](.env.example) s'il n'existe pas (un `.env` existant est conservé) ;
5. démarre Supabase en local et reporte ses URL et clés dans `.env` ;
6. applique les migrations et charge les données de démo.

Il est relançable sans risque. Le premier lancement télécharge les images Docker de Supabase (quelques minutes).

## Lancement

```bash
pnpm dev
```

- Plateforme web : <http://localhost:3000>
- Santé de l'API : <http://localhost:3000/api/v1/health> (`{"status":"ok"}`)
- Supabase Studio (base locale) : <http://127.0.0.1:54423>

Supabase local continue de tourner en arrière-plan : `pnpm db:stop` pour l'arrêter, `pnpm db:start` pour le relancer.

## En ligne

Le web est déployé automatiquement par GitHub Actions ([`deploy-web.yml`](.github/workflows/deploy-web.yml)) : une preview sur chaque pull request (URL publiée en commentaire de la PR) et la production à chaque merge sur `main`. Détails : [`docs/technique/deploiement.md`](docs/technique/deploiement.md).

- Production : URL ajoutée après le premier déploiement de `main` (#19).

## Tests

```bash
pnpm test                                  # tous les tests du dépôt (Vitest, via Turborepo)
pnpm --filter @mobility/db test            # les tests d'un seul package
pnpm typecheck                             # vérification des types
pnpm build                                 # build de production du web
```

Les tests d'intégration de `@mobility/db` (seed et contraintes de la base) demandent Supabase local démarré et migré (`pnpm bootstrap`, ou `pnpm db:start && pnpm db:migrate`). Sinon ils sont ignorés, et la raison est indiquée dans leur titre (en CI, ils échouent).

## Lint et format

```bash
pnpm lint                                  # lint et vérification du format (Biome), sans rien modifier
pnpm format                                # corrige ce qui est corrigeable (format, imports, lint)
```

Biome ([`biome.json`](biome.json)) couvre le TypeScript, le JavaScript, le JSON et le CSS de tout le dépôt. Les hooks git ([`lefthook.yml`](lefthook.yml)), installés par `pnpm install`, lancent Biome sur les fichiers indexés avant chaque commit et vérifient le message de commit avec commitlint ([`commitlint.config.mjs`](commitlint.config.mjs)).

## Intégration continue

Chaque PR vers `main` (et chaque push sur `main`) lance le workflow [`ci.yml`](.github/workflows/ci.yml) : `pnpm lint`, `pnpm typecheck`, `pnpm test` (sur un Supabase local démarré et migré dans le job) et `pnpm build`, dans un seul check nommé `ci`. Une PR dont le check est rouge ne peut pas être mergée. Pour reproduire la CI en local : `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` (sans `.env` ; les tests d'intégration de `@mobility/db` demandent en plus `pnpm db:start && pnpm db:migrate` avec `DATABASE_URL` défini, comme dans la CI).

## Structure du dépôt

| Dossier | Contenu |
|---|---|
| `apps/web` | Next.js (App Router) : pages et API REST `/api/v1` |
| `apps/mobile` | Application Android (Expo), initialisée ; lancement sur émulateur dans son [README](apps/mobile/README.md) |
| `packages/shared` | Contrat partagé : constantes, schémas Zod, types |
| `packages/db` | Schéma Drizzle, migrations, seed, client Postgres |
| `packages/generator` | Générateur seedé et reproductible des étudiants fictifs ([README](packages/generator/README.md)) |
| `supabase/` | Configuration de la stack Supabase locale |
| `scripts/` | `bootstrap.sh`, `setup-bmad.sh`, `task.sh` |
| `docs/` | Documentation utilisateur et technique |

Commandes de base de données : `pnpm db:generate` (générer une migration depuis le schéma), `pnpm db:migrate` (l'appliquer), `pnpm db:seed` (données de démo). Étudiants fictifs : `pnpm data:students --out students.json` (options dans le [README du générateur](packages/generator/README.md)).

## Architecture

La stack et les règles du projet sont dans [`docs/technique/architecture.md`](docs/technique/architecture.md) : monorepo pnpm + Turborepo, web et API en Next.js, mobile Expo (Android), Supabase (Postgres + Auth), Drizzle. Les justifications sont dans les [ADR](docs/adr/README.md).

## Outils IA (BMad) — obligatoire pour l'équipe

BMad est installé automatiquement par `pnpm bootstrap` (voir [Installation](#installation)). Pour le réinstaller ou le mettre à jour seul :

```bash
./scripts/setup-bmad.sh
```

Puis, dans Claude Code :

- `/mobility-help` : où en est le projet, où trouver quoi, quoi faire ensuite ;
- `/bmad-help` : quel skill BMad utiliser maintenant ;
- `/bmad-build #N` : développer une issue.

Détails et règles d'usage : [`docs/guide/bmad.md`](docs/guide/bmad.md).

## Gestion de projet

Le suivi se fait dans le [GitHub Project](../../projects) lié au dépôt : chaque tâche est une issue, chaque développement passe par une pull request reliée à son issue.

### Prendre une tâche et donner des nouvelles

Avant de commencer une tâche, on la prend avec `scripts/task.sh start <N>` : l'issue est assignée, passe en 🚧 En cours et sa branche est créée. Personne ne travaille ainsi en double. Ensuite, tout est libre : `scripts/task.sh who` (qui fait quoi), `note` (point d'étape), `block` / `unblock`, `release` (lâcher la tâche). Détails dans le [`CLAUDE.md`](CLAUDE.md#rituel-de-suivi-qui-fait-quoi).

### Automatisation du tableau

| Événement | Statut de l'issue | Géré par |
|---|---|---|
| Issue créée | 📋 Backlog | Workflows intégrés du Project |
| Premier push sur une branche `<type>/<N>-<slug>` | 🚧 En cours (+ le pousseur devient responsable si personne ne l'est) | Action [`Suivi du projet`](.github/workflows/project-sync.yml) |
| PR liée ouverte (`Closes #N`) | 👀 En revue | Workflows intégrés |
| PR mergée / issue fermée | ✅ Terminé | Workflows intégrés |
| PR fermée sans merge | 🎯 À faire | Action `Suivi du projet` |
| Issue réouverte | 🎯 À faire | Workflows intégrés |

L'Action vérifie aussi que chaque PR a un titre [Conventional Commits](https://www.conventionalcommits.org/fr/) et contient `Closes #N` (ou `Refs #N` si elle ne termine pas l'issue).

Elle a besoin du secret de dépôt `PROJECT_TOKEN` : un *personal access token (classic)* avec les scopes `repo` et `project` (le `GITHUB_TOKEN` par défaut ne peut pas modifier un Project utilisateur). Sans ce secret, la synchronisation est ignorée avec un avertissement.

## Déclaration d'usage de l'IA

Conformément à la charte IONIS, nous déclarons ici chaque usage significatif de l'IA. Tout contenu produit avec une IA est relu, testé et passe en pull request comme le reste du dépôt ; toute donnée réelle est rattachée à une source vérifiable.

| Domaine | Outil | Usage | Vérification |
|---|---|---|---|
| Données : sélection des 100 universités et identité (issue #9) | Claude Code (agents) | Recherche des universités selon nos critères, collecte des noms, coordonnées, sites et classements, rédaction des résumés des domaines d'ingénierie | Contrôles automatiques (quotas, doublons, coordonnées comparées à Wikidata), classement repris de la table officielle THE 2027, chaque résumé relu contre la page citée, relecture humaine en PR. Méthode : [`docs/donnees/collecte-destinations.md`](docs/donnees/collecte-destinations.md) |
| CI : workflow GitHub Actions `ci.yml` (issue #6) | Claude Code | Rédaction du workflow et des mises à jour de doc associées | Étapes rejouées en local sans `.env`, workflow validé par actionlint, SHA des actions vérifiés via l'API GitHub, run de la PR vert, relecture humaine en PR |
| Application mobile : initialisation Expo, thème et tests (issue #18) | Claude Code | Initialisation du projet Expo dans le monorepo, intégration des tokens de la charte, composants de base, icône d'application, tests Jest, ADR-0013 et procédure émulateur | Tests Jest + React Native Testing Library (dont un contrôle de mutation), types, lint et export du bundle Android passés, application lancée sur émulateur, relecture humaine en PR |
| Charte graphique Isthme (issue #7) | Claude Design, Claude Code | Proposition du nom, du logo, des tokens (couleurs, typographie, espacements), des règles de rédaction et des spécifications de composants, à partir d'un cahier des charges rédigé par l'équipe ; intégration des tokens au dépôt | Contrastes WCAG AA recalculés par un test automatique sur toutes les paires texte/fond des deux thèmes, concordance des tokens web et mobile testée, absence de mention d'une école existante vérifiée dans l'export et nom recherché sur le web (aucune école « Isthme » trouvée), relecture humaine en PR |
| Modèle de données, migration, seed et dictionnaire des champs (issue #8) | Claude Code (BMad) | Spec, schéma Drizzle, seed, tests unitaires et d'intégration, `docs/technique/modele-donnees.md` ; revue par trois relecteurs IA indépendants | Spec validée par l'humain, contraintes vérifiées par des tests de refus sur la base, seed relancé sur base locale (comptes stables), décisions arbitrées par l'humain (vœux vidés), relecture humaine en PR |
| Authentification et rôles (issue #11) | GitHub Copilot (Claude) | Helper d'autorisation, clients Supabase serveur, comptes de démo du seed, route `GET /api/v1/me`, CSP, tests | Décision d'autorisation couverte par tests unitaires (401/403/CSRF), comptes vérifiés par tests d'intégration sur base locale, parcours complet rejoué à la main (curl : 401 sans session, 200 admin et étudiant), relecture humaine en PR |
| Moteur d'affectation : Gale-Shapley (issue #17) | Claude Code | Contrat d'entrée et de résultat, algorithme, vérification de stabilité, tests, mesure de performance, `docs/technique/algorithmes.md` | Absence de paire bloquante testée sur 1 000 étudiants synthétiques, résultat indépendant de l'ordre de l'entrée, relecture humaine en PR |
| Moteur de règles configurable (issue #21) | Claude Code | Schémas de configuration, éligibilité, score, départages, construction de l'entrée d'affectation, tests, `docs/technique/moteur.md` | Tests unitaires, exemple de configuration vérifié par un test, relecture humaine en PR |

## Contribuer

Voir [`CONTRIBUTING.md`](CONTRIBUTING.md) et le [code de conduite](CODE_OF_CONDUCT.md). Les évolutions sont consignées dans le [`CHANGELOG.md`](CHANGELOG.md).

## Licence

[MIT](LICENSE).

## À compléter

- Présentation et captures
- URL en ligne (#19)

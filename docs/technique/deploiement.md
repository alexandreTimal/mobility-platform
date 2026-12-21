# Déploiement continu du web

Le web (et l'API, qui vit dans la même application Next.js) est déployé sur Vercel **uniquement par GitHub Actions**, avec la CLI Vercel (AD-12, [ADR-0008](../adr/0008-hebergement-comptes-partages.md), [ADR-0011](../adr/0011-tests-ci-cd.md)). Le projet Vercel n'est pas relié au dépôt Git et ne stocke aucune variable d'environnement : tout vient des secrets GitHub.

Workflow : [`.github/workflows/deploy-web.yml`](../../.github/workflows/deploy-web.yml).

## Déclencheurs

| Événement | Job | Environnement GitHub | Base Supabase | Étapes |
|---|---|---|---|---|
| PR vers `main` (ouverte, rouverte, nouveau push) | `Preview` | `preview` | projet `preview` | réinitialisation, migrations, seed, `vercel pull`, `vercel build`, `vercel deploy --prebuilt`, commentaire sur la PR |
| Merge sur `main` (ou lancement manuel sur `main`) | `Production` | `production` | projet `prod` | migrations, seed (idempotent), `vercel pull`, `vercel build --prod`, `vercel deploy --prebuilt --prod` |

- Les PR venant d'un fork ou de Dependabot n'ont pas accès aux secrets : le job preview est ignoré.
- **Preview** : une seule base preview est partagée par toutes les PR, donc un seul déploiement de preview à la fois (`concurrency: deploy-web-preview`). Celui en cours n'est jamais annulé : une réinitialisation interrompue laisserait la base à moitié vide.
- **Production** : les déploiements s'enchaînent dans l'ordre des merges, sans annulation (`concurrency: deploy-web-production`).
- L'URL de preview est publiée dans **un seul commentaire** de la PR, mis à jour à chaque push. Elle apparaît aussi dans l'onglet *Environments* du dépôt.

## Secrets attendus (noms seulement)

| Portée | Secrets |
|---|---|
| Dépôt | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` |
| Environnements `preview` et `production` (valeurs propres à chacun) | `DATABASE_URL` (pooler en mode transaction, port 6543), `DATABASE_URL_MIGRATIONS` (pooler en mode session, port 5432), `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` |

Le jeton Vercel n'est donné qu'aux étapes qui appellent la CLI, et chaque secret de base uniquement à l'étape qui s'en sert.

Les URL Postgres doivent avoir leur mot de passe **encodé pour une URL** (`#` → `%23`, `/` → `%2F`, `?` → `%3F`, `%` → `%25`, `@` → `%40`…) : sinon le client `postgres` échoue avec « Invalid URL ». `packages/db/src/env.ts` le détecte et l'indique sans afficher la valeur. Le plus simple est de générer dans Supabase un mot de passe de base sans caractère spécial.

## Variables de l'application

| Variable | Origine | Quand |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | au build (inlinées par Next.js dans le code client) et à l'exécution |
| `DATABASE_URL`, `SUPABASE_SECRET_KEY` | secrets du même nom | au build et à l'exécution (serveur uniquement) |

Les variables d'exécution sont passées au déploiement par `vercel deploy --env NOM=valeur` (option documentée de la CLI pour les variables *run-time*), dans [`.github/scripts/vercel-deploy.sh`](../../.github/scripts/vercel-deploy.sh). Elles sont attachées à ce déploiement seulement ; aucune n'est enregistrée dans le projet Vercel. Les valeurs ne sont jamais affichées (secrets masqués dans les journaux, pas d'`echo`). Ajouter une variable serveur : l'ajouter aux secrets des deux environnements GitHub, à l'étape `Déployer` des deux jobs et à `RUNTIME_VARS` dans ce script.

## Monorepo

Le projet Vercel a pour *Root Directory* `apps/web`. Les commandes `vercel pull`, `vercel build` et `vercel deploy --prebuilt` sont lancées depuis la **racine du dépôt** : `vercel pull` y crée `.vercel/` avec les réglages du projet, `vercel build` construit `apps/web` d'après ce réglage et écrit le résultat dans `.vercel/output` (à la racine), que `vercel deploy --prebuilt` envoie. Les packages du monorepo sont transpilés par Next.js (`transpilePackages`), le build n'a donc besoin que de `pnpm install`.

## Base preview réinitialisée

À chaque déploiement de preview, la base preview repart de zéro (AD-12) :

1. `pnpm db:reset` ([`packages/db/src/reset.ts`](../../packages/db/src/reset.ts)) supprime le journal des migrations (schéma `drizzle`) et tous les objets du schéma `public` (tables, vues, séquences, fonctions, types), sauf ceux des extensions. Le schéma `public` et ses droits posés par Supabase sont conservés.
2. `pnpm db:migrate` rejoue toutes les migrations de la PR.
3. `pnpm db:seed` charge les données de démo.

Sans cette étape, une migration d'une PR déjà déployée resterait appliquée dans la base preview et ferait échouer la PR suivante.

**Garde-fou** : `pnpm db:reset` refuse de tourner si `DB_RESET_ALLOWED` ne vaut pas exactement `preview` ([`reset-guard.ts`](../../packages/db/src/reset-guard.ts), testé). Seul le job preview pose cette variable ; le job de production ne la pose jamais et n'appelle pas `db:reset`. En local, utiliser `supabase db reset`.

En production, rien n'est effacé : les migrations s'appliquent à la suite des précédentes et le seed est idempotent (relançable sans casse).

## Éviter la mise en pause des bases Supabase

Sur l'offre gratuite, Supabase met en pause un projet resté **7 jours sans activité**. Les déploiements échouent alors dès la première connexion, avec `(ENOTFOUND) tenant/user postgres.<ref> not found` (incident du 08/12/2026 sur la base preview, après une semaine sans PR).

Le workflow [`.github/workflows/keepalive-db.yml`](../../.github/workflows/keepalive-db.yml) (« Maintien des bases Supabase ») lance `pnpm db:ping` ([`packages/db/src/ping.ts`](../../packages/db/src/ping.ts)) sur les deux projets, **le lundi et le jeudi** (au plus 4 jours d'écart), avec le secret `DATABASE_URL` des environnements `preview` et `production`. Le ping est une vraie lecture SQL (nombre de destinations), car la Data API est désactivée (voir *Réglages externes*). Il ne modifie rien.

- Lancement manuel : onglet *Actions*, « Maintien des bases Supabase », *Run workflow* ; ou `gh workflow run keepalive-db.yml`.
- Un ping rouge signale une base injoignable : vérifier dans le tableau de bord Supabase si le projet est en pause et cliquer sur *Restore project*.
- GitHub désactive les workflows planifiés d'un dépôt resté 60 jours sans commit : le réactiver depuis l'onglet *Actions* si besoin.

## Suivre un déploiement

- Onglet *Actions* du dépôt, workflow « Déploiement web » ; ou `gh run list --workflow deploy-web.yml` puis `gh run watch <id>`.
- L'étape `Déployer` affiche l'URL du déploiement.

## Procédure de repli (ADR-0008)

Si Vercel refuse un déploiement depuis la CI (par exemple le commit d'un autre auteur bloqué par l'offre Hobby), déployer à la main le même build depuis un dossier **sans `.git`**, avec le jeton du compte dédié (gestionnaire de mots de passe partagé) :

```bash
# Copie du dépôt sans l'historique git, à la révision voulue
git archive --format=tar main | (mkdir -p /tmp/mobility-deploy && tar -x -C /tmp/mobility-deploy)
cd /tmp/mobility-deploy
pnpm install --frozen-lockfile

export VERCEL_TOKEN=…        # saisi à la main, jamais committé
export VERCEL_ORG_ID=… VERCEL_PROJECT_ID=…
npx vercel@67.0.0 pull --yes --environment=production
NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=… npx vercel@67.0.0 build --prod
npx vercel@67.0.0 deploy --prebuilt --prod \
  --env DATABASE_URL=… --env SUPABASE_SECRET_KEY=… \
  --env NEXT_PUBLIC_SUPABASE_URL=… --env NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=…
```

Appliquer d'abord les migrations (`pnpm db:migrate` avec `DATABASE_URL_MIGRATIONS` de production) si la révision en ajoute. Relancer ensuite le workflow normalement dès que possible.

## Réglages externes

- **Projet Vercel** : non relié à Git (sinon Vercel déploierait aussi chaque push en double), *Root Directory* `apps/web`, preset Next.js.
- **Protection des previews** : sur l'offre Hobby, la *Vercel Authentication* protège par défaut les déploiements de preview ; un relecteur sans accès au compte dédié doit alors se connecter. Le réglage se fait dans *Project Settings > Deployment Protection*.
- **Supabase** : Data API désactivée sur les deux projets (les clients ne parlent jamais à la base, AD-4).

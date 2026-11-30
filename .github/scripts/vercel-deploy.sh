#!/usr/bin/env bash
# Envoie le build `.vercel/output` (produit par `vercel build`) et écrit l'URL du
# déploiement dans la sortie `url` de l'étape (workflow deploy-web.yml).
#
# Le projet Vercel ne stocke aucune variable : celles dont les fonctions ont besoin
# à l'exécution sont passées au déploiement avec `--env` (variables d'exécution,
# doc de `vercel deploy`). Les valeurs ne sont jamais affichées : elles viennent des
# secrets GitHub, masqués dans les journaux.
#
# Arguments : transmis tels quels à `vercel deploy` (ex. --prod).
# Variables : VERCEL_CLI, VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID, GITHUB_OUTPUT
#             + les variables d'exécution listées ci-dessous.
set -euo pipefail

RUNTIME_VARS=(DATABASE_URL SUPABASE_SECRET_KEY NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)

env_args=()
for name in "${RUNTIME_VARS[@]}"; do
  if [[ -z "${!name:-}" ]]; then
    echo "::error::Variable d'exécution ${name} absente : vérifier les secrets de l'environnement GitHub."
    exit 1
  fi
  env_args+=(--env "${name}=${!name}")
done

out=$(mktemp)
trap 'rm -f "$out"' EXIT

# stdout : URL du déploiement (texte, ou JSON en mode non interactif) ; stderr : progression.
npx --yes "$VERCEL_CLI" deploy --prebuilt --archive=tgz "${env_args[@]}" "$@" >"$out"

url=$(jq -r '.deployment.url // .url // empty' "$out" 2>/dev/null || true)
if [[ -z "$url" ]]; then
  url=$(grep -Eo 'https://[^[:space:]"]+' "$out" | tail -n 1 || true)
fi
if [[ -z "$url" ]]; then
  echo "::error::URL du déploiement introuvable dans la sortie de vercel deploy."
  exit 1
fi
[[ "$url" == https://* ]] || url="https://${url}"

echo "Déployé : ${url}"
echo "url=${url}" >>"$GITHUB_OUTPUT"

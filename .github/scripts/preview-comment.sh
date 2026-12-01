#!/usr/bin/env bash
# Publie l'URL de preview sur la PR : un seul commentaire, mis à jour à chaque push
# (repéré par un marqueur HTML invisible).
# Variables : GH_TOKEN, REPO, PR_NUMBER, SHA, URL
set -euo pipefail

marker='<!-- deploy-web-preview -->'
# shellcheck disable=SC2016 # les accents graves sont du Markdown, pas une substitution
body=$(printf '%s\n### Preview du web\n\n%s\n\nCommit : `%s` · base preview réinitialisée (migrations + données de démo).\n\n_Mis à jour automatiquement à chaque push par le workflow « Déploiement web »._\n' \
  "$marker" "$URL" "${SHA:0:7}")

ids=$(gh api --paginate "repos/${REPO}/issues/${PR_NUMBER}/comments" \
  --jq ".[] | select(.user.login == \"github-actions[bot]\" and (.body | startswith(\"${marker}\"))) | .id")
comment_id=${ids%%$'\n'*}

if [[ -n "$comment_id" ]]; then
  gh api --method PATCH "repos/${REPO}/issues/comments/${comment_id}" -f body="$body" >/dev/null
  echo "Commentaire de preview mis à jour."
else
  gh api --method POST "repos/${REPO}/issues/${PR_NUMBER}/comments" -f body="$body" >/dev/null
  echo "Commentaire de preview publié."
fi

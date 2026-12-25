#!/usr/bin/env bash
# Dépose un dossier dans une branche du dépôt : deposer.sh <dossier> <branche>
set -euo pipefail
cd "$1"
git init -q && git config user.name "essai" && git config user.email "essai@users.noreply.github.com"
git add -A && git commit -qm "Essai de ${GITHUB_SHA} [skip ci]"
git push -q -f "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "HEAD:refs/heads/$2"

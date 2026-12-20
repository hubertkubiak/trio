#!/usr/bin/env bash
# Publishes built apps to the gh-pages branch, each into its own folder:
#   shell -> /            drums -> /drums/      bass -> /bass/      keys -> /keys/
# Only the folders of the given apps change, so every instrument deploys independently.
# Files are copied without deleting old ones: a browser that still holds a cached
# remoteEntry.json (GitHub Pages caches for 10 minutes) can load the chunks it points to.
#
# Usage: tools/deploy-gh-pages.sh shell drums ...   (run after `nx build <app> -c github-pages`)
set -euo pipefail

if [ "$#" -eq 0 ]; then
  echo "Nothing to deploy."
  exit 0
fi

root="$(git rev-parse --show-toplevel)"
site="$(mktemp -d)"
trap 'git -C "$root" worktree remove --force "$site" >/dev/null 2>&1 || true' EXIT

if git -C "$root" fetch --quiet origin gh-pages 2>/dev/null; then
  git -C "$root" worktree add --quiet --force -B gh-pages "$site" FETCH_HEAD
else
  git -C "$root" worktree add --quiet --detach "$site"
  git -C "$site" checkout --quiet --orphan gh-pages
  git -C "$site" rm -rf --quiet .
fi

for app in "$@"; do
  case "$app" in
    shell) target="$site" ;;
    drums | bass | keys) target="$site/$app" ;;
    *) echo "Unknown app: $app" >&2; exit 1 ;;
  esac
  source="$root/dist/apps/$app/browser"
  if [ ! -f "$source/remoteEntry.json" ]; then
    echo "Missing build for $app in $source" >&2
    exit 1
  fi
  mkdir -p "$target"
  cp -R "$source/." "$target/"
  echo "Staged $app"
done

# Jekyll would drop the federation bundles whose names start with an underscore.
touch "$site/.nojekyll"

git -C "$site" add --all
if git -C "$site" diff --cached --quiet; then
  echo "No changes to publish."
  exit 0
fi
git -C "$site" commit --quiet -m "Deploy $* from ${GITHUB_SHA:-$(git -C "$root" rev-parse --short HEAD)}"
git -C "$site" push --quiet origin gh-pages
echo "Published: $*"

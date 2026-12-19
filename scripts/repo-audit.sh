#!/bin/bash
# Read-only. Compare with cached tracking refs, never print filenames or remotes.
set -euo pipefail
export GIT_OPTIONAL_LOCKS=0
if [ "$#" -eq 0 ]; then set -- .; fi
for dir in "$@"; do
  (
    cd -- "$dir" || exit 1
    root=$(git rev-parse --show-toplevel) || exit 1
    cd -- "$root"
    printf '\n%s @ %s\n' "$root" "$(git rev-parse --short HEAD || echo unborn)"
    git status --porcelain=v1 --branch --untracked-files=all | awk '
      NR==1 {print; next}
      /^\?\?/ {u++; next}
      {m++}
      END {printf "Tracked changes: %d   Untracked: %d\n",m,u}'
    echo "Local branches and cached upstream status:"
    git for-each-ref --format='%(refname:short) %(upstream:short) %(upstream:track)' refs/heads
    echo "Stashes: $(git stash list --format=%H | wc -l | tr -d ' ')"
    echo "Possible rebuildable space (inspect first):"
    for item in node_modules .next .turbo; do
      if [ -d "$item" ] && [ ! -L "$item" ]; then du -sh "$item"; fi
    done
  )
done

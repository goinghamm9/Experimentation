#!/usr/bin/env bash
# Pushes the full state of every working copy under /home/user/synforma-wt (committed or not, tracked or not, ignored
# files excepted) to a snapshot branch of the product repository: claude/snapshots/<working copy>.
#
# It reads the working tree through a temporary index and writes a commit object by hand, so it never touches the
# index, HEAD or branch that an agent is working with. Each snapshot has the previous one as its first parent, so the
# push is always a fast-forward, and the working copy's HEAD as its second parent.
#
# Snapshot branches are a safety net against losing the machine. They are never merged and are deleted when the work
# they protect has landed.
set -u
ROOT=/home/user/synforma-wt
for dir in "$ROOT"/*/; do
  name=$(basename "$dir")
  [ -e "$dir/.git" ] || continue
  cd "$dir" || continue
  head=$(git rev-parse -q --verify HEAD) || continue
  idx=$(mktemp)
  cp "$(git rev-parse --git-path index)" "$idx" 2>/dev/null
  GIT_INDEX_FILE="$idx" git add -A . >/dev/null 2>&1
  tree=$(GIT_INDEX_FILE="$idx" git write-tree 2>/dev/null)
  rm -f "$idx"
  [ -n "$tree" ] || continue
  prev=$(git rev-parse -q --verify "refs/snapshots/$name" 2>/dev/null || true)
  # Nothing changed since the last snapshot.
  if [ -n "$prev" ] && [ "$(git rev-parse "$prev^{tree}")" = "$tree" ]; then continue; fi
  # Nothing to protect: the tree is HEAD's own and HEAD is already on its remote branch.
  branch=$(git rev-parse --abbrev-ref HEAD)
  if [ -z "$prev" ] && [ "$(git rev-parse "$head^{tree}")" = "$tree" ] && [ "$(git rev-parse -q --verify "refs/remotes/origin/$branch" 2>/dev/null)" = "$head" ]; then continue; fi
  if [ -n "$prev" ]; then parents=(-p "$prev" -p "$head"); else parents=(-p "$head"); fi
  commit=$(git commit-tree "$tree" "${parents[@]}" -m "Snapshot of working copy $name at $(date -u +%Y-%m-%dT%H:%MZ), branch $branch (a safety copy, not for merging)") || continue
  git update-ref "refs/snapshots/$name" "$commit"
  if git push -q origin "$commit:refs/heads/claude/snapshots/$name" 2>/dev/null; then
    echo "$(date -u +%H:%M:%S) $name ${commit:0:7} pushed"
  else
    echo "$(date -u +%H:%M:%S) $name ${commit:0:7} PUSH FAILED"
  fi
done

set -euo pipefail

# 用法：bash local-state.sh
# 只读检查：这个容器里的 repository 和所有 worktree 里，有没有只存在于本机、remote 上没有的 commit、改动、stash 或 tag
repository=/home/user/IndiaGames
cd "$repository"

echo "== fetch"
git fetch origin --prune --tags 2>&1 | tail -3

echo "== primary checkout"
git status --short --branch | head -20

echo "== local branches: name | upstream | ahead/behind | head on some remote branch"
git for-each-ref --format='%(refname:short)|%(upstream:short)|%(upstream:track)|%(objectname)' refs/heads | while IFS='|' read -r name upstream track commit; do
  on_remote=$(git branch -r --contains "$commit" | wc -l)
  echo "$name | ${upstream:-no upstream} | ${track:-in step} | remote branches holding its head: $on_remote"
done

echo "== worktrees: path | head | remote branches holding the head | changed or untracked files"
git worktree list --porcelain | awk '/^worktree /{print $2}' | while read -r path; do
  commit=$(git -C "$path" rev-parse HEAD)
  on_remote=$(git branch -r --contains "$commit" | wc -l)
  changed=$(git -C "$path" status --porcelain --untracked-files=all | wc -l)
  echo "${path#$repository/} | ${commit:0:7} | $on_remote | $changed"
done

echo "== stashes"
git stash list | wc -l

echo "== local tags missing on the remote"
comm -23 <(git tag | sort) <(git ls-remote --tags origin | awk '{print $2}' | sed 's#refs/tags/##; s#\^{}##' | sort -u) | wc -l

echo "== commits reachable from local branches or worktree heads that no remote branch holds"
git log --oneline --branches --not --remotes | wc -l

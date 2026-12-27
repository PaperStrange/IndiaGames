set -uo pipefail

# 列出这个容器里每个 worktree 的状态、远端没有的 commit 与 stash。只读，不改动任何东西
cd /home/user/IndiaGames
git fetch --all --quiet 2>&1 | tail -3

echo "== worktrees"
git worktree list --porcelain | grep '^worktree ' | cut -d' ' -f2- | while read -r folder; do
  if [[ ! -d "$folder" ]]; then
    echo "MISSING $folder"
    continue
  fi
  head=$(git -C "$folder" rev-parse HEAD)
  branch=$(git -C "$folder" symbolic-ref --short -q HEAD || echo "detached")
  tracked=$(git -C "$folder" status --porcelain --untracked-files=no | wc -l)
  untracked=$(git -C "$folder" ls-files --others --exclude-standard | wc -l)
  holders=$(git branch -r --contains "$head" | wc -l)
  echo "$folder | $branch | ${head:0:7} | changed $tracked | untracked $untracked | remote branches with the head $holders"
done

echo "== commits on local branches that no remote branch holds"
git log --oneline --branches --not --remotes

echo "== local branches against their remote"
git for-each-ref --format='%(refname:short) %(objectname:short) %(upstream:short) %(upstream:track)' refs/heads

echo "== stashes"
git stash list

echo "== other repositories under .scratch"
find .scratch -maxdepth 8 -name .git -not -path '*/node_modules/*' 2>/dev/null | while read -r entry; do
  if [[ -d "$entry" ]]; then echo "$entry"; fi
done
find .scratch -maxdepth 8 -type d -name '*.git' -not -path '*/node_modules/*' 2>/dev/null | grep -v '/\.git$'

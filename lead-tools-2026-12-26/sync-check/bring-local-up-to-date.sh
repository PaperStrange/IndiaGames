set -euo pipefail

# 用法：bash bring-local-up-to-date.sh
# 把这个容器里落后于 remote 的本地分支 fast-forward 到 remote 的位置，并让主目录显示 main。
# 每一步都只做 fast-forward：本地有 remote 没有的 commit 或未提交的改动时，git 会拒绝并让脚本停下
repository=/home/user/IndiaGames
cd "$repository"

echo "== primary checkout before: $(git rev-parse --abbrev-ref HEAD) at $(git rev-parse --short HEAD), changed files: $(git status --porcelain | wc -l)"

# 没有被任何 worktree 检出的分支：直接用 fetch 把本地 ref fast-forward
git fetch origin main:main
git fetch origin ccr-b5f9f96b-8jmijd:ccr-b5f9f96b-8jmijd

# 主目录改为显示 main，然后 with-interest 不再被检出，可以同样 fast-forward
git checkout main
git fetch origin with-interest:with-interest

# 被 worktree 检出的两个分支：在各自的 worktree 里 fast-forward
git -C "$repository/.scratch/first-minute-small-hours" merge --ff-only origin/fix/polish-sprint-small-hours-2026-12-20
git -C "$repository/.scratch/owner-answers" merge --ff-only origin/research/owner-answers-2026-12-22

echo "== primary checkout after: $(git rev-parse --abbrev-ref HEAD) at $(git rev-parse --short HEAD), origin/main at $(git rev-parse --short origin/main), changed files: $(git status --porcelain | wc -l)"

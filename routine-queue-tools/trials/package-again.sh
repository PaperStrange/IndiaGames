set -euo pipefail

# 从仓库的最上层目录运行 docs/ggj-2027/sheets/submission.md 的 "The same package again"，对象是 Bless You! 0.1.0
source_commit=e4a2031a89cea92dd30e1a99fc3e479875fce2ae

date -u +%H:%M:%S
mkdir -p .scratch/browser-files && export TMPDIR="$PWD/.scratch/browser-files"
git worktree add --detach .scratch/again-$source_commit $source_commit &&
  cd .scratch/again-$source_commit &&
  scripts/package-submission.sh ./bless-you bless-you .scratch/submission-kit
date -u +%H:%M:%S
pwd
find .scratch/submission-kit -maxdepth 4 -type f

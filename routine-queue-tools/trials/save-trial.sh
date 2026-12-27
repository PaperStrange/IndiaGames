set -euo pipefail

# 在一个临时仓库里按照 /jam-kickoff 的原文运行 "Saved after each row" 的命令
# 参数：带有 .gitignore 的 checkout、放临时仓库的新目录
source_checkout=$1
trial=$2

mkdir "$trial"
cd "$trial"
git init -q --bare remote.git
git init -q -b main work
cd work
cp "$source_checkout/.gitignore" .gitignore
git add .gitignore
git commit -q -m "Start the trial repository"
git remote add origin "$trial/remote.git"
git push -q -u origin main

# row a 之后的文件，名字来自 /jam-kickoff 的表
mkdir -p .scratch/kickoff-transmission/models/check-1
echo "seeds" > .scratch/kickoff-transmission/seeds.md
echo "pitches" > .scratch/kickoff-transmission/pitches.md

git fetch origin main
git worktree add --no-track -b checkpoint/kickoff-transmission-2026-12-26 .scratch/kickoff-save origin/main
cp -r .scratch/kickoff-transmission .scratch/kickoff-save/
git -C .scratch/kickoff-save add -A
git -C .scratch/kickoff-save commit -m "Save the pitch step on transmission"
git -C .scratch/kickoff-save push -u origin HEAD

# row b 之后再运行后四条命令
echo "check" > .scratch/kickoff-transmission/check-1.md
echo "run" > .scratch/kickoff-transmission/models/check-1/run-1.txt
echo "run" > .scratch/kickoff-transmission/models/check-1/run-2.log
echo "pitches, repaired" > .scratch/kickoff-transmission/pitches.md
cp -r .scratch/kickoff-transmission .scratch/kickoff-save/
git -C .scratch/kickoff-save add -A
git -C .scratch/kickoff-save commit -m "Save the pitch step on transmission"
git -C .scratch/kickoff-save push -u origin HEAD

echo "== the remote branch"
git --git-dir ../remote.git ls-tree -r --name-only checkpoint/kickoff-transmission-2026-12-26
git --git-dir ../remote.git show checkpoint/kickoff-transmission-2026-12-26:kickoff-transmission/pitches.md
echo "== the lead's own checkout"
git status --short --branch
git worktree remove .scratch/kickoff-save
git worktree list

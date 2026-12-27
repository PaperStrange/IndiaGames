set -euo pipefail

# 按照 /jam-kickoff "Saved after each row" 的原文运行命令：第一次保存、第二次保存、换一台机器之后取回并继续保存。
# 最后在没有 checkout 的机器上运行"后四条命令"，它们应当停下，并且不改动 main。
# 参数：带有 .gitignore 的 checkout、放临时仓库的新目录
source_checkout=$1
trial=$2
branch=checkpoint/kickoff-too-many-2027-01-02

save() {
  cp -r .scratch/kickoff-too-many/. .scratch/kickoff-save/kickoff-too-many/ &&
  git -C .scratch/kickoff-save add -A &&
  git -C .scratch/kickoff-save commit -q -m "Save the pitch step on too-many" &&
  git -C .scratch/kickoff-save push -q -u origin HEAD
}

mkdir "$trial"
cd "$trial"
git init -q --bare -b main remote.git
git init -q -b main lead
cd lead
cp "$source_checkout/.gitignore" .gitignore
git add .gitignore
git commit -q -m "Start the trial repository"
git remote add origin "$trial/remote.git"
git push -q -u origin main

mkdir -p .scratch/kickoff-too-many
echo "seeds" > .scratch/kickoff-too-many/seeds.md
git fetch -q origin main
git worktree add --no-track -b "$branch" .scratch/kickoff-save origin/main
save
echo "check" > .scratch/kickoff-too-many/check-1.md
save

echo "== a new machine after row b"
cd "$trial"
git clone -q "$trial/remote.git" new-machine
cd new-machine
git fetch -q origin "$branch"
git worktree add -b "$branch" .scratch/kickoff-save "origin/$branch"
cp -r .scratch/kickoff-save/kickoff-too-many .scratch/
ls .scratch/kickoff-too-many
echo "verdict" > .scratch/kickoff-too-many/verdict.md
save
git worktree remove .scratch/kickoff-save
git status --short --branch

echo "== the last four commands without the checkout"
cd "$trial"
git clone -q "$trial/remote.git" no-checkout
cd no-checkout
mkdir -p .scratch/kickoff-too-many
echo "other" > .scratch/kickoff-too-many/seeds.md
echo "private" > untracked.txt
if save; then echo "FAILED: the save went through"; exit 1; else echo "stopped as wanted"; fi

echo "== the remote"
git --git-dir "$trial/remote.git" log --oneline main
git --git-dir "$trial/remote.git" ls-tree -r --name-only "$branch"

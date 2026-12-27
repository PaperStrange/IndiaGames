#!/usr/bin/env bash
# 用法：bash .scratch/scaffold-and-export.sh <新目录的绝对路径>
# 从这个 worktree 的 HEAD 建立一个新游戏，运行 quick check 与 full check，commit，最后导出这个游戏，并打包之前移走导出用的文件夹
set -euo pipefail
cd "$(dirname "$0")/.."
commit="$(git rev-parse HEAD)"
clone="$1"
git clone -q --no-checkout /home/user/IndiaGames "$clone"
cd "$clone"
git checkout -q -b probe-game "$commit"
scripts/new-game.sh probe-game
cd probe-game
npm install --no-audit --no-fund
time npm run check:quick
time npm run check
git add .
git commit -q -m "Scaffold probe-game for a check of the scripts"
cd ..
scripts/export-development.sh ./probe-game probe-game .scratch/export
find .scratch/export -type f | sort
git status --porcelain | head -5
# 导出用的文件夹留在 .scratch/<game-id>-<version>-<commit>；同一个 commit 再次导出之前要移走它
rm -r .scratch/probe-game-0.1.0-*

#!/usr/bin/env bash
# 用法：bash .scratch/check-named-commit.sh <commit> <新目录的绝对路径>
# 从 GitHub 建立一个新的 clone，在 rehearsal 使用的 commit 上建立新游戏，运行 quick check 与 full check；
# 之后按照 rehearsal 2 的规定只提供两个玩家的模式，再运行一次 full check；
# 最后用 REHEARSAL-2.md 的命令建立 standby 的样例文件 3-sample-<commit 的前七个字符>.html，并从它的 file:// 地址玩
set -euo pipefail
commit="$1"
clone="$2"
duo_modes="/home/user/IndiaGames/.scratch/starter-practice/templates/game-starter/.scratch/modes/only-duo.js"

git clone -q --single-branch --branch main "$(git -C /home/user/IndiaGames remote get-url origin)" "$clone"
cd "$clone"
git switch -q -c probe-game "$commit"
git log -1 --format='commit %H %s'
mkdir -p .scratch/browser-files
export TMPDIR="$clone/.scratch/browser-files"

scripts/new-game.sh probe-game
cd probe-game
npm install --no-audit --no-fund
time npm run check:quick
time npm run check
echo "both modes: the quick check and the full check pass"

cp "$duo_modes" src/modes.js
diff ../templates/game-starter/src/modes.js src/modes.js || true
time npm run check
echo "two players alone: the full check passes"
cd ..
git status --porcelain

sample="$clone/.scratch/table/files/3-sample-${commit:0:7}.html"
mkdir -p "$clone/.scratch/table/files"
git worktree add --detach "$clone/.scratch/table/3-sample-${commit:0:7}" "$commit"
cd "$clone/.scratch/table/3-sample-${commit:0:7}/templates/game-starter"
npm ci --no-audit --no-fund
npm run build:session
cp dist-session/index.html "$sample"
node /home/user/IndiaGames/.scratch/starter-practice/templates/game-starter/.scratch/open-sample.mjs "$sample"

set -euo pipefail

# 按照 /jam-kickoff 的 "After a no" 原文运行命令：在一个 clone 中先建立第一个游戏，再建立第二个游戏。
# 参数：仓库的路径、main 的 commit、放 clone 的新目录
repository=$1
commit=$2
trial=$3

git clone -q --no-checkout "$repository" "$trial"
cd "$trial"
git switch -q -c first-game "$commit"
scripts/new-game.sh first-game > /dev/null
echo "| the clock of the day | 0:00 |" >> first-game/WAVES.md
git add first-game
git commit -q -m "Scaffold first-game"
first=$(git rev-parse HEAD)

start=$(date +%s)
git switch -c second-game
scripts/new-game.sh second-game > /dev/null
cp first-game/WAVES.md second-game/WAVES.md
git rm -r -q first-game
(cd second-game && npm install --no-audit --no-fund && npm run check:quick) > second-game-check.txt 2>&1
tail -3 second-game-check.txt
echo "seconds: $(($(date +%s) - start))"

git add second-game
git commit -q -m "Scaffold second-game"
echo "== folders on the second branch"
git ls-tree --name-only HEAD | grep -- '-game$'
tail -1 second-game/WAVES.md
echo "== folders on the first branch"
git ls-tree --name-only "$first" | grep -- '-game$'
git status --short | head -5
ls -d first-game 2>/dev/null || echo "no folder first-game is left"

# 描述里的全部数字都来自同一个提交：完整的系列，忙碌的处理器，停住的时钟。用法：bash .scratch/check-head.sh <名字>
set -u
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
cd /home/user/IndiaGames/.scratch/starter-sound-start/templates/game-starter
bash .scratch/check-commit.sh "$1"
bash .scratch/pause-loaded.sh "$1-loaded"
{
  git rev-parse HEAD
  node .scratch/stand.mjs 8353
  echo "exit $?"
  git status --short
  date -u
  echo finished
} > ".scratch/logs/$1-stand.txt" 2>&1

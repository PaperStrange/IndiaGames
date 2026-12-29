#!/usr/bin/env bash
# 用法：bash .scratch/check-after-series.sh <记录名称>，在 starter-demo 的 templates/game-starter 里、check-everything.sh 结束之后运行
# build，十二种改变了图形顺序的 look 检查，最后是只用一个核心的全部检查
set -uo pipefail
cd "$(dirname "$0")/.."
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
logs="$PWD/.scratch/logs"

date -u
git rev-parse HEAD
git status --short
npm run build >"$logs/$1-build.log" 2>&1
echo "build: exit $?"
bash .scratch/check-raised.sh 1 mote wave shade burst refused player player-two lower-hud mote@1 shade@1 player@1 lower-hud@1
SECONDS=0
taskset -c 0 npm run check >"$logs/$1-one-core.log" 2>&1
echo "both modes, one core: exit $?, $SECONDS s, $(grep -c '^ok   ' "$logs/$1-one-core.log") browser checks"
date -u

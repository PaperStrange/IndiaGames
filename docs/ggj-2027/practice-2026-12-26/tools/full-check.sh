#!/usr/bin/env bash
# npm run check 的全部步骤，五个浏览器检查同时运行。用法: full-check.sh <game-folder> <log-folder>
set -euo pipefail
cd "$1"
logs="$2"
mkdir -p "$logs"
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
npm test > "$logs/unit.log" 2>&1 || { tail -40 "$logs/unit.log"; exit 1; }
npm run build > "$logs/build.log" 2>&1
npm run build:session > "$logs/build-session.log" 2>&1
declare -A pids
for suite in layout-browser browser session-browser look-browser sound-browser; do
  node "tests/$suite.mjs" > "$logs/$suite.log" 2>&1 &
  pids[$suite]=$!
done
failed=0
for suite in "${!pids[@]}"; do
  if wait "${pids[$suite]}"; then echo "passed: $suite"; else echo "FAILED: $suite"; tail -25 "$logs/$suite.log"; failed=1; fi
done
exit "$failed"

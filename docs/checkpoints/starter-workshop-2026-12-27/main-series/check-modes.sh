#!/usr/bin/env bash
# 用法：bash .scratch/check-modes.sh <记录名称>
# 在 HEAD 上一个接一个地运行完整的检查：两个 mode、只有 solo、只有 duo，然后运行仓库的检查
set -uo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
name="$1"
logs="$root/.scratch/logs/$name"
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files"
mkdir -p "$logs" "$TMPDIR"

run_full_check() {
  local started=$SECONDS status=0
  (cd "$2" && npm run check) >"$logs/$1.log" 2>&1 || status=$?
  echo "$1: exit $status after $((SECONDS - started)) s, $(grep -c '^ok   ' "$logs/$1.log") browser checks, $(grep -E '^# (pass|fail)' "$logs/$1.log" | tr '\n' ' ')"
}

{
  echo "commit $(git rev-parse HEAD), $(git status --porcelain | wc -l) changed files"
  run_full_check both "$root"
  for mode in solo duo; do
    copy="$root/.scratch/altered/$name-only-$mode"
    mkdir -p "$copy"
    git archive --format=tar HEAD | tar -xf - -C "$copy"
    ln -sfn "$root/node_modules" "$copy/node_modules"
    cp ".scratch/modes/only-$mode.js" "$copy/src/modes.js"
    run_full_check "only-$mode" "$copy"
  done
  cd ../..
  python3 -m unittest discover -s tests -p 'test_release_gate.py' 2>&1 | tail -3
  python3 scripts/validate-release.py --base-ref origin/main
  echo "validate-release: exit $?"
  python3 scripts/sync-dashboard.py
  echo "sync-dashboard: exit $?, $(git status --porcelain | wc -l) changed files"
  date -u
  echo "all checks of $name have run"
} 2>&1 | tee "$logs/summary.log"

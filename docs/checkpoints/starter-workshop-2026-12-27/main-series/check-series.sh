#!/usr/bin/env bash
# 用法：bash .scratch/check-series.sh <记录名称>
# 一个接一个地运行 HEAD 的全部检查：三种模式、两个 look 各作为游戏的 look、一个 suite 失败时的结果、新游戏与导出、仓库的检查
set -uo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
name="$1"
logs="$root/.scratch/logs/$name"
export TMPDIR="$root/.scratch/browser-files"
mkdir -p "$logs" "$TMPDIR"
look_index="/home/user/IndiaGames/.scratch/starter-ready/templates/game-starter/.scratch/altered/look-index"

create_copy() {
  mkdir -p "$1"
  git archive --format=tar HEAD | tar -xf - -C "$1"
  ln -sfn "$root/node_modules" "$1/node_modules"
}

run_full_check() {
  local started=$SECONDS status=0
  (cd "$2" && npm run check) >"$logs/$1.log" 2>&1 || status=$?
  echo "$1: exit $status after $((SECONDS - started)) s, $(grep -c '^ok   ' "$logs/$1.log") browser checks, $(grep -E '^# (pass|fail)' "$logs/$1.log" | tr '\n' ' ')"
}

scaffold_and_export() {
  set -e
  local clone="/home/user/IndiaGames/.scratch/practice-scaffold-$name"
  git clone -q --no-checkout /home/user/IndiaGames "$clone"
  cd "$clone"
  git checkout -q -b probe-game "$1"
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
}

{
  echo "commit $(git rev-parse HEAD), $(git status --porcelain | wc -l) changed files"
  run_full_check both "$root"

  for mode in solo duo; do
    copy="$root/.scratch/altered/$name-only-$mode"
    create_copy "$copy"
    cp ".scratch/modes/only-$mode.js" "$copy/src/modes.js"
    diff src/modes.js "$copy/src/modes.js"
    run_full_check "only-$mode" "$copy"
  done

  for look in slant house-lights; do
    copy="$root/.scratch/altered/$name-as-$look"
    create_copy "$copy"
    cp "$look_index/$look.js" "$copy/src/looks/index.js"
    grep -n "GAME_LOOK_ID" "$copy/src/looks/index.js"
    run_full_check "as-$look" "$copy"
  done

  # 没有 session build 的时候 session suite 失败，别的 suite 运行到结束，整条命令以错误结束
  copy="$root/.scratch/altered/$name-without-session"
  create_copy "$copy"
  (cd "$copy" && npm run build && npm run test:browser) >"$logs/without-session.log" 2>&1
  echo "without a session build: exit $?, $(grep -c 'checks passed' "$logs/without-session.log") suites pass"
  grep "^ERROR" "$logs/without-session.log"

  (scaffold_and_export "$(git rev-parse HEAD)") >"$logs/scaffold.log" 2>&1
  echo "scaffold and export: exit $?"
  grep -E "^# (pass|fail)|passed|^real|^Manifest|export/|session of" "$logs/scaffold.log"

  cd ../..
  python3 -m unittest discover -s tests -p 'test_release_gate.py' 2>&1 | tail -3
  python3 scripts/validate-release.py --base-ref origin/main
  echo "validate-release: exit $?"
  python3 scripts/sync-dashboard.py
  echo "sync-dashboard: exit $?, $(git status --porcelain | wc -l) changed files"
  date -u
  echo "all checks of $name have run"
} 2>&1 | tee "$logs/summary.log"

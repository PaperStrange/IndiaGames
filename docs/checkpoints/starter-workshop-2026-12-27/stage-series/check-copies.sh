#!/usr/bin/env bash
# 用法：.scratch/check-copies.sh <记录名称> <look studio 的 commit>
# 一个接一个地运行 HEAD 的全部检查：三种模式、两个 look 各作为游戏的 look、新游戏与导出、上传用的文件、仓库的检查
set -uo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
name="$1"
looks="$2"
logs="$root/.scratch/logs"
modes="$root/.scratch/altered"
look_index="/home/user/IndiaGames/.scratch/starter-ready/templates/game-starter/.scratch/altered/look-index"
mkdir -p "$logs"

create_copy() {
  mkdir -p "$1"
  git archive --format=tar HEAD | tar -xf - -C "$1"
  ln -sfn "$root/node_modules" "$1/node_modules"
}

run_full_check() {
  local started status=0
  started=$(date +%s)
  (cd "$2" && npm run check) >"$logs/$name-$1.log" 2>&1 || status=$?
  echo "$1: exit $status after $(($(date +%s) - started)) s, $(grep -c '^ok  ' "$logs/$name-$1.log") browser checks, $(grep -E '^# (pass|fail)' "$logs/$name-$1.log" | tr '\n' ' ')"
}

{
  echo "commit $(git rev-parse HEAD), $(git status --porcelain | wc -l) changed files, looks of $(git rev-parse "$looks")"
  run_full_check both "$root"

  for mode in solo duo; do
    copy="$root/.scratch/altered/$name-only-$mode"
    create_copy "$copy"
    cp "$modes/only-$mode-modes.js" "$copy/src/modes.js"
    diff src/modes.js "$copy/src/modes.js"
    run_full_check "only-$mode" "$copy"
  done

  for look in slant house-lights; do
    copy="$root/.scratch/altered/$name-as-$look"
    create_copy "$copy"
    for file in slant house-lights; do
      git show "$looks:templates/game-starter/src/looks/$file.js" >"$copy/src/looks/$file.js"
    done
    cp "$look_index/$look.js" "$copy/src/looks/index.js"
    grep -n "GAME_LOOK_ID" "$copy/src/looks/index.js"
    run_full_check "as-$look" "$copy"
  done

  clone="/home/user/IndiaGames/.scratch/demo-scaffold-$name"
  bash .scratch/scaffold-and-export.sh "$clone" >"$logs/$name-scaffold.log" 2>&1
  echo "scaffold and export: exit $?"
  grep -E "^# (pass|fail)|passed|^real|^Manifest|export/|session of" "$logs/$name-scaffold.log"
  (cd "$clone" && scripts/package-submission.sh ./probe-game probe-game .scratch/submission-kit) >"$logs/$name-submission.log" 2>&1
  echo "submission package: exit $?"
  tail -3 "$logs/$name-submission.log"

  cd ../..
  python3 -m unittest discover -s tests -p 'test_release_gate.py' 2>&1 | tail -3
  python3 scripts/validate-release.py --base-ref origin/main
  echo "validate-release: exit $?"
  python3 scripts/sync-dashboard.py
  echo "sync-dashboard: exit $?, $(git status --porcelain | wc -l) changed files"
  echo "all checks of $name have run"
} 2>&1 | tee "$logs/all-checks-$name.log"

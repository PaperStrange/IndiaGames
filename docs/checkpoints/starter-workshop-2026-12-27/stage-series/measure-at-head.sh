#!/usr/bin/env bash
# 用法：bash measure-at-head.sh <记录名称> <带有图画与录音的 copy 的文件夹名称>，在 starter-check 的 templates/game-starter 里运行
# 对 HEAD 运行 24 个回合，再对带有一张图画与一段录音的 copy 运行每个 look 的 short look check
set -uo pipefail
root="$PWD"
name="$1"
logs="$root/.scratch/logs"
export TMPDIR="$root/.scratch/browser-files"
mkdir -p "$TMPDIR"
copy="$root/.scratch/altered/$2"
echo "commit $(git rev-parse HEAD), $(git status --short | wc -l) changed files"
diff -rq "$root/src" "$copy/src"
diff -rq "$root/tests" "$copy/tests"
npm run play:rounds >"$logs/$name-rounds.log" 2>&1
echo "rounds: exit $?"
tail -6 "$logs/$name-rounds.log"
for look in plain slant house-lights; do
  (cd "$copy" && npm run check:look -- --short "$look") >"$logs/$name-picture-$look.log" 2>&1
  echo "picture in $look: exit $?"
  grep -E 'the other figures against the ground|^FAIL|look checks passed' "$logs/$name-picture-$look.log"
done

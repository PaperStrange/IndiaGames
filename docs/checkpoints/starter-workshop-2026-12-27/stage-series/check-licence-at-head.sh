#!/usr/bin/env bash
# 用法：bash check-licence-at-head.sh <记录名称>，在 starter-check 的 templates/game-starter 里运行
# 在带有一张图画与一段录音的 copy 里运行 unit tests：Credits 的行没有许可时必须停下，有许可时必须通过
set -uo pipefail
root="$PWD"
given="/home/user/IndiaGames/.scratch/starter-demo/templates/game-starter/.scratch"
name="$1"
copy="$root/.scratch/altered/$name-licence"
mkdir -p "$copy"
echo "commit $(git rev-parse HEAD), $(git status --short | wc -l) changed files"
git archive --format=tar HEAD | tar -xf - -C "$copy"
ln -sfn "$root/node_modules" "$copy/node_modules"
cp "$given/altered/with-assets/src/assets/mote.png" "$given/altered/with-assets/src/assets/over.mp3" "$copy/src/assets/"
for credits in credits-without-licence credits-licence; do
  cp "$given/$credits/README.md" "$copy/README.md"
  (cd "$copy" && npm test) >"$root/.scratch/logs/$name-$credits.log" 2>&1
  echo "npm test with $credits: exit $?"
  grep -E "^not ok|names? no licence|'(mote|over)\.(png|mp3)'|^# (pass|fail)" "$root/.scratch/logs/$name-$credits.log" | sort -u
done

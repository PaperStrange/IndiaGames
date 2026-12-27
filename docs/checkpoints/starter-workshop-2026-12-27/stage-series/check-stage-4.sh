#!/usr/bin/env bash
# 用法：.scratch/check-stage-4.sh <记录名称>
# 运行 check-copies.sh；之后在新游戏里放入一张图画、一段录音、它们的 Credits 与 LICENSE，打包，并在解开的 source zip 里运行检查；
# 最后在带有同样两个文件的 copy 里运行全部检查
set -uo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
name="$1"
logs="$root/.scratch/logs"
export TMPDIR="$root/.scratch/browser-files"
mkdir -p "$TMPDIR"
given="/home/user/IndiaGames/.scratch/starter-demo/templates/game-starter/.scratch/altered/with-assets/src/assets"
credits="$root/.scratch/with-assets/README.md"
clone="/home/user/IndiaGames/.scratch/demo-scaffold-$name"

bash .scratch/check-copies.sh "$name" HEAD

package_with_assets() {
  set -e
  cd "$clone"
  cp /home/user/IndiaGames/.scratch/demo-scaffold-stage-3/probe-game/LICENSE probe-game/LICENSE
  cp "$given/mote.png" "$given/over.mp3" probe-game/src/assets/
  cp "$credits" probe-game/README.md
  git add probe-game
  git commit -q -m "Add a drawing, a recording and a text in the place of the licence for a check of the scripts"
  scripts/package-submission.sh ./probe-game probe-game .scratch/submission-with-assets
  local archives=(.scratch/submission-with-assets/submission/probe-game-0.1.0/*.zip)
  for archive in "${archives[@]}"; do echo "$archive: $(unzip -l "$archive" | tail -1)"; done
  mkdir .scratch/unzipped
  unzip -q .scratch/submission-with-assets/submission/probe-game-0.1.0/probe-game-0.1.0-source.zip -d .scratch/unzipped
  cd "$(dirname "$(find .scratch/unzipped -name package.json -not -path '*/engine/*' | head -1)")"
  ls
  npm ci --no-audit --no-fund
  npm test
  npm run check:quick
}
(package_with_assets) >"$logs/$name-unzipped.log" 2>&1
echo "source zip with a drawing and a recording: exit $?" | tee -a "$logs/all-checks-$name.log"
grep -E "zip:|^# (pass|fail)|quick check passed" "$logs/$name-unzipped.log" | tee -a "$logs/all-checks-$name.log"

copy="$root/.scratch/altered/$name-with-assets"
mkdir -p "$copy"
git archive --format=tar HEAD | tar -xf - -C "$copy"
ln -sfn "$root/node_modules" "$copy/node_modules"
cp "$given/mote.png" "$given/over.mp3" "$copy/src/assets/"
cp "$credits" "$copy/README.md"
(cd "$copy" && npm run check) >"$logs/$name-with-assets.log" 2>&1
echo "with-assets: exit $?, $(grep -c '^ok  ' "$logs/$name-with-assets.log") browser checks" | tee -a "$logs/all-checks-$name.log"

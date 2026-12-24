# 用法: bash suites.sh <run 名称> <版本> <suite ...>
set -u
ROOT=/home/user/IndiaGames/.scratch
export TMPDIR="$ROOT/notebook-studio/tmp"
export NOTEBOOK_PLAYWRIGHT_MODULE=/opt/node-tools/node_modules/playwright/index.mjs
export NOTEBOOK_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
run=$1; version=$2; shift 2
cd "$ROOT/notebook/game" || exit 1
mkdir -p "$ROOT/notebook-studio/qa/$run"
for suite in "$@"; do
  node "tests/$suite.mjs" --mount "/IndiaGames/development/toms-notebook/$version/" --out "$ROOT/notebook-studio/qa/$run/$suite" > "$ROOT/notebook-studio/qa/$run/$suite.log" 2>&1
  echo "$suite exit $?"
  grep -h '^{' "$ROOT/notebook-studio/qa/$run/$suite.log" | cut -c1-300
done

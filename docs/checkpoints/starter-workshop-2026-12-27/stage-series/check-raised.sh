#!/usr/bin/env bash
# 量 look 的检查必须在每一次运行里停下：一种图形画在全部文字的上面，或者 HUD 的文字画在图形的下面，见 order-hook.mjs。
# 用法：.scratch/check-raised.sh <次数> <名称>...，名称是一种 texture 或者 lower-hud。名称后面写 @1 时只改变一个玩家的一局，写 @2 时只改变两个玩家的一局
set -uo pipefail
cd "$(dirname "$0")/.."
export TMPDIR="$PWD/.scratch/browser-files"
mkdir -p "$TMPDIR" .scratch/logs/raised
runs="$1"
shift

for name in "$@"; do
  stops=0
  results=()
  for run in $(seq "$runs"); do
    log=".scratch/logs/raised/$name-$run.log"
    altered="${name%@*}"
    case "$altered" in
      lower-hud) variables=(LOWER_HUD=1) ;;
      player) variables=(RAISED_TEXTURE=player,player-cooling,player-dash) ;;
      player-two) variables=(RAISED_TEXTURE=player-two,player-two-cooling,player-two-dash) ;;
      *) variables=(RAISED_TEXTURE="$altered") ;;
    esac
    [[ "$name" == *@* ]] && variables+=(PLAYER_COUNT="${name#*@}")
    env "${variables[@]}" node --import ./.scratch/order-hook.mjs tests/look-browser.mjs --short plain >"$log" 2>&1 || stops=$((stops + 1))
    results+=("$(grep -c '^FAIL .*is drawn above' "$log") drawn above, $(grep -c '^FAIL .*are hidden' "$log") hidden ($(grep 'altered objects' "$log"));")
  done
  echo "$name: stopped in $stops of $runs runs: ${results[*]}"
  grep '^FAIL .*is drawn above' ".scratch/logs/raised/$name-1.log" | head -2 | cut -c1-200
  grep '^FAIL .*are hidden' ".scratch/logs/raised/$name-1.log" | head -2 | cut -c1-200
done
exit 0

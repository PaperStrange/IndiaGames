set -eu
cd "$(dirname "$0")"

BEFORE='{"breadColumns":[160,1120],"lampSeconds":[1.6,2.8],"breadReturnSeconds":10,"quietSeconds":9}'
AFTER='{"breadColumns":[160,1120],"lampSeconds":[1.6,2.8],"breadReturnSeconds":10,"quietSeconds":18}'
ACT='{"kind":"ahead","side":0,"afterLamp":0.6,"spread":0,"error":0.07,"minReach":8,"counter":true}'
CAREFUL='{"kind":"ahead","side":0,"afterLamp":0.6,"spread":0,"error":0.07,"minReach":12,"counter":true}'
WAIT="{\"kind\":\"answer\",\"act\":$ACT}"
BEHIND="{\"kind\":\"behind\",\"act\":$ACT}"

node model.mjs search "$AFTER" "$ACT" > belief-18-search.txt &
node model.mjs table "$AFTER" "$ACT" > belief-18-table.txt &
node model.mjs checks "$AFTER" "$ACT" > belief-18-checks.txt &
node model.mjs checks "$AFTER" "$CAREFUL" > belief-18-checks-careful.txt &

{
  echo "before: Act against careful"; node model.mjs duel "$BEFORE" "$ACT" "$CAREFUL"
  echo "after: Act against careful"; node model.mjs duel "$AFTER" "$ACT" "$CAREFUL"
  echo "before: careful against careful"; node model.mjs duel "$BEFORE" "$CAREFUL" "$CAREFUL"
  echo "after: careful against careful"; node model.mjs duel "$AFTER" "$CAREFUL" "$CAREFUL"
} > belief-18-duels.txt &

# 规则里的时间：10 s 面包，18 s 一级信任，54 s 全部信任
{
  for interval in 10 18 54; do
    for column in "$ACT" "$WAIT" "$BEHIND"; do
      node model.mjs duel "$AFTER" "{\"kind\":\"clock\",\"interval\":$interval}" "$column"
    done
  done
} > belief-18-clock.txt &
wait

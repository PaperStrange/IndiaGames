set -eu
cd "$(dirname "$0")"

BEFORE='{"breadColumns":[160,1120],"lampSeconds":[1.6,2.8],"breadReturnSeconds":10,"quietSeconds":9}'
AFTER='{"breadColumns":[160,1120],"lampSeconds":[1.6,2.8],"breadReturnSeconds":10,"quietSeconds":18}'
ACT='{"kind":"ahead","side":0,"afterLamp":0.6,"spread":0,"error":0.07,"minReach":8,"counter":true}'
CAREFUL='{"kind":"ahead","side":0,"afterLamp":0.6,"spread":0,"error":0.07,"minReach":12,"counter":true}'
WAIT="{\"kind\":\"answer\",\"act\":$ACT}"
BEHIND="{\"kind\":\"behind\",\"act\":$ACT}"

{
  echo "before: careful as the row against Act"; node model.mjs duel "$BEFORE" "$CAREFUL" "$ACT"
  echo "after: careful as the row against Act"; node model.mjs duel "$AFTER" "$CAREFUL" "$ACT"
} > belief-18-duels-exchanged.txt

# act 给出没有面包时站的位置；54 s 是全部信任回来的时间
{
  for interval in 10 18 54; do
    for column in "$ACT" "$WAIT" "$BEHIND"; do
      node model.mjs duel "$AFTER" "{\"kind\":\"clock\",\"interval\":$interval,\"act\":$ACT}" "$column"
    done
  done
} > belief-18-clock.txt

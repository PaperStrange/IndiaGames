# 量 "Bless You!"：连续小喷嚏在改变之前与之后，以及四个 plan 各自当作 Act 时的全部表格
cd "$(dirname "$0")"
for act in counter320 designer; do
  for safe in 0.8 1.2; do
    timeout 200 node sneeze-chain.mjs "{\"smallReach\":90,\"safeSeconds\":$safe}" chain "$act" > "chain-safe-$safe-$act.txt" 2>&1 &
  done
done
for act in counter320 designer dodge380 counter; do
  timeout 200 node sneeze-chain.mjs '{"smallReach":90,"safeSeconds":1.2}' all "$act" > "sneeze-safe-1.2-$act.txt" 2>&1 &
done
wait

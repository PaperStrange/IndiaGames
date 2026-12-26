# 量连续小喷嚏（追的人知道对手停在哪里、保护什么时候结束），以及把 chainWalk 当作 Act 时的全部表格
cd "$(dirname "$0")"
for safe in 0.8 1.2 1.6 2.0; do
  for act in counter320 designer; do
    timeout 200 node sneeze-chain.mjs "{\"smallReach\":90,\"safeSeconds\":$safe}" chain "$act" > "chain-sharp-safe-$safe-$act.txt" 2>&1 &
  done
done
for safe in 0.8 1.2; do
  timeout 200 node sneeze-chain.mjs "{\"smallReach\":90,\"safeSeconds\":$safe}" all chainWalk > "sneeze-safe-$safe-chainWalk.txt" 2>&1 &
done
wait

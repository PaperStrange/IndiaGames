# 量没有延迟的连续小喷嚏，在保护 0.8 秒与 1.2 秒时
cd "$(dirname "$0")"
for safe in 0.8 1.2; do
  for act in counter320 designer; do
    timeout 200 node sneeze-chain.mjs "{\"smallReach\":90,\"safeSeconds\":$safe,\"isChainExact\":true}" chain "$act" > "chain-exact-safe-$safe-$act.txt" 2>&1 &
  done
done
wait

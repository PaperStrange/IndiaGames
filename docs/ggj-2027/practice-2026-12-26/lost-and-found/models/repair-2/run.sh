# 用法：bash run.sh <后缀> <fullFlight> [更多规则，写成 ',"name":value']；每个部分最多 95 秒
cd "$(dirname "$0")"
rule='"keyAlways":true,"flashPauseSeconds":0.5,"shadowSeconds":0.55,"minStrideSeconds":0.55,"fullFlight":'"$2$3"
timeout 95 node glasses-check.mjs "{$rule}" > "all-$1.txt" 2>&1 &
timeout 95 node glasses-check.mjs "{$rule}" growth > "growth-$1.txt" 2>&1 &
timeout 95 node glasses-check.mjs "{$rule,\"reaction\":0.4}" short > "slow-$1.txt" 2>&1 &
wait

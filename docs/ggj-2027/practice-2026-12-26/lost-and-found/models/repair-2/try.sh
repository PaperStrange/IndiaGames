# 用法：bash try.sh；比较几组数值，只运行 short 部分
cd "$(dirname "$0")"
rule='"keyAlways":true,"shadowSeconds":0.55,"minStrideSeconds":0.55,"fullFlight":true'
try() { timeout 60 node glasses-check.mjs "{$rule,$2}" short > "try-$1.txt" 2>&1 & }
try same-hand '"flashPauseSeconds":0.5,"cornerDelaySeconds":0.1'
try pause-0.6 '"flashPauseSeconds":0.6'
try pause-0.7 '"flashPauseSeconds":0.7'
try pause-0.8 '"flashPauseSeconds":0.8'
try kneel-off '"flashPauseSeconds":0.5,"kneelCallRadius":0'
try hurry-110 '"flashPauseSeconds":0.5,"hurryLength":110'
wait
for file in try-*.txt; do echo "$file"; grep -E "second Act|against Act with|missed|corner, aside|shortest leap, aside|clock" "$file" | cut -c1-175; done

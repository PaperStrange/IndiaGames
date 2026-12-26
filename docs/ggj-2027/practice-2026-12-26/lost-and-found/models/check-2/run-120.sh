# 两个进程同时运行 missSpeed=120 的其余部分，第二个进程最后测量原文规则的 E2
cd "$(dirname "$0")"
(timeout 98 node check.mjs clock missSpeed=120 > clock-120.txt 2>&1
 timeout 98 node check.mjs ends missSpeed=120 > ends-120.txt 2>&1) &
(timeout 98 node check.mjs turn missSpeed=120 > turn-120.txt 2>&1
 timeout 98 node check.mjs plans missSpeed=120 > plans-120.txt 2>&1
 timeout 98 node check.mjs turn > turn-written.txt 2>&1) &
wait

cd "$(dirname "$0")"
# 每行一组改动，只显示关键计划
while read -r change; do
  echo "== $change"
  node slice-check.mjs doorOpensAt=65 $change | grep -E "│ \(index|│ (steadyQuit|aheadQuit|steadyHug35|count|waitAnswer|taxiOnly)" | cut -c1-128
done < changes.txt

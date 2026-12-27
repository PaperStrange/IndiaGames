set -euo pipefail

# 比较两个 commit 中每张 design card 的长度（字符数）
# 参数：旧 commit、新 commit
old=$1
new=$2
file=docs/knowledge/game-design.md

for commit in "$old" "$new"; do
  echo "== $commit"
  git show "$commit:$file" | awk -F'|' '/^\| G-[0-9]+ \|/ && NF > 5 {printf "%s:%d ", $2, length($0)} END {print ""}'
done

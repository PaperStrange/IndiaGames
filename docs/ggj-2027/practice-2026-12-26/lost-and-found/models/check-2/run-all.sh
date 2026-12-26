# 用法：bash run-all.sh <输出文件的后缀> [规则名=数值 ...]；依次运行五个部分，每个部分最多 98 秒
set -u
cd "$(dirname "$0")"
suffix=$1
shift
for part in plans table clock turn ends; do
  timeout 98 node check.mjs "$part" "$@" > "$part-$suffix.txt" 2>&1 || echo "$part stopped" >> "$part-$suffix.txt"
done

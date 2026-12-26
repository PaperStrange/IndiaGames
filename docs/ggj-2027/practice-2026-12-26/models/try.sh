# 用一组数值运行一个 model：bash try.sh <model> <输出文件> <RULE 的 JSON> <HAND 的 JSON>
cd "$(dirname "$0")"
echo "== $1 $3 $4"
timeout 60 node "$1.mjs" "${3:-{\}}" "${4:-{\}}" > "$2" 2>&1
tail -n +2 "$2"

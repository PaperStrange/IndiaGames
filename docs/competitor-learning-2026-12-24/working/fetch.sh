#!/usr/bin/env bash
# 用法: fetch.sh <列表文件>，每行 "<name> <url>"；HTML 存到 pages/<name>.html，纯文本存到 text/<name>.txt
set -u
list_file="$1"
base_dir="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$base_dir/pages" "$base_dir/text"
while read -r name url; do
  [ -z "$name" ] && continue
  http_code=$(curl -sS -L --max-time 60 --compressed \
    -A "Mozilla/5.0 (X11; Linux x86_64) research-reader" \
    -o "$base_dir/pages/$name.html" -w "%{http_code}" "$url")
  pandoc -f html -t plain --wrap=none "$base_dir/pages/$name.html" -o "$base_dir/text/$name.txt" 2>/dev/null
  word_count=$(wc -w < "$base_dir/text/$name.txt")
  echo "$name $http_code words=$word_count"
done < "$list_file"

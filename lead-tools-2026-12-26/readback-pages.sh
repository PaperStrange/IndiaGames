#!/usr/bin/env bash
# 读回 GitHub Pages：main 上这次 merge 改动的每个文件，served bytes 的 sha256 要与 merge commit 里的一致
# 用法：readback-pages.sh <merge commit> <base commit>
set -u

merge_commit="$1"
base_commit="$2"
site="https://paperstrange.github.io/IndiaGames"
repository="/home/user/IndiaGames"
report="$repository/.scratch/readback-$merge_commit.txt"

compare_once() {
  matched=0
  differing=0
  : > "$report"
  while IFS= read -r path; do
    expected=$(git -C "$repository" show "$merge_commit:$path" | sha256sum | cut -d' ' -f1)
    served=$(curl -s --max-time 60 "$site/$path" | sha256sum | cut -d' ' -f1)
    if [ "$expected" = "$served" ]; then
      matched=$((matched + 1))
    else
      differing=$((differing + 1))
      status=$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 "$site/$path")
      echo "differs (HTTP $status): $path" >> "$report"
    fi
  done < <(git -C "$repository" diff --name-only --diff-filter=AM "$base_commit" "$merge_commit")
}

# Pages 的 build 需要时间：每 30 秒比较一次，最多 20 次
attempt=0
while [ "$attempt" -lt 20 ]; do
  attempt=$((attempt + 1))
  compare_once
  echo "attempt $attempt at $(date -u +%H:%M:%S): $matched match, $differing differ"
  [ "$differing" -eq 0 ] && break
  sleep 30
done
echo "final: $matched match, $differing differ"
cat "$report"

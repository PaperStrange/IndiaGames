#!/usr/bin/env bash
# 用 .scratch/practice-6/fields-6-9.md 替换 CHECKPOINT.md 的第 6 到第 9 项，并写入当前的 UTC 时间与 run 的小时。
# 用法：write-note.sh，在主 checkout 的任意目录运行；之后运行 save-records.sh。
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
note="out-you-go/CHECKPOINT.md"
fields=".scratch/practice-6/fields-6-9.md"
new_note=".scratch/practice-6/note.new"
hour_zero_seconds="$(date -u -d '2026-12-29T00:00:00Z' +%s)"
run_minutes=$(( ($(date -u +%s) - hour_zero_seconds) / 60 ))
now="$(date -u '+%H:%M UTC on %-d December'), hour $((run_minutes / 60)):$(printf '%02d' $((run_minutes % 60)))"

awk -v fields="$fields" -v now="$now" '
  /^6\. / { while ((getline line < fields) > 0) print line; isReplaced = 1 }
  /^10\. / { isReplaced = 0 }
  /^Practice 6, written by/ { sub(/, at .*$/, ", at " now ".") }
  !isReplaced
' "$note" > "$new_note"
[ "$(grep -cE '^[0-9]+\. ' "$new_note")" = 10 ]
cp "$new_note" "$note"

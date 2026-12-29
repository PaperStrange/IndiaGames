#!/usr/bin/env bash
# 等待期间更新 note 的 sign line：下一条给自己的消息在 50 分钟之后，sign line 写 55 分钟之后。
# 用法：renew-sign.sh，在主 checkout 的任意目录运行，运行之前用 send_later 设好下一条消息。
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
fields=".scratch/practice-6/fields-6-9.md"
hour_zero_seconds="$(date -u -d '2026-12-29T00:00:00Z' +%s)"

# 分钟数 → "HH:MM UTC on D December, hour h:mm"
moment_after() {
  local seconds=$(( $(date -u +%s) + $1 * 60 ))
  local run_minutes=$(( (seconds - hour_zero_seconds) / 60 ))
  printf '%s, hour %d:%02d' "$(date -u -d "@$seconds" '+%H:%M UTC on %-d December')" $((run_minutes / 60)) $((run_minutes % 60))
}

sign="$(moment_after 55)"
message="$(moment_after 50)"
awk -v sign="$sign" -v message="$message" '
  /^6\. Next sign by / { sub(/^6\. Next sign by [^.]*\./, "6. Next sign by " sign "."); signs += 1 }
  /^   - A message to myself at / { sub(/at .*, renews/, "at " message ", renews"); messages += 1 }
  { print }
  END { if (signs != 1 || messages != 1) exit 1 }
' "$fields" > "$fields.new"
cp "$fields.new" "$fields"

records="docs/ggj-2027/practice-6-2026-12-29"
"$records/write-note.sh"
"$records/save-records.sh" "Renew the sign line of the note"
grep -m 1 '^6\. ' out-you-go/CHECKPOINT.md

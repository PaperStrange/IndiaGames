set -eu
# 用法：wait-automatic-review.sh <pull request number>
# 自动 reviewer（Codex）在 pull request 打开或者从 draft 标记为 ready 之后约 10 秒留下一条 summary comment，
# 其中的 codex-review-state 是一段 JSON：每种 review 有 commit_sha、status（running、completed、failed）和 has_unresolved_findings。
# status 为 failed 时两个 finding 字段也是 true，所以只在 completed 时读它们。
# 每 15 秒读取一次，最多 60 次：
#   针对当前 head 的 review 已经 completed 并且没有 open finding：以 0 结束；
#   completed 并且有 open finding：以 1 结束；
#   failed（例如 reviewer 自己的 usage 用完）：它不会再给出 finding，以 0 结束，并且说明这一点；
#   90 秒之内没有任何针对当前 head 的 review：以 0 结束，并且说明这一点（push 不触发新的 review）；
#   15 分钟之后还没有结束：以 1 结束，因为 merge 之后才到的 finding 没有 session 接收

number="$1"
repository="repos/PaperStrange/IndiaGames"
head_commit=$(gh api "$repository/pulls/$number" --jq '.head.sha')

attempt=0
while [ "$attempt" -lt 60 ]; do
  review=$(gh api "$repository/issues/$number/comments?per_page=100" --jq '[.[] | select(.user.login == "chatgpt-codex-connector[bot]") | .body | capture("codex-review-state:v1 (?<state>\\{.*\\}) -->") | .state | fromjson] | (last // {}) | [.code_review, .security_review] | map(select(. != null and .commit_sha == "'"$head_commit"'")) | if length == 0 then "none" elif any(.[]; .status != "completed" and .status != "failed") then "running" elif any(.[]; .status == "completed" and .has_unresolved_findings == true) then "findings" elif any(.[]; .status == "failed") then "failed" else "clear" end')
  case "$review" in
    clear)
      echo "automatic review of the head: completed without an open finding"
      exit 0
      ;;
    findings)
      echo "the automatic review of the head has open findings: not merged"
      exit 1
      ;;
    failed)
      echo "the automatic review of the head failed on the reviewer's side and gives no finding"
      exit 0
      ;;
    none)
      if [ "$attempt" -ge 6 ]; then
        echo "no automatic review of the head started within 90 seconds"
        exit 0
      fi
      ;;
    running) ;;
    *)
      echo "unexpected answer about the automatic review: $review"
      exit 1
      ;;
  esac
  attempt=$((attempt + 1))
  sleep 15
done
echo "the automatic review of the head is still running after 15 minutes: not merged"
exit 1

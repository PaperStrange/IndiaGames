set -eu
# 用法：merge-notebook-pr.sh <pull request number>
# merge 一个 base 为 toms_notebook 的 pull request。要求：只改动 game/ 之内的文件、conversation 里有针对当前 head 的 "ready" verdict、
# standalone-game 通过、自动 reviewer 已经结束、没有 review comment。用 merge commit

number="$1"
repository="repos/PaperStrange/IndiaGames"

base=$(gh api "$repository/pulls/$number" --jq '.base.ref')
if [ "$base" != "toms_notebook" ]; then
  echo "base is $base: this script merges into toms_notebook only"
  exit 1
fi
head_commit=$(gh api "$repository/pulls/$number" --jq '.head.sha')
echo "pull request $number, head $head_commit, base $base"

# toms_notebook 上只有 game/ 属于游戏，其余文件是 private notebook product
outside=$(gh api "$repository/pulls/$number/files?per_page=100" --jq '[.[].filename | select(startswith("game/") | not)] | length')
if [ "$outside" != "0" ]; then
  echo "$outside changed files lie outside game/: not merged"
  exit 1
fi

# verdict 的写法与 merge-ready-pr.sh 相同：第一行是 "ready"，并且另有一行 "Reviewed commit: <head>"；或者第一行是 "ready on <head>"
verdicts=$(gh api "$repository/issues/$number/comments?per_page=100" --jq '[.[] | (.body | gsub("[*`]"; "")) | select((test("^Development review by an agent: ready(\\.|\n|$)") and contains("Reviewed commit: '"$head_commit"'")) or test("^Development review by an agent: ready on '"$head_commit"'"))] | length')
if [ "$verdicts" = "0" ]; then
  echo "no 'ready' verdict for the head $head_commit in the conversation: not merged"
  exit 1
fi

if [ "$(gh api "$repository/pulls/$number" --jq '.draft')" = "true" ]; then
  gh api -X POST "$repository/pulls/$number/ccr/ready_for_review" > /dev/null
fi

# 自动 reviewer 在 pull request 打开或者标记为 ready 之后才开始：等它对当前 head 的 review 结束。
# 它的 finding 以 review comment 的形式出现，由后面一步拦住
bash /home/user/IndiaGames/.scratch/wait-automatic-review.sh "$number"

# draft 标记为 ready 可能触发新的 standalone-game：每 15 秒读取一次，直到全部有 conclusion，最多 60 次
attempt=0
conclusion=""
while [ "$attempt" -lt 60 ]; do
  runs=$(gh api "$repository/commits/$head_commit/check-runs" --jq '[.check_runs[] | select(.name == "standalone-game")] | length')
  pending=$(gh api "$repository/commits/$head_commit/check-runs" --jq '[.check_runs[] | select(.name == "standalone-game") | select(.status != "completed")] | length')
  if [ "$runs" != "0" ] && [ "$pending" = "0" ]; then
    conclusion=$(gh api "$repository/commits/$head_commit/check-runs" --jq '[.check_runs[] | select(.name == "standalone-game") | .conclusion] | unique | join(",")')
    break
  fi
  attempt=$((attempt + 1))
  sleep 15
done
if [ "$conclusion" != "success" ]; then
  echo "standalone-game conclusion: ${conclusion:-none}: not merged"
  exit 1
fi

review_comments=$(gh api "$repository/pulls/$number/comments" --jq 'length')
if [ "$review_comments" != "0" ]; then
  echo "$review_comments review comments wait on the pull request: not merged"
  exit 1
fi

# GitHub 给 merge commit 写上账号最后已知的时区；Time-Zone 这个 header 让它写 UTC
merge_commit=$(gh api -X PUT "$repository/pulls/$number/merge" -H "Time-Zone: Etc/UTC" -f merge_method=merge -f sha="$head_commit" --jq '.sha')
echo "merged as $merge_commit"
echo "toms_notebook is at $(gh api "$repository/branches/toms_notebook" --jq '.commit.sha')"

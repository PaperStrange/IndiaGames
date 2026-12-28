set -eu
# 用法：wait-automatic-review.sh <pull request number>
# 自动 reviewer（Codex）在 review 进行时给 pull request 一个 eyes reaction，结束后撤掉：没有 finding 时换成 +1，有 finding 时留下 review comment。
# 每 15 秒读取一次，直到 eyes 消失，最多 60 次。到时还在就以 1 结束：merge 之后才到的 finding 没有 session 接收

number="$1"
repository="repos/PaperStrange/IndiaGames"

attempt=0
reactions=""
while [ "$attempt" -lt 60 ]; do
  reactions=$(gh api "$repository/issues/$number/reactions?per_page=100" --jq '[.[] | select(.user.login == "chatgpt-codex-connector[bot]") | .content] | join(",")')
  case ",$reactions," in
    *,eyes,*) ;;
    *)
      echo "automatic reviewer's reactions: ${reactions:-none}"
      exit 0
      ;;
  esac
  attempt=$((attempt + 1))
  sleep 15
done
echo "the automatic review is still running after 15 minutes: not merged"
exit 1

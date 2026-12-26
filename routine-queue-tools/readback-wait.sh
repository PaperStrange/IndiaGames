set -euo pipefail

# 每 20 秒读一次，直到全部文件相同，最多读 30 次。参数与 readback.sh 相同
folder="$(cd "$(dirname "$0")" && pwd)"
for attempt in $(seq 1 30); do
  result=$(bash "$folder/readback.sh" "$1" "$2")
  if ! grep -q '^differs' <<< "$result"; then
    echo "$result"
    date -u
    exit 0
  fi
  sleep 20
done
echo "$result"
echo "still different after $attempt readings"
exit 1

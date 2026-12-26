set -euo pipefail

# 用法：bash run-check.sh
# 在 page/ 里起一个只供本机访问的 server，跑 check-page.cjs，结束时停掉这个 server
work=/home/user/IndiaGames/.scratch/sketches
export TMPDIR="$work/browser-files"
cd "$work/page"
python3 -m http.server 8161 --bind 127.0.0.1 > "$work/server.log" 2>&1 &
server=$!
trap 'kill "$server"' EXIT
sleep 1
node "$work/check-page.cjs" http://127.0.0.1:8161/

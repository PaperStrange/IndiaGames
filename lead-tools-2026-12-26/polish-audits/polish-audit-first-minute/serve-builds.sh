# 四个已发布版本各用一个端口提供；进程号写入 servers.pid，供结束时停止
root=/home/user/IndiaGames/.scratch/main-builds/development
out=/home/user/IndiaGames/.scratch/polish-audit-first-minute
: > "$out/servers.pid"
start() {
  python3 -m http.server "$1" --bind 127.0.0.1 --directory "$root/$2" > "$out/server-$1.log" 2>&1 &
  echo $! >> "$out/servers.pid"
}
start 8131 small-hours/0.3.1
start 8132 keepers-frame/0.3.1
start 8133 thirteenth-bell/0.4.0
start 8134 toms-notebook/0.2.1
sleep 1
cat "$out/servers.pid"

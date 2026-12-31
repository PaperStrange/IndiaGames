# 量出间隔用声音设备的时钟之后每个声音需要的秒数：先在空闲的机器上，再在一个处理器上与另外五个检查同时运行。
# 用法：bash .scratch/pause-loaded.sh <名字>
set -u
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
name=$1
new=/home/user/IndiaGames/.scratch/starter-sound-start/templates/game-starter
old=/home/user/IndiaGames/.scratch/starter-sound-main/templates/game-starter
logs="$new/.scratch/logs"
cp "$new/tests/sound-live.js" "$new/tests/sound-browser.mjs" "$old/tests/"
cp "$new/.scratch/pause.mjs" "$old/.scratch/"
{
  date -u
  echo "free machine, repair"
  (cd "$new" && node .scratch/pause.mjs 8351 3; echo "exit $?")
  echo "free machine, sounds of main"
  (cd "$old" && node .scratch/pause.mjs 8352 3; echo "exit $?")
  date -u
  cd "$new"
  taskset -c 0 node_modules/.bin/run-p --continue-on-error --aggregate-output browser:layout browser:game browser:frames browser:session browser:look > "$logs/$name-five-suites.txt" 2>&1 &
  suites=$!
  sleep 5
  while kill -0 "$suites" 2>/dev/null; do
    echo "one processor beside five suites, repair"
    taskset -c 0 node .scratch/pause.mjs 8351 1
    echo "exit $?"
    echo "one processor beside five suites, sounds of main"
    (cd "$old" && taskset -c 0 node .scratch/pause.mjs 8352 2; echo "exit $?")
  done
  wait "$suites"
  echo "five suites: exit $?"
  date -u
  echo finished
} > "$logs/$name.txt" 2>&1

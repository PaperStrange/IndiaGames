#!/bin/bash
# 玩完全部文件，三个 process 同时进行，每一次的输出写进 data/
cd /home/user/IndiaGames/.scratch/step-back-2/tools
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
mkdir -p "$TMPDIR"
run() {
  local name=$1
  shift
  node play.mjs "$@" > "../data/play-$name.txt" 2>&1
  echo "$name ended with $?"
}
(
  run lift-strangers lift-strangers 3
  run lift-turned lift-turned 3
  run potato potato 3
) &
(
  run neighbours-newcomer neighbours-newcomer 3
  run neighbours-practised neighbours-practised 3
  run dare dare 3
  run run run 3
) &
(
  run ten-newcomer-loud-slant ten-newcomer 3 look=loud-slant
  run ten-practised-house-lights ten-practised 3 look=house-lights
  run ten-practised-negative ten-practised 3 look=negative
) &
wait
echo all done

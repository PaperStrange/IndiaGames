#!/bin/bash
# Open After Ten 的三个 look，一个接一个
cd /home/user/IndiaGames/.scratch/step-back-2/tools
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
run() {
  local name=$1
  shift
  node play.mjs "$@" > "../data/play-$name.txt" 2>&1
  echo "$name ended with $?"
}
run ten-newcomer-loud-slant ten-newcomer 3 look=loud-slant
run ten-practised-house-lights ten-practised 3 look=house-lights
run ten-practised-negative ten-practised 3 look=negative

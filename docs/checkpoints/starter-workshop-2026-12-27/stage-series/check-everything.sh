#!/usr/bin/env bash
# 用法：bash check-everything.sh <记录名称>，在 starter-check 的 templates/game-starter 里运行，那里的 HEAD 是要检查的 commit
# 一个接一个地运行：全部检查的每一种情况，24 个回合与每个 look 里的一张图画，Credits 的许可
set -uo pipefail
name="$1"
helpers="/home/user/IndiaGames/.scratch/starter-demo/templates/game-starter/.scratch"
bash .scratch/check-stage-4.sh "$name"
bash "$helpers/measure-at-head.sh" "$name" "$name-with-assets" >".scratch/logs/measure-at-head-$name.log" 2>&1
bash "$helpers/check-licence-at-head.sh" "$name" >".scratch/logs/check-licence-$name.log" 2>&1
date -u

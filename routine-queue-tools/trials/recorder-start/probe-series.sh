# F-20：每个游戏、每种写法各量 20 次 MediaRecorder 的 start
set -uo pipefail
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
root=/home/user/IndiaGames/.scratch
cd "$root/practice-6"
for run in $(seq 20); do
  for variant in as-on-main with-silence; do
    timeout 60 node probe-recorder.mjs "$root/silent-title/templates/game-starter" 8331 "$variant"
    timeout 60 node probe-recorder.mjs "$root/silent-title-game/out-you-go" 8332 "$variant"
  done
done

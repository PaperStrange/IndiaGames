# 对当前提交运行两个新检查各 20 次（旧声音与新声音），再连续运行两次完整检查。用法：bash .scratch/check-commit.sh <名字>
set -u
export TMPDIR=/home/user/IndiaGames/.scratch/browser-files
name=$1
new=/home/user/IndiaGames/.scratch/starter-sound-start/templates/game-starter
old=/home/user/IndiaGames/.scratch/starter-sound-main/templates/game-starter
logs="$new/.scratch/logs"
cp "$new/tests/sound-live.js" "$new/tests/sound-browser.mjs" "$old/tests/"
cp "$new/.scratch/check-live.mjs" "$old/.scratch/"
{
  echo "commit $(git -C "$new" rev-parse HEAD), changed files: $(git -C "$new" status --short | wc -l)"
  date -u
  (cd "$old" && node .scratch/check-live.mjs 20 8316 > "$logs/$name-live-old.log" 2>&1; echo "sounds of main: exit $?, $(tail -1 "$logs/$name-live-old.log")")
  date -u
  (cd "$new" && node .scratch/check-live.mjs 20 8317 > "$logs/$name-live-new.log" 2>&1; echo "repair: exit $?, $(tail -1 "$logs/$name-live-new.log")")
  for run in 1 2; do
    date -u
    (cd "$new" && npm run check > "$logs/$name-check-$run.log" 2>&1; echo "full check $run: exit $?")
  done
  date -u
  (cd "$old" && node tests/sound-browser.mjs > "$logs/$name-suite-old.log" 2>&1; echo "sound-browser.mjs with the sounds of main: exit $?")
  date -u
  echo finished
} > "$logs/$name.txt" 2>&1

# 在一个试验仓库里按 jam-night 第 3、4 步与 jam-wave 第 4 步的原文走一遍 git 命令
set -euo pipefail
trial="/home/user/IndiaGames/.scratch/practice-6/git-trial-$(date -u +%H%M%S)"
mkdir -p "$trial"
cd "$trial"
git init -q --bare -b main remote.git
git clone -q remote.git lead 2> /dev/null
cd lead
git config user.name trial
git config user.email trial@example.invalid
git switch -q -c my-game
echo start > game.txt
echo '.scratch/' > .gitignore
git add -A
git commit -q -m "Start the game"
git push -q origin HEAD:refs/heads/my-game
head_before=$(git rev-parse HEAD)

echo "== jam-night: item 1, two pushes, one squash commit"
git worktree add -q --detach .scratch/night-1 origin/my-game
cd .scratch/night-1
echo one >> game.txt
git commit -q -am "Repair one"
git push -q origin HEAD:refs/heads/checkpoint/my-game-night-1-2026-12-29
echo two >> game.txt
git commit -q -am "Repair two"
git push -q origin HEAD:refs/heads/checkpoint/my-game-night-1-2026-12-29
git fetch -q origin my-game checkpoint/my-game-night-1-2026-12-29
git switch -q --detach origin/my-game
git merge -q --squash origin/checkpoint/my-game-night-1-2026-12-29
git commit -q -m "Repair the item"
git push -q origin HEAD:my-game
cd ../..
git pull -q --ff-only origin my-game
echo "commits on the game's branch since the start: $(git rev-list --count "$head_before"..HEAD)"
git worktree remove .scratch/night-1

echo "== jam-night: item 2 is stopped, saved, and goes on in a new checkout"
git worktree add -q --detach .scratch/night-2 origin/my-game
(cd .scratch/night-2 && echo unfinished >> game.txt && git add -A && git commit -q -m "Save the stopped item 2 of the night" \
  && git push -q origin HEAD:refs/heads/checkpoint/my-game-night-2-2026-12-29)
git worktree remove .scratch/night-2
git fetch -q origin
git worktree add -q --detach .scratch/night-2 origin/checkpoint/my-game-night-2-2026-12-29
tail -n 1 .scratch/night-2/game.txt

echo "== jam-wave: part 1 passes, part 2 is saved unfinished, the finished row becomes one commit"
git worktree add -q --detach .scratch/row origin/my-game
cd .scratch/row
echo part-1 >> game.txt
git commit -q -am "Part 1"
git push -q origin HEAD:my-game
echo part-2-unfinished > part-2.txt
git add -A
git commit -q -m "Save part 2 as it stands"
git push -q origin HEAD:refs/heads/checkpoint/my-game-row-2026-12-29
echo part-2-finished > part-2.txt
git commit -q -am "Finish part 2"
git push -q origin HEAD:refs/heads/checkpoint/my-game-row-2026-12-29
git fetch -q origin my-game checkpoint/my-game-row-2026-12-29
git switch -q --detach origin/my-game
git merge -q --squash origin/checkpoint/my-game-row-2026-12-29
git commit -q -m "Part 2"
git push -q origin HEAD:my-game
git log --format=%s origin/my-game

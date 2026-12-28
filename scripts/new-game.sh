#!/usr/bin/env bash
# 从 templates/game-starter 复制出一个新游戏，放在仓库根目录的 <slug>/ 下。
# 只在名称与 slug 完全相同的 branch 上运行：一个 branch 只存放一个游戏，branch 以游戏命名。
# 用法: scripts/new-game.sh <slug>
#   例: scripts/new-game.sh lantern-on-loan
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
slug="${1:?usage: scripts/new-game.sh <slug>}"
destination="$root/$slug"

if [[ ! "$slug" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]]; then
  echo "slug must be kebab-case: lowercase letters, digits and single dashes, e.g. lantern-on-loan" >&2
  exit 1
fi
if [[ -e "$destination" ]]; then
  echo "$destination already exists" >&2
  exit 1
fi
# detached HEAD 时 git branch --show-current 输出为空字符串
branch="$(git -C "$root" branch --show-current)"
if [[ "$branch" != "$slug" ]]; then
  if [[ -z "$branch" ]]; then
    checked_out="a detached HEAD"
  else
    checked_out="branch '$branch'"
  fi
  echo "this is $checked_out: scripts/new-game.sh $slug runs only on the branch named '$slug' (git switch -c $slug)" >&2
  exit 1
fi

cp -R "$root/templates/game-starter" "$destination"
rm -rf "$destination/node_modules" "$destination/engine/node_modules" "$destination/dist" "$destination/dist-session" "$destination/.scratch"

cat <<NEXT
Created $destination

Edit these by hand:
  $slug/package.json      "name": "$slug"
  $slug/index.html        <title>
  $slug/src/locales.js    the "title" text in en, ja and zh-Hans; "goalSolo" and "goalDuo", how a player wins, shown during every round and on the result screen;
                          the "tagline", which the build for a session with people leaves out, so TAGLINE_RULES in tests/game.mjs names the lesson that says each of its rules;
                          and the texts that begin with "controls", each player's keys on the title screen. The page gives all of them to a screen reader
  $slug/DESIGN.md         the design record
  $slug/README.md         it describes the starter and its sample game; rewrite it for this game and keep the section "Credits"
  $slug/LICENSE           a new file with the licence that the owner chose; scripts/package-submission.sh asks for it
  $slug/src/rules.js      the rules, with their unit test tests/rules.test.mjs
  $slug/src/tuning.js     every tuning number; demo.seed picks the round that the bots play behind the title
  $slug/src/scenes/play-scene.js
                          the round: what is on the field, and what the players do to it
  $slug/src/scenes/title-scene.js
                          a sentence that explains the game stays inside the __SESSION_BUILD__ condition
  $slug/src/scenes/demo-scene.js
                          the demo behind the title, played by DEMO_BOTS of src/bots.js; change it together with the round
  $slug/src/scenes/*.js   LAYOUTS of the title, the pause and the result: usual, and large for a room that watches
  $slug/src/lessons.js    what each player is taught during a round, in which order
  $slug/src/events.js     what happens in the game, each event with its sound and its effects
  $slug/src/sounds.js     every instrument and sound, and the sound that belongs to each player
  $slug/src/looks/        one file per look; index.js lists the looks and names the look of the game; remove the looks that the game does not use
  $slug/src/art.js        the textures of the things on the field, in the colours of the look
  $slug/src/assets/       drawings and recordings by people; its README.md gives the names, the sizes and the line for "Credits"
  $slug/src/bots.js       how a bot plays each player, with its unit test tests/bots.test.mjs; change it together with the rules
  $slug/tests/game.mjs    the keys, the names, the textures and the sounds of this game, how the browser checks read a round and the demo,
                          every way in which a round can end, the bot of each player, the act between the players, the decisive acts;
                          change it together with the rules and with its unit test tests/game.test.mjs
  $slug/tests/room-texts.mjs
                          which texts the room reads on a large screen
  $slug/tests/browser.mjs remove the parts that check what this game does not have, such as a refused action or a player who is out

Then:
  cd $slug && npm install && npm run check
After every change:
  npm run check:quick
After every change to a text, its size or its place, and after every change to a look:
  npm run check:layout    lists every text or sign that overlaps another or leaves the screen, in every look and language and in both text sizes,
                          and every text too small for a phone or for the room in front of a large screen
After every change to a look, in English alone:
  npm run check:look -- --short
When the look is finished:
  npm run check:look      measures the texts, the players, the other figures and the signs on every screen; a look id at the end measures another look
After a change to the rules or the bots:
  npm run play:rounds     prints when the players meet and when the lead last changes, round by round
Before a booth or a stage:
  npm run check:stage     the demo, the ways back to the title, full screen; dist/index.html is the file, ?size=large the text size for a stage
For people who play while somebody watches:
  npm run build:session   writes dist-session/index.html, which opens by double click; the key 0 saves the log
NEXT

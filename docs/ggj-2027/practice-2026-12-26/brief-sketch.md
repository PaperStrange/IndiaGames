# Brief for the first playable of one sketch (step 3 of `/jam-kickoff`)

You are one of two engineers who work at the same time, each on one game in one checkout. This file is the common part; your launch message names the game, the checkout and the points of its rule.

## Read

`AGENTS.md` (mandatory: comments in Chinese, code edited with the editing tools alone, nothing under `/tmp`, no look at pictures, no fallback code, no fake in a test), `DESIGN.md` of your game (the source of the rule), the `README.md` of your game, which describes the starter, and the starter's own files as you need them.

A worked example of the same step stands in the same repository: `git diff 7684c89 682e3f4 -- bless-you` shows how the sample game became another game for two with the same starter. Take its way of working (which files change, how `tests/game.mjs` and `tests/browser.mjs` are cut down to what the game has, how `listFigures` names the part under each mark). Its rules, texts and drawings belong to that game.

## The one step

Replace the sample game by the round for two in `DESIGN.md`, section "Rule", in plain shapes. A full round plays from the title through play and result to the restart. Depth: the full rule and every item under "Must"; "Should" as far as the starter gives it. No work on look, sound or text beyond what the build and the checks need: plain shapes from `src/art.js`, the entries that each look file needs, the starter's own instruments under the event names of this game, short texts in en, ja and zh-Hans with equal keys. The theme word and its translations appear on no screen.

- The rule lives in `src/rules.js` as pure functions with fixed steps, its numbers in `src/tuning.js`, and `tests/rules.test.mjs` tests every row of the table "Rule", the cases of the same step included.
- `src/modes.js` offers two players only.
- Player 1 steers with A and D and acts with Space, player 2 with the left and right arrow keys and Enter. Touch: the left and the right half of the screen, steering by the side of the held finger, acting by a quick tap, as the starter does it. The gamepad stays as the starter has it.
- The bots follow "Hands for the bots" in `DESIGN.md`. The quick check plays "Act" against "Act".
- What a player must see in order to play stands on the screen during the round: what is dangerous, who owns it, why a key does nothing, both scores with the name of the player, the seconds left. The starter's lessons teach walking or steering, and the action.
- The result says who won and by what, and in a draw that it is a draw.
- `dist/index.html` explains the goal in one short line on the title; the session build leaves this line out (`__SESSION_BUILD__` in `src/scenes/title-scene.js`), and the result lines state what wins.

## Files

You write inside the folder of your game alone. `DESIGN.md` stays as it is; where the rule leaves a case open, choose, build it, and name it in your report.

## Commands

`export TMPDIR=/home/user/IndiaGames/.scratch/browser-files` before every command. `npm install` is done. The other engineer uses the same machine, so stop only the processes that you started, by their ids.

1. After every change: `npm run check:quick`.
2. Before your last commit, all of the browser suites on your build, because every one of them runs in the lead's full check: `npm run build && npm run build:session`, then `node tests/layout-browser.mjs`, `node tests/browser.mjs`, `node tests/session-browser.mjs`, `node tests/look-browser.mjs`, `node tests/sound-browser.mjs`. Write their output to files in `.scratch/` of your checkout and read the end of each. They can run side by side.

Cut `tests/browser.mjs` early, together with `tests/game.mjs`, so that its failures arrive before the end.

## Commits

Commit each step that passes the quick check, with a subject of one sentence that starts with a verb, and with the attribution trailer that your harness gives you. Push with `git push origin HEAD:checkpoint/pick-by-playing-2026-12-26`. When the push is rejected, the other engineer arrived earlier: `git fetch origin checkpoint/pick-by-playing-2026-12-26`, merge `FETCH_HEAD`, push again. Force-push is forbidden.

## Clock

40 minutes is the plan, 55 minutes the limit from your start (`date -u` now and at the end). At the limit commit what passes and report.

## Report, at most 25 lines

Start and end time, commit, each command with its result, the cases you decided, what of "Must" is missing, minutes lost on failed checks and by which check, the numbers of the bots ("Act" against "Act" and "Act" against "Wait", 200 rounds each, sides exchanged on every second round), and what in the starter or in this brief cost you time.

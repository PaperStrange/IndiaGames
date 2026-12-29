# First review: Out You Go!

**Review by an agent.** No person played. Human play and release approval stay separate from this review.

- Difference read: `git diff 200f1e37 20e8cdc8 -- out-you-go`, from the scaffold (`200f1e37`) to the first playable (`20e8cdc8`).
- Time: 02:18 to 02:32 UTC on 29 December 2026, hour 2:18 to 2:32 of the run.
- Checkout: `.scratch/review-1`, removed after the review. Scripts and their output: `.scratch/review-1-evidence/`. The scripts import from that checkout, so a new run needs it again.
- No picture was opened. Places on the screen come from the bounds of the Phaser objects.

**Verdict: ready after listed fixes.** Findings 1 to 6 come before the build goes to a stranger.

## Findings

Files are in `out-you-go/`. Severity: **goal** keeps a stranger from the goal, the verb, the end of a round or the restart; **wrong**; **minor**.

| No. | Severity | File and line | What happens with which input | State | Repair | Role |
|---|---|---|---|---|---|---|
| 1 | goal | `src/scenes/title-scene.js:62`, `src/controls.js:40` | Player 2 presses Enter on the number pad. The title shows "Ready" and the round starts. In the round the same key does nothing: held for 50 steps, the run-up is 0.00 s, against 0.83 s with the main Enter. No sign appears. | confirmed, `screen-checks.mjs` | In `createInput` of `play-scene.js` add `onCodePress(this, 'NumpadEnter', () => this.pressAct(1, 'NumpadEnter'))`. The existing `keyup` handler releases it. | `gameplay-engineer` |
| 2 | goal | `src/lessons.js:14` to `20` | The known point. A player who always lets go at 0.72 s loses 13 or 14 clashes against "Act" and gets 0.0 warm seconds, in both seats and with three seeds. This player reads the lesson "warm" for 41.3 s and never the lesson "longer". Cause and repair stand below the table. | confirmed, `rules-checks.mjs` (F), `lesson-order.mjs` | Put the line `longer` before the line `warm` in `LESSONS`. | `gameplay-engineer` |
| 3 | wrong | `src/locales.js:45` (en), `:101` (ja), `:157` (zh-Hans), `src/person.js:47` | "Redder wins!" names a difference that no face shows. The face has the same red, `ef3340`, after 0.7, 1.0, 1.3 and 1.65 s. Only its size grows, from 1.2 to 1.67. | confirmed, `screen-checks.mjs` | Say what decides: "Longer hold wins!", with drafts such as 「長くためたほうの勝ち！」 and 「按得更久的赢！」. | `writer-localizer` |
| 4 | wrong | `src/locales.js:41`, `:97`, `:153` | "LET GO!" appears at 0.7 s, the moment the run-up is full. The full run-up stays for 1.0 s more, and in a clash the longer one wins. A player who obeys the sign loses to one who waits, which feeds finding 2. | confirmed, reading of `rules.js:175` and `:250` to `252`, and F | A sign that names the state, such as "RED!". The first lesson already says to let go. | `writer-localizer` |
| 5 | wrong | `src/rules.js:336` to `348` | The screen cuts to tenths, the winner is found from the full numbers. The result shows "28.8" and "27.8", then "A draw" and "A lead under 1.0 is a draw", in all three languages. 6 of 59 draws in 1000 rounds of "Act" show a lead of 1.0. | confirmed, `rules-checks.mjs` (A), `screen-checks.mjs` | In `leaderOf`, compare the tenths that the screen shows: subtract `Math.floor(warmSeconds * 10 + SAME_SECONDS)` of both and ask for 10. | `gameplay-engineer` |
| 6 | wrong | `src/locales.js:25`, `:81`, `:137`, `src/lessons.js:15` | "Let go: you throw!" is untrue when nobody is in the line of the dash. No text says that the dash goes where the figure faces. The lesson counts as done after any full dash, also one that ends with "Missed!". | confirmed, reading; the suite prints that the first long dash ends the lesson | Text: "Let go TOWARDS the other: you throw!". In `isDone` use `throws > 0`, and adapt the unit test and the suite that expect the first long dash. | `writer-localizer`, `gameplay-engineer` |
| 7 | minor | `src/scenes/play-scene.js:32`, `:225`, `:226` | The clock under one figure covers the head and the upper body of a rival who stands 70 to 80 px below: 93 x 50 px of the figure. In four rounds of "Act" this was 0.4 to 4.8% of the time. | confirmed, `screen-checks.mjs`, `round-overlaps-still.mjs` | Draw the clocks below the figures in depth, or put the clock of the upper figure beside it when the rival is close below. | `gameplay-engineer` |
| 8 | minor | `src/lessons.js:46`, `src/scenes/play-scene.js:32` | At the lower edge of the field the lesson covers the whole clock on the figure (93 x 47 px), in all three languages. The top line still shows the number. | confirmed, `screen-checks.mjs` | Put the clock above the head when `y` is over about 540. | `gameplay-engineer` |
| 9 | minor | `src/feel.js:63` to `79` | With reduced motion, a sign covers a face in 2.4 to 17.8% of the steps of four rounds, because the figures walk under it while it stays for 0.8 s. "OUT!" covers "LET GO!" of the same player for up to 228 steps of a round. With usual motion the share is not measured, because tweens follow the real clock. | confirmed for reduced motion, `round-overlaps-still.mjs` | Let a new sign of a player remove the earlier sign of that player. | `gameplay-engineer` |
| 10 | minor | `src/rules.js:197`, `:198`, `:221` | A run-up that gets full while its player is pushed gives no event `full`: no "LET GO!" and no sound. A tap during a push does nothing and shows no refusal. | confirmed, `rules-checks.mjs` (D, E) | Send `full` in the state `pushed` as well. Send `refused` for a press there with no run-up. | `gameplay-engineer` |
| 11 | minor | `src/rules.js:256` | A protected player's small dash stops the full dash of the rival. No words explain it: the hit counts as part of a clash, and no event `clash` is sent. | confirmed, `rules-checks.mjs` (C) | Set `inClash` only when the event `clash` was sent. "Hold longer!" then shows. | `gameplay-engineer` |
| 12 | minor | `src/rules.js:242` | A dash hits through a closed wall. From outside at y 240, a player throws a rival who stands inside at y 288, in the first step. Neither `DESIGN.md` nor pitch 1 says whether a wall protects. | behaviour confirmed, `rules-checks.mjs` (B); whether it is meant is open | The designer decides and writes it into "The rule in short". | `game-designer` |
| 13 | minor | `src/locales.js:12`, `:22`, `:26` and the same keys in ja and zh-Hans | "Alone by the fire" is less exact than the rule. A rival anywhere inside the four walls stops the clock, also far from the fire. | confirmed, reading of `rules.js:279` | "Be alone INSIDE!", as the goal line of `DESIGN.md` has it. | `writer-localizer` |
| 14 | minor | `src/locales.js:62`, `:118`, `:174` | "Press Space or tap to play again": Enter starts the next round too, and player 2 is not told. | confirmed, `npm run check:quick` restarts with Enter | "Press Space or Enter, or tap". | `writer-localizer` |
| 15 | minor | `src/scenes/over-scene.js:32` to `40` | The result has no "New holes", which the table "The result screen" in `DESIGN.md` lists. The walls with their holes are a Should there and are absent as well. | confirmed, texts of the result screen | Add the number, or move the row to Should. | `gameplay-engineer`, `game-designer` |
| 16 | minor | `src/rules.js:35` | On the line of a wall, rounding decides who is inside: 460.0000000000004 counts as inside for player 1, the mirrored 820.0000000000038 as outside for player 2. In 51 of 200 mirrored rounds the warm seconds differ, by 0.18 s at most. No winner changed. | confirmed, `mirror-warm.mjs` | Compare with a margin of 1e-6 px in `isWithinWalls`. | `gameplay-engineer` |
| 17 | minor | `src/locales.js:22`, `:50` | "Most warm seconds wins" reads better as "win". "Snowed in!" means "trapped by snow", while the sign says that the rival is protected. | plausible, needs a fluent reader | "Most warm seconds win." and "Safe for a moment!". | `writer-localizer` |

## The known point: cause and repair

`nextLesson` shows the first open lesson in the order hold, warm, longer. The lesson "warm" ends after 3 warm seconds. The player who loses every clash never gets them, so "longer" stays behind it. The winner has them after the first throws and reads the rule that only the loser needs.

The repair is one line moved in `LESSONS`: `hold`, `longer`, `warm`, `dig`. With this order, in the same round, the loser reads "Both red? The one who held longer throws the other!" for 41.3 s. A winner who holds for 1.2 s has done it with the first dash and never sees it. The goal line keeps "alone" on the screen the whole time. The new texts of findings 3 and 4 belong to the same repair.

## Checks: the starter against the first playable

The scripts in `package.json` are the same, and all six browser suites still run. The parts on lives, score, combo, shades, one player and the choice of a mode have no counterpart in this game.

| Check | What changed | Does it matter here |
|---|---|---|
| Words beside their figure (`tests/browser.mjs`, `startRoundRecording`) | Weaker. The starter measured the cover of the figure that owns the words. Now the smaller cover of the two figures counts, so words over one figure pass while the other one is clear. | Yes: two figures stay close in this game, see finding 9 |
| Lessons follow the player (`tests/game.mjs`, `learned`) | Weaker. The starter worked out from the player's counts what was learned. Now the check reads `lessons.learnedBy`, the answer of the code under test. | Yes: it passes in the round of the known point. No check asks whether the loser of a clash gets the rule |
| Layout (`tests/game.mjs`, `describeEffects`) | The running clock on a figure counts as a passing effect, so the layout suite leaves it out. The paused clocks are read, every 12 steps. | Yes: findings 7 and 8 pass it |
| The first press after a restart | Dropped. The starter refused a second player's press at the start of a round. Here `OPENING_SECONDS` is 0, and such a press is a small dash. | Little: both start outside, 90 px of dash decide nothing |
| An unknown mode stops at once (unit test) | Dropped; the code still throws | No |

New and useful: warm seconds only while alone, double seconds, holes, a mirrored round, reasons of a miss, clocks against the state in every step, no theme word in any language.

## Checked and found right

- Ran: `npm run check:quick` (unit tests, build, one round), `browser.mjs` (57 checks), `frames-browser.mjs`, `layout-browser.mjs` (three looks), `session-browser.mjs`, `look-browser.mjs --short`. All passed. `npm run check` as a whole and `sound-browser.mjs` were not run.
- Numbers in `src/tuning.js` agree with "The rule in short" and pitch 1: 60 s, double in the last 10 s, 0.7 and 1.0 s, 450 and 90 px, 1.2 s, 0.08 s, 0.6 s, 1.0 s.
- End: a round is 60.0 s long. Two who stand still get 0 and 0 and a draw.
- Both act in one frame: moves come from the same state, hits are decided together. In 200 mirrored rounds, positions and states are the same.
- Long frames: the same round at 15, 30, 60, 75 and 120 frames a second.
- Holes: one for each crossing more than 12 px from an opening, all stay to the end, and a figure walks through them.
- Pause: the clock stands, both run-ups are dropped without a dash, held fingers and keys need a new press. A new round starts from zero.
- Theme words: none of the listed words, and none of their translations in the test, stands in a text of the three languages, in the page title or in the description for screen readers.
- The last ten seconds, the draw and "alone" stand in the goal line during the round and on the result, in all three languages.
- `src/bots.js`: "Act" and "Aside" use late and inexact sight and the same steps as the browser. "Act" reads the rival's present state in three places, which fits a bot for checks.

## For people

Whether the signs are read in time, the fun of the throw, all sound, fluent Japanese and Chinese, four fingers on one touch screen, and a gamepad in the hand.

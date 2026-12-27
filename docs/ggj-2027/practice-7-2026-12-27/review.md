# Review of Get Off My Lawn before the pair plays

27 December 2026, 15:51 to 15:57 UTC, by the independent reviewer. Read: the difference from `621592a` to `31864f6` in `get-off-my-lawn/`. Tried on: `dist-session/index.html`, which carries the commit `31864f6`, on `dist/index.html`, and on `src/rules.js` in Node. Every result is an agent check. No person has played, and human play and release approval remain separate.

**Verdict: not ready.** R-1 and R-2 keep a stranger from what the press does. The round itself starts, ends and restarts.

## Marked findings

**R-1. Pressing again at the same place cancels the own hole, so nothing ever changes.** Keeps a stranger from the goal and the verb.
- Where: `src/tuning.js:12`, the key works again after 1.2 s and a hole closes after 1.8 s; `src/rules.js:54`, a new hole takes every cell of the older one.
- Tried in the session build: player 1 stops at x 541, y 380, where the lesson says "Space: RIP a hole now!", and presses every 0.2 s. After 30 s: 25 holes, 0 cells won, 140 cells as at the start, and the lesson is gone as if learned. Two seconds after the last press the first 8 cells change.
- In Node for a whole round, player 1 standing at that place: one press wins 9 cells. A press each 1.2 s gives 63 holes, no closing of any kind and 140 to 140. A press each 1.5 s gives 50 holes and the same draw. A press each 1.9 s wins the 9 cells.
- Limit of the finding: it needs a player who stays. Two bots that walk at random and press whenever the key is free turn 8 cells or more 5.3 times a round, for the first time at 9.0 s in the middle case (200 rounds).
- The build follows rule 6 of pitch C here. The sentence on the title, "and it closes in the colour of its edge", does not hold for this player.
- Resolved when a player who stands at that place and presses whenever the key is free sees holes close and wins the cells. One way: cells of an own open hole stay with the older hole. This changes the rule, so N2 and E2 have to be measured again. I have not measured it.

**R-2. The lesson sends a player past the only place where the press helps.** Keeps a stranger from the verb.
- Where: `src/lessons.js:27` to `:31`; the text `lessonBorder` in `src/locales.js:22` and its two translations.
- "RIP a hole now!" stands for 5 steps, 0.08 s, for either player who walks straight ahead from the start. Over ten heights and both players it stands for at most 0.33 s, and in 8 of the 20 walks it never appears.
- The line "go where colours meet" stays while the player stands exactly there. At the start height a hole that faces the rival wins cells from 100 pixels before the border and none from 80 pixels before it up to 60 behind it. It then closes with the equals sign or in the colour of the rival.
- Two random walkers: 45 of 400 players finish a round without one hole that ends the lesson.
- Resolved when the line names the place that works (a little inside the own lawn, before the border), and the request to press stays long enough to read and to act on.

**R-3. The plates "+8" and "OFF!" cover gardeners.** Covers a player.
- Where: `src/scenes/play-scene.js:243` places "+N" over the hole and `:236` places "OFF!" over the old place of the thrown player; `src/feel.js:60` checks no other figure.
- One round of two bots on `dist/`, counted by filled pixels in the step in which the text appears: 6 of 53 "+N" cover more than a quarter of a gardener, 3 of them more than half. 8 of 28 "OFF!" cover more than a quarter, 1 more than half. A plate fades over 0.6 s.
- Resolved when both plates are drawn under the gardeners, or are placed clear of both.

**R-4. The check that a gain leaves the player in view no longer measures.** Removes a check.
- Where: `tests/browser.mjs:720` writes `covered: 0` for every "+N", and `:1892` then compares this 0 with the limit. In `templates/game-starter/tests/browser.mjs:762` the height is measured for gains and losses. The engineer report names no reason; the comment at `:704` says only that the text belongs to a hole. R-3 shows what passes through.
- Resolved when the check measures "+N" against both gardeners.

**R-5. The guard against a late press at the start of a round is gone, and its two checks never run.** Removes a check.
- Where: `tests/game.mjs` sets `OPENING_SECONDS = 0`, so the blocks at `tests/quick.mjs:94` and `tests/browser.mjs:1316` are passed over. The starter keeps the action key without effect for 0.7 s (`templates/game-starter/src/tuning.js:7`), because two people press one after the other on the result screen.
- Tried in the session build: Space restarts, Enter comes 0.1 s later, and player 2 has ripped a hole in the first steps of the round. The key then rests 1.2 s, and the hole wins 2 cells (142 to 138 in Node, the same for either player).
- Pitch C names no such pause. Resolved when the guard is back, or when `DESIGN.md` states that the first press counts and the two blocks leave the tests.

## Other findings, for the list in DESIGN.md

- **R-6. A hole ripped after second 73.2 shows a rim that is never kept.** `src/lawn.js:98`. In Node a hole of second 73.22 ends the round open, its rim in the colour of player 1, and the cells stay 140 to 140. The rule says so; the screen does not.
- **R-7. A steering key that is held before the round starts does nothing.** `src/controls.js:126`. In the build, D held from the title on, then Space and Enter: player 1 still stands at x 480 after 0.5 s and has to press D again. The starter has the same code. On a real keyboard the repeat of the last pressed key can hide this; I had no real keyboard.
- **R-8. The Japanese and Chinese drafts need a fluent reader at two places.** `src/locales.js`: the title calls the act やぶる, while the first sentence, the lesson and the result say 穴をあける. The seat lines "スペース かここをタップ" and "空格键或点击这里" carry no verb for the key. Read, not tried on a reader.
- **R-9. The result screen names Space alone.** `src/locales.js:43`. Enter starts the next round too, and player 2 is not told.
- **R-10. DESIGN.md is behind the build.** Lines 181 and 182 still give 1.47, 1.57 and "same shape", after the navy marks and the dashes went in. Line 107 says that the music goes down while a dangerous hole is open, which `src/sounds.js` does not do. The third change of the look direction, the lit cells of the next hole, is not built and not marked as open.

## Claims checked

| Claim | Result | How |
|---|---|---|
| Numbers of the rule: field, border, speed, radius 100 and 140, 80 ahead, 1.2 s, 1.8 s, throw 150, 0.9 s at 40% | They match pitch C and DESIGN.md | read it |
| The colour with more closed cells wins; equal edges keep the colours; the later hole owns shared cells; the earlier one closes first | Holds | read it; unit tests in the output of the full check |
| A hole of second 73.2 closes in the last step and counts, one step later it does not | Holds: 149 to 131, then 140 to 140 | ran it |
| No seat has an advantage | 200 bot rounds replayed with the seats swapped and the lawn turned: 162 identical results, mean difference 0.21 cells, 89 wins against 88 for the same operator | ran it |
| Start, end, pause in the stop after the end, result, restart | Work in the session build; no page or console error | ran it |
| A held action key does nothing more | Holds in the output of the full check | read it |
| The result counts what its labels say: share, holes, throws, winner | Holds. "Holes" counts every rip, also those of R-1 | read it; one result screen ran |
| All texts in three languages | Title screens ran in all three; the keys are equal by the unit test | ran it, read it |
| The session build leaves out the sentence and keeps its log | The sentence is absent in three languages, key 0 saves a file, and the build names `31864f6` | ran it |
| No theme word on a screen | None found | read it |
| The full check passed | Exit 0, 63 unit tests, all browser suites; `browser:result` is added to the starter list and no suite is missing | read it |
| Other dropped checks (lives, out of the round, total, score by touch) | Each belongs to a part that this game does not have | read it |

Left for people: play by two, the ear on every sound, fluent reading, a real keyboard with keys of both players held, a tablet or phone. I ran no full check and opened no picture. The scripts of this review are in `.scratch/review-lawn/`.

## Second reading

27 December 2026, 16:31 to 16:36 UTC. Read: the difference from `31864f6` to `512dc58` in `get-off-my-lawn/`, with the four repairs. Tried on both builds made from `512dc58` in `.scratch/review-lawn/`, and on `src/rules.js` in Node. The 67 unit tests pass. I did not run the full check or the browser suites. `dist/` and `dist-session/` in the game folder still hold `31864f6`; the file for the pair has to come from the new build.

**Verdict: ready for the play of the pair, once the full check passes on this commit.** Agent checks only; human play and release approval remain separate.

| Finding | State | How it was tried |
|---|---|---|
| R-1 | Resolved | Standing at x 540 and pressing each 1.2 s or each 1.5 s for a whole round now wins the 9 cells, as one press does (149 to 131). In the session build 30 s of pressing where the request first appears (x 484) win 4 cells. 1000 bot rounds from seed 20000: N2 97.3%, E2 125, as the engineer reports |
| R-2 | Resolved for a player who stops at once; a limit stays | The request appears in 20 of 20 walks at my ten heights, and of 400 random walkers none ends a round without a winning hole (45 before). While a player walks on it still passes in 0.02 to 0.48 s. At 19 heights for each player, a press 0.4 s after a stop wins in 36 of 38 walks when the player stops at once, in 26 when the stop comes 0.2 s after the request, and in 12 when it comes 0.4 s after. The player who misses now reads why |
| R-3 | Resolved | One bot round on the new build: 69 plates, 41 meetings of a plate with the frame of a gardener, none drawn over one |
| R-4 | Resolved | Read: `tests/browser.mjs` measures every plate against both gardeners over its whole life, asks for 0, and fails when no plate meets a gardener |
| C-1, C-6 | Resolved, with one rare untrue case (S-1) | Real keys at 844 x 390 in three languages: "own" on the side of player 1 and "rim" on the side of player 2 at the same moment, each for the player who ripped |

**S-1. "That lawn was yours already!" is not true in every case.** `src/rules.js`, `missReason`. When a later hole of the rival takes the rival cells out of the hole, only own cells are left to close, and the line then speaks of own lawn although the player ripped into the lawn of the other one. In 150 rounds of two random walkers this was 14 of 1491 such lines, and in 150 rounds of a walker against "Act" 34 of 604. When the rival takes every cell, no line comes. The line "More of YOUR colour around the hole!" was true wherever it showed: the edge was equal or belonged to the rival. Resolved when a hole that lost cells to the rival gets no line or its own line. It is rare and does not stop the pair; for the list in `DESIGN.md`.

**S-2. One row of DESIGN.md is old.** "Measured on the build", row "Draws": 10, 8, 4 are the numbers from before the repairs. Seed 20000 now gives 6.

What worked before and still works:

- Start, pause in the stop after the end, result, restart by Space and the saved log ran in the new session build without a page error.
- Holes of both players: the later one still owns the shared cells (read, and unit test). Seats: 300 bot rounds replayed with the seats swapped differ by 2.07 cells on average, with a standard error of 1.97, so no advantage is shown.
- The last 1.8 seconds: a hole of second 73.20 closes and counts, one of 73.22 does not, as before.
- Texts at 844 x 390 in House lights: the new lines have 16.2 to 17.3 CSS pixels and stay on the side of their player in all three languages.
- R-5 to R-10 stand in `DESIGN.md` as open; R-5 still behaves as described.

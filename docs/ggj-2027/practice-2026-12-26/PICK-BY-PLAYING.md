# Pick by playing: three sketches of one theme, 26 December 2026

The drill "Practice 4" of `docs/jam-readiness-2026-12-23/PLAN.md`. The two pitches that the day of `DAY.md` left unbuilt were built side by side to the depth of its first playable. Evidence class of everything here: automated demo QA. No person has played any of the three. Times in UTC.

| Sketch | Folder | Commit that passed the full check | SHA-256 of `dist/index.html` |
|---|---|---|---|
| 1. Bless You! | `bless-you/` | `682e3f4` | `8162bb212518ceaf2c8c4b004c67c34a038fc354a151f695f87a173fb095c1cf` |
| 2. Get Off My Line! | `get-off-my-line/` | `e3594fe` | `8be259bf8b7dfc3ca30ac57d1bd3ba6cf6bce0e2ec9f7ae58a5602ca122cbf10` |
| 3. Who Put Me in Reverse? | `who-put-me-in-reverse/` | `fbe5fbc` | `3bd71e57a9b266c528c0af9a910a758dc98cb15a656178c1f6c307522d208f9c` |

The folder `bless-you/` at the head of this branch holds the later, finished game. Its sketch stands at `682e3f4` alone. Every sketch opens in the look `plain`.

## The clock

The clock starts at the first scaffold command, 21:31:32.

| Step | Time | Minutes on the clock |
|---|---|---|
| Both folders from the starter (equal to `74f6879`), `npm install` | 21:31:32 to 21:31:40 | 0.1 |
| Names, both `DESIGN.md`, the quick check of both, commit and push (`ae48a7f`) | to 21:33:04 | 1.5 |
| The common brief, both engineers launched in one message | to 21:33:31 | 2.0 |
| Engineer of "Get Off My Line!" | 21:33:39 to 22:01:48 | 30.3 |
| Engineer of "Who Put Me in Reverse?" | 21:33:41 to about 22:02 | 30.5 |
| Full check of "Who Put Me in Reverse?" | 22:02:08 to 22:05:47 | **34.3** |
| Full check of "Get Off My Line!" | 22:05:54 to 22:08:50 | **37.3** |
| Cold play of all three sketches | 22:09:09 to 22:18:59 | 47.5 |

The full check is `tools/full-check.sh`: every step of `npm run check`, with the five browser suites side by side.

## Usage

| Time | Minutes | 5-hour window | Week | Other weekly scope | After |
|---|---|---|---|---|---|
| 21:31:32 | 0 | 33% | 25% | 13% | reading of the records, before the scaffold |
| 21:50:03 | 18.5 | 45% | 27% | 13% | 16 minutes of both engineers |
| 21:53:55 | 22.4 | 46% | 27% | 13% | |
| 22:08:56 | 37.4 | 47% | 27% | 13% | both full checks |
| 22:14:40 | 43.1 | 48% | 27% | 13% | part of the cold play |

The readings are those of the whole account. Another session of the team may have worked in the same time, and its share is inside the figures. The two builds took 14 points together, 7 for each sketch.

## Exit test

| Condition | Limit | Measured | Result |
|---|---|---|---|
| Both sketches pass the full check, on this clock | 91 minutes | 37.3 | met |
| The same, counted from the theme with the 29 minutes of the pitches | 120 minutes | 66.3 | met |
| Usage of the two builds | 24 points | 14 | met |
| Usage of the pitches and all three sketches | 45 points | 35 (21 on the day, 14 here) | met |

What these figures leave open:

- **Three at the same time was not measured.** The first sketch was built alone before this drill. Its scaffold, build and full check took 43 minutes, without the wait for the owner. When all three start together, the slowest one sets the time, on a machine that carries three builds.
- **The engineers had an example.** Both could read how `bless-you/` was made from the starter (`git diff 7684c89 682e3f4 -- bless-you`). The engineer of the first sketch had none. At the jam the rehearsal games take this place.
- **The records were read before the clock started.** The lead knew the three pitches, as a lead does who has just made them.

## The three cold plays

One agent with one brief (`brief-cold-play.md`) played both seats of each sketch, in the order 2, 3, 1. The whole report is `cold-plays.md`. Programs steered, the time of the game waited for them, and they told some states apart by the names of the drawn pictures, so scores describe the programs.

| | Get Off My Line! | Who Put Me in Reverse? | Bless You! |
|---|---|---|---|
| What wins, before round one | Throw the other cat off more often; jump over the wave that comes back. Right | Push the other car into the water. Right; that a caught duck swaps the direction was wrong, the pull costs the duck | Fewer germs at the end. Right, read from the dots; the opening screen does not say it |
| What wins, sure at | 2.4 s, by "+2, Red 2" | 1.0 s, both cars in the water, "+1, +1" | 7.8 s |
| Both can act, first effect | Red 0.4 s, Blue 0.85 s | 2.2 s and 3.2 s in round one, about 0.5 s in round two | Red 0.2 s, Yellow 0.7 s |
| Longest stretch without effect | 1.5 s, hanging; no text says why | about 1.1 s, in the water. No press came with a roof without ducks | about 0.8 s, after a sneeze; walking goes on |
| Round one | Red 2, Blue 50, with a fault in the player's program | 1 : 1, a draw | Red 13, Yellow 35, fewer wins |
| Round two | 0 : 0, a draw; nobody hopped | Red 14, Blue 11 | Red 35, Yellow 13, turned by a changed plan |

**Which one it would start again: "Bless You!".** Its reason: a changed plan turned the result round, the long breath has a visible price and a visible gain (5 germs against 1), and both could act all the time. It adds that the order may have helped: "Bless You!" came last, when its programs were better, and "Get Off My Line!" took the faults of the first program. This is an agent's answer. It is kept to be set beside the owner's pick, and it equals the order that the game master gave from the text.

## Bots in the sketches' own rules

200 rounds each, sides exchanged on every second round, `tests/bot-duels.mjs` of each folder, run by the engineers and again by the lead with the same result.

| Pair | Get Off My Line! | Pitch model | Who Put Me in Reverse? | Pitch model |
|---|---|---|---|---|
| Act against Act | 55.5 to 43.0 | 41.5 to 54.5 | 42.5 to 56.0 | 49.5 to 49.5 |
| Act against Wait | 83.0 to 13.0 | 92.0 to 6.0 | 97.5 to 1.5 | 97.5 to 2.0 |

Every lead over "Wait" is far above the limit of 15 points.

## Findings

| No. | Where | What was met | What this drill did |
|---|---|---|---|
| P-1 | `who-put-me-in-reverse/DESIGN.md`, "Start" and "Cars" | A car whose driver presses nothing is in the water after 0.95 s: it starts 130 from the middle and drives straight at 260 per second. The key of the lever works from 0.7 s. In the cold play both cars splashed before the first press had an effect. Two strangers will probably meet the same. | Built as the pitch says; an open point for the owner's play |
| P-2 | `get-off-my-line/` | Two players who jump over every bump score nothing: three rounds of the cold play ended 0 : 0, 1 : 0 and 0 : 0. When one in eight bumps is overlooked at each look, the scores are 19 : 4 and 9 : 10. The bots of the pitch overlook some by their design, so the model did not show it. | Named here; the pitch sheet has no line for two players without a mistake |
| P-3 | `get-off-my-line/` | Why one throw gives 2 points and another 1 is stated on the result screen alone. The change that the second verdict names (2 points for both) would also remove this question. | Open point in `DESIGN.md`, unmeasured |
| P-4 | `who-put-me-in-reverse/src/locales.js`, `tagline` | "One duck swaps who drives backward" was read as: catching a duck swaps the direction. | Left as it is, because no text work belongs to a sketch |
| P-5 | `bless-you/` at `682e3f4` | The opening screen does not say that the fewest germs win. The two new sketches state their goal there. A person who picks by playing meets three texts of unequal help. | Named, so that whoever hands out the three can say one sentence for each |
| P-6 | `templates/game-starter/tests/browser.mjs` | Both engineers name this file as the place where the time went: it is bound to motes, lives, the dash and one player, so a game with other rules rewrites most of it. | Rewritten in each sketch |
| P-7 | `README.md` of both new folders | It describes the starter's sample game, as that of `bless-you/` did at the same depth. | Left; the step of the first playable names no owner for it |
| P-8 | `docs/ggj-2027/SWARM.md`, "The reading" | A page of 20 events held no usage event at 22:05. The newest event of a page of 100 was up to 15 minutes old after a time in which only agents worked, and a new one came with the lead's next call. | Page of 100, then a further page with `after_id` |
| P-9 | The pitch step | The two unbuilt pitches carry a change that the second verdict names and nobody has measured. A sketch is built before that measurement. | Built from the final text; the change stands under "Open for the first play" |
| P-10 | `scripts/new-game.sh` | It runs only on a branch named after the game, so sketches side by side need one checkout and one local branch each. | Two worktrees under `.scratch/`, both pushed to this branch; the folders never touch each other |

## Proposed wording, for the owners of the files

It counts only when the owner decides, by 17 January, that the jam picks by playing. Lines are those of `main` at `ac5909e`. The number of points for three sketches and the minutes for three at once are estimates from the figures above.

### `.claude/skills/jam-kickoff/SKILL.md`

**Line 78, "The owner picks."**, added at the end of the paragraph:

> At the jam the owner picks by playing. The pitches go to the owner as they do here, and the answer that is asked for at this moment is a veto: any pitch the owner does not want to see built is named within 10 minutes, and one of the five other seeds can take its place after rows b to d. Every pitch that passes and is not vetoed is built as a sketch in step 3. Without an answer the sketches start at once on every pitch that passes, so no minute waits for the owner. The pick itself is made in step 4.

**Line 82, "The pitch ranked next"**, in place of the paragraph:

> - **The pitch ranked next** already plays as a sketch. The owner names it with the pick of step 4. When only one pitch passed, the owner sees the others with their reasons and may name one of them as a second sketch.

**Line 83, "When the owner cannot be reached,"**, in place of the opening sentence:

> - **When the owner cannot be reached,** the sketches of every pitch that passes start as soon as the second verdict stands. A change that the second verdict names stands in the `DESIGN.md` of its sketch as an open point and is measured after the pick.

**Line 85, step 2**, added after "in a folder named by the game id.":

> When the jam picks by playing, each sketch gets a checkout and a local branch of its own (`git worktree add -b <slug> .scratch/<slug> HEAD`), because `scripts/new-game.sh` runs only on the branch with the name of the game. You write a short `DESIGN.md` for each from the final text of its pitch: the sentence, the brief, the whole table of the rule, the hands of the bots, the scope and the open points.

**Line 93, step 3**, added after the opening sentence:

> When the jam picks by playing, launch one `gameplay-engineer` for each sketch in one message, with one common brief (`docs/ggj-2027/practice-2026-12-26/brief-sketch.md` is the example), a plan of 40 minutes and a limit of 55. The depth is the full rule in plain shapes with a round from title to restart. Look, sound and text beyond the starter's own begin after the pick, and so do the stances of `art-director` and the head of `WAVES.md`. A sketch costs about 7 points of the 5-hour window: three start at a reading of 50% or less, two at 60% or less, and above that the pitch in first place is built alone. You run the full check of each sketch when its engineer has reported. A sketch that does not pass 60 minutes after the launch is left out of the pick, with its reason.

**Line 111, step 4**, in place of the first two sentences:

> When the jam picks by playing, give the owner one page with all sketches that pass the full check, each with its one sentence. The owner plays two rounds of each with a second person, in an order that the owner chooses, and answers two questions: which one do the two of you start again without being asked, and which one is next. The pick is gate 4 for the picked sketch. The two others stay on their branches as they are.

**Step 4, "When the owner does not answer,"**, added after its first sentence:

> When the jam picks by playing, the 15 minutes count from the page with the sketches, and the sketch of the pitch in first place is taken.

### `docs/ggj-2027/PLAYBOOK.md`

| Line | Row | Wording |
|---|---|---|
| 55 | 0–1 | Goal, in place of "and the owner's pick within 10 minutes after that": "and the owner's veto within 10 minutes after that". In place of "**The owner picks any one of them.**": "**The owner strikes out what should not be built; every other pitch that passes becomes a sketch.**" Exit test, in place of "and the owner's pick": "and the owner's veto, or the note that none came" |
| 56 | 1–2 | Goal: "One scaffold and one engineer for each sketch, side by side, the full rule in plain shapes." Exit test: "Up to three sketches, each on a commit on which every step of `npm run check` passes, by hour 2 (measured on 26 December 2026: 37 minutes for two side by side)" |
| 57 | 2–6 | Goal: "**The pick by playing**: two rounds of each sketch with a second person at the site. Then the first playable of the picked one: start → play → lose or win → restart. The producer opens `WAVES.md`. The art director prepares three look stances on one page." Exit test, added: "The owner's pick and the sketch named next. Gate 4 for the picked one." |
| 58 | 6–8 | In place of "A "no" returns the work to the grey-box at this point, with the pitch ranked next": "A "no" returns the work to the sketch named next, which already plays" |

### `docs/jam-readiness-2026-12-23/PLAN.md`, line 55, row Q20

> | Q20 | The opening drill on two past themes: from the draw to every pitch that passes as a plain round, up to three for each theme, side by side. | Practice lead | a checkpoint branch | 20 January | 20 January | 180 minutes or less for both themes one after the other, and for each theme: at least two sketches that pass the full check within 90 minutes of the theme, and at most 35 points of a 5-hour window. Measured on 26 December: 29 minutes and 9 points for the pitches, 37 minutes and 14 points for two sketches side by side. Three at once are unmeasured, and this drill measures them. It gives no evidence on the quality of the ideas. | B, E |

Both themes together may take up to 70 points, so the drill starts with a reading of 5% or less, or its second theme begins in the next window.

## What waits for people

- The owner's play of the three with a second person, two rounds each, after 31 December. The order in which they are played may change the answer, so it is written down.
- For each sketch one question. "Bless You!": when you were sneezed at from behind, could you still do something? "Get Off My Line!": did you ever hop over your own echo on purpose? "Who Put Me in Reverse?": with no duck on your roof, did you hunt one with pleasure, or did you wait for your key?
- The gates 1 to 6 of all three read "not tested".

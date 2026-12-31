# Restart note of the starter workshop, 30 December 2026

The starter workshop owns `templates/game-starter/`, the looks in it included, and the scripts `scripts/new-game.sh`, `scripts/export-development.sh` and `scripts/write-build-manifest.py`. By the lead's order of 28 December it also reviews and repairs the pull requests #95 and #97. This folder lets another session go on with its work. It stays on the branch `checkpoint/starter-workshop-state-2026-12-27`.

Every finished piece of work is on the remote. The container of the workshop holds no stash and no branch with commits that are missing on the remote.

## State

| Work | Branch and commit | State |
|---|---|---|
| Starter of 2 January 2027 | `main`, merge commit `31681b24ca26c2ef42893f80c7809dd05e2fd032` (pull request #134) | Merged on 30 December. In a fresh clone it passed the quick check and the full check with both modes and with two players alone, and the sample file for the table opened, started a round for two and saved its log (automated demo QA by an agent). The lead confirmed on 30 December that rehearsal 2 runs from it. The starter stays as it is until the pair has played, except for a repair from the owner's laptop check. |
| Start of every sound, by the lead's order of 29 December | `fix/starter-sound-start-2026-12-29` at `ae8104416f74a6b6efac72586d91076253f7b415` (pull request #134) | Tone.js throws an error when an instrument with one voice starts twice at one moment of the audio clock. `triggerNoise` and `triggerInTime` in `src/sounds.js` keep every start later than the last one, and `tests/sound-browser.mjs` checks it in a running `AudioContext`. The new checks stop on the sounds of `main` in 20 of 20 runs and in 0 of 20 with the repair, and the full check passed twice in a row on this commit (automated demo QA by an agent; `.scratch/check-commit.sh` in the worktree `starter-sound-start`). Reviewed as "ready" at this commit and merged on 30 December, 04:29 UTC, as `31681b24ca26c2ef42893f80c7809dd05e2fd032`. In a fresh clone that commit passed the quick check and the full check as a new game, the full check with two players as its one mode, and its sample file starts a round for two from its file address (`check-named-commit.sh`, automated demo QA by an agent). The lead has the id, and the routine queue names it as the starter of 2 January in `docs/ggj-2027/REHEARSAL-2.md`. |
| Stage build (Q7 to Q9) | `plan/starter-demo-build-2026-12-23` at `cb0dad0a3e70ca84a68c11bbc267e91fd611319a` (draft pull request #105) | It holds `main` at `71397a7`. Reviewed as "ready" at that commit on 29 December, with no finding. The full series passed on it the same day, and the description of #105 holds its numbers (automated demo QA by an agent). |
| Credits in the submission sheets | `plan/credits-in-readme-2026-12-26` at `86090c078f6d1bb122414035f0f7fc033cc86ce2` (pull request #95) | It holds `main` at `71397a7`. Reviewed as "ready" at that commit. |
| Credits in the playbook, rule 10 | `plan/credits-rule-2026-12-26` at `ce0ea6edbe38b73a15bb7528d503a3290fd27365` (pull request #97) | It holds `main` at `71397a7`. Reviewed as "ready" at that commit. |

## Next, in this order

1. **The owner's laptop check**, at the owner's sitting by 31 December, goes first when it comes. Its log was made on `ecda013`. A repair from it is on `main` before the day ends; its merge commit passes `check-named-commit.sh` in a new folder, and its id goes to the lead and the rehearsal desk.
2. **By 4 January** the rehearsal desk gets `CHANGED-KEYS.md`. On 7 January the owner checks the whole kit on the laptop with the stage build: both gamepads, the USB keyboard, a screen with its cable or adapter, and the sound.
3. **3 January 2027, from 03:30 UTC**, by the lead's message of 31 December, 16:15 UTC. The workshop makes no call on 1 and 2 January, so that the rehearsal has the account's 5-hour window to itself. `main` of 3 January goes into the branches of #105, #95 and #97 with a merge commit each. In #105 the new starts of the sounds join its own changes of `src/sounds.js`, `tests/sound-browser.mjs` and `README.md` by hand, and its own sounds and its faster music pass the new check. Each iteration gets its checks and its review: the full series (`stage-series/`, about 33 minutes) for #105, the descriptions with the new numbers, the scope classifier with `--since` the commits in the table, one review for each, the verdict as a comment. #105 stays a draft until the lead asks for its merge. Two sentences of the section "The checks in a game with other rules" in the starter's `README.md` get more exact words in this iteration: the seven files are browser checks, beside the unit tests that `scripts/new-game.sh` names; and a dash comes in the same step after a key or a gamepad button, and within 600 game frames after a tap or a second finger. The section "Open" in the description of #97 then says that the maker's licence stands in the section and in the step. `main` stands at `534d510` until the pair has played; pull request #139 brought two rules that meet these branches, cards T-35 (a file is changed with the editing tools alone) and T-36 (the evidence that a round can be won is a route played in the real file). The three verdicts read "ready" by 3 January, 15:00 UTC, the lead gets one message of at most ten lines, and merges after it on that day. Until 3 January, 03:30 UTC, nothing runs for these branches. The findings of Practice 6 stand in `docs/jam-readiness-2026-12-23/PLAN.md` on `main` under "What Practice 6 measured"; those on the starter are repaired by 12 January. A scheduled task wakes the workshop on 3 January at 03:30 UTC.
4. **3 January, after the pair has played**: what 2 January brought goes into the stage build, then the lead merges #105 at the workshop's request, and #95 and #97 after it. The workshop then reads both looks again on a projected picture. The state of the looks stands in `docs/jam-readiness-2026-12-22/LOOK.md`.
5. **The pull request after the stage build**, by the lead's messages of 28 December:
   - `templates/game-starter/WAVES.md`, lines 5 and 40: the start of a wave in hours of the run, counted from hour 0:00, the minute in which the owner's message with the theme arrives. `producer.md` and `/checkpoint` on `main` hold the same rule.
   - Touches beside the picture: at 844 x 390 with touch, taps at x 30 and x 820 on the title screen and in a round of a starter game that fills the window. The first step finds out what the starter does with the bands beside its own picture. The repair passes a check that taps in both bands and sees the title start and a player move; after it a real phone in a person's hand confirms it. The reading comes from a page with games in a frame: `jam-readiness-2026-12-22/PLAY-SHELF-VISIT-2026-12-28.txt` on the branch `ccr-b5f9f96b-8jmijd`.
6. **4 to 8 January (Q15)**: at most four repairs that the pair names, each with a check that fails on the commit the pair played; the stage build carried by hand into the game of rehearsal 3; one commit named for 9 January by the evening of the 8th. The first new package of these days is a count board across rounds (`CLAUDE.md` on `main`). One exists on the branch `now-you-run`, in `now-you-run/src/tally.js` and `now-you-run/src/scenes/tally-line.js`; it is read before the board of the starter is designed.
7. **By 12 January**, four findings from the build of `open-after-ten` that the lead handed over on 29 December:
   - A sound that picks a random variant needs many renderings before its pitch is compared: with 15 the check failed once in about nine runs, with 101 it passed in all 11 runs.
   - A gamepad could not pause the game; in that game button 9 pauses now.
   - The browser suites assume two players and a score. A game for one player with a ledger had to rewrite most of `browser.mjs`.
   - One passed full check did not prove a commit: `36c0a7d` passed and failed five minutes later. Two runs before a file goes to a table took under eight minutes.

   Findings from the build of Now YOU Run! (branch `now-you-run` at `de22177c`), handed over by the lead on 29 December:
   - Points on the field fade by the clock of the machine while the checks move the clock of the game: a check read a "+1" after it had faded and failed once. That build records the words at every step. The suites of the starter are searched for the same pattern, together with F-19 below.
   - A sound that is measured close to its limit fails by chance: a gap in pitch read 1.49 against a limit of 1.5. That build made the gap wider and takes 15 measurements.
   - A lesson on the screen needs a role when the players have different goals: a hint for the hunted player went to the hunter.
   - The clock of a round runs on in the starter when the window loses the keyboard; that build pauses.
   - That build asks for half a second of rest before a press leaves the result screen.

   Findings from the build of Lift Your End! (branch `lift-your-end` at `1b23ef39`, `lift-your-end/FINDINGS.md`), handed over by the lead on 30 December:
   - F-6: both figures stood without heads while 80 unit tests and 1,077 contrast readings passed, because the browser leaves out a line of one point. The look check of the starter reads pixels at named points of each figure.
   - F-3: the model of a rule is written as the real `step(state, inputs, seconds)` with its tuning in one object; the first playable round then stood 13 minutes after its row began.
   - F-8: a second cold play of 11 minutes belongs after the repairs of the first.

   Findings from the routine queue, handed over on 30 December:
   - No screen names the key 0, which saves the session log. In the starter it stands in `SAVE_CODES` of `src/session-log.js` and in `README.md`. The second cold plays of all three demos met this.
   - The head of `tests/sound-render.js` gets a sentence on the two clocks: `Tone.Offline` puts the live context back before it renders, so `Tone.immediate()` in a callback reads the clock of the page, and music that compares its notes with it measures as silent. `src/sounds.js` reads the clock of the instrument (`synth.immediate()`), and `tests/sound-browser.mjs` stops when the measured music makes no sound. The lesson is card T-34 in `docs/knowledge/team-craft.md`, which reaches `main` with the routine queue's pull request before the freeze.

   For the pair of 2 January to name or leave: a key held through a pause does nothing afterwards. The starter does this on purpose and a check asks for it; a cold play by an agent called it a defect. It stays until a person's hands say otherwise.

   And two findings of Practice 6 (`docs/jam-readiness-2026-12-23/PLAN.md` on `main`, "What Practice 6 measured"):
   - F-14: the sample card in `templates/game-starter/WAVES.md` names `tests/browser.mjs` for the row of a new look.
   - F-19: the comment of `takeOverTime` in `tests/page.mjs` names Phaser's tweens, which follow the clock of the machine, and a check reads a fading text in the step in which it appears.
8. No new feature package starts before a person has played on 2 January, and none from 9 January on. The looks are read once more on 10 January. Repairs named by a person's reading until 20 January, the named commit of the jam on 21 January, no change after 22 January. No work on 1 and 2 January.

## Files in this folder

The scripts hold absolute paths of the workshop's container (`/home/user/IndiaGames/.scratch/...`). In another container the paths at their top are adapted, and each script goes into `templates/game-starter/.scratch/` of the checkout it reads.

| File | Use |
|---|---|
| `CHANGED-KEYS.md` | The keys and buttons that the stage build changes, for the rehearsal desk |
| `main-series/check-series.sh` | The full series for a change that goes to `main`: three mode settings, both looks, a suite that stops, a new game with its export, the checks of the repository |
| `main-series/check-modes.sh` | The full check with three mode settings and the checks of the repository |
| `main-series/check-named-commit.sh`, `main-series/open-sample.mjs` | The check of a named commit in a fresh clone, and the sample file opened and played for two |
| `main-series/only-solo.js`, `main-series/only-duo.js` | `src/modes.js` of `main` with one mode offered |
| `look-index/` | `src/looks/index.js` with Slant or House lights as the look of the game |
| `stage-series/check-everything.sh` | The full series of the stage build; it calls `check-stage-4.sh`, `check-copies.sh`, `scaffold-and-export.sh`, `measure-at-head.sh` and `check-licence-at-head.sh` |
| `stage-series/check-after-series.sh` | The twelve look checks with an altered drawing order (`check-raised.sh`, `order-hook.mjs`) and the full check on one processor core, about 25 minutes. It runs again when a look, the drawing order or the look check changes |
| `sound-check/check-head.sh` | The figures of pull request #134: the new sound checks 20 times on the old and on the repaired sounds and two full checks (`check-commit.sh`, `check-live.mjs`), the same checks on one processor beside the other suites (`pause-loaded.sh`, `pause.mjs`), and a clock of the audio device that stops (`stand.mjs`, `stand-page.js`). The old sounds come from a second checkout at `692c394` |
| `sound-check/race.mjs`, `sound-check/silence.mjs` | Four dashes in a row at 2000 moments chosen by chance (with `race-page.js`), and the measured loudness of silence and of the music |

The series of the stage build also needs a drawing `mote.png`, a recording `over.mp3` and a `README.md` with their lines in the Credits. The commands in `src/assets/README.md` of the stage build make such files from any photo and any recording.

## Rules in force for this work

- One agent at a time, by the lead's order of 29 December. A commit and a push after every step. No new agent from 75% of the 5-hour window.
- Every command that runs npm, a browser or the Python tests gets `TMPDIR` as an absolute folder under `.scratch/` of the main checkout, without `..` and under 60 characters. `CLAUDE.md` on `main` has the line.
- No 3D library enters the starter. The files name the owner's site as "the owner's site" and give no timetable of it.
- The lead merges. News about the starter goes through the lead.

Local on purpose, under `.scratch/`:

- the logs, build copies and review folders, which are results of checks and can be made again; the verdicts stand as comments on the pull requests;
- the clones with a scaffolded `probe-game` in one or two commits, made by `scripts/new-game.sh` for a check of the scripts;
- four checkouts with a deliberate change for one check: `starter-solo` and `starter-duo` (one mode offered), `starter-before` (one added sound call that a check has to find), `lovely-before` (trial forms of the layout check in a copy of a practice game; the finished form is `tests/layout-browser.mjs` of the stage build);
- `starter-sound` at `1dd02b0`, an earlier state of `7edbb6d`, which is on `main`;
- five checkouts with copies of test files that were measured on older games or an older starter: `lawn-before-size`, `lawn-measured`, `practice-late`, `starter-old` and `starter-sound-main`. The finished forms of these files are on `main` or in the stage build.

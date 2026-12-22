# Rehearsal 1: map of With Interest

Refs read: `origin/with-interest` at `c86d37a`, `origin/main` at `d91dcb8`, `origin/plan/swarm-layer-2026-12-17` at `be2b2fc` (open draft, pull request 47). Written on 22 December 2026 by a reader agent.

Source marks used below:

- `CP:n` is `with-interest/CHECKPOINT.md` line n at `origin/with-interest`. `CP@<commit>` is the same file at an earlier commit.
- `D:n` is `with-interest/DESIGN.md` line n at `origin/with-interest`.
- "log" is a file under `/home/user/IndiaGames/.scratch/`. These files are git-ignored and exist only on this machine. Durations of logs are the difference between creation time and last write (`stat -c '%w %y'`).
- "ran" is a command of this reader. The logs are `.scratch/jam-readiness/rehearsal-1-measure.log` and `rehearsal-1-bots-quiet.log`.
- "inferred" marks a conclusion that nobody has read or run directly.

## 1. Timeline from the theme to the checked build

All times are UTC. Four stretches of work, about 105 minutes in all (`CP:76`): 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26, 04:56 to 05:33.

| When | Step | Duration | Source |
|---|---|---|---|
| 4 Dec | Theme "Borrowed" drawn, three pitches written | Not recorded | `docs/ggj-2027/REHEARSAL-1.md:6-7` on main |
| 4 Dec to 14 Dec 04:27 | The pick waited for the study of the jam | 10 days | `docs/ggj-2027/README.md:14` on main; `CP:76` |
| 14 Dec 04:27 to 04:31:40 | Branch, scaffold, 8 unit tests, build, 13 browser checks | Under 5 min | `CP:76`; commit `935114f` |
| 04:31 to 04:36 | Designer and engineer start; the 5-hour allowance runs out | 5 min | `CP@2b7dd09`, "Rehearsal clock" and "Lesson already visible". The designer's model files carry times up to 04:45:29 (log `with-interest-designer/`), so this agent ran past the recorded stop |
| 04:36 to 16:26 | Waiting for the usage reset and the word to continue | 11 h 50 min | `CP:76` |
| 16:26 to 16:30:41 | Design record committed | 5 min of this stretch | commit `4351bad` |
| 16:26 to 16:53:02 | Borrow rule complete: 12 unit tests and 19 browser checks pass on the game code; bot steering rewritten afterwards | 27 min | commit `6e230e5`; `CP@8b26ae0`, "Changed and unchecked" |
| 16:55 to 23:57 | Waiting for the reset | 7 h 02 min | `CP:76` |
| 23:57 to 00:03:59 | Frame focus repaired and checked. This is the opening full pass of `npm run check` (21 browser checks) | 7 min | commit `4dffba5`; log `with-interest-engineer/logs/check-1.log` |
| 00:04 to 00:14:20 | Cause of the clock drift measured in five runs, bots set to one round at a time, table 1 (opening values) | 10 min | commit `806114b`; logs `drift-*.log`, `bots-opening-seeds-1-2-3.log` |
| 00:14:32 to 00:20:59 | Tuning round 1 (interest step 105, maximum 530, loan 2 s): table 2, then `npm run check` | 6 min 27 s | commit `c20a674`; logs `bots-round1-*`, `check-2-round1.log` |
| 00:21:09 to 00:25:54 | Tuning round 2 (mote score in a loan × 2 to × 1.5): table 3 completed. The workflow was stopped at 00:26, before the agent recorded it | 4 min 45 s | log `bots-round2-seeds-1-2-3.log`; commit `6827bf1`; `CP@462179f` |
| 00:26 to 04:56 | Waiting for the reset | 4 h 30 min | `CP:76` |
| 04:56 to 05:04:47 | Verification on a smaller model: check, bots, record | 9 min | commit `715e770` |
| 05:05 | **First build the owner can play, published as a private page** | | `CP:76` |
| 05:05:29 to 05:15:39 | Feel pass: price number, trail, last-second warning, five sounds, 3 further browser checks | At most 10 min | commits `ccb76ca`, `b20f826`; logs `feel-pass/check-1.log`, `check-2.log` |
| 05:16 | Build with the feel pass published | 1 min | `CP:76`; commit `63310c4` |

Measures from this table:

| Measure | Value |
|---|---|
| Pick to first playable for the owner, by the clock | 24 h 38 min |
| Of that, time spent waiting on the usage allowance | 23 h 22 min |
| Of that, working time | 76 min |
| Working time to a state that passes the full check | 45 min (00:03:59) |
| Working time to the build with the feel pass | about 87 min |

Parts of the planned pipeline with no record of a run on this game. `REHEARSAL-1.md:5` on main lists "pitch, scaffold, grey-box, owner plays, parallel build, checks", and the README (line 62) says "from pitch to a checked build":

- The owner's play (`CP:42`, `CP:51`). It has been the next step since 15 December.
- The parallel build of `/jam-kickoff` step 5. One engineer wrote rules, art, sounds and texts (`git show --stat 01c2b90`: `art.js`, `locales.js`, `sounds.js`, `rules.js`, `play-scene.js` in one commit). No artist, audio, writer or art-director run is recorded.
- `/playtest` with a cold play by `playtester`: `DESIGN.md` "Evidence" (D:104-126) names only `npm run check` and `npm run bots`.
- `/jam-ship`, an export and a submission package: `git ls-tree origin/main development/` lists the four dashboard games only.

## 2. Where agents went wrong and what it cost

| Error | Cost | Source |
|---|---|---|
| Three agents in parallel on broad briefs, beside a lead with a long history | One allowance used in about nine minutes and 80% of the next in twenty-five; 23 h 22 min of waiting in total | `CP@2b7dd09`, "Lesson already visible"; `CP:61-62` |
| **The result of tuning round 2 was lost, and four records state the wrong tuning.** `src/tuning.js:19` has `moteScoreMultiplier: 1.5` since `6827bf1` (00:22 on 15 December). The table in `DESIGN.md` (D:111-121) was therefore measured at × 1.5. "Tuning in force" (D:123) leaves the number out; `CP:55` and card G-5 (`docs/knowledge/game-design.md:13` on main) name "× 2 to × 1.5" as the next change; the game's `README.md:38` says "motes score double" | For seven days the checkpoint has listed, as the step after the owner's play, a change that is already in the build the owner has. Card G-5 on main draws its advice from it. The designer's rule book has no further step for this case (D:58, D:96-98) | `git log -L15,24:with-interest/src/tuning.js origin/with-interest`; `git diff --stat 6827bf1 462179f` shows that only `CHECKPOINT.md` changed |
| Work in progress was saved with a reused commit message. `6827bf1` says "The browser suite still holds the starter's checks and has not been run on this state"; its content is one changed tuning number | It hid the × 1.5 change from the lead (inferred) | `git show 6827bf1` |
| Bots written to play several rounds in parallel, up to six pages | Frame rate 18 to 23 with six pages; `npm run bots` stopped on its own clock check; no table in the second stretch; about 10 min of measurement in the third | `CP@8b26ae0`; commit `806114b` |
| First bot steering was too weak: the never-borrow bot was caught on all three seeds | Steering rewritten to a 1.2-second forecast (`tests/bot.mjs:148-226`); the full check was open again at the stop | `CP@8b26ae0`, step 4 |
| Table read as if the same seed gave the same round. It does not (part 3) | A reading from three seeds moves between ratios 1.18 and 1.66 on identical code | part 3 |
| The game was scaffolded from a starter whose review findings were open: keyboard focus in a frame, mute control, reduced motion, sizes, missing text keys | Focus was repaired twice, once in each place. The other four are still missing in this game | game `README.md:69`; commits `4dffba5`, `f6fb7d6` |
| `DESIGN.md` Must item 4 says 3 seconds, the game has 2 | Open since 15 December, still listed as unchecked | D:30; `CP:43` |
| A commit message was written through a heredoc on `toms_notebook`, which `AGENTS.md` forbids | Every brief since names `git commit -F` | `CP:47` |

## 3. Measured iteration speeds

| What | Time | Source |
|---|---|---|
| `npm ci` | 4.2 s | ran |
| `npm test`, 12 unit tests | 0.23 s | ran |
| `npm run build` | 0.9 s | ran |
| `npm run test:browser`, 24 checks | 50.5 s | ran, load average 3 |
| `npm run check` of this game, four runs of 15 December | 60, 59, 64 and 52 s | logs `check-1`, `check-2-round1`, `feel-pass/check-1`, `check-2` |
| `npm run bots`, six rounds | 286, 286 and 286 s on 15 December; 287 s | logs `bots-*`; ran |
| One bot round | 47 to 48 s for a 45 s round | logs `drift-*` |
| Tuning change to change measured and checked | 6 min 27 s, of which 5 min 45 s is running time | part 1 |
| Tuning change to `npm run check` only | about 1 min | logs above |
| Feel pass of five features, change to checked build | at most 10 min | part 1 |
| Checked build to published page | 1 min | part 1 |
| Starter `npm run check` with 31 browser checks (15 December) | 86 to 90 s | logs `starter-fixes/runs/check-1..3.log` |
| Starter `npm run check` with 48 browser checks (20 December), machine otherwise quiet | 147 to 157 s | logs `starter-ten-run-1..5.log` |
| The same beside two other browser suites | 166 to 191 s | logs `starter-ten-run-6..10.log` |

A new game now begins with a check of about two and a half minutes; the check of With Interest takes about one minute.

Usage speeds (`CP:58-70`): two agents on broad briefs take a 5-hour window from 2% to 84% in 29 min; six narrow briefs one at a time take 27 points in 37 min; about thirty agents with clock limits, at most five at once, take 74 points in 3 h 30 min; a call of a lead in a long conversation costs about 2 points.

**The bots on a busy machine.** Two runs of `npm run bots` while other agents used the 4 cores stopped on the clock assertion in the opening round after 52 s each: the game clock was 1.59 s and 0.67 s behind (load average 4.2 and 11.9). The third, started at load 1.46, passed with -0.16 to 0.10 s at 55 to 59 frames per second. In a parallel wave the bots give no table. Under the same load the starter's own suite of another reader ended in a `TimeoutError` (log `jam-readiness/starter-check.log`, `browser.mjs:918`).

**Repeatability.** Three runs of seeds 1, 2, 3 on identical rules and tuning (`git diff` between `6827bf1` and `715e770` touches documents only; the later feel pass changes `tuning.js` by the two warning numbers):

| Run | Always-borrow average | Never-borrow average | Ratio | Source |
|---|---|---|---|---|
| 15 Dec 00:25 | 528.3 | 446.7 | 1.18 | log `bots-round2-seeds-1-2-3.log`, recorded in no committed file |
| 15 Dec 05:04 | 1000.0 | 603.3 | 1.66 | D:119-120 |
| 22 Dec 02:36 | 703.3 | 476.7 | 1.48 | ran |

One seed alone moved from 365 to 690 (always, seed 3). The order of the two policies held in all three runs; the size of the gap did not. The likely cause is that the bot decides every 50 ms of real time through the page (`tests/bot.mjs:9`, `:255`), so its key presses meet different frames each time (inferred).

**What the tables agree on.** Every bot round of the five tables survived 45.0 s. In fifteen always-borrow rounds the marked shades took two lives in total (one on seed 3 of the 00:25 run, one on seed 3 of the 05:04 run). Both came at the tuning in force; at the opening values and after round 1 the marked shades took none.

**The designer's model outside the browser.** `.scratch/with-interest-designer/model.mjs` (319 lines, 12,825 bytes, committed nowhere) plays 45 s rounds in Node with a fixed frame time. Ran: 300 seeds × 6 policies × 2 variants, 3,600 rounds, in 8.4 s. It repeats exactly for a seed. With the tuning in force: never 622, always 1036 (ratio 1.67), "rescue only" 1072, "borrow half the time" 808. It differs from the game on survival: its simpler steering is caught in 97% of always-borrow rounds. Its use is direction and noise; evidence class: agent model.

## 4. Lessons, and where each has arrived

"Main" is `origin/main`. The draft is pull request 47, which is open.

| Lesson | Recorded in | On main beyond the card | Verdict |
|---|---|---|---|
| T-1 narrow briefs | `team-craft.md:9` | `/pr-review` only: "The brief names files and commands." `PLAYBOOK.md:70` asks for "one task on its own files with an exit test". `/jam-kickoff` step 5 (line 23 of its file) still says "launch in one message" five agents. No agent definition mentions it | Partly. Draft: `SWARM.md:40` |
| T-2 the smaller model draws on the same allowance | `team-craft.md:10` | Nothing in the playbook, the starter or an agent definition | Card only. Draft: tiers in `SWARM.md:46-56` |
| T-3 commit after each step that passes | `team-craft.md:11` | `PLAYBOOK.md:52` "Commit whenever it works"; `gameplay-engineer.md:35` "Commit coherent steps on the game branch and push normally" | Arrived for the engineer; the other makers' definitions say nothing |
| T-4 keyboard focus in a frame | `team-craft.md:12` | `templates/game-starter/src/main.js:31` `autoFocus: false`, `:39` `mouse: { preventDefaultDown: false }`; `README.md:61`; a frame check per mode | Arrived in the starter |
| T-5 builds from committed files | `team-craft.md:13` | `scripts/export-development.sh:3` and `:41` use `git archive` | Arrived in the script |
| T-6 bots one round at a time, with a clock check | `team-craft.md:14` | The starter has no bot runner and no `bots` script (`package.json`); its suite has no clock check (search for "drift", "panicMax": no result) | Card only |
| T-7 a review follows the iteration | `team-craft.md:15` | `/pr-review` steps 2 to 5; `independent-reviewer.md`, "Scope of a review" | Arrived |
| G-5 a borrowed power needs a price that binds | `game-design.md:13` | Its "next change" is already in the build (part 2) | Card needs a rewrite |
| G-6 compare the extreme values before code | `game-design.md:14` | `game-master.md:20` "the arithmetic of any rule with a price (the extreme values of both sides)" | Arrived in one agent definition; `/jam-kickoff` never calls `game-master` |
| A fresh lead session for each game or phase, one or two agents at a time, checkpoints committed before each launch | `CP@2b7dd09`; `CP:69`, `CP:72` | Nothing | Missing. Draft: `SWARM.md:75` |
| Clock limits in briefs, one checkout per agent, hand-over through files or commit subjects | `CP:70` | Nothing (search for "clock limit", "own checkout": no result in `.claude`, `docs/ggj-2027`, `docs/knowledge`) | Missing. Draft: `SWARM.md:41` holds the checkout part |
| Commit messages through a file (`git commit -F`) | `CP:47` | `gameplay-engineer.md:21` forbids heredocs for code; nothing on commit messages | Missing |
| Stop starting agents at 75%, stop agents at 88% | `docs/polish-sprint-2026-12-16/PLAN.md:56` on main | A sprint plan only; not in the playbook | Draft: `SWARM.md:64-65` |
| Write the reading of the riskiest assumption and its next numbers before the run | Practised in D:71-102, recorded as a lesson nowhere | `game-designer.md` asks for a bot run on tuning (line 33) and has no reading table | Missing |
| The four pitch questions | `RESEARCH.md` | `/jam-kickoff` step 1 | Arrived |
| Iteration speed and "Lessons" in the game's design record | D:128-139 are blank | `docs/ggj-2027/README.md:51-53,68` asks for both after each rehearsal; the only step that collects them is the closing line of `/jam-ship`, which did not run | The loop did not close; the figures in part 3 fill it |

`CP:54` lists "team-craft cards for the lessons of 20 December" as waiting for pull request 47.

## 5. What With Interest has that the starter lacks

| Asset | Path on `origin/with-interest` | Size | What a new game gains | What to change |
|---|---|---|---|---|
| Bot as a module | `with-interest/tests/bot.mjs` | 258 lines, 11,265 bytes | `readRound` (state, clock and frame read in one frame), `keyHolder`, `playRound(page, policy, inspect)` with a hook on each tick, used by both the browser suite and the bot table. The starter holds a simpler bot inline (`tests/browser.mjs:644-656`) for player 1 only | Two players: two key sets and one policy per player |
| Forecast steering | same file, lines 148-241 | about 95 lines | Rates 9 moves over 1.2 s with the game's own rule functions; survives 45 s on most rounds | Tied to chasers and pickups |
| Bot table runner | `with-interest/tests/borrow-bots.mjs`, script `bots` | 136 lines, 6,491 bytes | Policies × seeds, one line per round, averages, seeds from the command line, an assert that each lost life is counted once | `COUNTED` and `describe` name this game's numbers |
| Clock and frame-rate check | same file, lines 13-20, 38-52, 63-73 | about 30 lines | Waits for Phaser's `panicMax` frames, skips the opening second, stops at 0.3 s of drift or under 45 frames per second. Reusable as it is | |
| Attribution of each lost life | `tests/bot.mjs:89-113` | 25 lines | Says whether the rule or the background killed the player. This column showed that the debt is almost never collected | The two classes |
| Rule invariants checked on every tick of a full round | `tests/browser.mjs`, `checkShades` and `checkLoanWarning` (lines 107-134), passed to `playRound` at line 342 | 30 lines | A rule is tested over a whole round for the cost of one | The rules |
| A design record with numbers | `DESIGN.md` D:50-102 | 53 lines | Tuning table with "raise when" and "lower when", a reading table written before the run, the next numbers for each reading. The starter's `DESIGN.md` has neither section | Headings into the starter |
| Floating text kept inside the screen on all sides | `src/scenes/play-scene.js`, `keepRiseInView` (lines 494-500) | 7 lines | The starter's `showFloatingText` limits only the top edge, and only with reduced motion | |
| A visible and audible refusal | `refuseLoan`, line 266 | 4 lines | Every press gets an answer | |
| Last-second warning, price number, count marks in rows, trail | `play-scene.js` lines 273-434 | about 160 lines | Patterns for timers and debts, each with a reduced-motion form | Game-specific |
| A sound table with named numbers | `src/sounds.js:14-28`, `LOAN_SOUNDS` | 15 lines | One place for the owner's ear to change | The starter keeps volumes inside `createInstruments` |
| Model outside the browser | `.scratch/with-interest-designer/model.mjs`, `triples.mjs` | 12,825 and 1,988 bytes, uncommitted | 3,600 rounds in 8.4 s, unaffected by load, exact repeat | It copies the rules by hand. Built on the starter's pure `advanceRound`, `startDash`, `pickupMote` and `touchShade` (`src/rules.js:45-100` on main) it could share them (inferred) |

In the other direction the starter has what this game lacks: `controls.js`, `motion.js`, `modes.js`, mute control on every screen, still effects with reduced motion, larger text and targets, text keys that throw, the turn hint, and two players.

## 6. What is still open in the game

Defects and mismatches:

1. Always borrowing beats never borrowing in all five bot tables, also after the last rule of the design record (× 1.5). `DESIGN.md` names no step after it, and the riskiest assumption "Borrowing is a decision" (D:73) stays unsupported by bots.
2. Records to correct: `DESIGN.md:30` (3 s), `DESIGN.md:58` and `:123` (mote factor), `README.md:38` ("score double"), `README.md:50` (21 checks; the build has 24), `CHECKPOINT.md:43,55`, a comment in `src/rules.js:7`, and card G-5 on main.
3. The full round of the browser suite ends in different ways: time up and caught on 15 December (`CP:44`), caught with 11 motes on 22 December (ran, load 3). All pass; the assertion asks only for a score above 0.
4. Missing starter repairs (`README.md:69`): on-screen mute control, reduced motion beyond shake and flash, larger text and targets on a phone, text keys that throw. `src/i18n.js` still has `fallbackLng: 'en'`. P resumes and M is silent in the pause and result scenes (`pause-scene.js`, `over-scene.js` have no M handler).
5. Should items 5 and 6 (D:41-42), the debt and the best score on the result screen, are unbuilt: `over-scene.js` shows score, motes and loans.
6. `DESIGN.md` "Iteration speed" and "Lessons" are blank (D:128-139). `REHEARSAL-1.md` on main ends at the pick and holds no result.

People's part:

- **The owner's play**: two questions, is the borrow verb worth building on and is it fun (`CP:51`). Page: `https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG`, version `1797311792-99b1` (`CP:36`). In the artifact viewer WebGL was unavailable in the agent's check (`CP@b7ddf6b`), so whether it runs well there on the owner's device is unknown.
- **Audio nobody has heard** (`CP:42`): the five loan sounds with their numbers in `src/sounds.js:16-28` (borrow, repay, refuse, warning, interest), beside the starter's start, pickup, hurt, over and music.
- The marks and the trail from two metres, a fluent reader for ja and zh-Hans, physical phones and gamepads, browsers other than Chromium (`README.md:62-68`).

## What this means for the starter and the routines

1. Gap: a bot module, a table runner and the clock check belong in the starter, with one policy per player for two players (part 5, rows 1, 3, 4).
2. Gap: bots in the browser need a quiet machine and 4 min 46 s for six rounds, and vary by a factor of almost two; a fast model in Node on the starter's pure rules answers balance questions during a wave (parts 3 and 5).
3. Gap: the starter's check takes about 150 s, up from one minute here; an engineer in a 48-hour jam needs a short check per change and the full one per commit (part 3).
4. Gap: suites of several agents disturb each other on 4 cores; the wave needs one agent at a time for measuring (part 3).
5. Gap: usage waiting took 23 h 22 min of 24 h 38 min; the usage budget exists only in the open pull request 47 (parts 1 and 4).
6. Gap: a stopped agent's result was lost; a measuring step should write its table and its tuning into the design record by itself, printed from `TUNING` (part 2, row 2).
7. Gap: `DESIGN.md` of the starter needs the tuning table and a reading table written before the run; `/jam-kickoff` step 3 should end with that bot reading (parts 4 and 5).
8. Gap: lessons and iteration speed have no step that collects them unless `/jam-ship` runs (part 4).
9. Gap: the parallel build, cold play, export and submission of the pipeline are unrehearsed (part 1).
10. Asset: from pick to a checked real-time game in 45 to 76 working minutes, with a feel pass in 10 (part 1).

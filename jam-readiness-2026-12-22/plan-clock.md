# Jam readiness, planned from the clock

Written on 22 December 2026. Baseline: `origin/main` at `d91dcb8`, with the starter repairs that are under way and pull request 47 taken as merged. Evidence class of every measurement: automated demo QA by an agent in headless Chromium, 4 processor cores. Marks such as `gates.md` name the maps in `.scratch/jam-readiness/`.

## 1. Backward from hour 6

Gate 4: the owner plays a full round, from start to restart, on a build that passes `npm run check`.

| Hour | What has to be true | What is known |
|---|---|---|
| 6:00 | The owner has finished the round. | No person has played a game made from the starter. |
| 5:45 | The build is published as a private page. | 1 minute (`rehearsal-1.md`, part 3) |
| 5:40 | The full check has passed on that commit. | 145 s today; one of four runs failed on a loaded machine (`starter.md`, part 2) |
| 1:00–5:30 | Scaffold, the verb, two sets of keys, a full round, the test of that round. | Rehearsal 1, one player: 45 working minutes to a build that passes, 76 to a build the owner can play |
| 0:00–1:00 | Theme, three pitches, the pick. | Never timed |

Working time leaves 3 h 44 min of reserve at hour 6. Three things use it up: waiting (23 h 22 min of 24 h 38 min in rehearsal 1), the suite of 1,235 lines in which a new game rewrites six places, and an owner who is away at the moment of a pick.

## 2. Backward from hour 30

Five agents work on one branch. Each one checks before its commit and again after it merges another agent's push. Five pushes bring 9 to 15 checks per wave.

| | Today | After this plan |
|---|---|---|
| Time of one check for an agent | 145 s alone, 166 to 191 s beside two other suites | 10 s alone, 18 s with five at once |
| 15 checks of one wave | 36 minutes, one after another, because suites disturb each other | Under 1 minute in three rounds of five |
| Balance table for six rounds | 287 s on a quiet machine; the same seeds gave ratios from 1.18 to 1.66 | 18 s; the same seed gives the same scores |
| Files of the wave | HUD, effects, input and rules stand in one file of 387 lines, `play-scene.js`, with one writer | Five sets of files for five roles |

## 3. Measured for this plan

Scripts and logs: `.scratch/jam-readiness/plans/clock-probe/`. To repeat a run, unpack `templates/game-starter` from `d91dcb8`, install and build it, and give the folder to the script.

| Question | Result | Log |
|---|---|---|
| Where do the 145 s of the browser suite go? | 107 s wait for five rounds to end: 25.5, 29.0, 11.4, 28.8 and 12.1 s | `suite-times.txt` |
| Can a round be played by advancing the game's own steps? | Yes. The loop is stopped, each call of `game.step` or `game.headlessStep` advances 1/60 s, and two bots press real keys. A round of 30.75 s takes 7 to 8 s with drawing and 1.7 to 2.3 s without | `stepped-step.txt`, `stepped-headless.txt` |
| Does it repeat? | 51 of 51 logged rounds, 17 on each of the seeds 1, 2 and 3, gave 610/540, 690/570 and 550/1100, in both ways of stepping and at a load average above 7 | `stepped-step.txt`, `stepped-headless.txt`, `stepped-loaded-a.txt`, `-b`, `-c`, `five-at-once-5.txt` |
| What does a short check cost (unit tests, build, three stepped rounds for two)? | 10.0 s alone; 17.6 to 18.6 s with five at once, all with the same scores | `five-at-once-5.txt` |
| Can two agents build in one folder? | No. Vite 8.4.1 stops the second one: "Found another Vite build process for this project" | seen in the run above |
| What does a checkout for each agent cost? | 0.1 s for the worktree, 3.7 s for `npm ci`, 30 MB and 230 MB | seen, `git worktree add` and `npm ci` |
| Does a build in one file start by double click? | Yes, with `vite-plugin-singlefile` 2.3.4 (MIT): one `index.html` of 1.7 MB, a round for two to the result, no error | `double-click.txt` |

The stepped rounds also met the sound error of two dashes at once, 0 to 4 page errors per round. The repair under way covers it.

## 4. Work packages

One brief is one agent, one step, one exit test. "R2" is rehearsal 2 on 2 January, "R3" rehearsal 3.

| Id | Package | Gates | Briefs | Waits for | Merged | R2 needs it |
|---|---|---|---|---|---|---|
| C1 | The ten-second check | 4, 3 | 2 | Starter repairs | 26 December | Yes |
| C2 | Files for five roles | 4 | 2 | Starter repairs | 26 December | Yes |
| C3 | Each player is taught and answered | 3, 4 | 4 | C2 | 29 December | Yes |
| C4 | One kit, one game file, one full check | 4 | 2 | C1, C2 | 29 December | Yes |
| C5 | The commands of the night list | 4 | 4 | C3, C4 | 29 December | Yes |
| C6 | Routines that name these commands | 4 | 2 | C5, pull request 47 | 29 December | Yes |
| C7 | Rehearsal 2 on one sheet | 1 to 4 | 2 | Nothing | 26 December | Yes |
| C8 | The wave drill | 4 | 20 | C1 to C6 | Stays on its game branch | Yes |
| C9 | One commit to start the day from | 4 | Up to 5 | C8 | 1 January, 12:00 UTC | Yes |
| C10 | The week after a rehearsal | All six | Up to 5, twice | R2, then R3 | 8 and 16 January | Built from its lessons |
| C11 | The last six hours in one command | 5, 6 | 4 | C9 | 8 January | Can wait |
| C12 | The visitor after the visitor | 6 | 3 | C9 | 8 January | Can wait |

### C1. The ten-second check

- **Goal.** An agent in a wave knows within 20 seconds whether two players can still start, play, finish and restart a round, while four other agents check at the same time.
- **Evidence.** `starter.md`, part 2: no filter, every change waits for the whole run. `rehearsal-1.md`, closing list, items 2 to 4. Part 3 above.
- **Files, all by `gameplay-engineer`.** `tests/kit/stepped-clock.mjs`, `tests/kit/bot.mjs` (key holder, one policy per player), `tests/game.mjs` (what this game is: how to read a round, both policies), `tests/quick.mjs`, `package.json` (`check:quick`). The second brief measures on the small model and writes no file.
- **What the check holds.** Unit tests, build, start with both players' keys held, both players acting in one step, pause and resume, two bots to the result, restart, no page error. No step of it reads the wall clock. It runs the shipped build with real key events. Phaser documents `game.headlessStep` for its headless renderer, so the full check plays seed 1 through `game.step` and through `game.headlessStep` and asks for equal results, and it keeps one full round in real time.
- **Exit test.** `npm run check:quick` passes in at most 15 s alone. Five runs at once, each in its own checkout, pass in at most 30 s each with equal scores on seeds 1, 2 and 3.
- **Owner.** Nothing.

### C2. Files for five roles

- **Goal.** In the same hour one agent changes a rule, one the HUD and the effects, one the sounds, one the words and one the numbers, and no two of them write one file.
- **Evidence.** `play-scene.js` holds input, HUD, effects and rules. `game-artist.md` names "HUD, title and end screens" and owns `src/art.js` alone; the starter's README gives every scene to the engineer. In rehearsal 1 each of the two feature commits (`01c2b90`, `b20f826`) wrote art, sounds, tuning and the scene through one engineer. `defect-classes.md`, closing list, item 6: one event list covers silence, motion and refused presses.
- **Files, all by `gameplay-engineer`, two briefs one after the other.** `src/scenes/round-scene.js` (input of one or two players, clock, pause, end of a round), `src/scenes/play-scene.js` (the sample's rules), `src/events.js` (one table: event, sound, effect, the lesson it completes); then `src/effects.js`, `src/hud.js`, `src/screens.js` (the drawing of title and result), `src/scenes/title-scene.js`, `src/scenes/over-scene.js`, `src/sounds.js` and `src/main.js` (the switch `?music=off`), `README.md` (owners). After the package `effects.js`, `hud.js`, `screens.js` and `art.js` belong to `game-artist`.
- **Exit test.** `npm run check` passes with `tests/browser.mjs` byte-identical to its state before the package, and `npm run check:quick` gives the same scores on seeds 1, 2 and 3 before and after. A search for `playSound(`, `.explode(`, `.shake(` and `.flash(` in `src/scenes/` finds nothing: a scene names an event, and the table gives it sound and motion.
- **Owner.** Nothing.

### C3. Each player is taught and answered

- **Goal.** Each of two strangers sees on their own side which keys move and which key acts, until their own hands have done it. A press that cannot work answers with a sound and a movement.
- **Evidence.** `gates.md`, gate 3: one hint line serves both players, and player 1 removes player 2's lesson. `defect-classes.md`, D6 and D8.
- **Files, one wave of four rows, the opening use of `/jam-wave`.** `gameplay-engineer` ahead: `src/events.js` (the event `refused`), `src/scenes/round-scene.js`, `tests/lessons.mjs`. Then together: `game-artist` `src/hud.js` and `src/effects.js`; `audio-designer` `src/sounds.js`; `writer-localizer` `src/locales.js`.
- **Exit test.** `npm run check:quick` and `node tests/lessons.mjs` pass: player 1 moves and acts, and player 2's lesson still stands; player 2 moves and acts, and it is gone; a press during the cooldown starts one sound and one movement for that player alone; in en, ja and zh-Hans each lesson lies in its player's half, at 46 world px or more, in at most two lines.
- **Owner.** Nothing. The readings and the minutes of this wave are its opening record.

### C4. One kit, one game file, one full check

- **Goal.** For new rules the engineer rewrites one test file, and the lead has the answer on the whole build in 90 seconds, every time.
- **Evidence.** `starter.md`, part 5: the names of the sample stand in six places of `tests/browser.mjs`; part 2: the failure at nine pages at once; part 6: such a failure stops an export. The 107 s of part 3 above.
- **Files, all by `gameplay-engineer`, two briefs one after the other.** `tests/kit/page.mjs`, `input.mjs`, `layout.mjs`, `motion.mjs`, `audio.mjs`; then `tests/browser.mjs`, `tests/game.mjs`, `package.json` (the names of the commands of C5). One round stays in real time; the other four waits run on the stepped clock. `npm run test:browser -- <part>` runs one part.
- **Exit test.** `npm run check` passes ten times out of ten, in at most 90 s each on a quiet machine, and once more beside two running quick checks. The output names each of the 48 present checks. A search for `motes`, `shades` and `dashes` in `tests/kit/` and `tests/browser.mjs` finds nothing.
- **Owner.** Nothing.

### C5. The commands of the night list

- **Goal.** For each kind of work that `/jam-night` names there is one command, so that agents work while the owner sleeps and the owner reads numbers in the morning.
- **Evidence.** The list in step 2 of `/jam-night` against the scripts of the starter (`dev`, `build`, `preview`, `test`, `check`). `rehearsal-1.md`, part 2: the result of a tuning round was lost and four records state the wrong number. `polish-suites.md`, part 2: a copied suite passes on a canvas with nothing measured, and one event list opens 39 kinds of checks.
- **Files, four rows, one file each.**

| Command | File | Agent | What it does |
|---|---|---|---|
| `npm run events` | `tests/events.mjs` | `gameplay-engineer` | Causes each event of `src/events.js` by real input. Each starts a sound and a motion; with reduced motion the still form stands. Every pair of events by both players in one step raises no error |
| `npm run bots -- <seeds>` | `tests/bots.mjs` | `gameplay-engineer` | Plays each pair of policies on each seed and adds the table to `MEASUREMENTS.md`, with the commit and the values of `tuning.js` |
| `npm run layout` | `tests/layout.mjs` | `playtester` | Every scene in three languages at 844 × 390, 1024 × 768, 1280 × 800 and 1920 × 1080: inside the world, text on text, 14 CSS px, 44 CSS px, contrast 4.5 to 1 |
| `npm run frames` | `tests/frames.mjs` | `playtester` | Median, 99th percentile and longest frame gap over a round for two. It stops with a message when the machine is busy |

- **Exit test.** Each command passes on the starter and prints how many events, texts or frames it read, a number above 0. In a scratch copy with one defect of its kind (an event without a sound, one text over another) it stops and names the place. `npm run bots -- 1 2 3 4 5 6 7 8 9 10` finishes in 2 minutes, and a second run beside four quick checks gives the same table.
- **Owner.** Nothing.

### C6. Routines that name these commands

- **Goal.** The lead launches a wave and a night from the card alone, and a stopped wave has its next step in writing.
- **Evidence.** `verdict-comment.md`, entries 3, 12 and 14. `docs/ggj-2027/SWARM.md` on the branch of pull request 47: "No wave and no routine of this file has run in a session."
- **Files.** `producer`: `templates/game-starter/WAVES.md`, `docs/ggj-2027/SWARM.md`. The lead: `.claude/skills/jam-wave/SKILL.md`, `.claude/skills/jam-night/SKILL.md`, `.claude/skills/jam-kickoff/SKILL.md`, `.claude/agents/gameplay-engineer.md`, `.claude/agents/game-artist.md`, `.claude/agents/producer.md`.
- **Content, complete.**
  1. An agent of a wave runs `npm run check:quick` and the command of its row. The lead alone runs `npm run check`, when the reports are in and no agent runs.
  2. A rejected push: fetch, merge, quick check, push.
  3. A failed integration: `git bisect run npm run check:quick` in a detached checkout of the lead names the commit while every branch stays where it is, and the role that owns the file repairs it with a new commit. The owner of the game keeps playing the last commit that passed.
  4. Each night item names its command. `check` and `frames` run with nothing beside them.
  5. The rows of wave 1 carry the file sets of C2, and kickoff names the four files of the grey-box: `rules.js`, `play-scene.js`, `events.js`, `tests/game.mjs`.
  6. The clock line of `WAVES.md` counts the minutes lost, by cause: usage, check, push, owner.
- **Exit test.** `grep -rhoE "npm run [a-z:]+" .claude docs/ggj-2027 templates/game-starter/WAVES.md` lists only names that `npm run` prints in the starter. C8 runs the routines as written.
- **Owner.** Nothing.

### C7. Rehearsal 2 on one sheet

- **Goal.** The owner runs 2 January from one page: the hours, the two or three sentences to say, when to stay silent, and where the exact words go.
- **Evidence.** `gates.md`, part 1: no file gives the scaled hours; part 3: the sheet for gates 1 to 4 is absent.
- **Files.** `producer`: `docs/ggj-2027/REHEARSAL-2.md` with the table of section 6. `playtester`: `docs/ggj-2027/SESSION-SHEET.md`, built on `FACILITATOR.md` and `SESSION.md` of the session pack: the pair plays with no word about the game (gate 3); then the question "Which one word would you give as the theme of this game?" (gate 2); the third person hears the sentence once and says it back (gate 1); fields for start, end, restart, help given, exact words, laughter, agreement to be filmed. No text in the game prints the theme word.
- **Exit test.** A fresh agent that reads the two files alone writes back every hour, every spoken sentence and every field, with nothing left to ask.
- **Owner.** Questions 1, 2 and 4 of section 9.

### C8. The wave drill

- **Goal.** Each stall of a kickoff, a wave and a night has happened once, on a day that costs the owner nothing.
- **Evidence.** `rehearsal-1.md`, part 1: the parallel build and the cold play have no record of a run. No night has run.
- **Content.** A session of its own, on 30 December. The game is the pitch the owner picks in the pitch drill by 29 December, or else the pitch that the game master's check puts highest. `/jam-kickoff` from step 2, two runs of `/jam-wave` with five seats, one `/playtest`, one `/jam-night` with three items in the night to 31 December.
- **Files.** The game's folder on its own branch, each file by its role; `WAVES.md` by `producer`.
- **Exit test.** `npm run check` passes on the last commit. `WAVES.md` shows at most 90 minutes from scaffold to a build that passes, at most 60 minutes from the launch of each wave to its passed integration (on 16 December nine briefs took 58), three night items with their commits or their open state, and the minutes lost by cause.
- **Size.** 20 briefs: kickoff 3, two waves with their cards 12, cold play 1, night 4. At seven points each this takes two usage windows.
- **Owner.** Nothing. A playable link waits for the owner who wants to look in.

### C9. One commit to start the day from

- **Goal.** On 2 January the day starts from a commit on `main` on which the scaffold, the checks and the routines have already run.
- **Evidence.** The record of C8, and `defect-classes.md`, part 3: a repair of the starter does not reach a game that is already scaffolded.
- **Files.** Those behind the stalls of C8 with the most minutes lost, at most five, one writer each by the owners' table; `docs/ggj-2027/SWARM.md` by `producer`, where the measured figures replace the assumed ones; `docs/ggj-2027/REHEARSAL-2.md` by `producer`, with the commit.
- **Exit test.** In a fresh clone `scripts/new-game.sh`, `npm install`, `npm run check:quick` and `npm run check` pass within 3 minutes together. Each repaired stall has a check that fails on the drill's commit and passes on this one. From then until the evening of 2 January the starter and the routines stay unchanged.
- **Owner.** The merge, or the code M1.

### C10. The week after a rehearsal

- **Goal.** A visitor at the site plays past the places where the pair stopped, and the team works past the places where it waited.
- **Evidence.** The "Gates" table, the session sheet and `WAVES.md` of the day. `rehearsal-1.md`, part 4: lessons had no step that collected them.
- **Content.** 3 to 8 January after R2, 11 to 16 January after R3. The list is ordered by gates that stayed open, then by minutes lost, and at most five items are repaired each time. `game-master` writes the cards the same day.
- **Files.** Starter, kit, routines, playbook, knowledge cards, one writer each by the owners' table.
- **Exit test.** Each item has a check or a line of a routine that fails on the day's commit and passes afterwards, and `npm run check` passes.
- **Owner.** Five lines of lessons on the evening of the day.

### C11. The last six hours in one command

- **Goal.** At hour 42 one command turns a committed game into the files the owner uploads, and a judge starts the game by double click.
- **Evidence.** `starter.md`, part 2 (the build does not start by double click) and part 6 (no zip, no source archive, no captures). `gates.md`, part 3, rehearsal 3.
- **Files.** `gameplay-engineer`: `templates/game-starter/vite.config.js` and `package.json` (`vite-plugin-singlefile`), `tests/captures.mjs`. `release-integrator`: `scripts/export-development.sh`, `scripts/package-jam.sh`. `writer-localizer`: `templates/jam-submission/SUBMISSION.md`.
- **Exit test.** `scripts/package-jam.sh <slug>` on a committed game writes the playable zip, the source archive, six captures of real play and the sheet in at most 5 minutes. The unzipped copy, opened by its file address, plays a round for two to the result.
- **Owner.** A practice upload during R3.

### C12. The visitor after the visitor

- **Goal.** Each pair at the booth starts from the title, in the default language and mode, with sound on, by keyboard, by touch or by gamepad.
- **Evidence.** `gates.md`, gate 6 table: the result screen has one exit, and nothing returns to the title. `starter.md`, part 3: a gamepad cannot choose two players, pause or resume.
- **Files.** `gameplay-engineer`: `src/scenes/round-scene.js`, `title-scene.js`, `pause-scene.js`, `over-scene.js`, `src/controls.js` (full screen, gamepad menu), `tests/booth.mjs`. `game-artist`: `src/screens.js`. `writer-localizer`: `src/locales.js`.
- **Exit test.** `node tests/booth.mjs` passes: after 60 s without input the pause and the result screen give way to the title with language, mode and sound reset; one key and one menu line lead from the result to the title; full screen opens by key and by control. `npm run check` passes.
- **Owner.** A round with two gamepads on the laptop of question 4.

## 5. Waves up to 1 January

```mermaid
flowchart LR
    repairs["Starter repairs<br/>under way"] --> C1 & C2
    C1 --> C4
    C2 --> C3 & C4
    C3 --> C5
    C4 --> C5
    pr47["Pull request 47"] --> C6
    C5 --> C6 --> C8 --> C9 --> R2["Rehearsal 2<br/>2 January"]
    C7 --> R2
    R2 --> C10
    R2 --> C11 & C12
```

| Date | Runs together | Closes with |
|---|---|---|
| 23 December | C1 build; C7 hours; C7 session sheet; the step test of assumption 1 | Quick check passes |
| 24 and 25 December | C2, brief one, then brief two; C1 measuring between them | Unchanged suite passes |
| 26 December | Independent review | Merge A: C1, C2, C7 |
| 27 December | C4, brief one, then brief two; C3 engineer row | Ten full checks out of ten |
| 28 December, morning | C3 art, sound and words; C5 `bots`, `layout` | Lessons pass |
| 28 December, afternoon | C5 `events`, `frames` | Four commands pass, and each stops on its defect |
| 29 December | C6 producer row, C6 lead row; independent review | Merge B: C3 to C6 |
| 30 December and the night | C8 | `WAVES.md` of the drill |
| 31 December | C9, up to five rows; independent review | Fresh clone passes |
| 1 January, by 12:00 UTC | Nothing after the merge | Merge C: C9 |

After R2: C10, C11 and C12 run from 3 to 7 January and are merged on 8 January. R3 takes 24 hours, with a night, from Saturday 9 to Sunday 10 January. Its lessons are merged on 16 January, and 18 to 22 January stay frozen.

## 6. The hours of 2 January

The hour of the pair is fixed, and every other hour counts back from it. The pair plays the last commit that passed `npm run check`, whatever stands on the list.

| Clock | Step | Exit |
|---|---|---|
| −1:00 | The lead opens a session for the game and takes the reading. A usage window that opens here ends at 4:00, ahead of wave 2 (inferred; the reading shows the reset) | Reading recorded |
| 0:00–0:40 | One of the seven practice themes by `shuf -n 1`; three pitches, all for two at one device; the game master's check | The owner sends 1, 2 or 3 |
| 0:40–2:10 | Scaffold, `OFFERED_MODES = ['duo']`, grey-box, test file, three look stances | Full check passes |
| 2:10–2:30 | The owner plays a full round and ten minutes more | Gate 4. The owner sends yes or no, a look, a strength |
| 2:30–3:45 | Wave 1. After a "no" these minutes change the verb, and gate 4 is read again at 3:45 | Full check passes |
| 3:45–4:15 | The owner plays; cold play by `playtester` | Repair list |
| 4:15–5:30 | Wave 2 | Full check passes |
| 5:30–6:00 | The owner plays and decides the cuts | Feature freeze at 6:00 |
| 6:00–7:00 | The opening thirty seconds, layout in three languages, defects | Full check passes; `layout` and `events` pass |
| 7:00–7:30 | The laptop: full screen, sound on, notifications off | A round by the owner on that laptop |
| 7:30–8:30 | The pair, then the third person | Gates 3, 2 and 1 in exact words |
| 8:30–9:30 | The owner writes results and five lines of lessons; the cards are written | Records committed |

## 7. Left out on purpose

- **Look modules and a look switch.** The look is picked after gate 4. C2 gives the artist four files of its own for that hour.
- **The full check on GitHub Actions.** Five quick checks run on this machine in 18 s, and workflow files need the owner's own review.
- **A second copy of the rules for a fast model in Node.** A stepped round plays the shipped build 13 to 18 times faster than real time.
- **A text layer for screen readers, a stored language and a stored mute choice.** The booth asks for a fresh start per visitor, which C12 gives.
- **Repairs to With Interest.** Its open question is the owner's play. Gate 4 is shown by a new game.
- **A trial of Godot or Unity.** The owner judges engines after the rehearsals.

## 8. The three assumptions most likely wrong

| Assumption | Why it may be wrong | Cheapest test |
|---|---|---|
| 1. A stepped round repeats for any game made from the starter, as it does for Spark. | Phaser's tweens read `Date.now()` (`TweenManager.js:239`, `:651`), so a rule that waits for a tween follows real time. | 23 December, one brief: step With Interest on seeds 1, 2 and 3 twice and compare the scores. If they differ, the rule "game time comes from `update(delta)`" enters `gameplay-engineer.md` with C6, and a unit of `check:quick` plays each seed twice. |
| 2. A pair and a third person are there on the day after New Year's Day. | Nobody is named (`gates.md`, part 3). | The owner's code on question 2, today, and once more on 28 December. With P0 on 28 December the day keeps its hours and gate 4, and the session sheet waits for a pair before 9 January. |
| 3. A game for two reaches a playable build in the 90 minutes of 0:40 to 2:10. | The 76 minutes come from one game for one player. | The clock of C8 on 30 December. Above 90 minutes, gate 4 moves to 2:50, and wave 2 loses those 40 minutes in `REHEARSAL-2.md`. |

## 9. Questions for the owner

| Question | Codes | Used until the answer comes |
|---|---|---|
| 1. When does the pair arrive on 2 January, your local time? The day starts 7.5 hours earlier. | A 15:00, B 17:00, C 19:00 | B |
| 2. Who is there? | P3 a pair and a third person, P2 a pair, P0 nobody yet | P0, asked again on 28 December |
| 3. Who merges the pull requests of 26 December, 29 December, 1, 8 and 16 January once the review says "ready"? | M1 the lead, M2 you | M2 |
| 4. Which laptop carries the session? | W Windows, M Mac, L Linux; add G for two gamepads | The sheet names the full-screen keys of all three |
| 5. When is rehearsal 3, 24 hours with a night? | R9 for 9 to 10 January, R16 for 16 to 17 January, which leaves no day for repairs before the freeze | R9 |

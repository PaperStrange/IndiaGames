# Judgement of the four plans, by the keeper of the build

Written on 22 December 2026, 07:45 UTC. `origin/main` stands at `d91dcb8`, pull request 47 at `341fbff`. Read in full: the four plans, the six maps, the owner's answers, the pitch drill, the restart record, and `with-interest/CHECKPOINT.md` at `9c32d4e`.

Marks: Show, Clock, Taste and Sceptic name the plans, each followed by the plan's own package id. Show and Sceptic both number their packages SC-1, SC-2 and so on, so the joined plan needs ids of its own. This file uses J1 to J34. File names such as `gates.md` are the maps.

## Two runs made for this judgement

Evidence class: automated demo QA by an agent, headless Chromium, 4 processor cores. Scripts and logs: `.scratch/jam-readiness/plans/judge-build-probe/`.

| Question | Result | What it decides |
|---|---|---|
| Does a round advanced by the game's own steps repeat for a second game? Clock names this as its assumption most likely wrong. | Yes. With Interest, seeds 1 to 3, two policies, three times each: 18 rounds, and every repeat gave the same score, loans and lives. 74.5 s for 18 rounds. The present bot table needs 286 s for six (`rehearsal-1.md` part 3), with ratios from 1.18 to 1.66 on the same seeds. `with-interest/stepped-interest-headless.txt` | The quick check and the later bot table can rest on stepped time. The brief that Clock reserves for 23 December is done. |
| Does the starter's full suite pass when the ordinary build is one file? | Yes. `vite-plugin-singlefile` 2.3.4 in `vite.config.js`: 21 unit tests and 48 browser checks pass in 152 s; `dist/` holds one file of 1,706,980 bytes. `one-file-suite.txt` | One build serves the suite, the export, the private page and the double click. A second build beside it is unnecessary. |

## 1. The packages

### Before rehearsal 2

| Id | Package and plans | Reason, with its evidence | Smallest form that serves its gate |
|---|---|---|---|
| J1 | **The people are invited.** Sceptic SC-1; Clock question 2; Show question 3; Taste, row of 1 January | Gates 1 to 3 need three outside people and nobody is named (`gates.md` part 3). This is the one part of the day that no agent can repair. | One message to copy, in the pair's language, sent today. The eight spoken lines of Sceptic go into J2. |
| J2 | **Session sheet for gates 1 to 4.** Sceptic SC-2; Show SC-10; Clock C7; Taste T11 | All four plans hold it. `gates.md` part 3: no order of questions, no place for exact words, no line on filming. It touches no file of the build. | One page: set-up, eight lines, rule for help, readings written before the day, answer codes. The page for gates 5 and 6 belongs to J25. |
| J3 | **Plan of the day.** Sceptic SC-3; Clock C7; the day card of Show SC-10; the pitch limits of Show SC-8 and Taste T11 | No file gives the gate hours of a one-day rehearsal (`gates.md` part 1). The pitch limits matter for the build: `gates.md` gate 3 shows people playing against each other in at least 7 of the 10 awarded games at one screen, and the sample scores in parallel. | One table of hours, the standby rule, and five limits for a pitch: two people who act on each other, both at once from the opening second, a round of 60 to 90 s, one action key each beside steering, the theme word nowhere on the screen. |
| J4 | **Quick check in stepped time.** Clock C1; `check:quick` in Show SC-1 and in Sceptic SC-5 | The full check takes 145 to 152 s, failed once in four runs on a loaded machine, and suites disturb each other (`starter.md` part 2, `rehearsal-1.md` part 3). Clock measured five quick checks at once in 17.6 to 18.6 s with equal scores (`clock-probe/five-at-once-5.txt`). The repeat holds for a second game, as the run above shows. | Unit tests, build, one stepped round for two on one seed with both action keys pressed in one step, restart, no page error. One bot file, one file that says how to read the game. Measured on three seeds when it is built. |
| J5 | **Event list and effects in files of their own.** Clock C2 and part of C3; the seams of Show SC-1 and the answers of SC-4; Taste T7 | Three plans reach the same two files from different sides. `play-scene.js` holds input, HUD, effects and rules in 387 lines. One event list opens 39 kinds of checks (`polish-suites.md`, closing item 7). A refused press is silent (`defect-classes.md` D6), and With Interest had to build that answer again. A repair of the starter does not reach a scaffolded game (`defect-classes.md` part 3), so the boundary is worth most before 2 January. | `src/events.js` (event, sound, effect), `src/feel.js` (the present burst, shake, flash, floating text and their still forms), one new event `refused`. Exit test from Clock C2: the suite passes with `tests/browser.mjs` unchanged by a byte, then `refused` enters with its check. A unit test stops on an event without a sound or an effect. |
| J6 | **A lesson for each player.** Sceptic SC-4; Clock C3; the lessons of Show SC-3 | Player 1's action removes player 2's lesson (`gates.md` RUN-1, `starter.md` part 4). A pair that stops there shows a known fault of the starter and nothing about the day's game. | One module that a new game keeps: a line per player on that player's side, with that player's keys, ended by that player's own action. Sceptic's exit test. |
| J7 | **The game's names in one test file, and a shorter full check.** Clock C4; `support.mjs` and `run.mjs` of Show SC-1 | A new game rewrites six places of a suite of 1,235 lines (`starter.md` part 5). 107 of 145 s wait for five rounds to end (`clock-probe/suite-times.txt`). A failure of the full check also stops an export (`starter.md` part 6). | Four of the five waits run in stepped time, one round stays in real time, `tests/game.mjs` holds the names of the game. The output names the same 48 checks. The five kit files of C4 stay out. This package closes the chain, so that a delay costs minutes per check and nothing else. |
| J8 | **One file that opens by double click.** Sceptic SC-5; `build:file` of Show SC-9; the build part of Clock C11 | A double click shows nothing today (`gates.md` RUN-2). WebGL was unavailable in the viewer of private pages in the agent's check (`rehearsal-1.md` part 6), so the file is the way to the owner's laptop. Three planners ran it, and the full suite passes on it. | The plug-in in the ordinary `vite.config.js`, and one check that plays the file by its `file://` address. No second configuration file. |
| J9 | **Log of the session.** Sceptic SC-5; the table log of Show SC-5 | `gates.md` part 3: start, end, restart and help have no field anywhere, and the owner is asked to stay silent, to film and to take times at once. The log gives those minutes back to the owner. | Scene changes, key presses by `code`, results, page errors, gaps between frames above 50 ms. It lives in memory, listens on `window`, and one key saves it. A constant at build time switches it on. One script prints Sceptic's M1 to M5. No storage in the browser. |
| J10 | **A quarter of an hour at the owner's laptop.** Sceptic SC-6; `?check` of Show SC-10; the one-line page of Taste's assumption 2; the row 7:00 of Clock | Keys held at once, sound and frame time are unknown on a physical machine (`gates.md` part 4). The same file is the standby build of the day. | Sceptic's five steps on the session build of Spark. The log counts the keys, so `?check` is unnecessary. Added: the name of the browser, and the text read aloud in the pair's language. |
| J11 | **Lines in the routines.** Clock C6; the lock of Sceptic SC-3 | `/jam-wave` step 4 on `341fbff` tells each agent to run the full check before a push and again after a merge. With five agents these are 9 to 15 runs of about 150 s (Clock's arithmetic on that rule), and suites that run together disturb each other (`rehearsal-1.md` part 3). | Three lines: an agent runs the quick check, the lead alone runs the full check when no agent runs, and kickoff names the files a new game rewrites. |
| J12 | **Practice run of the day by agents.** Sceptic SC-7; Clock C8; the second game of Show SC-11 | No wave and no cold play has run (`rehearsal-1.md` part 1, `SWARM.md` line 5). A stall costs agents some minutes now and costs the pair's appointment on 2 January. | Sceptic's eight briefs in a clone whose `origin` stays on this machine. Game: Same Potato with its repaired numbers. It has one key per person and no steering, the farthest from Spark, so it tests J4 to J7 where they are most likely to break. No night. |
| J13 | **Repairs of the practice run and one named commit.** Clock C9; the repairs of Sceptic SC-7; Show, row of 1 January | A game keeps the starter of the day it was scaffolded (`defect-classes.md` part 3). | At most three repairs, those that cost the most minutes. Then a fresh clone, `new-game.sh`, install, quick check, full check. The commit is written on J3, and the starter stays unchanged until the pair has played. |
| J14 | **Look record and samples outside the starter.** Taste T3; the record of Show SC-6; the samples of Sceptic SC-11 | The owner asked on 22 December for more options from trending indie games. It writes no file of the build, and nothing on 2 January waits for it. | Six finds with their sources, and samples on a page under `.scratch/`, with the expected pick written down before the owner looks. |
| J15 | **One study of games for two at one device.** Show SC-8 | `gates.md` part 3 lists this brief among the things rehearsal 2 needs. It touches no file of the build. | What the waiting or weaker player does, one source read in full, cards ready for the pitch check. The second study and the scoring of nine old pitches stay out. |

### After rehearsal 2

| Id | Package and plans | Reason, with its evidence | Smallest form that serves its gate |
|---|---|---|---|
| J16 | **Repairs that the session names.** Sceptic SC-8; Clock C10; Show SC-12; Taste T12 | All four plans hold it. The loop from rehearsal 1 to its lessons never closed (`rehearsal-1.md` part 4). | At most four, each because a reading written before the day was met, each with a check that fails on the commit the pair played. |
| J17 | **Booth build**: return to the title, idle return, full screen, menus by gamepad, text for two metres. Show SC-1; Clock C12; Sceptic SC-9 | Gate 6. `gates.md` part 3 places it among the needs of rehearsal 3. On 2 January one pair comes, and F5 gives a fresh title. The idle time is a guess until the log shows how long people stop between two inputs. | Sceptic SC-9 with its text size taken from the owner's reading at two metres. The larger drawing size of Show enters when that reading asks for it. |
| J18 | **Moving title.** Show SC-2; part of Sceptic SC-9 | Gate 6. No bystander is present on 2 January. The two policies exist after J4. | The policies of `tests/game.mjs` move to `src/` and play behind the title. |
| J19 | **Look switch with the look the owner picks.** Show SC-6; Taste T1 and T4; Sceptic SC-11 | Gate 5, which rehearsal 3 tests. A switch rewrites `art.js` and every scene in the days in which J5 to J9 write the same files. Three looks took 27 to 47 minutes each inside finished games (`looks.md`, item 10). | One constant, one look module drawn at start through `Path2D`, a shape for each player as well as an ink. Two or three samples on the game of 2 January. |
| J20 | **Reader for contrast, colour and layout.** Taste T2; `layout` of Clock C5; `look-browser` of Show SC-6 | Suites copied from the other games read 0 texts on a canvas and pass (`polish-suites.md` part 2). It serves the look, so it comes with it. | The present `measureLayout` with colour and ground added, one snapshot of the frame, a count of texts above 0. |
| J21 | **Walk through every event in the browser.** `events` of Clock C5; Show SC-4; `feel` of Taste T7 | It covers silence, motion and refused presses together (`defect-classes.md`, closing item 6). J5 gives it its list, and the unit test of J5 guards 2 January. | One suite: each event by real keys, a sound source and a change of the picture, and the pairs of events in one step. |
| J22 | **Bot table and frame times as commands.** Clock C5 | They serve tuning at night. The pair and the owner judge the rule of 2 January by hand. | `npm run bots` on stepped time. The frame gaps are in the log of J9. |
| J23 | **Volume, a voice for each player, music that rises at the end.** Show SC-7; part of Taste T6 | Nobody has listened to any sound of the project (`gates.md` gate 5). J10 brings the first answer. | A master volume, two pitches for the same action, one extra layer in the last ten seconds. The game's own sounds come from its wave. |
| J24 | **Submission package.** Show SC-9; Clock C11; Sceptic SC-10 | Rehearsal 3 needs it, and gates 1 to 4 never read it (`gates.md` part 3). | Zip of the one file, source archive, four pictures from scripted play, one sheet with the fields, and the script playing its own unpacked copy. |
| J25 | **Booth sheet with the questions for gates 5 and 6.** `BOOTH.md` and page 2 of Show SC-10; Sceptic SC-10; Taste T11 | The same place of `gates.md` part 3. | One page: set-up, reset between visitors, "What stood out?" ahead of every other question. The card for the table is a sheet of paper. |
| J26 | **A first night run.** The night of Clock C8; Show SC-11 | A one-day rehearsal has no night, and rehearsal 3 has one. A first run inside rehearsal 3 would cost that rehearsal. | Three items on the game of 2 January, in one night between 5 and 8 January. |
| J27 | **Long run.** Show SC-11 | An error inside a game step ends the loop for good, and many restarts in a row are untested (`starter.md` parts 3 and 5). | One hour in real time as an item of J26: rounds, restarts, page errors, memory. |
| J28 | **The pen and the voice of the owner.** Taste T9 | It is the one source of a strength that needs the owner and no model. The playbook asks that additions beyond the starter are checked before the jam (rule 8). | One recording cut into shouts and played by Tone.js, tried in rehearsal 3 when the owner says yes. The tracing of drawings follows when that worked. |
| J29 | **A result screen with rounds won.** Show SC-5 | Sceptic's M5 and M6 say whether people read the result and play again unasked. | One count per player, after those readings. |
| J30 | **Screen with two seats.** Show SC-3 | M1 and M2 say whether two people find their keys from the title and the lessons of J6. | The title shows the two key groups on their two sides. A scene of its own follows a reading that asks for it. |
| J31 | **Rehearsal 3 with visitors.** Show SC-12; Taste T12; the dates of Clock and Sceptic | Gates 5 and 6. | 9 and 10 January, visitors who saw nothing on 2 January. |

### Leave out

| Id | Package and plans | Reason, with its evidence |
|---|---|---|
| J32 | **A machine that takes the free seat, or takes over after 12 seconds.** Show SC-3, SC-5 | It hides the answer of gate 3. When player 2 is lost and the machine plays on, the pair finishes the round and the record says "passed". No map asks for a machine partner. |
| J33 | **Robbery in the sample game.** Show SC-4 | Show itself calls it "the worked example that the new game replaces". It changes the rules, the tuning and the bots of the suite in the same days as J5 to J7. The act between two people belongs in the pitch (J3). |
| J34 | **Everything built ahead of a pick**: three playable sketches of the rule tricks (Taste T8), fourteen pairs of materials and stages (T4), six sound palettes (T6), five display faces with a build step (T5), the command `sheet` (T10), five looks (Show SC-6), the table card and the scored old pitches (Show SC-10, SC-8), the freeze on impact as a system of three strengths (Show SC-4) | The tricks stand on cards G-13 to G-15 with their arithmetic, and one pitch of 2 January can carry one: test T3 of `play-notes.md` asks for exactly that, and gate 4 is the owner's hands on it. Three more games would wait for the owner, whose play of With Interest has been open since 15 December. Each look or palette is one more thing that every later change of a scene has to keep passing: `npm run look` for fourteen pairs at up to 60 s each is 14 minutes per change (arithmetic on Taste T2 and T4). A face or a freeze enters with the look or the game that needs it. |

## 2. Claims that no map and no record supports

| Plan | Claim | What the sources give |
|---|---|---|
| All four | The two-player repairs are "under way" and will be merged. | At 07:33 UTC no branch on `origin` holds them, and no record names their scope. Show counts the skipped result among them, Clock names the sound error alone. |
| Show, part 1 and SC-11 | Three hours at a table; "On 2 January and at the site the table runs for three hours". | `gates.md` part 5 knows two windows, two hours at Antwerp and about one hour at Shenzhen. Show's own card for 2 January gives the pair one hour. |
| Show SC-1, SC-2 | "Rehearsal 2 needs it" for the idle return and the moving title. | `gates.md` part 3 lists both under rehearsal 3. |
| Show, part 4 | Five awarded games rest on microphone, camera or phone sensors, and each asks for a permission or a device. | RESEARCH line 121 names a keyboard at the face, a microphone, phone sensors, a scent device and a headset. No camera is named, and a keyboard asks for no permission. |
| Show SC-4, SC-12 | 35% to 65% wins, 36 of 40 rounds, four of six visitors. | Numbers chosen by the plan. The last one is marked as a hypothesis there, the other two are unmarked. |
| Show SC-11 | A full check of up to 6 minutes is acceptable. | `starter.md` and `rehearsal-1.md` name the present two and a half minutes as a gap. The check also runs inside each export. |
| Clock, part 3 | The quick check takes 10.0 s alone. | The named log holds the run with five at once. The measured check also lacks the pause, the resume and the restart that C1 adds, so 15 s is a goal. |
| Clock, section 6 | Two waves of 75 minutes each fit between 2:30 and 5:30. | No wave has run. |
| Taste T4 to T7 | "Rehearsal 2 needs it" for looks, faces, palettes. | Rehearsal 2 tests gates 1 to 4, and none of them reads a look or a palette. |
| Taste T9 | "No other team can have that look or sound." | An argument. Its two awarded examples show that hand-drawn and voiced games won, and no source compares them with others. |
| Taste, table of measurements | Lists that this environment can open, with their HTTP status. | No log is kept. The figures of the materials and faces repeat in `judge-probe/taste-rerun.txt`. |
| Sceptic SC-7 | Two readings of the routines found steps that stop a run. | True for `be2b2fc`. The branch has moved to `341fbff`, which repairs the findings, and the practice run reads the new text. |
| Show, Sceptic | 56 or 46 world px read well at two metres. | The basis of 16 arc minutes is general knowledge of the reader of `gates.md`, with no source read. Sceptic replaces it by the owner's reading (M14). |

## 3. Points on which the plans disagree

| Point | Positions | My answer and its reason |
|---|---|---|
| Looks in the starter before 2 January? | Show and Taste yes, Clock and Sceptic no | **No.** Gates 1 to 4 do not read a look, and the switch writes the files that J5 to J9 need. The study and the samples go on outside the starter. |
| Which parts of the starter get files of their own? | Clock: `round-scene`, `events`, `effects`, `hud`, `screens`. Show: `seats`, `feel`, `events`, `demo-player`. Taste: `shapes`, `looks`, `events`, `feel`. Sceptic: `hints`, `session-log` | **`events.js`, `feel.js`, `lessons.js`, `session-log.js`.** Three plans need the first two, three need the third. The practice run counts the times two agents need one file, and that count decides on `hud.js` and `round-scene.js`. |
| Form of the quick check | Show 60 s with the booth suite, Sceptic 40 s, Clock 15 s in stepped time | **Clock's.** Equal scores on two games, and independent of the load of the machine. |
| One build or two? | Clock changes the ordinary build, Show and Sceptic add a second configuration | **One.** The suite then tests the file that people receive, and it passes today. The log is one constant in it. |
| Log | Show: counts in the browser's storage under `?log`. Sceptic: in memory, saved by a key | **Sceptic's.** A double click carries no `?log`, and a "no" of the pair leaves nothing behind. |
| Practice run | Clock: 20 briefs with a night on 30 December, on the owner's pick. Sceptic: 8 briefs on 29 December, thrown away. Show: a second game after three merges | **Eight briefs, without a night, on Same Potato, as soon as the chain J4 to J9 has passed its full check on its branch.** It waits for no merge, because it runs in a clone. The days left over are the days for repairs. |
| Hours of 2 January | Gate 4 at 2:30 (Clock and Show) or 3:00 (Sceptic). Two waves (Clock), one (Sceptic) | **Gate 4 at hour 3, one wave, the pair at hour 8.** Rehearsal 1 took 45 minutes to a passing check and 76 to a playable page, for one player and a check of one minute. The practice run replaces the figure. |
| What does the pair play when the day's game fails? | Clock: the last commit that passed. Sceptic: Spark for two | **Both, in this order.** Gates 1 and 2 then read "not tested". |
| Gate 1 | Taste: a written message at hour 1. Sceptic: a call at 5:30. Show: beside the pair | **A call directly after the owner's yes at gate 4.** A written message can be read twice, and at hour 3 the sentence can still change. |
| Question to the pair after play | Taste "What stood out?", Clock and Show the theme with no word on separate answers, Sceptic the theme on two cards | **Two cards, before they talk.** One spoken answer gives the other player the word. "What stood out?" leads at rehearsal 3. |
| A failing check in a fresh scaffold | Taste T1 lets `npm run check` fail until the sample's shapes are replaced. Clock C9 asks for a pass | **A fresh scaffold passes.** `/jam-kickoff` step 2 runs the check directly after the scaffold, and gate 4 needs a pass with plain shapes. |
| Game of rehearsal 3 | Show: a new theme. Sceptic: a look on the game of 2 January. The plan branch's README, step 5: with fewer than four gates passed, the game that is left | **A new theme on 9 and 10 January.** The second reading of the hours from a theme to a build, with a night in it, is worth more than a second day on one game. The README line changes with the owner's yes. |
| Repairs after 2 January | Three, four or five | **Four, by readings written before the day.** |
| Who merges? | Show, Clock and Sceptic ask, Taste takes the owner | **Two pull requests before 2 January, and one question to the owner about both.** `CLAUDE.md` says the owner merges, so that holds until the owner's word for these two is on record. |

## 4. The order before rehearsal 2

One engineer writes in `templates/game-starter/` at a time. The checkpoint of `with-interest` gives every change there to one session, the starter workshop.

```mermaid
flowchart LR
    repairs["Starter repairs<br/>pushed, with a written scope"] --> J4["J4 quick check"]
    J4 --> J5["J5 events and feel"] --> J6["J6 lessons"] --> J8["J8 one file, J9 log"] --> J7["J7 full check"]
    J1["J1 people, today"] --> J2["J2 sheet, J3 day"]
    J7 --> J11["J11 routine lines"] --> J12["J12 practice run"] --> J13["J13 repairs, named commit"] --> day["2 January"]
    J7 --> J10["J10 laptop"] --> J13
    J2 --> J12
    J14["J14 looks, J15 study<br/>outside the starter"] --> day
```

1. **J1, the people.** The answer of other people takes days, and every other package can be repeated.
2. **J4, the quick check**, directly after the starter repairs. Each later change to the starter then costs seconds to judge, and its fixed scores show whether a rearrangement of files changed the game.
3. **J5, events and effects.** J6, the day's wave and the later look all write what stands in `play-scene.js` today. Moving it while the suite stays unchanged is possible only before the suite itself changes in J7.
4. J6, the lessons.
5. J8 and J9, the one file and its log.
6. J7, the full check.
7. J2, J3 and J11, the sheet, the day and the routine lines. J2 and J3 run beside points 2 to 6, since they write under `docs/`.
8. J12, the practice run, from the branch. J10, the owner's laptop, as soon as the session build exists.
9. J13, repairs and the named commit. Second and last merge on 31 December.
10. J14 and J15 run beside all of this. When they are late, nothing waits.

The first merge holds J2 to J9 and J11, by 27 December. The owner's part before 2 January: one message, three answers (the hour and language of the pair, the laptop with its browser, the word on the two merges), fifteen minutes at the laptop. Show asks for a clip sent to three friends, a pick of looks, ten minutes of listening, three rounds with another person and three merges beside that. Taste names about 35 minutes and three merges.

## 5. What all the plans miss

1. **The scope of the repair they all wait for.** The maps hold three defects that a pair can meet: both action keys together raise an error, 30 times in 48 presses (`defect-classes.md` part 3), and the same call inside a step stops the game for good (`starter.md` part 3); the result is gone after 0.8 s; a start by gamepad can lock the title. The repair needs a written list, a check for each, and a branch on `origin`.
2. **What the owner does when the game stops in front of the pair.** Any error inside a step ends the loop. The sheet needs three steps: save the log with its key, reload once, then the standby build. A reload ahead of the key loses the log. The key works after the loop has stopped, because the log listens on `window`.
3. **The browser.** Every measurement of the project comes from Chromium, and a double click opens the browser the laptop prefers. No plan asks for its name.
4. **The words the pair will read.** The Japanese and Chinese lines are drafts by agents. Show plans fluent readers after 11 January. A lesson that reads wrongly on 2 January looks like a failure of the game. The owner plays the round at hour 7 in the pair's language and reads the lessons aloud.
5. **The window shared by all sessions.** On 22 December the 5-hour window went from 61% to 92% in ten minutes with several sessions at work (`with-interest/CHECKPOINT.md`), and this judgement itself waited from 03:12 to 07:33. Sceptic lets agents rest for five hours ahead of hour 0. That rest has to cover every session and every scheduled task of the owner, on the practice day as well.
6. **A date for the entry.** The owner treats AI tools as allowed. The site, its hours, its table and its rule on code prepared beforehand are open, and no plan gives them a last day. My proposal: 8 January, ahead of rehearsal 3, so that its hours and its booth copy the site's.
7. **What would change the choice of two players.** The plans say how to repair a failed session, and none names the reading that puts a one-player pitch back beside the others. My proposal: when the pair starts no second round unasked and speaks fewer than three remarks in a round, one of the three pitches of rehearsal 3 is for one player.
8. **One file with several writers.** Pull request 47 changes `README.md` and `DESIGN.md` of the starter, and J5 to J9 change that README as well. The order of merges is 47, then 53 and 54, then the starter repairs, then the first merge of this iteration.

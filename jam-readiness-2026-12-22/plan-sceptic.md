# Jam readiness: the plan that builds least before the first people play

Written on 22 December 2026 by a planning agent, from the six maps, the owner's answers and the review of pull request 47. Evidence class: a plan by an agent. Every threshold in it is a team hypothesis until people play.

Marks: `gates.md`, `starter.md`, `rehearsal-1.md`, `defect-classes.md`, `polish-suites.md` and `looks.md` are the maps in `.scratch/jam-readiness/`. PLAYBOOK, README and RESEARCH are the files of `docs/ggj-2027/`.

## The case for building least

- Nobody has played any build of this project (`gates.md` part 1, "What holds for all six"). Everything the team believes about teaching, fun and a second round is a hypothesis.
- On 2 January two things happen for the first time on one day: the team makes a two-player game from a theme, and people play. The people are the part that cannot be repeated cheaply. Each package before that day serves one of three ends: the pair gets a build that runs, a failure of the pair points at one cause, the record is good enough to learn from.
- Every feature added to the starter before that day is one more unwatched surface in front of the pair. An idle return to the title, for example, can interrupt two people who stop to talk, and the talk is what gate 3 and card G-10 want to see.

## What would make the day stall or its lessons worthless

| Danger | Shown by | Answered by |
|---|---|---|
| Nobody is invited: three outside people are needed, none is named, and the date is the day after New Year's Day | `gates.md` part 3, first table | SC-1 |
| The owner has no sheet: no order of questions, no exact words, no line on filming | the same table; review 47, finding 24 | SC-1, SC-2 |
| No clock: no file gives the gate hours of a one-day rehearsal | `gates.md` part 1 | SC-3 |
| Player 1's action removes player 2's lesson, so a failure of player 2 would show a known defect of the starter and say nothing about the game | `starter.md` part 4, "Teaching"; `gates.md` RUN-1 | SC-4 |
| The build does not reach the laptop: the zip shows nothing on a double click, and the private page had no WebGL in the agent's check | `starter.md` part 2; `rehearsal-1.md` part 6 | SC-5, SC-6 |
| The laptop swallows keys when two people hold six at once, or its sound is too quiet | `starter.md` part 3; `gates.md` gate 3 | SC-6 |
| The routines meet their first run on the day. No wave has ever run, and the parallel build, the cold play and the producer's card are unrehearsed | `rehearsal-1.md` part 1 and gap 9; `SWARM.md` line 5 on the plan branch | SC-7 |
| The usage window ends in the middle of the day: 23 h 22 min of the 24 h 38 min of rehearsal 1 were waiting | `rehearsal-1.md` part 1 | SC-3, SC-7 |

## Work packages before rehearsal 2

### SC-1. The people, and every sentence they will hear

| | |
|---|---|
| Goal | The owner can invite a pair and one more person with one copied message, and on the day reads each spoken line from a card. |
| Gates and evidence | 1, 2, 3. "Three people from outside the team … nobody named", "the wording of the question" missing for gate 2, "a form for the answer" missing for gate 1 (`gates.md` parts 1 and 3). |
| Files and roles | `docs/ggj-2027/SESSION-LINES.md`, `writer-localizer`, in en, ja and zh-Hans. The ja and zh-Hans lines are drafts by an agent. |
| Content | The eight lines below. The invitation names the length (45 minutes), says that a game made the same day is tried out, and holds no title, no theme and no rule. |
| Exit test | `grep -c "^| L[1-8] " docs/ggj-2027/SESSION-LINES.md` prints 8. The owner reads the invitation aloud in the pair's language and sends it. |
| Size, waits for | 1 brief. Waits for nothing. |
| From the owner | Question 1 and question 2 below. The people's names stay with the owner. |
| Date | The invitation reaches the owner in the chat on 22 December, the file is merged on 26 December. Rehearsal 2 needs it. |

| Line | When | English wording |
|---|---|---|
| L1 | Invitation | "I am making a small game on 2 January and I need two people who play it together on one laptop. It takes 45 minutes. You need no experience. Can you come at …?" |
| L2 | Before play | "Please play this together the way you would at home. I am testing the game, and you can stop at any time. I stay quiet until you have finished. May I film the screen and your hands, and may the game save which keys are pressed and when? You can say no to either." |
| L3 | Any question during play | "Try whatever you think." |
| L4 | After play, each on a card of their own, before they talk | "This game was made for a theme of one or two words. Write down what you think the theme was." |
| L5 | After L4 | "Tell me what happens in this game, as you would tell a friend." |
| L6 | After L5 | "Which moment do you remember?" |
| L7 | On the telephone, to the third person | "I say one sentence about a game, one time. … What is the game?" |
| L8 | Close | "Thank you. That is all I need." |

### SC-2. The session sheet, with the readings written before the day

| | |
|---|---|
| Goal | The owner watches in silence with one page and a pencil, and the page already says what each result will change. |
| Gates and evidence | 1 to 4. "One-page sheet for gates 1 to 4 … absent", "Notes for filming … absent", "a count of what the two say to each other … no field anywhere" (`gates.md` part 3). Writing the reading of a test before the run was practised in rehearsal 1 and is recorded as a lesson nowhere (`rehearsal-1.md` part 4). |
| Files and roles | `docs/ggj-2027/SESSION-SHEET.md`, `playtester`. Base: `FACILITATOR.md` and `SESSION.md` of the session pack of 2 December 2026. |
| Content | Set-up list; order of the session; the rule for help; the measures and readings of the section "The measurements of the day"; room for exact words; the answer codes. Filming: camera behind the players, screen and hands in the frame, faces outside it, the film stays with the owner. The log lives in the page's memory and is kept when the owner presses 0; after a "no" to the log the owner closes the page and nothing remains. A saved log stays under `.scratch/`, and the repository receives its measures with labels such as "player 1". |
| Order of the session | L2, play, L4, L5, L6, L8. The owner sits behind the pair, out of their sight. The words "theme", "win", "dash" and every key name stay unsaid until L4. |
| Rule for help | A first question gets L3. A second request, or 90 seconds with no input from both, gets exactly the help that was asked for, with its time and words on the sheet. From then on gate 3 is "open" for this pair and the session continues as assisted play. |
| Exit test | `grep -c "written before the day" docs/ggj-2027/SESSION-SHEET.md` prints at least 1, and in SC-7 a `playtester` who has only the sheet and the build fills every field that an agent can fill. |
| Size, waits for | 1 brief. Waits for nothing; the eight lines above fix the names it uses. |
| From the owner | Codes on the day: `G1 P` or `G1 O` for each gate (passed, open), followed by the exact words. |
| Date | Merged on 26 December. Rehearsal 2 needs it. |

### SC-3. The plan of the day

| | |
|---|---|
| Goal | The owner knows six fixed moments of the day, and the lead knows at each hour what has to exist. |
| Gates and evidence | 1 to 4. "A date and a budget in hours, with the gate hours scaled: absent" (`gates.md` part 3). The usage arithmetic answers `rehearsal-1.md` gap 5. |
| Files and roles | `docs/ggj-2027/REHEARSAL-2.md`, `producer`. |
| Content | The table "The day" below, the kick-off limits, the usage limits, the standby rule, and a table "Measured in the practice run" that SC-7 fills. |
| Exit test | `git show origin/main:docs/ggj-2027/REHEARSAL-2.md` holds one row for each hour named below and one gate per row where a gate is due. The lead reads it aloud against the measured minutes of SC-7: every row has at least the measured time. |
| Size, waits for | 1 brief. Waits for the merge of pull request 47. |
| From the owner | Question 2 (the hour at which the pair sits down). Without an answer it is 17:00 local time. |
| Date | Merged on 26 December, the measured minutes on 31 December. Rehearsal 2 needs it. |

The day, in local time of the owner, with the pair at 17:00:

| Clock | Hour | What exists | Owner |
|---|---|---|---|
| 09:00 | 0 | The theme, drawn by `shuf -n 1` from the seven practice themes that are left. A session opened for this game. | 5 min |
| 09:45 | 0:45 | Three pitches with the game master's check. The owner picks one: `1`, `2` or `3`. | 10 min |
| 12:00 | 3 | A full round for two, start to restart, on a build that passes `npm run check`. **Gate 4.** "Worth building on?" `Y` or `N`. With `N` the engineer takes the verb of the pitch the owner ranked next. | 15 min |
| 14:30 | 5:30 | The build after one wave. The owner plays, then telephones the third person with L7. **Gate 1.** | 20 min |
| 16:00 | 7 | The session build on the owner's laptop. The owner finishes one round on it. The standby rule is read. | 15 min |
| 17:00 | 8 | The pair. **Gates 2 and 3.** | 45 min |
| 18:00 | 9 | The owner's codes and exact words, the log file, five lines of lessons. | 25 min |

- **Why hour 3 for gate 4**: rehearsal 1 took 45 working minutes from the pick to a state that passed the full check and 76 to the playable page (`rehearsal-1.md` part 1). The row gives 135 minutes, for a game with two sets of keys and a check of 150 seconds. When SC-7 measures more than 135 minutes, hour 0 moves earlier by the difference and the pair's hour stays.
- **Standby rule, read at hour 7**: the pair plays the day's game when its commit passes `npm run check` and the owner has finished one round of it on the laptop. Otherwise the pair plays Spark for two players from SC-6. Gate 3 and every measure of the log stay testable with Spark; gates 1 and 2 then read "not tested".
- **Kick-off limits for the three pitches**: two players who act on each other (in at least 7 of the 10 awarded games at one screen people play against each other, `gates.md` gate 3; the starter's sample scores in parallel); both act at the same time from the opening second; a round of 60 to 90 seconds; one action key each beside steering; `OFFERED_MODES = ['duo']`; plain shapes from `src/art.js`. The theme word and its synonyms stand nowhere on the screen, checked by `grep -n -i -E "<words>" <slug>/src/locales.js <slug>/index.html` with no line found, because a printed theme word gives gate 2 away. The game master checks the pitches against the owner's three rule tricks (test T3).
- **Left out of the day's routine**: the three look stances and the choice of the one strength. Both belong to gate 5.
- **Usage limits**: 13 briefs in the day (designer, game master, engineer, producer, four of a wave, cold play, up to four repairs). Eight of them start in the opening five hours: 56 points at 7 each, under the limit of 75. By the weekly figure 13 briefs take about 22 points, so on 1 January the weekly reading stands at 70% or lower. The week began on 26 December at 09:00 UTC, so its reset reaches into the day of the rehearsal (`RESTART.md`, "Usage"; the seven-day rhythm is inferred). No agent starts in the five hours before hour 0, so that hour 0 opens a new window.
- **One browser suite at a time**: every brief runs its check as `flock .scratch/browser-suite.lock npm run check`, with the lock in the main checkout. Suites of several agents at once ended in timeouts on the 4 cores (`rehearsal-1.md` part 3, `starter.md` part 2).

### SC-4. Each player has a lesson of their own

| | |
|---|---|
| Goal | Player 2 still reads how to move and act after player 1 has done both. |
| Gates and evidence | 3. "One hint line serves both players … Player 2 is taught nothing more on the play screen" (`gates.md` RUN-1); "player 1 can remove player 2's lesson, and no hint names the key" (`starter.md` gap 6); a player who dashes first never sees the line (`defect-classes.md` D8). |
| Files and roles | `src/hints.js` (new), `src/scenes/play-scene.js`, `tests/browser.mjs`, `tests/hints.test.mjs` (new), `README.md` in `templates/game-starter/`: `gameplay-engineer`. `src/locales.js`: `writer-localizer`, after the engineer has named the text keys. |
| Content | `src/hints.js` keeps, for each player, an ordered list of lessons (steer, act). The line of a player stands at the lower edge of that player's side with the player's mark, names that player's own keys, and stays until that player has done the thing. On a touch device with no key pressed so far it names the finger action. A new game calls the same two functions with its own verb. One player gets the same line in the middle. |
| Exit test | `npm run check` passes with a new check for two players: after D and Space, player 2's line still names the arrow keys; after the left arrow, it names Enter; after Enter it is gone. The unit test holds the order "act before steer". |
| Size, waits for | 2 briefs, one after the other. Waits for the merge of the starter repairs that are under way, because they write the same suite. |
| From the owner | Nothing. |
| Date | Committed on 25 December, merged with SC-5 on 28 December. Rehearsal 2 needs it. |

### SC-5. One file the owner can open, which keeps a log of the session

| | |
|---|---|
| Goal | The owner double-clicks one HTML file, two people play with sound and no network, and one key saves what their hands did. |
| Gates and evidence | 1 to 4. A build opened from the disk shows nothing today (`gates.md` RUN-2, `starter.md` part 2). Agents cannot watch a film, and the owner is asked to stay silent, film and take times at once. The check has grown from one to two and a half minutes per run (`rehearsal-1.md` gap 3). |
| Tried for this plan | Probe in `.scratch/jam-readiness/sceptic-probe/`: the starter of `d91dcb8` built with `vite-plugin-singlefile` 2.3.4 (MIT licence) gives one file of 1,706,980 bytes. Opened by `file://` in headless Chromium it reached the title, four keys held together moved both players in a round, and a file saved from the page arrived. No page error, no console error. |
| Files and roles | `gameplay-engineer`, in `templates/game-starter/`: `vite.session.config.js` (new), `src/session-log.js` (new), `src/main.js`, `package.json`, `package-lock.json`, `tests/session-browser.mjs` (new), `tests/read-session-log.mjs` (new), `tests/browser.mjs`, `README.md`. |
| Content | `npm run build:session` writes one file, `dist-session/<name>.html`, with the log switched on at build time; the ordinary build carries no log. The log holds the time of each scene change, key press and release by `code`, pointer press, gamepad button, the round result and each frame gap above 50 ms. It reads the scene keys and the window's own input events, so it works with any game made from the starter. The key 0 saves `session-<time>.json` on any screen. `node tests/read-session-log.mjs <file>` prints the measures M1 to M6, M11 and M12 below. `npm run check:quick` runs the unit tests, the build and the opening of a two-player round up to the lessons of SC-4, for use inside a brief; the full check stays the condition for a commit that people will play. |
| Exit test | `npm run check` includes `tests/session-browser.mjs`: it opens the file by `file://`, lets two scripted players play a round, presses 0, reads the saved file, and the reader prints a value for both players. `npm run check:quick` ends in under 40 seconds on a quiet machine. |
| Size, waits for | 2 briefs, one after the other. Waits for SC-4 (same suite and README). |
| From the owner | `OK2` for the merge of SC-4 and SC-5 together, after the agent review. |
| Date | Merged on 28 December. Rehearsal 2 needs it. |

### SC-6. A quarter of an hour at the owner's laptop

| | |
|---|---|
| Goal | The owner knows that the laptop, its keyboard and its sound carry a game for two, and holds the standby build of the day. |
| Gates and evidence | 3 and 4. "Keyboard limits on simultaneous keys of a real laptop are untested" (`gates.md` gate 3); "nobody has listened to any sound of the starter" (gate 5); WebGL in the owner's viewer is unknown (`rehearsal-1.md` part 6). |
| Files and roles | `.scratch/standby/spark-duo.html`, a session build of the merged starter with `OFFERED_MODES = ['duo']`, `release-integrator`. No tracked file. The lead sends the file to the owner in the chat, the same way the session build of 2 January travels. |
| Steps for the owner | 1. Double-click the file, press F11. 2. Press Space: is there music? 3. Hold W, D, the up arrow and the right arrow together and press Space and Enter. 4. Finish one round and start another. 5. Press 0 and send the saved file. With a second person at hand who is outside the pair and the telephone call, the owner hands over the laptop with L2 and stays silent for one round: that is the practice of the watcher's role. |
| Exit test | The owner's codes, and `node tests/read-session-log.mjs` on the owner's file: 6 keys held at once, a round finished, a restart, the longest frame gap printed. |
| What each failure changes | Fewer than 6 keys held: player 2 uses a USB keyboard on the day. Quiet sound: a loudspeaker by cable. The file does not start: the same file as a private page, tried again the same day. Frame gaps above 50 ms more than once a second: the engineer repairs this in SC-7's repair slot. |
| Size, waits for | 1 brief and 15 minutes of the owner. Waits for SC-5. |
| From the owner | `A1 K1 F1` (audible, keys all answered, full screen; 0 for no), `W1` alone or `W2` with a second person, and the file. |
| Date | 28 or 29 December. Rehearsal 2 needs it. |

### SC-7. A practice run of hours 0 to 7 by agents alone, thrown away afterwards

| | |
|---|---|
| Goal | The pair's appointment rests on measured minutes, and each stop in the routines has happened once with nobody waiting. |
| Gates and evidence | 4 at its hour, and through it 2 and 3. "The parallel build, cold play … are unrehearsed" (`rehearsal-1.md` gap 9); two readings of the routines found steps that stop a run (review 47, findings 2 to 5). |
| Files and roles | The run lives in `.scratch/practice-2026-12-29/`: a clone whose `origin` is a bare repository in the same folder, so that every push stays on this machine. The game is the pitch the game master ranks highest for the theme of 2025 in the pitch drill. A written list of placeholder answers keeps the clock running where the day waits for the owner; these answers pass no gate and enter no "Gates" table. Afterwards `producer` enters the minutes and points in `docs/ggj-2027/REHEARSAL-2.md`. |
| Content | `/jam-kickoff` from step 2, one `/jam-wave` with four rows (rules, shapes that tell the players apart, sounds, texts), `/playtest` with a cold play after `SESSION-SHEET.md`, the session build, the reading of its log. |
| Repairs | A routine step, a script or a starter file that stopped the run for more than ten minutes is repaired on 30 and 31 December by the role that owns the file, in one pull request with the measured minutes. The three stops that cost the most minutes are repaired; for every other one `REHEARSAL-2.md` names the way past it, and it goes on the list that SC-8 reads. |
| Exit test | `npm run check` passes in the practice game; `node tests/read-session-log.mjs` prints both players' measures from the cold play; `REHEARSAL-2.md` holds minutes and percentage points for each row of the day. |
| Size, waits for | 8 briefs, up to 3 repairs, 1 review. Waits for SC-2, SC-3, SC-5 and pull request 47. |
| From the owner | `OK3` for the merge. |
| Date | Run on 29 December, repairs merged on 31 December. Rehearsal 2 needs it. |

## The measurements of the day

| Id | Measure | Taken by | Reading, written before the day |
|---|---|---|---|
| M1 | Seconds from the title to the start of the round | Log; the owner notes who pressed | Above 20 s, or a request for help: the title screen loses text and the start line moves to the middle. |
| M2 | For each player, seconds from the start of round one to the first own steering and the first use of the verb | Log | One player never uses the verb in round one, or the two are more than 10 s apart: teaching is the repair at the top of SC-8. |
| M3 | Uses of the verb by each player, round one and last round | Log | The count of one player stays under a quarter of the other's: the next pitch brief asks for equal work for both. |
| M4 | Round finished, and by what ending | Log | Unfinished: gate 3 is open, and the last ten seconds of the log name the place. |
| M5 | Seconds on the result screen, and the input that ended it | Log; the owner notes whether they read it aloud | Under 3 s with a key of the round: the result screen asks for a separate action. |
| M6 | Rounds started with nobody asking | Log | None within 60 s of the result: the reason for another round is the question of the next kick-off. No change of the starter follows from it. |
| M7 | What the two say to each other and when they laugh | The owner, one stroke per remark and one per laugh, by round | Below three remarks in a round: card G-10 has its first evidence against the day's rule. |
| M8 | Help: the words asked, the words given, the time | The owner | Any help: gate 3 is open. |
| M9 | The theme word of each player, from the cards of L4 | The owner | Accepted words in the pair's language are written on the sheet before the pair arrives. One of two names it: "open", with both words. |
| M10 | The sentence as the third person says it back | The owner | Passed when the verb and the twist are both in it. The sheet names both before the call. A laugh or a question before the answer is noted. |
| M11 | Longest frame gap and gaps above 50 ms | Log | The first reading on a physical laptop of the 50 ms target. |
| M12 | Most keys held at once | Log | Below what the players tried by the film: the USB keyboard is part of the booth set-up. |
| M13 | Minutes per row of the day, percentage points per brief, minutes of the owner | `producer`, in `WAVES.md` | These replace the figures of rehearsal 1 in the playbook. |
| M14 | After the pair has left, the owner stands two metres from the laptop and reads the title and result screens aloud | The owner | The smallest line read without effort gives SC-9 its size. The estimate today is 46 world px on a 15.6-inch laptop (`gates.md` gate 6). |

What protects the lessons:

- Three records of the same session stand beside each other: the owner's sheet, the log, the film. Where the sheet and the log differ, both go into the record.
- What the pair does counts ahead of what the pair says about the game. Friends of a maker are kind.
- One pair can show a problem. One pair cannot show that a problem is absent. A passed gate is recorded as "passed by one pair", and the card keeps the status "hypothesis" until a second pair repeats it.
- The build, the sheet and the readings carry a commit time that lies before the pair's arrival.
- The pair knows the maker, sits at reading distance, and has nobody waiting behind them. Rehearsal 2 therefore says nothing about a booth, a vote, two metres, or strangers. Those belong to rehearsal 3.

## Work packages between rehearsal 2 and the freeze

Rehearsal 3 is planned for Saturday 9 and Sunday 10 January 2027. It leaves 11 to 16 January for its repairs, and the last merge is on 17 January, the day before the freeze.

### SC-8. From the session to the starter

| | |
|---|---|
| Goal | A player of rehearsal 3 no longer meets what stopped the pair. |
| Gates and evidence | 1 to 4. The loop from rehearsal 1 to its lessons did not close (`rehearsal-1.md` part 4, last row). |
| Files and roles | `docs/knowledge/game-design.md`: `game-master`. `docs/knowledge/team-craft.md`: the lead. `docs/ggj-2027/REHEARSAL-2.md` and `docs/ggj-2027/PLAYBOOK.md`: `producer`. Files of `templates/game-starter/` that a reading above names: `gameplay-engineer`. |
| Rule of choice | A repair is made when a reading of M1 to M12 was met. At most four, in the order of the table. Every other wish goes to the study list. |
| Exit test | Each repair has a check in `npm run check` that fails on the commit the pair played. The owner's words stand unchanged in the cards. |
| Size, waits for | 2 briefs of records, up to 4 of repairs, 1 review. Waits for the owner's codes and the log. |
| From the owner | The codes of the evening of 2 January, and `OK4` for the merge. |
| Date | Merged on 5 January. |

### SC-9. The booth build

| | |
|---|---|
| Goal | A visitor starts from the title in their own language, two people with gamepads can begin with no keyboard, and a passer-by sees play on the screen. |
| Gates and evidence | 6. No way back to the title, no idle return, no full screen, no choice of mode by gamepad, text at 13 arc minutes (`gates.md` gate 6; `starter.md` parts 3 and 4; `defect-classes.md` D12 and D15). |
| Files and roles | `gameplay-engineer`: `src/scenes/*.js`, `src/controls.js`, `src/main.js`, `src/tuning.js`, `src/demo-players.js` (new), `tests/browser.mjs`, `README.md`. `writer-localizer`: `src/locales.js`. |
| Content | Esc and an on-screen control lead from the result and the pause to the title; 45 seconds without input on the result, the pause or the title return the title to its opening language, mode and sound; F and a control switch to full screen; a gamepad chooses the mode, pauses and resumes; two scripted players play behind the title; goal, score and start line use the size of M14. |
| Exit test | `npm run check` passes with one check for each item that a key, a mouse or a finger can drive. The gamepad path is shown by the owner's hands on two physical gamepads: choose two players, start, pause, leave to the title. Until then the README calls that path unproven. |
| Size, waits for | 4 briefs and 1 review. Waits for SC-8, because both write the scenes. |
| From the owner | Ten minutes with two gamepads, and `OK5` for the merge of SC-9 to SC-11. |
| Date | Merged on 8 January, for rehearsal 3. |

### SC-10. The submission kit and the mock booth sheet

| | |
|---|---|
| Goal | The owner uploads one zip that opens on a double click, with its cover, text and statement of AI use, and runs a table where visitors come and go. |
| Gates and evidence | 5 and 6. No template, no zip, no captures, no booth sheet (`gates.md` part 3, second table). |
| Files and roles | `release-integrator`: `scripts/package-submission.sh`, `templates/game-starter/SUBMISSION.md`, `templates/game-starter/tests/capture.mjs`. `playtester`: `docs/ggj-2027/SESSION-BOOTH.md`. |
| Content | The one-file build of SC-5 without its log, a source archive of the commit, a cover and four pictures from scripted play, the fields of the jam's form, the statement of AI use from `DESIGN.md`, the licence the owner chooses. The booth sheet asks "What stood out?" ahead of every other question. |
| Exit test | `scripts/package-submission.sh <folder> <id> .scratch/submission` ends with a zip whose unpacked copy starts by `file://` in the script's own check. |
| Size, waits for | 3 briefs and 1 review. Waits for SC-5 and the evening of 2 January. |
| From the owner | A picture or a copy of the jam's submission form, the licence, and the place of the practice upload: `I` for a restricted itch.io page, `D` for a development preview. |
| Date | Merged on 8 January, for rehearsal 3. |

### SC-11. One look, chosen on a game that people have played

| | |
|---|---|
| Goal | The owner picks a look on a game whose rule has survived the pair, and rehearsal 3 can test whether visitors name it. |
| Gates and evidence | 5. The starter has one palette and no switch, and neither the routines nor the playbook tested a step where a look is chosen (`looks.md` gaps 1 and 9). |
| Files and roles | `art-director`: one page of samples under `.scratch/looks-2027-01-03/`, `docs/knowledge/art-direction.md`. `game-artist`: `src/art.js`, `src/looks/<id>.js`, `tests/look-browser.mjs` in `templates/game-starter/`. |
| Content | Four live samples of the rehearsal game: three from the owner's picks (ink line, stained glass, chart and diagram), one from a trending indie game as the team's own find, with the expected pick written down before the owner looks (test T1). The chosen look becomes a module that `src/art.js` reads through one constant, drawn into textures at boot, with a shape for each player as well as a colour. |
| Exit test | `node tests/look-browser.mjs` reads a frame: the inks of the look hold the agreed share of it, every text pair reaches 4.5 to 1, and the two players use different textures. |
| Size, waits for | 5 briefs and 1 review. The samples wait for the evening of 2 January; the module waits for the owner's pick. It writes no file of SC-9. |
| From the owner | One number from four on 4 January. |
| Date | Merged on 8 January, for rehearsal 3. |

## The order

| Wave | Dates | Packages that run together | Closes with |
|---|---|---|---|
| 1 | 22 and 23 December | SC-1 and SC-2 | The invitation is with the owner on 22 December |
| 2 | 24 to 26 December | SC-3 and SC-4 | Pull request of SC-1 to SC-3 reviewed and merged on 26 December (`OK1`) |
| 3 | 26 to 28 December | SC-5 | Pull request of SC-4 and SC-5 reviewed and merged on 28 December (`OK2`) |
| 4 | 28 and 29 December | SC-6 with the owner; SC-7 by agents | The owner's log file, the measured minutes |
| 5 | 30 and 31 December | Repairs from SC-6 and SC-7 | Merged on 31 December (`OK3`). The starter, the sheet and the readings stay unchanged until the pair has played |
| Rest | 1 January | None | The lead reads four conditions: people confirmed, laptop passed, minutes entered, weekly reading at 70% or lower. The owner gets one message with the six moments of the day |

Before 2 January: 16 briefs, up to 3 repairs, 3 reviews, and about 40 minutes of the owner. After it: 14 briefs, up to 4 repairs, 4 reviews.

When no pair can come on 2 January, the team still makes the game that day under the same clock, and the pair plays the build of that day on the evening nearest to it, at the latest on 6 January. SC-8 then moves with the pair, and SC-9 to SC-11 keep their dates.

## What the other angles are likely to build, and what waiting costs

| Item | Lesson it waits for | Cost of waiting |
|---|---|---|
| **Showcase** | | |
| Return to the title, idle return, full screen, menus by gamepad | How long people stop between inputs, and what they press when they want to leave (M5 and the log) | 3 briefs between 5 and 8 January. On 2 January the owner presses F5 between two groups. |
| A title that plays by itself | Whether the pair watches the title at all (M1) | 1 brief. No bystander is present on 2 January. |
| Text for two metres | M14 | The same brief, with a measured size. |
| Zip, source archive, captures, cover, form, AI statement | Nothing from the pair; gates 1 to 4 do not read them | 3 briefs before 9 January. The owner's look at the form is the slow part, and SC-10 names it. |
| An event list walked by the suite (cause, sound, motion, sentence) | Which silent or unmoving event the pair notices | About 2 briefs. On 2 January a silent event passes the checks; the cold play and the owner's ears are the only guard. |
| Contrast and palette checks | The look (SC-11) | The starter's text at rest stands at 5.2 to 1 or higher; the blinking start line and the side of a player who is out reach 2.9 at their lowest (`defect-classes.md` part 3). The pair meets those two on 2 January. |
| **Clock** | | |
| Bots as a module, tables of rounds, a rule model in Node for two players | Whether balance is what the pair stumbles over | 2 briefs. A lopsided rule is found by the owner at hour 3 or by the pair. |
| `/jam-night`, capture scripts, further routines | The wave records of 2 January | A one-day rehearsal has no night. The night routine meets its own test in rehearsal 3. |
| Ready-made rules for the three tricks (day and night, circle of counters, one big hit) | Which social act makes the pair turn to each other (M7) | Perhaps two hours of the jam, when the chosen pitch builds on one of them. |
| **The owner's taste** | | |
| Look modules, samples from trending indie games, dark realistic 3D | A rule worth dressing, and what the pair says at L6 | The pair sees plain shapes, so 2 January teaches nothing about looks. 5 briefs move from an ample week to one whose allowance is unknown. |
| Studies of further looks, games and genres | The gaps that the session shows | One week of study. The nine pitches of the drill already serve as practice for two at one device. |
| The owner's six play notes and the play of With Interest | Nothing | Test T2 reads "failed" on 2 January, and the owner's hours go to the pair. |
| Godot | Rehearsal numbers from the browser | None before the jam. |

## Left out on purpose

- **Everything for a watcher or a judge before 2 January.** Reason: gates 5 and 6 belong to rehearsal 3, and the pair needs none of it.
- **Changes to the sample game Spark.** Reason: every new game replaces it. SC-4 stays because it is a module that new games keep.
- **An answer to every refused press in the starter.** Reason: the verb of the day is unknown. The engineer's brief on the day asks for it, and the film shows whether people press into silence.
- **Balance work on With Interest.** Reason: one player, and nobody has played it.
- **A text layer beside the canvas for listeners.** Reason: `defect-classes.md` gap 10. The owner may ask for it at any time.
- **A second pair in the plan.** Reason: the owner brings the people. With `P2` the same sheet serves both pairs one after the other, on the same build.

## The three assumptions most likely to be wrong

| Assumption | Why it may be wrong | Cheapest test before 2 January |
|---|---|---|
| Seven hours are enough from a theme to a build a pair can play, through routines that have never run | Rehearsal 1 took 76 working minutes for one player with one engineer. A wave for two players adds checkouts, rejected pushes, and a check that takes two and a half times as long. | SC-7 on 29 December: the minutes of each row. No time of the owner. |
| Three outside people come on the day after New Year's Day, and the owner is present at six moments | The play of With Interest has waited for the owner since 15 December, and 0 of 6 play notes exist. Nobody is invited. | L1 today, with an answer by 26 December. The date on which the owner does the 15 minutes of SC-6 shows how long a turn of the owner takes. |
| What waits can be built between 3 and 8 January | It is 14 briefs and up to 8 more of repairs and review: 24 to 37 points of the weekly figure at 1.7 each. The allowance is known to be ample until 2 January, and nothing is known of the week after it. | Multiply the points per brief measured in SC-7 by 22. Above 60 points of the week, the part of SC-11 that needs no pick (the constant and the module shape in `src/art.js`) runs on 30 December in a branch of its own and is merged after the pair has played. |

## Questions for the owner

| Number | Question | Codes | In force without an answer |
|---|---|---|---|
| 1 | Who comes on 2 January, none of them having seen the project? | `P1` a pair, and one more person by telephone. `P2` two pairs and the telephone. `P0` nobody that day | `P1` |
| 2 | At what hour does the pair sit down, and in which language do they play? | `T` and the hour, then `E`, `J` or `Z`: for example `T17 Z` | `T17`, and the owner names the language on the day |
| 3 | What can stand on the table? | `B1` laptop alone, `B2` laptop and a USB keyboard, `B3` both and two gamepads | `B1` |
| 4 | Rehearsal 3 on 9 and 10 January? | `R3Y`, or `R3` and another date before 17 January | `R3Y` |
| 5 | Is a jam site chosen, and does its rule allow AI tools? | `S1` chosen and allowed, `S2` chosen and rule unread, `S0` open | `S0`. No package before 2 January depends on it, and every hour spent after 2 January does. |

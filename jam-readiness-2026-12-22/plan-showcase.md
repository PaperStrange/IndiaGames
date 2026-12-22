# Jam readiness, planned from the showcase

Written on 22 December 2026 for the lead, on `origin/main` at `d91dcb8`. Dates are UTC.

Marks used for sources: `gates.md`, `starter.md`, `defect-classes.md`, `polish-suites.md`, `looks.md` and `rehearsal-1.md` are the maps in `.scratch/jam-readiness/`. "Study" is `docs/ggj-2027/RESEARCH.md`. "Answers" is `OWNER-ANSWERS-2026-12-22.md`. "Drill" is `.scratch/pitch-drill/<year>/check.md`. `S/` is `templates/game-starter/`. "Probe" marks a run made for this plan; scripts are in `.scratch/jam-readiness/plans/showcase-probe/`. "Hypothesis" marks a statement about people that no person has tested.

## 1. The visit, backward

Three hours at a table hold about 180 rounds when one round with its change-over takes 60 seconds, so about 60 pairs at three rounds each (arithmetic on the figures of `gates.md` part 5).

```mermaid
flowchart LR
    aisle["Aisle<br/>SC-2, SC-6, SC-7"] --> seat["Two seats<br/>SC-3"]
    seat --> round["Round<br/>SC-3, SC-4"]
    round --> result["Result<br/>SC-5"]
    result -- "both press again" --> round
    result -- "nobody presses, or T" --> aisle
    round -- "both leave" --> aisle
    result --> vote["Vote<br/>SC-6, SC-10"]
```

| Moment | What has to happen | What a visitor meets on `main` today | Package |
|---|---|---|---|
| The vote | They name one thing, and it is the strength the owner chose | No question sheet; "visitors" has no number (`gates.md`, gate 5) | SC-6, SC-10, SC-12 |
| The restart | Both want revenge and get it with the key under their thumb | A result that players skip after 0.8 s (`starter.md` part 4; repair under way); no count of rounds won | SC-5 |
| The shout | One does something to the other within 15 seconds | The two players score side by side and have no action on each other (`gates.md`, gate 3) | SC-4 |
| Understanding | Each learns their own two actions with their own hands | One dim line for both; the action of one player removes the lesson of the other (`starter.md` part 4) | SC-3 |
| Sitting down | Each sees which seat and which key are theirs | "Press Space" starts a round for one person (`gates.md`, gate 3) | SC-3 |
| Stopping | The screen shows two people doing something to each other, in letters readable from two metres | A title that stands still; text at 8 to 10 arc minutes on a laptop (`gates.md`, gate 6) | SC-2, SC-6, SC-7 |
| The table between two pairs | The next pair meets a fresh game | The result of the last pair, in their language, with their mute, until a reload (`gates.md`, RUN-1) | SC-1 |
| Opening the table | The build starts from a file, with no network | A blank page on a double click (`gates.md`, RUN-2) | SC-9 |

## 2. The packages

Every package writes in its own checkout. Roles are the agents of `.claude/agents/`. A size of one brief is one agent with one step and one exit test. Text on screen always enters in `en`, `ja` and `zh-Hans`; the last two stay labelled as drafts.

### SC-1. The table resets itself

| | |
|---|---|
| Goal | A new pair meets the title in the opening language, with sound on and both seats free, without anybody touching the laptop between two visits. The owner puts the game in full screen with one key. |
| Serves | Gate 6. Evidence: `gates.md` gate 6 table, rows 1, 2, 4 and 5; `starter.md` part 4, "Return to the title after idle time"; `defect-classes.md` D12 and D15 (part 4, rows 11 and 13); draw size: `starter.md` part 4, "Reading from two metres". |
| What is built | **Seams.** `S/src/seats.js` gives each seat one source of moves (a person's keys, touch half or pad, or the machine) and notes the last input of each. `S/src/feel.js` receives burst, shake, flash and floating numbers from the sample scene. `S/src/events.js` lists each event with its sound, strength and sentence. `S/src/demo-player.js` receives the two bot loops of `S/tests/browser.mjs:645-661` and `:718-749`. `S/src/controls.js` holds one list of the actions and keys of each seat. The scene `join` stands between title and round. All names, text keys, text sizes and numbers of SC-2 to SC-7 enter here, with the calls from the play scene to the lessons, the seats, the events and the table log, so that the later packages write in their own files.<br/>**Reset.** With no input from anybody the game returns to the title: join 15 s, round 15 s, result 25 s, pause 45 s (`TUNING.booth`; `?idle=<seconds>` sets one value for all four). T returns to the title from pause and result, and both screens show it with a touch target. Each return restores the opening language, the sound and the free seats.<br/>**Screen.** F and a control on the title switch full screen. The canvas is drawn at 1920 × 1080 while world coordinates stay 1280 × 720. An uncaught error stops the game and shows a plate with the version, the message and "F5 starts again".<br/>**Checks.** `S/tests/support.mjs` holds the shared helpers. `S/tests/run.mjs` runs every `*browser.mjs`, or the topics named on the command line. `npm run check:quick` is unit tests, build and the booth topic. |
| Files and writers | `gameplay-engineer`: `S/src/main.js`, `seats.js`, `feel.js`, `events.js`, `demo-player.js`, `controls.js`, `art.js`, `sounds.js`, `tuning.js`, `modes.js`, `locales.js`, `S/src/scenes/*`, `S/index.html`, `S/package.json`, `S/tests/support.mjs`, `run.mjs`, `browser.mjs`, `booth-browser.mjs` |
| Exit test | `npm run check:quick` passes in at most 60 s on a quiet machine, and `npm run check` passes. Observation with `?idle=2`: join, round, pause and result each reach the title within 3 s; a visit left in Japanese and muted returns to English with sound on; `scale.isFullscreen` is true after F; an error thrown in the page shows the plate. |
| Known before the start | Probe: at 1.5 times the size a click and a steering pointer meet the same world coordinates, and a frame takes 16.9 ms on average in software rendering; at 2 times it takes 33.2 ms. The size is therefore 1.5. T is the key because browsers use Esc to leave full screen. |
| Size, waits for | 3 briefs, one after the other. Waits for the merge of the two-player repairs that are under way. |
| From the owner | Nothing |
| Merged | 27 December. Rehearsal 2 needs it. |

### SC-2. The demo that makes people stop

| | |
|---|---|
| Goal | Somebody who walks past sees two figures chase and rob each other within any ten seconds, reads the one sentence beside them, and knows it is a game for two. |
| Serves | Gates 1 and 6. Evidence: `gates.md` gate 6, "The title screen shows no play"; Study, question "What a bystander sees in the opening ten seconds"; `starter.md` part 4, "Demo that plays by itself: No". That a moving title stops people is a hypothesis. |
| What is built | The title scene runs a real two-seat round of the game underneath, played by `demo-player.js` for both seats. The name of the game, the one sentence and the two key signs stand on one band in the lower third. The demo has no effect sounds; the music goes on once a visit has allowed sound. The policy gathers, hunts the richer figure and flees from threats, and the demo round opens on a staged position, so that the first robbery comes at once. With reduced motion the title shows the staged position and stands still. Any input ends the demo and opens the seats. |
| Files and writers | `gameplay-engineer`: `S/src/scenes/title-scene.js`, `S/src/demo-player.js`, `S/tests/demo-browser.mjs` |
| Exit test | `npm run test:browser -- demo`. Observation from the event log of five minutes of demo: every window of ten seconds holds at least one robbery and one pickup, 0 page errors, and the first key reaches the join screen within 100 ms. |
| Size, waits for | 2 briefs. Waits for SC-1 and SC-4. |
| From the owner | One test of ten seconds with a clip (assumption 1) |
| Merged | 29 December. Rehearsal 2 needs it: the policy is also the bot of the new game's browser suite. |

### SC-3. Two seats, two keys

| | |
|---|---|
| Goal | Two strangers sit down, each presses the key shown on their side, sees their own figure do the verb, and is in a round within ten seconds. Nobody explains anything. |
| Serves | Gates 3 and 6. Evidence: `gates.md` gap table of gate 3, rows 1 and 2; `starter.md` part 4, "Teaching in the opening seconds", and part 7, item 6; `defect-classes.md` D8; Drill 2025: "A shy stranger beside a frantic one is a common booth pair". |
| What is built | **Seats.** The screen has two halves, placed like the hands on the keyboard. Each half shows a figure, the drawn action key at 120 world px and the word "Press". The key signs come from the list of the seat's actions, so a game with one key per person shows one key. The press makes the figure dash with its sound and lights the half; from then on the player steers the figure inside the half. Space or Enter on the title takes that seat at once. A tap takes the half it touches, and a pad's button 0 takes the next free seat.<br/>**Goal.** When both are in, "3, 2, 1" stands beside one line with the goal and the length of the round.<br/>**Lessons.** `S/src/coach.js` keeps one lesson per player beside their own figure, with the names of their own keys. It ends with that player's own action and returns after 6 s without one.<br/>**One person alone.** After 8 s the free half offers "Press again to play the machine". The machine also takes over a seat after 12 s without input in a round, with the sign "Press Enter to come back", and the key returns the seat at any moment. A game whose rule needs a human face sets `MACHINE_PARTNER` to `false` in `S/src/modes.js`; the half then says "This game needs two. Wave somebody over."<br/>**One-player games.** With `OFFERED_MODES = ['solo']` the screen has one seat. The starter offers `['duo']`. |
| Files and writers | `gameplay-engineer`: `S/src/scenes/join-scene.js`, `S/src/coach.js`, `S/tests/join-browser.mjs`. `writer-localizer`: `S/src/locales.js` |
| Exit test | `npm run test:browser -- join`, with real keys and touches. Observation: Space then Enter, and Enter then Space, each start a round within 4 s of the second key; after player 1 has moved and dashed, player 2's lesson is still on screen with player 2's key names; a lone visitor reaches a round against the machine, and Enter takes the seat back in the middle of it. The same topic passes with `['solo']`. |
| Size, waits for | 3 briefs (engineer, writer, one cold play by `playtester`). Waits for SC-1. |
| From the owner | Nothing |
| Merged | 27 December. Rehearsal 2 needs it. |

### SC-4. Something to shout about

| | |
|---|---|
| Goal | Within the first 15 seconds one player robs the other, both see and hear it, and the robbed one has a way to answer. |
| Serves | Gates 3 and 5. Evidence: `gates.md` gate 3: in at least 7 of the 10 awarded games at one screen people play against each other, and the starter's sample "scores in parallel"; `defect-classes.md` D3 and D6 (four games and three games); `polish-suites.md`, item 7 of its last part: one event list opens 39 kinds of check; cards G-10 and G-11. That this rule brings a laugh is a hypothesis. |
| What is built | **Rule of the sample.** A dash into the other figure knocks three light motes out of it (30 points, or what it has). They scatter, and both may gather them. The robbed figure cannot be hit again for 1.2 s and loses its combo. A dash reaches 198 world px; in the same 0.16 s a figure at full speed moves 67 px sideways, and the two radii add up to 36, so a player who sees it coming can step aside.<br/>**Impact.** `feel.js` knows three strengths, each with its length of freeze (0, 60 and 120 ms), shake, burst and still form for reduced motion. The third strength belongs to the last life and to the end of the round alone. The last ten seconds have their own ground colour and a large clock.<br/>**Answers.** A dash during its cooldown gives a short sound and a mark on the figure. A player who is out reads "Out" on their side.<br/>**Events.** The suite walks `events.js`: each event is caused with real keys and has to start a sound, change the picture within 300 ms, and raise no error when two events meet in one frame. |
| Files and writers | `gameplay-engineer`: `S/src/rules.js`, `S/src/scenes/play-scene.js`, `S/src/feel.js`, `S/src/events.js`, `S/src/demo-player.js` (the two policies), `S/src/tuning.js`, `S/tests/rules.test.mjs`, `S/tests/events-browser.mjs`. `game-designer`: `S/DESIGN.md` |
| Exit test | `npm test` and `npm run test:browser -- events`. Observation from 40 rounds between two machine policies, "always hunts" and "always gathers": each wins between 35% and 65%, and the first robbery comes within 15 s in at least 36 of the 40. |
| Size, waits for | 3 briefs. Waits for SC-1. |
| From the owner | One test with one other person (assumption 3) |
| Merged | 27 December. Rehearsal 2 needs the impact strengths, the event list and its suite; the robbery is the worked example that the new game replaces. |

### SC-5. One more round, and what the table remembers

| | |
|---|---|
| Goal | The pair sees who won, how it stands between them, and one fact to tease each other with; each presses their own key and the next round begins. The owner reads afterwards what the table counted, and could watch the faces all the time. |
| Serves | Gates 3, 4 and 6. Evidence: `starter.md` part 4, "Restart without explanation"; `gates.md` part 3: no field anywhere for start, end, restart and help; the owner watches in silence (`docs/ggj-2027/README.md`, step 5). |
| What is built | **Result.** The verdict stands at 84 world px with the winner's figure at four times its size, the points of both, one of three facts (most robberies, longest combo, closest finish; the one farthest from the other player's value) and the count of rounds won in this visit. The screen holds for 2.5 s before it takes keys. The next round begins when both have pressed; when one has pressed, it begins after 5 s with the machine in the other seat.<br/>**Table log.** `S/src/table-log.js` counts each visit: language, seats taken, seconds from the first key to each player's first move and first dash, lessons shown again, rounds, restarts, how the visit ended, errors. It holds numbers alone: no name, no picture, no typed text. It stays in the browser under the storage key of the game (`<game-id>:v1`). `?log` shows it as one table with a control that copies it. |
| Files and writers | `gameplay-engineer`: `S/src/scenes/over-scene.js`, `S/src/table-log.js`, `S/tests/rematch-browser.mjs`, `S/tests/table-log.test.mjs` |
| Exit test | `npm run test:browser -- rematch`. Observation: with both dash keys pressed every 0.3 s the verdict stays for 2.5 s; after three rounds the count is right; `?log` shows one row per visit whose numbers equal the script's own. |
| Size, waits for | 2 briefs. Waits for SC-1. |
| From the owner | Nothing |
| Merged | 27 December. Rehearsal 2 needs it: the log carries the measured half of gate 3. |

### SC-6. Seen from the aisle

| | |
|---|---|
| Goal | A visitor recognises the game from three metres and could describe its look to a friend. The owner chooses a look for a jam game from moving samples in five minutes. |
| Serves | Gate 5, and gate 6 for text. Evidence: Answers, picks 1, 6, 10 and 14, and yes to Patapon and the menus of Persona 5, with "give more options in trending indie games"; `looks.md` part 2 (one file holds the look, no switch, no contrast or colour check) and part 3; `gates.md`: 54 world px give 16 arc minutes at two metres on a 13.3-inch laptop; cards A-1, A-2, A-7, A-11, A-13. |
| What is built | **Switch.** `S/src/look.js` names the look of a game. A look is one file with its inks, text pairs, figures, key signs, ground per state, and the band that carries words. Textures are drawn at start through `Path2D` at 1.5 times the size, with no filter per frame.<br/>**Five looks.** `pixel`, `ink-line`, `stained-glass`, `chart`, and `find`: a look outside the owner's picks that the art director takes from trending indie games, with a written source read in full for each of at least two games. Each look shows the same scenes and states and spends its delicate drawing on two things. From Patapon all five take white eyes and one moving part on the beat; from the menus of Persona 5 the title, the seats and the result take one main hue, one tilted band and the brightest area on what matters now. Characters and scenes are the team's own.<br/>**Two metres.** Everything a watcher needs (name, sentence, key signs, goal, points, clock, verdict) has at least 56 world px: 16.6 arc minutes at two metres on a 13.3-inch laptop. |
| Files and writers | `art-director`: the look records in `docs/ggj-2027/LOOKS.md` with inks, contrasts, detail budget, sources and expected pick. `gameplay-engineer`: `S/src/look.js`, `S/src/art.js`, `S/tests/look-browser.mjs`. `game-artist`: `S/src/looks/pixel.js`, `ink-line.js`, `stained-glass.js`, `chart.js`, `find.js`, and the page with the five demos |
| Exit test | `npm run test:browser -- look` for each of the five values. Observation, read from a snapshot of the frame: every pixel is an ink of the look or lies between two; every text has 4.5 to 1; each player's ink has 3 to 1 against the ground and a figure of its own; watchers' texts have 56 world px or more in three languages; the count of texts read is above 0. |
| Size, waits for | 7 briefs (1 record, 1 switch, 5 looks). The switch waits for SC-1; the looks wait for the record and the switch. |
| From the owner | On the page with the five moving samples: the number of the strongest and the number of the weakest, for example "3 1" |
| Merged | Switch and `pixel` on 27 December, all five on 29 December. Rehearsal 2 uses them at its look pick; gate 5 is tested in rehearsal 3. |

### SC-7. Sound across the table

| | |
|---|---|
| Goal | In a noisy room each player hears their own figure, both hear the robbery and the end, and people nearby turn their heads. |
| Serves | Gates 5 and 6. Evidence: `gates.md` gate 5: "Nobody has listened to any sound of the starter or the games"; `starter.md` part 4, "Volume: No", and one music loop for every screen; `defect-classes.md` D4 (four games); NYU and Saskatoon give an audio award (Study). |
| What is built | A master chain with a volume in ten steps on the keys 9 and 0, shown on screen, and a limiter. Seat 1 sounds low and square, seat 2 high and round, for the same action. Robbery, last life, win and the "3, 2, 1" stand at least 6 dB above the music. The music has three layers: title, round, last ten seconds. Every one of the ten event sounds exists in two variants, A and B. A page plays each sound over the music by number. |
| Files and writers | `audio-designer`: `S/src/sounds.js`, `S/tests/loudness-browser.mjs`, and the listening page under `.scratch/` |
| Exit test | `npm run test:browser -- loudness`. Observation from `Tone.Offline` renderings: the peak of the whole mix stays at or below -1 dBFS with both players acting at once; the four named sounds have at least 6 dB more level than the music; 0 page errors in 40 frames with six sounds each. |
| Size, waits for | 2 briefs. Waits for SC-1. |
| From the owner | Ten minutes with the loudspeaker that goes to the jam: the letter of the better variant for each number, for example "1A 2B 3A". The chosen variants enter with SC-11. |
| Merged | 27 December, the owner's letters on 31 December. Rehearsal 2 runs with it. |

### SC-8. Three frames and one shout

| | |
|---|---|
| Goal | At hour zero the owner picks between pitches whose opening ten seconds and whose first shout are already written down, so that the pick is a pick for the table. |
| Serves | Gates 1, 2 and 3. Evidence: Study, "What the study changes", item 1; Drill of all three years: the game masters found the same faults at the table before any code: a waiting habit that nothing beats (2026-2, 2026-3), a theme that the screen never shows (2024-2, 2025-3), three to four keys held at once (2024-3, 2025-2, 2026-1); study items 2 and 6 of `game-design.md` are open. |
| What is built | Two studies with sources read in full: what lets a stranger join a party game within a minute, and what the waiting or weaker player does in games for two. A second reading of the ten awarded games at one screen: what one player does to the other. Their cards enter `game-design.md`.<br/>The pitch gets five table questions: the screen at second 3, 6 and 10 in one line each; what one player does to the other within 15 seconds and what the other shouts; which picture shows the theme without a word; how many keys each player holds at once (two at most); what happens beside a player who does nothing for 20 seconds. The game master answers them for each pitch and models the last one. The nine pitches of the drill are scored by these questions as the worked example. |
| Files and writers | `game-master`: `docs/knowledge/game-design.md`. `game-designer`: `docs/ggj-2027/TABLE-QUESTIONS.md`. The lead: `.claude/skills/jam-kickoff/SKILL.md`, `docs/ggj-2027/PLAYBOOK.md`, `.claude/agents/game-designer.md`, `.claude/agents/game-master.md` |
| Exit test | `git show <branch>:docs/ggj-2027/TABLE-QUESTIONS.md` lists nine scored pitches. Observation: a `game-designer` with a fresh context and the theme "Echo" returns three pitches that answer all five questions, and the game master's check names one fault with a number in each. |
| Size, waits for | 3 briefs. Waits for the merge of pull request 47 and of the owner's answer cards, which write in the same files. |
| From the owner | Nothing |
| Merged | 27 December. Rehearsal 2 needs it at its opening hour. |

### SC-9. Opens with a double click

| | |
|---|---|
| Goal | The owner unzips one folder on any laptop, double-clicks one file and has the game, with no network and no terminal. The owner uploads a package in which every file exists. |
| Serves | Gate 6 and the upload before it. Evidence: `gates.md`, RUN-2 and the table of rehearsal 3 (zip, source archive, captures, cover, statement of AI use: no script, no template); `starter.md` part 6. Probe: the starter built into one `index.html` of 1.7 MB with `vite-plugin-singlefile` 2.3.4 (MIT) started from `file://` with the network off, played a two-player round to the result and started the next one. |
| What is built | `npm run build:file` writes that single page. `scripts/package-submission.sh <game-folder> <game-id> <output-root>` runs the export, then writes the zip with the page and a text file of the controls in three languages, the source archive from `git archive`, and the captures; it unzips its own zip and plays it from `file://` to the second round. `S/tests/capture.mjs` takes from the demo and a two-player round five stills (title, seats, robbery, last ten seconds, verdict), a clip of 20 s and a clip of 10 s. `templates/jam-submission/SUBMISSION.md` holds every field known from the study with "owner to confirm", the licence line of card M-1, and the statement of AI use in a long form for the upload and a form of two sentences to say aloud. |
| Files and writers | `release-integrator`: `scripts/package-submission.sh`, `S/vite.file.config.js`, `S/package.json`, `S/tests/capture.mjs`. `writer-localizer`: `templates/jam-submission/SUBMISSION.md`. The lead: `.claude/skills/jam-ship/SKILL.md` |
| Exit test | `scripts/package-submission.sh templates/game-starter game-starter .scratch/<new folder>` ends with status 0. Observation: the unzipped page reaches the second round offline; the list of the output holds the zip, the source archive, five stills, two clips and the manifest with a sha256 for each. |
| Size, waits for | 3 briefs. Waits for SC-2 and SC-4, because the captures come from the demo. |
| From the owner | Nothing now; the practice upload belongs to SC-12 |
| Merged | 29 December. Rehearsal 2 needs the single page; the package waits for rehearsal 3. |

### SC-10. The table kit

| | |
|---|---|
| Goal | The owner sets the table up from one page, stays silent with a sheet in hand, and knows a week ahead whether two people fit on this laptop. |
| Serves | Gates 1 to 6. Evidence: `gates.md` part 3, both tables: sheets, order of questions, notes on filming, set-up and card are absent; part 4: "Whether two adults fit at one keyboard and whether that laptop registers all their keys at once"; `rehearsal-1.md` part 4: lessons and iteration speed have no step that collects them. |
| What is built | **`docs/ggj-2027/BOOTH.md`**: the hour before opening (screen towards the aisle, two chairs, loudspeaker, F, volume, notifications and sleep off, power, a second keyboard in the bag), the ten seconds between two pairs, what the owner says (nothing, then "What stood out?"), the two sentences on AI, and the questions for the site: table, power, own screen and loudspeaker, solo entry, time, who votes, categories, prepared code, AI.<br/>**`docs/ggj-2027/SESSION-SHEET.md`**: page 1 for gates 1 to 4 (the pair plays cold; then "What was the theme?"; then the sentence for the third person, once, with room for the exact words; tally marks for each laugh and each shout), page 2 for gates 5 and 6 (six visitors; "What stood out?" before any other question; what a person two metres away reads aloud). Players agree before any filming, the film stays outside the repository, and each person is a label. The base is `FACILITATOR.md` and `SESSION.md`.<br/>**Day card for rehearsal 2** on the same sheet: 09:00 theme, 09:45 pick, 11:30 the owner plays a full round (gate 4), 12:00 look and strength, 15:30 the single page on the owner's laptop, 16:00 the pair and the third person (gates 1 to 3), 17:00 five lessons and the copied table log. Rehearsal 1 reached a build with a full check after 45 working minutes, so 11:30 holds a repair as well.<br/>**`?check`**: a page of the game that counts keys held at once, pads and their buttons, touch points, the state of the sound, and the size of 56 world px on this screen.<br/>**`templates/table-card/index.html`**: a card for paper or for a phone standing on the table, with name, sentence and key signs taken from the game's own texts. |
| Files and writers | `playtester`: `SESSION-SHEET.md`. `release-integrator`: `BOOTH.md`. `gameplay-engineer`: `S/src/device-check.js`, `S/tests/device-check-browser.mjs`. `game-artist`: `templates/table-card/index.html` |
| Exit test | `npm run test:browser -- device-check`: with six keys held by Playwright the page shows 6. Observation: a `playtester` with a fresh context fills the sheet from a recorded two-machine round and finds a place for every fact. |
| Size, waits for | 4 briefs. The two documents wait for pull request 47; the page and the card wait for SC-1 and SC-6's switch. |
| From the owner | Three minutes on the booth laptop with `?check`: hold W, D, Space, Up, Right and Enter together and answer "K6" or the number shown; "P0", "P1" or "P2" for pads that take a seat |
| Merged | Documents 27 December, page and card 29 December. Rehearsal 2 needs the sheet and the page; the booth page serves rehearsal 3. |

### SC-11. Three hours without a person

| | |
|---|---|
| Goal | On 2 January and at the site the table runs for three hours without a stop, and a new game keeps everything of SC-1 to SC-7 without extra work. |
| Serves | Gates 3, 4 and 6. Evidence: `starter.md` part 3: an error inside a game step ends the loop for good; part 5: "restart many times in a row" is covered by no test; `rehearsal-1.md` part 6: a repair of the starter does not reach a game that exists already, so the starter has to be right before the theme. |
| What is built | **Mock crowd.** `S/tests/showcase.mjs` sends eight kinds of visits through real keys: eager pair, shy beside frantic, one person alone, one who sits down in the middle of a round, a pair that leaves in a round, a visit in another language with mute, keys held through every change of screen, pause and leave. Two runs of 90 minutes.<br/>**A second game.** In a private clone one engineer scaffolds the drill's "Same Potato" with its repaired numbers, up to a full round. Its verb is one key per person with no steering, the farthest from the sample.<br/>**Close.** Cold play by `playtester`, the owner's sound letters, `S/README.md` and `S/DESIGN.md` brought to the state of the code, review by `independent-reviewer`, repairs. |
| Files and writers | `playtester`: `S/tests/showcase.mjs`. `gameplay-engineer`: repairs, `S/README.md`. `audio-designer`: `S/src/sounds.js` (the owner's letters). The second game stays under `.scratch/` |
| Exit test | `node tests/showcase.mjs --minutes 90`, twice, and `npm run check` in at most 6 minutes on a quiet machine. Observation: 0 page errors; at least 80 visits per run; every visit begins on the title in the opening language with sound on; used memory at minute 90 at most 1.5 times that at minute 10; no frame gap above 500 ms after the opening minute. For the second game: a full round, `check:quick` passes, and its diff leaves `seats.js`, `table-log.js`, `join-scene.js`, `title-scene.js` and the booth suite untouched. |
| Size, waits for | 5 briefs. Waits for all packages merged on 29 December. |
| From the owner | The sound letters of SC-7. A number without a letter keeps variant A. |
| Merged | 31 December. Rehearsal 2 needs it. On 1 January no file of the starter changes. |

### SC-12. The mock showcase, and what both rehearsals teach

| | |
|---|---|
| Goal | Before the jam the owner has stood beside the table once while strangers walked up, and the frozen starter holds what those people showed. |
| Serves | Gates 5 and 6, and the open rows of gates 1 to 4. Evidence: `gates.md` part 3, table of rehearsal 3 (nothing of it exists); `docs/ggj-2027/README.md` steps 6 and 7. |
| What is built | **3 to 8 January.** The table log and sheet of rehearsal 2 name the three places where the pair lost the most seconds or asked for help. Each becomes one repair in the starter with one check, and one card. The owner's one word per look and sound goes to its keeper.<br/>**Rehearsal 3, Saturday 9 January 13:00 to Sunday 10 January 13:00.** A new theme from the practice list, waves and one night by the routines. 13:00 to 14:00 on Sunday: package and practice upload by the owner to a page with restricted access on itch.io. 14:00 to 17:00: the table, set up from `BOOTH.md`, with six visitors in three pairs who have met neither game. Gate 5 is read as passed when four of the six name the owner's strength; that number is the team's hypothesis.<br/>**11 to 16 January.** The same rule for the lessons of rehearsal 3. Fluent readers check the Japanese and Chinese lines of the seats, the lessons and the result, where the owner finds them. Merge on 16 January, one run of SC-11's crowd on 17 January, frozen from 18 January. |
| Files and writers | The files of the three repairs, by the role that owns each; `docs/ggj-2027/REHEARSAL-2.md` and `REHEARSAL-3.md` by the lead; cards by `game-master` and `art-director`; `BOOTH.md` and `SUBMISSION.md` by `release-integrator` |
| Exit test | `npm run check` and one crowd run on the commit of 16 January. Observation on 10 January: the uploaded page plays in a clean browser on a second device, and the sheet holds six rows written by the owner. |
| Size, waits for | 8 briefs outside the waves of rehearsal 3 itself. Waits for rehearsal 2. |
| From the owner | The date (question 2), six visitors, one upload, the sheet |
| Merged | 8 January and 16 January. It belongs to the time after rehearsal 2. |

## 3. Waves

Three pull requests to `main` carry the work: A on 27 December, B on 29 December, C on 31 December. Every path in them is governed. Each has one review of its exact commit and one readback of the Pages address. One agent at a time measures frame times, loudness and bot rounds, because suites disturb each other on four cores (`rehearsal-1.md` part 3). At most five agents run at once: the designer of SC-8 follows the game master, and the captures of SC-9 begin when SC-2 is committed.

| Wave | Days | Rows that run together | Ends when |
|---|---|---|---|
| 0 | 22 to 23 December | Outside this plan: the two-player repairs, pull request 47, the answer cards | All three are on `main` |
| 1 | 23 to 24 December | SC-1 (engineer, alone in `S/`); SC-8 (game master, designer); SC-10 documents (playtester, release integrator); SC-6 record (art director) | `check:quick` passes and the names for all later packages are pushed |
| 2 | 25 to 26 December | SC-4 (engineer); SC-3 (a second engineer, writer); SC-5 (a third engineer); SC-7 (audio designer) | Two people could play: title, seats, round, verdict, next round |
| 2b | 26 December | SC-6 switch and `pixel`, the arithmetic of SC-4 (designer), cold play of SC-3 | Pull request A is reviewed; merged 27 December |
| 3 | 27 to 28 December | SC-2 (engineer); SC-6 `ink-line`, `stained-glass`, `chart`, `find` (one artist per file, two at a time); SC-9 (release integrator, writer); SC-10 page and card | Pull request B is reviewed; merged 29 December |
| Owner | 28 to 30 December | The single page on the owner's laptop, the page of five looks, the listening page, the three tests of part 5 | Codes "3 1", "1A 2B …", "K6 P0", and the three answers |
| 4 | 29 to 31 December | SC-11: crowd run at night, second game, cold play, repairs, review | Pull request C merged 31 December |
| Rest | 1 January | The owner copies the single page to the laptop and lays out the sheet | The commit of `main` for rehearsal 2 is written on the day card |

After rehearsal 2: SC-12, 3 to 17 January.

When a date is missed, SC-6 `find`, SC-6 `chart` and the table card move behind rehearsal 2, in this order. SC-1, SC-3, SC-4, SC-5, SC-8 and the sheet of SC-10 carry gates 1 to 4 and keep their dates.

## 4. Left out on purpose

| Left out | Reason |
|---|---|
| Joining by phone or QR code, and online play | Both need a network and a server at the table. The single page of SC-9 needs neither. |
| A look in dark realistic 3D (the owner's pick 12) | The starter draws in 2D with Phaser. The pick stays on record for the question of Godot or Unity after the rehearsals. |
| Microphone, camera and phone sensors as an unusual way to play | Five awarded games rest on one, and each asks for a permission or a device. A pitch may name one; `seats.js` is the place where it enters. |
| A check of pads by an emulated device | `AGENTS.md` forbids fakes in tests, and this machine offers no virtual input device. The owner's "P" code covers real pads. |
| A restart by itself after an error | `AGENTS.md` asks for a stop at the point of error. The plate shows the message, and F5 takes one second. |
| Text beside the canvas for screen readers | Defect class D5. No gate reads it, and it asks for a second presentation of every round. |
| More content for the sample game | Visitors at the site never see it. Its rule exists to prove seats, impact, sound and the demo. |
| A table of bot rounds for balance | SC-4 has its 40 rounds. A model for the new game belongs to its designer on the day. |

## 5. The assumptions most likely to be wrong

| | Assumption | Why it may be wrong | Cheapest test before 2 January |
|---|---|---|---|
| 1 | Ten seconds of the demo tell a passer-by what two people do in the game. | The demo is played by machines whose reasons nobody hears, and the study holds no count of what stops visitors. | 28 to 30 December: the owner sends the 10-second clip of SC-9 to three friends who take no part in rehearsal 2 and asks "What do these two do to each other?" Answer in a code: "T2" when two of three name the robbery. With "T0" or "T1" the sentence on the band names the robbery in so many words, and the demo slows to 60% during each one. |
| 2 | Two adults fit at one laptop keyboard, and it registers their keys. | W A S D with Space and the arrows with Enter ask for up to six keys at once; no person has tried it, and cheap keyboards drop combinations. | 28 December: `?check` on the owner's laptop, one minute: "K6" or the number. Below 6, a second keyboard stands on the table on 2 January, and SC-8's limit of two held keys per person drops to one for the pitches of that day. |
| 3 | Robbing each other brings a laugh or a shout in the first round. | The study describes rules and never what people did. Two strangers may play politely side by side. | 28 to 31 December: the owner plays three rounds of the sample with one person who takes no part in rehearsal 2, takes no notes during play (card G-12), and answers "L" with the round of the first laugh or shout, "L0" for none. With "L0" the pitches of 2 January have to open with an act outside the screen: a bluff, an order shouted, a dare. |

## 6. Questions for the owner

1. Are you registered at a site that allows generative AI? "S yes", "S no" (registered, rule unknown or forbidding), or "S none".
2. Rehearsal 3 from Saturday 9 January, 13:00, to Sunday 10 January, 13:00, with the table until 17:00? "R yes", or another day in January up to the 13th.
3. Can you bring three people on 2 January who have seen nothing (a pair, and one who hears the sentence), and one other person between 28 and 31 December? "V3+1", or the numbers you have.
4. What stands on your table? Screen in inches, keyboards, pads, loudspeaker, for example "H15 K1 P0 L yes".
5. May the lead merge the three pull requests of this iteration after the reviewer's "ready"? "M yes" or "M no" (you merge on 27, 29 and 31 December).

No package waits for an answer: the dates of this plan stand until the owner names others. "M no" puts three merges into the owner's days, and "S none" or "S no" decides about the entry itself.

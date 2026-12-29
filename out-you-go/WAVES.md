# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): hour 0:00 stands in `.scratch/site-hours.md`, 00:00 UTC on 29 December 2026
- Time budget in hours (48 for a jam): 48. The owner's side rests from hour 8:00 to 16:00 (08:00 to 16:00 UTC on 29 December) and from hour 32:00 to 40:00 (08:00 to 16:00 UTC on 30 December)
- Weekly stop value, from the owner, for the weekly figure of the lead's model: none. The owner's side answered at hour 0:05 (00:05 UTC on 29 December): "No weekly stop from me."
- Weekly stop value, from the owner, for the weekly figure of all models: none, by the same answer
- Value of the project lead for this run, since hour 16:42 (16:42 UTC on 29 December): when a weekly figure reads 90%, the run stops at the next safe boundary. The rule of the 5-hour window stays: no launch at 75% or above
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: not named by the owner. The fields read are `five_hour`, `seven_day` and the `utilization` under `usageScopes`, and the higher weekly figure is held against 90%
- Briefs the week holds at the start: 93 under 70% of `seven_day`, the higher weekly figure ("Forecast")

## Forecast

Written at hour 0:52 (00:52 UTC on 29 December) from the readings of this run.

| Figure | Hour 0:00 | Hour 0:47 | Taken by 12 briefs of the pitch step | For one brief | Room up to 70% | Briefs the room holds |
|---|---|---|---|---|---|---|
| `seven_day` | 26% | 31% | 5 points | 5 / 12 = 0.42 | 70 - 31 = 39 points | 39 / (5 / 12) = 93 |
| `usageScopes` | 19% | 23% | 4 points | 4 / 12 = 0.33 | 70 - 23 = 47 points | 47 / (4 / 12) = 141 |

- The 12 briefs: one designer, three checks, one repair with one resumption, one verdict, three readers, three pictures.
- The cost holds the lead's calls and the work of every other session of the account in those 47 minutes. The readings are whole percentages, so 5 points can be 4 to 6, and the count on `seven_day` then lies between 78 and 117.
- The planning figure of `docs/ggj-2027/SWARM.md`, 1.7 points of a weekly figure for one brief, gives 39 / 1.7 = 22 briefs. The readings of this run replace it until a wave has its "Result" line.
- The plan of the rows below counts 73 further briefs up to the demos.
- The week ends at 09:00 UTC on 2 January 2027, after the demos.
- The 5-hour figure went from 8% to 28% over the same 12 briefs, 1.7 points each. It sets the size of each wave.

### Forecast for the week at hour 6:48

Written at 06:48 UTC on 29 December, hour 6:48, from the readings of hours 5:03 and 6:35.

| Figure | Hour 5:03 | Hour 6:35 | Taken by 7 briefs | For one brief | Room up to 70% | Briefs the room holds |
|---|---|---|---|---|---|---|
| `seven_day` | 47% | 52% | 5 points | 5 / 7 = 0.71 | 70 - 52 = 18 points | 18 / (5 / 7) = 25 |
| `usageScopes` | 37% | 40% | 3 points | 3 / 7 = 0.43 | 70 - 40 = 30 points | 30 / (3 / 7) = 70 |

- The 7 briefs: rows 1, 3, 4, 5 and 6 of wave 1, the measurement of the bots and the design record. Row 6 ran until 06:42 UTC, hour 6:42, so part of its cost came after the last reading.
- The cost holds the lead's calls and the other sessions of the account that worked beside this run. With whole percentages, 5 points can be 4 to 6, so `seven_day` holds 21 to 31 briefs.
- The 5-hour figure took 16 points over the same briefs, 2.3 each.

Sharing of the 25 briefs from the reading of hour 6:35. The packages and their reviews are protected first.

| Part | Hours | Briefs | What they are |
|---|---|---|---|
| First package: the version of the evening | 24:00 to 32:00 | 3 | writer, reviewer, release integrator |
| Last package and last day | 40:00 to 47:00 | 6 | three repairs, reviewer, release integrator, producer |
| Rest of wave 1 | 6:48 to 8:00 | 4 | row 7, the playtest round, row 8, the producer's launch for the night list |
| First rest | 8:00 to 16:00 | 4 | the night list below |
| Wave 2 | 16:00 to 19:00 | 3 | card, one build row, one cold play |
| Second full playtest | 20:00 to 24:00 | 2 | `playtester`, `producer` |
| Freeze | 24:00 to 28:00 | 2 | one card and one repair row |
| Second rest | 32:00 to 40:00 | 1 | one cold play or one repair |
| Sum | | 25 | |

At 21 briefs the second rest, the repair row of the freeze with its card, and the readers in wave 2 go, in this order. The two packages keep their 9 briefs.

### Forecast for the week at hour 16:41

`seven_day` reads 62% at 16:41 UTC on 29 December, hour 16:41, and the stop value is 90%, so 28 points are left. At 0.71 points for one brief, the highest rate measured since the takeover, the week holds 39 briefs; at 0.6, the rate of wave 1, 46. Wave 2 takes up to 9 (this card, four rows, one cold play, three readers), the second full playtest 3, and the packages keep theirs: 1 for version 0.3.0 and 6 for the last package and the last day. `usageScopes` reads 41%.

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | `five_hour` | `seven_day` | `usageScopes` |
|---|---|---|---|---|---|---|---|
| 00:00 UTC, 29 December | 0:00 | 0 to 1, `/jam-kickoff` | no: the theme has arrived | 1 to 6 not tested | 8% | 26% | 19% |
| 00:13 UTC, 29 December | 0:13 | 0 to 1, pitch step: seeds and pitches ended, three checks start | no: no pick | 1 to 6 not tested | 13% | 27% | 20% |
| 00:32 UTC, 29 December | 0:32 | 0 to 1, pitch step: checks ended, the repair starts | no: no pick | 1 to 6 not tested | 22% | 29% | 22% |
| 00:47 UTC, 29 December | 0:47 | 0 to 1: the pick, "Pick 1, next 2" | yes: three checked pitches and the pick | 1 to 6 not tested | 28% | 31% | 23% |
| 00:52 UTC, 29 December | 0:52 | 1 to 2: the scaffold ended at hour 0:52; `gameplay-engineer` builds the grey-box, `game-designer` runs the three longer checks and writes `DESIGN.md`, `art-director` prepares three look stances | no: the owner's side has not performed the verb | 1 to 6 not tested | not read | not read | not read |
| 01:54 UTC, 29 December | 1:54 | 2 to 6: first playable, `20e8cdc8`; the full check passed at hour 1:58 in 3 minutes 14 seconds | yes at hour 1:58, without the round of the owner's side | 1 to 6 not tested | 52% | 38% | 27% |
| 02:16 UTC, 29 December | 2:16 | gate 4: "Played. Worth it: yes", from the report of an agent that played | yes | 1, 2, 3, 5, 6 not tested; 4 not tested by a person | 56% | 39% | 28% |
| 02:24 UTC, 29 December | 2:24 | 6 to 8: look 1, Torn Sampler, and the one strength, look; at hour 2:28 the theme is carried by the picture | yes: the look direction and the strength stand in `DESIGN.md` | the same | not read | not read | not read |
| 02:29 UTC, 29 December | 2:29 | 6 to 8 ended; first cold play and first review reported; card of wave 1 and the rule for two red faces in work | yes | the same | 60% | 40% | 29% |
| 02:51 to 05:03 UTC, 29 December | 2:51 to 5:03 | 8 to 20, wave 1: the run stood still because the former lead had ended; row 1 was lost without a pushed commit | no | the same | not read | not read | not read |
| 05:03 UTC, 29 December | 5:03 | 8 to 20: the new lead; row 1 starts again at hour 5:05 | no | the same | 3% | 47% | 37% |
| 05:31 UTC, 29 December | 5:31 | 8 to 20: row 1 ends at hour 5:34 | no | the same | 9% | 49% | 38% |
| 06:02 UTC, 29 December | 6:02 | 8 to 20: rows 3, 4 and 5, the measurement of the bots and the design record ended; the full check of `e6a645f0` failed in one place at hour 6:05 | no: no commit with all of Must has passed the full check | the same | 13% | 50% | 39% |
| 06:35 UTC, 29 December | 6:35 | 8 to 20: row 6, from hour 6:06 to 6:42; the full check of `65d4d2db` passed at hour 6:45 in 3 minutes 55 seconds | no: rows 7 and 8 are open | the same | 19% | 52% | 40% |
| 06:47 UTC, 29 December | 6:47 | 8 to 20: row 7 starts | no | the same | not read | not read | not read |
| 16:41 UTC, 29 December | 16:41 | 8 to 20: since hour 16:03 the packages come first; package 1 (0.2.0 at `947c29ae`) exists and 0.3.0 is packed next; wave 2 begins at about hour 17:20. The lead's `usage.cost_usd` reads 47.63 | yes for wave 1: Must is on a commit that passed the full check | 1, 2, 3, 5, 6 not tested; 4 not tested by a person | 6% | 62% | 41% |

Resets (the time of each, from the reading or from the owner):

- 5-hour window: 04:40 UTC on 29 December, hour 4:40
- 5-hour window: 09:40 UTC on 29 December, hour 9:40, and again every five hours: 14:40 UTC, hour 14:40, and 19:40 UTC, hour 19:40
- Weekly figures: 09:00 UTC on 2 January 2027
- 5-hour window, as read at hour 16:41: 20:20 UTC on 29 December, hour 20:20

Changes the owner asked for (the time of the request, the time the change was checked in a browser):

Work on tools (what, from when to when):

## Plan of the rows up to the freeze

A row begins when the row before it has ended. The hour in the second column is the latest hour at which the row ends. The counts of briefs are a plan: resumed agents are left out, and each wave card sets its own size from the reading of its hour.

| Row of the playbook | Latest hour | What the owner's side has to do in it | What exists at its end | Briefs planned |
|---|---|---|---|---|
| 0 to 1: theme and pick | 1:00 (01:00 UTC, 29 December) | Picks one pitch. Done at hour 0:47 | Three checked pitches and the pick | 12, used |
| 1 to 2: branch, scaffold, grey-box | 2:00 (02:00 UTC, 29 December) | Performs the verb, from the report of an agent that played | The branch, the brief in `DESIGN.md`, `WAVES.md`, the grey-box | 4: engineer, designer, art director, producer |
| 2 to 6: first playable, gate 4 | 6:00 (06:00 UTC, 29 December) | Answers gate 4 from the round report of a `playtester` | A commit on which `npm run check` passes, its copy without a network, the page of three look stances, one full round | 1: `playtester` |
| 6 to 8: yes or no, look, strength | 8:00 (08:00 UTC, 29 December), asked as soon as gate 4 is answered and before the first rest | Says yes or no, picks a look stance, names the one strength | The yes, the look direction and the strength in `DESIGN.md`. Then cold play and review side by side, and the card of wave 1 | 3: `playtester`, `independent-reviewer`, `producer` |
| 8 to 20: waves | 20:00 (20:00 UTC, 29 December) | Rests from 8:00 to 16:00. Before the rest: plays after each wave that ends. From 16:00: reads the morning record, plays after each wave | All of Must on a commit on which `npm run check` passes, one "Result" line for each wave, the morning record, a copy without a network after each wave | 31: 18 in three waves, 1 playtest after the second wave, 12 in the night lists of the first rest |
| 20 to 24: second full playtest | 24:00 (00:00 UTC, 30 December) | Decides each cut proposal. Gates 1, 2, 3, 5 and 6 read "not tested": no person plays | One `playtester` in both seats on the session build, its key log, the bot measures, the decision on each cut | 3: `playtester`, `game-master`, `producer` |
| 24 to the freeze: repairs | 28:00 (04:00 UTC, 30 December), which is D−20 | Plays after each wave. At the freeze: decides the open cut proposals | The commit of the freeze, on which `npm run check` has passed | 10: two waves of four rows, each with its card |

After the freeze:

| Row of the playbook | Latest hour | What the owner's side has to do in it | Briefs planned |
|---|---|---|---|
| D−20 to D−16: version that could be submitted | 32:00 (08:00 UTC, 30 December) | Reads the texts of the game once and names each change, before the second rest | 3: writer, reviewer, release integrator |
| D−16 to D−8: second rest | 40:00 (16:00 UTC, 30 December) | Rests | 12 in the night lists |
| D−8 to D−1: last repairs, last version | 46:00 (22:00 UTC, 30 December) for the last change, 47:00 (23:00 UTC) for the last package | Reads the morning record, plays the build, writes the card of the demo, asks for the upload check | 6: three repairs, reviewer, release integrator, producer |

## The two rests

| Rest | Can run | Waits for the return |
|---|---|---|
| Hours 8:00 to 16:00 | `/jam-night` in lists of at most five items that a command judges: unit tests and repairs of defects that a test reproduces, bot tables and tuning inside the ranges of `DESIGN.md`, completeness and overflow of the texts in three languages, checks of touch, keyboard, reduced motion and frames, a cold play, an export under `.scratch/`. A list that ends more than 90 minutes before 16:00 is followed by a further one. Waves of the row 8 to 20 run before 8:00 when gate 4 is answered early enough | Every wave, a new mechanic, a change to the verb, a look decision, the sound mix, each cut |
| Hours 32:00 to 40:00 | `/jam-night` with repairs of defects that a test reproduces, checks and a cold play. The version of the evening stays as it is | The list of the last repairs, the card of the demo |

## Wave 1

Goal (what the player can do after this wave): a stranger understands why a throw won or lost, and the game wears the look Torn Sampler.

No person answered in this run; the answers behind the card come from a session in the owner's place. A row starts when the row under "Waits for" is committed and `five_hour` reads below 75%; otherwise it waits for the reset at hour 4:40. Each agent takes its own checkout and pushes each commit to `checkpoint/practice-run-out-you-go-2026-12-29`. Every row ends with `npm run check:quick` inside `out-you-go/`. Row 2 runs beside row 1 on files of its own, with texture names that the look direction already fixes.

| Row | Agent | Writes | Step | Waits for | Exit test | Tier | Clock limit, minutes | Hours of the run |
|---|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/rules.js`, `src/tuning.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `src/controls.js`, `src/person.js`, `src/scenes/`, `src/art.js`, `src/sounds.js`, `src/locales.js` (new keys), `src/looks/plain.js`, `slant.js`, `house-lights.js`, `tests/` | The repairs of `review-1.md` 1, 2, 5, 6 (`isDone`), 7 to 11, 15 (only the "New holes" number), 16; D-3 and D-5 of `cold-play-1.md`; the list "For the engineer, wave 1" in `DESIGN.md`; a place for the goal on the title (D-6). Every new event, sound, texture and text key of the look direction at once, each with a plain stand-in that shows rows 1, 2, 4, 6 and 9 of "When a press gives nothing". A part that every look needs goes into `torn-sampler.js` as well, after row 2 is committed | the commit of `game-designer` (due at hour 2:55) | `npm run check:quick`, `node tests/browser.mjs`, `node tests/sound-browser.mjs`, `npm run check:layout`, after each change of `src/art.js` or `src/looks/` `npm run check:look -- --short plain`, at the end `npm run check:look -- plain` pass, and in a round the loser of a clash reads why he lost: "longer" comes before "warm", and each of the five rows shows its own sign | judge | 45 | 5:05 to 5:34 (the start of hour 2:46 was lost) |
| 2 | `game-artist` A | `src/looks/torn-sampler.js`, `src/looks/index.js`, `tests/torn-sampler.test.mjs` | The look file with the six inks, roles, text roles and `fontFamily`, and the letter tables of every figure, face, rug, fire and hole of steps 1 to 4, not yet in use | the same commit | `npm run check:quick`, `npm run check:layout`, after each change `npm run check:look -- --short torn-sampler`, at the end `npm run check:look -- torn-sampler` pass; the unit test finds an ink for every letter, no table over 16 stitches and every palette pair at its limit | build | 30 | ended by 2:48 |
| 3 | `writer-localizer` | `src/locales.js`, `PLAYER_NAMES` in `tests/browser.mjs` | en, ja and zh-Hans in one step: `review-1.md` 3, 4, 6 (text), 13, 14, 17; D-2, D-6, D-7; the designer's words for two red faces and for the loser, the labels of the result, the names Green and Blue. ja and zh-Hans stay drafts | 1 | After each change `npm run check:quick` and `npm run check:layout`, and `node tests/browser.mjs` pass, and a player reads on the title what wins and on the loser's side why the throw was lost | build | 25 | 5:36 to 5:44 |
| 4 | `game-artist` B (resumes A) | `src/looks/`, `src/look.js`, `src/art.js`, `src/scenes/play-scene.js`, `tests/game.mjs`, `tests/look-browser.mjs`, `tests/look-frame-time.mjs`, `tests/torn-sampler.test.mjs` | Look steps 1 (the rest, with `GAME_LOOK_ID`) and 2: cloth, walls, rug, fire, snow with its blue edge | 1, 2, the reset | `npm run check:quick`, `npm run check:layout`, after each change `npm run check:look -- --short torn-sampler`, at the end the whole look check and `node tests/look-frame-time.mjs` pass, and the player sees the rug of the one who is alone inside and a bare floor otherwise | build | 35 | 5:36 to 6:02 |
| 5 | `audio-designer` | `src/sounds.js` | The sounds of every new name, the kicking legs, the running clock, the quiet while somebody is in the snow | 1, the reset | `npm run check:quick` and `node tests/sound-browser.mjs` pass, and each event of row 1 has its own sound; a person has to listen for clash against throw and for the legs under the music (stays open) | build | 30 | 5:36 to 5:51 |
| 6 | `game-artist` C | `src/looks/torn-sampler.js`, `src/art.js`, `src/person.js`, `src/scenes/play-scene.js`, `tests/` without `browser.mjs` | Look steps 3 and 4: faces and poses, torn wall and long thread | 4 | The commands of row 4 without the frame time, and a test reads five face textures for heat 0, 0.5, 1, 1.6 and a lost breath; after a throw one hole and one thread exist and the thread goes when the player is inside | build | 45 | 6:06 to 6:42 |
| 7 | `game-artist` D | `src/art.js`, `src/looks/torn-sampler.js`, `src/scenes/`, `tests/` without `browser.mjs` | Look step 5: labels, title, pause, result; the half-size room goes first when the time ends | 6 | `npm run check:quick`, `npm run check:layout` and the look checks of row 4 pass, and no text overlaps or is under 28 px in three languages | build | 30 | 6:46 to 7:12 |
| 8 | `game-artist` E | `src/events.js`, `src/sounds.js`, `src/feel.js`, `src/art.js`, `src/looks/torn-sampler.js`, `src/scenes/play-scene.js`, `tests/events.test.mjs` | Look step 6: `ring`, `star`, `puff`, `ring-close-1` to `-4`, `player-flat` and `shield` in stitches, in place of the stand-ins. In a clash both faces stop side by side for 0.15 seconds. Each number of "1.42 beats 1.18" has its player's colour. `clashSmall` gets a sound of its own, with `src/events.js` and `src/sounds.js` in one commit | 7 (row 5 has ended) | `npm run check:quick` after every change; `npm run check:layout` and `npm run check:look -- --short torn-sampler` after each change of a look, a texture or a text in a scene; at the end `npm run check:look -- torn-sampler`; `node tests/sound-browser.mjs` and `node tests/browser.mjs` pass. Each of rows 1, 2, 4, 6 and 9 shows its stitched sign, and in a clash the player sees both faces side by side and each number in its player's colour. A person has to listen whether the small clash sounds apart from the clash (stays open) | build | 30 | 7:13 to 7:40 |

The full check after row 8 follows at about hour 7:45, then the copy without a network. The message to the owner's side goes out at hour 7:30 with the build that has passed by then. A row that is not committed by hour 7:45 goes to wave 2; the signs of rows 1, 2, 4, 6 and 9 already play from row 1 on.

Usage through the wave: `five_hour` read 19% at hour 6:35 and `seven_day` 52%. The closing readings stand in the "Result" line.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): `npm run check` passed on `769bc36e` at 07:44 UTC, hour 7:44, in 4 minutes. `five_hour` from 3% to 23%, `seven_day` from 47% to 53%, `usageScopes` from 37% to 40%, from the takeover to the closing check, with every other session of the account inside the weekly figures. Ten briefs ran in that time (rows 1, 3 to 8, the round, `producer`, `game-designer`) beside the lead itself: 2.0 points of `five_hour` and 0.6 of `seven_day` for one brief with its share of the lead. Minutes lost: 132 by the stop of the former lead, the full check that failed at hour 6:05 was repaired inside row 6 and its minutes were not measured apart; none by usage, push or the owner. Rows 1 to 8 are committed, and no row waits.

## Wave 2

Goal (what the player can do after this wave): the screen says what happens, and the room is a home.

Written at 16:51 UTC, hour 16:51. The owner's side was asked three questions at hour 15:59 and answered "No answer from me: go on by your own rule.", so the recommended choices of the morning record count. Rows run one after another from about hour 17:20, because they touch the same files. Each agent takes its own checkout, pushes each commit to `checkpoint/practice-run-out-you-go-2026-12-29` and names files relative to `out-you-go/`. A row starts when the row above is committed and `five_hour` reads below 75%.

| Row | Agent | Writes | Step | Waits for | Exit test | Commands | Tier | Clock limit, minutes | Hours, planned |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/rules.js`, `src/tuning.js`, `src/locales.js` (texts of the result), `tests/rules.test.mjs`, `tests/measure-rounds.mjs`, `DESIGN.md` (line 74, the noHop value, "Numbers of the build") | "Threw out" counts only throws that hit a rival inside the walls. A press that begins in the snow or within `snow.noHopSeconds` after getting up, and is let go before the run-up is full, gives no short dash. `noHopSeconds` is 0.3, with the range 0.15 to 0.5 in a comment of `src/tuning.js`: night item 9 read 2.13 late presses a stay with a stop 0.3 s after getting up and 1.00 with 0.15 s | the pack of 0.3.0 | Unit tests: a throw on a rival outside leaves `throws` at 0 and one on a rival inside makes it 1; a press within 0.3 s, also one held since the snow, gives no dash, and a press at 0.35 s gives a short dash. `node tests/measure-rounds.mjs` before and after, both tables in the report, with N2 at 92% or more and E2 at 120 or more for both bots | `npm run check:quick`; `npm run check:layout` after a change of a text; `node tests/measure-rounds.mjs` | judge | 30 | 17:20 to 17:50 |
| 2 | `game-artist` A | `src/scenes/play-scene.js`, `src/art.js`, `src/looks/`, `tests/browser.mjs` | One inside and one outside, closer than 44 px with a wall between them: the figure inside is drawn on top and carries a clear sign | 1 | A browser check places the two at y 267.5 and y 270 on the top wall, in both seats: the one inside has the higher depth and the sign shows; apart, the sign is hidden | `npm run check:quick`, `npm run check:layout`, `npm run check:look -- --short torn-sampler`, at the end `npm run check:look -- torn-sampler`, `node tests/browser.mjs` | build | 25 | 17:50 to 18:15 |
| 3 | `game-artist` B | `src/looks/torn-sampler.js`, `src/art.js`, `src/scenes/play-scene.js`, `src/feel.js`, `tests/torn-sampler.test.mjs` | Look step 8: coats, slippers, pencil marks, `mug`, `mug-two`, by the picture that the run chose at hour 2:28 | 2 | No box of a part meets a doorway or the fire, and each mug is back in its place 0.2 s after a throw | `npm run check:quick`, `npm run check:layout`, `npm run check:look -- --short torn-sampler`, at the end `npm run check:look -- torn-sampler` | build | 25 | 18:15 to 18:40 |
| 4 | `game-artist` C | `src/events.js`, `src/feel.js`, `src/art.js`, `src/looks/torn-sampler.js`, `src/person.js`, `src/scenes/play-scene.js`, `tests/events.test.mjs` | Look step 7 without the footprints: rows 7, 8, 10 and 11 of "When a press gives nothing", with the cloud of breath, the drawn key and the bending fire where they are still missing | 3 | A test with fixed states reads the sign of each of the four rows, with `breath`, `key-up` and `key-down`, and one of `fire-left` and `fire-right`, on the screen | the commands of row 3 | build | 30 | 18:40 to 19:10 |
| 5 | `playtester`, then three readers | the reports under `docs/ggj-2027/practice-6-2026-12-29/reports/` | After the lead's full check: `/playtest` with one cold play (tier `build`, F-16; figures, walls and openings may be read from the running game, no design is read) and three readers of the theme | 4, the full check | The report holds three full rounds with at least one hit and a restart by key; each of the three readers states what the game is about, and the report counts how many name home | the steps of `/playtest` | build | 30 | 19:20 to 19:50 |

The full check runs from about hour 19:10 to 19:20.

**When the wave runs late.** If the last commit of the rows cannot come by hour 19:10, or the cold play cannot end by hour 20:00, this is cut, from the top:

1. Row 4: the bending fire, then the cloud of breath, then the whole row.
2. Row 3: the pencil marks and the slippers; coats and mugs stay.
3. Row 2: the sign; the inside figure on top stays.
4. Two of the three readers.

Row 1, the full check and the cold play stay.

**The second full playtest, hours 20:00 to 24:00, then has to answer:** does the result count and the end of the digging behave as the tests of row 1 say in real play on the session build; can the one inside be told at a wall; does a player say after a lost clash that the other one held longer; do readers name home from the room; do rows 8, 10 and 11 read without what row 4 left out; which row of Must or Should is still missing; which cut proposal is open at the freeze. Gates 1, 2, 3, 5 and 6 stay "not tested" without a person.

## Night list

Hour of the owner's return (UTC): 16:00 UTC on 29 December, hour 16:00

List 1, from 08:00 UTC, hour 8:00. Items run one after another. Each agent works in its own checkout and pushes each commit at once to the branch of its item. The lead then runs the command of the item and `npm run check` in a checkout of that branch, and brings a passing item to `checkpoint/practice-run-out-you-go-2026-12-29` as one commit. Commands run in `out-you-go/`, except the export, which runs at the top of the repository.

| Item | Agent | Writes | Step | Branch | Command that judges it | Tier | Clock limit, minutes | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | the files of `out-you-go/src/` and `out-you-go/tests/` that the defects need | Repair what `docs/ggj-2027/practice-6-2026-12-29/reports/wave-1-round-1.md` (due at hour 7:12) shows and a test can reproduce. Without such a defect the item is recorded as "no item" | `checkpoint/out-you-go-night-1-2026-12-29` | The new test fails on the head before the repair and passes after it (`npm test` or `npm run build && node tests/browser.mjs`); then `npm run check` | build | 40 | Done, `9fa79a21`, 7:44 to 7:59. Two defects repaired: the rule "the longer hold throws" also shows at the first two red faces, for 3 seconds; "Use a gap!" stays during the whole walk. Each new test failed before its repair. `npm run check` passed at hour 7:58 |
| 2 | `gameplay-engineer` | `tests/game.mjs`, `tests/browser.mjs`, `tests/lessons.test.mjs` | The two weakened checks of `reports/review-1.md`: words are measured against the cover of their own figure, and the learned lessons are worked out from the player's counts. A check that then shows a defect in `src/` is recorded as open | `checkpoint/out-you-go-night-2-2026-12-29` | `npm run check:quick && node tests/browser.mjs`; then `npm run check` | build | 30 | Done, `5f5a698a`, 7:59 to 8:22. Each sign is measured against its own figure (largest cover 0.0 px, limit 4), and the due lesson is worked out from the counts; three provoked faults were caught. No defect in `src/`. `npm run check` passed at hour 8:22 |
| 3 | `release-integrator` | `.scratch/night-export/`, `docs/ggj-2027/practice-6-2026-12-29/reports/night-1-3.md` | Export the head of the branch and play it from a sub-path | `checkpoint/out-you-go-night-3-2026-12-29` | `scripts/export-development.sh out-you-go out-you-go .scratch/night-export` passes, and the export starts a round from a sub-path without a page error | measure | 20 | Done, `reports/night-1-3.md`, 8:23 to 8:29. The export of `5f5a698a` holds four files, 1,789,473 bytes, equal to its manifest. From a sub-path a round starts, pauses and goes on, with no page error, console error or failed request |
| 4 | `playtester` | `docs/ggj-2027/practice-6-2026-12-29/reports/night-1-4.md` | Cold play of the export of item 3 (automated demo QA) | `checkpoint/out-you-go-night-4-2026-12-29` | The report holds three full rounds with a restart by key, each defect with its steps, and the console errors | measure | 25 | Done, `reports/night-1-4.md`, 8:30 to 8:45. Three full rounds and more, restarts by key, no page error, console error or failed request. No throw hit, so the play says little about the game (F-16). Its two suspicions on input are refuted by `reports/night-1-4/probe-input.cjs`: nothing moves in a pause, and a dash starts within 14 ms of its own key |

The list ends at about hour 10:30 (10:30 UTC), which is before hour 14:30. A further list of the same kinds therefore follows, written here:

| Item | Agent | Writes | Step | Branch | Command that judges it | Tier | Clock limit, minutes | Result |
|---|---|---|---|---|---|---|---|---|
| 5 (list 2) | `gameplay-engineer` | the files of `out-you-go/src/` and `out-you-go/tests/` that the defect needs | Repair the defects of item 4, and of item 2, that a test reproduces. Without such a defect the list is empty and nothing is launched. Its brief comes out of the 2 briefs of the freeze | `checkpoint/out-you-go-night-5-2026-12-29` | The new test fails before the repair and passes after it; then `npm run check` | build | 30 | No item: neither item 2 nor item 4 shows a defect that a test reproduces |

List 2 ends at about hour 11:15. After it the lead waits for the return at hour 16:00.

List 3, written at 08:48 UTC, hour 8:48, from 09:00 UTC, hour 9:00. Items run one after another, with branches, checks and commits as in list 1.

| Item | Agent | Writes | Step | Branch | Command that judges it | Tier | Clock limit, minutes | Result |
|---|---|---|---|---|---|---|---|---|
| 6 | `gameplay-engineer` | `docs/ggj-2027/practice-6-2026-12-29/reports/night-3-6.md` | Run the bot tables on the head, since `src/rules.js` and `src/tuning.js` changed in item 1, and set each number beside "Numbers of the build" and "Stepping aside, in the build" in `DESIGN.md`. No tuning: `DESIGN.md` names no tuning range. When the result is bad (a number differs, or N2 is under 92% or E2 under 120), the lead records the item as open with both numbers, for wave 2 | `checkpoint/out-you-go-night-6-2026-12-29` | `node tests/measure-rounds.mjs`: N2 at 92% or more and E2 at 120 or more for both bots, and the report names every number that differs | measure | 15 | Done by the lead, `reports/night-3-6.md`, 8:48 to 8:51. Every number equals wave 1: "Act" N2 100%, E2 175; "Aside" N2 100%, E2 204 |
| 7 | `playtester` | `docs/ggj-2027/practice-6-2026-12-29/reports/night-3-7.md` | Second cold play of the export of item 3, `5f5a698a` (automated demo QA). The brief says that figures, walls and openings are what a person sees and may be read from the running game. The player reads no design, source, test, finding or earlier report. When the result is bad (no throw hits, or the report misses a part), the lead records the item as open and launches no third cold play in this rest; a suspected defect goes to item 8 | `checkpoint/out-you-go-night-7-2026-12-29` | The report holds three full rounds with a restart by key, at least one throw that hits, each defect with its steps, and the console errors | build | 35 | Done, `reports/night-3-7.md`, 8:51 to 9:12. 24 throws hit in the rounds counted, no page error, console error or failed request. Three places confuse: D1 "Threw out" counts a rival who stood outside, D2 two figures on both sides of a wall cover each other, D3 two hops after digging. All three follow the design, so wave 2 decides them |
| 8 | `gameplay-engineer` | the files of `out-you-go/src/` and `out-you-go/tests/` that the defect needs | Only when item 7 shows a defect that a test can reproduce: repair it. Otherwise "no item" and nothing is launched. When the result is bad, the same agent repairs once; after a second failure it restores its files by editing them, and the item is recorded as open | `checkpoint/out-you-go-night-8-2026-12-29` | The new test fails before the repair and passes after it; then `npm run check` | build | 30 | No item: no defect against the design |

List 3 ends at about hour 10:00 (10:00 UTC) without item 8, and at about hour 10:40 (10:40 UTC) with it. Both are before hour 14:30.

Forecast of the week at hour 8:40 (08:40 UTC): `seven_day` reads 55%, so 15 points are left up to 70%. Night items 1 to 4 took 2 points with the lead's calls, 0.5 for each brief, which gives 30 briefs; the rate of hour 6:48, 0.71 for each brief, gives 21. List 3 with this card takes up to 4 briefs. The 9 briefs of the two packages stay protected, and wave 2, the second playtest, the freeze and the second rest, 8 briefs together, still fit at 21 (4 + 9 + 8 = 21). `five_hour` reads 30% at hour 8:40 and resets at hour 9:40 (09:40 UTC).

List 4, written at 09:13 UTC, hour 9:13, from 09:14 UTC, hour 9:14. One item, with branch, check and commit as in list 1.

| Item | Agent | Writes | Step | Branch | Command that judges it | Tier | Clock limit, minutes | Result |
|---|---|---|---|---|---|---|---|---|
| 9 | `gameplay-engineer` | `docs/ggj-2027/practice-6-2026-12-29/reports/night-4-9/` (the script `measure.mjs`) and `reports/night-4-9.md` beside it; nothing in `src/` or `tests/` | A bot run with the numbers that wave 2 needs for D1 to D3 of `reports/night-3-7.md`, for "Act" and for "Aside", 1000 rounds each, every number with the median and the highest value of a round. D1: the share of counted throws in which the thrown one stood outside the walls when hit. D2: the share of a round in which the two centres stand closer than 44 px (two radii) with a wall between them, one inside and one outside, and the longest such stretch. D3: for a player who presses 7.5 times a second in the snow and stops 0.3 s after getting up, how many presses come after the player is free, and what each gives. When the result is bad (the script fails, two runs differ, or a number is missing), the same agent repairs once; after a second failure the lead records the item as open, and wave 2 decides D1 to D3 without these numbers | `checkpoint/out-you-go-night-9-2026-12-29` | `node docs/ggj-2027/practice-6-2026-12-29/reports/night-4-9/measure.mjs`, run from the top of the repository, passes twice with the same output and prints each number above for both bots; then `npm run check` | build | 25 | Done, `f9195368`, 9:13 to 9:25. Two runs of the script by the lead gave the saved output. D1: 32.4% of the counted throws of "Act" and 18.0% of "Aside" hit a rival who stood outside. D2: 0.5% and 0.8% of the seconds, in 28.6% and 68.5% of the rounds, 1.03 s at the longest. D3: with a stop 0.3 s after getting up 2.13 presses for one stay, 76.4% refused and 23.6% a short dash; none throws or pushes. The lead left out `npm run check`, because no game file changed since `5f5a698a` |

List 4 ends at about hour 9:50 (09:50 UTC). No further list before hour 16:00 is worth its cost: at the cautious rate the week held 21 briefs at hour 8:40, lists 3 and 4 take 4 of them with their two cards, and the 17 left are the 9 of the packages and the 8 of wave 2, the second playtest, the freeze and the second rest. The lead waits for the return.

Morning record:

Written at 09:26 UTC on 29 December, hour 9:26. Everything of the night is automated demo QA by agents. No person played. The version of the night is `5f5a698a`; later commits change records alone.

| Item | What a player notices | Commit or report | State |
|---|---|---|---|
| 1 | The "longer hold throws" hint now also shows at the first two red faces; "Use a gap!" stays while you walk into a wall | `9fa79a21` | done |
| 2 | Nothing: two checks are stricter | `5f5a698a` | done |
| 3 | Nothing: the packed game starts from a web folder | `night-1-3.md` | done |
| 4 | Nothing: first play, no throw hit | `night-1-4.md` | done |
| 5 | Nothing to repair | none | no item |
| 6 | Nothing: the bot numbers are unchanged | `night-3-6.md` | done |
| 7 | Second play, 24 throws hit, no error; three confusing places (below) | `night-3-7.md` | done |
| 8 | Nothing to repair | none | no item |
| 9 | Nothing: numbers for the three decisions | `f9195368`, `night-4-9.md` | done |

**Usage.** From hour 7:44 to 9:17: the 5-hour figure 23% to 34%, the week 53% to 56% (second weekly figure 40% to 40%). Over 8 briefs with the lead's calls that is about 1.4 points of the 5-hour figure and 0.4 of the week for each.

**For your hands, eyes and ears**

1. When both faces are red and you lose, does "the longer hold throws" come early enough, and are 3 seconds long enough to read it?
2. Does a small clash sound different from a big one?
3. How do the title, the pause and the result look to you?

**Decisions for wave 2** (numbers from bots playing 1000 rounds in each of two styles, "usual" and "careful")

1. The result counts your throws even when the other one already stood outside the house: with the usual style that is 32 of 100 counted throws, with the careful one 18.
   - Recommended: count only throws that hit someone inside.
   - Or: keep counting every throw.
2. Two figures on opposite sides of a wall can cover each other, so you cannot see who is inside: this happens in 29 of 100 rounds with the usual style and in 69 of 100 with the careful one, for 1 second at the longest and in under 1% of the time.
   - Recommended: draw the one inside on top, with a clear sign.
   - Or: keep the two bodies apart at the wall, which changes the rules.
3. If you keep pressing fast after digging out of the snow, you make short hops: about 2 presses come too late each time, and 24 of 100 of them hop.
   - Recommended: for a short moment after you get up, the button makes no hop, also when you still hold it.
   - Or: keep the hops.

**What starts wave 2 at hour 16:00** (16:00 UTC): the wave card, with your three decisions. No row of wave 1 is left open. Until hour 17:00 come the theme in the room (coats, slippers, mugs) and the second set of on-screen hints without footprints; then, until hour 18:00, a first-time play and three readers of the theme; then repairs until hour 19:00.

## Cut proposals

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 2:50 (02:50 UTC, 29 December) | All Could items: the hole that keeps its pose, the loose plank, footprints (also in look step 7), the coat of snow, the second place | Could | `seven_day` reads 40% and the run stops at 70%; wave 1 is expected to take it to 46 to 58%. By the forecast of hour 6:48: `seven_day` reads 52% at hour 6:35 and the week holds 25 briefs, none of them for Could. The cut saves about 4 briefs, 2.9 points | "Cut A, the extras: Cut it.", hour 7:05 |
| 2:50 (02:50 UTC, 29 December) | The night lists of the first rest: one list of at most five items, repairs before all other kinds | plan of the rows | 12 briefs planned there would use a large part of the room up to 70% that the freeze and the two packages need. By the forecast of hour 6:48: the list of hour 8:00 takes 4 briefs, 2.9 points, against 12 briefs, 8.6 points, so it saves 8 briefs, 5.7 points | "No answer from me: go on by your own rule.", hour 7:05. By the rule in the question the cut is made |

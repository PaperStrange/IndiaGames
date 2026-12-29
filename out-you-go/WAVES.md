# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): hour 0:00 stands in `.scratch/site-hours.md`, 00:00 UTC on 29 December 2026
- Time budget in hours (48 for a jam): 48. The owner's side rests from hour 8:00 to 16:00 (08:00 to 16:00 UTC on 29 December) and from hour 32:00 to 40:00 (08:00 to 16:00 UTC on 30 December)
- Weekly stop value, from the owner, for the weekly figure of the lead's model: none. The owner's side answered at hour 0:05 (00:05 UTC on 29 December): "No weekly stop from me."
- Weekly stop value, from the owner, for the weekly figure of all models: none, by the same answer
- Value of the project lead for this run: when a weekly figure reads 70%, the run stops at the next safe boundary
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: not named by the owner. The fields read are `five_hour`, `seven_day` and the `utilization` under `usageScopes`, and the higher weekly figure is held against 70%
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

Resets (the time of each, from the reading or from the owner):

- 5-hour window: 04:40 UTC on 29 December, hour 4:40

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

| Row | Agent | Writes | Step | Waits for | Exit test | Tier | Clock limit, minutes | Hours, planned |
|---|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/rules.js`, `src/tuning.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `src/controls.js`, `src/person.js`, `src/scenes/`, `src/art.js`, `src/sounds.js`, `src/locales.js` (new keys), `src/looks/plain.js`, `slant.js`, `house-lights.js`, `tests/` | The repairs of `review-1.md` 1, 2, 5, 6 (`isDone`), 7 to 11, 15 (only the "New holes" number), 16; D-3 and D-5 of `cold-play-1.md`; the list "For the engineer, wave 1" in `DESIGN.md`; a place for the goal on the title (D-6). Every new event, sound, texture and text key of the look direction at once, each with a plain stand-in that shows rows 1, 2, 4, 6 and 9 of "When a press gives nothing". A part that every look needs goes into `torn-sampler.js` as well, after row 2 is committed | the commit of `game-designer` (due at hour 2:55) | `npm run check:quick`, `node tests/browser.mjs`, `node tests/sound-browser.mjs`, `npm run check:layout`, after each change of `src/art.js` or `src/looks/` `npm run check:look -- --short plain`, at the end `npm run check:look -- plain` pass, and in a round the loser of a clash reads why he lost: "longer" comes before "warm", and each of the five rows shows its own sign | judge | 45 | 2:57 to 3:42 |
| 2 | `game-artist` A | `src/looks/torn-sampler.js`, `src/looks/index.js`, `tests/torn-sampler.test.mjs` | The look file with the six inks, roles, text roles and `fontFamily`, and the letter tables of every figure, face, rug, fire and hole of steps 1 to 4, not yet in use | the same commit | `npm run check:quick`, `npm run check:layout`, after each change `npm run check:look -- --short torn-sampler`, at the end `npm run check:look -- torn-sampler` pass; the unit test finds an ink for every letter, no table over 16 stitches and every palette pair at its limit | build | 30 | 2:57 to 3:27 |
| 3 | `writer-localizer` | `src/locales.js`, `PLAYER_NAMES` in `tests/browser.mjs` | en, ja and zh-Hans in one step: `review-1.md` 3, 4, 6 (text), 13, 14, 17; D-2, D-6, D-7; the designer's words for two red faces and for the loser, the labels of the result, the names Green and Blue. ja and zh-Hans stay drafts | 1 | After each change `npm run check:quick` and `npm run check:layout`, and `node tests/browser.mjs` pass, and a player reads on the title what wins and on the loser's side why the throw was lost | build | 25 | 3:43 to 4:08; from 4:42 when `five_hour` reads 75% or above |
| 4 | `game-artist` B (resumes A) | `src/looks/`, `src/look.js`, `src/art.js`, `src/scenes/play-scene.js`, `tests/game.mjs`, `tests/look-browser.mjs`, `tests/look-frame-time.mjs`, `tests/torn-sampler.test.mjs` | Look steps 1 (the rest, with `GAME_LOOK_ID`) and 2: cloth, walls, rug, fire, snow with its blue edge | 1, 2, the reset | `npm run check:quick`, `npm run check:layout`, after each change `npm run check:look -- --short torn-sampler`, at the end the whole look check and `node tests/look-frame-time.mjs` pass, and the player sees the rug of the one who is alone inside and a bare floor otherwise | build | 35 | 4:42 to 5:17 |
| 5 | `audio-designer` | `src/sounds.js` | The sounds of every new name, the kicking legs, the running clock, the quiet while somebody is in the snow | 1, the reset | `npm run check:quick` and `node tests/sound-browser.mjs` pass, and each event of row 1 has its own sound; a person has to listen for clash against throw and for the legs under the music (stays open) | build | 30 | 4:42 to 5:12, beside row 4 |
| 6 | `game-artist` C | `src/looks/torn-sampler.js`, `src/art.js`, `src/person.js`, `src/scenes/play-scene.js`, `tests/` without `browser.mjs` | Look steps 3 and 4: faces and poses, torn wall and long thread | 4 | The commands of row 4 without the frame time, and a test reads five face textures for heat 0, 0.5, 1, 1.6 and a lost breath; after a throw one hole and one thread exist and the thread goes when the player is inside | build | 45 | 5:20 to 6:05 |
| 7 | `game-artist` D | `src/art.js`, `src/looks/torn-sampler.js`, `src/scenes/`, `tests/` without `browser.mjs` | Look step 5: labels, title, pause, result; the half-size room goes first when the time ends | 6 | `npm run check:quick`, `npm run check:layout` and the look checks of row 4 pass, and no text overlaps or is under 28 px in three languages | build | 30 | 6:08 to 6:38 |
| 8 | `game-artist` E | `src/events.js`, `src/feel.js`, `src/art.js`, `src/looks/torn-sampler.js`, `src/scenes/play-scene.js`, `tests/events.test.mjs` | Look step 6: `ring`, `star`, `puff`, closing ring and flat figure in stitches, in place of the stand-ins | 7, 5 | The commands of row 7 and `node tests/sound-browser.mjs` pass, and each of rows 1, 2, 4, 6 and 9 shows its stitched sign | build | 25 | 6:40 to 7:05 |

The full check, the copy without a network and the message to the owner's side follow from hour 7:05 to 8:00. A row that is not committed by hour 7:15 goes to wave 2; the signs of rows 1, 2, 4, 6 and 9 already play from row 1 on.

Reading at each launch, as a forecast from 60% at hour 2:29 and 7 points for one brief: hour 2:57, rows 1 and 2, 63%; hour 3:43, row 3, 74 to 77%; hour 4:42, rows 4 and 5, about 5%; hour 5:20, row 6, about 25%; hour 6:08, row 7, about 35%; hour 6:40, row 8, about 42%; end of the wave about 50%. `seven_day` at hour 7:15: 46 to 58%, from 40% at hour 2:29, under 70%.

Wave 2 (from the owner's return at hour 8:00 plus rest, 16:00 to 19:00):

- Hours 16:00 to 17:00: rows of wave 1 that stayed open, then look step 8, the theme in the room (`game-artist`), and step 7 without the footprints.
- Hours 17:00 to 18:00: `/playtest` with a cold play and three readers of the theme.
- Hours 18:00 to 19:00: repairs of what the cold play found, by the owner of each file.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner):

## Night list

Hour of the owner's return (UTC):

| Item | Agent | Writes | Command that judges it | Tier | Result |
|---|---|---|---|---|---|
| | | | | | |

Morning record:

## Cut proposals

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 2:50 (02:50 UTC, 29 December) | All Could items: the hole that keeps its pose, the loose plank, footprints (also in look step 7), the coat of snow, the second place | Could | `seven_day` reads 40% and the run stops at 70%; wave 1 is expected to take it to 46 to 58% | |
| 2:50 (02:50 UTC, 29 December) | The night lists of the first rest: one list of at most five items, repairs before all other kinds | plan of the rows | 12 briefs planned there would use a large part of the room up to 70% that the freeze and the two packages need | |

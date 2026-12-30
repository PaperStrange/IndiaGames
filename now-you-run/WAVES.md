# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the hour of the reset and the next item when launches pause. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown. Every time in this file is an hour of the run.

- Start of the clock: hour 0:00 stands in `.scratch/site-hours.md`
- Time budget in hours: 6 at most, in one session. From hour 5:30 what plays is packed.
- Weekly stop value: new work stops at 85% of the week (the project lead's value; the owner named none for this session)
- 5-hour stop value: no agent starts from 75% (the project lead's value; the owner named none for this session)
- Fields of the usage event: `seven_day` holds the weekly figure. `usageScopes` holds a second scope, and which models it counts is unknown.
- Briefs of the day: five at most, because two other sessions use the same week. The producer's card is brief 1, wave 1 holds briefs 2 to 4, and the cold play is brief 5. Repairs after that are the lead's own work.
- Agents at the same time: four at most
- Forecast: 15 percentage points lie between the reading of 70% and the stop value of 85%, and the two other sessions draw on them too. The points per brief are unknown until wave 1 ends, so the number of briefs that the week still holds is unknown.

## Clock and usage

| Hour of the run | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Week, `seven_day` | Second scope, `usageScopes` |
|---|---|---|---|---|---|---|
| 0:15 | Names ahead: the lead writes alone | no, the playable commit is open | `DESIGN.md` holds no "Gates" table | 4% | 70% | 44% |

The hours of this day. The hours between 0:15 and 5:30 are planned limits.

| Until hour | What is done by then |
|---|---|
| 1:15 | The lead's first commit (event and sound names), then the playable commit; row 1 starts at the first, rows 2 and 3 at the second |
| 2:45 | The reports of wave 1 are in, the lead has integrated them and `npm run check` has run |
| 4:00 | The lead's part of wave 2 is committed |
| 4:45 | The report of the cold play is in |
| 5:30 | The lead's repairs are in and `npm run check` passes; packing starts |
| 6:00 | The package is finished |

Resets (the hour of each, from the reading or from the owner): unknown

Changes the owner asked for (the hour of the request, the hour the change was checked in a browser): none at hour 0:15

Work on tools (what, from when to when): none at hour 0:15

## Names ahead, the lead alone

Two commits stand before the rows of wave 1.

1. **First commit**: all event and sound names in `src/events.js`, with an entry for each in `src/sounds.js`, so that `npm run check:quick` passes.
2. **Playable commit**: the rules, the scenes, the texts in three languages and a plain drawing of the three animals in `src/animals.js`. A round starts, pauses, ends and restarts with keys alone.

After the first commit the names in `src/events.js` stay as they are. After the playable commit the state object of the round, the texture names and the text keys stay as they are until wave 1 is integrated. While wave 1 runs, the lead leaves the files of the rows alone.

## Wave 1

Goal (what the player can do after this wave): two people play a full round with keys alone, see the three animals in the look Slant and hear the pounce as claws on wood.

Each agent works in its own checkout under `.scratch/`, made from the commit that its row waits for.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | `audio-designer` | `src/sounds.js`, `tests/sound-browser.mjs`, `tests/sounds.test.mjs` | Write the pounce as claws on wood by the rules R1 to R14 of `SOUND.md`, and a sound for every other name in `src/events.js` | `npm run check:quick` and `node tests/sound-browser.mjs` pass, and the player can now hear each event of a round. A person listens for claws on wood at each pounce, and for a catch, a piece of cheese and a change of hunter that can be told apart. This part stays open until a person has listened. | build | the first commit |
| 2 | `gameplay-engineer` | `tests/`, except `tests/sound-browser.mjs`, `tests/sounds.test.mjs` and `tests/look*` | Fit the browser suites of the starter to this game, played with keys alone. A defect in a game file goes into the report with the steps that show it. | `npm run check:quick`, `node tests/browser.mjs`, `node tests/layout-browser.mjs`, `node tests/frames-browser.mjs` and, after `npm run build:session`, `node tests/session-browser.mjs` pass, and two players can now start, pause, finish and restart a round with real key events | build | the playable commit |
| 3 | `game-artist` | `src/looks/slant.js`, `src/animals.js`, `src/art.js`, `tests/look*` | Fit Slant to this game: a wide slab behind the hunter, a thin slab behind the one who runs, a ring on the picture that turns the chase round, and the three animals with outlines that overlap 0.6 or less | After every change `npm run check:quick`, `npm run check:layout` and `npm run check:look -- --short slant` pass, at the end of the row `npm run check:look -- slant` passes with every overlap at 0.6 or less, and the player can now tell the hunter by the wide slab and each animal by its outline | build | the playable commit |

Wave size: three rows, from the reading at hour 0:15 (5-hour 4%, week 70%). Order of launch: row 1, then rows 2 and 3 together. Before each launch the lead reads the usage again and compares it with both stop values.

Items that wait for wave 2: the count board, the changed round in round three with its name on the screen, the seat for the computer, the cold play.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): closed on 29 December, version 0.1.0, commit `88f4173c`, the full check passed three times on `88829302`; the readings of that day, the points per brief and the minutes lost are unknown to this session

## Wave 2

Goal (what the player can do after this wave): two people play round after round, read the name of each round and see who leads across the sitting.

| Row | Who | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | the lead | the rules, scenes, texts and tests that the step needs, while no agent runs | In this order: the count board across the sitting, the named rounds with the changed round in round three, the seat for the computer on the title | `npm run check:quick` passes after each item, `npm run check` passes at the end, and the player can now read the round's name at its start and the count of the sitting after it | build | the result of wave 1 |
| 2 | `playtester` | its own evidence folder under `.scratch/` | Play the build cold from the title with keys alone, for three rounds or more, and report what stops or misleads a first-time player. Its label is "automated demo QA". | Three rounds in a row are finished in a real browser with no error in the console, and the report says whether the hunter was known at every change, with the steps for each finding | judge | the commit of row 1 |

Row 2 starts by hour 4:15 with what is committed then.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): closed on 29 December, version 0.1.0, commit `88f4173c`, the full check passed three times on `88829302`; the readings of that day, the points per brief and the minutes lost are unknown to this session

## Night list

None: the demo is built in one session.

## Cut proposals

Order of the cuts: the seat for the computer, then the changed round in round three, then the count board. Must stays whole.

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 3:30 | The seat for the computer, when its work has not begun by this hour | Could | The cold play starts by hour 4:15 and packing starts at hour 5:30. `DESIGN.md` names this item as "Cut first". | open |

## Repair turn of 30 December 2026, version 0.2.0

Goal (what the player can do after this turn): two people who read no word see at every moment who hunts whom, what a floor picture would make of them, and who is ahead.

- Start of the clock: hour 0:00 of this turn stands in `.scratch/site-hours.md`. Every hour in this section is an hour of this turn.
- End: the file is pushed by hour 2:42.
- Weekly stop value: new work stops at 88% of the week (the project lead's value)
- 5-hour stop value: no agent starts from 75% (the project lead's value)
- Agents at the same time: three at most. Four other sessions use the same week.
- Forecast: 8 percentage points lie between the reading of 80% and the stop value of 88%, and the four other sessions draw on them too. This card asks for 5 briefs after the producer's own. The points per brief are unknown, so the number of briefs that the week still holds is unknown.

### Clock and usage

| Hour of the run | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Week, `seven_day` | Second scope, `usageScopes` |
|---|---|---|---|---|---|---|
| 0:00 | R1 and L1 start | no, both are open | `DESIGN.md` holds no "Gates" table | 7% | 80% | 49% |
| 0:32 | R4 and R5 start | yes for R1, R2, R3, L1 and L2 | as above | 17% | 82% | 51% |
| 1:01 | R4 and R5 have reported, L3 goes on | yes for R4 and R5 | as above | 21% | 83% | 51% |

### Card

Each agent works in its own checkout under `.scratch/`, made from the commit that its row waits for. Every row that commits runs `npm run check:quick` after every change. L rows are the lead's own work. Order of launch: R1 (beside L1), R2, R3, then R4 and R5 together. Before each launch the lead reads the usage and compares it with both stop values.

Effort level, by the project lead's message of this turn: R4, R5 and every later agent run at the level high. R1, R2 and R3 had started at the usual level when the message was read.

| Row | Who | Writes | Step | Exit test | Tier | Waits for | Until hour |
|---|---|---|---|---|---|---|---|
| R1 | `game-designer` | `DESIGN.md`, section "Who hunts, seen at every moment" | Write the form of the picture language for the three points of the goal | `npm run check:quick` passes, and the section says for each of the three points what is drawn, where and when, so that it needs no word to be read | judge | none | 0:30 |
| L1 | the lead, beside R1 | `tests/balance.mjs`, `src/tuning.js`, `src/rules.js`, `src/bots.js`, `tests/*.test.mjs` except `tests/look*`, `BALANCE.md`, `BALANCE-TABLES.md` | Measure per animal how often it is caught and how often it catches, then bring the three into one band | `npm run check:quick` passes, `node tests/balance.mjs` prints both figures for each animal, and `BALANCE.md` names the band and shows all three inside it | build (the lead) | none | 1:00 |
| R2 | `game-master` | `CHECK-0.2.0.md` | Check the form of R1 against the goal | `npm run check:quick` passes, and the file gives a verdict for each of the three points, with the change asked for where it is not met | judge | R1 | 0:45 |
| L2 | the lead, names ahead | `src/art.js`, `src/looks/slant.js`, `src/locales.js`, `src/scenes/`, `package.json`, `package-lock.json` | Add the texture names, the state passed to the look, the text keys in three languages, the title's "what is new", the key 0 on a screen and version 0.2.0 | `npm run check:quick` and `npm run check:layout` pass, and the player can now read on the title what is new and use the key 0 as the screen shows it | build (the lead) | R2, L1 | 1:05 |
| R3 | `game-artist` | `src/looks/slant.js`, `src/animals.js`, `src/art.js`, `src/scenes/play-scene.js`, `tests/look*` | Draw the form in the look Slant | After every change to a look or a texture `npm run check:layout` and `npm run check:look -- --short slant` pass, and after every moved or resized text `npm run check:layout`. At the end `npm run check:look -- slant` and then `node tests/browser.mjs` pass, and the player can now see who hunts whom, what each floor picture would make of them and who is ahead | build | L2 | 1:35 |
| R4 | `art-director` | its own evidence folder under `.scratch/` | Look at pictures of the build and check them against the form in `DESIGN.md` | The report says for each of the three points of the goal whether the pictures show it without a word, with the picture that shows it | judge | R3 and the lead's `npm run check:quick` | 2:00 |
| R5 | `playtester` | its own evidence folder under `.scratch/` | Cold play of the build with keys alone. It gets the build and no design, and opens no picture (the rule of 29 December in `CHECKPOINT.md`). Its label is "automated demo QA". | Three rounds in a row are finished in a real browser with no error in the console, and the report says what stops or misleads a first-time player, with the steps | build | R3 and the lead's `npm run check:quick` | 2:00 |
| L3 | the lead | repairs, the one HTML file, the note, the report | Repair the findings, run the full check, pack | `npm run check` passes twice in a row on the commit of the file with no agent running, and the one HTML file, the note and the report are pushed. Whether two people read the pictures stays open until people have played. | build (the lead) | R4, R5 | 2:35 |

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): closed at hour 1:20. `npm run check` passed twice in a row on `c6e4a5e9`, in 5.4 and 5.1 minutes, with no agent running. The week went from 80% to 83% by hour 1:01 with other sessions on the same week, so the points per brief are unknown. No minutes were lost to usage, push or the owner; the minutes lost to checks were not measured. R4 ran three times: the full look and two short looks at the repairs.

### Cut proposals of this turn

Nothing of the brief's four points is cut.

| Order | Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|---|
| 1 | 2:00 | A second look by the art director | in neither list | L3 has until hour 2:35 for the repairs and two full checks | not needed: the second look ran at hour 0:59 |
| 2 | 1:35 | The drawn mark on the score, when R3 has not drawn it by this hour | in neither list | R4 and R5 need the drawn build by this hour | not needed: R3 drew it in time |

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

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): open

## Wave 2

Goal (what the player can do after this wave): two people play round after round, read the name of each round and see who leads across the sitting.

| Row | Who | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | the lead | the rules, scenes, texts and tests that the step needs, while no agent runs | In this order: the count board across the sitting, the named rounds with the changed round in round three, the seat for the computer on the title | `npm run check:quick` passes after each item, `npm run check` passes at the end, and the player can now read the round's name at its start and the count of the sitting after it | build | the result of wave 1 |
| 2 | `playtester` | its own evidence folder under `.scratch/` | Play the build cold from the title with keys alone, for three rounds or more, and report what stops or misleads a first-time player. Its label is "automated demo QA". | Three rounds in a row are finished in a real browser with no error in the console, and the report says whether the hunter was known at every change, with the steps for each finding | judge | the commit of row 1 |

Row 2 starts by hour 4:15 with what is committed then.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): open

## Night list

None: the demo is built in one session.

## Cut proposals

Order of the cuts: the seat for the computer, then the changed round in round three, then the count board. Must stays whole.

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 3:30 | The seat for the computer, when its work has not begun by this hour | Could | The cold play starts by hour 4:15 and packing starts at hour 5:30. `DESIGN.md` names this item as "Cut first". | open |

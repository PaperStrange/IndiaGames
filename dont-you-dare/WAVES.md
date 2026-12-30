# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown. All times are UTC.

- Start of the clock: 30 December 2026, 17:15
- Time budget in hours: 5. The finished file is pushed by 22:15.
- Weekly stop value: 88%, passed by the lead. At this reading new work stops and the file is packed.
- Stop value of the 5-hour window: no agent starts from 75% on. Agents that still run are stopped at 88%.
- Field of the usage event that holds the weekly figure below, and the model it counts: unknown
- Briefs the week holds from the reading of 18:00: 3 (6 points up to 88%, at 1.7 points a brief)

## Clock and usage

| Time | Hour on the clock | Step | Exit test of the step met | Gates "not tested" or "open" | 5-hour figure | Weekly figure |
|---|---|---|---|---|---|---|
| 17:33 | 0:18 | First playable | open | 1 to 6 | 7% | 80% |
| 17:52 | 0:37 | First playable | open | 1 to 6 | 14% | 81% |
| 18:00 | 0:45 | First playable: from the title to the change of roles | yes, commit `ec655072`: unit tests and `tests/quick.mjs` pass (automated demo QA) | 1 to 6 | 16% | 82% |
| 18:34 | 1:19 | The rule for the open end, the cold play | yes in round 1, by the figures in `DESIGN.md` | 1 to 6 | 21% | 83% |
| 18:45 | 1:30 | Full check and file | yes, commit `a8c746c1` | 1 to 6 | 22% | 84% |

At the pace from 17:33 to 18:00 (9 points of the 5-hour window and 2 points of the week in 27 minutes) the week reaches 88% at about 19:20 and the 5-hour window reaches 75% at about 21:00. The weekly figures are rounded to whole points, so its hour lies between about 18:55 and 20:40. The order of the steps below therefore gives a packed file early.

Resets: unknown

Changes the owner asked for (the time of the request, the time the change was checked in a browser): none passed to the producer

Work on tools (what, from when to when): none passed to the producer

## Wave 1

Goal: two people play a round of "Don't You Dare!" in both roles from one file, the picture shows at every moment which china is in danger, and every browser check measures this game.

Wave size: the reading of 16% allows five agents, the lead's limit is three together, and the weekly room holds three briefs. The wave starts two agents, rows 1 and 2. The third brief is the cold play after the wave.

| Row | Agent | Writes | Step | Exit test | Tier | Effort | Clock limit | Waits for |
|---|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `tests/browser.mjs`, `tests/sitting-browser.mjs`, `tests/frames-browser.mjs`, `tests/session-browser.mjs` | Fit the four suites to this game: keys only, the roles cat and butler with their change after every round, the six states of the china, and a count of the sitting without ties. Checks of rules that this game lacks leave the suites. | `npm run check:quick` and `npm run build:session` pass, then `node tests/browser.mjs`, `node tests/sitting-browser.mjs`, `node tests/frames-browser.mjs` and `node tests/session-browser.mjs` each pass on that build, and the player can now play both roles, pause, restart and see the right count, each shown by a passing check | build | `high` | 45 minutes | |
| 2 | `art-director` | `src/looks/bite.js`, `src/figures.js`, the drawing in `src/art.js` | One look pass on screenshots of this demo: title, intro, play with rocking, falling and caught china, result, Soft Landing. Texture names and function signatures stay as they are. | `npm run check:quick` passes after every change, the report gives for each change the value measured before and after, and the player can now tell standing, rocking, falling and caught china apart at a glance (the last point stays open until a person has looked) | judge | `high` | 35 minutes | |
| 3 | the lead | `tests/layout-browser.mjs`, `tests/look-browser.mjs`, `tests/sound-browser.mjs`, `README.md`, `CHECKPOINT.md`, `DESIGN.md`, `model/`, `src/scenes/` | Fit the three suites to this game, and bring the records to the state of the build. | `npm run check:quick`, `npm run check:layout`, `npm run check:look -- bite` and `node tests/sound-browser.mjs` pass, and the player can now read every text at its place. For a person to listen for: the rock and the break stand out as the loudest sounds, and the catch sounds like a rescue (open until a person has listened) | judge | `high` | 45 minutes | |

Rules for all three rows:

- Rows 1 and 2 start together. Each agent works in a checkout of its own, commits its own step and pushes in the same call to `dont-you-dare`. Work without a passed check after 15 minutes goes to a saved branch, `checkpoint/dont-you-dare-row-<number>-2026-12-30`.
- The shared files `tests/game.mjs`, `tests/page.mjs`, `tests/play.mjs`, `tests/look-measures.mjs` and `tests/quick.mjs` stand in no row. A row that needs a change there names the line in its report, and the lead makes the change.
- The lead runs `npm run check:layout` and `npm run check:look -- bite` on the commit of row 2, because row 3 rewrites both suites in the same time.
- Row 1 runs `node tests/browser.mjs` once more after it has merged the commit of row 2, because that suite reads the tint of the figures.
- No sentence in a file or a commit names the jam site, the owner's local time or another project of the owner.

After the wave, in this order. The times are the latest ones that keep 22:15. Each step starts as soon as the one before it ends, because the week can reach 88% from about 18:55 on.

| Step | Who | What | Exit test | Latest end |
|---|---|---|---|---|
| A | the lead | First full check, then the first packed file | `npm run check` passes on the joined commit, and `dist/index.html` opens without a network and plays to the result | 19:30 |
| B | `playtester`, tier build, effort `high`, 20 minutes | Cold play on the built file, in both roles and against the computer | The report names each defect with the keys that show it again and the measured value. It is automated demo QA | 20:00 |
| C | the owner of each file | Repairs of defects that stop a round, hide a state or give a wrong count. A repair by an agent needs a fourth brief, and the lead makes it when the week holds none | `npm run check:quick` and the suite of the repaired file pass | 21:00 |
| D | the lead | Second full check | `npm run check` passes on the last commit | 21:30 |
| E | the lead | The file | The packed file comes from the commit of step D, is pushed, and the remote commit equals the local one | 22:00 |

When the week reads 88% before step D, the lead packs the last commit that passed `npm run check`. When none has passed it yet, the lead packs the last commit that passed `npm run check:quick` and writes this into `CHECKPOINT.md`.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): `npm run check` passed twice in a row on `a8c746c1`, 4 minutes 52 seconds each, with no agent running. From 18:00 to 18:45 the 5-hour figure went from 16% to 22% and the week from 82% to 84%, for the two briefs of the wave, the cold play, the second check of the `game-master` and the work of the lead. Minutes lost to usage, push and owner: none. Steps A to E are done: the file was pushed at 18:55.

## Night list

No night lies inside this clock.

## Cut proposals

In this order, for the case that the week reaches 88% before step D. A cut ends all further work on the item. "Must" in `DESIGN.md` stays whole.

| Order | Item | List in `DESIGN.md` | Reason | The owner's decision |
|---|---|---|---|---|
| 1 | The second changed round with the threads (`threadOffset: 3`) | Could | It needs three further numbers and its own check, and beginners as the cat win 75.0% in the bot model | open |
| 2 | Different shapes of china | "Cut first" | The six states carry the game, and the shape changes no rule | open |
| 3 | The sign of the role beside each win | "Cut first" | The count of the sitting stands without it | open |
| 4 | Further work on the sounds of rock, catch and break | Should | They wait for a person's ear, which no agent brief can replace | open |
| 5 | Further work on the seat for the computer | Should | Two people at one keyboard are the main way to play | open |
| 6 | Soft Landing: rounds 3, 6, 9 are played with the numbers of round 1 | Should | It misses three limits in the bot model, the share of two beginners (37.3%) among them | open |

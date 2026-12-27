# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): 27 December 2026, 00:05:39, when the theme "Extinction" was given (hour 0:00). A practice day that runs the plan `docs/ggj-2027/REHEARSAL-2.md`.
- Time budget in hours (48 for a jam): about 9, the day of `REHEARSAL-2.md`; a moment that is ready early happens early
- Weekly stop value, from the owner, for the weekly figure of the lead's model: not named by the owner
- Weekly stop value, from the owner, for the weekly figure of all models: not named by the owner
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: not named by the owner; the figures stand under the names of their fields ("week" and `usageScopes`)
- Briefs the week holds at the start: 41 (no stop value, so the room is counted up to 100%: 71 percentage points from the highest weekly reading of 29%, divided by 1.7)

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, "week" | Weekly figure, `usageScopes` |
|---|---|---|---|---|---|---|---|
| 00:05 | 0:00 | 0:00, the draw | not yet | 1 to 6 not tested | 0% | 29% | 14% |
| 00:14 | 0:08 | 0:00, the draw | not yet | 1 to 6 not tested | 2% | 29% | 14% |
| 00:21 | 0:15 | 0:00, the draw | not yet | 1 to 6 not tested | 4% | 29% | 14% |
| 00:29 | 0:23 | 0:00, the draw | not yet | 1 to 6 not tested | 6% | 29% | 14% |
| 00:38 | 0:32 | 0:00, the draw | not yet | 1 to 6 not tested | 7% | 29% | 14% |
| 00:39:28 | 0:33 | 0:00, the draw: pitches sent | yes | 1 to 6 not tested | no reading | no reading | no reading |
| 00:47:28 | 0:41 | 0:45, the pick: "Pick 2, next 3", an answer scripted by the practice brief | not yet | 1 to 6 not tested | no reading | no reading | no reading |
| 00:51:45 | 0:46 | 0:45, the pick: the scaffold passes the full check | yes, the full check | 1 to 6 not tested | no reading | no reading | no reading |
| 00:54:56 | 0:49 | 0:45, the pick: `DESIGN.md` committed as `7e7ddcc` | yes | 1 to 6 not tested | no reading | no reading | no reading |
| 00:56 | 0:50 | 0:45, the pick: engineer started on the round for two | yes | 1 to 6 not tested | no reading | no reading | no reading |

Resets (the time of each, from the reading or from the owner): the 5-hour window resets at 05:00 UTC (from the reading).

Changes the owner asked for (the time of the request, the time the change was checked in a browser): none recorded

Work on tools (what, from when to when): none recorded

## Wave 1

Goal (what the player can do after this wave):

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/rules.js`, `src/scenes/`, `src/modes.js`, `src/controls.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `tests/` | | `npm run check:quick` and `node tests/browser.mjs` pass and the player can now | judge | |
| 2 | `game-artist` | `src/looks/`, `src/art.js` | | After every change `npm run check:quick`, `npm run check:layout` and `npm run check:look -- --short <look id>` pass, at the end of the row `npm run check:look -- <look id>` passes, and the player can now | build | 1 |
| 3 | `audio-designer` | `src/sounds.js` | | `npm run check:quick` and `node tests/sound-browser.mjs` pass and the player can now | build | 1 |
| 4 | `writer-localizer` | `src/locales.js` | | After every change `npm run check:quick` and `npm run check:layout` pass, and the player can now | build | 1 |
| 5 | `game-designer` | `src/tuning.js` | | `npm run check:quick` passes and a bot run shows | build | 1 |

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
| | | | | |

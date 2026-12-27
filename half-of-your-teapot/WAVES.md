# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): 27 December 2026, 10:05 (theme given). Rehearsal 2, practice run.
- Time budget in hours (48 for a jam): 8, up to the pair (hour 8, 18:05 UTC). The rows of the day are the table "The day" of `docs/ggj-2027/REHEARSAL-2.md`, hour = its clock minus 09:00.
- Weekly stop value, from the owner, for the weekly figure of the lead's model: not named by the owner (the line of hour 0:05 came back blank).
- Weekly stop value, from the owner, for the weekly figure of all models: not named by the owner.
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: lead's model `seven_day` (figure A); all models the weekly field under `usageScopes` (figure B).
- Briefs the week holds at the start: 28 (100% minus 52%, divided by 1.7; counted up to 100% because no stop value is in force).

Forecast, at 10:58 UTC: the week still holds 27 briefs for the lead's model (100% minus 53%, divided by 1.7; counted up to 100%, no stop value). 14 briefs are launched: six of the pitch step, three readers, two measurements by resumed game masters, `DESIGN.md`, the engineer, the producer. The forecast for all models starts with the first wave record that holds both weekly readings.

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| 09:50 | before the start (-0:15) | Reading ahead of the draw | does not apply | 1 to 6 not tested | 85% | 52% | 36% |
| 10:05 | 0:00 | The draw | no | 1 to 6 not tested | 0% | 52% | 36% |
| 10:20 | 0:15 | The draw and the pitch step | no | 1 to 6 not tested | 2% | 53% | 36% |
| 10:34 | 0:29 | The draw and the pitch step | no | 1 to 6 not tested | 6% | 53% | 36% |
| 10:58 | 0:53 | The pick and the scaffold (from 0:45) | no: the full check of the scaffold failed on the title over an end that the game does not have | 1 to 6 not tested | 9% | 53% | 36% |

Minutes of the rows so far (measured, planned): seeds and pitches 13 (16); checks 14 (12); repair 7 (6); second verdict with three readers 1 (5); the owner's pick 9 (10); scaffold with names 1; measured change 5; full check of the scaffold 5.6, failed at 10:58.

Context of the lead (window 400,000 tokens, automatic summary at 367,000): 09:50 100,890; 10:05 115,155; 10:19 163,650; 10:43 209,519; 10:52 224,104.

Resets (the time of each, from the reading or from the owner): 10:00 UTC; next 15:00 UTC (hour 4:55).

Changes the owner asked for (the time of the request, the time the change was checked in a browser):

Work on tools (what, from when to when):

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

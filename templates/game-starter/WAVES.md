# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"):
- Time budget in hours (48 for a jam):
- Weekly stop value, from the owner, for the weekly figure of the lead's model:
- Weekly stop value, from the owner, for the weekly figure of all models:
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner:
- Briefs the week holds at the start:

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

Resets (the time of each, from the reading or from the owner):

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

# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): 2026-12-29 19:34 UTC (a build of one demo, branch `open-after-ten`). Times below are hours of the run.
- Time budget in hours (48 for a jam): 5, packing from hour 4:30.
- Weekly stop value, from the owner, for the weekly figure of the lead's model: 85%, named by the project's lead.
- Weekly stop value, from the owner, for the weekly figure of all models: 85%, named by the project's lead.
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: `seven_day` for the lead's model, the others under `usageScopes` for all models.
- Briefs the week holds at the start: 9 from the reading at hour 0:17 (16 points under 85%, at 1.7 points for each brief). Wave 1 takes 4, the cold play 1, and 4 stay for repairs. All models: 41 points under 85%, and the first wave record gives their figure for each brief.
- Agents together: at most 4. No launch from 75% of the 5-hour figure.

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| 0:17 | 0:17 | Build of the game | no full check yet | 1, 2, 4, 5, 6 not tested (3 does not apply) | 1% | 69% | 44% |
| 0:37 | 0:37 | Wave 1 | no: `npm run check` has not passed, four suites ask for the starter's sample | 1, 2, 4, 5, 6 not tested (3 does not apply) | reading of 0:17 | reading of 0:17 | reading of 0:17 |

Resets (the time of each, from the reading or from the owner):

Changes the owner asked for (the time of the request, the time the change was checked in a browser):

Work on tools (what, from when to when):

## Wave 1

Goal (what the player can do after this wave): the player can read every text and figure and play a week in a build on which `npm run check` can pass.

Wave size: 4 rows, side by side (the cap of this run; the reading of 1% allows 5). Clock limit of each row: 50 minutes; each commits what passes and reports.

Shared files:
- `src/scenes/` has two writers: row 1 changes logic, row 3 changes places, sizes and colours of texts and figures. `src/morning.js` belongs to row 3; a logic defect there goes to the lead. Both rows commit in small steps and merge the remote branch before each push.
- `tests/game.mjs`, `tests/play.mjs`, `tests/page.mjs` belong to row 1. The other rows read them and report a needed change to the lead.
- No row adds a text key, event, sound or texture name that another row has to fill. Such a need goes to the lead.

Every row runs `npm run check:quick` after every change, before each commit and after each merge of the remote branch.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `tests/browser.mjs`, `tests/frames-browser.mjs`, `tests/game.mjs`, `tests/play.mjs`, `tests/page.mjs`, `src/controls.js`, `src/rules.js`, `src/scenes/` (logic) | Rewrite both suites for this game's rules and repair each defect of the game that they prove. | `npm run check:quick`, `node tests/browser.mjs` and `node tests/frames-browser.mjs` pass, and the player can play from the title through a night and a morning, pause and restart with keys, finger and gamepad. | judge | none |
| 2 | `gameplay-engineer` | `tests/session-browser.mjs`, `tests/session-measures.mjs`, `tests/session-log.test.mjs`, `src/session-log.js`, `src/description.js`, `src/modes.js` | Make the session log, the description of the screen and their suite record and check this game. | `npm run check:quick`, `npm run build:session` and `node tests/session-browser.mjs` pass, and a session with people on `dist-session/index.html` can be saved with key 0 and holds this game's nights and results. | build | none |
| 3 | `game-artist` | `src/art.js`, `src/looks/house-lights.js`, `tests/layout-browser.mjs`, `tests/look-browser.mjs`, `tests/look-measures.mjs`, `tests/look-measures.test.mjs`, `src/scenes/` (places, sizes, colours), `src/morning.js` | Rewrite the layout and look suites for this game, push the layout suite first, then repair every text and figure that they find too small, overlapping or faint. | `npm run check:quick`, `npm run check:layout` and `npm run check:look -- house-lights` pass (`--short` after each change to a look or texture), then `node tests/browser.mjs` passes on that build once row 1 has pushed, and the player can read every text and tell every figure on every screen, the phone view included. | judge | none |
| 4 | `writer-localizer` | `src/locales.js` | Revise all texts in English, Japanese and Simplified Chinese so that each says what this game does and fits its place; ja and zh-Hans stay agent drafts. | `npm run check:quick` passes, `npm run check:layout` passes on the pushed layout suite of row 3 after each change to a text, and the player can read the rules, news, stories and endings in three languages. A fluent reader's judgment stays open. | build | none; the exit test waits for row 3's layout suite |

Exit test of the wave: the lead's `npm run check` passes with no agent running. After it: `/playtest`, a cold play by `playtester`, report in `REPORT-COLD-PLAY.md`, findings from F-1.

Items that wait: repairs from the full check and the cold play, the check of the build with the network off, the file and its SHA-256 on the branch for the table (from hour 4:30 only this).

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): `npm run check` passed on `e9b454a` at hour 1:11 in 3 minutes 45 seconds. Rows ended after 9 (session), 11 (texts), 26 (browser) and 31 minutes (layout and look). Readings: 5-hour 1% at hour 0:17 and 3% at hour 0:56, week 69% at both, other weekly figure 44% at both. Lost: none to usage, push or the owner; about 5 minutes of the lead to new model figures after the seat repair.

## Night list

Hour of the owner's return (UTC):

| Item | Agent | Writes | Command that judges it | Tier | Result |
|---|---|---|---|---|---|
| | | | | | |

Morning record:

## Cut proposals

The order of cuts from the project's lead, decided at hour 2:30 and only when the week does not run. The week runs since hour 0:33, so no cut is proposed now.

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 2:30 | 1. The second story (`lamp`, Osric) | Should | first in the order; applies only when the week does not run | |
| 2:30 | 2. The basket | Should | second in the order, same condition | |
| 2:30 | 3. The work by hand at the shelf | Should (the shelf itself stands with the moths and tools; Must stays whole) | third in the order, same condition | |

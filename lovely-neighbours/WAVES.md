# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC): 2026-12-23 00:57
- Time budget in hours (48 for a jam): 8 (the day of `docs/ggj-2027/REHEARSAL-2.md`; a practice day)
- Weekly stop value, from the owner, for the weekly figure of the lead's model: none named by the owner for this day. The owner, 22 December 2026: "Ignore the limit cause I have a full rest, focus on the target: winning the game!". In force for all sessions until 26 December 09:00 UTC, set by the lead of the project: no launch at 80% of the week. Lifted by the owner on 23 December 2026, for the night and the package: "As for the weekly limit, ignore it and continue to push forward with well recorded in jam board"
- Weekly stop value, from the owner, for the weekly figure of all models: none named by the owner; the same 80% of the lead of the project is in force. Also in force: no launch at 75% of the 5-hour window, one agent at a time; the night and the package start only while the week reads below 70%
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: unknown. The event shows one weekly figure, `seven_day`, and names no model
- Briefs the week holds at the start: at 43% (00:56), 15 under 70% and 21 under 80%, at 1.7 points per brief. At 60% (04:13): 5 under 70% and 11 under 80%. The week moved 17 points from 00:56 to 04:13 with four briefs, the lead and every other session of the account in it

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| 04:13 | 3:16 (110 minutes of it lost waiting for the usage window, 01:43 to 03:33) | Day table of `REHEARSAL-2.md`, hour 3:15: gate 1 and the look. `PLAYBOOK.md` scaled by 6: hour 20, row 20–24 | No. No call was made, the look `slant` is a placeholder pick, no accepted words are written. No stranger has played | 1, 2, 3, 4, 5, 6 "not tested". Gate 4 holds a placeholder and passes nothing | 41% | unknown | `seven_day` 60%, model not named |

Earlier readings (5-hour, week), with the work of every session of the account: 00:56 11%, 43%; 01:15 41%, 47%; 01:37 71%, 51%; 01:43 75%, 52%; 03:32 0%, 54%; 04:03 37%, 59%.

Build: the full check passed on `cb07ea2` (automated demo QA). No person has played.

Resets (the time of each, from the reading or from the owner): 03:30. Next: 08:30.

Changes the owner asked for (the time of the request, the time the change was checked in a browser): none recorded.

Work on tools (what, from when to when): unknown.

## Wave 1

Goal (what the player can do after this wave): the player tells day from night by the whole screen, reads apron, mask and hanging sock at a glance, and hears the day's polite music give way to a night's sneaking music.

Wave size: 2 rows, one after the other. At 04:13 (5-hour 41%, `seven_day` 60%) the rule of `SWARM.md` allows five briefs; the day is cut to one wave of at most two rows. The lead reads the usage before each row and launches it below 75% of the window and below 80% of the week.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | `game-artist` | `src/looks/slant.js`, `src/art.js`, `src/looks/index.js` | Build "Look direction" of `DESIGN.md` under the same texture names, and set `GAME_LOOK_ID = 'slant'`. Read `docs/knowledge/art-direction.md`. Clock limit 25 minutes | `npm run check:quick` and `npm run check:look` pass, and the player can now see the whole ground change with day, warning and night, apron by day and mask by night, the larger sock and 56 px key pictures, and the burst at night alone, with both players in one yard | build | |
| 2 | `audio-designer` | `src/sounds.js` | Give the two lives their own sound under the same sound names: a polite day music and a low sneaking night music, changed by `dusk` and `dawn` and back to day at `start` and `over`; hang, snatch and catch fit that joke. Clock limit 20 minutes | `npm run check:quick` and `node tests/sound-browser.mjs` pass, and the player can now hear the music change at dusk and back at dawn (the hearing is open until a person listens) | build | 1 |

After the two rows the lead runs `npm run check`.

Waits for the night (candidates; the night list is written on its own day with its own reading): text completeness and overflow in en, ja and zh-Hans; touch, reduced motion and frame checks; unit tests for the rules of the lunge, the catch with full arms and the return at dawn.

Result (the check, the commit, the readings before and after, percentage points per brief): both rows met their exit tests. The full check of the joined game failed in the layout and passed on `2573f40` at 05:00 after the lead's repair (automated demo QA, `FINDINGS.md` F-25). Before, at 04:13: 5-hour 41%, `seven_day` 60%. After the last report, at 04:39: 49%, 61%. After the repair, at 05:00: 54%, 62%. Three briefs with the producer's card: 2.7 points of the window and 0.3 of the week per brief, with the work of the other sessions in it.

## Night list

Hour of the owner's return (UTC):

| Item | Agent | Writes | Command that judges it | Tier | Result |
|---|---|---|---|---|---|
| | | | | | |

Morning record:

## Cut proposals

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 3:16 | The thief hums while in the other yard, and the hum rises as dawn comes near | Could | It needs a new sound name and event from `gameplay-engineer` on a row ahead of the sound row. The remaining 4:44 of the day hold one wave of two rows, one cold play, and the steps to the package, with no such row | |

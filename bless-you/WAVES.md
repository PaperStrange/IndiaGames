# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): 26 December 2026, 14:11:46 UTC. Practice day of `docs/ggj-2027/REHEARSAL-2.md`, run without people
- Time budget in hours (48 for a jam): 8 hours 40 minutes, hour 0:00 to 8:40 (22:51:46 UTC). "The day" ends at 9:25 with a pair; with nobody at the table it ends 45 minutes earlier ("With one person at 17:00, or with none")
- Weekly stop value, from the owner, for the weekly figure of the lead's model: not named by the owner; none in force
- Weekly stop value, from the owner, for the weekly figure of all models: not named by the owner; none in force
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: not named by the owner. The event holds one weekly figure, `seven_day`, and one other scope
- Briefs the week holds at the start: unknown, because the forecast needs the stop value of the lead's model and the field of its figure. Upper bound by calculation: 52 briefs, from (100 - 11) / 1.7, if `seven_day` is the figure of the lead's model and the week is used up to 100%

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| 14:12 | 0:00 | 0:00, the draw to three pitches; began 14:11:46 | no | 1 to 4 not tested | 11% | unknown which field; `seven_day` 11% | unknown which field; other scope 7% |
| 14:22 | 0:10 | 0:00, the draw to three pitches | no | 1 to 4 not tested | 15% | `seven_day` 12% | other scope 7% |
| 14:34 | 0:22 | 0:00, the draw to three pitches | no | 1 to 4 not tested | 18% | `seven_day` 12% | other scope 7% |
| 14:37 | 0:25 | 0:00, the draw to three pitches | no | 1 to 4 not tested | 19% | `seven_day` 12% | other scope 7% |
| 14:44 | 0:32 | 0:00, the draw to three pitches; ended 14:41:00 (0:29). Wait for the owner's pick from 14:41 | yes, at 14:41:00: three pitches, all pass the gate | 1 to 4 not tested | 20% | `seven_day` 13% | other scope 7% |
| 14:47 | 0:35 | Wait for the owner's pick | no pick yet | 1 to 4 not tested | 21% | `seven_day` 13% | other scope 7% |
| 14:57 | 0:45 | 0:45, the pick and the scaffold. No answer by 14:56, so the 15-minute rule started pitch 1. Lost, cause owner: 15 minutes | no; the owner's pick stays open until gate 4 | 1 to 4 not tested | 22% | `seven_day` 13% | other scope 7% |
| 15:00 | 0:48 | 0:45, the pick and the scaffold. Full check passed 14:58:13 (0:46), its suites side by side; `DESIGN.md` committed at `8935a5c` 15:00:15 | yes for the sentence, the verb and the full check in the new folder; the owner's pick is open | 1 to 4 not tested | not read | not read | not read |
| 15:02 | 0:50 | 0:45, the round for two in plain shapes: `gameplay-engineer` started. The next row is gate 4 at hour 3:00 (17:11:46) | no | 1 to 4 not tested | not read; last reading 22% at 14:57 | not read | not read |
| 15:24 | 1:12 | 0:45, the round for two in plain shapes (`gameplay-engineer`, from 15:02) | no, the build was not finished | 1 to 4 not tested | 30% | `seven_day` 14% | other scope 7% |
| 15:33 | 1:21 | 0:45, the round for two in plain shapes | no | 1 to 4 not tested | 31% | `seven_day` 14% | other scope 7% |
| 15:43 | 1:31 | 3:00, gate 4. The engineer ran 15:02 to 15:38 (36 minutes, 12 of them lost to failed checks, cause check). The lead's full check passed 15:41:20 on `682e3f4` (1:29), planned for 3:00. Clip made 15:42; look check passed for `slant` and `house-lights` 15:43 | the build passes the full check; the owner's round and yes are absent (nobody answers) | 4 and 1 not tested (no answer, nobody at the telephone); 2 and 3 not tested | 33% | `seven_day` 14% | other scope 7% |
| 15:44 | 1:32 | 3:30, the wave. Card "Wave 1" written; look `slant` is the lead's working choice | open | 1 to 4 not tested | not read; last reading 33% at 15:43 | not read | not read |

The two weekly columns hold the figures by the name of their field. Which column each belongs to is unknown until the owner names it.

Resets (the time of each, from the reading or from the owner): 5-hour window 26 December 2026, 19:00 UTC (hour 4:48); weekly window 2 January 2027, 09:00 UTC. Both are upcoming; no launch has stopped.

Changes the owner asked for (the time of the request, the time the change was checked in a browser):

Work on tools (what, from when to when):

## Wave 1

Goal (what the player can do after this wave): two people play the duel in the `slant` look, hear breath, full, sneeze, hit and flight, read it in three languages, and pause without losing a sneeze by accident.

Wave size: 4 rows, from the 5-hour reading of 33% at 15:43 (the rule allows 5). All four start together; the names they use are committed at `682e3f4`. Waiting for a later card: the cold play (`/playtest`) with its repairs, hats flying off, the Could list. Commands run in `bless-you/`; each row commits and pushes its own step. A row that needs a change in another row's file names it in its report.

Row 2 also writes `src/scenes/over-scene.js`, so the function of the result pose in `src/figure.js` and its call stand in one row; row 1 leaves that file alone. Neither row waits.

| Row | Agent | Writes | Step | Exit test | Tier, clock limit | Waits for |
|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/rules.js`, `src/scenes/`, `src/modes.js`, `src/controls.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `src/tuning.js`, `src/main.js`, `tests/`, `README.md` | In this order: a pause or a lost focus ends a running breath without a sneeze; hold and release on a gamepad checked as far as the starter's suites reach it (the functions that the gamepad `down` and `up` handlers call, with no stand-in for the browser's Gamepad API); germs seen flying from body to body (the `germs` effect of `src/feel.js`); `README.md` describes this game; the pot plant only if time is left and it needs no new texture, look entry or text key | After every change `npm run check:quick` passes, and before the commit `node tests/browser.mjs` passes. With Space held, P and then resume send no sneeze and hand over no germ, and the same after a lost focus. A hit shows germs on their way to the other body. Open for a person: hold and release on a real gamepad | judge, 30 min | none |
| 2 | `game-artist` | `src/looks/`, `src/look.js`, `src/art.js`, `src/figure.js`, `src/scenes/over-scene.js` | The look direction of `DESIGN.md` in `slant`, with `GAME_LOOK_ID` set to `slant`; winner, loser and draw poses on the result screen | After every change `npm run check:quick`, `npm run check:layout` and `npm run check:look -- --short slant` pass; at the end `npm run check:look -- slant` passes. Without `?look=` the game shows `slant`, and the two figures differ in outline | build, 35 min | none |
| 3 | `audio-designer` | `src/sounds.js` | Breath, sign of full, early sneeze, full sneeze, hit and flight each with its own sound; the music goes quiet while a face turns purple (`quietMusic`, already called by the play scene) | `npm run check:quick` and `node tests/sound-browser.mjs` pass. Open until a person has listened: early and full sneeze sound different, "full" is unmistakable, the hit carries the flight, the music is audibly quiet under a purple face | build, 20 min | none |
| 4 | `writer-localizer` | `src/locales.js`, `index.html` (title and description) | Title, lessons and result lines of this game in en, ja and zh-Hans; the theme word absent; ja and zh-Hans marked as drafts | After every change `npm run check:quick` and `npm run check:layout` pass. Title, lessons and result screens read as this game in all three languages, and the theme word stands in none of them | build, 15 min | none |

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): every suite of `npm run check` passed at 16:15:31 (hour 2:04) on `58ebc9d`, with its browser suites side by side in 4 min 45 s. The four rows started at 15:46 and took 21 (rules), 25 (figures and look), 12 (sounds) and 5 (texts) minutes; the joined game with its check took 5. The 5-hour window read 33% at 15:43 and 42% at 16:08, with the look direction, the card and the lead's calls inside: about 2 points for each of the six briefs. Lost: check about 10 minutes inside the rows, push under 2, usage and owner none. Not built: the pot plant, which needs a texture.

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

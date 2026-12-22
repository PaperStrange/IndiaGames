# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC): 2026-12-22 15:10. Practice run by agents; every result is automated demo QA.
- Time budget in hours (48 for a jam): 7, the hours 0 to 7 of `docs/ggj-2027/REHEARSAL-2.md`
- Weekly stop value, from the owner, for the weekly figure of the lead's model: unknown
- Weekly stop value, from the owner, for the weekly figure of all models: unknown
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: unknown. The readings below name a week of all models and a week of a second scope. The second one stands in the column of the lead's model until the owner confirms it.
- Briefs the week holds at the start: unknown, because the stop value is unknown. With a stop value S the number is (S - 40) / 1.7.
- Launch rule of this session: no launch above a 5-hour reading of 75%.

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| 15:10 | 0:00 | The draw | open | 1 to 6 "not tested" | 39% | 40% | 34% |
| 15:53 | 0:43 | The pick and the round for two in plain shapes (planned from 0:45 to 3:00) | Yes: `npm run check` passed on commit `35dc28c` in 7 min 24 s | 1 to 6 "not tested" | 49% | 40% | 35% |
| 16:42 | 1:32 | The wave, joined | Yes: `npm run check` passed on commit `ff41954` in 7 min 56 s | 1 to 6 "not tested" | 58% | 41% | 36% |
| 17:45 | 2:35 | The cold play and three repairs | Yes: `npm run check` passed on commit `6742fce` in 8 min 59 s | 1 to 6 "not tested" | 66% at 17:26, 1% after the reset | 41% | 38% |
| 17:47 | 2:37 | The one file and its log | Yes: a full round from the file address, and `read:session` read its log | 1 to 6 "not tested" | 1% | 41% | 38% |

Resets (the time of each, from the reading or from the owner): 5-hour window at 17:30 UTC

Changes the owner asked for (the time of the request, the time the change was checked in a browser): none on record

Work on tools (what, from when to when): unknown

## Wave 1

Goal (what the player can do after this wave): Two players start, trade and restart with keys, fingers or gamepads, read the price on one large black potato over a green, amber or red ground, hear every trade while both press fast, and read in three languages who pays when the potato bursts.

Wave size: four rows. The reading of 49% plus 5 points for the producer is 54%, and 34 points up to 88% hold four briefs of 7 points. The expected reading at the end is 82%, so a repair that needs a new launch above 75% waits for 17:30 UTC.

The four rows start in one message, each in its own clone. The names of the round's state object, the textures, the sounds and the text keys stay as they are on commit `efdc69f`, so no row waits for another. The commands run in `same-potato/`. At its clock limit an agent commits what passes and reports.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for | Clock limit |
|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/pads.js` (new), `src/scenes/`, `src/rules.js`, `src/controls.js`, `tests/pads.test.mjs` (new), `tests/rules.test.mjs`, `tests/browser.mjs`, `tests/quick.mjs`, `tests/game.mjs` | Two players finish the whole loop with gamepads, and the last trade of a round is shown to its end. Gamepads: one function in `src/pads.js`, free of Phaser, turns a gamepad number and a button number into a player or null. Button 0 of gamepad 1 belongs to player 1, button 0 of gamepad 2 to player 2, everything else gives null. The title, a trade, the resume and the restart all use it; today the title and the restart take any button, and the pause screen takes none. Last trade: when a purse reaches 0 coins, the round ends at once, and today the potato stays beside the seller. It flies to the buyer in `flightSeconds` and the pressed hand returns to rest, while purses, price and clock stand still. | `npm run check:quick` passes, with new unit tests for each player, a wrong button and a third gamepad, and for the flight after the last coin; `node tests/browser.mjs` passes after the build. The players can now start, trade, resume and restart with button A, and see who holds the potato when the coins run out. A physical gamepad stays open for a person. | build | none | 60 min |
| 2 | `game-artist` | `src/looks/price-ground.js` (new), `src/looks/index.js`, `src/art.js` | Two players see the price from across the table. The second look, id `price-ground`: one flat ground for each heat (`cheap` green, `dear` amber, `absurd` red), one large black potato with an uneven outline, the price in cream on it, and two hands with different outlines. It is listed in `LOOKS` and becomes `GAME_LOOK_ID`. The shape of the potato is drawn in `src/art.js`, so `plain` shows it too. The texture names, the square of 460 x 460 world px of `potato` and `potato-burst`, and the 140 x 140 size of the hands stay, because the scene places both by these sizes. | `npm run check:quick` passes and `npm run check:look -- price-ground` passes. The players can now read price and danger from one black shape on one ground colour, on every screen of the game. | build | none | 60 min |
| 3 | `audio-designer` | `src/sounds.js`, `tests/sound-browser.mjs`, `tests/sound-render.js` | Two players hear an answer to every press and every price step, also while both press as fast as they can. The run "every sound of both players three times within 0.2 seconds" makes Tone.js report "Max polyphony exceeded. Note dropped."; every note of it sounds. `tests/sound-browser.mjs` stops with an error on this report, and is seen to stop on the present sounds before the repair. The squeak keeps its pitch by price, the bang stays 6 dB or more above the music, and the peak stays at -1 dBFS or below. | `npm run check:quick` passes and `node tests/sound-browser.mjs` passes with the new stop in it. The players can now hear each sale, squeak and bang in the busiest moment. How it sounds stays open for the owner's ear. | build | none | 60 min |
| 4 | `writer-localizer` | `src/locales.js` | Two players read, in en, ja and zh-Hans, what they do and what it costs. `tagline` says that the potato bursts on somebody and that this player has already paid. `again` names the keys of both players, a tap and button A; `resume` names P, a tap and button A; `controlsPlayerOne` and `controlsPlayerTwo` name the key, the half of the screen and button A of the player's gamepad. Every key and every placeholder stays, each text keeps its number of lines, and the words bubble, 泡沫, 泡泡, バブル and 泡 stand nowhere. | `npm run check:quick` passes and `! grep -ni -e bubble -e 泡 -e バブル src/locales.js` passes, and `test "$(grep -c 'again:.*Enter' src/locales.js)" = 3` passes (the restart text names the key of player 2 in all three languages). The players can now read the price of holding on and every way to start, resume and restart. The ja and zh-Hans texts are drafts until a fluent person reads them. | build | none | 30 min |

After the four reports the lead brings the commits together and runs `npm run check`. It is the check of the text widths, of the restart by real keys and of the new look with the new texts. The lead then enters the new look, `src/pads.js` and the gamepad buttons in `README.md`; no row writes that file.

Result (the check, the commit, the readings before and after, percentage points per brief): `npm run check` passes on `ff41954` at 16:42 UTC, after one repair of the volume line on the title. The 5-hour window stood at 49% before and 58% after, with every other session counted: at most 2.3 points per brief.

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

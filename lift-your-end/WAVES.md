# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock: hour 0:00 stands in `.scratch/site-hours.md`. Every time in this file is an hour of the run.
- Time budget in hours (48 for a jam): 6. Packing from hour 5:30, end at hour 6:00.
- Weekly stop value, from the owner, for the weekly figure of the lead's model: not named by the owner
- Weekly stop value, from the owner, for the weekly figure of all models: not named by the owner. The project lead gives 85% of the week: new work stops there.
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: not named by the owner. The reading given is `seven_day`.
- Stops from the project lead: no launch from 75% of the 5-hour window, new work stops at 85% of the week, at most four agents together.
- Briefs the week holds at the start: 8 (room of 15 points from 70% to 85%, at 1.7 points a brief, `docs/ggj-2027/SWARM.md`). Counted up to 100%: 17. The plan below holds 11 briefs from row 1 on. It fits if a brief costs at most 1.3 points; the practice day of 26 December measured 0.24 on `seven_day`, and hour 0:00 to 0:34 of this run took 1 point. The wave 1 record replaces the figure.

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models (`seven_day`) |
|---|---|---|---|---|---|---|---|
| start | 0:00 | row 0, the brief with its model | no | 1 to 6 "not tested" | 3% | unknown | 69% |
| reading | 0:34 | row 0: check of the brief and repair | no, repair running | 1 to 6 "not tested" | 5% | unknown | 70% |
| card | 0:45 | row 1 is next | no, no game code yet | 1 to 6 "not tested" | no new reading | unknown | no new reading |

Resets (the time of each, from the reading or from the owner): the 5-hour window starts again at hour 4:09.

Changes the owner asked for (the time of the request, the time the change was checked in a browser): none

Work on tools (what, from when to when): none

## Wave 1

Goal (what the player can do after this wave): two people at one keyboard carry the pane across Plain Street, hear the glass sing at each lift, win or lose a round of 60 seconds and restart.

Size: 4 rows, from the reading at hour 0:34 (5%, `seven_day` 70%). Planned start: hour 0:50.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for | Clock limit, hours |
|---|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/rules.js`, `src/tuning.js`, `src/scenes/`, `src/modes.js`, `src/controls.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `src/description.js`, `src/main.js`, `tests/` (except `tests/pane-sound.test.mjs`). Until the names commit only: `src/art.js`, `src/looks/`, `src/sounds.js`, `src/locales.js` | `model/carry.js` to `src/rules.js`, `model/tuning.js` to `src/tuning.js`; play scene with drawn plain figures and the tilt of the glass; mode duo only; controls, events, lessons, bots from `model/`, result for both, tests. **Names commit at about hour 1:10**: events (`lift` with player, `strength`, `together`), sound names and their calls, texture names, text keys (three languages, provisional) for every later row including round 3, round 2, the names of rounds, the count and the computer partner; the draw functions of pane, figures, cars and trucks in `src/art.js`, so that row 3 changes their look there alone; `src/looks/warning-sign.js` as the one look in `src/looks/index.js` | `npm run check:quick` passes at the names commit and at the end; `npm run check:layout` and `node tests/browser.mjs` pass; the same seed and keys give the same last state in Node and in the browser; the player can now play Plain Street from title to restart | judge (session model) | the commit of the repaired brief | 50 min, 0:50 to 1:40 |
| 2 | `audio-designer` | `src/sounds.js`, `src/pane-sound.js`, `tests/pane-sound.test.mjs` | The glass that sings: rules R1 to R14 of `.scratch/sources/SOUND.md`; the pure plan in `src/pane-sound.js` (strength 1 to 3, an octave between the players, together within 0.25 s, else one semitone bent) | `npm run check:quick` and `node tests/sound-browser.mjs` pass; the player can now hear each lift. A person listens for: a ring of glass that differs a little each time, a clean pair when both lift together, a clear bend when one is late. Open until a person has listened | build (`sonnet`) | names commit of row 1 | 25 min, 1:10 to 1:35 |
| 3 | `game-artist` | `src/looks/warning-sign.js`, `src/looks/index.js`, `src/art.js` | Look "Warning sign": both sign figures, the pane with tilt and glare, stripes, cars, trucks, red and green ground with their shapes, the four smash poses | After every change `npm run check:quick`, `npm run check:layout`, `npm run check:look -- --short warning-sign`; at the end, on the merged head of row 1, `npm run check:look -- warning-sign` and `node tests/browser.mjs`; the player can now tell the two ends, the height of each end and each kind of smash | build (session model) | names commit of row 1 | 45 min, 1:10 to 1:55 |
| 4 | `writer-localizer` | `src/locales.js` | All texts in en, ja, zh-Hans (agent drafts), for wave 1 and wave 2 | `npm run check:quick` and `npm run check:layout` pass; the player can now read goal, keys, lessons and result in three languages | build (`sonnet`) | end of row 1 | 12 min, 1:40 to 1:52 |

After the last report the lead runs `npm run check` (hour 1:55 to 2:10) and names the minute and the one question for a person's hands.

Result: the first playable round stood at hour 1:10 (`1d7b7269`), 13 minutes after the row began. The rows of round 2, round 3, the count and the computer partner followed in the same stretch, so the two waves ran as one, and the cold play came on `e2b37c4e`. The lead ran the check once, at the end of the build (wave 2). Readings: week 70% before, 72% at hour 1:39; 5-hour window 5% before, 11% at hour 1:39. Points per brief: at most 0.5 of the week. Minutes lost: none to usage or push; the start-time fault of the starter's sound cost one repair row (F-1).

## Wave 2

Goal (what the player can do after this wave): the pair meets Truck Street as round 3 with its name and line, sees how many rounds it has brought through, a lone visitor can take a computer partner, and the demo is one file that opens without a network.

Planned start: hour 2:10. The size is set again from the reading at that hour (at most four together).

| Row | Agent | Writes | Step | Exit test | Tier | Waits for | Clock limit, hours |
|---|---|---|---|---|---|---|---|
| 5 | `gameplay-engineer` | `src/rules.js`, `src/tuning.js`, `src/scenes/`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `tests/` (except the sound plan test) | Round 3 with trucks, then name and line of each round before the clock starts | `npm run check:quick`, `npm run check:layout`, `node tests/browser.mjs` pass; the player can now play round 3 and read why the lift does not help under a truck | judge | full check of wave 1 | 35 min, 2:10 to 2:45 |
| 8 | `game-artist` | `src/looks/warning-sign.js`, `src/art.js` | Look to the end, truck and round line included | `npm run check:quick`, `check:layout`, `check:look -- --short warning-sign` after each change; at the end `check:look -- warning-sign` and `node tests/browser.mjs`; the player can now read the street at a glance | build (session model) | full check of wave 1 | 30 min, 2:10 to 2:40 |
| 9 | `audio-designer` | `src/sounds.js`, `src/pane-sound.js`, `tests/pane-sound.test.mjs` | Smash with one first noise per cause, delivery, creak from 0.3 s, levels | `npm run check:quick` and `node tests/sound-browser.mjs` pass. A person listens for: smash and delivery louder than a lift, four smashes apart, the creak before the slide. Open until a person has listened | build (`sonnet`) | full check of wave 1 | 25 min, 2:10 to 2:35 |
| 6 | `gameplay-engineer` | as row 5 | Round 2, then the line of rounds brought through ("Street: 2, you two: 3") | `npm run check:quick`, `check:layout`, `node tests/browser.mjs` pass; the player can now see the count grow over rounds | build | 5 | 20 min, 2:45 to 3:05 |
| 7 | `gameplay-engineer` | as row 5, with `src/modes.js`, `src/controls.js` | Partner played by the computer, chosen on the title, from `createWorkerBot` | `npm run check:quick`, `check:layout`, `node tests/browser.mjs` pass; one person can now play a round with the computer (passes no gate) | build | 6 | 30 min, 3:05 to 3:35 |
| 10 | `playtester` | notes under `.scratch/` | Cold play without `DESIGN.md`, automated demo QA | One round from title to restart; report of what was unclear, in ten lines | measure | 5 to 9 and the lead's `npm run check` (3:35 to 3:50) | 20 min, 3:50 to 4:10 |
| 11 | `gameplay-engineer` | the files named by row 10, one repair row at a time | Repairs from the cold play | `npm run check:quick` and the command of each touched file pass; the reported step now works | judge | 10; window restarted at 4:09 if the reading is near 75% | 45 min, 4:15 to 5:00 |
| 12 | `gameplay-engineer` | `files/` on branch `checkpoint/genre-demo-file-lift-your-end-2026-12-29` | The one HTML file with its SHA-256, pushed | After the lead's `npm run check` (5:00 to 5:15): the file opens from `file://` without a network, a round plays, key 0 writes the session log, `git ls-remote` shows the commit | build | 11 | 15 min, 5:15 to 5:30 |

From hour 5:30 what plays is packed: final report, records, pushes.

### Cuts, at the hour each is made

| Hour | Cut | When it is made |
|---|---|---|
| 2:45 | round 2 | row 5 is unfinished |
| 3:05 | the count of rounds | row 6 cannot end by 3:15 |
| 3:10 | the computer partner (Could) | row 7 cannot end by 3:35 |
| 3:15 | the stripes on the glass | still unfinished; third in the cut order of `DESIGN.md`, after round 2 and the count |

Must (round 1, round 3 with its line, the lift's sound, the four smash signs, three languages, keys for two) stays whole. When row 1 is not playable at hour 1:55, or row 5 not at hour 3:05, the lead reports to the project lead at once.

Result: `npm run check` passed twice in a row on `d16b58ea`, from hour 3:17 to 3:27, 4 minutes 43 seconds and 4 minutes 23 seconds, with no agent running. After the rows of the table came a look pass by the `art-director` with its repairs, seven repairs from the first cold play, a second cold play and two repairs from it. The file stands at hour 3:30 on `checkpoint/genre-demo-file-lift-your-end-2026-12-29`. Readings: 5-hour window 17% and week 73% at hour 3:10; the whole build moved the week from 69% to 73%. Minutes lost: none to usage or push; one automatic summary of the lead at hour 2:54. No cut was made.

## Night list

No night in a run of 6 hours.

Morning record: none

## Cut proposals

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| none yet | | | | |

## Repair turn, version 0.2.0 (30 December 2026)

Goal (what the player can do after this turn): two people who never saw the game learn that they are pulled before a car can break the glass, need to turn and need to look on Truck Street, read on the title which side each holds and what wins, find the key 0 on a screen, cross Truck Street beside the computer partner, and read what is new in three languages.

Clock: hour 0:00 = 17:29 UTC, 30 December 2026. Packing from hour 2:00, end at hour 2:30 at the latest.

Reading at hour 0:00: 5-hour window 6%, weekly figure of all models (`seven_day`) 79%, weekly figure of the lead's model unknown.

Stops from the project lead for this turn: at most three agents together; no launch from 75% of the 5-hour window; at 86% of the week new work stops and what passes is packed.

Wave size: three, the stop of the project lead. The room to 86% is 7 points. The card holds 7 briefs (rows 1, 2, 3, 5, 6, 7 and the first brief of row 4, which the agent of row 2 takes on) and the repair briefs of row 8. It fits at 0.7 points a brief with two repair briefs; the whole first build moved the week from 69% to 73%.

Effort: rows 1 and 2 started without a named level. From hour 0:15 on every launch that designs, builds, draws or reviews has the effort level high (the owner's word of 30 December, passed on by the project lead). The file is also played on 2 January by two people who have never seen this game, so the first sentence of the screen weighs most.

Clock line at hour 0:00: the repair turn starts with rows 1 and 2 at 0:12; exit test met: no; gates 1 to 6 as the "Gates" table of `DESIGN.md` shows them.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for | Clock limit |
|---|---|---|---|---|---|---|---|
| 1 | `game-designer` | `DESIGN.md`, `model/` (new scripts and `TABLES.md`) | Two ways for the first pulls, both measured with the model for strangers; the numbers and the picture of Truck Street; figures before and after. `DESIGN.md` names every value, state field, texture and text the build needs | `npm test` passes, the tables hold their commands and seeds, and the builder can start every change from `DESIGN.md` alone | judge (session model) | none | 0:12 to 0:42 |
| 2 | `gameplay-engineer` | `src/partner.js`, `src/bots.js` (the `followsPartner` parts), `tests/partner.test.mjs` | Find why a pane does not cross Truck Street beside the computer partner for a person who plays plainly, and repair it | `npm run check:quick` passes and one person who plays plainly can now bring a pane across Truck Street | build (session model) | none, runs beside row 1 | 0:12 to 0:35 |
| 3 | `game-master` | `CHECK-0.2.0.md` | Check the choice between the two ways and the Truck Street figures | The file names the way to build and what has to change in it | judge | 1 | 0:42 to 0:52 |
| 4 | `gameplay-engineer` (the agent of row 2 goes on) | `src/tuning.js`, `src/rules.js`, `src/scenes/`, `src/lessons.js`, `src/feel.js`, `src/events.js`, `src/sitting.js`, `src/round-words.js`, `src/session-log.js`, `tests/`, `package.json`; in the names commit also `src/art.js`, `src/looks/`, `src/locales.js` | Names commit first, by 0:54: texture names with plain drawings, text keys with provisional words in three languages. Then the rules and screens: first pulls, Truck Street, title, key 0, version 0.2.0. Begins with what row 3 cannot change | `npm run check:quick`, `npm run check:layout`, `node tests/browser.mjs` pass; the player can now do each thing in the goal above | judge | 1 and 2; takes the result of 3 at 0:52 | 0:44 to 1:20 |
| 5 | `game-artist` | `src/art.js`, `src/looks/`, `src/sign-figures.js` | Draw what is new | `npm run check:quick` after each change; at the end `npm run check:look -- warning-sign`, `npm run check:layout`, `node tests/browser.mjs` pass; the player can now tell each new state at a glance | build (session model) | names commit of 4 | 0:54 to 1:20 |
| 6 | `writer-localizer` | `src/locales.js` | Final words for the new keys in en, ja, zh-Hans | `npm run check:quick` and `npm run check:layout` pass; the player can now read what is new in three languages (ja and zh-Hans stay drafts) | build (`sonnet`) | names commit of 4 | 0:54 to 1:08 |
| 7 | `playtester` | `COLD-PLAY-3.md` | Cold play of the build, with no design document; automated demo QA | The file says whether the first pulls, turning, looking, the title, key 0 and the partner were understood and worked | build (`sonnet`) | the lead's integration and `npm run check` at 1:20 | 1:25 to 1:40 |
| 8 | the owner of each file | the files row 7 names | Repairs from the cold play | `npm run check:quick` and the command of each touched file pass; the reported step now works | build | 7 | 1:40 to 1:55 |

Lead: `npm run check` once at 1:20 with no agent running, twice in a row from 1:55, then the one HTML file, pushed to `checkpoint/genre-demo-file-lift-your-end-2026-12-29`.

### Cuts, at the hour each is made

| Hour | What falls | When it is made |
|---|---|---|
| 0:35 | the partner repair; `src/partner.js` and `src/bots.js` stay as in the first version | row 2 has no passing repair |
| 0:50 | every part of row 1 without a measured figure | row 1 is unfinished |
| 1:10 | the new drawings; the plain drawings of the names commit stay | row 5 cannot end by 1:20 |
| 1:10 | the final words; the provisional words of the names commit stay | row 6 cannot end by 1:20 |
| 1:20 | the Truck Street change, then the new way for the first pulls; the part that fails is taken out by hand with Edit. Title, key 0 and three languages stay | row 4 does not pass its exit test |
| 1:40 | every repair except one that stops a round or hides a text | row 7 reports more than fits by 1:55 |
| 2:00 | all unfinished work; what passes `npm run check` is packed | always |

At 86% of the week or 75% of the 5-hour window the rule of the stops comes before this table.

Result: every row ended with its exit test passed, and no cut was needed. Row 5 was drawn by the engineer of row 4, and the `art-director` looked at the pictures from 0:49 to 0:57: five changes, none of which would have stopped a newcomer. The cold play of row 7 ended at 1:07 with two findings that would stop a newcomer. The lead made the repairs of both in row 8 and committed them at 1:12 as `89b02aac`; `npm run check` passed twice in a row on that commit from 1:12 to 1:22. Usage, 5-hour window and week: 6% and 79% at 0:00, 13% and 81% at 0:19, 19% and 83% at 0:53, 22% and 84% at 1:17.

After the file the project lead asked for one pane across Truck Street in the real file (hour 1:35). The lead did this without agents, from 1:35 on: the tries stand in `TRIES-TRUCK-STREET.md`, the repair is version 0.2.1. Usage at 1:57: 25% and 84%.

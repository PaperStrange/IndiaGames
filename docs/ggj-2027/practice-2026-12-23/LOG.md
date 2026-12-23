# Practice log, 23 December 2026

Evidence class: automated demo QA by agents. Times in UTC. Started from `main` at `295eed755c503faaaa9363582273160fe33a6661`. The places where a text could not be followed stand in `lovely-neighbours/FINDINGS.md`.

## Minutes and readings

The readings hold the work of every session of the account. The 5-hour window was reset at 22:30 on 22 December and is reset again at 03:30.

| Step | From | To | Minutes | Agent (tokens) | 5-hour after | Week after |
|---|---|---|---|---|---|---|
| Start | 00:56:37 | | | | 11% | 43% |
| Draw, three pitches | 00:57:01 | 01:15:23 | 18.4 | `game-designer` (177,850) | 41% | 47% |
| Check of the three pitches | 01:15:23 | 01:37:44 | 22.4 | `game-master` (222,211) | 71% | 51% |
| Pick, branch, scaffold, names, push | 01:38 | 01:38:50 | 1 | lead | | |
| Full check of the fresh scaffold: failed in its last suite (F-16) | 01:38:50 | 01:42:03 | 3.2 | lead | 74% | 52% |
| `DESIGN.md` from the pitch and the check | 01:42 | 01:43:20 | 1 | `game-designer`, build tier (51,377) | 75% | 52% |
| Waiting for the reset of the window | 01:43 | 03:33 | 110, lost to the usage limit | | 85% at 01:53, 0% at 03:32 | 54% |
| Plain round, built and checked by the engineer | 03:33 | 04:03:49 | 31, of these 8 lost to repeated browser runs for three findings on layout and contrast | `gameplay-engineer` (307,942) | 37% | 59% |
| Full check by the lead on the merged commit, suites side by side: passed | 04:03:50 | 04:08:12 | 4.4 | lead | | |
| Reader on both prepared looks, ten-second clip | 04:08 | 04:11 | 3 | lead | | |
| Look direction | 04:12 | 04:13:19 | 1.3 | `art-director`, build tier (141,713) | 41% | 60% |
| Wave card | 04:13:27 | 04:14:55 | 1.5 | `producer`, build tier (95,124) | | |
| Wave, row 1: figures and look | 04:15 | 04:31 | 16, of these 9 lost to look runs of 3 minutes each and one failure | `game-artist`, build tier (199,380) | 46% | 61% |
| Wave, row 2: sounds and two pieces of music | 04:32 | 04:39 | 7.5 | `audio-designer`, build tier (147,522) | 49% | 61% |
| Full check of the joined game: failed in the layout (F-25) | 04:39 | 04:43 | 4.2 | lead | 50% | 61% |
| Repair of the layout by the lead, with two more full checks that failed at the next place | 04:43 | 04:56 | 13, lost to F-25 | lead | 53% | 61% |
| Full check of the repaired game, `2573f40`: passed | 04:56 | 05:01 | 4.8 | lead | 54% | 62% |
| Cold play, three rounds, five findings | 05:01 | 05:09 | 7.4 | `playtester`, build tier (83,805) | | |
| The findings tried, one repair (the lesson follows day and night), full check: passed | 05:09 | 05:15 | 6 | lead | 58% | 62% |
| Night list | 15:36 | 15:37 | 0.7 | `producer`, build tier (74,809) | 18% | 75% |
| Night item 1, three plans in the bot table; full check: passed | 15:37 | 15:44 | 6.3, of these 4.7 the check | `gameplay-engineer`, build tier (112,315) | 28% | 76% |
| Night item 2, two tests of dawn; full check: passed | 15:44 | 15:49 | 5.2, of these 4.5 the check | `gameplay-engineer`, build tier (96,844) | | |
| Night item 3, the two seats; full check: passed | 15:49 | 15:56 | 7.2, of these 5.4 the check | `gameplay-engineer`, build tier (82,586) | 34% | 77% |
| Package: words and statement of AI use | 15:57 | 15:59 | 1.4 | `writer-localizer`, build tier (88,996) | 42% | 78% |
| Package: independent review of `cb8d0bb`: not ready, two findings that block | 15:59 | 16:02 | 3.5 | `independent-reviewer` (147,518) | 44% | 78% |
| Package: repair of the finger held into a pause, texts and tests; full check: passed | 16:03 | 16:08 | 5, of these 3.8 the check | lead | 46% | 79% |
| Package: review of the repair, `fc6ec47`: ready | 16:08 | 16:09 | 1.1 | `independent-reviewer`, resumed | 47% | 79% |
| Package: export with its full check, two zips, 29 pictures and a cover, clip, sheet | 16:09 | 16:20 | 10.7, of these 7.7 the export | `release-integrator`, build tier (126,984) | 55% | 80% |
| The unzipped file played from its file address: a full round and a restart by real keys, no request to the network | 16:20 | 16:22 | 1.4 | lead | | |
| Fresh clone of the pushed branch at `374c444`, full check: passed | 16:22 | 16:26 | 4.3 | lead | | |

Eleven of the twelve named roles started by name: `game-designer`, `game-master`, `gameplay-engineer`, `art-director`, `producer`, `game-artist`, `audio-designer`, `playtester`, `writer-localizer`, `independent-reviewer`, `release-integrator`. No step of the day calls for `market-scout`; it was not started.

## The day beside the first practice run

Planned minutes and the first run: `docs/ggj-2027/REHEARSAL-2.md` on `main`. Its night and its package were not run.

| Step | Planned | First run, 22 December | This day | Lost on this day, by cause |
|---|---|---|---|---|
| Draw to three checked pitches | 45 | 7, one pitch checked | 41 | none |
| Pick to a full round that passes the full check | 135 | 43 | 151; 41 without the wait | 110 usage window; 8 repeated browser runs; 3 a scaffold that failed its check (F-16) |
| Clip | 15 | 1 | 3, with the look reader on two looks | none |
| Look direction and one wave, integrated | 135 | 47, four rows | 47, two rows | 9 look runs inside a row (F-24); 17 overlapping texts in the joined game (F-25) |
| Cold play and repairs | 75 | 63 | 13 | none |
| Night of three items | no plan | not run | 21 | 9, full checks after items that leave the game file as it is (F-29) |
| Words, review, package, file played, fresh clone | 15 for the file and its log | 1 for the file and its log | 29 | 5, the finger held into a pause (F-31) |

Usage: the week went from 43% to 80% between 00:56 and 16:20, with the work of every other session in it.

## The package

It stands outside git, in `.scratch/submission-kit/submission/lovely-neighbours-0.1.0/`, and is lost with the machine. `scripts/package-submission.sh ./lovely-neighbours lovely-neighbours <new output root>` makes it again. `index.html` came out the same from the review's build, the export and the fresh clone: SHA-256 `845d1f524e3b8028f8ea794aa88a7e4700c44d776ac47c0c814afa3a96bb9098`.

## The cold play's findings, each tried by the lead

| Finding | Result |
|---|---|
| At night the lesson points to the cart, which is hidden; by day it names a deed of the night | Defect, repaired |
| No hint to turn a phone held upright | The hint shows as page text (`tests/browser.mjs`, three languages) |
| A sock low in the yard scored 1 point | The rule: the strips run the full height of the yard |
| The language is lost after a reload; no way back to the title | True, a property of the starter (`FINDINGS.md`, F-28) |

The agent named two departures from its brief: Playwright kept its browser files under `/tmp`, and it stopped its own program by a name pattern.

## Listening list for the owner

No person has heard the game. After each point stands what to change in `lovely-neighbours/src/sounds.js`.

1. Start a round: a neat plucked tune with clothes-peg clicks. Too loud: the volumes of `day`.
2. Dusk: a falling "uh-oh", then a tiptoeing bass. Boomy: the bass volume of `night`.
3. Dawn: a rising greeting, and the day's tune returns. Abrupt: `MUSIC_FADE_SECONDS`.
4. Hang, then snatch: a tidy rise, then two tiptoes and a grab. Harsh: the volumes of `PLAYER_VOICES`.
5. Catch a thief: a drum and a rising "gotcha". Too loud: `thump.volume.value`.
6. Dawn with many socks: an even ticking. Busy: a higher `COUNT_MINIMUM_GAP_SECONDS`.
7. Ten minutes of play. Tiring: `MUSIC.bpm` or the volumes of `tune`.

## Gate 4, a placeholder

The round plays from title to restart in the full check of `cb07ea2`. No person has played it. The owner's yes is replaced by the practice lead's placeholder "go on"; it passes no gate.

## The look, a placeholder pick by the reader's values

| Lowest value | Limit | slant | house-lights |
|---|---|---|---|
| Text contrast | 4.5 | 13.49 | 6.27 |
| Player against the ground | 3 | 12.18 | 6.65 |
| Other figures against the ground | 3 | 4.89 (sock) | 13.96 |
| Overlap of the two outlines, usual and night (at most) | 0.6 | 0.44, 0.46 | 0.47, 0.33 |
| Smallest margin, value divided by its limit | | 1.63 | 1.39 |

Picked: `slant`. Standby: `plain`.

## The draw

`node -e "const t=['Roots','Duality','Lost and Found','Repair','Waves','Transmission','Ritual'];const i=require('crypto').randomInt(t.length);console.log('index',i,'theme',t[i])"`

Output: `index 1 theme Duality`

## Directions of the lead during the day

- 01:35: three stage questions for each pitch, answered in `check.md`; `npm install` again after the new name in `package.json`.
- 01:37: usage rule up to 26 December 09:00. One agent at a time, a reading before each launch, no launch at 75% of the 5-hour window or 80% of the week. The night and the package start on 24 December, each only while the week reads below 70%.
- 01:41: the day is cut to the checked pitches, the plain round, one wave of at most two rows, one cold play by `playtester`, one night of three items, the freeze to the package, the unzipped file played from its file address by real keys, and a fresh clone that passes the full check in the morning. It closes on 25 December, when a new session continues from the restart note alone.
- 01:52: the findings in one file with the wording that would have worked. The timetable of the owner's site and the kind of its screens stay out of every file, beside its name.
- 10:00: the week reads 69%. The night and the package move to 26 December after 09:10, behind the weekly reset. The recovery by a new session follows on 27 December.
- 15:35: the owner lifted the weekly limit. The night, the package, the unzipped file and the fresh clone run today. The 75% rule of the 5-hour window stays. Reading at 15:36: 13%, week 74%.
- After 26 December: the second pitch drill, 28 to 30 December, on Roots, Waves, and Lost and Found. Nobody writes a pitch for these three before its brief arrives on 27 December.

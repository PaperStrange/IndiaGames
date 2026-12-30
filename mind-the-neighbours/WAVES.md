# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC): hour 0:00 is 17:33 UTC on 30 December 2026. Every other time in this file is an hour of the run.
- Time budget in hours: 4:27, which ends at 22:00 UTC.
- Agents at the same time: at most 3.
- Last launch in a 5-hour window: below a reading of 75%.
- Weekly stop value for the weekly figure of the lead's model: 88%. New work stops there.
- Weekly stop value for the other weekly figure: unknown.
- Fields of the usage event that hold the two weekly figures: unknown.
- Briefs the week holds at hour 0:32: 3 up to the stop value of 88%, at 1.7 percentage points for each brief (plan figure of `docs/ggj-2027/SWARM.md`). The lead's own work draws on the same 6 points.

## Clock and usage

| Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Other weekly figure |
|---|---|---|---|---|---|---|
| 0:15 | Row 1, the wall alone (commit `1f22a0d`) | yes | `DESIGN.md` has no "Gates" table | 13% | 81% | 50% |
| 0:19 | Row 2, the week model and the unit tests (commit `17d4d32`) | yes | as above | no reading | no reading | no reading |
| 0:32 | Row 3, the browser suites (commit `924f058`) | yes: the first whole `npm run check` passed | as above; the question to people, "Is it a pleasure to hold the wall up while you chip?", is open | 17% | 82% | 51% |
| 0:52 | The look pass drawn (commit `106ba4b`) | yes | as above | 20% | 83% | 51% |
| 1:03 | The repairs of the cold play and of the closing look, two whole checks, the session file (commit `7aec4f6`) | yes | as above | 21% | 83% | 51% |

The lead did rows 1 to 3 without a wave.

What follows, by the hour:

| Hour | Work | Who | Exit test |
|---|---|---|---|
| about 0:40 to 1:05 | Wave 1 | `art-director`, `playtester` | Both reports are there |
| 1:10 to 2:00 | Repairs of what would stop a newcomer | lead | `npm run check:quick` passes after each repair, and the steps of the repaired finding no longer lead to it |
| from 2:00 | `npm run check` twice, with no agent running | lead | Both runs pass on the same commit |
| 3:00 at the latest | The session file | lead | The file is made from the commit that passed both runs, and it opens and plays a day |
| 3:00 to 4:27 | Reserve | lead | |

Resets (the hour of each, from the reading or from the owner): none known.

Changes the owner asked for (the hour of the request, the hour the change was checked in a browser): none.

Work on tools (what, from when to when): none recorded.

## Wave 1

Goal (what the player can do after this wave): a person who has never seen the game can play the week without being stopped by a fault that these two reports found and the lead then repaired.

Start: about hour 0:40, once the first whole `npm run check` has ended, because that check runs only while no agent runs. Clock limit: 25 minutes for each row.

Size: 2 rows. The reading of hour 0:32 allows 3: the week has room for 3 briefs, and 3 is the limit for agents at the same time.

Effort level: rows A and B run at the level that the session gives them, because they started at hour 0:35, before the lead read the message on effort. Every agent launched after hour 0:36 that designs, builds, draws or reviews runs at the level high.

Both rows read the same build of commit `924f058`, or of the lead's later commit when that check asks for a repair. No row writes a source file, a test or the build folders, and no row runs `npm run build`, `npm run check` or `npm run check:quick`, because these write `dist/` while the other row reads it. The lead changes no source file and makes no build until both reports are there.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| A | `art-director` | `mind-the-neighbours/LOOK-PASS.md` | One look pass on screenshots of this demo, which the owner allowed on 29 December 2026. Take the screenshots from `dist/index.html` with a script under `.scratch/`. Write at most eight findings, ordered by their effect on a person who plays for the first time. Measure each place, size or colour before it is written down. | `mind-the-neighbours/LOOK-PASS.md` is there with one to eight findings, and each finding names a source file and a measured number | judge | the end of the first whole `npm run check` |
| B | `playtester` | `mind-the-neighbours/REPORT-COLD-PLAY.md` | One cold play of `dist/index.html` in a real browser. Read no design, model or source file before the play ends. Number the findings from F-1. The report carries the label "automated demo QA". | `mind-the-neighbours/REPORT-COLD-PLAY.md` is there, it records that real keys led to the end of the week or to the evening that ended it early, and each finding holds the steps that lead to it | build | the end of the first whole `npm run check` |

Together the two rows are planned at 14 percentage points of the 5-hour window and 3.4 of the week. From the reading of hour 0:32 that leads to about 31% and 85.4%, with the lead's calls around the briefs inside.

Items that wait for the lead after the wave: the repairs, the two whole checks and the session file. No second wave is planned.

Result: `npm run check` passed twice in a row on commit `7aec4f6` with no agent running, in 166 and 169 seconds. The readings were 17% / 82% at hour 0:32 and 20% / 83% at hour 0:52, with the other weekly figure at 51% both times. Row A took 7 minutes and row B 17. After the wave the project's lead allowed one closing look of the same art director at seven frames, which took 75 seconds. Minutes lost to usage, push or the owner: none.

## Night list

None. The run ends at hour 4:27.

## Cut proposals

`DESIGN.md` has no list of Should or Could, so the items below come from the work that is left. They apply when the weekly figure of the lead's model reaches 86%, and they are cut in this order. The owner decides each cut.

| Order | Item | Reason | The owner's decision |
|---|---|---|---|
| 1 | Findings of the look pass that would not stop a newcomer | They stay written in `LOOK-PASS.md` for a later day | open |
| 2 | Findings of the cold play that would not stop a newcomer | They stay written in `REPORT-COLD-PLAY.md` for a later day | open |
| 3 | Any further agent, a second cold play included | One brief is planned at 1.7 points, and 2 points are left at 86% | open |
| 4 | Repairs that would stop a newcomer and are not yet begun | Each one is named with its steps in the note that goes with the session file | open |

What stays in every case: one passing `npm run check` on the final commit, a second one when the week is below 88%, and the session file by hour 3:00.

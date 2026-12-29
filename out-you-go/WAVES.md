# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown.

- Start of the clock (date and time, UTC; at the jam: the site's first hour, written as "jam"): hour 0:00 stands in `.scratch/site-hours.md`, 00:00 UTC on 29 December 2026
- Time budget in hours (48 for a jam): 48. The owner's side rests from hour 8:00 to 16:00 (08:00 to 16:00 UTC on 29 December) and from hour 32:00 to 40:00 (08:00 to 16:00 UTC on 30 December)
- Weekly stop value, from the owner, for the weekly figure of the lead's model: none. The owner's side answered at hour 0:05 (00:05 UTC on 29 December): "No weekly stop from me."
- Weekly stop value, from the owner, for the weekly figure of all models: none, by the same answer
- Value of the project lead for this run: when a weekly figure reads 70%, the run stops at the next safe boundary
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: not named by the owner. The fields read are `five_hour`, `seven_day` and the `utilization` under `usageScopes`, and the higher weekly figure is held against 70%
- Briefs the week holds at the start: 93 under 70% of `seven_day`, the higher weekly figure ("Forecast")

## Forecast

Written at hour 0:52 (00:52 UTC on 29 December) from the readings of this run.

| Figure | Hour 0:00 | Hour 0:47 | Taken by 12 briefs of the pitch step | For one brief | Room up to 70% | Briefs the room holds |
|---|---|---|---|---|---|---|
| `seven_day` | 26% | 31% | 5 points | 5 / 12 = 0.42 | 70 - 31 = 39 points | 39 / (5 / 12) = 93 |
| `usageScopes` | 19% | 23% | 4 points | 4 / 12 = 0.33 | 70 - 23 = 47 points | 47 / (4 / 12) = 141 |

- The 12 briefs: one designer, three checks, one repair with one resumption, one verdict, three readers, three pictures.
- The cost holds the lead's calls and the work of every other session of the account in those 47 minutes. The readings are whole percentages, so 5 points can be 4 to 6, and the count on `seven_day` then lies between 78 and 117.
- The planning figure of `docs/ggj-2027/SWARM.md`, 1.7 points of a weekly figure for one brief, gives 39 / 1.7 = 22 briefs. The readings of this run replace it until a wave has its "Result" line.
- The plan of the rows below counts 73 further briefs up to the demos.
- The week ends at 09:00 UTC on 2 January 2027, after the demos.
- The 5-hour figure went from 8% to 28% over the same 12 briefs, 1.7 points each. It sets the size of each wave.

## Clock and usage

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | `five_hour` | `seven_day` | `usageScopes` |
|---|---|---|---|---|---|---|---|
| 00:00 UTC, 29 December | 0:00 | 0 to 1, `/jam-kickoff` | no: the theme has arrived | 1 to 6 not tested | 8% | 26% | 19% |
| 00:13 UTC, 29 December | 0:13 | 0 to 1, pitch step: seeds and pitches ended, three checks start | no: no pick | 1 to 6 not tested | 13% | 27% | 20% |
| 00:32 UTC, 29 December | 0:32 | 0 to 1, pitch step: checks ended, the repair starts | no: no pick | 1 to 6 not tested | 22% | 29% | 22% |
| 00:47 UTC, 29 December | 0:47 | 0 to 1: the pick, "Pick 1, next 2" | yes: three checked pitches and the pick | 1 to 6 not tested | 28% | 31% | 23% |
| 00:52 UTC, 29 December | 0:52 | 1 to 2: the scaffold ended at hour 0:52; `gameplay-engineer` builds the grey-box, `game-designer` runs the three longer checks and writes `DESIGN.md`, `art-director` prepares three look stances | no: the owner's side has not performed the verb | 1 to 6 not tested | not read | not read | not read |

Resets (the time of each, from the reading or from the owner):

- 5-hour window: 04:40 UTC on 29 December, hour 4:40

Changes the owner asked for (the time of the request, the time the change was checked in a browser):

Work on tools (what, from when to when):

## Plan of the rows up to the freeze

A row begins when the row before it has ended. The hour in the second column is the latest hour at which the row ends. The counts of briefs are a plan: resumed agents are left out, and each wave card sets its own size from the reading of its hour.

| Row of the playbook | Latest hour | What the owner's side has to do in it | What exists at its end | Briefs planned |
|---|---|---|---|---|
| 0 to 1: theme and pick | 1:00 (01:00 UTC, 29 December) | Picks one pitch. Done at hour 0:47 | Three checked pitches and the pick | 12, used |
| 1 to 2: branch, scaffold, grey-box | 2:00 (02:00 UTC, 29 December) | Performs the verb, from the report of an agent that played | The branch, the brief in `DESIGN.md`, `WAVES.md`, the grey-box | 4: engineer, designer, art director, producer |
| 2 to 6: first playable, gate 4 | 6:00 (06:00 UTC, 29 December) | Answers gate 4 from the round report of a `playtester` | A commit on which `npm run check` passes, its copy without a network, the page of three look stances, one full round | 1: `playtester` |
| 6 to 8: yes or no, look, strength | 8:00 (08:00 UTC, 29 December), asked as soon as gate 4 is answered and before the first rest | Says yes or no, picks a look stance, names the one strength | The yes, the look direction and the strength in `DESIGN.md`. Then cold play and review side by side, and the card of wave 1 | 3: `playtester`, `independent-reviewer`, `producer` |
| 8 to 20: waves | 20:00 (20:00 UTC, 29 December) | Rests from 8:00 to 16:00. Before the rest: plays after each wave that ends. From 16:00: reads the morning record, plays after each wave | All of Must on a commit on which `npm run check` passes, one "Result" line for each wave, the morning record, a copy without a network after each wave | 31: 18 in three waves, 1 playtest after the second wave, 12 in the night lists of the first rest |
| 20 to 24: second full playtest | 24:00 (00:00 UTC, 30 December) | Decides each cut proposal. Gates 1, 2, 3, 5 and 6 read "not tested": no person plays | One `playtester` in both seats on the session build, its key log, the bot measures, the decision on each cut | 3: `playtester`, `game-master`, `producer` |
| 24 to the freeze: repairs | 28:00 (04:00 UTC, 30 December), which is D−20 | Plays after each wave. At the freeze: decides the open cut proposals | The commit of the freeze, on which `npm run check` has passed | 10: two waves of four rows, each with its card |

After the freeze:

| Row of the playbook | Latest hour | What the owner's side has to do in it | Briefs planned |
|---|---|---|---|
| D−20 to D−16: version that could be submitted | 32:00 (08:00 UTC, 30 December) | Reads the texts of the game once and names each change, before the second rest | 3: writer, reviewer, release integrator |
| D−16 to D−8: second rest | 40:00 (16:00 UTC, 30 December) | Rests | 12 in the night lists |
| D−8 to D−1: last repairs, last version | 46:00 (22:00 UTC, 30 December) for the last change, 47:00 (23:00 UTC) for the last package | Reads the morning record, plays the build, writes the card of the demo, asks for the upload check | 6: three repairs, reviewer, release integrator, producer |

## The two rests

| Rest | Can run | Waits for the return |
|---|---|---|
| Hours 8:00 to 16:00 | `/jam-night` in lists of at most five items that a command judges: unit tests and repairs of defects that a test reproduces, bot tables and tuning inside the ranges of `DESIGN.md`, completeness and overflow of the texts in three languages, checks of touch, keyboard, reduced motion and frames, a cold play, an export under `.scratch/`. A list that ends more than 90 minutes before 16:00 is followed by a further one. Waves of the row 8 to 20 run before 8:00 when gate 4 is answered early enough | Every wave, a new mechanic, a change to the verb, a look decision, the sound mix, each cut |
| Hours 32:00 to 40:00 | `/jam-night` with repairs of defects that a test reproduces, checks and a cold play. The version of the evening stays as it is | The list of the last repairs, the card of the demo |

## Wave 1

No card yet: wave 1 is written after gate 4.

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

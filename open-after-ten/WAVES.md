# Waves

Kept by `producer`. The lead writes the "Result" line when a wave ends, the time of the reset and the next item when a night pauses, and the morning record when the usage reading allows no launch. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`. An unknown field stays visibly unknown. Each run counts its hours from its own start.

## Fourth run: version 0.4.0 (30 December 2026)

- Start of the clock: 2026-12-30 17:14 UTC, branch `open-after-ten`. Every time in this part is an hour of this run.
- Time budget: end at the latest at hour 4:00, only packing from hour 3:30.
- Weekly stop value: at 86% no new work, pack and report.
- Agents together: at most 3. No launch from 75% of the 5-hour figure.
- Goal of the run, the owner's three points of 30 December 2026: "People look flat", "Colours and light", "No motion or life". The direction is `LOOK.md`, which `art-director` writes by about hour 0:40; `independent-reviewer` challenges it once.
- Briefs the week holds: 4 at hour 0:00 (8 points under 86% on the weekly figure of 78%, at the budget figure of 1.7 points for each brief), 12 up to 100%. The other weekly figure is 48%. The cards hold 4 row briefs beside the direction, its challenge, the producer, the art director's view and one repair round. The budget figure is high against the runs above (2 points from hour 0:00 to 0:42 of the third run), so the lead takes the reading before each launch and follows the cut list.

### Clock and usage

| Hour | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Other weekly figure |
|---|---|---|---|---|---|---|
| 0:00 | Start; direction and wave 1 | no | 1, 2, 4, 5, 6 not tested (3 does not apply) | 2% | 78% | 48% |

Resets (the hour of each, from the reading or from the owner):

Changes the owner asked for (the hour of the request, the hour the change was checked in a browser):

Work on tools (what, from when to when):

### Wave 1, names ahead

Goal (what the player can do after this wave): the player can change the look with one key on the title and in play while the night goes on.

Wave size: 1 row, beside the direction (the reading of 2% allows 5, the cap of this run is 3), from hour 0:05. Clock limit 45 minutes (hour 0:50).

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | `gameplay-engineer` | `src/look.js`, `src/looks/`, `src/art.js` (switching only), `src/main.js`, `src/controls.js`, `src/scenes/`, `src/locales.js`, `package.json`, `tests/frame-time-browser.mjs`, the suites that its change touches | The look key on title and play, a shared drawing module for the grounds with the still parts baked into one texture, a check of the frame time (script `browser:frame-time`), version 0.4.0. | `npm run check:quick`, `npm run check:layout`, `npm run check:look -- house-lights`, `node tests/frame-time-browser.mjs`, `node tests/light-browser.mjs` and `node tests/browser.mjs` pass, the night of seed 1 ends as at `20fac37`, and the player can switch the look in a running night. | judge | none |

Exit test of the wave: the row's commit is on the remote and its exit test passes.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): the look key and the baked grounds are on the remote at `0afdb74f`, and the exit test of the row passed. A frame with three people went from 14.5 to 15.1 ms down to 9.0 to 9.6 ms. Weekly figure 79% at 17:25 UTC, 82% at 18:04 UTC, with the direction and its challenge in the same time. No `npm run check` of the lead between the two waves.

### Wave 2

Goal (what the player can do after this wave and its repair): the player sees people with volume, can choose between two looks of colour and light, and sees the street move and answer each act.

Wave size: 3 rows, side by side, from hour 0:55. Clock limit of each row 75 minutes (hour 2:10). Every row waits for row 1 and the commit of `LOOK.md`, and obeys `LOOK.md`.

Shared rules:
- Each row works in its own checkout of `origin/open-after-ten` and commits and pushes after each part.
- No row changes the rules of the night, and none adds a text key, sound or texture name that another row has to fill. Such a need, and a need for a file outside the row, goes to the lead.
- Every row runs `npm run check:quick` after every change.
- Rows A and B run `npm run check:layout` and `npm run check:look -- --short <look id>` after every change to a look or texture, and at their end `npm run check:look -- <look id>` for each look of `LOOK.md`, then `node tests/browser.mjs`. Row C runs `npm run check:layout` after every move or size change of a text.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| A | `game-artist` | `src/people.js`, `src/art.js`, `tests/people-browser.mjs` (new), `tests/people.test.mjs`, `tests/light-browser.mjs`, `tests/light-measures.mjs`, `tests/light-measures.test.mjs`, `tests/light-checked.mjs` | The people as `LOOK.md` draws them, with volume. | The shared rules, `node tests/people-browser.mjs` and `node tests/light-browser.mjs` pass, and the player sees each person as a rounded figure in the street light. | judge | row 1 |
| B | `game-artist` | `src/looks/`, `src/look.js`, `tests/looks-browser.mjs` (new), `tests/looks.test.mjs`, `tests/look-browser.mjs`, `tests/look-measures.mjs`, `tests/look-measures.test.mjs` | The two looks of `LOOK.md`, colours and light. | The shared rules and `node tests/looks-browser.mjs` pass, and the player sees two clearly different streets with the look key. | judge | row 1 |
| C | `game-artist` | `src/feel.js`, `src/motion.js`, `src/events.js`, `src/scenes/`, `src/morning.js`, `tests/motion-browser.mjs` (new), `tests/events.test.mjs` | Motion of people and street, and feedback for each act. | The shared rules, `node tests/motion-browser.mjs`, `node tests/frame-time-browser.mjs` and `node tests/browser.mjs` pass, and the player sees movement while idle and an answer to each act. | judge | row 1 |

After the rows: the lead adds a `browser:*` script in `package.json` for each new suite that exists. `art-director` then opens screenshots and runs of frames taken 100 ms apart (hour 2:10 to 2:30), one repair round follows (to hour 2:55), then the lead runs `npm run check` twice with no agent running and makes the file, the picture and the clip. Only packing from hour 3:30, end by hour 4:00.

Exit test of the wave: the three reports are in, the repair round is pushed and `npm run check` passes twice on the final commit.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): `npm run check` passed twice in a row on `359eb9a3`, 13 minutes each, from 19:45 to 20:11 UTC, and the file is built from it. The three rows, two looks of the art director and one repair round are done; P9, F12 and the wider step of F8 are left out. Weekly figure 82% at 18:04 UTC, 84% at 18:45 and at 19:23 UTC, and no reading after that. Lost: 9 minutes to a full check that ran out of memory, none to usage, a push or the owner.

### Cut list

Work leaves in this order when a row passes its clock limit, when the 5-hour figure reaches 75%, or when the weekly figure nears 86%. At 86% no new work starts, and what passes its checks is packed.

1. The effects, in the order that `LOOK.md` names.
2. The repair round, except findings that stop a player or hide a person or a text.
3. The clip, then the picture.
4. The art director's runs of frames; one set of screenshots stays.
5. The unfinished parts of row C, then of row B (one look stays beside House lights), then of row A.

The second `npm run check` and the file stay.

## Third run, 30 December 2026 (version 0.3.0)

- Start of the clock: 2026-12-30 04:14 UTC, branch `open-after-ten`. Every time in this part is an hour of this run.
- Time budget: end at the latest at hour 5:00, only packing from hour 4:30.
- Weekly stop value: 84%, named by the project's lead.
- Fields of the usage event: `seven_day` for the lead's model, the other weekly figure under `usageScopes`.
- Agents together: at most 3. No launch from 75% of the 5-hour figure.
- Briefs the week holds: 5 at hour 0:00 (9 points under 84% on the lead's model, at the budget figure of 1.7 points for each brief). The card asks for 8 briefs: row 0 takes 2, the producer 1, rows A to E 5. The budget figure is the highest one measured (`docs/ggj-2027/SWARM.md` also records 0.24), so the lead takes the reading before each launch and each short look, and stops at 84%.

### Clock and usage

| Hour | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Other weekly figure |
|---|---|---|---|---|---|---|
| 0:00 | Start; row 0, the second look at the direction, runs to about hour 0:30 | no | 1, 2, 4, 5, 6 not tested (3 does not apply) | 7% | 75% | 46% |
| 0:42 | Rows A, B and C have reported; row D draws, row E looks | in part: quick, layout, look, browser and the light rules of C1 to C4 pass | as at 0:00 | 12% | 77% | 46% |
| 2:17 | Row D has reported with C1 to C9; the lead repairs one unstable check | in part: every suite passes by itself, the full `npm run check` is open | as at 0:00 | no new event | no new event | no new event |

Resets (the hour of each, from the reading or from the owner):

Changes the owner asked for (the hour of the request, the hour the change was checked in a browser):

Work on tools (what, from when to when):

### Wave 3

Goal (what the player can do after this wave and wave 4): the player can see from the light whose share is short, where the knife is serving and who is asking, on the street of Sconce Street.

Direction: changes C1 to C9 of `.scratch/look-study/docs/look-study-2026-12-30/README.md` (path from the root of the repository). Where `open-after-ten/LOOK.md` differs from it, every row obeys `LOOK.md`. Every row waits for row 0 and the commit of `LOOK.md`.

Wave size: 3 rows, side by side (the cap of this run; the reading is 7%), from hour 0:30.

Shared rules:
- No row changes `rules.js`, `nights.js`, `week.js`, `tuning.js`, `stories.js` or a text of the stories.
- Each row works in its own checkout (`git worktree add --detach .scratch/<name> origin/open-after-ten`, then `npm install` in `open-after-ten/`), commits step by step and pushes with `git push origin HEAD:open-after-ten`; after a rejected push it merges `origin/open-after-ten`, runs `npm run check:quick` and pushes again.
- Each row reads `docs/knowledge/art-direction.md` (rows A, B) or `docs/knowledge/team-craft.md` (row C). A needed change to a file of another row goes to the lead.
- The light on the body, arm and farewell figure (part of C1) and the navy edge of 4 pixels are wired by row D.
- Row B takes its inks as arguments of its exported functions and keeps its steps of light on a person in `src/people.js`.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| A | `game-artist` | `src/look.js`, `src/looks/house-lights.js`, `src/scenes/play-scene.js`, `src/scenes/title-scene.js`, `src/art.js` (all but the bodies), `tests/look-measures.mjs`, `tests/look-measures.test.mjs`, `tests/look-browser.mjs`, `tests/looks.test.mjs`, `tests/layout-browser.mjs`, `tests/browser.mjs` | C1, C2, C3, one commit and push each. Clock limit 70 minutes (hour 1:40). | After every change `npm run check:quick`, `npm run check:layout`, `npm run check:look -- --short house-lights`; at the end `npm run check:look -- house-lights`, `node tests/browser.mjs` and, once row C has pushed, `node tests/light-browser.mjs C1 C2 C3` pass, and the player can tell the short light and the place under the knife without reading a number. | judge | row 0 |
| B | `game-artist` | `src/people.js` (new), `tests/people.test.mjs` (new) | The eight people of C4 and the two near faces of C7 as drawings, with what `art.js` will call; nothing wired in. Clock limit 70 minutes (hour 1:40). | `npm run check:quick` passes; the test holds all 28 pairs of heads at an overlap of 0.65 or less, the colours of a face, the contrast and the sizes of C4 and C7, so that the player can tell the eight apart once wired. | judge | row 0 |
| C | `gameplay-engineer` | `tests/light-browser.mjs`, `tests/light-measures.mjs`, `tests/light-measures.test.mjs`, `tests/light-checked.mjs` (all new), `tests/game.mjs`, `package.json`, `package-lock.json` | One named check for the rule of each change C1 to C9 with the figure of `LOOK.md`; `tests/light-checked.mjs` lists the changes checked by now (empty at first); names given as arguments run those checks; a check that the night of seed 1 ends as at `02fb8ff`; script `browser:light`, version 0.3.0. Clock limit 50 minutes (hour 1:20). | `npm run check:quick`, `node tests/light-browser.mjs` and `node tests/browser.mjs` pass, the check of seed 1 passes, and `node tests/light-browser.mjs C1` fails on the build of `02fb8ff`, so that the player keeps the same night and each change is judged when drawn. | judge | row 0 |

Exit test of the wave: the three reports are in, and `npm run check:quick` and `node tests/light-browser.mjs C1 C2 C3` pass on the head commit.

### Wave 4

Goal: the player can tell eight people apart, read the mood of each face, and meets Wenna and Osric near when they ask.

Wave size: 2 rows, side by side (row E beside row D), from hour 1:40.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| D | `game-artist` | `src/art.js`, `src/people.js`, `src/look.js`, `src/looks/house-lights.js`, `src/scenes/play-scene.js`, `src/scenes/title-scene.js`, `src/scenes/pause-scene.js`, `src/morning.js`, `tests/people.test.mjs`, `tests/light-checked.mjs`, `tests/light-browser.mjs`, `tests/light-measures.mjs`, `tests/light-measures.test.mjs`, `tests/look-measures.mjs`, `tests/look-measures.test.mjs`, `tests/look-browser.mjs`, `tests/looks.test.mjs`, `tests/layout-browser.mjs`, `tests/browser.mjs` | Switch on C1 to C3; then C4 wired in (with the body light of C1), C5, C6, C8, C9, C7 in this order. Each change has its own commit and push with its check switched on. Work without a passing check after 15 minutes goes to `checkpoint/open-after-ten-look-2026-12-30`. Ends at hour 3:55. | At each push `npm run check:quick`, `npm run check:layout`, `npm run check:look -- --short house-lights` and `node tests/light-browser.mjs` pass; at the end `npm run check:look -- house-lights` and `node tests/browser.mjs` pass; the player sees each pushed change in a night from the title. | judge | rows A, B, C |
| E | `art-director` | `.scratch/art-view-0.3.0/` | After each push of row D, screenshots and a short look; report to the lead, who passes to row D what it should repair. | Each look names at most three findings with the screen, the place in pixels and one change, on what the player cannot tell apart or overlooks. | judge | first push of row D |

Latest hour of each push of row D: C4 2:30, C5 2:55, C6 3:15, C8 3:27, C9 3:40, C7 3:55. When an hour is missed, changes are cut in this order until the rest holds its hours: C7, C9, C8, C6, C5. C4 stays. A cut change stays unswitched in `tests/light-checked.mjs`.

After the waves (the lead, no agent running): `npm run check` twice on the final commit and six screenshots for `art-director`, done by hour 4:30; from hour 4:30 only packing; end by hour 5:00.

Items that wait: findings of the looks that are unrepaired at hour 3:55, the owner's eye on the look, a phone in a person's hands, and a play by people.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): all nine changes are drawn, C7 at hour 1:40 against a latest hour of 3:55. Seven looks of the art director and one independent review brought repairs to eight of the nine changes. The full check runs twice on the commit of this line, and the branch with the file names it. The week stood at 75% at hour 0:00 and at 77% at hour 0:42; the usage events gave no figure after that, so the art director's looks 4 to 7 and the review started without a new reading, and the points for each brief are unknown. No minute was lost to usage, a push or the owner; about 10 minutes went to one check that read people while they were still coming in.

### Cut proposals

None. No change was cut.

## Second run, 30 December 2026 (version 0.2.0)

- Start of the clock: 2026-12-30 03:08 UTC, branch `open-after-ten`. Every time in this part is an hour of this run.
- Time budget: end at the latest at hour 3:00, only packing from hour 2:30.
- Weekly stop value: 85% for both weekly figures.
- Fields of the usage event: `seven_day` for the lead's model, the other weekly figure under `usageScopes`.
- Agents together: at most 4. No launch from 75% of the 5-hour figure.
- Briefs the week holds: 6 from the reading at hour 0:19 (11 points under 85% on the lead's model, at 1.7 points for each brief). The launch of the producer takes 1 and wave 2 takes 2, so 3 stay for repairs. The other weekly figure stands 39 points under 85%.

### Clock and usage

| Hour | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Other weekly figure |
|---|---|---|---|---|---|---|
| 0:00 | Start; the lead builds by hand | no | 1, 2, 4, 5, 6 not tested (3 does not apply) | 2% | 74% | 45% |
| 0:19 | The lead builds by hand | no | as at 0:00 | 4% | 74% | 46% |
| 0:25 | The search, the roof box, the meter reader Osric, Wenna's story and four teaching lines are in commit `e7b9960` | in part: the unit, layout, look, browser, week, frames, session and sound suites pass; the full `npm run check` is open | as at 0:00 | reading of 0:19 | reading of 0:19 | reading of 0:19 |
| 0:52 | Wave 2 has reported, and the lead repairs by hand | in part: the suites pass one by one, the full `npm run check` is open | as at 0:00 | no new event | no new event | no new event |

Resets (the hour of each, from the reading or from the owner):

Changes the owner asked for (the hour of the request, the hour the change was checked in a browser):

Work on tools (what, from when to when):

### Wave 2

Goal (what the player can do after this wave and its repairs): a newcomer can find the search, the roof box, the meter and the two gifts of Osric, and play from the title to a restart with no help from outside the screen.

Wave size: 2 rows, side by side (the reading of 4% allows 5, the cap of this run is 4). Clock limit of each row: 30 minutes. At the limit each row reports what it has.

Shared files:
- Game files stay untouched in both rows, and neither row makes a commit. Each row reports a needed change to the lead.
- Both rows play the session build of `e7b9960`. Row 1 plays the copy `.scratch/cold-play-2/game.html`, row 2 opens `open-after-ten/dist-session/index.html`. The lead builds nothing in `open-after-ten/` while row 2 runs.
- Paths under `.scratch/` start at the root of the repository. A row that starts a server gives it a port of its own and stops it by its process id.

| Row | Agent | Writes | Step | Exit test | Tier | Waits for |
|---|---|---|---|---|---|---|
| 1 | `playtester` | `.scratch/cold-play-2/`, with the new cold notes in `.scratch/cold-play-2/REPORT.md` | Play the session build of `e7b9960` cold, from the title through the end of a round to a restart, with real key, mouse and touch events. The brief gives no design, and `DESIGN.md`, `WAVES.md`, `CHECKPOINT.md` and `REPORT-COLD-PLAY.md` stay closed until the cold notes are written. | `.scratch/cold-play-2/REPORT.md` holds findings numbered from F-13, each with the second, the screen and how to reproduce it. What kept the agent from the goal, the verb, the end of a round or the restart stands first. Evidence class: automated demo QA. | build | none |
| 2 | `art-director` | `.scratch/art-view-0.2.0/` | Take and open screenshots of this demo (allowed by the owner's word of 29 December 2026, passed on by the lead) and name what a newcomer cannot tell apart or overlooks in the search, the box, the meter and the two gifts of Osric. | `.scratch/art-view-0.2.0/` holds the screenshots, and the report has at most eight findings, each with the screen, the place in pixels and one proposed change. | judge | none |

After the wave: the lead repairs the findings that would stop a newcomer, by hour 2:15. The full `npm run check` then runs twice on the final commit with no agent running, and packing starts at hour 2:30.

Exit test of the wave: both reports are in, each finding that would stop a newcomer is repaired, and `npm run check` passes twice on the final commit.

Items that wait: findings that would not stop a newcomer, the owner's eye on the look and ear on the sounds, a fluent reader for ja and zh-Hans, and a play by people.

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): both reports are in, eight findings of the view and eight of the cold play. The findings that a newcomer would trip over are repaired in `5782c84` and in the commit of this line; the states stand in `REPORT-COLD-PLAY.md`. The full check runs twice on the commit of this line, and the branch with the file names it. The usage events gave no figure after hour 0:19, and no agent was launched after this wave. No minute was lost to usage, a push or the owner.

### Cut proposals

None at hour 0:25.

## First run, 29 December 2026 (dated history)

- Start of the clock: 2026-12-29 19:34 UTC (a build of one demo, branch `open-after-ten`). Every time in this part is an hour of the first run.
- Time budget in hours: 5, packing from hour 4:30.
- Weekly stop value, from the owner, for the weekly figure of the lead's model: 85%, named by the project's lead.
- Weekly stop value, from the owner, for the weekly figure of all models: 85%, named by the project's lead.
- Fields of the usage event that hold the weekly figure of the lead's model and the weekly figure of all models, from the owner: `seven_day` for the lead's model, the others under `usageScopes` for all models.
- Briefs the week holds at the start: 9 from the reading at hour 0:17 (16 points under 85%, at 1.7 points for each brief). Wave 1 takes 4, the cold play 1, and 4 stay for repairs. All models: 41 points under 85%, and the first wave record gives their figure for each brief.
- Agents together: at most 4. No launch from 75% of the 5-hour figure.

### Clock and usage of the first run

| Time | Hour on the clock | Row of the schedule | Exit test of the row met | Gates "not tested" or "open" | 5-hour figure | Weekly figure, lead's model | Weekly figure, all models |
|---|---|---|---|---|---|---|---|
| 0:17 | 0:17 | Build of the game | no full check yet | 1, 2, 4, 5, 6 not tested (3 does not apply) | 1% | 69% | 44% |
| 0:37 | 0:37 | Wave 1 | no: `npm run check` has not passed, four suites ask for the starter's sample | 1, 2, 4, 5, 6 not tested (3 does not apply) | reading of 0:17 | reading of 0:17 | reading of 0:17 |

Resets (the time of each, from the reading or from the owner):

Changes the owner asked for (the time of the request, the time the change was checked in a browser):

Work on tools (what, from when to when):

### Wave 1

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

Result (the lead's `npm run check` after the last report, the commit, the readings before and after, percentage points per brief, minutes lost by cause: usage, check, push, owner): `npm run check` passed on `e9b454a` at hour 1:11 in 3 minutes 45 seconds. Rows ended after 9 (session), 11 (texts), 26 (browser) and 31 minutes (layout and look). Readings: 5-hour 1% at hour 0:17 and 3% at hour 0:56, week 69% at both, other weekly figure 44% at both. For each of the 4 briefs: 0.5 percentage points of the 5-hour figure, 0 of both weekly figures. Lost: none to usage, push or the owner; about 5 minutes of the lead to new model figures after the seat repair.

### Night list of the first run

Hour of the owner's return (UTC):

| Item | Agent | Writes | Command that judges it | Tier | Result |
|---|---|---|---|---|---|
| | | | | | |

Morning record:

### Cut proposals of the first run

The order of cuts from the project's lead, decided at hour 2:30 and only when the week does not run. The week runs since hour 0:33, so no cut is proposed now.

| Hour | Item | List in `DESIGN.md` (Should or Could) | Reason | The owner's decision |
|---|---|---|---|---|
| 2:30 | 1. The second story (`lamp`, Osric) | Should | first in the order; applies only when the week does not run | |
| 2:30 | 2. The basket | Should | second in the order, same condition | |
| 2:30 | 3. The work by hand at the shelf | Should (the shelf itself stands with the moths and tools; Must stays whole) | third in the order, same condition | |

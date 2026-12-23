# Brief for the plan from 23 December 2026 to the jam

Written by the lead on 23 December 2026 for the planners and judges of this plan. A git-ignored working file.

## The question

Which packages of work, in which order, between 23 December 2026 and 24 January 2027, raise the chance most that the owner's game receives an award at the owner's jam site? What is left out?

The plan of 22 December (`docs/jam-readiness-2026-12-22/PLAN.md`) named packages P0 to P16 up to rehearsal 2. Nearly all of them reached `main` on 22 December, eight days ahead of their dates. Its section "After rehearsal 2" is a list without owners, dates or exit tests. The days from 23 to 31 December and from 3 to 8 January have no planned content beyond P9, P10 and P12.

## Where to read

- The repository as `main` has it (commit `295eed7`): `/home/user/IndiaGames/.scratch/looks-build/`. Read there; change nothing there.
- The jam: `docs/ggj-2027/README.md`, `RESEARCH.md`, `PLAYBOOK.md` (six gates), `SWARM.md` (waves and the usage budget), `REHEARSAL-2.md` (the plan of the day and the measured table of the practice run of 22 December), `REHEARSAL-3.md`, `sheets/`.
- The plan of 22 December and the look pick: `docs/jam-readiness-2026-12-22/PLAN.md`, `LOOK.md`.
- The knowledge base: `docs/knowledge/game-design.md`, `art-direction.md`, `play-notes.md` (the owner's taste in the owner's words), `market.md`, `team-craft.md`.
- The starter: `templates/game-starter/` (`README.md`, `WAVES.md`, `src/`, `tests/`), and the scripts `scripts/new-game.sh`, `export-development.sh`, `package-submission.sh`, `capture-play.mjs`.
- The routines and roles: `.claude/skills/`, `.claude/agents/`.
- The lead's records of 22 December, outside the worktree: `/home/user/IndiaGames/.scratch/jam-readiness-records/` (`OWNER-ANSWERS-2026-12-22.md`, `PITCH-DRILL-2026-12-22.md`, the four plans and two judgements of the first panel).
- The practice game of 22 December, Same Potato: branch `origin/checkpoint/practice-run-same-potato-2026-12-22`, built at `/home/user/IndiaGames/.scratch/same-potato-build/same-potato/`.

## The owner, in the owner's words

- 21 December: "I mean I have no idea about whether we are on the right path to win this GameJam"
- 22 December: "Ignore the limit cause I have a full rest, focus on the target: winning the game!"
- 22 December, on taste: "No need to only obey my game taste, give more options in trending indie games."
- 22 December, rule tricks by genre: "c for S (the day and night could represent different playing mode like creator and simulated store operation), a for R, d for J (rouge-like with a well designed progression and finincial system)"
- 22 December: "Maybe you should assign more tasks to the subsession using opus 5.6 instead of running all by your self. Make sure all sub session have a clear mindset of its own work and context"
- 22 December, after a question that reached the owner with no context: "The last question asking the number from the pitch page frustrate me cause I have no context right now."
- 23 December: "What's going on now, seems all stopped here"
- Earlier: "The GGJ is not an end, but a new start for a new year"; "I don't want you rely on my art sense and judgement only, be open and be curious, keep going on exploring new world."

The owner works solo with this agent team and has little time. The lead infers from the way the owner writes that the owner often reads on a telephone. Every ask to the owner carries its context in the same message and costs the owner a stated number of minutes.

## The jam and the owner's site

- Jam week: 25 to 31 January 2027. The theme is revealed on 24 January (owner to confirm). Each site runs its own 48 hours inside the week.
- The owner's site is a hybrid site. It is open on each day of the week from 11:00 to 23:00 local time, and nobody sleeps there. On the last day uploads open at 14:00, the demos start at 15:00 on projector screens and an LED wall, and the awards follow at 17:00. Who decides the awards, and by what, is not stated. Alternative controllers are welcome. The site states no rule on AI tools, and the jam's central policy allows them.
- A browser game is submitted with a play link. The team chooses the licence at upload. Diversifiers are announced in January, and a team may select up to four.
- The owner has not registered yet. Two questions to the site are open: who decides the awards and by what, and which 48 hours of the week count as a team's working time.
- Files of the repository call the site "the owner's site" and hold no name, city, address or time zone of it.

## Dates that stand

| Date | What |
|---|---|
| 23 December | Today |
| by 28 December | The owner's quarter of an hour at the laptop (P10); the owner has the file |
| by 31 December | P12: at most three repairs, a fresh scaffold that passes, one named commit for 2 January |
| 1 January | Every session rests; no scheduled task runs |
| Saturday 2 January | Rehearsal 2: the owner and a pair of players; gate 4 at hour 3, one wave, the pair at hour 8 |
| 9 and 10 January | Rehearsal 3: export, submission package, practice upload, mock booth, demo on a large screen |
| 18 to 22 January | Prep Week: lessons go into the starter, the playbook and the agent definitions, which then stay unchanged |
| 24 January | Theme |
| 25 to 31 January | Jam week |

## What exists on 23 December

- The starter on `main`: one or two players at one device; a lesson for each player; a quick check in stepped time (8 seconds) and a full check (54 unit tests, 94 browser checks, about 195 seconds); `events.js`, `feel.js`; a look seam with three looks (`plain`, `slant`, `house-lights`) and a reader that measures a look on the canvas; one file that opens by double click; a session build with a log saved by the key 0; a sound for each player, a limiter and volume keys; the engine built from Phaser's own source files without its video polyfill; licence notices beside each build.
- The routines `/jam-kickoff`, `/jam-wave`, `/jam-night`, `/playtest`, `/jam-ship`, `/jam-keep`, `/learn`, `/pr-review`, `/checkpoint`, and the roles `producer`, `game-master`, `art-director`, `market-scout` beside the eight earlier ones.
- The kits of rehearsal 2 and rehearsal 3 with their sheets, the submission package script and the capture script with a ten-second clip.
- One practice run of the day of 2 January by agents (22 December, the game Same Potato). Its measured table is in `REHEARSAL-2.md`: every step took a third or less of its planned time except the cold play with its repairs. Nine briefs took 27 points of one 5-hour usage window.
- A pitch drill of 22 December: nine pitches for two players on three themes, checked by the game master. Eight were repairable, one weak, none strong.

## Evidence from people

None. No person has played a game for two made by this team, and nobody has heard a sound of the starter. The owner holds three things since 22 December and has not answered yet: the session file for the laptop check, a link to Same Potato, and a link to the starter's sample in the three looks. The first other people are the pair of 2 January, then the visitors of 9 and 10 January.

## What the lead started today

- **Practice lead** (a new session opened from `main`): a second full practice day on a newly drawn theme with the real routines and roles, including the first `/jam-night` of the project, as far as the export and the submission package. Branch `checkpoint/practice-run-<slug>-2026-12-23`, never merged.
- **Starter workshop**: the demo build on `plan/starter-demo-build-2026-12-23` (a way back to the title, a return after a time without input, a demo on the title played by the bot policies, full screen, a size setting for a large screen, start and pause by gamepad), kept as a draft and merged on 3 January. P12 beside it.
- **Routine queue**: P9, the lines in the routines for the starter's new commands.

A plan may confirm, change or stop any of these, with its reason.

## The team and its limits

- The lead (this session) plans, decides with the owner, merges what reads "ready", and hands work between sessions. Its own calls cost the most.
- Sub-sessions, each with files of its own: **routine queue** (reviews, `CLAUDE.md`, `.claude/`, `docs/knowledge/game-design.md`, `play-notes.md`, `team-craft.md`, `docs/ggj-2027/README.md`, `PLAYBOOK.md`, `SWARM.md`); **starter workshop** (`templates/game-starter/`, `scripts/new-game.sh`, `export-development.sh`, `write-build-manifest.py`); **look studio** (the look study, `docs/knowledge/art-direction.md`, `templates/game-starter/src/looks/`); **rehearsal desk** (`docs/ggj-2027/REHEARSAL-2.md`, `REHEARSAL-3.md`, `sheets/`, `scripts/package-submission.sh`, `scripts/capture-play.mjs`); **practice lead** (practice days on checkpoint branches).
- Usage: one 5-hour window shared by all sessions, and one weekly window that resets on Saturdays at 09:00 UTC (26 December, 2, 9, 16, 23 and 30 January). On 22 December all sessions together used about 39 points of the week in one day. On 23 December at 01:00 UTC the week stands at 43%.
- Agents cannot see or hear. A look is measured by the reader; whether it pleases is the owner's eye. Sound is the owner's ear. Fun, understanding and memory are known when people play.
- Every change to `main` goes through a pull request, a review that reads "ready" and a readback of the public address. Published builds are immutable.
- Between the named commit for 2 January and the end of rehearsal 2, the starter on `main` changes only through P12.

## What a plan holds

One plan, complete, with no variants. In this order:

1. **What decides the award**, as this lens sees it: at most six claims, each with its evidence class (a source read in full with its path or address, a measurement of this project, or the planner's own inference, named as such).
2. **Packages**, at most twelve, in a table: id (Q1, Q2, …), what is built or done, the session that owns it, the branch, the first and last day, the exit test in real input or a measured value, and what it changes on the demo day.
3. **The owner's part**: each ask with its date, its minutes and the sentence of context that travels with it. At most six asks up to 24 January.
4. **Left out**, each with its reason.
5. **The three largest risks of this plan itself.**

A claim about the repository names the file. A number carries its unit and its source.

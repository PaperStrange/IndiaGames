# Checkpoint — 23 December 2026, 15:40 UTC

Written by the routine-queue session, a sub-session created on 20 December 2026 by the project's lead session at the owner's instruction. The 5-hour window is shared by all sessions of the owner; it stood at 19% at 15:38 UTC and resets at 20:20 UTC. The week stood at 75% and resets on 26 December at 09:00 UTC. No pull request of this session is open. Package Q4 is in work on branch `plan/pitch-step-2026-12-23`, cut from `main` at `78ee434`.

The plan in force is `docs/jam-readiness-2026-12-23/PLAN.md` on `main`, with the packages Q1 to Q20 up to the jam week. The plan of 22 December, `docs/jam-readiness-2026-12-22/PLAN.md`, holds the packages P0 to P16 and the table of who owns which file.

## The owner's decisions, in the owner's words

- 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 16 December 2026: "Set up an automatic task when 5 hour limit gone away and ignore the limit of fable only, push forward your work hardly cause the date is urging for the GGJ". The goal is Global Game Jam 2027 (25 to 31 January 2027).
- 18 December 2026, the look per dashboard game: "For my choice, I would like to pick 3122 for each game" (recorded in `docs/polish-sprint-2026-12-16/LOOK.md`).
- 20 December 2026: "Merge pr 46 and 48, keep all the cards" (all 52 cards of `docs/polish-sprint-2026-12-16/CARDS.md` are kept) and "Yes, push the repaired cards onto the game branches" (by fast-forward, as each topic passes its game's checks).
- 20 December 2026, 05:28 UTC, the owner's role in the jam: "Source and player".
- 20 December 2026, 16:03 UTC: "Yes, let agents look at pictures for the look study". The permission covers pictures of the four named looks.
- 21 December 2026: "Merge pr #50, #51 and ensure there is no open pr left."
- 22 December 2026: "Ignore the limit cause I have a full rest, focus on the target: winning the game!"
- 22 December 2026, rehearsal 2: "plan as A", which is Saturday 2 January 2027.
- 22 December 2026, 02:54 UTC, AI tools at the jam site: "The site have not mentioned about AI tool explicitly on its home page thus we could treated it as approved right now".
- 22 December 2026, about 03:00 UTC, the jam's site: "The officisl site is https://globalgamejam.org, hand over to me when the block happen". The owner reads the pages there that refuse automated requests.
- 22 December 2026, about 03:05 UTC: "Yes, let agents look at screenshots of trending indie games". The permission covers the games that a look study names.
- 22 December 2026, about 08:25 UTC, merges: "Yes, merge all ready pull requests from here on." The lead merges a pull request once its review reads "ready" and its checks pass.
- 22 December 2026, about 08:25 UTC, the name "the Dream Of a Quantum": "As for the name, I want you to record as the name of our online playable demo site, not the jam site's name." It names the public display that GitHub Pages serves.
- 22 December 2026, about 08:25 UTC, rehearsal 3 on 9 and 10 January 2027: "The rehearsal 3 is on the right date."
- 22 December 2026, 07:58 UTC: the owner chose the jam site. Every file calls it "the owner's site"; its name, its city, its address and its timetable stay out. The owner has still to register. The site decides its awards after demos on a large screen on the last day. Two questions to the site are open with the owner: who decides the awards and by what, and which 48 hours of the week the owner works.
- 22 December 2026, 08:12 UTC, the look of the jam game: "I would like to pick 2,3,7,8,9 from twelve jam look provided by the subsession named indiaGames look studio." The look studio records the pick; two of the five become look files by 31 December.
- 22 December 2026, to the routine-queue session: "If something confusing, discuss with the father session instead of solving by yourself". The father session is the lead session.
- 22 December 2026, the four starting points for a look, the look families and the rule tricks by genre: the exact words are in `jam-readiness-2026-12-22/OWNER-ANSWERS-2026-12-22.md` on branch `ccr-b5f9f96b-8jmijd`.

## Which session owns what

| Session | Owns |
|---|---|
| Lead (the father session) | The plan, the decisions with the owner, the final check and the merge of each pull request, and the day's records on `ccr-b5f9f96b-8jmijd`, folder `jam-readiness-2026-12-22/` |
| Routine queue (this session) | Confirming reviews, this checkpoint, `CLAUDE.md`, `.claude/`, `docs/knowledge/game-design.md`, `play-notes.md` and `team-craft.md`, and the edits to `docs/ggj-2027/README.md`, `RESEARCH.md`, `PLAYBOOK.md` and `SWARM.md` |
| Starter workshop | `templates/game-starter/` and the scripts `new-game.sh`, `export-development.sh` and `write-build-manifest.py`; its present branch is `fix/starter-day-repairs-2026-12-22` |
| Rehearsal desk | `docs/ggj-2027/REHEARSAL-2.md`, `REHEARSAL-3.md`, `docs/ggj-2027/sheets/`, the practice run and the submission scripts `package-submission.sh` and `capture-play.mjs` |
| Look studio | The look study, the look options for the owner, `docs/knowledge/art-direction.md`, `docs/jam-readiness-2026-12-22/LOOK.md` and the look files `templates/game-starter/src/looks/` |
| Practice lead | A second practice day from `main` with the routines themselves, on a checkpoint branch that stays out of `main`. Its list of places where a routine could not be followed reaches this session through the lead. |
| The owner's session that opened pull request #47 | The branch `plan/swarm-layer-2026-12-17` and the repair of its review findings |

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `main` | `faa0340` | Holds pull requests #44 to #73. Pull requests #47 and #53 to #69 merged on 22 December 2026, #70 to #73 on 23 December. This session read #47, #53, #54, #56, #60, #61, #70 and #73 back from the Pages address: 21 of 21, 1 of 1, 3 of 3, 1 of 1, 5 of 5, 11 of 11, 15 of 15 and 8 of 8 files match. Pull requests #50, #51 and #52 merged on 21 December 2026 and were read back from the Pages address: 70 of 70 and 2 of 2 changed files match their merge commits. |
| `with-interest` | the commit that holds this file | The borrow rule, the tuning in force, the feel pass, and records that agree with `src/tuning.js`. |
| `research/with-interest-records-2026-12-22` | `d7d0dd1` | Card G-5 in `docs/knowledge/game-design.md` with the tuning in force and four bot runs. Pull request #53, merged on 22 December 2026. |
| `plan/swarm-layer-2026-12-17` | `44ba687` | The wave layer, the producer, the market scout and the six gates. Pull request #47, merged on 22 December 2026. |
| `research/owner-answers-2026-12-22` | `2fca330` | The cards for the owner's answers of 22 December, written by the lead, and the picture sources of card A-17. Pull request #54, merged on 22 December 2026. |
| `research/two-players-one-device-2026-12-22` | `420b62d` | Package P14: cards G-16 to G-19 on the waiting and the weaker player in games for two, from two papers read in full. Pull request #56, merged on 22 December 2026. |
| `plan/rehearsal-2-2026-12-22` | `651b070` | The plan of rehearsal 2 and the sheets for the session with people, by the rehearsal desk. Pull request #55, merged on 22 December 2026, as is #57, the kit for rehearsal 3. |
| `hub/site-name-2026-12-22` | `b40abe7` | The name "the Dream Of a Quantum" in the title and the header of the demo site and in three documents. Pull request #60, merged on 22 December 2026. |
| `plan/jam-records-2026-12-22` | `4e1c961` | The public plan, the dates of rehearsals 2 and 3, the jam facts, the owner's direction on merges, the measurement in `/playtest` and the cards T-9 to T-12. Pull request #61, merged on 22 December 2026. |
| `plan/routine-lines-2026-12-23` | `355b431` | Package P9: who runs which check in a wave, the files a new game rewrites, the table questions in the pitch step, the session build for people, and the rows of wave 1 in the starter's `WAVES.md`. Pull request #70, merged on 23 December 2026. |
| `plan/jam-plan-2026-12-23` | `168a7df` | The plan of 23 December, the study of showings on a large screen, the pointers to both, four repairs from the practice day (F-8, F-11, F-13, F-14) and the cards T-13 and T-14. Pull request #73, merged on 23 December 2026. |
| `fix/starter-two-player-defects-2026-12-22` | `d28c9df` | Repairs of the starter's round for two, by the starter workshop. Pull request #63, merged on 22 December 2026. |
| `plan/starter-readiness-2026-12-22` | `605edde` | The starter for a jam day with two people at one device: the quick check, the events, the lessons, the one file with its log, the full check. Pull request #66, merged on 22 December 2026, as are #68 (the engine built from its source files) and #69 (the looks Slant and House lights). |
| `plan/practice-run-2026-12-22` | `7e0c838` | The minutes and the findings of the practice run with Same Potato. Pull request #65, merged on 22 December 2026. The game itself stays on `checkpoint/practice-run-same-potato-2026-12-22`, `6742fce`. |
| `fix/starter-day-repairs-2026-12-22` | merged as `0d7fd88` | Three repairs of the starter from the practice run, by the starter workshop. Pull request #71, merged on 23 December 2026. |
| `checkpoint/practice-run-lovely-neighbours-2026-12-23` | `0041a2b` | The practice day of 23 December, by the practice lead. `lovely-neighbours/FINDINGS.md` holds its findings: F-1 to F-6 on the pitch sheet, F-7 to F-15 on the routines and roles, F-16 on the starter. |
| `ccr-b5f9f96b-8jmijd` | `1acad2d` | The working plans and the working records of the lead session: six maps, the owner's answers and a restart record. |
| `release/locale-device-contract-2026-11-06` | `f2a90c2` | Pull request #17, closed without a merge at the owner's instruction of 21 December; the branch stays. |
| `memorable-moments-game` | `a41c0b1` | Small Hours with every kept card, version 0.4.0. |
| `vivid-2.5d-photo-game` | `e23ca57` | Keeper's Frame with every kept card, version 0.4.0. KF-48 is repaired in part; KF-49 waits on a fluent reader. |
| `the-thirteenth-bell` | `9e87e12` | The Thirteenth Bell with every kept card, version 0.5.0. |
| `toms_notebook` | `2c058a4` | Tom's Notebook with every kept card, version 0.3.0. |

## Done, with the check that shows it

- **This game, checked on `467526e` on 22 December 2026**: `npm run check` passed with 12 unit tests and 24 browser checks. Automated engineering evidence by an agent.
- **Tuning in force** (`src/tuning.js`, since `6827bf1` of 15 December): loan time 2 s, mote score during a loan × 1.5, interest step 105, lender speed maximum 530, shade base speed 110. `DESIGN.md`, `README.md` and the comment in `src/rules.js` state these values.
- **Bots table** (in `DESIGN.md`, measured on 15 December with the tuning in force): always borrowing wins outright, score 1000.0 against 603.3, and both policies survive 45.0 seconds on all three seeds. Four runs on the same rules and seeds keep the order, with a ratio between 1.18 and 1.78. Every change that the design record names for this reading is in the build.
- **Feel pass on `b20f826`**: the lender's new speed rises as a number when a loan ends, each mark is a larger disc, a marked lender draws a trail, the last second of a loan turns the ring red-pink with four ticks, and borrowing, repaying and a refused press each have their own sound. The listening checklist is the table `LOAN_SOUNDS` in `src/sounds.js`.
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, private to the owner.
- **Polish sprint**: all 52 kept cards, with their states in `docs/polish-sprint-2026-12-16/CARDS.md` on `main`. Each card has its own check in the game's browser suites. Each game's sound layer uses Tone.js 15.1.22, starts after a user gesture, has a mute control, schedules each start on a source strictly after the last one, and ships the library's MIT licence text. Automated demo QA by an agent.
- **The routines for the jam day** (pull request #70): three reviews with twelve findings, all repaired and confirmed. The commands of four rows of a wave ran at the same moment in four checkouts of a fresh scaffold and passed in 26, 43, 100 and 133 seconds. The search for a failed commit named the right commit with the quick check, the session suite and the sound suite. The starter's full check passed in 3 minutes 21 seconds. Automated engineering evidence by agents.
- **Knowledge base on `main`**: the owner's role "Source and player" with its tests, a play list of six jam-made browser games, a study of games for two at one device, and a study of four looks.

## Unchecked

- No person has played this build, listened to a sound or looked at the marks.
- The bot's full round ends in different ways from run to run (time up, or caught); the browser suite passes with either. Repeated bot tables on the same seeds differ in size and agree in order.
- No person has looked at a look built from the owner's picks, listened to the sounds of the sprint, or read the new ja and zh-Hans lines.
- KF-48's target of 50 ms needs a physical GPU; headless software WebGL measured 50 to 150 ms.
- No lead has followed the routines of pull request #70 through a day. Reading alone covers the parts that launch agents, take usage readings or publish a private page.

## Next steps, in order

1. **Findings of the practice lead** that concern `.claude/`, `CLAUDE.md`, `PLAYBOOK.md` or `SWARM.md`: they arrive through the lead. Each is tried first and then repaired on a new branch from `main`, before the starter workshop names the commit of the day for 2 January.
2. **Confirming reviews** of the pull requests that the other sessions open, as the lead asks for them. The lead merges on "ready". After each merge of a pull request of this session the changed files are read back from the Pages address.
3. **Package Q4, in work since 23 December, 15:35 UTC: the new pitch step in `/jam-kickoff` and the roles.** Eight seeds of two lines, then three pitches. Before handing over, the designer answers the three numbers and the stage questions of `docs/ggj-2027/sheets/pitch-table-questions.md`, which is on `main` and which this session leaves unchanged. The designer repairs once. A second `game-master` judges with no earlier verdict in its context. Two of the three pitches are for two people at one device and the third is free; for 2 January all three are for two. Exit test: a `game-designer` with a fresh context and the routine alone returns eight seeds and three pitches with every number filled in, on the theme "Ritual", within 45 minutes by the clock, and `/pr-review` reads "ready".
   State at 15:56 UTC on 23 December: the text is on `plan/pitch-step-2026-12-23` in seven files. The exit test is met: a fresh `game-designer` returned eight seeds and three pitches with every number on the theme "Ritual" in 13 minutes (15:41 to 15:54 UTC), and its three models gave the same numbers in a second run by this session. The window went from 19% to 39% in that time, the work of all sessions included. Rows b to d ran on the pitch "From the Top" in 9, 1 and 1 minutes: "repairable" with a measured change, the repair, then "strong" from a judge without the earlier verdict. The files stand in the git-ignored folder `.scratch/run5/pitch-step/.scratch/kickoff-ritual/`. Since 16:09 UTC `/pr-review` runs on `a17e561`, with its brief and the text of the pull request in `.scratch/run5/review-pitch-step/`. The draft pull request follows once the verdict reads "ready".
   Two more branches wait behind Q4: `plan/site-hours-2026-12-23` with the text of package Q12, which starts from the Q4 branch and still needs its test with ten clock times of the lead's choice, and `plan/look-row-2026-12-23` (`a7489dc`) with the look row and the text row of a wave, whose commands passed in a fresh scaffold.
   For the text of Q4: the sheet is on `main` since pull request #72 and also holds Q7, E1 and E2, so "six questions" is brought up to date in `.claude/agents/game-designer.md`, `.claude/agents/game-master.md` and `.claude/skills/jam-kickoff/SKILL.md`. Finding F-15 of the practice day belongs here: the report of `game-master` gives the verdicts and names the file, and the cards, the study item and the question stand in that file. Finding F-14 belongs here as well: a check of pitches that runs its own models took up to 30 points of a window. The same pull request brings "What is open" in `CLAUDE.md` and step 1 of "Between now and the jam" in `docs/ggj-2027/README.md` up to date, in the lead's words of 23 December: the page of the owner's site was read on 22 December, after the choice, and names no rule on AI tools; the jam's central policy allows them; the organisers' own answer is asked with question 10 of the message that the owner has since 23 December; the registration is the owner's next step.
   Six more points of the practice day, passed on by the lead on 23 December at 06:48 UTC, travel with Q12. The findings stand in `lovely-neighbours/FINDINGS.md` on `checkpoint/practice-run-lovely-neighbours-2026-12-23` at `2cc5a3a`, and each is tried before it is repaired. F-19: `SWARM.md`, "Tiers", has no tier for the producer's own launch. F-22: the clock line in `.claude/agents/producer.md` takes its row from the playbook's schedule, while a rehearsal has a table of the day of its own. F-23: an exit test in the same file is a command and an observation, and no agent can observe what a player hears. F-27: in step 3 of `/playtest` the cold player read the text objects of the game and missed the text of the page around the canvas. A browser kept its working files under `/tmp`: `playtester` and `/playtest` say where Playwright keeps its files. A program was stopped by a name pattern: an agent stops only what it started, by its process id.
   The layout check of the starter is on `main` since pull request #75 (`78ee434`). It belongs in the look row of "Wave 1" in `templates/game-starter/WAVES.md` and in "The checks of a wave" in `/jam-wave`, as a pull request of its own after Q12: inside the row `npm run check:layout` (24 to 40 seconds after the build) and `npm run check:look -- --short <look id>`, at the end of the row `npm run check:look`. Each command runs once in a fresh scaffold before it is written.
4. **Package Q12, after Q4: the routines for the hours of the site.** `/jam-night` goes on after a usage reset. A stop saves every row. `PLAYBOOK.md` counts the last day back from "uploads open" and "demos start": the feature freeze on the evening of day two, a version that could be submitted that night, the last change two hours before the demos. Hours of the last day are counted from the hour of the demos, because the timetable of the owner's site stays out of every file, like its name. `/jam-ship` ends with the demo before a room. No work on the theme happens between its reveal and the site's first hour. Exit test: for ten clock times of the lead's choice an agent with the schedule alone names what has to exist, ten of ten, and a search shows that every command and path named in `.claude/` exists.
5. **After the rehearsals**: the pair's words as cards by 6 January, the visitors' words as cards by 12 January, and the lessons into the routines from 18 to 20 January. Nothing changes after 22 January.

   Both packages come from the lead's joined plan up to the jam, given to this session on 23 December at 01:46 UTC.
6. **A `/learn` study with no date**: what the people who watch two players at one screen can shout that helps or hinders a player, as at most five cards from G-20 on in `docs/knowledge/game-design.md`, by `game-master`. It starts from findings 3, 5 and 6 of `docs/jam-readiness-2026-12-23/SHOWING.md`. Three sources open in full: Cheung and Huang, "Starcraft from the Stands", CHI 2011 (https://jeffhuang.com/papers/StarcraftSpectator_CHI11.pdf), on what each side knows; Robert Marsden on the audience of the British pantomime (https://eprints.staffs.ac.uk/7426/7/THEFINALDRAFT_RM2.pdf); David Wood, "Behind You!", 2010 (https://davidwood.org.uk/articles/encore_behind_you.html). The cards answer: who knows what and when, how many seconds a shout has to arrive in, how the room learns what to shout, what a shout to one rival gives away to the other, and what stays possible with one key each and no microphone.
   The owner on 23 December: "As for the weekly limit, ignore it and continue to push forward with well recorded in jam board". The lead's usage rule since then, up to the weekly reset on 26 December, 09:00 UTC: one agent at a time; a commit and a push after every step; this checkpoint is brought up to date before each launch; no launch at 75% of the 5-hour window, and running agents stop at 88%. When a call is refused for the week, a wake-up is scheduled for 26 December, 09:10 UTC, and the work rests until then.
7. **The owner registers** at the owner's site, sends it the one message that the rehearsal desk wrote, sends the invitation for 2 January to three people, all by 24 December, and confirms the jam facts marked "owner to confirm" in `docs/ggj-2027/README.md` and `RESEARCH.md`.
   On 1 January 2027 every session rests and no scheduled task runs, so that the 5-hour window is free for rehearsal 2.
8. **The owner plays** the page and answers two questions: is the borrow verb worth building on, and is it fun. The next number of the tuning is chosen after that.
9. **The owner looks, listens and tries on a phone** by the list in the description of pull request #51, and plays the play list in `docs/knowledge/play-notes.md` with three sentences per game.

## Usage, measured

- The owner's sentence of 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took a window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents on broad briefs took a window from 2% to 84%.
- 15 December, 04:56 to 05:33 UTC: six agents, one at a time on narrow briefs, the mechanical steps on a smaller model, and about fifteen calls of the lead took a window from 0% to 27% and the weekly figure from 59% to 66%.
- 16 December, 01:44 to 01:52 UTC: two agents and the lead's calls took a window from 71% to 84%.
- 16 December, 05:45 to 06:43 UTC: about nine briefs, several of them resumed for repairs, with the lead's calls took the 5-hour window from 0% to 61% and the weekly figure of the lead's model from 84% to 99%. That weekly figure reached 100% shortly after and blocked the session until its reset on 19 December at 09:00 UTC.
- 20 December, the 5-hour window and the weekly figure of the lead's model: 04:53 UTC 2% and 0%; 05:00 21% and 4%; 05:14 38% and 5%; 05:26 60% and 9%; 05:33 78% and 12%; 09:55 5% and 16%; 10:25 39% and 21%; 15:00 0% and 22%; 15:54 57% and 29%.
- 20 December, 15:55 to 16:15 UTC, the routine-queue sub-session: four agents with clock limits, beside the parent's last agents, took the 5-hour window from 58% to 75%.
- 20 December, 19:55 to 23:25 UTC, the routine-queue sub-session alone: about thirty agents, at most five at a time, each with a clock limit, took the 5-hour window from 0% to 74% and the weekly figure from 50% to 61%. In that time they finished the 52 cards, four new versions, two pull requests with two review rounds each, and the jam track's records and studies.
- 21 December, 07:56 to 08:10 UTC: the readback of two merges and one small pull request with two review rounds, beside the other sessions of the owner, ended at 93% of the 5-hour window.
- 22 December: the weekly figures were reset; 02:46 UTC 4% and 7%, 02:58 UTC 9% and 13%, 07:44 UTC 19% and 26%, 07:55 UTC 21% and 29%, 12:52 UTC 31% and 39%.
- 22 December, the 5-hour window: 97% at 03:10 UTC and its limit at 03:12 UTC, with all sessions of the owner at work; 16% at 07:36 UTC, 29% at 07:44 UTC after one review of six minutes, 46% at 07:55 UTC after one study and its review, 85% at 08:30 UTC after four more reviews, each beside the other sessions. After the reset, 1% at 12:35 UTC and 16% at 12:52 UTC with two pull requests and their four review passes.
- 23 December, the 5-hour window with several sessions of the owner at work: 12% at 00:56 UTC, 22% at 01:05, 49% at 01:20, 65% at 01:32 and 68% at 01:34. In that time this session wrote package P9 and ran three review passes, whose two agents took about 10 and 12 minutes. The weekly figures went from 43% and 46% to 51% and 50%. After the reset at 03:30, the plan's pull request with three review passes went with the window from 1% at 03:34 to 19% at 03:44 and with the weekly figures from 55% and 53% to 57% and 54%.
- A call of the lead in its long conversation costs about 2 points of the 5-hour window and about 0.37 points of the weekly figure of the lead's model. An agent on Opus costs about a quarter of a point of the window per minute and nothing of that weekly figure.
- Since 20 December a sub-session on Opus leads the routine queue. Agents carry clock limits in their briefs, work in one checkout each, and hand over to each other through files or commit subjects.

For a jam: narrow briefs that name files and commands, agents on a model that leaves the lead's weekly allowance alone, and a lead that launches and integrates.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

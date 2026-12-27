# Checkpoint — 27 December 2026, 07:06 UTC

Written by the routine-queue session, a sub-session created on 20 December 2026 by the project's lead session at the owner's instruction. The 5-hour window is shared by all sessions of the owner; the last reading, 40% on 26 December at 21:40 UTC, belongs to a window that ended at 00:00 UTC. The week stood at 26% then and resets on 2 January at 09:00 UTC. The owner is back since 27 December and speaks through the lead. The next steps stand under "Next steps", point 4.

The plan in force is `docs/jam-readiness-2026-12-23/PLAN.md` on `main`, with the packages Q1 to Q20 up to the jam week. The plan of 22 December, `docs/jam-readiness-2026-12-22/PLAN.md`, holds the packages P0 to P16 and the table of who owns which file.

## The owner's decisions, in the owner's words

- 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 16 December 2026: "Set up an automatic task when 5 hour limit gone away and ignore the limit of [the lead's model] only, push forward your work hardly cause the date is urging for the GGJ". The goal is Global Game Jam 2027 (25 to 31 January 2027).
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
| Notebook studio | `game/` on `toms_notebook`, and the packages T1 to T8 for Tom's Notebook, since 23 December |
| The owner's session that opened pull request #47 | The branch `plan/swarm-layer-2026-12-17` and the repair of its review findings |

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `main` | `9cfc7a5` | Holds pull requests #44 to #77, #79 to #94, #96, #98 to #104, #106 to #110 and #112. #112 merged on 27 December and was read back at 07:05 UTC: 19 of 19 files match. #113 of the rehearsal desk follows it. Pull requests #47 and #53 to #69 merged on 22 December 2026, #70 to #77 and #79 to #92 on 23 December, #93, #94, #96, #98 to #104 and #106 to #110 by 26 December. This session read #96, #98, #100, #101, #103, #107 and #110 back on 26 December: 6 of 6, 3 of 3, 6 of 6, 7 of 7, 7 of 7, 15 of 15 and 3 of 3 files match. This session read #47, #53, #54, #56, #60, #61, #70, #73, #76, #77, #82, #84, #85, #86, #87, #88, #89 and #90 back from the Pages address: 21 of 21, 1 of 1, 3 of 3, 1 of 1, 5 of 5, 11 of 11, 15 of 15, 8 of 8, 7 of 7, 9 of 9, 6 of 6, 3 of 3, 1 of 1, 5 of 5, 2 of 2, 3 of 3, 3 of 3 and 2 of 2 files match. Pull requests #50, #51 and #52 merged on 21 December 2026 and were read back from the Pages address: 70 of 70 and 2 of 2 changed files match their merge commits. |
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
| `plan/pitch-step-2026-12-23` | `88acba5` | Package Q4: eight seeds, three pitches with their numbers, one repair and a second judge. Pull request #76, merged on 23 December 2026. |
| `plan/site-hours-2026-12-23` | `5de6232` | Package Q12: the schedule counted back from the demos, the night after a usage reset, the stop that saves every row, the demo before a room. Pull request #77, merged on 23 December 2026. |
| `plan/look-row-2026-12-23` | `01e9476` | The look row and the text row of a wave with the layout check. Pull request #82, merged on 23 December 2026. |
| `plan/notebook-studio-2026-12-23` | `0489d8b` | The owner's 3D request, the notebook studio with T1 to T8, and the cards T-15 and T-16. Pull request #84, merged on 23 December 2026. |
| `research/ai-reaction-cards-2026-12-23` | `2adb855` | The market cards M-4 to M-8 on games made with AI. Pull request #85, merged on 23 December 2026. |
| `research/depth-cards-2026-12-23` | `fb67889` | The art cards A-32 to A-35, the plan's state of 23 December and the owner's reading aloud at the jam. Pull request #86, merged on 23 December 2026. |
| `research/watching-room-2026-12-23` | `ac71ebe` | The design cards G-20 to G-24 on what a watching room can call. Pull request #87, merged on 23 December 2026. |
| `research/rhythm-beat-2026-12-23` | `404269f` | The design cards G-25 to G-28 on a beat that the room fills, and the two low points from the review of #87. Pull request #88, merged on 23 December 2026. |
| `research/joining-strangers-2026-12-23` | `9c6ce5d` | The design cards G-29 to G-31 on how a stranger takes a place at the keys. Pull request #89, merged on 23 December 2026. |
| `research/duel-rules-2026-12-23` | `43b08b7` | The design cards G-32 to G-35 on duels that make people laugh. Pull request #90, merged on 23 December 2026. |
| `plan/gate-word-2026-12-26` | `e7557c9` | The game master's words as a gate, and the plan's state of 26 December. Pull request #96, merged on 26 December 2026 as `9749903`. |
| `plan/credits-rule-2026-12-26` | `ab4d130` | Rule 10 of the playbook: the line of a drawing or a recording by a person stands in "Credits" of the game's `README.md`. Pull request #97, a draft with the verdict "ready", merged on 3 January directly after the stage build and together with #95. |
| `research/jam-licence-2026-12-26` | `81a24c0` | The evidence class of each statement on the licence of a jam upload: `RESEARCH.md`, card M-1, `README.md`. Pull request #98, merged on 26 December 2026 as `0129b55`. |
| `plan/restart-note-2026-12-26` | `52975ea` | A restart note and a package that survive the loss of a machine: `/checkpoint`, `/jam-ship`, `release-integrator`, the playbook, `SWARM.md`, cards T-17 to T-19. Pull request #100, merged on 26 December 2026 as `d1312e9`. |
| `checkpoint/routine-queue-tools-2026-12-26` | `a3d320a` | The helper scripts of this session, the survey of all checkouts, the trials behind #103, #107 and the repairs after Practice 5, and the models behind the cards G-25 to G-28 and G-33 and behind the plan's row on the game master's words. `routine-queue-tools/README.md` gives each command. It stays out of `main`. |
| `plan/gate-in-use-2026-12-26` | `8d9a8e9` | The gate for a pitch on measured conditions, the owner sees every pitch, the exit tests of Q6 and Q20, the reason why Q5 has no run. Pull request #101, merged on 26 December 2026 as `35f824a`. |
| `research/drill-lessons-2026-12-26` | `217f55a` | The lessons of the pitch drill: what each design card changed, card G-36, the reading of the pitch sheet for one person and for a group, the results of Q6 and the times of Q20. Pull request #103, merged on 26 December 2026 as `54b8478`. |
| `plan/practice-day-lessons-2026-12-26` | `4d16992` | The findings of the practice day "Bless You!" in the routines, the roles, `SWARM.md` and the playbook, the packages Practice 3 to Practice 6 in the plan, one place for the commands of a package. Pull request #107, merged on 26 December 2026 as `ac5909e`. |
| `plan/practice-5-lessons-2026-12-27` | `f7f0bce` | The repairs from the review of pull request #111 and from Practice 5: the scope classifier and `/pr-review` for a pull request to a game branch, the line that sets `TMPDIR`, the pitch step and gate 4 of `/jam-kickoff`, `/jam-keep` on a day without a pair, the briefs of a day in `SWARM.md`, "One lead, one chat" with the note of the day in `/checkpoint`, the plan's rows Practice 4 to Practice 7, cards G-37, G-38 and T-20. Pull request #112, merged on 27 December 2026 as `9cfc7a5`. |
| `design/depth-measurements-2026-12-23` | `abd5ea8` | The scripts and results behind A-32 and A-33. It stays out of `main`. |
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
| `toms_notebook` | `020634b` | Tom's Notebook, version 0.3.1, public since 23 December (pull requests #78 and #81). Its check asks for that version since pull request #111 of 27 December. |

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

## Outside git

Every commit of this session is pushed. The survey of 27 December at 03:00 UTC (`sync-survey.sh`, at the owner's request to have everything in step with the remote) found in every worktree of this machine: no tracked file with a change, no commit that a remote branch lacks, no stash. The next session is opened on `main`, and it writes its findings into this file. These files stand on the machine of this session alone, under the git-ignored folder `.scratch/run5/`:

| What | How a later session gets it |
|---|---|
| The helper scripts and the models | Second copy on branch `checkpoint/routine-queue-tools-2026-12-26` at `a3d320a`: `git fetch origin checkpoint/routine-queue-tools-2026-12-26`, then `git show a3d320a:routine-queue-tools/README.md` |
| The saved texts of the sources behind the cards G-20 to G-35 and M-1 | Read again at the addresses that each card names |
| `gate-in-use-files/dataset/games.csv` | Downloaded again from the dataset that `docs/ggj-2027/RESEARCH.md` names |
| The briefs, classifier outputs and texts of the pull requests | The texts and verdicts stand in the pull requests; the rest is lost with the machine and nothing needs it |

Stop values of the usage in force: no launch above 75% of the 5-hour window, 70% of the week on 31 December, 75% on 8 January, 40% on 22 January. The way to take the reading stands in `docs/ggj-2027/SWARM.md`, "The reading".

## Next steps, in order

1. **Findings of the practice lead** that concern `.claude/`, `CLAUDE.md`, `PLAYBOOK.md` or `SWARM.md`: they arrive through the lead. Each is tried first and then repaired on a new branch from `main`, before the starter workshop names the commit of the day for 2 January.
2. **Confirming reviews** of the pull requests that the other sessions open, as the lead asks for them. The lead merges on "ready". After each merge of a pull request of this session the changed files are read back from the Pages address.
3. **Finished on 23 December**: package Q4, the new pitch step (pull request #76, `1c41705`, 7 of 7 files read back), package Q12, the routines for the hours of a jam site (pull request #77, `2fb9cfd`, 9 of 9 files read back), and the look row and the text row of a wave with the starter's layout check (pull request #82, `9b98d09`, 6 of 6 files read back), and the records of the owner's 3D request with the notebook studio's packages (pull request #84, `f33377e`, 3 of 3 files read back). Rehearsal 2 holds the first wave with these commands. The whole pitch step ran on three themes in the pitch drill of 26 December, package Q6: `docs/ggj-2027/practice-2026-12-26/DRILL.md` at `3ef4a96` on branch `checkpoint/pitch-drill-2-2026-12-26`.
4. **One pull request is open, #97.** After a merge the changed files are read back with `.scratch/run5/readback-wait.sh <merge commit> <main before it>` after `git fetch origin main`.
   - **The gate for a pitch** (pull request #101) and **the restart note and the package** (pull request #100) are merged, and so are the rehearsal desk's lines on the gate and on the pitch sheet (pull requests #99, #104 and #106).
   - **The owner's reading of the nine sentences** on 30 December and the note of 31 December: the sentences remembered and forgotten become one card in `docs/knowledge/game-design.md` on 31 December, for the designer of 2 January, and the plan records whether a sentence that was out was remembered. The titles and states of the nine stand in `WORDS.md` beside the record of the drill. A check-in of this session stands on 31 December at 10:12 UTC.
   - **The licence of a jam upload**, asked for by the lead on 26 December at 09:23 UTC, is merged with pull request #98. The two pages behind the earlier rule stand as text in the git-ignored folder `.scratch/run5/licence-sources/`. Both state the rule in the present tense, so the owner reads the jam's policies page, the licence field of the form and the site's page before choosing on 4 January.
   - **For 3 January** (pull request #97): it is merged directly after the stage build of the starter, once the section "Credits" and step 3 of `src/assets/README.md` there also name the maker's licence, which is with the starter workshop. Then the readback of one file.
   - **The next set of cards**, in one pull request with the card of 31 December: the drafts L-1 to L-4 in `docs/ggj-2027/practice-2026-12-26/lessons.md` on branch `checkpoint/practice-run-bless-you-2026-12-26`; a number on the result screen that does not count what its label says ("Hits 0" after hits); a deciding rule that no screen states before it decides; and the lines on G-21, G-23 and G-24, each of which changed the design record of the practice day (`DAY.md`, "Cards that changed the design record"). Two more drafts come from the cold plays of Practice 4: a first playable in which two careful players score nothing (finding P-2), and a round that punishes the first second (finding P-1). The results of Practice 4 and Practice 5 in the plan and the line on an old usage event (finding P-8) are on `main` since pull request #112.
   - **Practice 4 is done** and its exit test is met: `docs/ggj-2027/practice-2026-12-26/PICK-BY-PLAYING.md` at `77987f4` on branch `checkpoint/pick-by-playing-2026-12-26`. Two sketches side by side passed the full check 37.3 minutes after the first scaffold command, 66.3 minutes after the theme, with 14 points of a 5-hour window. The wording for `/jam-kickoff`, the playbook and row Q20 stands in the record, "Proposed wording", with the lines of `ac5909e`. It enters the files only when the owner decides, by 17 January, that the jam picks by playing. Three things are kept beside it: three builds at the same time are unmeasured, both engineers could read how the first sketch was made, and every pitch that becomes a sketch needs its named change measured before its scaffold.
   - **Practice 5 is done**: `docs/ggj-2027/practice-2026-12-27/DAY.md` and `no-bread-sorry/FINDINGS.md` at `be8ac4c` on branch `checkpoint/practice-run-no-bread-sorry-2026-12-27`. The findings F-2, F-5 to F-8, F-10, F-17, F-19, F-23, F-24 and F-35 and the returned F-14 and F-34 are repaired with pull request #112 where they concern a file of this session, and so are F-1 (what a lead reads) and F-15 (the restart note), by the lead's decision of 27 December: one lead in one chat, with the note of the day. **Practice 7** tries this form on 29 and 30 December, and its findings for the routines come next. Five small differences in `REHEARSAL-2.md` at `161d55b` (lines 66, 68, 70, 213 and 300) are with the lead for the rehearsal desk. The starter of 2 January is `fb3fd7b` (pull requests #108 to #110), unless the starter workshop names a later one after its repairs of F-11, F-27 and F-29.
   - **The reading of the theme** (card G-37): the trial with its texts and answers stands in `routine-queue-tools/trials/theme-cards.md` on the tools branch, `a3d320a`. The next run of the day tries it for the first time with a designer who writes the cards.
   - **Handed to the lead with pull request #89** (cards G-29 to G-31 on joining strangers, merged as `10ee8c0`): the lead has the lines for the rehearsal desk (from G-31, and the one-minute check of G-29 for watcher 2) and for the starter workshop (keys beside the figures behind the title, a steering key that takes a figure from its bot).
   - Step 2 of `/jam-kickoff` names the longer checks of G-21, G-23 and G-24 since pull request #107, because each of the three changed the design record of the practice day. At rehearsal 2 the lead of the day writes down once more which cards changed the `DESIGN.md`, for the cards of 3 to 6 January.
   - The rehearsal desk has the sharper Q7 for `docs/ggj-2027/sheets/pitch-table-questions.md`: "What does the room notice while a player's eyes are busy elsewhere, how many seconds later is the last press that still helps, and which word, beginning with the player's name, does the room call?" In doubt when the danger appears beside the player's own figure, when the word is an order with one right press, or when the watchers can only cheer.
   - Merged on 23 December and read back: the market cards M-4 to M-8 (pull request #85, `9f8a03f`, 1 of 1 file), the art cards A-32 to A-35 with the state of the plan (pull request #86, `4a813d1`, 5 of 5 files), the design cards G-20 to G-24 on a watching room (pull request #87, `6def1cf`, 2 of 2 files), the design cards G-25 to G-28 on a beat that the room fills (pull request #88, `336ae2a`, 3 of 3 files), G-29 to G-31 on joining strangers (pull request #89, `10ee8c0`, 3 of 3 files) and G-32 to G-35 on duels (pull request #90, `45fb452`, 2 of 2 files). The models stand in the git-ignored folders `.scratch/run5/rhythm-sources/models/` (`beat_window.py` and `running_offset.py`, behind G-25 to G-28) and `.scratch/run5/duels-sources/models/` (`feint_duel.py`, behind G-33). This session cannot start the roles `market-scout` and `producer` by name; a general agent takes the role from its file in `.claude/agents/`.
5. **After the rehearsals**: the pair's words as cards by 6 January, the visitors' words as cards by 12 January, and the lessons into the routines from 18 to 20 January. Nothing changes after 22 January.
6. **The studies**: rhythm games (items 7 and 13 of the study list in `docs/knowledge/game-design.md`) are written as G-25 to G-28. Number 6, how a stranger takes a place at the keys, is written as G-29 to G-31. Number 8, the rules of duels that make people laugh or lean in, is written as G-32 to G-35. The pitch drill of 26 December tried the cards G-20 to G-35 for the first time, and `docs/knowledge/game-design.md` says what each one changed (pull request #103). G-36, on the odd plans that a model plays, comes from the drill.
   The usage rule since the reset of 26 December stands in the plan, section "Usage": no launch above 75% of the 5-hour window, the weekly stop values of the plan (70% on 31 December), and a commit and a push after every step.
7. **The owner joins** the owner's site once its page for 2027 is on the jam's list (still unlisted on 23 December; on 15 January the owner chooses between waiting and a site that is listed). The organisers have had the owner's first note with three questions since 22 December, and a follow-up waits for their answer or for 3 January. The owner sends the invitation for 2 January to three people by 24 December, and confirms the jam facts marked "owner to confirm" in `docs/ggj-2027/README.md` and `RESEARCH.md`.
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
- 23 December, the afternoon, several sessions of the owner at work, the 5-hour window with the weekly figure of the lead's model: 66% and 81% at 16:36 UTC, 72% and 82% at 16:44, 75% and 82% at 16:49. The other weekly figure stood at 62% and 63%. From 15:35 to 16:34 UTC this session brought two pull requests from text to readback, with a trial of the pitch step in four launches and seven review passes.
- A call of the lead in its long conversation costs about 2 points of the 5-hour window and about 0.37 points of the weekly figure of the lead's model. An agent on the cheaper model costs about a quarter of a point of the window per minute and nothing of that weekly figure.
- Since 20 December a sub-session on the cheaper model leads the routine queue. Agents carry clock limits in their briefs, work in one checkout each, and hand over to each other through files or commit subjects.

For a jam: narrow briefs that name files and commands, agents on a model that leaves the lead's weekly allowance alone, and a lead that launches and integrates.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

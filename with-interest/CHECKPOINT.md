# Checkpoint — 1 January 2027, 17:17 UTC

Written by the routine-queue session, a standing sub-session of the project's lead session. The session in charge was opened on 28 December 2026 from `main` and from this file; it follows the session of 20 December, which is archived. The owner speaks through the lead (`send_message` to `@parent`), and the 5-hour window is shared by all sessions of the owner.

This file has two parts: what a later routine queue needs to go on, and the state of the game With Interest on this branch. It says what holds now. The history of the merged pull requests up to #116 and the usage readings of 14 to 23 December stand in this file at commit `67a2d29` (`git show 67a2d29:with-interest/CHECKPOINT.md`).

The plan in force is `docs/jam-readiness-2026-12-23/PLAN.md` on `main`. The table of who owns which file is "Who owns what" in `docs/jam-readiness-2026-12-22/PLAN.md`.

## Next steps, in order

**The order in force: the lead's message of 1 January 2027, 16:54 UTC**, two draft pull requests that the lead merges on 3 January, #140 before the other one. The owner's answers of that day: two games go on, Don't You Dare! first and Open After Ten second; every other game rests, Same Potato among them, and nothing is built for a resting game; rehearsal 3 on Don't You Dare! and its public page stay open; testers from outside play the first three rounds without pay; friends stand in public files under a label alone; the four older games leave the public link. The options and reasons stand in `docs/step-back-2027-01-01/REPORT.md`, part 6, at `b373276` on `checkpoint/step-back-2027-01-01`.
- **Job 1, in #140, is ready**: head `1a4bf061` with the verdict "ready" of 1 January as the newest comment. It holds the answers as cards (G-70, G-71, M-14, T-41, T-42), the section "The games that go on" in the plan, the second game of 2 January as Don't You Dare! (the owner: "The cat game"), the next step of the four older handovers, and `CLAUDE.md`. The lead hears of it in the one message for both pull requests.
- **Job 2, a new draft pull request, goes on on 3 January from 03:30 UTC** (the lead's order of 1 January, 17:05 UTC, for the week's usage): its verdict by 15:00 UTC, the lead merges at 15:15 UTC, and one message to the lead covers both pull requests when the second verdict reads "ready". A reminder of this session starts it. Branch `hub/rest-four-games-2027-01-01` from `95a2f113`, pushed head `cedbc85d`, no pull request yet; checkout `.scratch/rest-four`, work folder `.scratch/rest-four-work/`.
  - Done: the dashboard marks the four older games as resting and gives no link to play them (`184796d3`; browser check passed there, 4 groups, 7 static checks, a walk over the site's own links that finds none into `development/`, 650 words on the page with a limit of 650). The documents say the same (`cedbc85d`). Every file under `development/` and every design study is unchanged, and whether these files leave the site is the owner's open question.
  - Open: merge the head of #140 (both branches changed `docs/handover/toms-notebook.md`, line "**Next:**" of 30 December: the text of #140 stays, and the section "The game rests" above it stays too); `CLAUDE.md` ("Branches", "Per game"); `tests/hub/README.md` (the linked preview files are archived builds without a link, and the walk over the site is missing there); one line on the day that they describe in `docs/ui-art-boards-2026-12-03/README.md` and `docs/distinct-worlds-2026-12-03/README.md`, to which the page now links; "no work for now" in `README.md` as on the page; then the checks of `main`, the browser check (`PLAYWRIGHT_MODULE`, `CHROMIUM_PATH`, a new `HUB_EVIDENCE_DIR`), the review, the pull request.
  - For the description, the choices of the `release-integrator` to keep the page within its word limit: "Draft translations.", one "Human observations pending.", "Release approval is pending." and the sentence on a language and device policy left the page; the field `development_preview_label` left the older snapshots in `data/source-manifest.json`; the browser check rejects a resting game without a version.
- For the rehearsal desk, in the same message: `sheets/from-afar.md` (lines 69 to 93), `sheets/laptop-check.md` (line 5) and `sheets/people-readings.md` (line 37) still ask for a play of Tom's Notebook 0.3.1, and `REHEARSAL-2.md` (lines 47, 115, 187, 191, 230, 312 and 318) names Lift Your End! as the second game; the record of 2 January brings it up to date.
- For the lead, in the same message: the count board of Q15 stays in the plan, while the step back wants it out; item 10 of `market.md` takes the study day of 8 January.

**The play of 30 December 2026**, pull request #140. The lead's orders of 1 January 2027, 03:58 and 04:33 UTC; the lead merges it on 3 January. Branch `research/play-of-30-december-2027-01-01` from `534d510`, checkout `.scratch/play-30`, work folder `.scratch/play-30-work/` (`run-checks.sh` runs all checks of `main` there, `quotes.mjs` compares quoted passages with the owner's text).
- The owner's complete words: `jam-readiness-2026-12-22/OWNER-NOTES-2026-12-30-play.md` at `8fb6670` on `ccr-b5f9f96b-8jmijd`. They hold the answer on the nine sentences as well, so the card of point 4 below is written (G-68).
- It holds the play log in `play-notes.md`, the cards G-60 to G-71, A-46 to A-52, M-10 to M-14 and T-37 to T-42, older cards brought up to date, the plan, `CLAUDE.md` with three new lines under the owner's standing instructions, and a dated section at the top of the handovers of the four public games and of Briar & Barter. The description, the verdicts and the scope files lie in the work folder. Eight reviews cover the whole range. The next free card ids are A-53, G-72, M-15 and T-43.
- It stays a draft until the lead asks for the merge. `main` is frozen since 31 December, 20:00 UTC. After the merge: readback, a comment, and the end of the subscription to the pull request.
- To do after 3 January, in the first pull request that touches the task cards: one sentence in `progress_summary` of SH-29, KF-36, TB-28 and TN-17 that points to the log of 30 December, then `python3 scripts/sync-dashboard.py`. The cards stay `blocked_human`.
- Open with the owner; the lead sends the questions together with the second step back: what "or give more clue on the page" means (G-68); where A and B stopped in Lift Your End!; which face is creepy and which title is covered; which reading of feedback from places online comes first (M-11); the session logs of the key 0.
- Study list after this evening: item 10 of `market.md` (places where strangers try small browser games) is set for 8 January, the day of the scout's study of a game in the indie watch. The owner asked for such places, so item 10 takes that day, and the message to the lead on 3 January says so.
- **Hours: the last call of this session ends before 2 January, 08:00 UTC, and none follows on that day.** On 3 January one reminder at 03:30 UTC starts job 2, and one at 15:45 UTC covers the merges and the readbacks.
- The lead's message of 1 January also carries the owner's words on usage: "we should not sacrifice the experience due to the limit of usage". Keepers that write cards of this evening run at the level high.

Set 1 is finished: pull request #119 is on `main` as `0d98781` and was read back on 28 December at 19:07 UTC, 6 of 6 files. The rule on the hours of the run is finished as well: pull request #125 is on `main` as `3d6b060`, directly after #120 of the rehearsal desk (`d21cd67`), and was read back at 19:27 UTC, 6 of 6 files. `templates/game-starter/WAVES.md`, lines 5 and 40, still asks for UTC; it changes with the stage build on 3 January and belongs to the starter workshop.

**Set 2 is finished: #124 and #128 are on `main` and read back.** Practice 6 ended on 29 December at hour 17:44, so `main` takes merges until the freeze for rehearsal 2, which begins on 31 December at 20:00 UTC. Each pull request has its own `/pr-review` and one message to the lead that asks for the merge. The lead merges. This session launches one agent at a time (the lead's word of 29 December, 17:51 UTC).

**The findings of Practice 6 are finished**, the lead's order of 29 December, 17:51 UTC: pull request #130 is on `main` as `692c394` and was read back on 29 December at 18:26 UTC, 15 of 15 files. Branch `plan/practice-6-findings-2026-12-29`, checkout `.scratch/practice-6-findings`.

**The pull request before the freeze is finished**, the lead's orders of 29 December, 22:07, 22:10 and 22:14 UTC, and of 30 December, 03:25 and 04:31 UTC: #135 is on `main` as `f350896` and was read back on 30 December at 04:53 UTC, 15 of 15 files. Branch `plan/people-in-place-of-second-run-2026-12-30`, checkout `.scratch/before-freeze`.- It holds, by the order of 03:25 UTC: the owner's remarks and the step back as cards (G-51 to G-55, A-39, T-28 to T-32, with G-47 and A-6 brought up to date); the art director looks at screenshots of the team's own demos (`.claude/agents/art-director.md`, `CLAUDE.md`, the knowledge base); the lines "The feeling" and "The best plan" and the words of gate 4 in `/jam-kickoff` and in `PLAYBOOK.md`; the second version of Same Potato and the first round of each game in "The pair of 2 January" of the plan.
- The rehearsal desk carries the same set for its own files in pull request #133 (on `main` as `37a3655`): the pitch sheet, the session sheet, the message of the day and `REHEARSAL-2.md`, with file 5 `5-same-potato-2-f8097c2.html`.
- The description, both verdicts and the scope files stand in `.scratch/practice-6/` (`description-freeze.md`, `verdict-freeze-1.md`, `verdict-freeze-2.md`, `scope-final-2.json`), and `run-main-checks.sh` beside them runs all checks of `main` in one call. `tests/test_change_scope.py` needs the history back to 16 December: in a new clone run `git fetch --deepen=300 origin main` first.
- By the orders of 29 December: 5 to 7 January go to turns with people, which the owner arranges; a summary in a night and a second rest get their figures at rehearsal 3; the seven proposals as the lead accepted them; row F-20 with the repair of #131; the sound of both recordings of Practice 6 as not checked; the rule "A watching session watches the lead at night" in `SWARM.md`; the sentence on the values directly after a summary (F-7); the bullet "Jam, the plan" in `CLAUDE.md`.
- By the order of 04:31 UTC: the starter commit for rehearsal 2 is `31681b2` (merge of #134) in `docs/ggj-2027/REHEARSAL-2.md`, in row Q2 of the plan and in the bullet of `CLAUDE.md`. In a fresh clone the scaffold, the install and both checks passed, and standby file 3, `3-sample-31681b2.html`, was made and opened once. "The pair of 2 January" in the plan and the play notes keep `79aa0ff`, the build that the friends played. The look cards A-40 to A-43 come from `docs/look-study-2026-12-30/README.md` on `checkpoint/look-study-shop-2026-12-30`; T-33 is the rule for agents on one machine, T-34 the clock of a sound measurement, and the roles of the playtester and the audio designer carry both.
- Handed to the starter workshop on 30 December, for its list "By 12 January": no screen names the key 0 that saves the session log, and a sentence on the clock of `Tone.Offline` for the head of `tests/sound-render.js`.
- On the word of the lead of 22:14 UTC: `/jam-night`, step 5, says that the lead completes the morning record at its next wake. The rehearsal desk (`session_01AqxdFi5jb3pwuqHxDQ4wiN`) added the two lines for the night of rehearsal 3 to `REHEARSAL-3.md` with pull request #132 (`a1ed7da`).
- The lead's answers of 30 December, 04:52 UTC:
  - The two questions after the second Same Potato ("What was different? Which one do you want to play now?"): no sheet changes. The owner asks both at a play with friends and brings the answers back, and the lead's message of 2 January asks for a note of what the pair says unasked. The answers become cards once the lead has sent them.
  - Rehearsal 3: the lead is ended on purpose once, in the first hour after the owner's "good night", and the watching session opens the takeover. When no new lead stands 45 minutes after the end, the project lead opens one. This goes into the row of rehearsal 3 together with the rehearsal desk, in a pull request after 3 January.
  - The dates of the merge commits: a test on scratch branches, done on 30 December at 04:55 UTC. The merge commit `ce7d1c0` on `checkpoint/utc-merge-test-2026-12-30`, made with `git merge --no-ff` under `TZ=UTC` and pushed, keeps `+00:00` in both dates. **The owner's decision of 30 December: "Keep merging with GitHub".** The three scratch branches stay as they are.
- **Pull request #137 is finished**: it is on `main` as `d3e47bd` and was read back on 30 December at 17:42 UTC, 6 of 6 files. Branch `research/owner-words-2026-12-30`, checkout `.scratch/owner-words`; `.scratch/practice-6/run-owner-words-checks.sh` runs all checks of `main` there in one call. The next change starts from the latest `main` on a new branch. By the lead's orders of 30 December, 17:02, 17:14 and 17:24 UTC it holds:
  - the owner's decision on merges as a line in step 8 of the checklist in `CLAUDE.md`;
  - card A-44 with the owner's word on version 0.3.0 of Open After Ten, "Better, not enough", and that word in A-39, A-41 and A-43. The second look pass on that demo runs in its own session. Its rules go to the starter's looks after the owner's yes.
  - the play with two friends of 29 December: five rows in "Play logs" of `play-notes.md`, the cards G-56 to G-59 and A-45, and lines in G-46, G-49, G-51, G-52, G-54, G-55 and T-28, with the two places of the plan that speak of the second Same Potato and of 5 to 7 January. The owner's words come from both parts of "The owner's play notes" in the lead's `RESTART.md` at `47439dcc` on `ccr-b5f9f96b-8jmijd`.
- **Pull request #139 is finished**: it is on `main` as `534d510` and was read back on 30 December at 20:15 UTC, 9 of 9 files. Branch `plan/second-game-of-2-january-2026-12-30`, checkout `.scratch/second-game`; `.scratch/practice-6/run-second-game-checks.sh` runs all checks of `main` there. It holds the lead's messages of 30 December, 17:42 UTC (two answers of the owner), 18:38 UTC and 19:52 UTC (one finding on the team's craft each):
  - "No, other people": the two friends of 29 December are two other people than the pair of 2 January, which has played on 28 December alone. The play log, G-46, G-49, G-51, G-52, G-54, T-28, row D of the plan and `CLAUDE.md` say so on the branch.
  - The five minutes for a second game on 2 January go to Lift Your End! in version 0.2.1. Row Q14 and "The pair of 2 January" of the plan and `CLAUDE.md` say so, by the session sheet of #138. `docs/ggj-2027/REHEARSAL-2.md` holds the file, the commit and the hash.
  - The rule of `AGENTS.md` that a file is changed with the editing tools alone stands where the lead of a build reads it before the first edit: step 1 of "How work flows" in `CLAUDE.md`, the head of `/jam-wave`, step 2 of `/jam-kickoff` and rule 3 of "Sessions, pages and levels" in `SWARM.md`. Card T-35 holds the case of `mind-the-neighbours`.
  - The evidence that a round can be won is a route played in the real file to its end, with the acts that the screen teaches, once for each kind of round: card T-36, with the case of Truck Street in Lift Your End! 0.2.0 (`FINDINGS.md`, F-13 and F-14, and `TRIES-TRUCK-STREET.md` on `lift-your-end`). A lead of a build reads it in step 3 of `/jam-kickoff` (the engineer's brief and the exit test) and in step 5 of `/jam-wave`; step 4 of `/playtest` holds it for a kind of round that nobody won. The next card on craft is T-37.
- For later work: the next design study of the indie watch takes a recent game of building or tending that players praise for what they keep, and `RV There Yet?` comes after it (item 17 of the study list in `game-design.md`).
- Usage on 1 January, 03:58 UTC: 2% of the 5-hour window, 87% of the week, which starts again on 2 January at 09:00 UTC.
- For the rehearsal desk after 2 January: `REHEARSAL-3.md`, line 210, says "The first run of Practice 6"; the plan knows one run.

1. **Pull request "sessions and plan"**, branch `plan/session-system-2026-12-28`, checkout `.scratch/session-system`.
   - Finished: pull request #128 is on `main` as `9473968` and was read back on 28 December at 20:58 UTC, 15 of 15 files. The scope files and the verdicts of its reviews lie in `.scratch/pr-session-system/`.
   - It holds the table "Who owns what", the rules R11-a to R11-e, the section "Sessions, pages and levels" in `docs/ggj-2027/SWARM.md`, the cards T-22 to T-26, the dates that moved on 28 December (Practice 6, T3, the sheets of rehearsal 3, the closing review of the stage build, the usage section, the chart), and `SHOWING.md`, whose table names sections of files. The dates come from line 91 and the lines after it in the lead's `RESTART.md` on `ccr-b5f9f96b-8jmijd`.
   - It also holds the bullet "How the games were made" in `CLAUDE.md`, card T-27 with the owner's word on the archived town map, T3 as done (#122), the notebook studio's session as closed, the hours of Practice 6 with the freeze of `main` and the usage rule during the run, the proposed card SH-46 (the text for the opening picture of Small Hours), the visitor's evidence in the cards G-39, G-41 and G-42 (`PLAY-SHELF-VISIT-2026-12-28.txt` on `ccr-b5f9f96b-8jmijd`), and pull request #17 as closed without a merge in `data/source-manifest.json`.
   - A new task card changes the number of cards in the root `README.md`, today 127 of 175.
2. **Pull request "lessons from play"**, branch `research/play-lessons-2026-12-28`, checkout `.scratch/play-lessons`.
   - Finished: pull request #124 is on `main` as `f67e5df` and was read back on 28 December at 19:28 UTC, 4 of 4 files.
   - It holds G-39 to G-42 with lines in G-21, G-23, G-24 and G-36, the owner's remark as G-43, the first study of the indie watch (PEAK) as G-44 and G-45, and the lines in `/jam-kickoff`, `.claude/agents/writer-localizer.md` and rule 3 of the playbook.
   - Its three lines for `docs/ggj-2027/sheets/pitch-table-questions.md` are on `main` since pull request #126 of the rehearsal desk: "The press of a newcomer", row E1 and "A rule with more than one price".
3. **The play log of 28 December**, the lead's order of 29 December, 16:52 UTC, branch `research/first-play-with-friends-2026-12-29`, checkout `.scratch/play-log`, scope files, description and verdicts in `.scratch/pr-play-log/`.
   - It holds the owner's words on a play with friends ("Play logs" in `play-notes.md`), the cards G-46 to G-49 and M-9, and in the plan and `CLAUDE.md`: the count board in Q15 (4 to 8 January), the video call for one friend from afar in Q16, the condition for new feature packages as met, and what of the sitting at the laptop is still open. The two games are the starter's sample at `79aa0ff` (8 rounds) and Same Potato at `6742fce` (5 rounds, for two players only).
   - It also holds "The pair of 2 January" in the plan (the same two friends come to rehearsal 2, with the labels for gate 3, M1, M2, the choice and file 3), the owner's own round of Tom's Notebook 0.3.1 as card G-50 with a section in that game's handover, and the owner's description of the friend's word on sound in G-49.
   - Finished: pull request #129 is on `main` as `3e72fd5` and was read back on 29 December at 18:12 UTC, 10 of 10 files.
   - For the rehearsal desk, sent to the lead: "until a person other than the owner has played the game" in `REHEARSAL-2.md` line 189 and `sheets/people-readings.md` line 48 means the game of 2 January, while rule 5 of the plan reads the condition as met; the change belongs to 3 January. `sheets/pitch-table-questions.md` line 3 says that people have played no build of this project yet.
   - Also for the rehearsal desk, after 2 January: `REHEARSAL-2.md` line 247 says of Same Potato that nobody has played it. Line 137 says that gate 3 stays testable with the sample; for the pair of 2 January the plan's line holds ahead of it.
   - The files of 2 January stay as they are. After that day, for package Q19: the changes that G-46, G-47 and M-9 name for `/jam-kickoff` and `sheets/submission.md`.
   - 4 to 8 January: the starter workshop builds the count board. 5 January: the rehearsal desk writes the video call into its sheets.
4. **The card from the nine sentences** is G-68, and the plan records the answer in row Q6: none was remembered. The lead gives the card to the designer of 2 January before the seeds.
5. **For the routines, 18 to 20 January (package Q19)**: the cards of 28 to 30 December that name a change of a routine, found with `grep -n "Q19" docs/knowledge/*.md` on `research/play-of-30-december-2027-01-01`.
6. **3 January**: pull request #97 (rule 10 of the playbook) is merged by the lead directly after the stage build (#105) and #95, once "Credits" and step 3 of `src/assets/README.md` name the maker's licence. This session then reads one file back. The starter workshop's verdicts on the three are due by 12:00 UTC of that day, and the reminder of this session for 3 January, 15:45 UTC (`trig_01LqjcbjXjeWeUMA9z5rxRpk`), holds the list of the day.
7. **The indie watch**, from the owner's remark of 28 December, until 22 January: two studies a week, on Tuesday and Friday, each of one recent indie or jam game that players praised. The keeper changes in turn: game design, look, market. At most five cards, each tied to a change in the pitch step, the look files or the gates. The first study (PEAK) is done. The next ones follow a reminder of this session at 11:23 UTC: 5 January `art-director`, 8 January `market-scout`, 12 January `game-master`, 15 January `art-director`, 19 January `market-scout`. After the last one the reminder is deleted.
8. **After the rehearsals**: the pair's words as cards by 6 January, the visitors' words as cards two days after the visitors' part of rehearsal 3 (10 or 17 January), the lessons into the routines from 18 to 20 January. Nothing changes after 22 January.
9. **By 17 January**, when the owner decides that the jam picks by playing: the wording for `/jam-kickoff`, the playbook and row Q20 stands in `PICK-BY-PLAYING.md`, "Proposed wording", at `77987f4` on `checkpoint/pick-by-playing-2026-12-26`.
10. **At the next run of the day**: the lead of the day writes down which cards changed the `DESIGN.md`, and card G-37 (the reading of the theme) is tried with a designer who writes the cards. Its first trial stands in `routine-queue-tools/trials/theme-cards.md` at `a3d320a`.

After each merge of a pull request of this session the changed files are read back from the Pages address with the script `routine-queue-tools/readback-wait.sh <merge commit> <main before it>` of branch `checkpoint/routine-queue-tools-2026-12-26` (`a3d320a`): `git worktree add --detach .scratch/tools a3d320a`, `git fetch origin main`, then run it from the root of the main checkout.

The repository's automatic reviewer: its state read "failed", by its own usage limit, on every pull request from #53 to #118, and reads "completed" from #119 on (the lead's message of 28 December, 21:05 UTC). The lead's merge scripts read this state for the head commit before each merge. On #128 it finished without a finding.

## What this session owns

`CLAUDE.md`, `.claude/`, all of `docs/knowledge/` (each file's cards are written by its keeper, launched by this session), `docs/ggj-2027/README.md`, `RESEARCH.md`, `PLAYBOOK.md` and `SWARM.md`, both plans (`docs/jam-readiness-2026-12-22/PLAN.md` and `docs/jam-readiness-2026-12-23/PLAN.md`) and this file. It confirms the reviews that the lead asks for. The other sessions and their files stand in the table "Who owns what".

Rules of the lead for this session, in force since 28 December, 18:58 UTC: no agent from 75% of the 5-hour window, at most two agents at a time, a commit and a push after every step, this note after every finished step, no merge by this session, one message of at most ten lines per merge request. The level follows the work: judgement at the session's own level, a study or a record at the middle level.

## Branches of this session and of open work

| Branch | Remote commit | State |
|---|---|---|
| `main` | `534d510` | Holds every pull request up to #139 except the open ones: #95, #97 and #105. Frozen from 31 December, 20:00 UTC, until the lead opens it again on 3 January. |
| `research/play-of-30-december-2027-01-01` | `95a2f11` | The play of 30 December: the log, its cards, the lines of the plan and of `CLAUDE.md`, and a section in five handovers. Pull request #140, a draft until 3 January. |
| `with-interest` | the commit that holds this file | The borrow rule, the tuning in force, the feel pass, and records that agree with `src/tuning.js`. |
| `research/first-play-with-friends-2026-12-29` | `44e25e6` | The play log of 28 December, the owner's own round of 29 December, their cards and the plan's lines. Pull request #129, merged on 29 December as `3e72fd5`. |
| `plan/people-in-place-of-second-run-2026-12-30` | `26c1e27` | The pull request before the freeze, #135, merged on 30 December as `f350896`. |
| `plan/practice-6-findings-2026-12-29` | `19cb3e7` | The findings of Practice 6 in the plan and the routines. Pull request #130, merged on 29 December as `692c394`. |
| `checkpoint/practice-run-out-you-go-2026-12-29` | `09379cd` | Practice 6, first run: the game Out You Go! and the records of the lead. It stays out of `main`, as the two branches of the watcher (`0376a7b`) and the stand-in (`5d8adaa`) do. |
| `plan/hours-of-the-run-2026-12-28` | `2e8a966` | Pull request #125, merged on 28 December as `3d6b060`. |
| `plan/session-system-2026-12-28` | `b9e027d` | Set 2, sessions and plan. Pull request #128, merged on 28 December as `9473968`. |
| `research/play-lessons-2026-12-28` | `420e50a` | Set 2, lessons from play. Pull request #124, merged on 28 December as `f67e5df`. |
| `plan/note-in-utc-2026-12-28` | `244e9cd` | Pull request #119, merged on 28 December as `0d98781`. |
| `plan/credits-rule-2026-12-26` | `ce0ea6e` | Pull request #97, a draft with the verdict "ready"; merged on 3 January. |
| `checkpoint/routine-queue-tools-2026-12-26` | `fd5c7b0` | The helper scripts, the trials and the models of the routine queue. `routine-queue-tools/README.md` gives each command. It stays out of `main`. |
| `design/depth-measurements-2026-12-23` | `abd5ea8` | The scripts and results behind the art cards A-32 and A-33. It stays out of `main`. |
| `ccr-b5f9f96b-8jmijd` | moves with every record | The lead's records, folder `jam-readiness-2026-12-22/`. |
| `memorable-moments-game` | `a41c0b1` | Small Hours 0.4.0. |
| `vivid-2.5d-photo-game` | `e23ca57` | Keeper's Frame 0.4.0. KF-48 is repaired in part; KF-49 waits on a fluent reader. |
| `the-thirteenth-bell` | `9e87e12` | The Thirteenth Bell 0.5.0. |
| `toms_notebook` | `6e652b9` | Tom's Notebook 0.3.1. Its restart note, `game/docs/RESTART.md`, holds the state of 28 December. |

The starter of rehearsal 2 is `79aa0ff` (pull request #117).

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
- 22 December 2026, 07:58 UTC: the owner chose the jam site. Every file calls it "the owner's site"; its name, its city, its address, its time zone and its timetable stay out. The owner has still to register. The site decides its awards after demos on a large screen on the last day.
- 22 December 2026, 08:12 UTC, the look of the jam game: "I would like to pick 2,3,7,8,9 from twelve jam look provided by the subsession named indiaGames look studio."
- 22 December 2026, to the routine-queue session: "If something confusing, discuss with the father session instead of solving by yourself". The father session is the lead session.
- 22 December 2026, the four starting points for a look, the look families and the rule tricks by genre: the exact words are in `docs/knowledge/play-notes.md`.
- 28 December 2026, 3D in Tom's Notebook: "Park 3D until after the jam".
- 28 December 2026, the rules for a day with fewer players (R11-a to R11-e): "Send the yes".
- 28 December 2026, the sessions: "There are so many sub session left on my screen, keep clean and organized persistent session while merging/swiping the useless one."
- 28 December 2026, the pages: "The created artifact should be managed as well, same requirement of the sub session".
- 28 December 2026, the levels: "Also allocate the expert level smartly and be lean on the edging techniques for self improvement, so do I".
- 28 December 2026, usage: "Now then the subscription plan has been updated, move on ahead".
- 28 December 2026, Practice 6 and the study of indie makers: "Go ahead with the run, show me the play shelf when ready: swarm it, crush it and then win it. Never overestimate the creation from indie game designers and watch out, learn from those frequently". The lead reads the last sentence as "never underestimate"; the owner knows this reading.

- 29 December 2026, on a play with friends the evening before: the complete words stand in `docs/knowledge/play-notes.md`, "Play logs", on `research/first-play-with-friends-2026-12-29`.
- 29 December 2026, on Tom's Notebook 0.3.1 and on the sound of Same Potato: the complete words stand in the same place.
- 29 December 2026: yes to one friend from afar who watches both demos of rehearsal 3 through a video call.

- 30 December 2026, merges: "Keep merging with GitHub".
- 1 January 2027, on the play of 30 December: the complete words stand in `docs/knowledge/play-notes.md`, "The evening of 30 December 2026", on `research/play-of-30-december-2027-01-01`. Two of them stand as lines of `CLAUDE.md` there: the three questions for every pitch and every keep, and the quality of what a player meets.

The words from 28 December on reached this session through the lead's records and messages.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

## The game With Interest

Done, with the check that shows it:

- **Checked on `467526e` on 22 December 2026**: `npm run check` passed with 12 unit tests and 24 browser checks. Automated engineering evidence by an agent.
- **Tuning in force** (`src/tuning.js`, since `6827bf1` of 15 December): loan time 2 s, mote score during a loan × 1.5, interest step 105, lender speed maximum 530, shade base speed 110. `DESIGN.md`, `README.md` and the comment in `src/rules.js` state these values.
- **Bots table** (in `DESIGN.md`, measured on 15 December with the tuning in force): always borrowing wins outright, score 1000.0 against 603.3, and both policies survive 45.0 seconds on all three seeds. Four runs on the same rules and seeds keep the order, with a ratio between 1.18 and 1.78. Every change that the design record names for this reading is in the build.
- **Feel pass on `b20f826`**: the lender's new speed rises as a number when a loan ends, each mark is a larger disc, a marked lender draws a trail, the last second of a loan turns the ring red-pink with four ticks, and borrowing, repaying and a refused press each have their own sound. The listening checklist is the table `LOAN_SOUNDS` in `src/sounds.js`.
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, private to the owner.

Open:

- No person has played this build, listened to a sound or looked at the marks. The owner plays the page and answers two questions: is the borrow verb worth building on, and is it fun. The next number of the tuning is chosen after that.
- The bot's full round ends in different ways from run to run (time up, or caught); the browser suite passes with either. Repeated bot tables on the same seeds differ in size and agree in order.

Rehearsal clock: the pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

## Open with people, for all games

- No person has looked at a look built from the owner's picks, listened to the sounds of the sprint, or read the new ja and zh-Hans lines. The owner looks, listens and tries on a phone by the list in the description of pull request #51.
- KF-48's target of 50 ms needs a physical GPU; headless software WebGL measured 50 to 150 ms.
- The owner plays the play list in `docs/knowledge/play-notes.md` with three sentences per game.
- The two pages behind the licence rule of a jam upload state it in the present tense, so the owner reads the jam's policies page, the licence field of the form and the site's page before choosing on 4 January.

## Outside git

Every commit of this session is pushed. The checkouts, briefs, classifier outputs and texts under the git-ignored folder `.scratch/` are lost with the machine; the texts and verdicts of the pull requests stand on GitHub, and nothing else there is needed. The sources behind the cards are read again at the addresses that each card names.

## Usage

- The reading: `list_events` on the own session, kind `rate_limit_event`, limit 100 ("The reading" in `docs/ggj-2027/SWARM.md`). The week ends on 2 January at 09:00 UTC.
- 28 December, after the change of the owner's plan: 18:58 UTC 7% of the 5-hour window and 2% of the week; 19:07 UTC 15% and 4%, with several sessions of the owner at work. In between this session ran one keeper (265,000 tokens in five minutes).
- 29 December: 16:52 UTC 7% of the 5-hour window and 62% of the week; 17:05 UTC 9% and 63%, with Practice 6 at work. In between this session ran two keepers at the middle level and two reviewers, one after the other (593,000 tokens). 17:19 UTC 11% and 63%, after one audio designer and one reviewer (327,000 tokens). 17:33 UTC 14% and 64%, after two reviewers (328,000 tokens); a third reviewer followed (129,000 tokens). 18:09 UTC 23% and 67%, without an agent of this session in between.
- For a jam: narrow briefs that name files and commands, clock limits in the briefs, one checkout for each agent, and a lead that launches and integrates.

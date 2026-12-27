# Jam readiness: plan of 23 December 2026

The plan from 23 December 2026 to the jam week of Global Game Jam 2027. It follows the [plan of 22 December](../jam-readiness-2026-12-22/PLAN.md), whose packages up to rehearsal 2 reached `main` on 22 and 23 December, except P10 and P12, which continue here.

The lead joined it from two ground sheets, four plans, two judgements and a critic, all written by agents on 23 December. One ground sheet is [`SHOWING.md`](SHOWING.md): what is known about showings on a large screen, from 32 sources read in full. The other measured the starter for a demo day. No source and no measurement links a package below to an award, and no person has played a game for two made by this team. Each reason below carries its evidence class.

## From the owner

- 22 December 2026: "Ignore the limit cause I have a full rest, focus on the target: winning the game!"
- 22 December 2026: "Maybe you should assign more tasks to the subsession … instead of running all by your self. Make sure all sub session have a clear mindset of its own work and context"
- 23 December 2026: "What's going on now, seems all stopped here"
- 23 December 2026: "Keep going, show me the plan board when ready"
- 23 December 2026, with a link to a page that shows a journal as a physical notebook: "I think we could add more 3D art design to our games to boost the real world user engagement, especially for the toms notebook, take it into consideration. As for the weekly limit, ignore it and continue to push forward with well recorded in jam board, cause I am worried about the reaction to the game due to the big gang of ai made games in steam"

## What decides the award, as the plan sees it

| | Reason | Evidence |
|---|---|---|
| A | Who votes decides which game wins, and only the owner's site can say who votes. | Sources read in full: all jammers voted at three events, a jury decided at three, two used both, and a jury may form its view at the tables before the stage ([`SHOWING.md`](SHOWING.md), findings 1 and 2). The owner's site has not said which. |
| B | The idea is what a voter repeats, and nobody from outside the team has judged an idea of it. | There is no evidence from people outside the team yet. An agent's check of 22 December named a change for eight of nine practice pitches and called one "weak". What such a word says about an award or about people is unknown (Q5). |
| C | The award is decided in about two minutes on a large screen. | The owner's site shows the games on a large screen on its last day and gives its awards afterwards (as reported on 22 December; the site confirms the hours through Q1). Measurement of this project: the starter's smallest text is 28 of a picture 720 high, and after two seconds one press of Space, Enter, the pointer or a gamepad button wipes the winner and the name. |
| D | People have to enjoy the game, and no person has played a game for two of this team. | There is no evidence yet. |
| E | The entry has to exist: finished, linked and uploaded with hours to spare. | Measurement of this project: in the practice run of 22 December the five steps with full figures took 155 of 375 planned minutes. The practice day of 23 December took 41 minutes for the draw with three pitches, 21 for a night of three items and 29 for the package with its review. On 26 December three checked pitches took 22 to 29 minutes on four themes, a full round that passes the full check stood 89 minutes after the theme, and the package was ready 9 minutes after the frozen commit. A whole night, the play link and the upload have no figure. Every figure comes from a run without people. |
| F | One human touch can carry an award for a craft. | Inference from two accounts in [`SHOWING.md`](SHOWING.md), finding 10: a completeness award for a team that recorded its own voices, and art winners praised for work without AI. |

Two people at one device stays the team's own choice for rehearsal 2, made because the starter holds two seats and two people are invited. Awarded entries of 2024 to 2026 mention several players more often than their length predicts (6 of 29 against 1.9 expected, an agent's count on the entry dataset, kept in the working files of the lead's session), and that count includes games for up to four and one online game.

## Packages

Sessions and their files are those of the plan of 22 December, with two more, both opened from `main` on 23 December. The **practice lead** runs practice days and drills on checkpoint branches that are never merged. The **notebook studio** owns `game/` on the branch `toms_notebook`, and its packages T1 to T8 stand in a section of their own below. A working branch that has no name here is named by its session on its first day, by the naming rule.

The lead added Practice 3 to Practice 6 on 26 December and Practice 7 on 27 December. The practice day of Q3, the recovery and the drill of Q6 were done by then, and a brief cost about a quarter of its planned figure: 1.7 points of a 5-hour window against 7 on a day with 25 briefs.

| Id | What | Session | Branch | First day | Last day | Passes when | Serves |
|---|---|---|---|---|---|---|---|
| Q1 | The questions to the organisers of the owner's site, and joining it. The owner's first note of 22 December asks who decides the awards and what they are judged on, which hours count as a team's working time, and whether the site has its own rule on AI tools. A follow-up holds six practical questions. The answers are kept on one page with their dates. | Rehearsal desk writes, the owner sends | `plan/stage-sheets-2026-12-23` | 22 December | The follow-up goes out with the first answer, at the latest on 3 January; the page closes on 8 January; the choice below on 15 January | The owner has joined the site once its page for 2027 is on the jam's list. When it is still unlisted on 15 January, the owner chooses between waiting and a site that is listed. On 8 January an open answer on who decides or on which hours count means one sentence for a telephone call. | A, E |
| Q2 | P12: the three repairs from the practice run, one free place for a reading from the owner's laptop, one named commit for 2 January. | Starter workshop | `fix/starter-day-repairs-2026-12-22` | 23 December | The commit is named: `fb3fd7b`, with the repairs from Practice 3, in `REHEARSAL-2.md` since 26 December (pull requests #108 and #109). A repair that the readings from the laptop ask for gives a new commit by 31 December. | In a fresh clone the scaffold, the install, the quick check and the full check pass, and the commit stands in `REHEARSAL-2.md`. | E |
| Q3 | A second practice day from `main` with the real routines, cut to the steps without a figure: the draw with three pitches, one wave of two rows, one night of three items, the package, and a recovery by a new session. The minutes of each step and the findings F-1 to F-32 stand on the branch, in `docs/ggj-2027/practice-2026-12-23/LOG.md` and `lovely-neighbours/FINDINGS.md`. | Practice lead | `checkpoint/practice-run-lovely-neighbours-2026-12-23` | 23 December | The practice day is done since 23 December; the recovery by a new session is done since 26 December, 15.7 minutes from its first command to the package made again | One table with the minutes of each step. The unzipped file plays a full round from its file address by real keys. A fresh clone passes the full check. | E |
| Q4 | A new pitch step in `/jam-kickoff`: eight seeds of two lines, three pitches, three numbers from the designer, the stage questions of the pitch sheet, one repair, and a second `game-master` with no earlier verdict in its context. | Routine queue; the rehearsal desk brought the sheet | `plan/pitch-step-2026-12-23` | 23 December | Done on 23 December, pull request #76 | A `game-designer` with a fresh context and the routine alone returns eight seeds and three pitches with every number, on the theme "Ritual", within 45 minutes. | B, C |
| Q5 | What the words of the game master on a pitch may decide: "strong", "repairable", "weak". | Lead | none: a decision in this plan | 26 December | Decided on 26 December | No exit test counts "strong". The gate of `/jam-kickoff` rests on the measured conditions of the pitch sheet and on a second verdict above "weak", and the owner sees every pitch and picks any of them. The reasons stand in the row "What the game master's words decide" under "Decisions". | B |
| Q6 | The second pitch drill: nine pitches on "Roots", "Waves" and "Lost and Found" through Q4. One of three uses a rule trick of the owner, day and night at least once; one of three comes from outside the owner's taste and may be of another shape than two at one device. The drill also tries the design cards G-20 to G-35 for the first time. The final sentences of all nine pitches stand in one file for the owner's reading of 30 December, and their words in a second. | Practice lead | `checkpoint/pitch-drill-2-2026-12-26` | 26 December | Done on 26 December, record at `3ef4a96` in `docs/ggj-2027/practice-2026-12-26/DRILL.md`. Three checked pitches stood after 24.3, 22.5 and 21.7 minutes, and each theme met the test with at least one pitch for two. Seven of the nine pitches passed the gate after the repair, and the other two after one further change with its reading. The whole drill took 89 minutes and 8 points of the week, the work of every other session included. | Each of the three themes gives, within 45 minutes and before the owner's pick, at least one pitch whose final text keeps its limits, meets the four conditions of Q5 and passes E1 with every cell measured, and whose second verdict is above "weak". This test measures the time and whether a rule can be built, and gives no evidence on the quality of the ideas. | B |
| Q7 | The stage build of the starter, in this order: a way to the title from pause and result; full screen and sound by one key; a result that stays until one named key in the large-screen setting; start, pause, resume and return by gamepad; no text under 32, clock, score and winner at 48, the name on the result as large as on the title; no mouse pointer; a waiting "Ready" that clears itself; play on the title by the bot policies. | Starter workshop | `plan/starter-demo-build-2026-12-23` | 23 December | Built on 23 December, repaired after its review at `713f7c3`, and in review again on 26 December; merged on 3 January, after rehearsal 2 | By real keys: twenty presses of Space and Enter leave the result in place; pause and result reach a title with both seats free; the sizes read from the text objects are met at 1024 by 768 and at 1920 by 1080. Two physical gamepads are tried by the owner by 10 January. | C |
| Q8 | The decisive act made large: three named strengths of impact in `src/feel.js`, the strongest for the decisive act and the end alone; music that rises in the last ten seconds; a command that prints for each bot round the second of the opening act between the players and of the last change of the lead. | Starter workshop | the branch of Q7 | 23 December | Built on 23 December; merged with Q7 on 3 January | By real keys the strongest impact appears for its two events and no other. The owner's ear and eye answer on 10 January. | C |
| Q9 | A door for a drawing and a voice: a picture file and a sound file in one folder of the game enter the one file, each with a line under "Credits" in the game's `README.md`. | Starter workshop | the branch of Q7 | 23 December | Built on 23 December; merged with Q7 on 3 January | With one drawing and one recorded sound the file shows the drawing at its pixel size, plays the recording and sends no request. | F |
| Q10 | The stage sheets: adapters, the site's own computer and a recording for a failed demo in the booth sheet; the three numbers and the stage questions in the pitch sheet; a second game and a question a day later in the sheet for 2 January; the last code change two hours before the demo and a spoken line on what existed before the first hour in the card of the demo. | Rehearsal desk | `plan/stage-sheets-2026-12-23` | 23 December | 28 December; the pitch sheet by 26 December | A timed reading of the sheet for 2 January stays within the 45 minutes that the invitation promises. | C, D |
| Q11 | From freeze to a play link, and an answer for each failure on stage: the stage page with the two minutes by seconds, the bag list, a film of one full round on a stick, a package script that stops without a `LICENSE`, the text of every form field in one file, what a lone visitor finds at the play link. | Rehearsal desk | `plan/round-recording-2026-12-23`, `plan/last-day-package-2026-12-23` | 23 December | Done on 23 December, pull requests #79 and #83 | On the game of 2 January the package is complete within 20 minutes of the frozen commit and 60 with its review. On Same Potato it took 15.2 minutes on 23 December (automated demo QA, `REHEARSAL-3.md`). The film opens from the stick with the network off. | C, E |
| Q12 | The routines for the site's hours: a night that goes on after a usage reset; a stop that saves every row; the last day counted back from "uploads open" and "demos start"; `/jam-ship` ends with the demo before a room; no work on the theme between its reveal and the site's first hour. | Routine queue | `plan/site-hours-2026-12-23` | 23 December | Done on 23 December, pull request #77 | For ten clock times of the lead's choice an agent with the schedule alone names what has to exist, ten of ten. Every command and path named in `.claude/` exists. | E |
| Q13 | The two looks on a projected picture: Slant and House lights measured under stray light at the sizes of Q7, in three languages, and changed where a text or a figure washes out. The words of both looks are on `main` since 23 December (pull request #80), ahead of the stage build, whose look check needs their values. The second reading at 0, 5% and 10% follows once the stage build is on `main`. | Look studio | `design/looks-large-screen-2026-12-23` | 23 December | 7 January | Under a veil of 10% of white each player reaches 3 to 1, and clock, score and winner 4.5 to 1. The model is an assumption; a watcher's reading on 10 January is the evidence. | C |
| Q14 | Rehearsal 2: a pair plays the game of the day cold; after the gate results the pair plays Same Potato for five minutes and each writes which of the two they would show a friend; a day later each is asked for the name and what they remember. The answers become cards by 6 January. The preparation holds a draft of the message to the owner for 2 January, a cold reading of the owner's sheet at ten clock times, and the day with one guest or none. | A lead session opened that day from `main`; rehearsal desk for the preparation and the record; routine queue for the cards | the game's branch; `plan/rehearsal-2-day-2026-12-24` for the preparation | The preparation is done since 26 December, pull request #93; 2 January for the day | 6 January | A full round and a restart by two people with no help. M1 to M14 are filled in or marked unknown. Both choices and the next day's answers stand in exact words. | D |
| Q15 | At most four repairs that the pair names, and the stage build carried by hand into the game of rehearsal 3, because `scripts/new-game.sh` copies the starter once. | Starter workshop, also as the one writer on the game's branch | | 4 January | 8 January | Each repair has a check that fails on the commit the pair played. The key checks of Q7 pass on the game itself. One commit is named for 9 January by the evening of the 8th. | C, D |
| Q16 | Rehearsal 3 on the clock of a last day, counted from the demos: the link two and a half hours before, the last change two hours before, the practice upload one hour before. Two demos: two newcomers, then one newcomer beside a practised player. One trouble is caused on purpose. Visitors write what happened, the name and their vote, and get one question a day later. | Rehearsal desk for the sheets, 5 to 7 January; the lead for the days; routine queue for the cards | the game's branch | 5 January | 12 January | The link serves the package's bytes two hours before the demos. The practice upload is done within a quarter of an hour. Each demo takes 105 seconds or less from its opening word to its closing word. Seven cards and the answers of 11 January stand in exact words. | C, D, E |
| Q17 | At most four repairs, each named by a visitor's reading. | Starter workshop | | 11 January | 15 January | Each has a check that fails on the commit the visitors played. | D |
| Q18 | The last-day drill: one known defect goes from its report to a new link that is read back and played. | Practice lead | a checkpoint branch | 13 January | 14 January | 60 minutes or less. | E |
| Q19 | Prep Week: the lessons of the rehearsals and the answers of the site go into the starter, the routines and the sheets. One commit is named for the jam on 21 January. | Starter workshop, routine queue, rehearsal desk | | 18 January | 21 January | A fresh clone passes both checks on 21 January. No later commit changes the starter, `.claude/`, the playbook or the sheets. | E |
| Q20 | The opening drill on two past themes: from the draw to two plain rounds. | Practice lead | a checkpoint branch | 20 January | 20 January | 180 minutes or less, and for each theme, within 45 minutes and before the pick, at least one pitch that meets the condition of Q6. What is measured so far gives about 135 to 160 minutes for two themes one after the other, without the owner's pick, which has up to 10 minutes for each theme: up to 24.3 minutes for a theme in the drill of Q6, 37.2 with two further changes and their readings, and 43 minutes from the pick to a full round that passes the full check in the practice run of 22 December ([`REHEARSAL-2.md`](../ggj-2027/REHEARSAL-2.md)). This test measures the time and whether a rule can be built, and gives no evidence on the quality of the ideas. | B, E |
| Practice 3 | The day of 2 January run without people on the past theme "Transmission". The owner cannot be reached, and bots and an agent that plays cold sit in the pair's place. The game of the day is "Bless You!" | Practice lead | `checkpoint/practice-run-bless-you-2026-12-26` | 26 December | Done on 26 December, record at `c9bc18b` in `docs/ggj-2027/practice-2026-12-26/DAY.md` and `bless-you/FINDINGS.md`: 36 findings, each with its owner. The repairs are on `main` since the same evening, pull requests #106 to #109. | The minutes of each row stand beside the clock of the day, and each finding has its owner. | D, E |
| Practice 4 | Pick by playing. The two other pitches of "Transmission" are built side by side to the depth of gate 4, two plain rounds each, so that three sketches stand where the day has one. | Practice lead | `checkpoint/pick-by-playing-2026-12-26` | 26 December | Done on 26 December, record at `77987f4` in `docs/ggj-2027/practice-2026-12-26/PICK-BY-PLAYING.md`. The exit test is met: both new sketches passed the full check 37.3 minutes after their scaffold began, which is 66.3 minutes after the theme with the 29 minutes of the pitches, and pitches and sketches together took 35 points of a 5-hour window. The owner's play of the three is open, and three builds at the same time are unmeasured. | Three sketches pass the full check, each within 120 minutes of the theme, and all of it within 45 points of one 5-hour window. When this is met, the owner plays the three with a second person after 31 December and decides whether the jam picks by playing. A "no" at gate 4 then costs no new build, because the pitch ranked next already plays. | B, D |
| Practice 5 | The day of 2 January run again on the repaired files, with the owner's less common answers ("Pick 2, next 3", then "Gate 4: no"), one planned change of lead by `/checkpoint`, and the standby rule used once. | Practice lead | `checkpoint/practice-run-no-bread-sorry-2026-12-27` | 27 December | Done on 27 December, record at `be8ac4c` in `docs/ggj-2027/practice-2026-12-27/DAY.md` and `no-bread-sorry/FINDINGS.md`. The exit test is missed by three. Of the 36 findings of Practice 3, 27 hold in use, 6 were not reached and 3 returned: F-7, the minutes of the full check (rehearsal desk, starter workshop), F-14, the count of the briefs (rehearsal desk, routine queue), and F-34, the words that count for the theme (rehearsal desk, routine queue). 37 findings are new, each with its owner. The day took 383 minutes from the draw, of which 101 were a pause for the usage limit, against 565 in the plan. The three pitches stood after 34 minutes, and the second game was playable 35 minutes after its start. The day needed three leads. The repairs are ready by 29 December, 12:00 UTC, for Practice 7. | No finding of Practice 3 returns. Each new finding has its owner, and its repair is on `main` by 31 December, 20:00 UTC. | D, E |
| Practice 7 | The day of 2 January once more, on the merged repairs: one lead in one chat, in a session whose context holds 400,000 tokens, from the draw to the package, with a "no" at gate 4. The lead decided this form on 27 December: one lead and no planned change (card T-20 in [`team-craft.md`](../knowledge/team-craft.md)). The brief answers ahead what only a practice without people leaves open: numbers 6 and 10 of the first list of places in Practice 5, and numbers 5 to 8 of the second. | Practice lead | a checkpoint branch | 29 December | 30 December | The day ends in the chat in which it began. Each automatic summary is recorded with its seconds and with the first five things the lead did after it. Before gate 4, after the second build and before the files of hour 7 a reader who has not seen the day answers the 22 places of Practice 5 from `CHECKPOINT.md` and the files, and none of them stops the day. The lead's reading at the pick is below 210,000 tokens. | D, E |
| Practice 6 | The 48 hours of [`PLAYBOOK.md`](../ggj-2027/PLAYBOOK.md) run without people from the theme to the package, by one lead in one chat, with the night routine carried out. Three tests stand in the run: an automatic summary in the night, a lead that stops on purpose, and a night watcher. The watcher is a second session that is woken every hour and builds nothing. It compares the head of the game's branch and the lead's status with the hour before, writes to the lead when neither has moved, and opens a new lead from `CHECKPOINT.md` when the next hour is silent as well. | Practice lead | a checkpoint branch | 5 January | 7 January | A package from a frozen commit, a record of each summary and of the takeover with what it lost, and each finding with its owner. The repairs are on `main` by 12 January, before the last-day drill of Q18. | E |

```mermaid
gantt
    title Plan of 23 December 2026
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Owner
    Invitation for 2 January :2026-12-23, 2d
    One sitting with a second person :2026-12-23, 6d
    Answer to the live sample :2026-12-23, 7d
    Pitch sentences, rehearsal 2, the day after :2026-12-30, 5d
    Follow-up to the site at the latest :2027-01-03, 1d
    Three sketches of Practice 4 :2027-01-03, 15d
    Invite seven, a screen, a licence :2027-01-04, 1d
    Rehearsal 3 :2027-01-09, 3d
    Choice of a site if ours is unlisted :2027-01-15, 1d
    Clock page and bag list, then the theme :2027-01-19, 6d
    Jam week :2027-01-25, 7d
    section Lead
    Q5 what the words decide :done, 2026-12-26, 1d
    Q14 rehearsal 2 :2027-01-02, 2d
    Q16 rehearsal 3 :2027-01-09, 3d
    section Practice lead
    Q3 practice day :done, 2026-12-23, 1d
    Q3 recovery by a new session :done, 2026-12-24, 3d
    Q6 second pitch drill :done, 2026-12-26, 1d
    Practice 3, 2 January without people :done, 2026-12-26, 1d
    Practice 4, pick by playing :done, 2026-12-26, 1d
    Practice 5, 2 January once more :done, 2026-12-27, 1d
    Practice 7, 2 January with one lead :2026-12-29, 2d
    Practice 6, the 48 hours :2027-01-05, 3d
    Q18 last-day drill :2027-01-13, 2d
    Q20 opening drill :2027-01-20, 1d
    section Starter workshop
    Q2 repairs and named commit :done, 2026-12-23, 4d
    Q7 to Q9 built :done, 2026-12-23, 1d
    Q7 to Q9 review, merge on 3 January :2026-12-23, 12d
    Q15 repairs and carrying :2027-01-04, 5d
    Q17 repairs from visitors :2027-01-11, 5d
    Q19 lessons and named commit :2027-01-18, 4d
    section Routine queue
    Q4 pitch step :done, 2026-12-23, 1d
    Q12 routines for the site's hours :done, 2026-12-23, 1d
    Cards from the pair :2027-01-03, 4d
    Cards from the visitors :2027-01-11, 2d
    Q19 lessons into the routines :2027-01-18, 3d
    section Rehearsal desk
    Q1 questions to the site :2026-12-22, 18d
    Q10 stage sheets :2026-12-23, 6d
    Q11 freeze to link, stage page :done, 2026-12-23, 1d
    Q14 preparation of the day :done, 2026-12-24, 3d
    Q16 sheets for rehearsal 3 :2027-01-05, 3d
    Q19 answers into the sheets :2027-01-18, 3d
    section Look studio
    Q13 words of both looks :done, 2026-12-23, 1d
    Q13 second reading on the stage build :2027-01-03, 5d
    section Notebook studio
    T2 version 0.3.1 :done, 2026-12-23, 1d
    T1 live sample :done, 2026-12-23, 1d
    Reading 3 for T4 :done, 2026-12-24, 3d
    Readings 1 and 2 for T4 :2026-12-23, 7d
    T3 record of origin :2026-12-29, 3d
    T4 scene at the earliest :2026-12-29, 3d
    T5 to T7 at the earliest :2027-01-04, 5d
    T8 version 0.4.0 :2027-01-13, 4d
```

Every session rests on 1 January, and from 23 January at 09:00 UTC until the first hour that the site gives the owner.

## Packages of the notebook studio: 3D for Tom's Notebook

These packages answer the owner's request of 23 December for more 3D art design. They serve Tom's Notebook alone, beside the jam. The names T1 to T8 keep them apart from Q1 to Q20.

They come from a study of 23 December by agents: four ground sheets, three directions with working probes, a judgement and a critic, in the folder `three-d-2026-12-23/` on branch `ccr-b5f9f96b-8jmijd`. The direction ranked at the top is **The Furrow**: the line that the player draws becomes a groove in a leaf of paper that takes light, and water runs in it. No source shows that 3D raises engagement, and no person on record has played this game. The table names the main test of each package. The full tests stand in sections 3 and 4 of `judgement.md` in that folder, and a package passes when all of them hold.

| Id | What | First day | Last day | Passes when |
|---|---|---|---|---|
| T2 | Version 0.3.1, ahead of any 3D: the running water of page 1 shows on top of the drawn line; two pictures from an image generator leave the build (`materials/vellum-alpha-02.webp` and `materials/leather-alpha-02.webp`, recorded in `docs/ui-art-2026-12-03/catalog.json`); the sentence beside the save button says where the garden is saved; the sentences on pressure, "glowing" and "amber" say what the game does. | 23 December | Done on 23 December, pull request #81 | At least 95% of the water's route is visible. A search finds no picture from a generator, and no "AI" beside the save button in three languages. All seven browser suites pass. Earlier versions keep every byte, and the public page serves the merged bytes. |
| T1 | The live sample, a private page: pages 1 and 3 of the game as "Furrow" and as "Print" behind one switch, with the same line in both. Its source and its checks stand in `docs/notebook-furrow-sample-2026-12-23/` on branch `design/notebook-furrow-sample-2026-12-23`. | 23 December | Done on 23 December, and the owner has its link | The verdict of the sample equals the game's own rule for 20 stored drawings. Colours, the edge of the line, the pen, the leaf, reduced motion, text sizes and the case without WebGL pass their checks in headless Chromium. One test is open: the page gives the same results in the real viewer, on a telephone and on a laptop, which the owner's look at it shows. |
| T3 | The record of origin and the statement on AI: one table for all games (who built each, with which tools, which files were generated), and a proposed line for the public demo site. | 29 December | 31 December | A reviewer with a fresh context checks each sentence against a file and finds none untrue or missing. The owner approves the wording on 4 January. |
| T4 | The scene: height, light, joins that agree with the rule in both directions, the order of the water, the leaf, and the loss of the graphics context. | On the lead's word, once the three readings below are in; 29 December at the earliest | Three working days after its start | The scene checks pass on all three pages. After a lost context the game is played to its end in 2D. |
| T5 | The connection to the game: drawing, test, page turn, keyboard, loading, export with the licence of three.js. | 4 January | 8 January | The full route in three languages at desktop, telephone and tablet sizes, by mouse, touch and keys. The opening stroke is accepted before the scene is ready. |
| T6 | Pages 2 and 3, the garden, growth where the player bent the line, and the changed look record. | 4 January | 8 January | The checks of colour, edge and visibility pass on every page and in the garden. |
| T7 | Sounds for the join, the paper, the leaf and the water. | 5 January | 8 January | Each event has one sound within its time, none ahead of the player's opening gesture and none when muted. The owner's ear answers after 12 January. |
| T8 | Version 0.4.0: a cold play by an agent, review, publication, readback, handover. | 13 January | 16 January | "Ready" on the exact commit, and the served bytes equal the merged commit. When this is missed, 0.4.0 waits until after the jam week. |

**T4 to T8 rest on three readings. The third is done, and the other two are open:**

1. **The owner's answer to the live sample**, by 29 December: in which of the two views would you draw a second line? The page offers six answers, A to F, and the lead records the owner's letter. With "Print" the game keeps the look of 0.3.1, and 3D for this game ends there.
2. **A person who plays version 0.3.1 cold**, at the owner's sitting with a second person by 28 December. That person opens the game before anything else and plays for five minutes. The owner says nothing and notes where the person stopped and whether they started another page without being asked. The half page for it is `COLD-PLAY.md` in the folder of the sample. When the sitting comes later than 28 December, the reading waits for the next person at the owner's table.
3. **Two journeys of card TN-12**, Line Rider and Draw a Stickman: what makes a player draw a second line there? Done by the notebook studio on 26 December, pull request #94, from sources read in full and from what a page reports without a picture ([record](../competitor-learning-2026-12-24/README.md)). After a success, nothing on a page of Tom's Notebook asks for a second line, and a change of look leaves this as it is. The record names three things to watch in reading 2.

T5 to T8 move with T4. The dates of the table hold for a start of T4 on 29 December, and the packages of the jam keep their place in each week's usage ahead of T4.

The notebook studio rests on 1 to 3 January and from 9 to 12 January, and starts nothing from 18 January until the jam week is over. When usage is short, it stops ahead of every Q package.

## The owner's part

Each ask reaches the owner on its day in one message with its context and its text to copy.

| Date | Minutes | Ask | Context that travels with it |
|---|---|---|---|
| 24 December | 15 | Send the invitation for 2 January to three people. Say which days of 25 to 31 January are free for the site. | Two friends play a game of ours at the owner's table on 2 January and a third takes a short call, so they need notice before the New Year. |
| by 28 December | 35 | One sitting at the laptop with a second person. They open Tom's Notebook 0.3.1 first and play for five minutes without a word from the owner, who notes where they stopped and whether they started another page. Then the laptop check, two rounds of Same Potato, the two looks. | The five minutes are the first time on record that a person plays Tom's Notebook, and the 3D version waits for them. The rest shows whether the keyboard holds two players' keys at once and whether the sound carries, and it is the first time people play a game for two of this team. |
| by 29 December | 10 | The live sample of Tom's Notebook, whose link the owner has since 23 December, on the telephone and on the laptop, and one question: in which of the two views would you draw a second line? | It decides whether this game gets 3D. The packages T4 to T8 wait for the answer and for a person who plays version 0.3.1. |
| 30 December to 3 January | 185 | The nine final sentences of the drill, those that are out included, read once on 30 December without words, ranks, themes or notes, in an order fixed beforehand; a day later the owner writes what is remembered (8). Rehearsal 2 (160). The pair's choice and the question a day later (12). The demo card spoken once (5). | The sentences that the owner remembers and forgets become a card, which the designer of 2 January reads before the seeds. Two people play a game of ours for the first time; the message of 31 December lists the owner's seven moments with their minutes. Other chats of the owner that use Claude draw on the same usage and rest on 1 and 2 January. |
| at the latest 3 January | 5, an estimate | Send the organisers the follow-up with six practical questions; sooner, when they answer the first note. | The answers say who gives the awards and which 48 hours are the owner's. |
| after 31 December, by 17 January | 20, an estimate | Once the three sketches of Practice 4 stand: play them with a second person, two rounds each, and say whether the jam picks by playing. | So far the owner picks a pitch from its text. Three plain games on the same theme show whether playing leads to another pick. The answer goes into the pitch step from 18 January on, before the opening drill of 20 January. |
| 4 January | 20 | Invite seven people for 10 January, arrange a large screen with its cable, choose the licence, approve the wording of the record of origin (T3). | Rehearsal 3 needs an audience and a screen. The licence decides what other people may do with the game; three licences come with one line each and the team's proposal. The record says of each game who built it and with which tools. |
| 9 to 11 January | 245, an estimate | Rehearsal 3 with two demos, both gamepads tried in the game, one message on the 11th. | The last day of the jam, practised once: link, upload, large screen, one minute of speech. |
| 15 January | 5, an estimate | When the site's page for 2027 is still missing on the jam's list: wait, or choose a site that is listed. | Joining a site needs its page on the list. |
| 19 and 24 January | 35 | The page of the clock, the bag list, the diversifiers, and whether the sentence on AI agents is spoken on stage. On 24 January the theme. | Nothing changes after 22 January. The jam's page refuses the team's agents, so the owner sends the theme. |

Whether Same Potato goes to the public demo site waits for the owner's word after the sitting. That ask travels alone, with what it means: the page is public, its bytes stay for good under the project's rule, its Japanese and Chinese texts are drafts, and it is marked as a practice build.

## Usage

- The 5-hour window and the weekly window are shared by every session of the account. The week resets on Saturdays at 09:00 UTC: 26 December, 2, 9, 16, 23 and 30 January.
- Measurement of this project: nine briefs took 27 points of one 5-hour window on 22 December, and all sessions together took 8 points of the week in forty minutes on 23 December. By these figures one brief costs between 1.0 and 1.7 points of the week. On 26 December the 25 briefs of Practice 3 took 42 points of one 5-hour window and 6 points of the week, about 0.24 points of the week each. On 27 December Practice 5 used 30 briefs with a "no" at gate 4, and the week went from 29% to 44% during that day, with the work of every other session inside.
- The week that began with the reset of 26 December runs by the stop values below and by the wave size of [`SWARM.md`](../ggj-2027/SWARM.md). Every session commits and pushes after every step.
- Stop values for the evening before a reset: 70% on 31 December, since the opening hours of rehearsal 2 may lie before the reset; 75% on 8 January; 40% on 22 January; 5% or lower at the first hour of the jam.
- A launch stops at 75% of the 5-hour window, as [`SWARM.md`](../ggj-2027/SWARM.md) says.

## Decisions on the points where the plans disagreed

| Point | Decision | Reason |
|---|---|---|
| When to ask the site and when to join it | The first note went out on 22 December. The follow-up goes out with the first answer, at the latest on 3 January. Joining waits for the site's page for 2027, with a choice on 15 January. | Every later package depends on the answers, and organisers may answer slowly around the New Year (inference). The site's page was not yet on the jam's list on 23 December. |
| 3D in the jam starter | None. No 3D library and no 3D option enters `templates/game-starter/`. | The theme is unknown, and no evidence ties 3D to an award or to longer play. The starter workshop's packages up to 3 January serve the large screen and the people who play. A pitch that needs relief can use Phaser's own lights with a normal map drawn in code (measured in the study). |
| Which game gets 3D | Tom's Notebook alone, until people have answered for it | One finished game shows more than several begun ones (inference). |
| The practice day of 23 December | Cut to the steps without a figure, closed on 23 December | The waves are measured. The week has the least room of all weeks. |
| Before the New Year: a dry run of 48 hours or a pitch drill | The drill. The 48 hours follow as Practice 6 from 5 to 7 January. | About 18 briefs, six for each theme, against about 53. At the figure measured on 26 December, 53 briefs take about 13 points of a week. The pitch step of Q4 opens the jam day, and before the drill it had run in a trial on one theme alone. |
| What the game master's words decide | Q5 has no run, and no exit test counts the word "strong". The gate in step 1 of `/jam-kickoff` says whether a rule can be built as written: it rests on the measured conditions of the pitch sheet and on a second verdict above "weak". The owner sees every pitch with its state and picks any of them. "Weak", like "strong", is untested against awards and against people. On the practice day of 26 December all three pitches passed and all six words were "repairable", so the words gave no order, and the game master's reasons did. The owner reads the nine final sentences of the drill on 30 December, those that are out included, without words, ranks, themes or notes, in an order fixed beforehand, and a day later writes what is remembered. The sentences remembered and forgotten become one card in [`game-design.md`](../knowledge/game-design.md) by 1 January, which the designer of 2 January reads before the seeds, and this plan records whether a sentence that the gate had marked out was remembered. The pair of 2 January answers for the game of that day and ranks no pitch (M15 in [`REHEARSAL-2.md`](../ggj-2027/REHEARSAL-2.md)). | A test of the word would compare pitches written from awarded games with pitches written from other entries. Six against six find a true difference of 50% against 20% in about 14 of 100 runs, twelve against twelve in about 36, and about 20 in each group find it half the time (one-sided Fisher test at 5%, exact enumeration by agents). A pitch in the full form needs numbers and answers that the makers' texts do not hold, so the designer's writing would hide part of any difference. The game master's cards G-1 to G-3 were written from the same 42 awarded games, so a test on them would partly measure whether the judge knows its source. Material exists: of the 22 games whose award a site announced, 18 are in the jam data of 2024 to 2026, and with the 20 games that state their own award, 15 have an English text of 400 characters or more with at least three occurrences of " the " (counts by agents on the public dataset named in [`RESEARCH.md`](../ggj-2027/RESEARCH.md)). |
| Which games the pitch step looks for | Two of three pitches for two people at one device and one free; all three for two on 2 January | The count of awarded entries speaks for several players and for no narrower claim. Two people are invited for 2 January. |
| A title that plays by itself | Kept, as the last part of Q7 | Each game writes its bot policies for its checks in any case. |
| Return after a time without input | For a waiting "Ready" on the title alone. Off on play and result in the large-screen setting. | The result has to stay while people talk. |
| Who plays in the demo | Rehearsal 3 tries two castings: two newcomers, then one newcomer beside a practised player | The one account of a turn in the last second on a stage had a maker playing against a guest. |
| The decisive act made large, and the door for a drawing and a voice | Built on the branch of Q7 on 23 December; merged with Q7 on 3 January | The week of 3 to 8 January holds the pair's repairs and the carrying into the game. |
| Same Potato on the public site | Left out of the packages; it waits for the owner's word | It leaves permanent bytes for a game that will not be entered, and the ask needs its full context. |
| Usage at the first hour of the jam | 5% or lower | The measured cost of a brief lies between 0.24 and 1.7 points of the week. |
| Work between the theme and the site's first hour | None, until the site names the hours | A disputed entry costs more than those hours give (inference). |
| Features in January | None in the starter from 9 January. Repairs named by a person's reading until 20 January, and repairs named by Practice 6 until 12 January. | The freeze of 22 January keeps two days for a defect of the last drill. |

## When a date is missed

The packages T1 to T8 leave ahead of every other package. Practice 6 leaves after them. Practice 7 keeps its date, because it tries the files of 2 January. The Q packages leave last, in this order: the second reading of Q13, the play on the title in Q7, the second demo of Q16. Q1, Q2, Q14, Q15, the review and the merge of Q7 to Q9 on 3 January, and the freeze of 22 January keep their dates.

When the week's reading on the evening of 28 December stands above 35%, the open T packages leave first and alone: T3 and the start of T4 move behind rehearsal 2. The owner's approval of the wording moves with T3. The jam's dates are fixed, and Tom's Notebook has no fixed date before 25 January.

## Left out

- **A practice game with two modes like day and night, built ahead of a theme.** A sketch built before the theme pulls the pitch towards itself. The owner's day and night enters the drill as a pitch.
- **A third look, and a picture drawn at 1920 by 1080.** Nobody has said that the picture looks blurred or that two looks are too few. The reading of 10 January decides, with a week for a repair.
- **A microphone, telephones as controllers, a third player, a machine in the second seat.** A pitch that needs one of them is judged when the theme is known.
- **Two hours with a partner inside rehearsal 3.** The line for finding an artist or a musician at the site on its opening evening stays in the stage page of Q11.
- **A page on what is worth keeping after the jam.** `/jam-keep` exists and is used on 2 and 10 January.
- **A build on the owner's laptop without a network.** The file on the stick, a second address and the telephone's connection stay in Q11.

## What the lead checks itself

1. The first hour of 2 January against the weekly reset at 09:00 UTC, and with it the stop value of 31 December.
2. Whether the owner's other chats draw on the same usage, and their rest on 1, 2, 9 and 10 January and from 23 January.
3. The three clock times of the last day, which come from a report of 22 December and wait for the site's yes.
4. A repair that the readings from the laptop ask for: both checks pass on it in a fresh clone before its commit is named for 2 January.
5. The stage build on 3 January: it takes `main` of that day, and its full check runs again before the merge.
6. The game master that gives the second verdicts of Q6 has seen no earlier verdict.
7. The nine sentences of 30 December stand without words, ranks, themes or notes, in an order fixed beforehand, and read complete with no other page open.
8. The physical things: two gamepads, a USB keyboard, a large screen on 10 January and the adapter for the laptop.
9. On 3 January: whether the owner continues the game or starts a new one. The carrying in Q15 and the invitations of 4 January depend on the answer. After a day without a pair the owner chooses on this day as well, from their own round, what a single guest did and the team's measurements. The record says whether one person or nobody had played, and the session of 10 January may change the choice (decided by the lead on 27 December).
10. The language in which the demo is spoken, and a fluent reader for the title, the sentence, the lessons and the result screen by 8 January.

## Records

The brief, the ground sheet on the starter, the four plans, the two judgements and the critic are working files of the lead's session. The timetable of the owner's site stays out of this repository, like its name: files give hours of the last day counted from the hour of the demos.

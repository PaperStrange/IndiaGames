# Judgement by dates: what this team can carry out from 23 December 2026 to 24 January 2027

Written on 23 December 2026, 01:30 UTC and after, for the lead. A git-ignored working file. Repository state read: `main` at `295eed7`. The brief, both ground files, the four plans, `PLAN.md` of 22 December, `SWARM.md`, `PLAYBOOK.md`, `REHEARSAL-2.md`, `REHEARSAL-3.md` and the sheets named below were read in full.

**Evidence classes.** "Source": source read in full, with its path. "Measurement": measurement of this project, with its command or file. "Inference": this judge's own conclusion. Whether a game is fun, a look pleases or a sound carries is unknown to every agent. Plans are named Stage, Clock, Player and Sceptic, and `Stage Q6` is package Q6 of that plan. The packages of this file are J1 to J14.

## 1. What limits the days

### Usage

| Fact | Class |
|---|---|
| The week stands at 50% and the 5-hour window at 62% on 23 December at 01:30 UTC. Extra usage is refused by the account, so work stops at the limit. | Measurement: newest `rate_limit_event` of the lead session |
| Sessions of the owner's other projects are running at the same time as the five sub-sessions of this one. They belong to the same user, so they probably draw on the same two windows. No plan counts them. | Measurement: session list of 23 December for the running sessions; the shared window is inference |
| One brief costs 1.7 weekly points by the budget of `SWARM.md`. By Clock's ratio (7 points of a window, times 0.145) it costs 1.0. | Source for the first; the second is arithmetic on Clock's readings |

Each week below is counted in briefs, reviews included, at 1.0 and at 1.7. The numbers of briefs are inference.

| Week, from its reset at 09:00 UTC | Briefs in the joined plan | Weekly points | Stop value |
|---|---|---|---|
| Rest of the week to 26 December | 23: practice day 13, demo build 4, stage sheets 3, routine lines 2, review of the day repairs 1 | 23 to 39, with 35 free under the stop value | 85% |
| 26 December to 2 January | 32: drill 11, demo build 4, repairs and named commit 4, looks 4, pitch step 3, night and clock 3, Same Potato 3 | 32 to 54 | 70% by the evening of 31 December |
| 2 to 9 January | 33: rehearsal 13, repairs 5, stage path 4, carrying the demo build into the game 3, cards 2, merge of the demo build 2, looks 2, rehearsal 3 sheets 2 | 33 to 56 | 75% |
| 9 to 16 January | 36: rehearsal 3 26, last-day drill 4, repairs 4, cards 2 | 36 to 61 | 80% |
| 16 to 23 January | 12: opening drill 5, lessons 4, reviews 2, final check 1 | 12 to 20 | 40% |
| From 23 January | none before hour 0 | | 5% at hour 0 |

- **This week is the one that can break.** At 1.7 the 23 briefs pass the stop value by 4 points. The look studio therefore starts no new brief before the reset of 26 December, and the practice day holds one wave with two rows. When the reading passes 80%, only the named repairs and the invitation go on.
- **2 January starts on the day of a weekly reset.** When hour 0 of the rehearsal lies before 09:00 UTC, its opening briefs draw on the old week. The stop value of 70% on 31 December leaves 30 points for that case, and the whole day at 1.7 takes 22.
- **The jam needs the whole week.** Clock counts 57 briefs, which is 58 weekly points by its ratio and 97 by the budget of `SWARM.md`. A start at 30%, as Clock allows, fails at the second figure. A start at 5% carries 95.

### One writer for each file

Checked against the ownership table in `BRIEF.md`. These files are changed by two or more plans, or by two packages of the same days.

| File | Who wants it, on which days | Order that works |
|---|---|---|
| `.claude/skills/jam-kickoff/SKILL.md` | P9 (open today, branch `plan/routine-lines-2026-12-23`), Stage Q3, Player Q3, Sceptic Q3 | One session. P9 is merged, then J5 on 24 to 27 December. |
| `PLAYBOOK.md`, `SWARM.md`, `jam-night`, `jam-wave` | P9 (its branch changes all four), Stage Q3, Clock Q1 and Q2 | One session. J6 begins after J5, on 27 December. |
| `sheets/pitch-table-questions.md` | Stage Q2, Player Q4, Sceptic Q6 | The rehearsal desk writes one version by 26 December. J5 and J7 use it and leave it unchanged. |
| `sheets/gates-1-to-4.md` | Player Q4, Sceptic Q5 | Rehearsal desk, once, by 28 December |
| `REHEARSAL-3.md` | Stage Q11, Clock Q9, Player Q10, Sceptic Q12 | Rehearsal desk, once, 5 to 7 January |
| `scripts/package-submission.sh` | Clock Q8, Sceptic Q7 | Rehearsal desk, in J10 |
| `play-scene.js`, `tuning.js`, `art.js`, `controls.js`, `tests/browser.mjs` of the starter | The day repairs (their branch changes all of these) and the demo build, both open in the workshop today | The day repairs are merged first. The demo build then takes in `main` on its own branch. |
| `over-scene.js`, `art.js` | Stage Q9 asks the look studio for a new result screen; the demo build changes the same screen | The look studio writes in `src/looks/` alone |
| `sounds.js`, `feel.js`, `art.js` | Stage Q8 and Sceptic Q10, both by the workshop from 3 or 4 to 8 January, beside the repairs | Both are refused as packages (part 5) |

### Two sessions that are booked twice

- **Practice lead.** Clock's dry run lies on 27 to 29 December. The pitch drill lies on 28 to 30 December in Stage and Player, and on 26 to 31 December in Sceptic. One session can do one of them.
- **Starter workshop, 3 to 8 January.** Stage gives it the merge, the timeline command, the great moment and, by its own calendar, no day for the repairs from the pair. Rehearsal 3 starts on 9 January.

### A step that all four plans miss

The game of rehearsal 2 is a copy of the starter from the named commit. `scripts/new-game.sh` copies the folder once, and nothing carries a later change of the starter into the game (source: the script). The demo build reaches `main` on 3 January, so a game continued in rehearsal 3 has no way back to the title, no full screen and no large text. `REHEARSAL-3.md` asks for the booth repairs in the game itself. J9 does this by hand, on the game's branch, from 5 to 8 January. If the owner starts a new game on 9 January, the scaffold brings everything and this part of J9 is dropped.

## 2. The packages, in rank order

"Agents" means that the exit test can be run without a person. All of these sessions exist.

| Rank | Package | From | Owner session | First day | Last day | Exit test | Who can run it |
|---|---|---|---|---|---|---|---|
| J1 | **The owner's two early asks.** On 24 December one message with the invitation for three people, the registration and the questions to the owner's site. By 28 December one sitting with a person from home: laptop check, two rounds of Same Potato, the three looks, a yes or no to J12. | Player Q1; Clock, Stage and Sceptic, part 3; Sceptic Q7 for the questions | Rehearsal desk writes, lead sends | 23 December | 28 December | A script follows the sitting page with real keys on the exact files: every link opens, each round reaches its result, 0 page errors. Then: three people have said yes, the site has the message, the laptop readings are with the lead. | First half agents, second half the owner |
| J2 | **The named commit for 2 January.** The repairs that stand on `fix/starter-day-repairs-2026-12-22`, one free place for a laptop reading, a fresh scaffold. | P12; Stage Q5, Clock Q5, Sceptic Q8 | Starter workshop | 23 December | 31 December | In a fresh clone `new-game.sh`, install, `check:quick` and `check` pass. The commit stands in `REHEARSAL-2.md`. | Agents |
| J3 | **Rehearsal 2 with a second game and a question a day later.** After the cards the pair plays Same Potato and each writes which of the two they would show a friend. On 3 January each is asked for the name and what they remember. The answers become cards by 6 January. | Player Q4, Q6, Q7; Sceptic Q5; Clock Q6 | Lead for the day; rehearsal desk for the sheet, 24 to 28 December; routine queue for the cards | 24 December | 6 January | Before: a timed reading of the sheet with both games stays within the 45 minutes the invitation promises. On the day: a full round and a restart by two people, M1 to M14 filled or "unknown", both choices in exact words. | The reading agents, the day people |
| J4 | **The practice day, reduced to the steps without a figure.** Draw to three checked pitches, plain round, one wave of two rows, one night of three items, freeze to package, recovery by a new session. | Sceptic Q2; Clock Q3; Stage Q1 | Practice lead | 23 December | 25 December | One table with the measured minutes of draw, night, package, review and recovery. The unzipped file plays a full round from `file://` by real keys. A fresh clone passes `check` in the morning. | Agents |
| J5 | **The pitch step with a repair and a second judge.** Eight seeds of two lines, three pitches, three numbers by the designer, one repair, a judge who has seen no earlier verdict. Two new questions in the sheet: what the watchers see and call out before a player acts, and which act of a player can still change the winner in the last ten seconds. | Player Q3; Stage Q2 and Q3 | Routine queue; the rehearsal desk writes the sheet by 26 December | 24 December | 27 December | A `game-designer` with the routine alone and the theme "Ritual" returns eight seeds and three pitches with every number, within 45 minutes. `/pr-review` reads "ready". | Agents |
| J6 | **The routines for the site's hours.** P9 closes. A night that goes on after a usage reset. A stop that saves every row. The schedule of the last day: freeze on the evening of day two, a version that could be submitted that night, last change 13:00, upload 14:00, demo 15:00. The rule for the days between theme and hour 0. | P9; Clock Q1, Q2; Stage Q3 | Routine queue | 23 December | 30 December | P9 is merged by 24 December. For ten clock times of the lead's choice an agent with the schedule alone names what has to exist: ten of ten. Every command and path named in `.claude/` exists. The night after a reset is tested on 9 January. | Agents; the night on 9 January |
| J7 | **The second pitch drill.** "Roots", "Waves" and "Lost and Found", nine pitches through J5. One of three uses an owner's rule trick, among them day and night at least once. One of three comes from outside the owner's taste. A fresh judge reads the nine new texts and the eight repaired ones in mixed order. | Player Q5; Stage Q4; Sceptic Q6 | Practice lead | 28 December | 30 December | The count of "strong" on the opening check and after repair stands beside 0 of 9, with the most frequent fault named. Minutes per theme: 45 or fewer. The count of the verdicts is a reading and passes nothing. | Agents |
| J8 | **The demo build, as the workshop has it.** Way back to the title, a waiting "ready" that ends, return after a time without input, bots on the title, full screen, large size, start and pause by gamepad. Its scope is closed today. The idle time on pause and result comes from the log of 2 January. | Stage Q6, Clock Q7, Player Q8, Sceptic Q4 | Starter workshop | 23 December | 4 January | Real keys: from pause and result to a title with both seats free in one press; full screen is reported; no text under 32 world px, clock and scores at 48; one act between the two players in every ten seconds of the title. Merged on 3 or 4 January, after rehearsal 2. | Agents; two physical gamepads need the owner, on 9 January |
| J9 | **At most four repairs from the pair, and the demo build carried into the game of rehearsal 3.** | Clock Q7, Player Q8, Sceptic Q8; the second half is this judge's | Starter workshop, also as the one writer on the game's branch | 4 January | 8 January | Each repair has a check that fails on the commit the pair played. The key checks of J8 pass on the game itself, and one commit is named for 9 January by the evening of the 8th. | Agents |
| J10 | **The stage page and the path from freeze to link.** The two minutes by seconds, the demo card, the table of troubles, the bag list, a silent film of one round. The package stops without a `LICENSE`. The AI statement names the starter's dates and the true number of builds the owner played. | Stage Q10; Clock Q8; Sceptic Q7, Q9 | Rehearsal desk | 23 December | 8 January | A `playtester` with the page alone writes back the order with no gap. `ffprobe` prints the length of the film. The script stops on a game without `LICENSE` and passes with one. On the game of 2 January: package in 20 minutes or less, review in 60. | Agents; adapter, cable and stick need the owner |
| J11 | **Rehearsal 3 at the hours of the site, with two demos.** Published by 12:30, last change 13:00, practice upload 14:00, demos 15:00. Demo A is played by pair A, which has tried the booth. Demo B is played by pair C, which has seen nothing. A coin decides which is first. One trouble is caused on purpose. Each visitor writes what happened and the name, and gets the same question a day later. | Clock Q9; Stage Q11; Sceptic Q12 | Rehearsal desk for the sheets, 5 to 7 January; lead for the two days | 5 January | 11 January | The link serves the package's bytes by 13:00. The upload is done by 14:15. Each demo takes 105 seconds or less by stopwatch. Seven cards on the day and the answers of 11 January are recorded in exact words. | Link by agents, the rest by people |
| J12 | **Same Potato at a public link**, after the owner's yes. The first game from the starter to be published, and the first figure for freeze to readback. The owner may send it to five pairs. | Player Q2 | Rehearsal desk | 28 December | 31 December | The served bytes equal the manifest. A round for two ends and restarts at the public address by real keys and by touch. The minutes from freeze to readback are written down. | Agents; the friends' answers need people |
| J13 | **The two looks for a projected picture**, inside `src/looks/`. | Stage Q9 | Look studio | 26 December | 7 January | In the far model of `LOOK.md` each player reaches 3 to 1 and clock, scores and winner 4.5 to 1, at the sizes of J8, in three languages, with a count of texts above 0. Merged after rehearsal 2. | Agents; the model is an assumption, and the watcher's reading on 10 January is the evidence |
| J14 | **The last-day drill, Prep Week and the rest before the jam.** 13 and 14 January: one known defect of the game goes from report to a new link. 11 to 20 January: at most four repairs from rehearsal 3. 20 January: an opening drill from a draw to two plain rounds. 21 January: the named commit. | Clock Q10, Q11, Q12; Stage Q12; Player Q12; Sceptic Q1 | Practice lead for the drills; starter workshop and routine queue for the repairs; lead for the rest | 11 January | 24 January | Defect to read-back link: 60 minutes or less. Draw to two rounds: 180 minutes or less. A fresh clone passes both checks on 21 January. No later commit touches the starter, `.claude/`, the playbook or the sheets. The week stands at 5% or lower at hour 0. | Agents |

### Why this order

- **J1 to J3** hold the dates that other people keep. Three plans of the four name the owner's silence since 22 December as a risk or place an earlier ask on it. The invitation asks for an answer by 26 December (`sheets/people.md`), so it has to leave on 24 December at the latest.
- **J4 to J7** end before 2 January and need no person. J5 stands ahead of J7 because the drill tests it. The pitch is the only part of the kit with a poor reading so far: 0 of 9 "strong" (agent judgement, `PITCH-DRILL-2026-12-22.md`).
- **J8 to J11** form one chain to 10 January. J9 has the least room: five days, one session, two pieces of work.
- **J12** needs a yes and gives the first figure of publication ten days before J11 depends on one.
- **J13** can miss its date with no harm: plain shapes stay available.
- **J14** ranks last by dependence, and its freeze date stands.

**When a date is missed**, packages leave in this order: J13, J12, the last-day drill in J14, then the second demo of J11. J1, J2, J3, J8, J9 and the freeze keep their dates.

## 3. The calendar

Usage is the stop value for the evening of that day. "Free" means that the session starts no agent.

| Day | Lead | Routine queue | Starter workshop | Look studio | Rehearsal desk | Practice lead | Owner, minutes | Usage |
|---|---|---|---|---|---|---|---|---|
| Wed 23 Dec | Joins the plans, sends the changes to the sessions | J6: P9 | J2: day repairs in review. J8: draft | Finishes its running step | J1: message and sitting page. J10: stage page | J4: draw, pitches, plain round, wave, night | 0 | 65% |
| Thu 24 Dec | Merges P9 and the day repairs. Sends ask 1 | P9 closed. J5 begins | J8 takes in `main` | Free | J3: sheet. J5: pitch questions | J4: package, review | 15 | 75% |
| Fri 25 Dec | Reads the table of J4 | J5 | J8 draft closed | Free | J3, J5 | J4: recovery, table, end | 0 | 85% |
| Sat 26 Dec, reset | Sends the sitting page | J5 | Free | J13 begins | Pitch sheet merged. J10 | Free | 0 | 10% |
| Sun 27 Dec | Merges J5 | J5 closed. J6: night, stop, clock | Free | J13 | J10 | Free | 0 | 20% |
| Mon 28 Dec | Takes the readings of the sitting | J6 | J2: free place for a laptop reading | J13 | J3 sheet merged. J12 starts with the yes | J7: Roots | 30, by today | 35% |
| Tue 29 Dec | Merges | J6 | J2 | J13 waits for the sizes on `main` | J12 | J7: Waves | 0 | 48% |
| Wed 30 Dec | Merges J6 | J6 closed | J2: fresh clone, full check | Free | J12: review | J7: Lost and Found, blind judge | 0 | 60% |
| Thu 31 Dec | Merges J2 and J12. Sends the day's message | Free | J2: commit named | Free | Commit entered in `REHEARSAL-2.md`. J12 read back | Free | 0 | 70% |
| Fri 1 Jan | Rest | Rest | Rest | Rest | Rest | Rest | 0 | unchanged |
| Sat 2 Jan, reset | J3: rehearsal 2 | Free | Free, ready for a repair of the day | Free | Free | Free | 165 | 25% |
| Sun 3 Jan | Merges J8. Sends ask 3 | J3: cards | J8 merged | Free | J3: record | Free | 15 | 32% |
| Mon 4 Jan | Names the four repairs with the owner's words | J3 | J8 last day. J9: repairs | J13: measured at the new sizes | J10: package script | Free | 0 | 42% |
| Tue 5 Jan | Merges | J3 | J9: repairs, start of the carrying | J13 | J11: sheets. J10: timing on the game | Free | 0 | 52% |
| Wed 6 Jan | Merges the cards | J3 closed | J9: carrying | J13 | J11: sheets | Free | 0 | 60% |
| Thu 7 Jan | Merges J11 sheets and J13 | Free | J9: carrying | J13 closed | J11 sheets closed | Free | 0 | 68% |
| Fri 8 Jan | Names the commit for 9 January | Free | J9 closed | Free | J10 closed | Free | 0 | 75% |
| Sat 9 Jan, reset | J11: cuts, waves, night list | Free | Repairs when called | Free | J11 | Free | 80 | 30% |
| Sun 10 Jan | J11: publication, upload, demos | Free | Repairs when called | Free | J11 | Free | 160 | 48% |
| Mon 11 Jan | Names at most four repairs | J11: cards | J14: repairs | Free | J11: record | Free | 5 | 53% |
| Tue 12 Jan | Merges | Cards | J14 | Free | Free | Free | 0 | 58% |
| Wed 13 Jan | | Free | J14 | Free | Free | J14: last-day drill | 0 | 63% |
| Thu 14 Jan | Merges the new version | Free | J14 | Free | Free | J14: drill ends | 0 | 68% |
| Fri 15 Jan | Merges | Free | J14: repairs closed | Free | Free | Free | 0 | 72% |
| Sat 16 Jan, reset | Free | Free | Free | Free | Free | Free | 0 | 3% |
| Sun 17 Jan | Free | Free | Free | Free | Free | Free | 0 | 3% |
| Mon 18 Jan | Prep Week begins: list of lessons | J14: lessons into routines | J14: lessons into the starter | Free | J14: site's answers into the sheets | Free | 0 | 12% |
| Tue 19 Jan | Sends ask 5. Merges | J14 | J14 | Free | J14 | Free | 30 | 20% |
| Wed 20 Jan | Merges the last lessons | Closed | Closed | Free | Closed | J14: opening drill | 0 | 32% |
| Thu 21 Jan | Names the commit of the jam | Free | Fresh clone, both checks | Free | Free | Free | 0 | 37% |
| Fri 22 Jan | Last day for a defect that the drill found | Free | Free | Free | Free | Free | 0 | 40% |
| Sat 23 Jan, reset | Rest, scheduled tasks off | Rest | Rest | Rest | Rest | Rest | 0 | 2% |
| Sun 24 Jan | Files the theme and the diversifiers | Rest | Rest | Rest | Rest | Rest | 5 | 3% |

"Merges" means at most two pull requests on one day. Changes to records wait and travel together (from Sceptic Q1).

## 4. The owner's minutes

Asks with a last date are counted in the week of that date. The figures of the four plans are theirs; the sums are arithmetic.

| Week | Stage | Clock | Player | Sceptic | Joined plan |
|---|---|---|---|---|---|
| 21 to 27 December | 15 | 0 | 5 | 5 | **15** |
| 28 December to 3 January | 205 | 185 | 230 | 215 | **210** |
| 4 to 10 January | 240 | 290 | 245 | 300 | **240** |
| 11 to 17 January | 5 | 0 | 5 | 0 | **5** |
| 18 to 24 January | 20 | 35 | 0 | 20 | **35** |
| Sum | 485 | 510 | 485 | 540 | **505** |

Player gives 230 minutes for 9, 10 and 11 January together; 5 of them are placed on 11 January here.

| Ask | Date | Minutes | What is asked | Context that travels with it |
|---|---|---|---|---|
| 1 | 24 December | 15 | Send the invitation to three people (5). Register at your site and send it one message (10). | "On 2 January two friends play a game of ours at your table and one takes a short call; they need notice before the New Year. Your site's answer tells us who gives the awards and which 48 hours are yours. Both texts are ready to copy." |
| 2 | by 28 December | 30 | One sitting beside a person from home, following one page. It ends with a yes or no to J12. | "This page takes the place of the three things I sent on 22 December. Same Potato is a game in which two people sell each other one potato until it bursts, one key each." |
| 3 | 2 and 3 January | 180 | The day (160, `REHEARSAL-2.md` with G2), the demo card aloud once (5). On 3 January the question to the pair, the invitation of seven people and the large screen (15). | "Two people play a game of ours for the first time today; this message holds your seven moments with their minutes." |
| 4 | 9 to 11 January | 245 | Rehearsal 3 with two demos, both gamepads tried in the game, and one message on the 11th. | "These two days are the last day of your jam, practised once: link, upload, large screen, one minute of speech." |
| 5 | 19 January | 30 | Choose the licence, read the page of the clock, pack from the list. | "Nothing changes after 22 January; this page says when we need you during the 48 hours and when you are free." |
| 6 | 24 January | 5 | Send the theme and the diversifiers. | "The jam's page refuses our agents; work starts at the hour your site gives you." |

The second game of J3 adds no minutes only when the timed reading stays within 45. Otherwise the choice between the two games is asked for after one round of Same Potato, and the question for a friend is dropped from the sheet. The 245 minutes of ask 4 are an estimate with no measurement behind it.

## 5. Refused

| Package | Reason |
|---|---|
| Clock Q4, the dry run of 48 hours by agents on 27 to 29 December | It asks for about 53 briefs: 54 weekly points by Clock's ratio and 90 by the budget of `SWARM.md`, in a week that also holds J2, J7 and the opening of 2 January. It takes the practice lead on the days of the drill, and it ends two days before the named commit that shall use its result. J4, J11 and J14 run each of its parts once. |
| Player Q9, a game with two modes on 5 to 7 January | About 13 briefs in the week of rehearsal 2 and J9. The owner's day and night enters the drill J7 as a pitch, and the owner can pick it on any theme. |
| Player Q10, the vote between our game, the game of Q9 and a jam entry by others | Its second game is refused above, the page of the third refused an automated request, and 20 minutes with seven people stand on the most crowded afternoon. The question of choice is asked on 2 January in J3. |
| Stage Q8, impact in three strengths on 3 to 8 January | The workshop has J8 and J9 on these days, and a scaffolded game receives nothing from it. No person would meet it between 10 January and the jam. When the cards of 10 January show that the room missed the decisive act, it is one of the four repairs in J14. |
| Stage Q7, the timeline of the lead as a command | The same days and the same session. The question itself is in the pitch sheet through J5, and the game master's model answers it for a pitch. |
| Additions to the demo build: a stage setting, a drawing at 1920 × 1080, a new result figure (Stage Q6, Q9) | The workshop's build is in its last checks. Each addition reopens it before 3 January. Nobody has reported a blurred picture; the watcher of 10 January answers it. On stage the card says "hands off the keys" at the result. |
| Sceptic Q10, a door for a drawing and a voice, and the partner evening in Sceptic Q12 | The door shares `sounds.js` and `art.js` with J9 on the same days. The evening asks the owner for two more hours and for a person nobody has named. The sentence for finding a partner at the site stays, in J10. |
| Sceptic Q11, the choice of shapes | It rests on one or two pairs. J5 and J7 already mix the kinds of pitches, and the words of people enter through the cards. |
| Player Q11, the page for keeping a game | It changes nothing before the awards. `/jam-keep` exists and is used on 2 and 10 January. It returns after the jam. |
| Sceptic Q9, a build on the laptop without a network | It needs an installation on the owner's laptop and time that no ask holds. The file on the stick, the second address and the telephone's connection stay in J10. |

## 6. Where the plans disagree

| Point | Decision | Reason |
|---|---|---|
| The practice day: full (Clock), with a stage part (Stage), confirmed as it is (Player), reduced (Sceptic) | Reduced, and ended on 25 December | The path from pick to file has figures. The week has 35 points left under its stop value. |
| 27 to 30 December: dry run or drill | Drill | 11 briefs against about 53, and the pitch has the poorest reading. |
| Demo on the title and return after idle time: kept by three plans, removed by Sceptic | Kept, with the scope closed today | The workshop's session reports that its tests pass. The cost Sceptic names is paid anyway: `tests/game.mjs` imports the bots, so each new game writes them for its checks. People who talk at the result are protected by an idle time from the log. |
| Registration and the message to the site: 24 December (Stage), 30 December (Sceptic), 6 January (Clock), 4 to 8 January (Player) | 24 December | The answer decides hour 0, the stage minutes and the cable. A site may answer slowly over the New Year (inference). |
| Who plays on stage: a pair that has tried the game, two newcomers, or a newcomer with a practised player | Both pairs are tried on 10 January, the first two forms | `REHEARSAL-3.md` already invites pairs A, B and C, so this costs one more round. |
| Usage at the start of the jam: 30% at hour 0 (Clock), 5% at the theme (Sceptic) | 5% at hour 0 | 57 briefs take 97 points at the higher measured figure. |
| Work between 24 January and hour 0: none (Clock); open in the others | None, until the site names the hours | A disputed entry costs more than the hours give (Clock's inference, shared here). |
| Two pitches as plain rounds (Clock) or one | Two at the jam when the drill of 20 January stays within 180 minutes and the owner's mean answer on 2 January is 20 minutes or less. Otherwise one, with the second pitch in reserve. | Rehearsal 2 keeps its one round, because its hours are agreed with people. |
| Features in January: until 8 January (Stage), none from 9 January (Sceptic), lessons until 20 January (Clock, Player) | No feature from 9 January. Repairs named by a person's reading until 20 January. | The freeze of 22 January keeps two days for a defect of the last drill. |
| Merges: no limit in three plans, two a day in Sceptic | Two a day from 25 December | Each merge takes a review and a readback. Sixteen merges on 22 December are Sceptic's count. |
| Kinds of pitches: two players at one device (three plans) or three shapes (Sceptic) | Two players on 2 January. In J7 the free pitch of each theme may be of another shape. | Two people are invited for 2 January. |

## 7. What the lead has to check itself

1. **The seven practice themes.** The theme of today's practice day and those of J5, J7 and J14 have to lie outside *Echo, Thaw, Threshold, Too Many, Unfold, Second Wind, Leftovers*. "Ritual", "Roots", "Waves", "Lost and Found" and "Transmission" are past themes of the jam and do.
2. **Hour 0 of 2 January against the weekly reset at 09:00 UTC**, and with it the stop value of 31 December.
3. **The other projects of the owner in the same account.** Do they draw on the same windows, and will they run on 1, 2, 9 and 10 January and from 23 January? The lead asks the owner for rest there, or lowers the number of rows.
4. **The day repairs.** Their branch changes 21 files, among them `rules.js` (a dash that waits 0.7 seconds at the start). Are these at most three repairs in the sense of P12, and does a place remain for a laptop reading?
5. **The demo build after the day repairs are merged.** It has to pass the full check again, because both change the same scenes. It stays a draft until the pair has played.
6. **The two running steps of the look studio and the rehearsal desk.** Both were started today. The look studio pauses at a safe point until 26 December, 09:00 UTC, and leaves the result screen to the workshop.
7. **Physical things.** Does the owner have two gamepads, a USB keyboard, a large screen on 10 January and the adapter for the laptop? The answers belong to asks 2 and 3. Without gamepads the test of J8 stays open and the card names the keyboard.
8. **Same Potato before it is public.** It has no `LICENSE` file, its Japanese and Chinese texts are drafts, and a player who never presses wins most rounds in the game master's model. The page has to label it as a practice build. Without a yes by 28 December, J12 leaves the plan.
9. **The game of rehearsal 3.** After 2 January the lead records whether the owner continues the game or starts a new one. J9 depends on this answer on 4 January.
10. **Who marks the drill.** The judge of J7 has to be a new agent with no access to the records folder, and the texts carry no origin.
11. **The usage reading at each evening of the calendar.** When it stands above the stop value, the order of part 2 decides which package leaves.
12. **Code owner paths.** None of J1 to J14 needs one of the paths in `.github/CODEOWNERS`. A pull request that touches one needs the owner's own review and minutes that this plan does not hold.

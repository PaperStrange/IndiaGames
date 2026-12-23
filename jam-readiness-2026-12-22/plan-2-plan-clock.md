# The plan from the clock, 23 December 2026 to 24 January 2027

Written on 23 December 2026, 01:30 UTC, for the lead and the judges of the panel. Repository paths are those of `main` at `295eed7`. Evidence classes: **source** = source read in full, with its place; **measurement** = measurement of this project, with its place; **inference** = this planner's own conclusion. All measurements are automated demo QA or usage readings. No person has played, seen or heard a game for two of this team.

"Point" means one percentage point of a 5-hour usage window. "Weekly point" means one percentage point of the weekly window.

## 1. What decides the award, seen from the clock

| | Claim | Class and place |
|---|---|---|
| 1 | A game that is finished and runs is what every judge or voter needs before anything else counts. Awarded makers name a scope that could be finished; a hackathon judge saw the largest difference in scores between demos that ran and demos that did not. | Source: `ground-showcase.md`, findings 4 and 10 (its sources S13, S20, S27), and `docs/ggj-2027/RESEARCH.md` line 216. No source compares awarded with unawarded games. |
| 2 | Agent working time is no longer the scarce thing. Six rows of the day were planned at 420 minutes and took 162. The shares: plain round 32%, wave 35%, cold play with repairs 84%, clip and one file 7% each. The three pitches themselves have no figure. | Measurement: `docs/ggj-2027/REHEARSAL-2.md`, "Measured in the practice run"; one run, one game. The sum is arithmetic on that table. |
| 3 | The scarce things are the owner's minutes, outside players, and a good pitch. Of nine drill pitches none was strong; the check on paper found faults, and hands on a round have judged none of them. The gained hours belong to these three. | Measurement: `PITCH-DRILL-2026-12-22.md`. The use of the hours is inference. |
| 4 | One week of usage holds about seven full 5-hour windows, and 48 hours touch nine or ten. In five readings 282 points cost 41 weekly points, 0.145 each. The reading of 16 December gave 0.246. When a window is used up, work stops: the account's usage events read `overageStatus: rejected`. | Measurement: `with-interest/CHECKPOINT.md` on `with-interest`, "Usage, measured" (20 December, four readings), and the lead session's usage events of 23 December from 00:54 to 01:21 UTC (10% to 51%, weekly 43% to 49%). The table stands below. |
| 5 | The last quarter of the jam is where a finished game can still be lost, and it has never run on a new game. One part has a figure: from the merge to the end of the Pages deployment, 31 to 56 seconds in ten deployments. The long parts before it, freeze, review and package, have none. | Measurement: `gh run list`, "pages build and deployment", 22 December. `ground-kit.md`, finding 9. |
| 6 | A judge may pass the tables before the stage, and new code in the last two hours is a known cause of failed demos. The build for the table is therefore needed by 14:00 and the last change ends by 13:00. | Source: `ground-showcase.md`, findings 2 and 4 (S2, S6, S15). The two hours for the owner's site are inference. |

**The readings behind claim 4**

| Reading | Points | Weekly points | Ratio |
|---|---|---|---|
| 16 December, 05:45 to 06:43 UTC | 61 | 15 | 0.246 |
| 20 December, 04:53 to 05:33 | 76 | 12 | 0.158 |
| 20 December, 09:55 to 10:25 | 34 | 5 | 0.147 |
| 20 December, 15:00 to 15:54 | 57 | 7 | 0.123 |
| 20 December, 19:55 to 23:25 | 74 | 11 | 0.149 |
| 23 December, 00:54 to 01:21 | 41 | 6 | 0.146 |

The two weekly figures of the account differ by a few points, and which of them each record names is known for some rows only. The ratio is a planning figure, and Q4 measures it over two days.

### The 48 hours that these claims give

Hour 48 is 14:00 on the last day, so hour 0 is 14:00 two days earlier. When the owner's site names other hours, the rows move together and their lengths stay. The owner is on site for 24 of the 48 hours: 9 on day one, 12 on day two, 3 on day three. Lengths are twice the measured minutes, because the measured run had no waiting owner and one easy game (inference). Rows with no measured figure are marked "open"; Q3 and Q4 fill them.

| Local time | Hour | What happens | What exists at its end | Figure |
|---|---|---|---|---|
| Day 1, 11:00–14:00 | before 0 | Table, laptop, network, the neighbours. All agents have rested for five hours. | A free usage window | |
| 14:00–15:15 | 0:00 | `/jam-kickoff`: meanings, three pitches, the table questions, the check, the diversifiers each pitch meets with no extra work. | The owner picks **two** pitches, in order | open |
| 15:15–17:00 | 1:15 | Both become plain rounds for two, by two engineers, each in its own folder. | Two rounds that pass the full check | 43 min for one |
| 17:00–17:30 | 3:00 | **Gate 4.** The owner plays both, with a neighbour at the second set of keys, and keeps one. | One game. A yes, said aloud | |
| 17:30–19:30 | 3:30 | The owner picks the look and names the strength. Wave 1. | A checked build | 47 min |
| 19:30–20:00 | 5:30 | Two jammers play it cold. The owner is silent. | First human record | |
| 20:00–22:30 | 6:00 | Cold play by an agent, repairs of what stopped the two people ahead of all others. | A checked build on the laptop | 63 min |
| 22:30–23:00 | 8:30 | Night list. | The owner leaves | |
| 23:00–11:00 | 9:00 | **Night 1**: up to five items before the usage reset, the rest after it. | Morning record, 10:00 | open |
| Day 2, 11:00–13:30 | 21:00 | The owner plays for 30 minutes. Wave 2: the strength ahead of everything else. | A checked build | |
| 13:30–16:00 | 23:30 | Repairs. Wave 3: more situations within the same rule. | A checked build | |
| 16:00–17:00 | 26:00 | **Gates 1 to 3** with a new pair and one listener. The owner decides the cuts. | Results in the owner's hand | |
| 17:00–19:00 | 27:00 | Wave 4: the opening thirty seconds, the last ten seconds of a round, the result screen. | **Feature freeze at 19:00, hour 29** | |
| 19:00–21:00 | 29:00 | `/playtest`, repairs. | A frozen commit | 63 min |
| 21:00–23:00 | 31:00 | Review, package, pictures. Version 1.0.0 is merged and read back. | **A game that could be submitted, 15 hours before uploads open** | open; merge to deployment under 1 min |
| 23:00–11:00 | 33:00 | **Night 2**: a cold play at the play link, a long run, three languages, gamepads as far as a test can go. Repairs become candidate 1.0.1. Version 1.0.0 stays as it is. | Morning record with one question: 1.0.0 or 1.0.1 | open |
| Day 3, 11:00–12:00 | 45:00 | The owner plays the link and the file on the demo laptop, tries the large screen where the site allows it, speaks the minute aloud twice. | The owner names the version | |
| 12:00–13:00 | 46:00 | If 1.0.1 was chosen: package, merge, readback. | **No change after 13:00** | open |
| 13:00–14:00 | 47:00 | Every field of the form is ready to paste. File on laptop and USB stick. | The table build stands | |
| 14:00–14:15 | 48:00 | Upload. The owner opens the submission in a browser that has never seen the game. | Submitted, 45 minutes before the demos | open |

**What the gained hours buy:** a second pitch played by hand before the choice; three sittings with people where the playbook has one; a freeze at hour 29 where the playbook has 36; 15 hours with a submittable game in hand.

**The theme arrives on 24 January and the site's hours come later.** From 24 January to hour 0 no agent writes a pitch, a rule, a picture or a sound for the theme, and none is asked to. The owner may turn the word over in the head. The team has no shortage of hours, and nobody at the site can then dispute the entry. Hour 0 is where Claude receives the theme. An answer of the site that allows an earlier start moves hour 0 to that hour and keeps the length.

### Usage in the jam

| Part | Briefs | At 7 points each | At the 3 points measured on 22 December |
|---|---|---|---|
| Day 1: designer, game master, two engineers, art director, producer; wave of five; cold play, three repairs | 15 | 105 | 45 |
| Night 1: list and five items | 6 | 42 | 18 |
| Day 2: three waves of five with a card each; two cold plays with four repairs; review, writer, release | 27 | 189 | 81 |
| Night 2: list and four items | 5 | 35 | 15 |
| Day 3: one repair, review, release, one reserve | 4 | 28 | 12 |
| **48 hours** | **57** | **399 points, 58 weekly points at 0.145** | **171 points, 25 weekly points** |

- **At hour 0 the weekly figure stands at 30% or lower.** The 70 weekly points left cover all 48 hours at the higher figure, whether or not the reset of Saturday 30 January, 09:00 UTC, lies inside them. At the ratio of 16 December, 399 points would take 98 weekly points: when the reading after day 1 shows that ratio, waves hold three rows. When the reset lies inside the 48 hours, the part after it starts from a new week, and the limit is lifted.
- **From 23 January, 09:00 UTC, to hour 0** the project's sessions share those 30 points. No scheduled task runs, and no session starts work in the five hours before hour 0.
- **When a window ends in the middle of a wave.** Above 75% nothing starts, at 88% the lead stops the agents (`docs/ggj-2027/SWARM.md`). Three things are added by Q2: every agent pushes its state to a branch of its own row every 15 minutes, passed or open; `WAVES.md` names the next command of each row before the stop; a message scheduled for two minutes after the reset wakes the lead. The people keep playing the last build that passed. The owner's list for the wait is written beforehand: play with a neighbour, write the demo card, try the screen, eat.

## 2. Packages

| Id | What is built or done | Session | Branch | First day | Last day | Exit test | What it changes on the demo day |
|---|---|---|---|---|---|---|---|
| Q1 | **The clock of the site.** The schedule of `PLAYBOOK.md` becomes the table above, with the two-round pick, the freeze at hour 29, 1.0.0 on the evening of day two, the last change at 13:00, and the rule for the days between theme and hour 0. | Routine queue | `plan/site-clock-2026-12-24` | 24 December | 26 December | An agent that has only the new schedule names, for ten clock times of the lead's choice, what has to exist: ten of ten. Every row has an exit test and a figure or the word "open". | The game is submittable the evening before |
| Q2 | **A night and a stop that go on after the reset.** `/jam-night` today ends its list when the reading is above 75%, and one night of twelve hours holds two resets. The routine gains: a scheduled message after the reset, a second batch, a stop one hour before the owner returns, stop values read from `WAVES.md`. `/jam-wave` and `SWARM.md` gain the three additions of "When a window ends". | Routine queue | `plan/night-and-stop-2026-12-24` | 24 December | 26 December | In Q4: one night commits an item before a reset and one after it, with no message from a person. One wave stopped at the limit is integrated within 60 minutes after the reset. | The two nights add work, and a usage stop costs a pause |
| Q3 | **The practice day that runs now**, confirmed. It has to deliver figures for the four parts that have none: draw to three checked pitches, the night, the package, the review. | Practice lead | `checkpoint/practice-run-<slug>-2026-12-23` | 23 December | 24 December | A table with minutes, points and minutes lost for each part. In the morning a fresh clone of the head passes `npm run check`. | The hours of Q1 rest on two games |
| Q4 | **The full dry run: 48 hours by agents at the hours of the site**, on a theme drawn from the jam's past themes that the team has not used. Placeholder answers stand for the owner and pass no gate. It includes two plain rounds at once, two nights, a version 1.0.0 and a repair 1.0.1. The pull request for the play link is reviewed and stays an unmerged draft, so no practice game becomes public. | Practice lead | `checkpoint/dry-run-48-hours-2026-12-27` | 27 December, 14:00 | 29 December, 14:00 | 1.0.0 is packaged and reviewed "ready" by hour 33. The full check passes on both mornings in a fresh clone. The unzipped game plays a round and a restart from its file with real key events. Weekly points used: 60 or fewer. | The first proof that the chain reaches its end |
| Q5 | **The named commit for 2 January** (P12, confirmed). Its three places go to the losses with the most minutes in Q3 and Q4 and to the owner's laptop readings. | Starter workshop | `fix/starter-day-repairs-2026-12-22` | 23 December | 31 December | Fresh clone, scaffold, install, quick check and full check pass. Each repair has a check that fails on the commit before it. | Fewer stops in the opening hours |
| Q6 | **Rehearsal 2**, unchanged in its hours. One measure is added: the owner's minutes for each answer, from the message to the reply. | Lead | `plan/rehearsal-2-results-2027-01-02` for the records; the game on a branch with its own name | 2 January | 3 January | The pair sits down at the hour they were given, on a build that passes the full check. Readings M1 to M14 are written, with "unknown" where one is missing. | The first evidence from people |
| Q7 | **The demo build**, confirmed, merged after rehearsal 2, together with at most four repairs that its readings name. | Starter workshop | `plan/starter-demo-build-2026-12-23` | 23 December | 6 January | With real keys: from the result to the title in one press; a half-started title is free again after the idle time; a second pair starts its round after the first pair without a reload. The full check passes. | Two volunteers start from a clean title |
| Q8 | **From freeze to play link by one written path.** The first publication of a starter game, the `LICENSE` check in the package script, the text of every form field in one file, a film of one full round, and a replacement for each failure: Pages is late (the build zip is uploaded), the site's computer runs the game (USB stick), the game stops (the film). | Rehearsal desk | `plan/last-hours-2027-01-04` | 4 January | 8 January | On the game of rehearsal 2, up to the merge: package complete in 20 minutes or less from the frozen commit, review included in 60. The script stops on a folder without `LICENSE`. | The link and the upload cost minutes, and each failure has an answer on the table |
| Q9 | **Rehearsal 3 at the hours of the site**: start Saturday 16:00, the owner away from 23:00, 1.0.0 published on Sunday by 12:30, last change at 13:00, practice upload at 14:00, demo at 15:00. | Rehearsal desk; the lead leads the two days | `plan/rehearsal-3-hours-2027-01-04` | 4 January | 10 January | The play link serves the bytes of the package by 13:00. The upload is done by 14:15. The demo takes two minutes or less from plugging in to the name of the game, by stopwatch. The night leaves a head that passes. | The last day has happened once with the owner |
| Q10 | **The last-day drill.** On the game of rehearsal 3 one defect that is on its open list is repaired from 12:00, under the clock, as a new version. The second hour repeats the start of the demo from a laptop that has just been switched on. | Practice lead | `checkpoint/last-day-drill-2027-01-14` | 13 January | 14 January | Repair to new play link, read back and played: 60 minutes or less. From a closed laptop to the title screen by the package folder: 3 minutes or less, by the owner's or the machine's clock, named as such. | A defect found on the last morning can be repaired in time |
| Q11 | **The freeze.** Lessons enter until 20 January. An opening drill runs on 20 January: draw to two plain rounds from the final commit. On 22 January one commit is named for the jam. | Starter workshop for the starter; routine queue for the routines | `plan/jam-freeze-2027-01-18` | 18 January | 22 January | Two plain rounds within 180 minutes from the draw. A fresh clone passes both checks, and a session opened from that commit starts every role by name. No later commit touches the frozen files. | Day one starts on a tried commit |
| Q12 | **The guard of the jam week.** Usage held under 30 weekly points, scheduled tasks off, the theme and the diversifiers recorded as they arrive, the site's answers entered into the clock. | Lead | `plan/jam-week-2027-01-23` | 23 January | 24 January, then up to hour 0 | The usage event at hour 0 reads 30% or lower for the week and 5% or lower for the 5-hour window. | Agents can work through both nights |

**The full dry run, its cost and its proof.** At 7 points a brief and one round of briefs fewer than the jam, it takes about 370 points or 54 weekly points; at the 3 points measured on 22 December, about 160 points or 23 weekly points (arithmetic on the readings above). It proves that the routines join end to end, that nights and usage stops can be survived, and how long freeze to package takes. It proves nothing about fun, understanding, look, sound, or the owner's waiting time. The days from 27 to 29 December are chosen because their week has few other uses, and because all of January then remains for repairs.

**What `/jam-night` has to prove.** It is trusted for the jam after three nights: Q3, one night of Q4, and rehearsal 3. In each, the head passes the full check in the morning in a fresh clone; every item is either committed with its check or restored and named as open; no question waited for a person; the record can be read on a telephone in three minutes. After a failed night the next night holds cold play and measuring alone until one night passes.

**What each practice day measures**

| Day | Measures that exist nowhere yet |
|---|---|
| 23 and 24 December | Draw to three checked pitches; items per night; package minutes; review minutes |
| 27 to 29 December | Two plain rounds at once; ratio of weekly points to points over two days; minutes from a reset to an integrated wave; freeze to 1.0.0; 1.0.0 to 1.0.1 |
| 28 December, the owner | Keys held at once, sound, text from two metres |
| 2 January | Minutes the owner needs for each answer; M1 to M14 |
| 5 to 8 January | Frozen commit to package on a game that people have played |
| 9 and 10 January | Merge to a round played at the link; upload; the demo by stopwatch; night 3 |
| 14 January | A late defect, from its report to its new link |
| 20 January | Draw to two plain rounds on the frozen commit |

**Usage by week** (weekly reset on Saturday, 09:00 UTC)

| Week from | Planned end of the week | Main use |
|---|---|---|
| 19 December | 85% (49% at 01:21 UTC on 23 December) | Q3, Q1, Q2, Q5, Q7 |
| 26 December | 75% by 31 December; rest on 1 January | Q4 up to 60, Q5 |
| 2 January | 75% | Rehearsal 2, Q7, Q8 |
| 9 January | 80% | Rehearsal 3, Q10 |
| 16 January | 50% | Q11 |
| 23 January | 30% at hour 0 | Q12, then the jam |

```mermaid
flowchart LR
    Q3["Q3 practice day"] --> Q1["Q1 site clock"] --> Q4["Q4 dry run, 48 hours"]
    Q3 --> Q2["Q2 night and stop"] --> Q4
    Q4 --> Q5["Q5 named commit"] --> Q6["Q6 rehearsal 2"]
    Q6 --> Q7["Q7 demo build"] --> Q9["Q9 rehearsal 3"]
    Q6 --> Q8["Q8 freeze to link"] --> Q9
    Q9 --> Q10["Q10 last-day drill"] --> Q11["Q11 freeze"] --> Q12["Q12 jam week"]
```

**When a date is missed:** Q10 leaves the plan ahead of all others, then the second night of Q4. Q2, Q6, Q8 and Q9 keep their dates.

## 3. The owner's part

| Date | Minutes | Ask | The sentence that travels with it |
|---|---|---|---|
| by 28 December | 25 | Open the session file on the laptop, follow its five steps, and send the invitation to three people for 2 January. | "This is the file you received on 22 December: it shows whether your keyboard and sound can carry two players, and the three people are the first who will ever play one of our games." |
| 2 January | 160, in seven moments over the day | Rehearsal 2: pick, play, call, watch the pair, write the results. | "Today you make a game from a drawn word with us, and two people play it at the hour you gave them; between your seven moments you are free." |
| by 6 January | 20 | Register at your site and send it one message, which we give you ready to copy. | "Two answers shape our clock: which 48 hours count as yours, and who decides the awards; the same message asks for minutes on stage, the screen's connector, and when uploads close." |
| 9 and 10 January | about 270 (inference) | Rehearsal 3: evening play, night away, publication, practice upload, booth and demo. | "This is the last day of the jam, practised once, so that link, upload and one minute on stage are familiar when they count." |
| 19 January | 30 | Read the one-page clock, choose the licence, pack from the list, and say yes to the weekly stop value. | "Nothing changes after 22 January; this page tells you when we need you during the 48 hours and when you are free." |
| 24 January | 5 | Send the theme and the list of diversifiers from the jam's page. | "Our agents cannot open that page; we only file the words, and work on them starts at the hour your site gives you." |

Without an answer to the message of 6 January, hour 48 is 14:00 on the last day.

## 4. Left out

| What | Reason |
|---|---|
| Work on the theme between 24 January and hour 0 | Working time is available in plenty by the measured table, and a disputed entry would cost more than an evening gives. |
| A second full dry run in January | It would need the usage of rehearsal 3 or of the jam week. Q10 and Q11 repeat the two ends, where one run gives the least certainty. |
| A third pitch as a plain round | Two rounds fit two free hands and 15 minutes of the owner. A third adds 7 points and a longer choice while people are waiting. |
| A public page for the practice games of agents | Published builds stay for good, and nobody has judged these games. |
| New looks, new sounds and new rule tricks before the theme | They make no row of the clock shorter. The two look files stay. |
| A game for more than two players, and rounds with progress carried between them | `ground-kit.md` lists both as missing in the starter, and they would change the part that the dry run has just proved. A pitch that asks for one is changed at the pitch table. |
| Rehearsal 2 with the two-round pick | Its hours are agreed with people and its theme is drawn once. The two-round pick is tried in Q4 and Q11 and is new for the owner at the jam. |
| Buying extra usage | Money is the owner's decision; the plan fits inside the week without it. |

## 5. The three largest risks of this plan

1. **The hours are fast because nobody waited.** The measured run had placeholder answers at every pick. When the owner needs 40 minutes for an answer on day one, two rounds at once become the row that delays the first evening. Test: the minutes of each answer on 2 January. Reading, written now: a mean above 20 minutes brings the jam back to one plain round, with the second pitch as the reserve.
2. **A game finished early may be finished and unremarkable.** This lens spends on nights, links and reserves, and none of them makes a stranger laugh. A dry run can take attention from the pitch. The guard inside the plan: waves 2 and 4 serve the one named strength, and people play three times before the freeze. Whether that is enough is known only from people, and the plan holds two sessions with them before the jam.
3. **The usage figures come from a small set of readings.** A ratio of 0.246 in place of 0.145 turns 58 weekly points into 98, and a week that starts at 30% would end on day two when no reset lies inside the 48 hours. The dry run measures the ratio over two days. Reading, written now: above 0.20, waves hold three rows and night 1 holds three items.

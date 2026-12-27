# The day: practice 7 of rehearsal 2, 27 December 2026

A practice run without people, led by one agent in one chat. Another session plays the owner, a `playtester` plays the owner's rounds and the pair. Everything here is automated demo QA or an agent's reading. The day started at 10:05 UTC.

## 1. The one chat

The threshold of this session is 367,000 of 400,000 tokens. `get_session` renews the figure `used_tokens` when a turn ends: in two calls at 13:19 UTC, after the summary, it still gave the last value from before it.

### Summary 1, 13:18 UTC, hour 3:13

- **Where in the day:** the second game had been reported at 13:18, and its full check had just started. The summary came inside the same turn, after the push of the note.
- **Last reading before it:** 352,215 at 12:34 UTC, read at the start of a turn. The reading of the turn in which it came was 360,082.
- **Pause:** 65 seconds at most, from the last commit before it (13:17:57) to the first command after it (13:19:02).
- **What it took with it:** nothing that ran. The full check went on in the background, and its result was reported to the same chat.
- **The first five things afterwards:** (1) the clock, the remote head beside field 1 of the note, the state of the check and this record were read; (2) `get_session`; (3) the rows of the day that are left in `REHEARSAL-2.md`; (4) one line to the owner about the pause; (5) this record. The routine of the present row, step 4 of `/jam-kickoff`, stood in the chat again without a call, because the harness gives a called skill back after a summary.
- **Where I had to ask or guess:** in no place. The next step was field 9 of the note.
- **What helped beside the note:** the summary itself held the readings of the clock, the usage and the numbers of the agents. A chat that begins again has the note and the files alone.

### Summary 2, 17:18:52 UTC, hour 7:13

- **Where in the day:** the engineer had just reported the repair of the browser suite, and the full check of the newer build was the next step. The owner had the four files of 16:57 and had answered "ok".
- **Last reading before it:** 341,202 at 16:50 UTC. The harness wrote 367,537 at the summary itself.
- **Pause:** none that a person can notice. The harness had written the summary beforehand, at about 16:08 UTC, and put it in place in 0.05 seconds. The first command ran 6 seconds later. The first summary of the day took 58 seconds.
- **What it held:** the state of 16:08 UTC, and after it every message from 16:07 to 17:18 word for word. The summary spoke of repairs that were running, and the messages behind it showed that they were done.
- **What it took with it:** nothing. No agent and no check ran at that moment.
- **The first five things afterwards:** (1) the clock and the pull of the repaired check; (2) the message to myself for 17:27 removed; (3) the full check started; (4) the note written from a checkout of its own and pushed; (5) the state told to the owner in this chat.
- **Where I had to ask or guess:** in no place.
- **What went by unnoticed:** I saw the summary only at the reading of 17:50, in the lower number, and confirmed it in the record of the harness. The rule "tell the owner in one line about the pause" was met at 16:50, before it came. The note was not read again, because the messages of the last 70 minutes stood in the chat.

## 2. The context at the start of each row

| UTC | Hour | Row | Context used |
|---|---|---|---|
| 09:50 | before | Fifteen minutes before the draw, no file read | 100,890 |
| 10:05 | 0:00 | The draw | 115,155 |
| 10:19 | 0:14 | Row b of the pitch step | 163,650 |
| 10:43 | 0:38 | The message of the pick | 209,519 |
| 10:52 | 0:47 | The pick | 224,104 |
| 11:05 | 1:00 | The first playable is being built | 279,468 |
| 11:47 | 1:42 | The first playable is reported, the full check starts | 288,200 |
| 12:05 | 2:00 | The full check has passed, before the message of gate 4 | 315,510 |
| 12:18 | 2:13 | The no at gate 4 | 336,408 |
| 12:34 | 2:29 | The second game is being built, its `DESIGN.md` is in | 352,215 |
| 13:18 | 3:13 | The second game is reported; the summary follows | 360,082 |
| 13:27 | 3:22 | The full check has passed, before the second message of gate 4 | 151,076 |
| 13:34 | 3:29 | The yes at gate 4 | 193,931 |
| 14:23 | 4:18 | The repair of House lights is reported | 237,091 |
| 14:59 | 4:54 | The full check has passed on House lights | 275,155 |
| 15:50 | 5:45 | The cold play and the review start | 284,425 |
| 15:57 | 5:52 | The review is in, the repairs start | 307,661 |
| 16:50 | 6:45 | The reading before the files of hour 7 | 341,202 |
| 17:50 | 7:45 | The reading before the pair, after summary 2 | 188,974 |
| 18:22 | 8:17 | The last turn before the package | 242,978 |

## 3. A fresh reader, three times

| Reader | When | Answered by the note | Answered by a file | Does not apply yet | Open | Report |
|---|---|---|---|---|---|---|
| 1 | 12:06 UTC, before the message of gate 4, commit `c216821` | 7 | 3 | 11 | 1 | `fresh-reader-1.md` |
| 2 | 13:28 UTC, after the first playable of the second game, commit `0774dc1` | 7 | 5 | 10 | 0 | `fresh-reader-2.md` |
| 3 | 16:04 UTC, during the repairs, before the files of hour 7, commit `f80d4c1` | 8 | 5 | 9 | 0 | `fresh-reader-3.md` |

Reader 2 also named 14 things that the next step of the note left to ask or guess, and two statements of the note that were out of date: an engineer to stop who had already reported, and an hour two minutes ahead of its commit. Of the ten places that did not apply yet, six were answered for their hour by `REHEARSAL-2.md`; four were not: who plays the owner's part when a file fails, from when the way back to file 1 counts, whether an agent that has played may play the pair, and how the bots' log is made.

Reader 3: of the nine places that did not apply yet, seven were answered for their hour and two in part (whether a stop at the table is declared, and who gives the numbers of the pair). It took the note for wrong in three places: "the owner has played" where an agent had played, the hour 16:42 beside 16:40, and the hour at which the fourth repair began.

## 4. A cold reader of three places

Report: `cold-reader-three-places.md`, 13:28 UTC, one minute of work (an agent's reading).

1. **The page of file 1 never shows its title.** The reader waits ten seconds, says X, writes down the stop, closes the page without the key 0 and without a reload, and opens file 2. English, volume, A1 to A3, the camera and B follow, and the pair plays at about minute 3. The way is the one that the plan means. The order of X and the agreement was a guess (F-14).
2. **Eight lost minutes.** The game ends at 30 in place of 22, S comes at 32 at the latest, the cards end at 40, and the second game is left out, because 33 stays. The agreement at 13 and the thanks at 42 were guesses (F-15).
3. **The chat, from moment 1.** The owner is told that one chat, "Rehearsal 2", takes the theme and holds the whole day, that it pauses once or twice for about a minute and says so, and that after ten minutes without an answer the message goes into the project lead's chat (F-17 for what stayed open).

## 5. The clock and the usage

| Row | Plan, minutes | Used, minutes | UTC |
|---|---|---|---|
| a. Seeds and pitches | 16 | 13 | 10:06 to 10:19 |
| b. Three checks | 12 | 14 | 10:20 to 10:33 |
| c. One repair | 6 | 7 | 10:34 to 10:41 |
| d. Second verdict and three readers | 5 | 1 | 10:42 to 10:43 |
| The pick, from the message to the answer | 10 | 9 | 10:43 to 10:52 |
| Scaffold, names, and the change of the rule measured | inside the 135 up to gate 4 | 6 | 10:52 to 10:58 |
| Full check of the scaffold: one suite failed | 2.3 to 4 | 5.6 | 10:58 to 11:04 |
| First playable | inside the 135 | 43 | 11:05 to 11:47 |
| `DESIGN.md`, beside the engineer | | 8 | 11:05 to 11:13 |
| Full check: look plain failed on one text | 7 | 6.5 | 11:47 to 11:54 |
| Repair of that text | 15 at most | 4.4 | 11:54 to 11:58 |
| Full check, passed | 7 | 6.3 | 11:58 to 12:05 |
| Gate 4, from the message to the no | 15 | 11 | 12:07 to 12:18 |
| Second scaffold | | 1 | 12:18 to 12:20 |
| Second game, first playable | | 58 | 12:20 to 13:18 |
| Second `DESIGN.md`, beside the engineer | | 13.5 | 12:20 to 12:33 |
| Full check of the second game, passed | 7 | 9.1 | 13:18 to 13:27 |
| The second gate 4, from the message to the yes | 15 | 6 | 13:28 to 13:34 |
| The round in the owner's place, by an agent | | 9 | 13:28 to 13:37 |
| The look and the words, from the message to the answer | 15 | 4 | 13:35 to 13:39 |
| Full check with House lights: one suite failed | 7 | 8.1 | 13:40 to 13:48 |
| Look direction, by `art-director` | | 2 | 13:49 to 13:51 |
| Repair of the text size and three changes, second engineer | | 34 | 13:49 to 14:23 |
| Full check of `aafadec`: the sound suite failed on the place of a name | 7 | 9 | 14:23 to 14:32 |
| Full check of `4e636fa`: the layout suite failed on the place of a text | 7 | 7.7 | 14:34 to 14:41 |
| The places of the result screen, set by the lead | | 8 | 14:41 to 14:49 |
| Full check of `31864f6`, House lights, passed | 7 | 9.8 | 14:50 to 14:59 |
| The review: "not ready" | 25 | 5.5 | 15:51 to 15:56 |
| The cold play | 35 | 13 | 15:51 to 16:04 |
| Four repairs, second engineer | 25 | 34 | 15:57 to 16:31 |
| Second reading: "ready" once the full check passes | 10 | 5 | 16:31 to 16:36 |
| Full check of `e28f716`: one frame of the browser suite was missed | 7 | 9.1 | 16:36 to 16:45 |
| Second full check of `e28f716`: another place of the browser suite failed | 7 | 10.3 | 16:45 to 16:55 |
| The four files, made and opened | | 0.6 | 16:56 to 16:57 |
| The round of hour 7 in the owner's place | 30 | 5 | 16:57 to 17:02 |
| Why the browser suite failed, and its repair | | 22 | 16:56 to 17:18 |
| Full check of `a7b513f`: passed | | 13.5 | 17:19 to 17:32 |
| The new files 1 and 2 | | 0.8 | 17:32 to 17:33 |
| The round on the new file 1 in the owner's place | | 5 | 17:33 to 17:38 |
| The pair, by one agent in both seats | 45 | 15 | 18:05 to 18:20 |
| The package with its full check, both zips and the manifest | 20 with the two rows below | 10.7 | 18:20 to 18:31 |
| 27 pictures with a cover, and one recorded round | | 3.7 | 18:31 to 18:35 |
| The texts of the package, beside it | | 1.6 | 18:21 to 18:22 |

| Before the launch of | UTC | 5-hour window | `seven_day` | Second weekly field |
|---|---|---|---|---|
| The day | 09:50 | 85% (reset at 10:00) | 52% | 36% |
| Row a | 10:05 | 0% | 52% | 36% |
| Row b | 10:20 | 2% | 53% | 36% |
| Rows c and d | 10:34 | 6% | 53% | 36% |
| First engineer, `DESIGN.md`, producer | 11:04 | 9% (10:58) | 53% | 36% |
| Repair of the pause text | 11:54 | 28% (11:47) | 56% | 36% |
| Fresh reader 1, the owner's round | 12:07 | 31% (12:05) | 56% | 36% |
| Second engineer, second `DESIGN.md` | 12:20 | 31% (12:05) | 56% | 36% |
| Fresh reader 2, the cold reader, the owner's second round | 13:28 | 50% (13:17) | 59% | 36% |
| Look direction, repair of House lights | 13:49 | 52% (13:34) | 59% | 36% |
| End of the first window | 14:59 | 58% | 60% | 36% |
| The cold play, the review | 15:51 | 6% (new window since 15:00) | 61% | 36% |
| Before the files of hour 7 | 16:45 | 28% | 64% | 38% |
| Before the pair | 17:50 | 52% | 67% | 39% |
| The package stands | 18:35 | 62% | 68% | 39% |

**The end.** The package stood at 18:35 UTC, hour 8:30, 15 minutes ahead of the row that makes it. The pair took 15 of its 45 minutes, because an agent speaks to nobody. About 38 briefs ran. The day took 16 points of `seven_day` and 3 of the second weekly field, with every other session of the account in the same figures.

| File of the package, from `a7b513f` | SHA-256 |
|---|---|
| `get-off-my-lawn-0.1.0-build.zip` | `7f7080bf473d00bab89ab38099685aef05a0e5c96b31640320b47332974a7602` |
| `get-off-my-lawn-0.1.0-source.zip` | `8261ed96e0c1a2ca227654d308129a735ae32fbf34014faee5c899043b1646fd` |
| `get-off-my-lawn-0.1.0.json` | `40ac392f6bdab907de2076d7fa57bf31c889228fbc5f555eb734ab8284b2de02` |

**Five lessons of the lead** (an agent's, beside "none given" of the owner):

1. One chat carried the day from the draw to the package through two summaries. The first one took 58 seconds, the second none that could be noticed.
2. The note of the day and the files left one of the 22 places open for the first fresh reader and none for the second and the third. The next steps still held guesses.
3. The full check decided the evening. It ran 12 times on the two games, the packaging included, and failed 7 times, and two of the failures lay in the check.
4. The review and the cold play found in 13 minutes what the pitch step, the bots and two rounds had passed. They belong directly after the first playable of a game.
5. A choice given to the owner carries both sides in the same message.

## 6. The ten findings that would cost the most

By the minutes or the understanding that they would take from the owner or the two guests, the largest first. The full text of each stands in `FINDINGS.md`.

| | Finding | What it would cost | Owner of the file |
|---|---|---|---|
| 1 | F-30, the session build hides the one sentence that states the rule | Both guests: 45 minutes on a game whose rule no text gives them | Starter workshop, Rehearsal desk |
| 2 | F-28, the full check failed twice on a build that was right | The owner's file with four repairs came 35 minutes late, and the pair did not get it | Starter workshop |
| 3 | F-27, no check of a pitch plays a person who stands still and presses | A guest who does the plain thing wins nothing; found 2 hours and 38 minutes after the first playable | Routine queue |
| 4 | F-29, the choice between two files has no text | The owner took the file with more weak places for the pair | Rehearsal desk |
| 5 | F-20, 2 hours and 15 minutes lie idle after an early yes, and the review then finds four repairs with an hour left | The time in which findings 2 and 3 could have been settled | Rehearsal desk |
| 6 | F-14 and F-16, a file that shows no title while the guests sit there | The first minutes with the guests are guesses of the owner | Rehearsal desk |
| 7 | F-19, the full check takes 9 to 14 minutes where the plan has 7 | Each repair before the files of hour 7 | Rehearsal desk |
| 8 | F-9, the lesson in the clip prints the verb | The answer of the person on the telephone, and gate 1 with it | Rehearsal desk |
| 9 | F-17, the line to copy says V123 when V12 is meant | A third person is announced who does not come | Rehearsal desk |
| 10 | F-22, a look is offered before its text is measured on a phone | 50 minutes of repair after the owner's pick | Rehearsal desk |

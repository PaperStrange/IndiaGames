# Check of pitch 1, "Out You Go!"

Evidence class: agent model (`models/check-1/rule.js` and `run.js`, 60 steps a second, field from x 30 to 1250 and from y 166 to 590, written from the text) and an agent's reading. Nobody has played the pitch. Statements on fun and understanding are hypotheses.

Started at 00:13:53 UTC on 29 December 2026 (hour 0:14). Ended at 00:32 UTC (hour 0:32), about 6 minutes after the limit of 12 minutes, because condition 4 failed in one row after the first two changes and the third change needed its own run.

## Word: repairable

As written, the rule throws both players in most meetings when both play well. The cabin then warms nobody for most of the round (6.8 warm seconds for each player of 70), condition 2 is missed (6 points, 10 are asked) and E2 reads 83 of 1000 (100 are asked). Three changes to the rule's numbers and ties remove this: 30.4 warm seconds for each player, all four conditions passed, E2 at 228.

### The three changes

| | Text of the pitch | Changed to |
|---|---|---|
| C1 | Two full dashes into each other throw both | The one whose run-up was held longer throws the other one, and stays. When both were held equally long to the step of 1/60 second, both fly. The face gets redder with every tenth of a second, so the players and the room can see who holds longer |
| C2 | Warm seconds are compared in tenths; when level, the player who was alone inside last wins | A lead of at least 1.0 warm second wins. A smaller lead is a draw |
| C3 | A full run-up stays for 1.5 seconds | It stays for 1.0 second, so the breath ends 1.7 seconds after the press |

Everything else stays as written. The command that measures the list with other values of the rule: `node run.js all act=timed5 clash=2 margin=1 keep=1`, run in `models/check-1/`. The rule as written: `node run.js all act=aheadEarly`. Every constant of `DEFAULT_RULE` can be set in the same way.

## "Act", in words

The text's "Act" steers at any angle. The keys of the game give eight directions, so every plan here steers and dashes in eight directions. All plans see the state of the rival (holding, sticking, standing) 0.3 seconds late, see the rival's place with an error of up to 25 px on each axis, and look at the line of a dash 20 times a second.

| Plan | In words | Result |
|---|---|---|
| Designer's plan | Holds within 330 px, waits up to 0.8 seconds with a full run-up, releases within 245 px towards the rival | Loses 1.5 to 98.5 against the next one, rule as written |
| "Act" before the changes (`aheadEarly`) | Starts to hold while the rival still sticks in the snow, within 420 px, and releases as soon as one of the eight lines will meet the moving rival | The strongest plan found for the rule as written |
| `patient` | The same, with at least 1.2 seconds of run-up. First change of "Act" after C1 | Wins 70.5 to 29.5 against `aheadEarly` after C1 |
| "Act" after the changes (`timed5`) | The same, and it starts to hold when the rival is about to stand up (0.5 seconds of snow left), within 460 px. Second change of "Act" | Wins 94 to 6 against `patient` after C1 and C2; under the rule as written it loses 1 to 99 against `aheadEarly` |

The search ended at the second change, as the brief of this role says.

## Limits and numbers

| | Finding | State |
|---|---|---|
| Limit 1 | Each throws the other | Kept |
| Limit 2 | Both act from second 0; first throw at about second 2 | Kept |
| Limit 3 | 60 seconds | Kept |
| Limit 4 | One key beside steering | Kept |
| Limit 5 | "Out You Go!" and "warm seconds" name no home. A reader of the two alone could think of a bar or a sauna. "Cabin" stays off the screen, because it is close to "a roof over your head". The writer has to test the three languages | Kept, by reading |
| N1 | "Act" against "Wait": 100 to 0 before the changes; after them in the table below | Kept |
| N2 | A new hole by second 15 in 100% of rounds before the changes (7.6 a round, middle first at second 1.8); after them 100% (5.2 a round, middle first at second 2.0) | Kept |
| N3 | Theme: the lit cabin, the figure at the fire. Act: the hole, the flying figure, the legs | Kept, by reading |
| Full preparation against "at once" | 100 to 0. Run-ups of 0.28 and 0.56 seconds lose as well (0.5 to 99.5 and 0 to 100), because every run-up below 0.7 seconds is the same small dash | Kept |
| G-6, arithmetic of the price | A full charge covers 91 px at 130 and 243 px at 640 in 1.43 seconds with its stand: 234 px a second against 230 on foot. Repeated small dashes cover 184. Neither beats walking as a way to travel. A throw of 450 px puts a rival out of a room of 360 px from every place in the room when it flies left or right, and from every place when it flies up or down. A throw costs the victim 0.5 seconds of flight, 0.75 of digging at five presses a second (1.2 without) and about 1 second of way back; it costs the one who throws 0.15 seconds | Holds |

## The weakest point of the rule as written

When both players hold early and release at the first line, almost every meeting is two full dashes, and the rule throws both. The model counts 35.7 throws a round, and each player has 6.8 warm seconds out of the 70 that the round offers. The cabin stands empty for most of the round, and the picture of Q3 (one glows, one shivers) is seldom on the screen. The designer's slower plan hides this: it gives 23 warm seconds to each player. After the changes: 21.0 throws a round, and 30.4 warm seconds for each player.

A second point: two players who never press do not end in a draw. One of them enters a step earlier, and that tenth of a second wins the round in 94% of rounds. Condition 2 is then missed (94% against 100%, a lead of 6 points). C2 repairs it.

## The table for Q5

Share of 200 rounds won by the row against the column, in percent, with the other side's share after the stroke. The starting sides are exchanged on every second round.

### Rule as written

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 45.5 / 54.5 (one plan against itself: 50.0 each) | 100 / 0 | 92.0 / 8.0 |
| Wait (never presses; the one who answers also loses 100 to 0) | 0 / 100 | 42.5 / 51.5, draw 6.0 | 3.0 / 97.0 |
| Stay behind | 8.0 / 92.0 | 97.0 / 3.0 | 52.0 / 48.0 |

### With C1, C2 and C3

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.0 / 44.0, draw 7.0 (one plan against itself: 46.5 each) | 100 / 0 | 74.5 / 20.5, draw 5.0 |
| Wait (never presses; the one who answers wins 0 to 99.5) | 0 / 100 | 7.5 / 10.5, draw 82.0 | 5.0 / 95.0 |
| Stay behind | 20.5 / 74.5, draw 5.0 | 95.0 / 5.0 | 43.5 / 39.5, draw 17.0 |

Other plans against "Act" after the changes: `aheadEarly` 22.5 to 77.0, `patient` 6.5 to 91.5, designer's plan 0.5 to 99.5, dodging (`aheadEarlyEvade`) 21.0 to 78.5, small dashes at once 0 to 99.5, a run-up of 1.8 seconds 0 to 100. With `aheadEarly` or `patient` as "Act", the four conditions with C3 in force: not measured. With `patient` as "Act" and C1 and C2 alone, condition 4 is missed (63.0 against 44.5 at 0.38 seconds, `after-act-patient-partial.txt`). This stands beside the pitch as a doubt.

### By the clock, against "Act"

Plan (a) replaces the presses of "Act", plan (b) adds one press at the interval while the rival flies, sticks or is more than 400 px away. In every row (b) is the stronger one, and its added presses change rounds. The share of "Act" against itself is 50.0 before and 46.5 after the changes. The cells of these rows against "Wait" and "Stay behind": not measured.

| Interval, and the time in the rule | Rule as written: a | b | With C1 to C3: a | b |
|---|---|---|---|---|
| 0.14 s, small dash | 0 / 100 | 12.0 / 88.0 | 0 / 100 | 3.0 / 97.0 |
| 0.15 s, stand after a hit | 0 / 100 | 19.5 / 80.5 | 0 / 100 | 3.0 / 97.0 |
| 0.2 s, small push | 0 / 100 | 20.0 / 80.0 | 0 / 100 | 2.5 / 97.5 |
| 0.35 s, stand and breath | 0 / 100 | 18.5 / 81.5 | 0 / 100 | 5.0 / 94.5 |
| 0.38 s, full dash | 0 / 100 | 20.5 / 79.5 | 0 / 100 | 3.5 / 95.5 |
| 0.5 s, flight | 0 / 100 | 15.5 / 84.5 | 0 / 100 | 2.5 / 97.0 |
| 0.6 s, protection | 0 / 100 | 25.0 / 75.0 | 0 / 100 | 4.0 / 95.5 |
| 0.7 s, run-up | 0 / 100 | 35.0 / 65.0 | 0 / 100 | 6.0 / 93.5 |
| 1.2 s, snow | 0 / 100 | 21.5 / 78.5 | 0 / 100 | 5.0 / 95.0 |
| 1.5 s, full run-up stays (as written) | 1.5 / 98.5 | 44.0 / 56.0 | 0 / 99.5 | 4.0 / 96.0 |
| 2.2 s, run-up and stay together (as written) | 0 / 100 | 28.0 / 72.0 | 1.0 / 99.0 | 32.5 / 59.5 |
| 1.0 s and 1.7 s, the two new times of C3 | does not apply | does not apply | not measured | 4.5 / 95.5 and 5.0 / 91.5 |

The run with C1 and C2 alone missed condition 4 in the row of 2.2 seconds: 58.0 against 47.5 with 200 rounds, and 58.5 against 46.9 with 1000. The press at 2.2 seconds delays the next run-up, and a run-up that stays full for 1.5 seconds makes this delay pay. C3 removes it (`after-keep15.txt`, `probe-1000.txt`, `probe-keep.txt`). A longer stay of 2.0 seconds made it worse: 78.8 to 16.5.

### The four conditions

| Condition | Rule as written | With C1 to C3 |
|---|---|---|
| 1, "Act" beats "Wait" by 15 points | 100 to 0, passed | 100 to 0, passed |
| 2, two who wait win fewer rounds together than two who act, by 10 points | 94.0 against 100, missed | 18.0 against 93.0, passed |
| 3, "Stay behind" wins no more against "Act" than "Act" against itself | 8.0 against 50.0, passed | 20.5 against 46.5, passed |
| 4, the same for "By the clock" | Highest row 44.0 against 50.0, passed | Highest row 32.5 against 46.5, passed |

## Newcomer who stands and presses

The player stands at the start, never steers, and presses the key whenever it is free (up to 7.5 presses a second); the other plays "Act". 200 rounds.

| For each round | Rule as written | With C1 to C3 |
|---|---|---|
| Rounds won | 0 to 100 | 0 to 100 |
| Dashes | 119.6 | 103.9 |
| of these, dashes that push the rival 90 px | 46.0 (rounds with one: 197 of 200) | 12.0 (rounds with one: 53 of 200) |
| of these, dashes that carry the player into the cabin | 2.4 (every round has one) | 3.5 (every round has one) |
| Presses that dig in the snow | 49.5 | 35.0 |
| Presses that give or take something, together | 98 of 169, 58% | 51 of 139, 36% |
| Warm seconds of this player and of "Act" | 0.1 and 56.8 | 0.2 and 63.2 |

A player who stands and holds until the run-up is full, and then releases, loses every round as well (0.7 warm seconds before, 0.2 after).

What each press does by the rules: from the start it is a dash of 90 px towards the cabin, and the second one passes the doorway, because the figure stands in line with it. In the snow it digs 0.12 seconds. After a throw it is a dash towards the fire, which ends at the wall when the new hole is not in line. The rule never cancels all presses, so F-27 of Practice 7 does not repeat. The round is still lost every time, and the warm clock of this player hardly runs, because a small push rarely puts the rival outside. The lesson that this player needs is "hold": the first lesson on the screen shows a held key and a red face.

## Q6, seconds without effect

| | Before | After |
|---|---|---|
| Presses of "Act" | 11.7 s in the mean, 13.1 s at worst (22%), longest stretch 1.23 s | 9.7 s in the mean, 11.9 s at worst (20%), longest stretch 1.23 s |
| 7.5 presses a second, steering as "Act" | 44.1 s in the mean, 54.6 s at worst (91%), longest stretch 1.00 s | 44.7 s in the mean, 55.4 s at worst (92%), longest stretch 1.00 s |

Flying, dashing and standing count. The designer's 17% holds for a player who holds the key. A player who hammers the key turns each press into a small dash with a stand of 0.35 seconds, and the key is then without effect for most of the round. The longest stretch comes from a dash that is hit, or a stand followed by a flight. The key works again at once after each. No limit of the sheet is broken. A shorter stand after a small dash is a possible help, and nobody has measured it here.

## E1 and E2

| | Rule as written | With C1 to C3 |
|---|---|---|
| E1: every pair of eight plans (Act, never presses, answers, Stay behind, By the clock at 0.35, 0.7 and 2.2 seconds, and a player who neither steers nor presses), 100 rounds each | Longest round 60.0 s, a winner or a draw in every round. Passed | The same. Passed |
| Two players who neither steer nor press | A draw; nobody loses anything | The same |
| E2: rounds of 1000 turned by a press in the last ten seconds | 83. Missed | 228. Passed |
| Two players of "Act" without an error of the eye: rounds without a point | 0 of 200 | 0 of 200 |

The other eight rows of "By the clock" have no E1 pairs of their own: not measured. The round of the rule ends by its clock alone.

The act for E2 is the full throw. The designer's model gave 177 with its own plan.

## Who throws first

Of 1000 rounds of "Act" against "Act":

| | Rule as written | With C1 to C3 |
|---|---|---|
| One player makes every throw of the round | 0 | 6 (0.6%) |
| One player makes the first four throws | 0 (most throws are double) | 141 (14.1%) |
| Player 1 makes the first throw | Says nothing: the first throw is double | 594 (59.4%) |

The reading taken here: "has the first throw every time" is a round in which every throw comes from one player. The 59.4% come in part from the model, in which player 1 looks at the line one step of 1/60 second before player 2. The seats are exchanged in the tables above. The bots of the game measure it again once the game runs.

## Q1 to Q8

| | Answer checked |
|---|---|
| Q1 | The model supports it: first hole at about second 2, and the return takes about 2 seconds. Second 10 shows both roles |
| Q2 | Kept. A hole that a person makes with their own body is a reason to shout (hypothesis) |
| Q3 | Holds after the changes. Before them the cabin is empty for most of the round at the strongest play |
| Q4 | Kept: two for steering and one held |
| Q5 | The full throw, from second 2 to the end. Tables above |
| Q6 | Table above |
| Q7 | Passes with a doubt. The figure that comes back is away from the watched fire. The window of about 1.4 seconds is short for a call and a press (G-21). "Red, the hole behind you!" names a fact, and the best answer depends on the rival's run-up (G-22). After C1 the call can also be "Red is redder!" |
| Q8 | One picture with both players in it. It belongs to this game |
| T3 | Builds on the owner's JRPG trick (G-15), "Stack, then strike": the run-up is the stack and the throw the strike. C1 makes it stronger, because a longer stack now beats a shorter one |
| G-16 | No help for the player behind exists. The double seconds help both, and "Stay behind" loses |
| Bystander | The act is clear at once. That only the one who is alone gets warm is the open point: the clock of a player should be seen running on the figure itself |

## What the text leaves open, with the value of the model

| Open place | Value in the model |
|---|---|
| Directions of steering | Eight, diagonals with length 1 |
| A dash into a wall | The figure stops at the wall and the dash runs out its time. It does not slide |
| A walk into a wall | It slides along the wall |
| Two dashes that meet in the same step | Compared by strength; then C1 |
| A full dash that meets a small one | The small one is cancelled and its player flies |
| Is a hit on a figure that is being pushed, or that stands after a dash, allowed? | Yes |
| A dash at a protected figure | Passes through it and goes on |
| A key that is still down when the figure stands up or ends its stand | The run-up starts at once. The designer writes this into the rule |
| Digging when the key was held in the snow | Each new press digs once; holding digs nothing |
| A hold during a small push | Goes on filling, as the text says; a release during the push loses nothing and dashes when the push ends |
| Run-up time that counts for C1 | All seconds since the press, up to the end of the breath |
| Two bodies in one place without a dash | They pass through each other. A figure cannot block a doorway |
| The fire | A picture, with no body |
| A hole at the corner of the cabin | Belongs to one wall, by the crossing that comes first |
| The figure stands on the line of the wall | Counts as outside |
| Field edge | A thrown figure slides along it |
| A small push into a wall | Stops there and makes no hole |

A player who uses one of these places to win was not found among the plans here. The two that matter most for the build are the held key at the end of a stand and the eight directions.

## Proposed cards, in this file only

| Lesson | Evidence | Change to the work | Status |
|---|---|---|---|
| When two equal strikes cancel each other, the strongest play makes every meeting a double loss, and the prize stays with nobody. A tie-break that the players can see gives the prize back. | Agent model of this pitch: 6.8 warm seconds for each player of 70 with "both fly", and about 30 when the longer run-up wins | For a pitch with a prize for one player, the check writes how many seconds of the round somebody holds the prize, at "Act" against "Act" | Hypothesis |
| A tie rule that names the last holder can give the round to a player who has done nothing. | Agent model: two players who never press, 94% of rounds with a winner by one step | The result needs a smallest lead that a person can read on the screen | Hypothesis |
| A model that aims at any angle hides what eight keys can do. | The plan with free angles was written for the pitch, the eight directions for this check | Models of a game for a keyboard steer in eight directions | Hypothesis |

A find that nobody asked for: in sumo a bout that has no clear winner goes to a rematch on the spot, and in fencing with foil the right of way gives a double hit to the one who attacked first (from general knowledge, no source read). C1 is a right of way that the room can see on a face. The study item for later: the rules of double hits in fencing, read in full.

The question for the owner's play: when both hold, do you wait one moment longer because it is a dare, or do you release at once?

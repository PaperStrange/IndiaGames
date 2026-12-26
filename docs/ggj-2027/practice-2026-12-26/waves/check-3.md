# Check of pitch 3: Hold My Dragon

26 December 2026. Evidence class of every number: agent model (`models/check-3/dragon-check.mjs`), 2000 rounds for each cell and 1000 for E2. The errors of the hands are the designer's assumptions unless a line says otherwise. Nobody has played it, and fun, laughter and understanding are open until people do.

## The word: Repairable

**The weakest point.** Every noise is the same three turns, down, up, down, on an even beat. The key is therefore press, release, press each time, and nobody has to look at the line. A player who taps the beat with closed eyes and otherwise plays the designer's plan wins 39.6% of rounds against three who read the line; a reader in that seat wins 21.8%. The pitch fails condition 4 of the table for Q5 by 17.8 points, and the picture of the theme decorates a metronome.

Two cases that the rule leaves open:

1. After the third turn the key is down. The decision asks for "a press" to keep the dragon, and a key that is down cannot be pressed. The designer's model counts a held key as "keep" and a released one as "hand on"; the pitch says something else.
2. A holder may keep the dragon without limit. For a practised group (errors at 0.6 of the assumption, a spread of 45 to 63 ms, still above the 41 ms of G-25) somebody waits up to 54.9 s of the 75 s.

## The change, in the numbers of the rule

| Thing | As written | With the change |
|---|---|---|
| Noise | Down, up, down, always | The opening noise of a holder stays down, up, down. From the second noise on, at most one of its three beats is level: the line runs straight and the key stays as it is. Four forms (no level beat, or the first, second or third), each with a chance of one in four. A turn of the key on a level beat is a slip. |
| Decision | A press keeps, no press hands on | On the silent beat the state of the key counts: down keeps the dragon, up hands it on. A kept noise begins with the key down. |
| Longest hold | Without limit | Four noises. After the fourth the dragon goes on by itself with the pocket saved. |
| Handing on | 1.5 s of quiet (2.5 beats) | 1.8 s, three beats that sound, so that the next holder hears the beat before the first turn |
| Stars | 1, 3, 5, 7, then 7 each | 1, 3, 5, 7: at most 16 in one turn |

Everything else stays: 75 s, a beat of 0.6 s, 130 ms on each side, 1.2, 0.9 and 0.6 s of look ahead.

**The command**, for other values of the rule (from `models/check-3/`):

`node dragon-check.mjs level=1 cap=4 handover=1.8 beat=0.6 width=0.13 pays=1,3,5,7 roundSeconds=75 error=1 bias=0 rounds=2000 > other.txt`

`error` multiplies the errors of the hands, `bias` is a constant offset in seconds. With no values the command measures the pitch as written.

## The three numbers

| | The designer | As written, my model | With the change |
|---|---|---|---|
| N1, one "Act" among three "Wait" / one "Wait" among three "Act" | 81.0% / 0% (stars of one seat with and without presses) | 97.8% / 0% | 86.5% / 0% |
| N2, a sneeze within 15 s | 90.5% | 92.0% of 200 rounds, median 3.6 s, 10.5 a round | 95.0% of 200 rounds (95.7% of 2000), median 3.6 s, 10.7 a round |
| N3 at second 10 | theme 2, act 2 | theme 1 or 2 (between two noises the line may be flat), act 1 (one sooty face; the sneeze itself is over) | the same |

The designer's command gives the designer's numbers again. Its N1 answers how often a press brings more stars, and the sheet asks for rounds won. The designer's model also takes the pocket away when the round ends during the silent beat, while the rule lets it count.

**N2 rests on unpractised hands.** With the errors at 0.6 of the assumption it is 63.0% with the change (70.0% as written). With hands that are 56 ms early on average (G-25) it is 95.5%, and with 3 s for each handing on 92.5%.

## The table for Q5

A cell: the share that one row player wins among three column players, seats rotating; behind it the average of each column player. An even share is 25% less the draws. "Act" is my plan that looks further ahead: keep while the expected stars of going on are above the pocket; in the last turn count what the later players can still win, keep until ahead, and when safely ahead hold the dragon back from the others.

With the change:

| Row | Act | Wait (no press) | Stay behind |
|---|---|---|---|
| Act | 21.4 (22.7) | 86.5 (0) | 43.6 (17.8) |
| Wait | 0 (30.7) | 0 (0) | 0 (31.5) |
| Stay behind (one noise a turn until the last 20 s, then chase) | 12.4 (26.6) | 100 (0) | 22.9 (23.9) |
| By the clock, 0.6 s, the beat, plan a: taps with closed eyes | 4.8 (29.0) | 91.1 (0) | 13.1 (27.4) |
| By the clock, 1.8 s, the handing on, plan b | 21.4 | 86.5 | 43.6 |
| Growth, one step: always one noise | 4.2 (29.2) | 100 (0) | 4.2 (28.9) |
| Growth, whole: always four noises | 17.1 (24.4) | 48.3 (0) | 26.9 (23.0) |

Plan b at 1.8 s equals "Act": the only presses that give nothing away lie in the handing on, where the key makes soot. Plan a at 1.8 s misses the second turn of every opening noise and wins nothing. The designer's plan ("keep two, chase in the last 12 s") wins 15.7% against three "Act", so mine is the stronger one: 35.0% in the reverse case.

A second "Wait", the one-noise player of the growth row, wins 4.2% against "Act"; "Act" wins 62.4% against three of them.

| Condition | As written | With the change |
|---|---|---|
| 1. "Act" beats "Wait" by 15 points | passes, 97.8 to 0 | passes, 86.5 to 0; against the one-noise player 62.4 to 4.2 |
| 2. A group that waits wins fewer rounds than one that acts | passes, 0 to 88.1 together | passes, 0 to 89.6 together |
| 3. "Stay behind" is no better than "Act" | passes, 12.3 to 21.8 | passes, 12.4 to 21.4 |
| 4. "By the clock" is no better than "Act" | **fails**, 39.6 to 21.8 for the 0.6 s row | passes, highest row 17.1 beside plan b |

As written, always three noises wins 30.8% against the designer's plan, inside the 10 points of the sheet. With the change three noises bring 1.76 stars a turn, two 1.58, four 1.28 and one 0.66, so the choice is close, and the table of stars alone favours three.

**Preparation (all four noises) against acting at once (one noise)**: the pitch promises no big act after a preparation. Beside it: one four-noise player among three one-noise players wins 31.6% (14.2% each), one one-noise player among three "Act" 4.2%.

## E1 and E2

| | As written | With the change |
|---|---|---|
| E1, all pairs of nine plans, 100 rounds each | longest round 75.0 s, a winner or a draw in every round | the same |
| E2, 1000 rounds, the three rivals of the leader without a press in the last ten seconds | 166 with the designer's plan, 165 with mine | **108** with mine, 221 with the designer's |
| E2, only the later winner without a press | 121 with my plan | 64 with my plan, 142 with the designer's |

The clock ends the round by the rule; "Undo" is left out, because no act can be taken back. The designer's 139 rests on chance events that shift when a press is left out; mine are tied to seat, turn and beat. E2 passes narrowly in the first reading and misses in the second. The leader at second 65 includes the open pocket.

## The arithmetic of the price (G-6)

- Highest gain of one turn with the change: 16 stars, chance 0.661 × 0.598 × 0.495 × 0.410 = 8%. Lowest: 1 star, 66%. Without the limit a holder without a slip takes about 212 stars and the others none.
- At a pocket of 1 the next noise is worth 0.598 × 4 = 2.4: keep. At 4 it is worth 0.495 × 9 = 4.5: keep, narrowly. At 9 it is worth 0.410 × 16 = 6.6: hand on. The right answer changes at the end of the round and with the skill of the hands.
- The starting order gives 26.3, 22.9, 19.4 and 21.0% of wins. In 78.5% of rounds the players have unequal numbers of turns. The result screen can say who began, and the winner begins last in the next round.

## Limits and questions

| | Reading |
|---|---|
| Limits 1, 2, 4 | Do not apply, as the pitch says: one person acts at a time, against the dragon. The pitch keeps limit 4 anyway. |
| Limit 3 | Kept: 75 s |
| Limit 5 | Kept. The texts for the noise line name it "noise" or "line" in all three languages; the usual technical words for it hold the theme word and stay out. |
| Q1 | Holds. As written the sneeze at second 6 is likely (median 3.6 s). |
| Q2 | Holds for a group: the shout belongs to the holder. The players do nothing to each other; they meet through the pocket to beat and the time they take away. |
| Q3 | Holds with the change. As written the line can be ignored. |
| Q4 | One key |
| Q5 | "Keep it for one more noise", in every turn |
| Q6 | For the holder at most 1.8 s of handing on. A waiting person has no key for 24.6 s in the middle round and 33.6 s in the worst (45% of the round); as written 28.2 s, and 54.9 s for a practised group. A practised group with the change: 36.0 s. |
| Q7 | "Keep!" and "Pass!" leave the choice to the holder's hands. The change adds a fact to call: "Flat!", visible 0.9 s ahead in the second noise and 0.6 s in the third and fourth. |
| Q8 | Holds: dragon, two hands, a sooty face |

**The owner's rule tricks (test T3)**: it builds on none of G-13, G-14 and G-15. Its family is the dice games in which a player goes on or takes the points; the team holds no card on them.

**The one sentence** says who, act and mishap. It leaves out the choice to keep or hand on, which is the game's decision.

**A bystander** can follow the fire and the handing over. The size of the pocket has to be visible across a table: the stars lie on the dragon's belly.

## Cards

**A card that changed a repair**: G-26. It asks for three sounding beats before a person has to keep time. The handing on lasted 2.5 quiet beats, so the new holder met the first turn without a beat to hear, and the old beat was broken. It became 1.8 s, three sounding beats. **A card that shaped a repair**: G-19 asks for the longest wait; it led to the measure of 54.9 s and to the limit of four noises.

**The word** came from the model of Q5 (the clock rows of the sheet), and no card changed it.

| Card | Reading |
|---|---|
| G-25 | Supports the width: 130 ms lies between 125 and 150, a quarter of the beat, with one press for each beat. It throws doubt on the assumed spread of 75 to 105 ms, about twice its 41 ms for tapping. The pitch compares 130 ms with two values that the card gives for two different beats; the result is the same. |
| G-26 | Supports the bar: three sounding beats, one silent, 600 ms. The second bar of a holder meets it, and the first one after the longer handing on. |
| G-28 | Open: no holder makes the twelve presses that its measure needs. The delay of the device is measured once with ten taps on the title. An offset of 56 ms lowers the opening noise from 66 to 49%. |
| G-27 | Contradicts in part: it asks that a miss costs one small step. Here a miss takes the pocket. In a game of nerve the pocket is the price, and the bank stays safe. |
| G-19 | The waiting people see the pocket and the entering noise. A wait of 25 to 34 s is the open question of the pitch. |
| G-20, G-22 | Hold: the noise enters away from the watched spot; the call names a fact, and the hands decide. |
| G-35 | Holds: soot, a coughing face, and the next person acts after 1.8 s. The holder who slipped waits for a whole circle. |
| G-30 | "Does not apply" is a fair answer; a single person has the opening noise with no loss. |

The minutes of the check against the cards: not measured (see "Times").

**Proposed card (hypothesis, agent model)**: In a game of copying a line on a beat, a plan that presses on the beat without looking is played against the plan that reads. When it wins as often, the line is decoration. One level beat in three of four noises lowered it from 39.6 to 4.8%. Use: a row "closed eyes" for every pitch with a beat.

**Find that nobody asked for**: dice games of nerve at a pub table, in which everybody at the table may stay in or get out while one person throws. The team could let the waiting people bet with one shared tap, "it holds" or "it sneezes", in the silent beat; that gives the three waiting people an act. Proposed as a question for a study, unmeasured.

**Next study item**: item 8, board and card games, on games of going on or taking the points, because this pitch has no card for its main choice.

**The question for the owner's play**: do three people who wait half a minute go on watching and calling, or do they look away?

## The step

Places where the sheet or the role text gave no clear instruction for a group.

| Place | What I did | Wording that would have worked |
|---|---|---|
| Q5, "the share of rounds that the row wins against the column" | One row player among three column players, seats rotating; the average of the column players behind it | "For a group of n, one seat plays the row and the others the column, the seat moves on each round, and the cell also gives the average win share of a column seat." |
| N1, a lead of 15 points | Compared one "Act" among three "Wait" with one "Wait" among three "Act" | "For a group, N1 is the difference between these two shares." |
| Q5, thresholds of 10 and 15 points | Used them unchanged, although an even share is below 25% | "For a group of n the even share is 100 ÷ n; the thresholds stay, and at least 1000 rounds are played for each cell." |
| The role text gives a rule for "one person" (the same 200 rounds); a group of alternating players lies between one and two | Took win shares and tied the chance events to seat, turn and beat | "A group that hands one device around is compared by rounds won, with the same chance events for each seat and turn." |
| "Wait" as "a player who answers each press of the other one with one press" | Has no meaning when the others are off the key. I took the smallest turn: one noise, then hand on | "For a group, the second waiting plan takes the smallest safe turn." |
| "Stay behind" in the last 15 s or the last full cycle | Took one full circle of the group, 20 s | "For a group the cycle is one turn of every player." |
| "By the clock" for a game with a beat | Added the beat as a row, plan a on the beat with closed eyes. The sheet lists pauses, protection and growth, and the row that found the weakest point is none of these. | "Where the game has a beat, the beat has a row: the presses come on the beat, whatever the screen shows." |
| E2, "the player who was behind" | Left out the presses of all three rivals, and measured the later winner alone beside it: 108 and 64 | "For a group, the presses of every player except the leader are left out." The step then decides between the two numbers. |
| E1, "every pair of the plans" | Two seats for each plan of the pair | "For a group the seats alternate between the two plans." |
| Q6, for a group that waits by design | Gave the longest time without the device | "For a group, Q6 gives the longest wait for the device, in seconds and as a share of the round." A limit for it is missing in the sheet. |
| N2 when the act is a mistake | Measured it also with better hands | "When the moment is a mistake, N2 is measured a second time with the errors at 0.6 of the assumption." |
| G-19, G-30 and G-35 speak of two players | Applied G-19 to the wait of three | The cards name two; a card for a group is missing. |

## Times

Start 09:41:47; model runs from 09:43:30 to 09:44:27; before the written check against the cards 09:45:24, after it 09:45:24; end 09:45:40, all UTC by `date`. The cards were read together with the sheet at the start and weighed while the model was written, and the two readings around the text lie within one second. The time of the cards alone is therefore not measured.

Departure from the rules: one `sed` command shortened printed lines of a result for reading. It changed no file.

The complete tables, as written and with the change, stand in `models/check-3/as-written.txt` and `models/check-3/final.txt`. The runs with other values are the other files of that folder.

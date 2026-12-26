# Check of pitch 3, "Mind the Glasses"

**The word: Repairable.** Evidence class of every number: agent model (`models/check-3/glasses-check.mjs`). Nobody has played this game, and statements about fun or understanding are hypotheses.

**Weakest point: Q6.** While "Act" plays, a press changes nothing for 51.5 s, 91% of the time played. The pitch states 67%, because its arithmetic leaves out the rest of the walk and the kneeling after a flash: the key works once for each walk. The longest stretch without a working key is 4.7 s in the mean round and 8.4 s in the worst of 200, against the 1.5 s that the pitch names.

**Second point: the shadow.** In 0.35 s the glasses cover 91 px. A person who answers after 0.25 s has 26 px left, and the shoe has a radius of 70 px. A person under the middle of the shadow cannot get out. The designer's model answers after 0.15 s.

## The change

| Part of the rule | Pitch | With the change |
|---|---|---|
| Press while he walks | Once for each walk, pause 1 s | Every time, pause 0.5 s. The newest flash is his goal, and he hurries: with no shadow on the floor, the next one appears at once |
| Press while he kneels | Nothing | Within 150 px of him: his hands go to the flash, he kneels for 1.1 s again and finds after 0.3 s. Farther away: he gets up and walks to the flash |
| Press on his nose | Nothing for 1.5 s | From 0.3 s on: the glasses leap off, 620 px in the direction that the player steers. With no press he sneezes after 1.5 s, in a direction chosen by chance |
| Shadow of the shoe | 0.35 s before the step | 0.55 s before the step (78 px after an answer of 0.25 s) |
| Quickest step | 0.35 s | 0.55 s, reached after 4 reunions |
| Reason for one more try | None: points without an aim | The player's best earlier round shows as a row of marks, and the round is won when it is passed |

All other values stay. The price of a press is the hurried step: a player who presses at every chance brings the shoe down on the glasses. Two values belong in the pitch text because the models use them: for 0.6 s after a flight the glasses cannot crack, and a flight ends at the latest 60 px from a wall.

Command, from the folder `models/check-3/`, with any other value of the rule in the same form (names in `RULE` at the top of the file):

`node glasses-check.mjs '{"keyAlways":true,"flashPauseSeconds":0.5,"shadowSeconds":0.55,"minStrideSeconds":0.55}' > repaired.out.txt`

A second argument `growth` measures the two rows of the growth time. With no argument the pitch as written is measured.

## Limits and numbers

| | Pitch | With the change |
|---|---|---|
| Limit 3 | Kept: at most 60 s, exactly the lower end. 20.5% of rounds end earlier by the third crack | Kept; 10% end earlier |
| Limit 5 | Kept: no word of the theme on the screen. The writer keeps "missing", "lost" and "found" out of the result text too | The same |
| Limits 1 and 2 | Does not apply: one person | The same |
| Limit 4 | Kept: one action key | Kept: one key, one meaning ("here I am"), and on the nose the leap |
| N1, "Act" against a player who never presses and runs to the hands | 98% to 1%; mean points 15.8 against 6.2 | 100% to 0%; 22.0 against 6.2 |
| N2, the shoe comes down beside the glasses and does not crack them (edge within 50 px of their centre) | Within 15 s in 87% of rounds, 7.9 times a round, first at second 7.0: below 90%, inside the 4 points of chance | 100%, 17.9 times, first at second 4.4 |
| N2 as the designer counts it, cracks included | 92.5%, 9.4 times, second 6.4 (designer: 93.5%, 11.0, 6.2) | 100%, 19.0 times, second 4.4 |
| N3 | Theme 2, act 2: agreed from the text | The same |
| Cracks a round with "Act" | 1.5 | 1.0 |
| Big act after a preparation | Does not apply: the pitch promises none | The same |

## Q5

One person plays, so "row against column" compares two results: the share of the same 200 rounds in which the row's plan ends with more points, then the share in which it ends with fewer. Both plans meet the same steps, targets and sneezes; the errors of the hand differ between "Act" and its rivals of the clock rows.

- **"Act"** is the second plan, which looks further ahead: approach him to 420 px and flash; wait 110 px beside the end of his way, off his line; go under his hands when he kneels. It beats the designer's plan in 45.5% to 34.5% of rounds. With the change it also flashes again when the new place is at least 110 px closer to him, or after 1.5 s with no flash, while he is more than 240 px away, and leaps towards the nearest wall. There it beats the designer's plan in 69% to 20%.
- **"Wait"**: never presses, dodges, and runs to the place where he kneels by chance. It is stronger than dodging alone (0.3 points, 0% against "Act").
- **"Stay behind"** does not apply: nobody can be trailed and no rule helps a trailing player. Measured in its place: "Late", which dodges for 45 s and plays "Act" for the last 15 s.

| Row against column: more points : fewer points, in % | Act, pitch | Act, changed | Wait, pitch | Wait, changed |
|---|---|---|---|---|
| Act | 16 : 18.5 | 42.5 : 37.5 | 98 : 1 | 100 : 0 |
| Wait | 1 : 98 | 0 : 100 | the same round | the same round |
| Late | 1 : 98.5 | 0 : 100 | 7 : 87 | 23 : 60.5 |

| By the clock, against Act | Pitch, plan a | Pitch, plan b | Changed, plan a | Changed, plan b |
|---|---|---|---|---|
| Every 0.13 s (7.5 presses a second) | 25 : 52 | 32 : 43.5 | 0.5 : 99.5 | 7.5 : 87 |
| Pause of the flash: 1 s / changed 0.5 s | 16 : 76 | 32 : 41.5 | 2 : 97 | 7.5 : 87 |
| Step 0.65 s | 18 : 63 | 33.5 : 41 | 0.5 : 99 | 21 : 62.5 |
| Shadow, and the quickest step: 0.35 s / changed 0.55 s | 20 : 61.5 | 32 : 43.5 | 0.5 : 99 | 6 : 89.5 |
| Until his hands find, and the closed key on the nose: 0.3 s | 24 : 56.5 | 32 : 43.5 | 3 : 95 | 7.5 : 87 |
| Kneeling 1.1 s | 13.5 : 79 | 32 : 41.5 | 1 : 98.5 | 29 : 51 |
| On the nose 1.5 s | 12 : 84 | 32.5 : 41 | 1 : 98.5 | 43.5 : 38.5 |
| Protection after a crack 1 s | 16 : 76 | 32 : 41.5 | 1.5 : 96.5 | 33.5 : 47.5 |
| Protection after a flight 0.6 s | 20.5 : 62.5 | 34 : 41 | 2.5 : 95 | 11 : 85 |
| Growth, one step: 3.5 s / changed 2.9 s | 8 : 90.5 | 34.5 : 31 | 0 : 99 | 42.5 : 37.5 |
| Growth, whole: 45.8 s (13 reunions, in 180 of 200 rounds) / changed 11.7 s | 3 : 94.5 | 16 : 18.5 | 0 : 100 | 42.5 : 37.5 |

Plan b is the stronger one in every row.

- Condition 1 passes in both. Condition 2, in mean points: "Wait" 6.2, "Act" 15.8 and 22.0: passes. Condition 3 does not apply; "Late" is no better than "Act".
- Condition 4 with the change: the best row wins 43.5% and "Act" against itself 42.5%: passes. For the pitch as written the sentence cannot be used: 65.5% of the rounds of "Act" against itself are draws, so its 16% is a floor that every row passes over by up to 18.5 points while losing as many rounds as it wins. By the lead of the row (won minus lost, at most +3.5 points) it passes.
- In the pitch as written, a press at every chance has no price: 7.5 presses a second end with 14.6 points against 15.8. With the change they end with 10.7 against 22.0.

## Q6

| Seconds in which a press changes nothing | Pitch | With the change |
|---|---|---|
| Presses of "Act" | 51.5 s, 91.1%; longest 4.7 s in the mean, 8.4 s at most | 32.2 s, 54.7%; longest 0.56 s in the mean, 0.80 s at most |
| 7.5 presses a second | 52.1 s, 97.6%; longest 5.2 s, at most 10.0 s | 51.3 s, 93.6%; longest 0.75 s, 0.80 s at most |
| The key works again | At the next walk after the reunion | At most 0.8 s after a press or a reunion |

The share stays above half, since every pause of 0.5 s counts whole. Steering works throughout, except on the nose; there it now chooses the leap.

## E1 and E2

- **E1**: passed in both. All plans above, the clock rows and a player who presses and steers nothing, 100 rounds each: the longest round lasts 60.00 s and gives a number of points. Pairs do not apply. The pitch names no winner; with the change the comparison with the best earlier round does.
- **E2** does not apply to the pitch as written: nobody leads. Measured in its place: "Act" plays 1000 rounds against its own earlier round with the same chance events and other hand errors, and the trailing one is played again with no press after second 50.

| | Pitch | With the change |
|---|---|---|
| Rounds with a leader at second 50 | 304 | 718 |
| The leader did not win | 69 | 155 |
| Turned by a press | 53 of 1000 | 146 of 1000: passes 100 |
| Rounds in which presses after second 50 add points | 718 of 1000 | 913 of 1000 |

A real earlier round has other chance events, so these figures describe how open the end is and say nothing exact about the row of marks.

## A slower hand, and each part of the change alone

- An answer after 0.4 s: the pitch gives 14.2 points and 45.5% of rounds end with the third crack. The changed rule gives 16.7 points and 66.5%, with N2 at 99.5% and 7.5 presses a second losing 14 : 85. Strangers will crack often; the number of cracks is the value to turn after the first person plays.
- The key alone, with the shadow of 0.35 s: 75% of rounds end with the third crack, so the longer shadow belongs to the change.
- The shadow alone: a press still changes nothing for 91% of the round.

## Answers to the questions

- **Q1**: agreed. The first find comes at second 2.9 in the middle round, so the picture of second 10 shows a second or third call.
- **Q2**: for one person: what the danger does to the player, and what the player shouts. "Mind your feet!" is the player's shout, and the step occurs in time (N2).
- **Q3**: agreed: hands that search beside the thing. Whether a stranger reads "being found is good" is open and is the pitch's own test.
- **Q4**: agreed. **Q7**: "Shoe!" has 0.35 s from the shadow, and 0.55 s with the change; a hurried step can follow the flash after 0.55 s, so the call has to come from his turn. The seconds of a call are open until a rehearsal (G-21).
- **Q8**: agreed for one person: the giant and the glasses are the two figures.

## Against the cards

Supported: G-1 (one odd sentence), G-2 (the theme is the rule), G-35 (a cracked pair keeps its part). G-5: the call had no price, now a hurried step. G-6: the shadow failed the arithmetic of both sides. G-18: see Q6. G-22: with the pitch's rule "Flash!" is an order at every walk, because pressing at once is always right; with the change its worth depends on the distance and on the player's own dodge. "Shoe!" leaves the choice of the side. G-20: passes on long walks alone, as the pitch says. G-7: points without an aim give no reason for another turn; the row of marks answers it. G-19: the people beside one player wait up to 60 s, and the pitch gives them the call. Not supported: G-3, since one person plays.

**Test T3**: the pitch builds on none of the owner's three rule tricks (G-13, G-14, G-15).

## The step

| Place without a clear instruction for one person | What I did | Wording that would work |
|---|---|---|
| "Act wins against itself" with the same chance events: the two rounds are identical | Other hand errors for the second one | "The chance events of the world are the same, the errors of the player's hand differ." |
| Conditions 3 and 4 compare shares of won rounds; whole points of one person often tie | Compared the lead, won minus lost | "For one person a row passes when its won rounds exceed its lost rounds by less than 10 points." |
| "Stay behind" | Marked it "does not apply", measured "Late" | "For one person this row is 'Late': dodge until the last 15 seconds, then 'Act'." |
| "Wait", second plan: answers each press of the other one | Took the designer's player who never presses and uses what chance offers | "For one person: never presses, once dodging alone, once steering for every gain that comes without a press." |
| Condition 2: two who wait | Compared mean points | "For one person: 'Wait' ends with fewer mean points than 'Act'." |
| E1: every pair | Each plan alone | "For one person each plan plays 100 rounds alone." |
| E2: the leader | Played against the own earlier round | "For one person: does not apply, or against the best earlier round when the pitch shows one." |
| Q2 and Q8 ask for two players | Read the danger as the second one | "For one person the danger takes the place of the other player." |
| Q6: a key that the rule ignores in a state (walking, kneeling) reads like a "pause" to a designer | Counted every second in which the rule ignores the key | "Count pauses and every state of the game in which the rule ignores the key." |
| N2 "at the size that the one sentence promises": "nearly" excludes the crack | Gave both counts | "When the promise is a near miss, the hit is counted apart." |
| A growth that ends after different times in each round | Mean time of "Act" to the last step | "Take the mean time in rounds of 'Act'." |
| The free pitch may have no way to win | Named it as a gap and gave an aim | "A pitch for one person names what a good round is." |

## Cards

- **G-18** gave Q6 its weight and the change of the key. **G-5** with **G-22** gave the price of the press, the hurried step. **G-6** gave the 0.55 s of the shadow. **G-7** gave the row of marks.
- The word itself came from the numbers of Q6 and the measured change; no card changed it.
- Minutes: the cards were open from 10:05:19 to the first model run, which ended at 10:07:01, together with the design of the model. The check of the finished numbers against them ran from 10:09:12; the clock read 10:09:20 before writing, and the section was written with the rest of this file. The share for the cards alone inside these spans: not measured.

**Proposed card**: a key that works once for each act of the opponent leaves a single player idle for most of the round, although its written pause is short. Evidence: agent model of this pitch: written pause 1 s, 91% of the time idle; 55% when each state of the opponent gives the press a meaning. Use: the designer lists the states of the rule and writes what a press does in each. Status: hypothesis.

**A find that nobody asked for**: the game "hot and cold", from my general knowledge and without a source read. A room could call "colder" and "warmer" to a person who plays the man and sees only a small circle, while the glasses are visible to the room alone on a second screen. Open: whether a jam table has two screens.

**Next study**: item 1 of the study list, chase games, with the question how long a warning before a blow is in games that strangers can play. **The one question for the owner's play**: does a crack feel like your own fault, for calling him too close?

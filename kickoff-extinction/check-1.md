# Check of pitch 1, Make a Wish

Evidence class of every number: agent model, 60 steps a second, 200 rounds a cell, starting sides exchanged on every second round. Nobody has played the pitch. Statements about fun and understanding are hypotheses.

## The word: strong

The rule can be built as written once the three lines under "Lines to write into the rule" stand in it. Every measured condition of Q5 holds, E1 and E2 pass, and no odd plan beats "Act". The doubt that stays is Q3: a stranger may see a birthday and miss the theme. No model can answer that.

**Command that measures this list with other values** (run it in `models/check-1/`): `node measure.mjs "act=eager loose" darkFeeSeconds=4 fullCandles=5`. Any value of `RULE` in `rule.mjs` can be named. `node extra.mjs` measures the variants of "Act", `node duel.mjs 40` every plan against every plan.

## Limits

| Limit | Reading |
|---|---|
| 1 Two act on each other | Holds: the puff, and the light that the dark one takes |
| 2 Both at once from the first second | Holds |
| 3 60 to 90 s | Holds, 75 s |
| 4 One action key | Holds, one held key |
| 5 Theme word | Title, slices and candles: a reader writes "birthday". Holds. A help line in Japanese or Chinese must leave out the usual verb for putting out a flame (消す, 熄灭), because it lies close to the theme word. Use "blow" (吹く, 吹) |

## Numbers

| | Designer | This model | Reading |
|---|---|---|---|
| N1 | 100.0 : 0.0 | 83.5 : 15.0 against the stronger waiting plan | Lead 68.5 points, passes |
| N2 | 100.0% by second 15, 14.6 a round, first at 4.5 s | 100.0%, 19.8 a round, first at 3.1 s | Passes |
| N3 | 2 / 2 | 2 / 2, by reading the third picture | Passes |

The designer's "Wait" answers a finished puff. The sheet says "answers each press", so this model also answers the start of the press. That plan is the stronger one.

## "Act"

"Act" changed twice. The designer's plan circles at 300, waits for a full breath and lets go 0.1 to 0.25 s later. The second plan walks straight in and prepares the release while the cheeks grow. The third one is "Act":

**Hold the key again as soon as it works, walk straight at the rival, and let go when the puff reaches, 0.1 to 0.25 s after getting into its range. From far away the breath is full by then; from close by it is short.** It runs from a dark rival and runs for a light when dark. It wins 100.0 : 0.0 against the designer's plan and 80.5 : 17.0 against the second one.

## Table for Q5, rule as written

Row wins : column wins, in percent; the rest are draws.

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 46.5 : 49.0 | 83.5 : 15.0 | 100.0 : 0.0 |
| Wait (one press, 0.3 s after each press) | 12.0 : 87.5 | 0.0 : 0.0 | 40.0 : 50.5 |
| Stay behind (until second 60) | 0.0 : 100.0 | 56.5 : 35.5 | 43.0 : 44.0 |
| By the clock, 0.5 s (rest of the key), plan b | 38.5 : 59.5 | | |
| By the clock, 0.6 s (half breath), plan a | 41.5 : 52.5 | | |
| By the clock, 1 s (delay of the match), plan b | 40.5 : 57.5 | | |
| By the clock, 1.2 s (full breath), plan b | 42.0 : 56.0 | | |
| By the clock, 2.5 s (one flame; also the longest hold), plan b | 44.5 : 50.5 | | |
| By the clock, 10 s (all flames, from 1 to 5), plan b | 46.5 : 49.0 | | |

The other waiting plans lose every round to "Act": never pressing 0.0 : 100.0, one press after each puff 0.0 : 100.0. In the row of 10 s the added presses changed no round, so it gives no evidence on timing.

| Condition | Result |
|---|---|
| 1 "Act" beats "Wait" by 15 points | Holds, 68.5 |
| 2 Two who act win more than two who wait, by 10 points | Holds, 95.5 against 0.0 |
| 3 "Stay behind" against "Act" | Holds, 0.0 against 46.5 |
| 4 "By the clock" against "Act" | Holds in each row; the highest is 46.5 against 46.5 |

With the second plan as "Act", condition 4 is missed: extra presses every 1.2 s win 67.0 : 10.0, and that plan wins 39.0 against itself. The gain comes from holding the key again at once, which the final "Act" does by itself (`table-act-2-ahead-keep.txt`).

## E1 and E2

- **E1 passes.** Every pair of the plans and two players who press nothing, 100 rounds each: the longest round is 75 s, and each names a winner or a draw. "Undo" is left out: no press gives back a slice.
- **E2 passes.** The full puff that puts out the last flame: the leader at second 65 does not win in 334 of 1000 rounds, and in 327 of 1000 a press turned it. 100 are needed.

## Odd plans (card G-36), against "Act"

| Plan | Result |
|---|---|
| Preparation of at least 0.2 / 0.4 / 0.6 / 0.8 of a breath, begun only at the distance that fits | 0.0 / 0.0 / 1.0 / 7.5 won |
| Always a full breath, held again at once | 44.0 : 52.5 |
| Dark leader stays dark and runs away | 48.0 : 47.5 |
| Lets the dark rival take the light at once | 27.5 : 64.5 |
| Pushes the dark rival off with puffs | 43.0 : 52.0 |
| Dark player blows at the burning one | 1.0 : 99.0 |
| Steps back from big cheeks | 50.5 : 43.5 |
| 7.5 presses a second | 0.0 : 100.0 |

**Preparation against acting at once:** full breaths win 100.0% against taps from close by, 0.0% lost. By hand: five candles take 2.1 s with five taps (within 110), 2.8 s with three half breaths, 1.7 s with one full breath and one tap. Preparation pays by about 0.4 s.

## Lines to write into the rule

1. **The dark leader.** A dark cake cannot lose a slice, and its figure (380) outruns the burning one (300). A leader by two slices may stay dark until the end. This wins nothing extra against "Act" (48.0 : 47.5), and it looks dull. If people do it: "A cake that has been dark for 4 s while the other one burns gives one more slice, and again every 4 s." Measured with this line in force, all cells of Q5, all rows of the clock, E1 and E2 have the values above, and the dark leader has 46.5 : 49.0 (`table-fee4.txt`, `extra.txt`).
2. **The spark.** "Throws both figures 200 apart" has two readings: each is thrown 200, or 200 lie between them. Write "throws each figure 200 away". With the other reading "Act" against "Act" is 48.5 : 47.5; the rest of the table is not measured.
3. **The direction of the puff.** While both cakes burn, the head turns by itself, so the 35 degrees never matter and nobody can circle behind a puff. Take "circle behind the puff" out of Q7. Two answers stay: blow first, or step out of 280.

## Places where the model decides what the text leaves open

| Open | Value taken |
|---|---|
| Spark | Each figure moves 200, at once |
| Slide after a hit | At once, stops at the wall |
| Hit on a dark cake | It slides too, and loses no slice |
| Speed of a dark player who breathes in | 380. With 200, "Act" against "Act" is unchanged |
| Blowing at a dark rival | The figure faces the rival for one step, then turns away |
| Error of the aim | None, because the head turns by itself. The designer's model errs by up to 36 degrees |
| Growing while dark | No growth; the 2.5 s start again after a light |
| Both dark, one takes the match | The other one can then take a light from that cake by touch |
| Several matches | The match stays until a cake burns; both can take it in the same step |
| Breath held when the rival goes dark | The burning one keeps it, until 2.5 s or the touch |
| Both players see | The picture of the step before, and act at the same time |

## Q1 to Q8

- **Q1** holds: second 10 acts. In the model the first dark cake comes at 3.1 s, so the pictures come earlier than written.
- **Q2** holds.
- **Q3 in doubt.** The dark cake that needs a burning one shows the rule. Ask a stranger after ten seconds.
- **Q4** holds: two for steering, one held.
- **Q5**: the act is the breath begun early. It exists whenever both cakes burn.
- **Q6**: with the presses of "Act" 13.5 s (18%); with 7.5 presses a second 64.2 s (86%). The key works again 0.5 s after each puff. A dark player's key works, but blowing then wins 1.0% of rounds, so its use is small.
- **Q7** holds with two answers, see line 3.
- **Q8** holds.
- **G-30 and G-35** hold: candles without a score for the first person; the dark one runs and is the fastest figure.

## Owner's rule trick (test T3)

The pitch builds on the JRPG trick "Stack, then strike" (card G-15): the breath is the preparation and the puff is the strike. Preparation pays by arithmetic. Growth steps and money are left out, and the pitch says so.

## Another change that was tried

A full breath that puts out all five candles keeps the four conditions (the highest clock row stands at 62.0 against 52.5, 9.5 points), and full breaths win every round against short ones. E2 then has 96 of 1000 and misses, and a cake goes dark about every 2 s (`table-repaired.txt`, with the line of 4 s). Four candles stay the better value.

## A find that nobody asked for

A candle that was just blown out can catch fire again through its own smoke: a flame held to the thread of smoke jumps down to the wick. General knowledge, no source read. The dark cake could trail five threads of smoke towards the burning one, and the light could run along them. The room then sees who needs whom, which helps Q3.

## Proposals for cards

1. **When holding a charge costs nothing, the best plan holds it always.** A pitch with a charge gets one plan that starts again as soon as the key works. Here it won 100.0 : 0.0 against the designer's plan. Changes: row b of the kickoff, beside G-36. Agent model; hypothesis.
2. **A state of loss that protects from further loss is a refuge for a leader.** The check plays a leader who stays in it. Here it gave no gain (48.0 : 47.5), and a small fee closes it. Changes: G-36. Agent model; hypothesis.
3. **A waiting plan that copies the start of a press is stronger than one that answers its result** (12.0% against 0.0% here). Changes: how N1 is measured. Agent model; hypothesis.

Next study item: how well people judge a filling charge from two metres, because the pitch rests on it.

**One question for the owner's play:** when the other one's cheeks are full, do you step back or blow first, and did you see it in time?

## Not measured

- The full table with the second reading of the spark.
- Whether people see a full breath from two metres, and whether they name the theme. Only people can show this.

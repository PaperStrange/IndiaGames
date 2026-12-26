# Check of pitch 2, "Who Put Me in Reverse?"

**Word: repairable.** As written, the strongest plan drives into the pond on purpose whenever the roof is empty: the splash is free once the glow is over, it brings a duck, and the key works from the water. That plan wins 85.0% to 15.0% against the best plan that stays on land. One change removes it: every splash gives the other player 1 point, with or without the glow. Q6 and Q7 leave the pitch in doubt before and after the change.

Evidence class: agent model, 200 rounds a cell, sides exchanged on every second round. Nobody has played it. Fun and understanding are open.

Commands, from `models/check-2/`:

- the whole list with other values of the rule: `node measure.mjs '{"isEverySplashPoint":true,"restSeconds":0.6}' '{"answerLow":0.3}'` (rule, then hand)
- with the plan for "Act" given, which leaves out the search: `node measure.mjs '{"isEverySplashPoint":true}' '{}' sure-careful`

Outputs: `final-original.txt` and `final-point.txt` hold the search for "Act" (both stop at their time limit after it), `list-original.txt` and `list-point.txt` the tables. The other files hold unfinished runs of further values.

## The repair, in the numbers of the rule

| Part | Text now | Text with the repair |
|---|---|---|
| Splash | 1 point for the other player while the lever glows; without the glow nothing | A car whose middle leaves the circle gives the other player 1 point, at any moment and whoever pulled |
| The lever glows | 1.5 s, decides the point | 1.5 s, a picture only |

Everything else stays. The rule becomes one sentence shorter.

## Limits and numbers

Limits 1 to 5 are kept: both keys act on both cars; both steer from second 0 and pull from 0.7 s; 75 s; one key; the theme word appears nowhere in the rule's pictures. The title shown on the screen has "Reverse", which is a neighbour of the theme and no synonym.

| | Text as written | With the repair |
|---|---|---|
| N1, Act against the stronger Wait | 98.5 to 0.5 | 97.5 to 2.0 |
| N2, the friend splashes within 1.5 s of the pull | 100% within 15 s, middle first 2.2 s, 18.0 a round | 100% within 15 s, middle first 2.2 s, 22.5 a round |
| N3 | Theme 3, act 2, by reading | The same |
| Mean result | 10.3 to 8.0 | 12.6 to 10.2 |
| Splashes without the glow, both cars | 11.4 | 0.3 |

## The plans

- **Designer's Act** (`edge-hunt`): pulls when the rival's back is under 110 from the water and its own back has over 130.
- **sure-careful, Act with the repair**: drives for ducks and keeps room behind; pulls when the rival would be in the water before being able to answer, or cannot be saved and has an empty roof; checks that its own car survives the turn and a turn back; pulls back when its own car is lost otherwise.
- **dive-sure, Act of the text as written**: the same pulls; with an empty roof and no glow it drives into the water.
- **Wait**: each of "never" and "answer" with three ways of steering: hunting ducks, staying in the middle, hunting with room behind. The stronger is "answer" in the middle in both rules. The model gives the answering driver the same delay of 0.28 to 0.48 s.
- **Stay behind**: pulls only when at least 2 points behind, and freely in the last 15 s.
- **By the clock, plan b**: the extra press comes with a full roof and a safe own back, because the next duck would then be wasted.

## Table for Q5

Text as written, Act = dive-sure:

| Row against column | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 53.0 to 46.0 | 98.5 to 0.5 | 92.0 to 7.5 |
| Wait | 0.5 to 99.5 | 0 to 0, all draws | 16.0 to 65.5 |
| Stay behind | 7.0 to 92.0 | 59.5 to 18.0 | 52.0 to 44.5 |
| Clock 0.5 s (rest), b | 48.0 to 51.0 | 99.0 to 0.5 | 93.0 to 6.5 |
| Clock 0.7 s (opening), b | 48.0 to 51.0 | 99.0 to 0.5 | 93.0 to 6.5 |
| Clock 1.2 s (splash), b | 52.5 to 46.5 | 98.5 to 1.0 | 95.5 to 4.5 |
| Clock 1.5 s (glow, duck rest), b | 47.0 to 49.0 | 99.0 to 0.5 | 91.5 to 7.0 |
| Clock 6.32 s (one duck), b | 53.5 to 45.5 | 97.5 to 1.5 | 93.5 to 5.5 |
| Clock 18.97 s (whole roof), b | 53.0 to 46.0 | 98.5 to 0.5 | 92.0 to 7.5 |

With the repair, Act = sure-careful:

| Row against column | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.5 to 49.5 | 97.5 to 2.0 | 92.5 to 7.0 |
| Wait | 4.5 to 95.5 | 0 to 0, all draws | 38.0 to 51.5 |
| Stay behind | 7.0 to 93.0 | 44.0 to 44.0 | 52.0 to 44.5 |
| Clock 0.5 s (rest), b | 54.0 to 45.0 | 99.0 to 0.5 | 95.5 to 4.5 |
| Clock 0.7 s (opening), b | 54.0 to 45.0 | 99.0 to 0.5 | 95.5 to 4.5 |
| Clock 1.2 s (splash), b | 48.5 to 51.5 | 98.5 to 1.0 | 93.0 to 6.5 |
| Clock 1.5 s (glow, duck rest), b | 52.5 to 45.5 | 99.5 to 0.5 | 91.5 to 7.5 |
| Clock 5.6 s (one duck), b | 48.5 to 50.5 | 98.0 to 1.5 | 90.5 to 8.0 |
| Clock 16.8 s (whole roof), b | 49.5 to 49.5 | 97.5 to 2.0 | 92.5 to 7.0 |

The added presses of the whole-roof row change no round in either rule, so that row gives no evidence on timing. Plan a, presses at the interval alone, wins at most 18.5% (as written) and 16.5% (repaired) against Act.

**Conditions, both rules:** 1 passes. 2 passes (0% against 98 to 99%). 3 passes. 4 passes in each row; the largest difference is 4.5 points.

## Odd plans (G-36), against Act

| Plan | As written | With the repair |
|---|---|---|
| Accept the penalty: dive for the pond duck | It is Act; best plan on land against it 15.0 to 85.0 | 17.0 to 82.5 |
| Designer's Act | 0.0 to 100.0 | 2.0 to 98.0 |
| Prepare: pull only with 2 ducks or more | 0.5 to 99.5 | 1.0 to 98.5 |
| Prepare: pull only with a full roof | 0.0 to 100.0 | 1.0 to 99.0 |
| 7.5 presses a second | 2.0 to 98.0 | 5.5 to 94.0 |
| Stay in the middle, sure pulls | 6.0 to 94.0 | 19.5 to 80.5 |

Two modes, pulls of both players in a round, with the repair: 18.2 while the puller goes forward, 18.7 in reverse, 13.9 from the water. No mode is quiet. The pitch promises no big act after a preparation, holds no pretence and no dash. Steps of a fifth do not exist on a roof of three ducks, so the preparation has the steps 1, 2 and 3.

## Q1 to Q8

- **Q1 to Q4**: the answers hold by reading. Second 6 with a car in the pond fits the middle first splash at 2.2 s.
- **Q5**: the act exists from 0.7 s to the end.
- **Q6, in doubt.** With the repair a player who plays Act has a key without effect for 47.8 s (63.8%), highest round 57.3 s; the longest stretch is 7.3 s on average and 14.3 s at most. As written: 46.9 s (62.6%), highest 57.0 s, longest stretch 7.6 s. The 21.5% of the pitch belongs to a plan that presses less. At 7.5 presses a second: 73.3 s (97.7%), highest 73.9 s, longest stretch 28.0 s when both do it and 51.1 s for one against Act. Steering works all the time. The key returns 0.5 s after a pull, with the next duck, or after a splash.
- **A duck that hops onto an empty roof after some seconds** would shorten this. With 4 and with 6 s the designer's Act lost every round or nearly every round to a car that stays in the middle, and driving for ducks still beat the middle, 73.0 to 27.0 and 89.0 to 11.0. Their tables for Q5 are not measured, so this is an open point for the owner's pick and no part of the repair.
- **Q7, in doubt.** The window of 0.4 to 0.9 s is by the designer's arithmetic; the called player of G-21 is not measured. The call "Red, behind you!" names a fact, and Red can steer, pull first or pull back, so it is no order (G-22). A lever that creaks 0.4 s before it turns takes the surprise away in the model: pulls that count on surprise then lose 11.0 to 88.5 to the designer's Act. It is not proposed.
- **Q8**: holds by reading.

## Two checks of the round

- **E1 passes** in both rules: every pair of Act, Wait, Stay behind, Undo, the six clock rows and a player who presses nothing, 100 rounds a pair; the longest round is 75.0 s, with a winner or a draw each time.
- **E2 passes** in both rules, by a pull in the last ten seconds that ends in a splash: as written 134 of 1000 rounds turned by a press (lead changed in 136), with the repair 109 of 1000 (lead changed in 110, 15 level). The limit is 100, so 109 lies close to it.
- **Undo, a doubt beside the pitch.** A player who pulls back 0.28 s after every pull wins 68.0 to 25.0 against Act with the repair and 71.0 to 25.5 as written, because this Act expects an answer after 0.38 s on average. When Act expects 0.28 s and the rival answers in 0.28 s, Act wins 91.0 to 8.5 with the repair and 96.5 to 3.0 as written (`quick-answer-*.txt`). Two people have to learn how fast the other one is. A key rest that holds both keys for 0.5 s was tried against this; its tables are not measured, and in the search each of three plans beat another one, so it is no part of the repair.

## What the text leaves open, and the value in the model

1. Both cars return to the middle in the same moment: no push at distance 0; they part by their random noses.
2. The return itself takes no account of a car that already stands in the middle; the push of 44 applies at once.
3. A duck may appear under a car and is taken when its 1.5 s are over. The first duck can be taken from second 0.
4. A pull by a player in the water costs a duck, counts for the tie, and turns the gear of the car in the water as well.
5. An empty roof gets its pond duck at the return, so a player who enters the water with an empty roof has no pull during the 1.2 s.
6. A duck taken in the same step in which the car leaves the circle counts.
7. A press during the rest is lost and is not kept for later.
8. The gear shows in the water; a car returns in the gear of the lever.
9. A second pull during the glow starts the 1.5 s again.
10. The end: the last step counts, and a car that has not left the circle at 75 s gives nothing.
11. The push of two cars into the water gives a point with the repair, and with the text only during the glow.

## Owner's rule tricks (T3)

The pitch builds on none of the three (day and night, circle of counters, stack then strike). A roof of three ducks looks like a stack, and saving it loses 99.0% of rounds.

## Cards proposed

- **A free accident that hands out a resource becomes the best supply.** Agent model: with a pond that gives a duck for a free splash, the diving plan won 85.0 to 15.0; with 1 point for every splash it lost 82.5 to 17.0. Use: for each mishap, write what the player gains and loses by causing it on purpose. Hypothesis. It changed the word from strong to repairable and gave the repair.
- **A pull that can be pulled back is judged by the time before the answer.** Agent model, with the repair: a plan that ignores the answer lost 31.5 to 64.5 against a driver who only answers; the plan that pulls when the rival is in the water before 0.38 s won 97.5 to 2.0 against the stronger Wait. Use: a second "Act" is written against the answering Wait first. Hypothesis. It changed the Act of the tables, and without it condition 1 would have read as failed.
- **Used cards**: G-36 (the diving plan came from "accept the penalty", which decided the word), G-18 (Q6 as a doubt), G-6 (the price of a splash), G-21 and G-22 (Q7 as a doubt; no change to the word).

**Next study item**: how long an empty hand may last while steering still works. **The question for the owner's play**: when your roof is empty, do you hunt a duck with pleasure, or do you wait for your key?

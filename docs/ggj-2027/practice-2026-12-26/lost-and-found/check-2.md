# Check of pitch 2, "Keep Your Head"

Evidence class of every number: agent model of `game-master` (`models/check-2/check.mjs`, 60 steps a second). Nobody has played the game.

## The word

**Repairable.** Weakest point: a lunge has no price. By arithmetic, lunging again and again covers (220 + 0.7 × 360) / 0.9 = 524 px/s, and 493 px/s with a head under the arm, against 360 and 320 px/s on foot. In the model a player who only presses 7.5 times a second wins 55.5% of rounds against the strongest plan (41.0%), so the choice of the moment is worth nothing.

## The change, for the designer to copy

| Part | Value |
|---|---|
| A lunge that hits nobody | After the 0.2 s the player goes on at 120 px/s until 0.9 s after the press. A hit ends this at once: full speed again |

Constant lunging then covers (220 + 0.7 × 120) / 0.9 = 338 px/s, which is slower than a free runner (360). It stays above the 320 px/s of a thief, so a thief in reach still has a reason to lunge away. With 80 px/s the lead of "Act" over "Wait" is 20.0 points and E2 is 107; with 120 px/s the lead is 42.5 points and E2 is 112.

## The plans

- **"Act"** (stronger than the designer's plan, which wins 0% against it, before and after the change): run to the place where a loose head will be when you arrive, the nearest one you reach first. When the rival reaches it first and is within 330 px, strike the rival. Lunge towards every goal more than 60 px away, also in flight. Keep the key back when the rival can be hit soon (within 420 px), and lunge from 200 px.
- **"Wait"**: steers as "Act", answers each press with one press. It is the strongest of five waiting plans. The four others (three that never press, one that stands and answers) win 0%.
- **"Stay behind"**: keeps at most one second behind level until 15 seconds before the end, then "Act".
- **"By the clock"**: 0.2 s lunge, 0.5 s roll and stumble, 0.7 s opening, 0.9 s pause, 1.2 s protection. Plan b is the stronger one in every row and gives the same rounds as "Act", which already lunges whenever the key is free and nothing is lost by it.

## Table for Q5, with the change in force

Rounds won by the row, then by the column, in percent; 200 rounds a cell, sides exchanged.

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| Wait | 25.5 : 68.5 | 0 : 0 | 37.5 : 52.5 |
| Stay behind | 15.5 : 80.0 | 56.0 : 35.5 | 47.5 : 42.5 |
| Every 0.2 s, plan b (plan a: 7.0) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| Every 0.5 s, plan b (plan a: 7.5) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| Every 0.7 s, plan b (plan a: 4.0) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| Every 0.9 s, plan b (plan a: 4.5) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| Every 1.2 s, plan b (plan a: 8.5) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |

1. Passed, lead 42.5 points. 2. Passed: two who wait win 0% together, two who act 97.5%. 3. Passed: 15.5 against 49.5. 4. Passed in each row. 7.5 presses a second win 10.0% against 86.5% for "Act".

## The numbers, as written and with the change

| | Pitch says | Own model, as written | With the change |
|---|---|---|---|
| N1, "Act" : "Wait" | 88.5 : 8.0 | 93.5 : 5.0 | 70.0 : 27.5 |
| N2, a head is taken under the arm | 100%, 31.1 a round, second 2.5 | 100%, 22.9 a round, second 2.1 | 100%, 27.3 a round, second 2.1 |
| N2 at the size of the sentence ("run away with it": carried for at least one second) | not given | 100%, 14.5 a round, second 3.0 | 100%, 17.6 a round, second 3.0 |
| 7.5 presses a second against "Act" | not given | 55.5 : 41.0 | 10.0 : 86.5 |
| Q6, seconds with the key off, "Act" | 16.5 s, 22% | 57.1 s, 76% | 58.0 s, 77% |
| Q6 at 7.5 presses a second | 72 s, 96% | 70.7 s, 94% | 70.7 s, 94% |
| E1, longest round | not given | not measured | 75.0 s in 45 pairs of 100 rounds, standing still included; passed |
| E2, rounds turned by a press, of 1000 | 22.5% changed, presses not left out | 124 (124 changed), 33 level at ten seconds | 112 (113 changed); passed, 34 level at ten seconds |

N3: at second 10 the body with no head shows the theme, and the thief with two heads shows the act: one of each. Passed by reading; no picture exists.

## The five limits

1, 2, 3 and 4 are kept: both act on each other, both steer from second 0 with the key from 0.7 s, 75 s, one action key. 5 is kept in the text given. The Japanese and Chinese titles are not written yet, and the idioms for "losing one's head" stay out of them.

## The answers

- **Q1, Q2, Q3, Q4, Q8**: hold. Second 3 fits the model: the first head is under an arm at 2.1 s in the middle round.
- **Q5**: the lunge exists from 0.7 s to the end. Holds with the change.
- **Q6**: take 58 s (77%) and 70.7 s (94%). Steering works throughout, nobody is ever out, and the key is back after 0.9 s at the latest, so the pitch is in no doubt here (G-18).
- **Q7**: the window is about 1.0 s: a rival 640 px away runs until 270 px remain (lunge 220, reach 50), 370 / 360 = 1.03 s. The pitch says 1.3 s. When both run for one head, the rival arrives at the watched spot and the room has no lead (G-20).
- **E2 act**: the lunge that knocks a head loose. It turns 11.2% of rounds, close above the 10% asked for.
- **G-6 sentence of the pitch**: "in reach after about six seconds" holds on foot (220 / 40 = 5.5 s). It leaves out that both can lunge.

## Cases the rule leaves open

- Each holds the other's head: both score (as in both models). Say so.
- Both within 45 px at the same distance: the owner gets the head (as in both models).
- A lunge that passes over a loose head takes it.
- Equal whole seconds are a draw: 2.5% of rounds.

## Against the cards and the owner's tricks

- Supported: G-1 (sentence), G-2 (theme as the rule), G-3, G-16 (waiting and staying behind lose), G-22 (the best act depends on whether the rival or the head is closer), G-30, G-35 (the loser's key lunges).
- Contradicted: G-5 and G-6 by the lunge without a price. The change answers both.
- In part: G-32. The pitch names it as its origin, and both are hit at the same instant 1.9 times a round, within 15 s in 27% of rounds. The shared mishap is a rare extra here.
- T3: the pitch builds on none of G-13, G-14 and G-15.
- Open for people: whether a headless player knows the own body and head, and whether chasing the own head stays funny.

## Cards

- **G-6 changed the word, a number and gave the repair**: comparing the average speed of lunging with running named the weak point and set the 120 px/s.
- **G-32** changed a number: the shared mishap is counted. **G-20** limited Q7. The other cards: nothing.
- Time of the check against the cards by the clock: 10:10:17 to 10:10:32, 0.3 minutes, after the cards had been read in full at 10:05.

Proposed card: "A quick dash with a pause is compared with running by its average speed: (dash distance + walking distance in the pause) / whole period. Above the running speed, constant pressing is the best plan." Evidence: agent model, this file. Use: every pitch with a dash, in one minute, and the dash of `templates/game-starter/`. Status: hypothesis.

Next study: item 1, arena and chase games, because this pitch is a chase and the cards hold no source on how a chaser and a runner are priced.

Find nobody asked for, a hypothesis with no source read: tag rugby. The tag hangs visibly on the belt, and the one who pulls it holds it up and calls out. The thief could hold the head up high for half a second, a picture for the room and a chance for the owner.

**The one question for the owner's play**: after a missed lunge, do your hands accept the 0.7 slow seconds as your own mistake?

## The command

From `models/check-2/`: `bash run-all.sh <suffix> missSpeed=120` measures this list and writes one file for each of the parts `plans`, `table`, `clock`, `turn` (E2) and `ends` (E1). Any value of the rule can follow as `name=number`, for example `node check.mjs table missSpeed=80 dashPauseSeconds=1.1`. The rule as written is `missSpeed=360`.

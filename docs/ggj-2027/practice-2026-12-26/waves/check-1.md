# Check of pitch 1: Bathtub Manners

Evidence class: agent model, 200 rounds a cell, sides exchanged on every second round (`models/check-1/`). The errors of people are the designer's assumptions. Nobody has played it.

**Word: repairable.**

## Weakest point

A rise of 80% (0.72 s) beats the full rise (0.9 s). The hill of 0.8 takes the crown and comes back to its maker with 0.53, below 0.6, so it is harmless to them. Any rise from 0.54 s takes a crown alone, which contradicts the pitch's line "a drop from a short rise takes one only together with other water". The designer compared the full rise with 35% only.

As written, the full rise from the same seat (180) wins 8.5% against 87.5% for the 80% rise; from its best seat (250) 18.5% against 76.5%. The promised full drop then occurs within 15 s in 82% of rounds (N2 asks for 90%).

## The change

**A crown taken by the rival's full drop (rise of 95% or more) counts 2 points; every other tumble counts 1.** All other numbers stay. The picture needs a visible sign for the full height and for the two points.

The text also has to state: a bather's own hills count for that bather only after they have met a wall. Read literally, each drop takes its maker's own crown at once, because two hills of 1 start within 60 px. My model uses this wording.

## Measured with the change in force

**"Act"**: sit about 250 px from your own wall, hold the key again during the rest, rise to the top, stay up while water that takes a crown arrives within 0.7 s, then drop. As written, a plan of this kind won 98.5% to 0% against the designer's "Act".

**"Wait"**: one full drop for each rise of the rival (1.5% against "Act"; never pressing wins 0%).

| Rounds won by the row, in percent | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 37 to 43 (one plan, both sides) | 98.5 | 96.5 |
| Wait | 1.5 | 0 | 28 |
| Stay behind | 0.5 | 50.5 | 43.5 |
| Every 0.25 s (rest), plan b | 51.5 | 95.5 | 97.5 |
| Every 0.9 s (whole rise), plan b | 50 | 97.5 | 97 |
| Every 1.0 s (tumble), plan b | 50 | 97.5 | 97 |
| Every 1.5 s (longest lift), plan b | 19 | 79.5 | 91 |
| Every 1.6 s (protection), plan b | 16 | 76.5 | 91.5 |
| Every 0.27 s (one step, above the water) | not measured | not measured | not measured |

- **1**: passed, 98.5 to 1.5. **2**: passed, 80 to 0. **3**: passed, 0.5.
- **4**: with 200 rounds the row of 0.25 s lies 8.5 to 14.5 points above "Act" against itself. Repeated with 1000 rounds: 45.0 against 41.5 and 39.4, a difference below 10, passed. That row is nearly the same plan as "Act". The rows of 0.9 s and 1.0 s have 200 rounds only and lie 7 to 13 points above.
- **N1**: 100% to 0% against never pressing. **N2**: 100% of rounds within 15 s, median 2.1 s, 27.1 times a round. **N3**: 2 and 2, as the pitch counts.
- **Full preparation against acting at once**: against 35%, 100% to 0%; against 62%, 80% to 15% at that plan's best seat; against 80%, 49.5% to 45.5% at its best seat (180) and 63.5% to 35% at seat 250. Full and nearly full are about equal.
- **Q6**: "Act" at most 27.0 s of tumbles (45%), 31.8 s with the rests (53%). At 7.5 presses a second 25.1 s, and 53.5 s with the rests (89%), because each tap ends in a rest. The key works again after at most 0.5 s in a tumble (the kick), then at its end, and 0.25 s after a drop. The pitch's 30% and 38% leave the rests out.
- **E1**: 289 pairs with 100 rounds each, longest 60 s; every round ends by the clock. In that run "Wait" and "Stay behind" pressed again in each rest; with the plans of the table: not measured.
- **E2**: 87 turned of 1000 (802 with a leader). The sheet asks for 100: **missed, shown with its number**. As written, with a full-rise "Act": 104.
- **Holding the key all the time**: 13.5% against 77.5%. As written it won 49% to 39% against the designer's "Act".

## Limits and answers

- Limits 1 to 5: kept. The on-screen texts do not exist yet; limit 5 also covers words such as "swell" and "surge".
- Q1, Q3, Q7, Q8: answered by a picture. Q4: at most two keys. Q5: holds with the change.
- Q2: "My hair!" fits the act. Own water still gives points: 1.9 tumbles a round between two of "Act", 7 to 9 between less practised plans. The promised laugh from one's own water becomes rare as players improve.
- "Behind!" (0.46 s at the wall side): shorter than a call and a press together; at 250 px about 1.0 s remain. Whether a call helps: not measured.
- T3: builds on the owner's trick G-15. The growth steps and the money in the owner's words are absent.
- Steering: one seat near 250 px is best or close to best. Steering may become a habit of one place; a person's play decides.

## Cards

- **G-15** (at which preparation passes plain strikes) made me test rises between 35% and 100%. It found the weakest point, changed the word from "strong" to "repairable" and gave the repair.
- **G-16** ("only holds the key") added the plan that never lets go.
- **G-18** added the rests to Q6.
- Minutes for the check against the cards: not measured as a block. The cards were read between 09:41:47 and 09:43:02 and shaped the plans; the clock readings around the last look, at G-15 alone, were both 09:52:32.

**Proposed card** (agent model): a preparation is compared with every shorter preparation in steps, because the nearly full one can keep the hit and lose the price.

**Next study item**: 12, how one growth step carries a short fight. **Find nobody asked for**: children in a pool rock the water together until it spills over; one tub in which both add to the same hill could be the play before the round starts. **Question for the owner's play**: do you wait for the top, or let go as soon as the rival sits?

## Command

From `models/check-1/`, with other values of the rule in the first argument and the plan "Act" in the second:

`node measure.mjs '{"fullPoints":2}' '{"height":1,"ahead":0.7,"wallDistance":250,"extra":0}' table > out.txt`

`act` in place of `table` gives the shorter rises, `ends` gives E1 and E2 (it needs more than 45 s while others compute). `node tournament.mjs '{"fullPoints":2}' '[0.8,1]' > out.txt` finds the strongest "Act".

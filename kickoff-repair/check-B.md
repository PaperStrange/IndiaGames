# Check of pitch B, "Half of Your Teapot"

27 December 2026, game master. Agent models only: nobody has played this. Statements about fun or understanding are hypotheses. Models and outputs: `models/check-B/`.

## The word: repairable

Every measured condition passes with the rule as written. The weakest point is Q7: the room has 1.33 s (middle) from the third drop to the hit, and a call and a press have to fit in it. Rule 6 also leaves two cases open that change a result (when the drops of a bump are counted, and pieces that move in a clash). The four changes below lengthen the window to 1.65 s and close both cases. Cells that the clock limit cut off read "not measured".

## The changes

| | Rule | Text | Change |
|---|---|---|---|
| C1 | 4, 9 | The lid rattles 1.2 s | 1.5 s, also for a third drop that is gathered again |
| C2 | 2, 3 | 0 drops at the start, 5 drops on the table | 1 drop in each pot at the start, 6 drops on the table. This keeps the first big hit early although the rattle is longer |
| C3 | 5, 6, 8 | Open | The working drops of a bump are fixed at the press. In a clash both pots give the pieces that they owed before the clash, at most as many as they had then |
| C4 | 1, 6 | Three drops bring 6 pieces | 8 pieces. The longer rattle makes the wait for the third drop dearer: with C1 to C3 and 6 pieces the full bump loses 44.0 : 53.0 against the bump after two drops, which breaks the promise of the pitch. With 8 it wins 63.0 : 34.0 (with 7: 58.0 : 40.0) |

**The smaller repair.** C3 alone closes the open cases and leaves Q7 in doubt. The full bump then wins 62.5 : 35.5 against the bump after two drops, N2 is 93.0%, E2 is 195 of 1000, and the window stays at 1.33 s (`c3-*.txt`).

C1 to 1.6 s without C2 gives an N2 of 87.0% and misses the limit, and 2.0 s gives 83.5% (with C2's extra starting drop alone 87.0%). With C2, 1.8 s gives 93.0% and a window of 1.95 s (200 rounds, N2 alone was measured). The designer may take 1.8 s when the whole list is measured with it.

## Numbers against their limits

| | Limit | Rule as written | With C1 to C4 |
|---|---|---|---|
| N1, "Act" : never pressing | lead of 15 | 100.0 : 0.0 | 100.0 : 0.0 |
| N1, "Act" : answering each press | lead of 15 | 100.0 : 0.0 | 100.0 : 0.0 |
| N2, six pieces jump over by second 15, 200 rounds | 90% | 93.0% | 90.5% |
| N2, the same with 1000 rounds | 90% | 91.8% | 92.2% with 6 pieces (C1 to C3); with 8 not measured |
| N2, times in a round; middle first time | | 8.2; 5.10 s | 7.2; 4.30 s |
| N3, theme / act on the screen at second 10 | 1 / 1 | 2 / 2, read in the text | 2 / 2 |
| E1, longest round | 75 s | 75.00 s in 5500 rounds, each with a winner or a draw | not measured; the changes touch no clock |
| E2, turned by a press, of 1000 | 100 | 187 (lead lost in 190) | 196 (lead lost in 197) |
| Q6, key at rest with "Act" | | mean 29.3 s, worst 40.8 s (54%) | mean 29.4 s, worst 41.6 s (55%) |
| Q7, third drop to hit: fastest tenth, middle, slowest tenth | | 1.20, 1.33, 1.67 s | 1.50, 1.65, 2.00 s |
| Full preparation : at once / after one / after two | wins more | 78.0 : 17.5 / 69.0 : 28.5 / 58.0 : 38.5 | 87.0 : 12.5 / 83.5 : 16.5 / 64.0 : 33.0 |
| All big hits by the same player, of 1000 rounds | information | 7 (0.7%) | 14 (1.4%) |
| The first four big hits by the same player | information | 113 (11.3%) | 112 (11.2%) |
| All third drops by the same player; the first four | information | 0; 142 (14.2%) | 0; 102 (10.2%) |

N2 is close to its limit in both columns. The bots of the build measure it again. The drops, the field (y 170 to 590) and the speed are the values that move it.

## "Act", in words

Gather three drops, and wait for the glow. Then steer until the other pot lies on one of the eight lines of a bump, and bump. On the way:

- With fewer drops than the other pot and at least one, bump it as soon as it is in reach. This takes one or two pieces and throws it back.
- With 0 drops, a bump that misses costs no drop. Use it to travel to a drop that is more than 150 away.
- When the other pot is about to glow, stay off its eight lines and out of its reach.
- In the last 3 s, when level or behind, bump with any drop.

Steering is chosen ten times a second, the press is checked in every step, and each hand has an error of 14 px on each axis. Everything that belongs to the other player, and each new or taken drop, is seen 0.3 s late. A pot knows its own drop at once.

**How it was found.** The first "Act" (the designer's plan with the delay) lost to the plan that also bumps early, travels by empty bumps and keeps away: 8.5 : 89.0. This became "Act" (first change). Keeping away more firmly beat that one by 60.0 : 38.0 and became "Act" (second change, the end of the search). Against the last "Act" no plan of the list wins 15 points more than it loses: a narrower aim gives 53.0 : 44.0, all others lie below. These first comparisons ran with steering chosen in each step.

**The designer's drops without delay.** A player who sees the drops at once wins 64.0 : 34.5 against the same plan with the delay. The delay costs about 30 points, so the models of the designer flatter the gathering. With the delay the four conditions still hold.

## The table for Q5

Rounds won by the row : by the column, in percent, 200 rounds a cell, sides exchanged on every second round. "Wait" is the player who answers each press; never pressing gives the same 0.0 : 100.0 against "Act".

**The rule as written**

| Row | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 47.0 : 46.5 | 100.0 : 0.0 | 80.5 : 16.5 |
| Wait | 0.0 : 100.0 | 0.0 : 0.0 | 3.0 : 96.5 |
| Stay behind | 18.0 : 76.5 | 97.5 : 1.5 | 46.0 : 46.0 |
| Clock 0.4 s (slow walk), b (a 5.0 : 93.0) | 36.5 : 58.5 | 100.0 : 0.0 | 66.5 : 24.5 |
| Clock 0.7 s (wobble), b (a 2.5 : 97.5) | 36.5 : 58.5 | 100.0 : 0.0 | 66.5 : 24.5 |
| Clock 0.8 s (key), b (a 5.0 : 93.0) | 36.5 : 58.5 | 100.0 : 0.0 | 66.5 : 24.5 |
| Clock 1.0 s (new drop), b (a 4.0 : 95.5) | 39.5 : 57.0 | 100.0 : 0.0 | 70.5 : 27.0 |
| Clock 1.2 s (rattle, safe time), b (a 2.5 : 97.5) | 38.5 : 58.0 | 100.0 : 0.0 | 72.5 : 25.5 |
| Clock 0.92 s (one drop), b (a 4.0 : 95.5) | 39.0 : 56.5 | 100.0 : 0.0 | 65.5 : 31.5 |
| Clock 4.52 s (whole growth), b (a 2.0 : 98.0) | 46.5 : 47.0 | 100.0 : 0.0 | 80.0 : 17.0 |

Every plan b changes the result of rounds: 105 to 111 of 200, and 15 for the whole growth.

**With C1 to C4** (`p8-*.txt`)

| Row | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 52.0 : 44.0 | 100.0 : 0.0 | 73.0 : 25.5 |
| Wait | 0.0 : 100.0 | 0.0 : 0.0 | 0.5 : 99.5 |
| Stay behind | 30.5 : 65.5 | 99.0 : 1.0 | 47.5 : 47.5 |
| Clock 0.4, 0.7 and 0.8 s, b each (a 2.0 : 98.0 each) | 45.5 : 53.5 | 100.0 : 0.0 | 59.0 : 37.5 |
| Clock 1.0 s, b (a 2.5 : 97.5) | 41.0 : 55.5 | 99.5 : 0.5 | 64.5 : 32.5 |
| Clock 1.2 s (safe time), b (a 2.0 : 98.0) | 50.5 : 48.5 | 100.0 : 0.0 | 68.0 : 31.0 |
| Clock 1.5 s (rattle), b (a 0.0 : 100.0) | 45.0 : 50.5 | 100.0 : 0.0 | 73.0 : 25.0 |
| Clock 0.83 s (one drop), b (a 1.0 : 99.0) | 46.0 : 50.5 | 100.0 : 0.0 | 70.0 : 26.5 |
| Clock 4.67 s (whole growth), b (a 8.0 : 91.5) | 49.5 : 46.5 | 100.0 : 0.0 | 74.0 : 24.5 |

In plan b the added press comes only with 0 drops, because a miss with a drop gives one away. A key that rests ignores a press, so the intervals of 0.4 and 0.7 s give the same plan b as 0.8 s.

| Condition | As written | With C1 to C4 |
|---|---|---|
| 1. "Act" beats "Wait" by 15 | passes, 100 | passes, 100 |
| 2. Two who wait win fewer rounds together, by 10 | passes, 0.0 against 93.5 | passes, 0.0 against 96.0 |
| 3. "Stay behind" gains nothing | passes, 18.0 against 47.0 | passes, 30.5 against 52.0 |
| 4. "By the clock" gains nothing | passes in all seven rows, best 46.5 against 47.0 | passes in all eight rows, best 50.5 against 52.0. With C3 alone all seven rows pass, best 48.5 against 49.0 |

"Undo" is left out: a bump cannot be taken back, and pieces return only by a new hit.

**Other plans (rule as written, against "Act").** Bump at once 18.5 : 81.0, after one drop 31.5 : 65.0, after two 34.5 : 64.0, never bump early at the fuller pot 25.0 : 73.0, never travel by empty bumps 33.0 : 64.0, press so that the third drop starts to work during the bump 37.5 : 59.0, flee with the lead in the last 10 s 35.0 : 56.5.

## The five limits

1. Two people act on each other: yes. 2. From the opening second: yes, both run for drops, and an early bump works. 3. 75 s: yes. 4. One action key: yes, tapped. 5. The theme word: absent from the title and from "pieces". A person who reads only these two would not write the theme. "Honey" and "drops" are free of it. The lesson texts are not written yet and need the same reading, "glue" and "mend" included.

## The questions

| | Reading |
|---|---|
| Q1 | Holds. The first big hit comes at 5.1 s in the middle (4.3 s with the changes), so second 6 shows it in about half of the rounds |
| Q2 | Holds: six pieces jump over, "That's my spout!" |
| Q3 | Holds as a hypothesis: a gap closed by a foreign piece with a golden seam. It depends on seams that can be seen at a radius of 36 px, with 24 pieces on one body. A person decides this at the first playable |
| Q4 | Two for steering, one tap. Holds |
| Q5 | The bump with three drops, from second 3 on. Holds |
| Q6 | The pitch says 16.5 s and 22.4 s. A stronger "Act" also presses to travel and to bump early: 29.3 s and 40.8 s. At 7.5 presses a second the key rests for all 75 s in pieces of 0.8 s. The longest rest stays 0.8 s and nobody is out |
| Q7 | **In doubt as written.** The call names a place and leaves three acts: run, step off the line, or bump first for two pieces, which throws the hot pot 180 back. The last press that helps comes just before the hit. In 1.33 s the room has to see the rattle, call, and the player has to press; the player alone needs 0.3 s. With C1 the middle is 1.65 s. Whether a room calls in this time is a question for the rehearsal |
| Q8 | Holds: a huge pot in two colours beside a handle on legs |

## The owner's trick and the rule with a price (cards G-15 and G-6)

The pitch builds on "Stack, then strike" and gives what G-15 asks for: the worth of each step (0, 1, 2, 6), what the other side does meanwhile (gathers, or bumps early), and the sign of the prepared state (rattle, then glow). The run of a roguelike, its growth steps and its money are not in the pitch; the owner sees this as a gap between his words and the pitch.

| | Lowest | Highest |
|---|---|---|
| Gain of a bump | 0 pieces with 0 drops | 6 pieces, a change of 12 in the gap |
| Pieces for each drop | 1 with one or two drops | 2 with three drops |
| Price of preparing | 0.92 s for a drop, no rattle | about 4.0 s: three drops at 0.92 s and 1.2 s of rattle |
| Price of a miss | 0 drops: 0.4 s at half speed | 3 drops: one drop, 0.4 s, and a new rattle; about 2.5 s |
| Loss of the pot that is hit | 0 | 6 pieces and all drops, 0.7 s at half speed |

Three single bumps bring 3 pieces, the full one brings 6, so preparation passes plain strikes at the third drop and only there; two drops bring the same as two single bumps. The measured order agrees. A miss with the glow costs about 2.5 s against a gain of 6, so the glow is worth using at once. A pot with 1 to 5 pieces gives less than 6, so a full bump at a nearly empty pot pays less. That slows the leader by itself.

**A free way to travel.** With 0 drops a bump that misses covers about 267 px in the 0.8 s to the next press (172, then 50 at half speed, then 45), which is 333 px a second against 250 on foot. A player who leaves this out loses 33.0 : 64.0. The text does not name it. It gives the dry pot a use for its key, and it also makes empty bumps common, which is the thing that the designer wants to count as a misunderstanding. A slower walk of 0.95 s after a miss leaves the travel ahead (60.0 : 36.0), so I propose no change: the designer knows the case, and the hour test counts empty bumps close to the other pot.

## What the model decides where the text is open

| Place | Value in my model |
|---|---|
| When the working drops are counted: a bump during the rattle can touch after its end | As written: at the touch, so it brings 6. With C3: at the press |
| Clash with few pieces: the left pot's pieces move first, so a right pot with 3 pieces against 21 ends 3 better than the rule of equal hits gives | As written: left first. With C3: both counted before |
| A pot that is hit during its own bump | Its bump ends, with no lost drop and no slow walk for the miss |
| Does a rattling pot have "three drops" for rule 7 | Yes: a bump with fewer takes pieces and no drop, and the rattle runs on |
| "Thrown 180 straight away" | At once, in one step, away from the bumper; at the edge the pot stops there |
| A bump that meets a safe pot | It goes through. When the safe time ends while they touch, it hits |
| A pot in its safe time | May bump and hit |
| A wobble and the slow walk together | Half speed, once |
| Speed of a bump | Untouched by the wobble |
| A bump with 0 drops that hits | 0 pieces, a throw, and the wobble |
| A bump under way at second 75 | Counts nothing; pieces count at the touch |
| A drop under a thrown pot | Taken in the same step |
| Two pots that already touch at the press | Hit in the first step |

## Cards I propose (not in `docs/knowledge/`)

1. **A dash whose price is taken from a store is free when the store is empty.** Agent model, this file: with 0 drops a miss costs nothing, and the dash travels at 333 against 250 on foot; the plan without it loses 33.0 : 64.0. Work: for each dash with a price, the designer writes the price in the state in which the player owns nothing. Hypothesis.
2. **A longer warning for the room delays the promised moment.** Agent model: a rattle of 1.2, 1.6 and 2.0 s gives N2 of 93.0, 87.0 and 83.5%. A head start of one drop and one more drop on the table give most of it back. Work: a change for Q7 is always measured with N2. Hypothesis.
3. **A delay on things, too, changes the strength of a plan.** Agent model: seeing the drops at once is worth about 30 points (64.0 : 34.5). Work: the 0.3 s hold for every thing on the screen, and each player knows the own act at once. Hypothesis.

**A find that nobody asked for.** In the children's game of conkers, two people strike each other's chestnut in turn, and in a common way of counting the winner takes over the count of the loser. The strength is a history that the winner wears. The team could let each foreign piece on a pot keep the colour of its seam, so that a piece that changes hands three times shows three seams. This is general knowledge with no source read; it changes no rule.

**Next study item.** Conkers and marbles, played "for keeps": what keeps a player in the game who has lost most pieces. It fits this pitch, where a pot with 0 pieces plays on.

**The question for the owner's play.** When your lid rattles, do you wait for the glow or go at once, and did you decide that?

## The commands

In `models/check-B/`: `node run.mjs <n2|n2big|table|clock|e1|e2|search> act.fear=3 act.jab=1 act.hop=150`, with any value of the rule behind it, such as `atPress=1 evenSwap=1 rattle=1.5 startDrops=1 drops=6 piece3=8` for C1 to C4. The names stand in `RULE` in `pot.mjs`.

Outputs as written: `n2-3.txt`, `n2big-text.txt`, `a1-*.txt`, `search-3-*.txt`. With C1 to C4: `p8-*.txt`. With C1 to C3: `r-*.txt`, `n2big-repaired.txt`, `hop-slow.txt`. With C3 alone: `c3-*.txt`. Other values: `n2-r*.txt`, `n2-v*.txt`. The first search: `search-1.txt`, `search-2-*.txt`.

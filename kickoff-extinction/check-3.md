# Check of pitch 3, "Yours, I Think"

Evidence class of every number: agent model, 60 steps a second, starting sides exchanged on every second round, 200 rounds a cell, 100 a pair in E1, 1000 rounds in E2. Nobody has played the pitch.

**Word: repairable.** Weakest point: the exact moment of the slap decides nearly everything. Change: the twelfth rock takes 2 eggs and each nest starts with 13.
The change raises E2. It leaves the weight of an exact press in place, and only two people at the keys can say how much that matters.

Command: `node rock-check.mjs table '{"lastRockEggs":2,"startEggs":13}' contact2` in `models/check-3/`. The second argument takes other values of the rule, the third the plan that is "Act"; `search` compares plans.

## Limits, numbers, questions

| Point | Reading |
|---|---|
| Limits 1 to 5 | All held. Two act on each other from second 0, 72 s, one key, no theme word on the screen. Two names need care: "eggs" and the title pass, a word such as "dinosaur" would be close to the theme |
| N1 | Holds: 100.0 to 0.0 with "Act" below; 98.0 to 1.0 with the plan "late" |
| N2 | Holds: 100.0% of rounds by second 15, 12.6 a round, first at 4.2 s. With "late" 96.5%, first at 4.6 s |
| N3 | 3 and 2, read from the text |
| Q1, Q2, Q4, Q8 | Answered. In the best plans the shadow holder waits near the rival until 2 s before the rock, so second 3 is a threat and the slap comes at about second 4 |
| Q3 | Clear. The nearest reading of the theme, so other entries may share it |
| Q5 | In doubt in one part. The slap without the shadow gains nothing: a plan that never uses it wins 49.0 to 49.5 against "Act", and 42.0 to 48.5 against "late". The slap that matters exists in about the last 2 s of each rock, twelve times a round |
| Q6 | With the presses of "Act" 3.5 s (5%), most 4.1 s; at 7.5 presses a second 67.5 s (94%), above the 54.8 s of the pitch. Always pressing loses 0 to 100. Key back after 0.3 s |
| Q7 | Holds: the rock at the upper edge, 1.7 s, "Green, the rock!" |
| Trick of the owner (T3) | None. The pitch builds on no named trick |
| Price by hand | After a slap at distance d the other stands at d + 135 and closes at 70 a second (400 against 330): (d + 30) / 70, so about 1.9 s from d = 100 in the open. A slap in the last 1.9 s can be answered only at a wall. The shared crater (120) binds only when the slap comes in about the last 0.02 s |

## Plans

- **"Act" (`contact2`)**: with the shadow stay within 190 of the rival until 2 s before the rock, then run in; slap in the moment the ranges touch, also without the shadow. The runner takes the direction with the most distance over the next 1.2 s. It presses without delay, which a person does not reach.
- **"late" (`late2`)**: the same walk, but it foresees the touch by 0.2 s and presses 0.1 to 0.3 s after that, as the designer's plan does. It wins 96.0 to 3.0 against the designer's plan and loses 0 to 100 against "Act".

"Act" was the designer's plan, then "late", then `contact2`. The odd plans of G-36, all measured as rows: accept every rock 0 to 100; pin the rival at a wall 3.0 to 95.5 against "late"; constant slapping near the rival 12.0 to 82.5; pressing without pause 0 to 100; hold until 1.2 s before the rock 53.5 to 44.0 against "Act" (equal).

## Q5, wins to losses in percent

Rule as written:

| Row against column | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 47.5 to 49.0 | 100.0 to 0.0 | 91.5 to 4.0 |
| Wait (never presses; the answering plan is equal) | 0.0 to 100.0 | 0.0 to 0.0 | 0.0 to 100.0 |
| Stay behind | 3.5 to 95.5 | 100.0 to 0.0 | 45.5 to 54.5 |
| Clock 0.3 s, plan b (rest, slide) | 47.5 to 49.0 | 100.0 to 0.0 | 91.5 to 4.0 |
| Clock 0.5 s, plan b (slow walk) | 47.5 to 49.0 | 100.0 to 0.0 | 91.5 to 4.0 |
| Clock 6 s, plan b (rock) | 47.5 to 49.0 | 100.0 to 0.0 | 91.5 to 4.0 |

With the change in force:

| Row against column | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.5 to 48.5 | 100.0 to 0.0 | 90.5 to 8.5 |
| Wait | 0.0 to 100.0 | 0.0 to 0.0 | 0.0 to 100.0 |
| Stay behind | 4.5 to 94.5 | 100.0 to 0.0 | 44.0 to 52.0 |
| Clock 0.3 s, 0.5 s and 6 s, plan b, each | 49.5 to 48.5 | 100.0 to 0.0 | 90.5 to 8.5 |

Plan a wins 0.0 in every row. The added presses of plan b change no round, so these rows give no evidence on timing.

Conditions 1, 2, 3 and 4: met, before and after the change.

**Doubt, with "late" as "Act" (rule as written).** Conditions 1 to 3 are met (98.0 to 1.0; 0 against 94; stay behind 6.5 to 83.0). Condition 4 is missed: plan b wins 100.0 at 0.3 s and 0.5 s, and 73.5 at 6 s, against 41.0. The added press comes in the very step of the touch. When it waits 0.2 s, as a person does, the rows read 48.5, 46.5 and 42.5, which counts as equal.

## E1 and E2

| | As written | With the change |
|---|---|---|
| E1 | Passed: 36 pairs, "Undo" and two who press nothing included, longest 72 s | Passed, the same |
| E2, "Act" | 28 of 1000, failed | 43 of 1000, failed |
| E2, "late" | not measured | 150 of 1000, passed |
| E2, the designer's plan | 121 of 1000, passed | not measured |

Two who never press always draw: both lose an egg at each rock.

## Changes tried that leave the exact press in place

Plan b at 0.3 s (0.55 s for the wind-up) against the plan of a person, all with the change above:
a tail that strikes for 0.25 s: 99.0; the same and 0.6 s of protection after a slide: 84.0 to 86.0; a wind-up of 0.25 s: 96.5, with protection 96.0; a tail that strikes for 0.5 s: constant slapping wins 100.0, so this one harms the rule. None of them is asked for.

## Lines the rule needs

| Open place | Value in the model |
|---|---|
| A wall during a slide | Stops the part of the slide towards it; the slide along the wall goes on, its 0.3 s run out |
| A hit during a slide | Starts a new slide of 0.3 s; the shadow still jumps |
| A slap in the step of the landing | Counts first, then the rock lands |
| A slap in range while the other slides or is slow | Hits |
| Direction when both stand on one spot | To the right |
| Slow walk after a miss and a shadow that arrives | The 40% applies to the new speed |
| Slap again while slow | Allowed after 0.3 s; a new miss starts the 0.5 s again |
| After the rock | Rest, slide and slow walk end for each one that was hit; the other keeps them |
| Range exactly 105, crater exactly 120 | Count as inside |
| Both hit by one rock | The next shadow still goes to the one without the last shadow |
| Holding the key | One press, one slap |
| Eggs at 0 | Possible only at the last rock: 13 − 11 − 2 |

## Changes asked for

1. The twelfth rock is larger to look at and takes 2 eggs; each nest starts with 13. The crater stays at 120.
2. The lines above enter the rule.
3. Q5 and Q6 are answered with the values above.

## Proposed cards

- **A danger that is handed on is decided in the last window in which it cannot be handed back.** Here (d + 30) / 70 s. Agent model, hypothesis. Use: compute that window for each rule of this kind; it sets how often a round has its loud moment.
- **A model of a contact fight needs one reaction time for all its plans.** A delay of 0.2 s moved one row from 100.0 to 48.5. Agent model. Use: the sheet's plan b gets the delay of "Act".

Outside find, asked for by nobody: the children's game "hot potato" ends at a moment nobody knows. A rock whose landing varies between 4 and 8 s would take the value out of an exact last press. Not measured.

Next study item: how exactly two strangers press at a moving contact. Question for the owner's play: does the slap in the last two seconds feel like your own doing, or like luck?

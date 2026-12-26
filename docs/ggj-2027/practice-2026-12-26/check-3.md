# Check of pitch 3, "Get Off My Line!"

Game master, 26 December 2026. Evidence class: agent model and an agent's reading. Nobody has played the rule. Every statement about fun or understanding is a hypothesis.

## The word: repairable

As written, a cat that only waits, hops over what comes and lands early between two bumps wins 81.5% of rounds against 17.0% for the designer's "Act". A cat that stands at its own post wins 73.5% to 16.5%, because there the bump and its echo arrive together and one hop clears both. Four numbers of the rule remove both, and all four conditions of Q5 then hold.

## The repair, in the numbers of the rule

| Part | As written | Repaired |
|---|---|---|
| Where a cat can stand | Open; the model takes the whole line, 0 to 1000 | 200 to 800. The picture shows the end of the walk, for example a peg on the line |
| A second press in the air | Lands the cat after 0.1 s | Does nothing. A hop always lasts 0.42 s |
| Rest of the key after a landing | 0.15 s | 0.3 s |
| Smallest distance between the cats | 120 | 240 |

At 200 from the post, bump and echo arrive 0.71 s apart, so one hop of 0.42 s never clears both. With 240 between the cats a bump needs 0.43 s from cat to cat. The longer rest closes the fast hopping of the row 0.1 s, which won 64.0% to 28.5% with a rest of 0.15 s (`run-6-gap240-rest15.txt`).

## The command

From the folder `models/check-3/`. The first argument holds values of the rule, the second one values of the hands, the third one names the plan that is "Act"; without the third one the search for "Act" runs by itself.

```sh
node check.mjs '{"postGap":200,"slamSeconds":0.42,"catGap":240,"landRestSeconds":0.3}' '{}' crowd
```

`slamSeconds` equal to `hopSeconds` means that a press in the air does nothing. Outputs: `run-1-as-written.txt` and `run-2` to `run-12`. Runs 2 to 9 were stopped by a time limit, and their last lines are missing.

## Limits

| Limit | Result |
|---|---|
| 1. Two people act on each other | Kept |
| 2. Both act from the opening second | Kept, the keys work from 0.7 s |
| 3. 60 to 90 s | Kept, 60 s |
| 4. One action key beside steering | Kept |
| 5. The theme word is nowhere on the screen | Kept in the English title and rule. The pitch gives no Japanese or Chinese title; that one is to be read against the limit |

## The plans, in words

- **"Act" of the designer (`act`)**: hop over what you see, walk to 110 from the middle, and land an attack when nothing arrives within 1 s and your bump follows another one by 0.28 to 0.70 s, or when the line is quiet.
- **The plan that looks further ahead (`far`)**: attack only when your own landing and rest are over before the next bump, when the rival's protection has ended, and when your bump or its echo follows or leads another one closely. Uses the early landing to clear two bumps.
- **"Press forward" (`crowd`)**: the designer's plan, but the cat always walks up to the rival. It is "Act" for both tables, because it is the plan at which the search for the strongest plan stopped.
- **"Wait"**: never presses (`never`); answers each press with a hop at the right moment (`answer`); answers each press 0.25 s after it (`answerNow`). `answer` is the strongest.
- **"Stay behind"**: does not press while its score is equal or higher, until the last 15 s, then "Act".

## Q5 as written (`run-1-as-written.txt`)

Rounds won by row and column in percent, 200 rounds for each cell, sides exchanged on every second round.

| Row | Act (`crowd`) | Wait (`answer`) | Stay behind |
|---|---|---|---|
| Act | 43.5 to 52.0 | 74.0 to 14.0 | 59.0 to 37.5 |
| Wait | 13.5 to 75.0 | 0 to 0 | 22.0 to 66.5 |
| Stay behind | 39.5 to 56.5 | 67.0 to 20.0 | 43.5 to 48.0 |

| By the clock, every | Plan a | Plan b | Stronger |
|---|---|---|---|
| 0.1 s, early landing | 57.5 to 40.0 | 33.5 to 65.0 | a |
| 0.15 s, rest after landing | **88.5 to 10.5** | 33.5 to 65.0 | a |
| 0.42 s, hop | 0 to 100 | 1.5 to 97.5 | b |
| 0.5 s, first press while hanging | 0 to 100 | 10.5 to 88.5 | b |
| 0.6 s, protection | 52.0 to 45.0 | 12.0 to 84.5 | a |
| 0.7 s, opening | 18.5 to 78.0 | 4.0 to 93.5 | a |
| 1.2 s, hanging | 0 to 100 | 37.0 to 59.5 | b |
| 1.4 s, echo time near the middle | 14.0 to 85.0 | 47.5 to 51.0 | b |
| 2.9 s, longest way of the own bump | 0 to 100 | 43.5 to 52.0 | b, no press added, so no evidence on timing |

Condition 4 is missed: blind pressing every 0.15 s wins 88.5%. Conditions 1 to 3 hold only for "Act" that presses forward. Against the designer's "Act":

| Plan of card G-36 | Against the designer's "Act" | Against `farPost` | Against `crowd` |
|---|---|---|---|
| Only hop over what comes | 39.5 to 55.0 | 4.0 to 94.5 | 15.0 to 74.0 |
| Only hop, with early landing | **81.5 to 17.0** | 4.5 to 94.0 | 15.0 to 74.0 |
| Stand at the own post, `post` | **73.5 to 16.5** | 38.0 to 44.0 | 0.5 to 99.5 |
| Stand at the own post, looking ahead, `farPost` | **80.0 to 13.0** | the same plan | 0 to 99.5 |
| Stand at the own post and only hop | **75.5 to 18.5** | 64.0 to 23.5 | 1.0 to 98.5 |
| Press forward, `crowd` | 38.0 to 58.0 | 100 to 0 | the same plan |
| Accept every toss and shoot back | 0 to 100 | 0 to 100 | 0 to 100 |
| Attack at every chance | 2.5 to 97.0 | 3.5 to 95.5 | 1.0 to 99.0 |
| With 3 points ahead only hop | 47.5 to 48.5 | 10.0 to 78.0 | 48.5 to 49.5 |
| 7.5 presses a second | 4.5 to 94.0 | 0 to 100 | 53.0 to 42.5 |

Preparation, pretence, beat, dash and two modes do not occur in this rule.

## Q5 with the repair in force (`run-12-repair-full-with-rest-row.txt`)

| Row | Act (`crowd`) | Wait (`answer`) | Stay behind |
|---|---|---|---|
| Act | 41.5 to 54.5 | 92.0 to 6.0 | 86.5 to 12.5 |
| Wait | 9.0 to 88.5 | 0 to 0 | 19.5 to 67.0 |
| Stay behind | 14.0 to 81.5 | 65.5 to 20.5 | 37.5 to 39.0 |

| By the clock, every | Plan a | Plan b | Stronger |
|---|---|---|---|
| 0.1 s | 0 to 100 | 12.0 to 86.0 | b |
| 0.15 s | 0 to 100 | 12.0 to 86.0 | b |
| 0.3 s, rest after landing | 0 to 100 | 11.5 to 86.5 | b |
| 0.42 s, hop | 0 to 100 | 1.5 to 98.0 | b |
| 0.5 s, first press while hanging | 0 to 100 | 3.5 to 96.0 | b |
| 0.6 s, protection | 0 to 100 | 2.5 to 97.0 | b |
| 0.7 s, opening, and the echo time at 200 from the post | 0 to 100 | 9.5 to 89.5 | b |
| 1.2 s, hanging | 0 to 100 | 8.5 to 89.0 | b |
| 1.4 s, echo time near the middle | 0.5 to 98.5 | 49.0 to 48.0 | b |
| 2.9 s, longest way of the own bump | 0 to 100 | 41.5 to 54.5 | b, no press added, so no evidence on timing |

| Check | Result with the repair |
|---|---|
| Condition 1 and N1 | Met. Against the stronger "Wait" 92.0 to 6.0, a lead of 86.0. Against the player who never presses 100 to 0 |
| Condition 2 | Met. Two who wait: 0% of rounds have a winner. Two who act: 96.0% |
| Condition 3 | Met. "Stay behind" wins 14.0% against "Act", and "Act" 41.5 to 54.5% against itself |
| Condition 4 | Met. The highest row wins 49.0%, below the higher side of "Act" against itself, and 1.0 point above the mean of its two sides |
| N2, a toss by the rival's bump | Within 15 s in 92.0% of rounds, 16.1 times a round, first at 5.6 s in the middle round (as written 100.0%, 21.5 times, 3.9 s) |
| Q6, a hop counted as time without effect | "Act" 35.4 s, 59.1% of the round, highest round 40.8 s. 7.5 presses a second: 52.9 s, 88.1%. The key works again after 0.72 s at the latest. As written 14.8 s and 35.9 s |
| E1 | Passed. 3600 of 3600 rounds ended at 60 s with a winner or a draw. The pairs hold "Act", "Wait", "Stay behind", both clock plans at 2.9 s and the player who never presses; the pairs with the other clock rows are not measured. "Undo" is left out, because a toss cannot be taken back |
| E2 | Passed. 130 of 1000 rounds turned by a press; 962 had a leader at ten seconds. As written 84 of 1000, below the limit of 100 |

| Plan of card G-36, repaired | Against "Act" |
|---|---|
| The designer's "Act" | 15.0 to 81.5 |
| The plan that looks further ahead | 1.5 to 98.5 |
| Only hop over what comes | 9.5 to 88.0 |
| Only hop, with early landing | The same plan as the row above |
| At the end of the walk | 23.0 to 75.5 |
| At the end of the walk, looking ahead | 0 to 100 |
| At the end of the walk and only hop | 18.5 to 77.0 |
| Accept every toss and shoot back | 0 to 100 |
| Attack at every chance | 3.5 to 96.5 |
| With 3 points ahead only hop | 14.0 to 82.0 |
| 7.5 presses a second | 0 to 99.0 |

**The same rule with weaker hands** (`run-11-repair-weaker-hands.txt`: the hop starts 0.1 to 0.3 s before arrival, 85% seen from the front and 70% from behind): against "Wait" 93.5 to 5.5, N2 99.0%, E2 128. One row then stands above the limit of condition 4: 1.4 s, plan b, wins 59.0 to 34.5, about 12 points above "Act" against itself. It adds nine quiet hops a round to "Act", so it is an "Act" that attacks more often.

## Places that the text leaves open, with the value of the model

1. Where the line ends for a walking cat: as written 0 to 1000; repaired 200 to 800.
2. A cat pushed against the end of its walk: it stops, and the other one is held at the smallest distance.
3. A press in the air on a cat that has already been brought down early: ignored.
4. Two bumps reach a standing cat in the same step of 1/60 s: the older one tosses, the other passes.
5. Both cats toss each other in the same step: both score.
6. A bump reaches a cat in the step of its landing: the landing comes first, so the cat is tossed.
7. The bump leaves from the place of landing and never touches its sender on the way out.
8. The cat hangs at the place of the toss, cannot walk while hanging, and still holds the distance to the other one.
9. A key held down counts as one press.
10. The landing that swings the cat up at once also gives the rest of the key and the protection of 0.6 s together.
11. A cat that swings up while its own bump is on the line sends none.
12. Bumps on the line at the bell give nothing.
13. Hands: a hop starts 0.13 to 0.27 s before arrival; a bump is noticed from the front in 92% and from behind in 80% of cases; a new bump is noticed 0.25 s after the hop that sends it has begun, or 0.25 s after an early landing.

## The answers

- **Q1, N3**: second 10 shows the hump, its return and the common line (theme), and the hop and the hanging cat (act). At least one each. The theme reads as a wave for a passer-by; whether it reads as the theme word is open.
- **Q2**: "It came back!" fits a toss by the echo. A passer-by hears the reason only when the hump keeps its colour after the turn.
- **Q3, Q4, Q8, G-30, G-35**: supported as written. With the repair the hanging cat still has its shot back after 0.5 s.
- **Q5**: the act exists from 0.7 s to the end. With the repair the way to win gains a second part, pressing forward, which a bystander can see.
- **Q7**: the call "Blue, behind you!" stands. The echo returns 0.71 s after passing at 200 from the post and 1.39 s at 390. At the end of the walk that is short for a call (G-21, a hypothesis).
- **Price (G-6)**: a landing gives at most 2 points and risks 1 by the own echo and 2 by a bump that arrives during the rest. A hop to escape costs nothing and also sends a bump, so attack and defence are one press.
- **T3**: the pitch builds on none of the owner's three rule tricks (G-13, G-14, G-15). Pitch 1 is the one that does.

## Doubts that remain

- Very small differences decide in the model. The two forward plans differ by about 10 of 1000 in place, and one wins 79.0 to 19.0 against the other. The plans press with machine-like rhythm, so a grey-box has to show whether two people feel a contest of timing or of luck.
- With the early landing gone, a press in the air does nothing. It raises the seconds of Q6 (below).
- That a stranger can time a hop of 0.42 s stays the riskiest assumption.

## Cards

| Card | What it changed here |
|---|---|
| G-36 | The word: the plans "only hop" and "stand at the post" showed the weakest point |
| G-16 | The reading of `answer` and "only hop" as waiting, and the first number of the repair |
| G-18 | Q6 after the repair: seconds in the air count |
| G-6 | The price of a landing; it changed no number |
| G-20 to G-22 | The note on the end of the walk in Q7 |

Proposed cards, hypotheses from an agent model:

1. **"Where two dangers arrive as one, a player stands there."** For a danger that returns from a wall, compute the time between passing and returning at every place a player can stand, and keep the players where it is longer than the dodge. Evidence: standing at the post won 73.5 to 16.5; with 200 between cat and post 28.0 to 66.5 (`run-2-post200.txt`). It changed the first number of the repair.
2. **"A dodge that can be cut short has no price."** A second press that ends a dodge early lets a waiting player clear a pair of dangers and lets blind pressing win. Evidence: 81.5 to 17.0 with it, 39.5 to 55.0 without it (`run-3-post200-noslam.txt`). It changed the second number of the repair.

Study item next: rhythm of attack and answer in ball games over a net, where the return comes from the attack itself. It asks how long a return has to take before two strangers can keep it going. The find from outside: the skipping rope, where the person who jumps hears the beat of the rope before it arrives; a creak of the post at the turn would give the ear the same time.

The question for the owner's play: did you ever hop over your own echo on purpose?

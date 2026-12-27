# The change of the second verdict for "Half of Your Teapot"

27 December 2026, game master. Agent models only: nobody has played this.

## The word: leave

The change: a bump with 0 drops lasts 0.10 s in place of 0.22 s. The number to improve was the bumps with 0 drops that hit nothing, for each round, to at most half. It rises from 16.3 to 30.8 with the strongest "Act" of each rule. Every part of the gate is met before and after, so the number alone decides. Rule 5 stays as it stands in `pitches.md`.

## The numbers

The same seeds before and after, with "Act" searched under each rule.

| | Before, 0.22 s | After, 0.10 s | Limit |
|---|---|---|---|
| Empty bumps that hit nothing, a round, both players together (1000 rounds) | 16.32 | 30.78 | 8.16 |
| N2, eight pieces by second 15 (1000 rounds) | 91.7% | 94.6% | 90% |
| Condition 1, "Act" : never / : answering each press | 100.0 : 0.0 / 100.0 : 0.0 | 100.0 : 0.0 / 99.5 : 0.5 | lead of 15 |
| Condition 2, two who wait / two who act: rounds with a winner | 0.0 / 96.0 | 0.0 / 99.0 | 10 below |
| Condition 3, "Stay behind" / "Act", each against "Act" | 30.5 / 52.0 | 30.0 / 51.0 | less than 10 above |
| Condition 4, best row of "By the clock" / "Act", each against "Act" | 50.5 / 52.0 | 53.5 / 51.0 | less than 10 above |
| E1, longest of 5500 rounds, each with a winner or a draw | 75.00 s | 75.00 s | 75 s |
| E2, turned by a press, of 1000 | 196 | 192 | 100 |
| Full preparation : after two drops | 64.0 : 33.0 | 67.5 : 30.0 | wins more |
| Q6, key at rest: mean, worst | 29.4 s, 41.6 s | 33.6 s, 46.7 s | |
| Q7, third drop to hit, middle | 1.65 s | 1.65 s | |

## Why the number rises

Over the full 0.8 s an empty bump of 0.10 s equals walking (203 against 200 pixels). At its end the pot is 53 pixels ahead of a walking one, and it keeps a part of this lead until the slow walk is over. A drop that is near is therefore reached up to 0.2 s earlier, and the bump costs nothing. So the best plan bumps for near drops as well, and it bumps more often.

| Plan under 0.10 s | Result | Empty bumps a round |
|---|---|---|
| "Act": bumps when the drop is more than 60 away and the bump brings it at least 40 nearer | 58.0 : 39.0 against the "Act" that walks, so it became "Act" | 30.78 |
| Bumps only when more than 150 away and at least 60 nearer | 54.0 : 43.5 against "Act", below the 15 points that a change needs | 20.61 |
| Walks only | 38.5 : 58.0 against "Act" | 0.00 |

The word is the same with each travelling plan. With the plan of the first row under both rules the number goes from 21.82 to 30.78.

**The search.** Under each rule 16 plans played against "Act", 200 rounds each: six ways of travelling (walking included), an empty bump that pushes the other pot away (always, or only when it has two drops or more), three distances of keeping away, two aims, a shorter last phase, fleeing with the lead, bumping after two drops, and bumping during the rattle. Under 0.22 s none beats the present "Act" by 15 points (best: the shorter last phase, 55.5 : 42.0). Under 0.10 s the search ran again with the new "Act", and none beats it by 15 (best 55.5 : 44.0).

## The rattle after a miss

The text settles the loss (rule 9: a miss costs one drop) and a new rattle (rule 4: a third drop that is gathered again), and it does not say that the running rattle ends. The model ends it. The line for the end of rule 9:

"When a pot with three drops misses, rattling or glowing, it has two drops left and its rattle or glow ends at once."

Every number above and in `pitches.md` already plays by this line.

## What stays open

Whether strangers read empty bumps as "the bump needs no honey" is a question for the cold start of one hour in the pitch. Count there the empty bumps close to the other pot.

## Outputs

In `models/check-B/`: `d-before-*.txt` and `d-after-*.txt`. Command: `node run.mjs <table|clock|e1|e2|n2big> atPress=1 evenSwap=1 rattle=1.5 startDrops=1 drops=6 piece3=8 act.fear=3 act.jab=1`, followed by `act.hop=150` for before and by `bump0=0.10 act.hop=60 act.hopGain=40` for after.

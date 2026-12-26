# Check of pitch 2, Front Row Only

**Word: Repairable.** Agent model, nobody has played. Weakest point: the earlier press wins. A goose hit during its own swell loses its row, its honk shrinks and misses. A player who presses 0.3 m earlier wins 88.5% of rounds. Beside it, the key does nothing for up to 99% of the round.

## The change

1. The reach of a honk is set at the press (`reachLocked=1`). Two honks that overlap both hit.
2. While the honk recharges, each press is a flap: the goose jumps 0.35 m where it steers, and one duckling tumbles off, free again after 0.7 s. The last duckling always stays; then a flap is free. During the swell of 0.5 s a press does nothing. (`flapMetres=0.35`, `flapCost=1`)

G-6: two flaps cost 2 ducklings and can save 12 of 16 or 56 of 64. They help only near the edge of the ring.

## Limits, numbers, answers

Limits 1 to 5 are kept. The mathematical sign is a picture and no word; keep it out of the text in all three languages.

| | As written | With the change |
|---|---|---|
| N1, Act : stronger Wait | 100 : 0 (answer) | 80.5 : 18.5 (answer) |
| N2, by 15 s / times / median first | 92.5% / 20.7 / 7.2 s | 92.5% / 21.6 / 7.2 s |
| Act : same plan pressing 0.3 m later | 88.5 | 68 |
| Q6, Act | 74.3 s, 99%; 5.5 s at a time | 7.0 s, 9%; 0.5 s at a time |
| Q6, 7.5 presses a second | 73.6 s, 98%; wins 11.5% | 7.0 s, 9%; wins 0% |
| E1, longest round | 75 s (105 pairs, with the earlier Act) | All pairs: not measured; 75 s in every cell below |
| E2, turned by a press, of 1000 | 106; passes | 114; passes |

N3 and Q1 to Q4, Q7, Q8: the answers hold as text. The table "highest against lowest" is right. Q6 changes as above. Preparation: does not apply; flock 25 against 2 gives 46 : 53.

## Q5, row : column, 200 rounds each

"Act": honk at 9 or more at once, 0.2 m inside the ring, and keep away while the rival's honk is ready. It wins 86.5% against the designer's Act. "Clock" rows are the stronger of a and b, always b.

| As written | Act | Wait (answer) | Stay behind |
|---|---|---|---|
| Act | 54 : 45.5 | 100 : 0 | 100 : 0 |
| Wait | 1 : 99 | 53.5 : 46 | 52 : 48 |
| Stay behind | 0 : 100 | 51 : 47.5 | 48.5 : 43.5 |
| Clock 0.5, 0.7, 1, 1.5, 5, 5.5 s (each) | 54.5 : 45 | 100 : 0 | 100 : 0 |
| Clock 15 s, 26 s (each) | 54 : 45.5 | 100 : 0 | 100 : 0 |

| With the change | Act | Wait (answer) | Stay behind |
|---|---|---|---|
| Act | 51 : 48 | 80.5 : 18.5 | 100 : 0 |
| Wait | 18 : 81 | 53.5 : 46 | 82.5 : 16.5 |
| Stay behind | 0 : 100 | 12 : 87 | 48.5 : 43 |
| Clock 0.5, 0.7, 1, 1.5, 5, 5.5, 15, 26 s (each) | 51 : 48 | 80.5 : 18.5 | 100 : 0 |

Intervals: swell and one duckling 0.5; scatter 0.7; opening 1; protection 1.5; recharge 5; press to ready 5.5; photo 15; whole growth 26.

Conditions 1, 3 and 4 hold. **Condition 2 is not met in either rule**: two waiting players still gather, so 99.5% of their rounds have a winner, against 99% for two who act.

## Commands, in `models/check-2/`

`node measure.mjs list flapMetres=0.35 reachLocked=1` measures the list with any `name=value` of `RULE`; `plans` compares the plans, `lead` runs E2 alone.

## Cards

- G-18 gave the flap and Q6. G-6 gave its price. G-16 gave the table; it changed no number. The word came from the model. Owner's trick (T3): none.
- Minutes for the check against the cards: not measured on its own; the cards were read from 09:20:48 to before 09:22:11.
- Proposed card: when a hit shrinks the reach of an answer already under way, the earlier press decides the round (agent model: 88.5% to 68%).
- Next study: item 1, chase games. The owner's play should answer: does a player hold back a honk to keep the flap?

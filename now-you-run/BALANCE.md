# What the model says

Class of all figures: agent model. Programs with one plan each play the real rules of `src/rules.js` in Node, 600 rounds a cell, and the seats change after every round. A program sees the other animal 0.3 seconds late and changes direction every 5 steps of 1/60 second. No figure here says how a round feels, and two people will stand closer together than two programs.

The full tables stand in [`BALANCE-TABLES.md`](BALANCE-TABLES.md), written by `node tests/balance.mjs 600 > BALANCE-TABLES.md`.

## The plans

| Name in `src/bots.js` | What a player would call it |
|---|---|
| `runAndEat` | Just run and eat cheese; hunt when I am the hunter |
| `turnAndHunt` | Step on the picture that makes me the hunter, then hunt |
| `guardThePad` | Stand near the picture that the other one needs |
| `makePeace` | Become the same animal, so that nobody hunts |
| `padFirst` | Always run for the nearest useful picture |
| `neverHunt` | Never hunt: go to the cheese, and to the ring when I am hunted |
| `oneKey`, `stand` | Pounce on the spot; do nothing |

## The usual round

- **The best plan is `guardThePad`**: its worst result is the smallest of all plans. **`runAndEat` beats it 54 : 42**, a lead of 12 points.
- `turnAndHunt` beats `runAndEat` 60 : 37, and `guardThePad` beats `turnAndHunt` 70 : 25. So the three plans make a circle.
- **Never hunting** beats `turnAndHunt` 68 : 28, is level with `guardThePad` (48 : 49) and loses 9 : 89 to `runAndEat`. So a player who never hunts loses to one who eats as well and hunts when the turn comes. The same holds in Cheese Party (5 : 93) and in the three changes (9 : 88, 7 : 89, 6 : 91).
- One key alone and standing still win no round against the three plans of the circle.
- Two equal plans win 51 : 46 by seat.
- Every round has a catch or a change of animal by second 10. The first one comes at a median of 1.4 seconds after the clock starts, and by 2.6 seconds in 90 of 100 rounds.

## Cheese Party, the third round

- `runAndEat` leads every listed plan here: 61 : 36 over `turnAndHunt` and 66 : 32 over `guardThePad`. The best plan of the usual round loses its place.
- Limit: no listed plan beats `runAndEat` in this round. It lasts one round of three, and it stays as it is until people have played it.

## The three changes for an evening with guests

In each of them every plan has a listed plan that beats it. The best plan is `runAndEat` in all three, and `turnAndHunt` beats it by 6 points with `tired-paws`, 16 with `slow-hunter` and 9 with `cheese-heap`. A change that names the cheese has no effect in Cheese Party, which sets its own cheese.

| `?change=` | What changes | `runAndEat` : `guardThePad` | `turnAndHunt` : `runAndEat` | `guardThePad` : `turnAndHunt` | Use it when |
|---|---|---|---|---|---|
| none | | 54 : 42 | 60 : 37 | 70 : 25 | |
| `tired-paws` | The pounce rests for 2.2 seconds | 59 : 36 | 51 : 45 | 67 : 30 | the pounce is pressed all the time |
| `slow-hunter` | The hunter runs at 340 | 58 : 38 | 56 : 40 | 74 : 24 | the hunted one is caught too soon |
| `cheese-heap` | Six pieces of cheese, each back after 6 seconds | 59 : 38 | 52 : 43 | 68 : 28 | nobody dares to eat |

## The two quiet spots, both kept

- **Two people who only run and eat** have 6.7 catches in a round, because the one who was caught hunts next.
- **Two people who both make peace** have 0.7 catches in a round. That plan loses 1 : 99 to `runAndEat`, so one of the two gains by leaving it.

## The loser hunts first

Between equal plans the one who hunts first wins 46 : 52. The rule gives the loser the first word and no measurable help.

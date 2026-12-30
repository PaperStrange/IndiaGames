# What the model says

Class of all figures: agent model. Programs with one plan each play the real rules of `src/rules.js` in Node, and the seats change after every round. A program sees the other animal 0.3 seconds late and changes direction every 5 steps of 1/60 second. No figure here says how a round feels, and two people will stand closer together than two programs.

The tables of plans stand in [`BALANCE-TABLES.md`](BALANCE-TABLES.md), written by `node tests/balance.mjs 600 > BALANCE-TABLES.md`, 600 rounds a cell. The tables of the animals come from `node tests/animals.mjs 300`, 300 rounds for each of the six pairs of `turnAndHunt`, `runAndEat` and `guardThePad`.

## The three animals, version 0.1.0 and version 0.2.0

After an evening with two friends one of them called the mouse "too quick to catch" (told by the owner, one session, not recorded). The model counts every hunt and says how long an animal is chased for each time it is caught.

| Animal | Caught, of 100 times hunted: 0.1.0 | 0.2.0 | Catches, of 100 hunts of its own: 0.1.0 | 0.2.0 | Seconds of chase for one catch: 0.1.0 | 0.2.0 |
|---|---|---|---|---|---|---|
| Mouse | 22 | 34 | 34 | 27 | 5.9 | 4.0 |
| Cat | 45 | 44 | 22 | 34 | 2.8 | 3.2 |
| Elephant | 34 | 27 | 45 | 44 | 2.5 | 3.5 |

- **The band is the seconds of chase for one catch: the longest is at most 1.5 times the shortest.** In 0.1.0 the mouse took 2.34 times as long as the elephant. In 0.2.0 the three stand between 3.2 and 4.0 seconds, 1.26 times. `tests/bots.test.mjs` holds the band.
- The shares of 100 stay further apart, 27 to 44, because a hunt also ends when the prey reaches a picture, and the pictures lie at different distances.
- In Cheese Party the longest is 1.25 times the shortest (0.1.0: 2.28 times). With `tired-paws` it is 1.29 times, with `slow-hunter` 1.24 and with `cheese-heap` 1.21.

What brings the band, in `src/tuning.js`:

| Value | 0.1.0 | 0.2.0 |
|---|---|---|
| The mouse: hunting, running away | 350, 330 | 345, 310 |
| The cat: hunting, running away | 350, 330 | 360, 330 |
| The elephant: hunting, running away | 350, 330 | 340, 320 |
| A piece of cheese comes back after | 4 seconds | 3.5 seconds |
| Pictures of the cat | (260, 250) and (1020, 250) | (310, 560) and (970, 560) |
| Picture of the elephant | (640, 300) | (640, 250) |
| Picture of the mouse | (640, 560) | (640, 500) |

The places carry most of it: with the places of 0.1.0 a change of the speeds alone hardly moved the figures.

## The plans

| Name in `src/bots.js` | What a player would call it |
|---|---|
| `runAndEat` | Just run and eat cheese; hunt when I am the hunter |
| `turnAndHunt` | Step on the picture that makes me the hunter, then hunt |
| `guardThePad` | Stand near the picture that the other one needs |
| `makePeace` | Become the same animal, so that nobody hunts |
| `padFirst` | Always run for the nearest useful picture |
| `neverHunt` | Never hunt: go to the cheese, and to the picture in the star when I am hunted |
| `oneKey`, `stand` | Pounce on the spot; do nothing |

## The usual round

- **The best plan is `runAndEat`**: its worst result is the smallest of all plans. **`turnAndHunt` beats it 55 : 42**, a lead of 13 points.
- `guardThePad` beats `turnAndHunt` 56 : 41, and `runAndEat` beats `guardThePad` 53 : 43. So the three plans make a circle.
- `makePeace` beats `turnAndHunt` 63 : 30 and `guardThePad` 63 : 32, and it loses 1 : 99 to `runAndEat`.
- **Never hunting** beats `turnAndHunt` 59 : 36 and loses to `guardThePad` 24 : 71 and to `runAndEat` 12 : 86. So a player who never hunts loses to one who eats as well and hunts when the turn comes. The same holds in Cheese Party (5 : 94) and in the three changes (11 : 87, 10 : 87, 6 : 93).
- One key alone and standing still win no round against the three plans of the circle.
- Two equal plans win 49 : 46 by seat (600 rounds).
- Every round has a catch or a change of animal by second 10. The first one comes at a median of 1.5 seconds after the clock starts, and by 3.1 seconds in 90 of 100 rounds.

## Cheese Party, the third round

- `runAndEat` leads every listed plan here: 58 : 38 over `turnAndHunt` and 62 : 35 over `guardThePad`.
- Limit: no listed plan beats `runAndEat` in this round. It lasts one round of three, and it stays as it is until people have played it.

## The three changes for an evening with guests

In each of them every plan has a listed plan that beats it. The best plan is `runAndEat` in all three, and `turnAndHunt` beats it by 16 points with `tired-paws`, 7 with `slow-hunter` and 12 with `cheese-heap`. With `slow-hunter` the guard and `turnAndHunt` are level. A change that names the cheese has no effect in Cheese Party, which sets its own cheese.

| `?change=` | What changes | `runAndEat` : `guardThePad` | `turnAndHunt` : `runAndEat` | `guardThePad` : `turnAndHunt` | Use it when |
|---|---|---|---|---|---|
| none | | 53 : 43 | 55 : 42 | 56 : 41 | |
| `tired-paws` | The pounce rests for 2.2 seconds | 56 : 41 | 57 : 41 | 56 : 39 | the pounce is pressed all the time |
| `slow-hunter` | The hunter runs at 340 | 58 : 39 | 52 : 45 | 48 : 49 | the hunted one is caught too soon |
| `cheese-heap` | Six pieces of cheese, each back after 6 seconds | 59 : 37 | 54 : 42 | 56 : 42 | nobody dares to eat |

## The two quiet spots, both kept

- **Two people who only run and eat** have 6.1 catches in a round, because the one who was caught hunts next.
- **Two people who both make peace** have 2.4 catches in a round. That plan loses 1 : 99 to `runAndEat`, so one of the two gains by leaving it.

## The loser hunts first

Between equal plans the one who hunts first wins 46 : 49 (600 rounds). The rule gives the loser the first word and no measurable help.

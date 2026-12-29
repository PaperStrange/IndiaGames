# Tables of the model of "Lift Your End!"

Evidence class: agent model (programs play, no person has played). Written by the scripts in this folder, run from the root of the repository. The values of the rule stand in `tuning.js`, the rule in `carry.js`, the programs that play in `bots.js`.

**The pairs.** All values are assumed. The two programs exchange nothing: each decides alone from the picture as it was one reaction time ago.

| Pair | Reaction | Misreads a gap by (standard deviation) | Lifts early or late by (standard deviation) | Forgets to lift in time | Begins a pane with the other way than the partner |
|---|---|---|---|---|---|
| practised | 0.3 s | 0.08 s | 0.06 s | 3% of vehicles | never |
| strangers | 0.35 s | 0.16 s | 0.12 s | 8% | one person in 35% of the panes, so 58% of the panes have at least one such person, for 2 to 5 s |
| clumsyStrangers | 0.4 s | 0.2 s | 0.15 s | 10% | as strangers |

**The plans of a pair.** `under`: one behind the other, both lift for each vehicle. `sideways`: side by side, the glass along the street. `choose`: side by side over a truck lane, one behind the other over a car lane. `underWatch`: as `under`, and the front worker enters a truck lane only when the whole pane will get through in time. `dash`: in one run over all three lanes. `underHoldAlways`: as `under`, with both lift keys held all the time. `sidewaysNoLift`: as `sideways`, and nobody ever lifts. `standStill`: no key.

**The plans in which one person carries the round.** `dragIdle…`: one plays, the other presses nothing. `dragHolder…`: one plays, the other only holds the lift key. `leadFollower…`: one plays, the other repeats the walking keys 0.3 s later and never lifts. `leadRandom…`: one plays, the other presses at random. `File`, `Side` and `Dash` name the way of the one who plays. The one who plays is player 1 in one round and player 2 in the next. 50% in the column for second 10 means that the plan does something only when the leader starts on one of the two sides. The leader has the values of the practised pair.

With 600 rounds a row, chance moves the difference between two rows by up to about 6 points in 19 of 20 cases.

## 1. The physics

Command: `node lift-your-end/model/physics.mjs 1000`, seed 4071, random keys for both players, the three streets in turn.

| Measure | Value |
|---|---|
| Steps of 1/60 s | 3672000 |
| Largest move of a worker in one step while carrying (px); a walk at full speed is 4.50 | 8.386 |
| Largest move in one step while a knocked worker slides to the kerb (px) | 8.000 |
| New pane after a smash, both workers placed at the glass shop (named event, outside the two rows above) | 14122 |
| Overlaps of a worker with a car or truck | 0 |
| Workers outside the field | 0 |
| Largest difference between the distance of the workers and the length of the pane (px) | 1.7e-13 |
| Both pull straight apart for 5 s: largest move in one step (px), changes of direction | 0.000, 0 |
| Both pull apart at a slant for 5 s: largest move in one step (px), changes of direction | 2.475, 0 |
| Repeats with the same seed and keys that ended differently | 0 |

## 2. The plans of a pair

Command: `node lift-your-end/model/tables.mjs plans 600`, seed 20261229, 600 rounds a row.

| Round or change | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet | under | practised | 91.8% | 2.91 | 0.23 | 0.19 | 0.03 | 0.00 | 0.01 | 38.3 | 50.2% | 100.0% | 83% | 2.02 |
| plainStreet | under | strangers | 63.8% | 2.52 | 1.83 | 1.46 | 0.33 | 0.00 | 0.04 | 43.8 | 55.2% | 100.0% | 63% | 2.02 |
| plainStreet | under | clumsyStrangers | 34.0% | 2.00 | 3.38 | 2.33 | 0.94 | 0.00 | 0.10 | 46.8 | 64.7% | 100.0% | 55% | 2.02 |
| plainStreet | sideways | practised | 56.5% | 2.48 | 0.81 | 0.70 | 0.06 | 0.00 | 0.05 | 46.7 | 46.0% | 78.5% | 65% | 2.02 |
| plainStreet | sideways | strangers | 21.5% | 1.75 | 2.65 | 2.10 | 0.41 | 0.00 | 0.14 | 48.6 | 55.8% | 85.7% | 54% | 2.02 |
| plainStreet | sideways | clumsyStrangers | 11.5% | 1.40 | 3.88 | 2.85 | 0.85 | 0.00 | 0.18 | 50.6 | 67.7% | 87.3% | 47% | 2.02 |
| plainStreet | underHoldAlways | practised | 0.5% | 0.47 | 7.25 | 0.28 | 6.97 | 0.00 | 0.00 | 46.9 | 93.2% | 100.0% | 100% | 2.02 |
| plainStreet | underHoldAlways | strangers | 0.3% | 0.42 | 7.27 | 1.72 | 5.55 | 0.00 | 0.00 | 48.3 | 92.7% | 100.0% | 100% | 2.02 |
| plainStreet | underHoldAlways | clumsyStrangers | 0.0% | 0.36 | 7.42 | 2.28 | 5.15 | 0.00 | 0.00 | none | 92.8% | 100.0% | 100% | 2.02 |
| plainStreet | dash | practised | 0.0% | 0.01 | 2.33 | 2.33 | 0.00 | 0.00 | 0.01 | none | 27.2% | 27.3% | 71% | 2.02 |
| plainStreet | standStill | practised | 0.0% | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | none | 0.0% | 0.0% | none | 0.00 |
| rushHour | under | practised | 82.7% | 2.81 | 0.20 | 0.18 | 0.01 | 0.00 | 0.00 | 39.6 | 43.0% | 100.0% | 85% | 2.02 |
| rushHour | under | strangers | 49.8% | 2.28 | 2.01 | 1.47 | 0.50 | 0.00 | 0.04 | 45.9 | 54.7% | 100.0% | 65% | 2.02 |
| rushHour | under | clumsyStrangers | 24.8% | 1.76 | 3.45 | 2.29 | 1.10 | 0.00 | 0.06 | 47.0 | 61.3% | 99.8% | 56% | 2.02 |
| rushHour | sideways | practised | 4.2% | 1.31 | 0.71 | 0.58 | 0.08 | 0.00 | 0.04 | 50.4 | 30.0% | 66.0% | 63% | 2.02 |
| rushHour | sideways | strangers | 1.2% | 0.96 | 2.17 | 1.67 | 0.42 | 0.00 | 0.08 | 53.4 | 48.3% | 75.5% | 58% | 2.02 |
| rushHour | sideways | clumsyStrangers | 1.3% | 0.74 | 3.27 | 2.19 | 0.96 | 0.00 | 0.12 | 55.5 | 61.2% | 75.5% | 52% | 2.02 |
| truckStreet | under | practised | 5.0% | 0.69 | 10.56 | 0.73 | 0.01 | 9.82 | 0.00 | 39.3 | 99.3% | 100.0% | 78% | 2.02 |
| truckStreet | under | strangers | 1.0% | 0.51 | 8.68 | 1.44 | 0.13 | 7.10 | 0.02 | 39.7 | 96.5% | 100.0% | 53% | 2.02 |
| truckStreet | under | clumsyStrangers | 0.3% | 0.34 | 8.97 | 1.86 | 0.26 | 6.83 | 0.03 | 37.6 | 97.8% | 100.0% | 45% | 2.02 |
| truckStreet | sideways | practised | 93.0% | 2.92 | 1.76 | 0.47 | 0.01 | 1.25 | 0.03 | 37.2 | 81.3% | 83.3% | 62% | 2.02 |
| truckStreet | sideways | strangers | 44.7% | 2.18 | 4.92 | 1.70 | 0.08 | 3.07 | 0.07 | 44.2 | 85.3% | 90.2% | 49% | 2.02 |
| truckStreet | sideways | clumsyStrangers | 34.2% | 1.90 | 5.53 | 2.38 | 0.15 | 2.93 | 0.07 | 45.4 | 90.0% | 92.8% | 42% | 2.02 |
| truckStreet | choose | practised | 79.5% | 2.72 | 2.96 | 0.85 | 0.37 | 1.71 | 0.03 | 38.9 | 91.3% | 99.2% | 64% | 2.02 |
| truckStreet | choose | strangers | 30.3% | 1.87 | 5.64 | 1.74 | 0.51 | 3.26 | 0.14 | 46.1 | 87.2% | 98.0% | 50% | 2.02 |
| truckStreet | choose | clumsyStrangers | 19.8% | 1.52 | 6.32 | 2.14 | 0.77 | 3.22 | 0.19 | 47.7 | 90.2% | 98.7% | 40% | 2.02 |
| truckStreet | underWatch | practised | 32.2% | 1.87 | 4.78 | 0.46 | 0.01 | 4.30 | 0.00 | 44.4 | 87.5% | 100.0% | 81% | 2.02 |
| truckStreet | underWatch | strangers | 7.0% | 0.96 | 6.12 | 1.47 | 0.18 | 4.44 | 0.03 | 44.6 | 87.2% | 99.2% | 58% | 2.02 |
| truckStreet | underWatch | clumsyStrangers | 1.3% | 0.60 | 6.75 | 1.89 | 0.34 | 4.47 | 0.04 | 41.1 | 91.2% | 99.0% | 47% | 2.02 |
| plainStreet | sidewaysNoLift | practised | 14.7% | 1.21 | 7.70 | 2.80 | 4.90 | 0.00 | 0.00 | 48.7 | 78.0% | 78.0% | none | 2.02 |
| plainStreet | sidewaysNoLift | strangers | 3.0% | 0.74 | 7.12 | 1.40 | 5.72 | 0.00 | 0.00 | 50.6 | 84.7% | 84.7% | none | 2.02 |
| truckStreet | sidewaysNoLift | practised | 89.0% | 2.86 | 2.08 | 0.27 | 0.51 | 1.31 | 0.00 | 37.5 | 83.2% | 83.2% | none | 2.02 |
| truckStreet | sidewaysNoLift | strangers | 34.5% | 1.91 | 5.69 | 1.59 | 0.95 | 3.15 | 0.00 | 45.5 | 90.0% | 90.0% | none | 2.02 |

## 3. One person carries the round

Command: `node lift-your-end/model/tables.mjs solo 600`, seed 20261229, 600 rounds a row.

| Round or change | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet | dragIdleFile | practised | 0.0% | 0.00 | 11.44 | 0.65 | 10.79 | 0.00 | 0.00 | none | 99.8% | 99.8% | none | 2.02 |
| plainStreet | dragIdleSide | practised | 0.0% | 0.00 | 8.37 | 3.67 | 4.70 | 0.00 | 0.00 | none | 50.0% | 50.0% | none | 2.02 |
| plainStreet | dragIdleDash | practised | 0.0% | 0.00 | 4.29 | 2.70 | 1.59 | 0.00 | 0.00 | none | 51.2% | 51.2% | none | 2.02 |
| plainStreet | dragHolderFile | practised | 0.0% | 0.01 | 5.66 | 0.45 | 5.21 | 0.00 | 0.00 | none | 63.7% | 74.7% | 21% | 2.02 |
| plainStreet | leadFollowerFile | practised | 0.0% | 0.00 | 13.06 | 3.31 | 9.76 | 0.00 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| plainStreet | leadFollowerSide | practised | 0.0% | 0.00 | 10.43 | 9.48 | 0.95 | 0.00 | 0.00 | none | 64.8% | 64.8% | none | 2.02 |
| plainStreet | leadFollowerDash | practised | 0.0% | 0.03 | 2.28 | 1.67 | 0.61 | 0.00 | 0.00 | none | 27.2% | 27.2% | none | 2.02 |
| plainStreet | leadRandomFile | practised | 0.0% | 0.00 | 15.20 | 5.21 | 4.52 | 0.00 | 5.46 | none | 100.0% | 100.0% | 0% | 2.02 |
| plainStreet | leadRandomSide | practised | 0.0% | 0.00 | 15.04 | 6.28 | 3.25 | 0.00 | 5.50 | none | 99.8% | 99.8% | 0% | 2.02 |
| truckStreet | dragIdleFile | practised | 0.0% | 0.00 | 8.79 | 0.15 | 0.01 | 8.63 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| truckStreet | leadFollowerSide | practised | 0.0% | 0.00 | 8.38 | 8.14 | 0.13 | 0.11 | 0.00 | none | 50.0% | 50.0% | none | 2.02 |
| truckStreet | leadFollowerDash | practised | 0.5% | 0.36 | 6.49 | 4.25 | 1.92 | 0.32 | 0.00 | 43.8 | 71.8% | 71.8% | none | 2.02 |

## 4. The numbers of the second version, on Plain Street

Command: `node lift-your-end/model/tables.mjs second 600`, seed 20261229, 600 rounds a row.

| Round or change | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| targetPanes 3 → 4 | under | practised | 68.2% | 3.59 | 0.29 | 0.25 | 0.03 | 0.00 | 0.01 | 46.9 | 50.2% | 100.0% | 83% | 2.02 |
| targetPanes 3 → 4 | under | strangers | 28.0% | 2.81 | 2.16 | 1.73 | 0.38 | 0.00 | 0.05 | 50.6 | 55.2% | 100.0% | 63% | 2.02 |
| targetPanes 3 → 4 | sideways | practised | 16.5% | 2.64 | 0.86 | 0.74 | 0.07 | 0.00 | 0.05 | 52.5 | 46.0% | 78.5% | 65% | 2.02 |
| targetPanes 3 → 4 | sideways | strangers | 2.5% | 1.77 | 2.75 | 2.19 | 0.42 | 0.00 | 0.15 | 50.6 | 55.8% | 85.7% | 54% | 2.02 |
| traffic.car.longGapShare 0.15 → 0.5 | under | practised | 96.0% | 2.96 | 0.47 | 0.44 | 0.02 | 0.00 | 0.00 | 35.7 | 63.2% | 100.0% | 83% | 2.02 |
| traffic.car.longGapShare 0.15 → 0.5 | under | strangers | 75.8% | 2.69 | 1.95 | 1.62 | 0.28 | 0.00 | 0.04 | 42.8 | 65.5% | 100.0% | 62% | 2.02 |
| traffic.car.longGapShare 0.15 → 0.5 | sideways | practised | 98.7% | 2.99 | 0.81 | 0.74 | 0.04 | 0.00 | 0.02 | 34.4 | 71.0% | 85.7% | 58% | 2.02 |
| traffic.car.longGapShare 0.15 → 0.5 | sideways | strangers | 69.7% | 2.60 | 2.47 | 1.97 | 0.40 | 0.00 | 0.11 | 42.6 | 63.7% | 88.5% | 50% | 2.02 |
| worker.walkSpeed 270 → 310 | under | practised | 95.3% | 2.94 | 0.39 | 0.36 | 0.03 | 0.00 | 0.01 | 36.2 | 61.5% | 100.0% | 80% | 2.02 |
| worker.walkSpeed 270 → 310 | under | strangers | 74.0% | 2.68 | 2.09 | 1.63 | 0.40 | 0.00 | 0.06 | 43.0 | 68.3% | 100.0% | 60% | 2.02 |
| worker.walkSpeed 270 → 310 | sideways | practised | 85.3% | 2.84 | 0.81 | 0.71 | 0.09 | 0.00 | 0.01 | 41.9 | 60.2% | 82.3% | 67% | 2.02 |
| worker.walkSpeed 270 → 310 | sideways | strangers | 41.3% | 2.16 | 2.96 | 2.33 | 0.53 | 0.00 | 0.11 | 47.3 | 62.8% | 89.3% | 53% | 2.02 |

## 5. The second at which the first car has passed under the glass

Command: `node lift-your-end/model/first-act.mjs 600`, seed 20261229, 600 rounds a row, Plain Street, plan `under`.

| Pair | A tenth of the rounds by | Half of the rounds by | Nine tenths by |
|---|---|---|---|
| practised | 2.0 | 2.9 | 3.8 |
| strangers | 2.1 | 3.6 | 7.6 |
| clumsyStrangers | 2.1 | 4.0 | 10.7 |

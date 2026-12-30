# Tables of the model of "Lift Your End!"

Evidence class: agent model (programs play, no person has played). Written by the scripts in this folder, run from the root of the repository. The values of the rule stand in `src/tuning.js`, the rule in `src/rules.js`, the programs that play in `src/bots.js` and `src/partner.js`. Tables 2 to 4 were measured while the turn of the pane was calculated with sine and cosine. A run of the same commands on 29 December 2026 with the unit vector `pose.along` of `src/rules.js` gave each share of won rounds again to within 2.1 points.

Tables 1 to 7 hold the values of version 0.1.0. For Plain Street and Rush Hour they hold for 0.2.0 as well. Truck Street has other values in 0.2.0; table 9 shows both side by side, and once `src/tuning.js` holds them, the commands of tables 2 to 7 print the figures of 0.2.0 for that street. Table 8 holds the first pulls of 0.2.0.

**The pairs.** All values are assumed. The two programs exchange nothing: each decides alone from the picture as it was one reaction time ago.

| Pair | Reaction | Misreads a gap by (standard deviation) | Lifts early or late by (standard deviation) | Forgets to lift in time | Begins a pane with the other way than the partner |
|---|---|---|---|---|---|
| practised | 0.3 s | 0.08 s | 0.06 s | 3% of vehicles | never |
| strangers | 0.35 s | 0.16 s | 0.12 s | 8% | one person in 35% of the panes, so 58% of the panes have at least one such person, for 2 to 5 s |
| clumsyStrangers | 0.4 s | 0.2 s | 0.15 s | 10% | as strangers |

**The plans of a pair.** `under`: one behind the other, both lift for each vehicle. `sideways`: side by side, the glass along the street. `choose`: side by side over a truck lane, one behind the other over a car lane. `underWatch`: as `under`, and the front worker enters a truck lane only when the whole pane will get through in time. `dash`: in one run over all three lanes. `underHoldAlways`: as `under`, with both lift keys held all the time. `sidewaysNoLift` and `chooseNoLift`: as `sideways` and `choose`, and nobody ever lifts. `standStill`: no key.

**The plans in which one person carries the round.** `dragIdle…`: one plays, the other presses nothing. `dragHolder…`: one plays, the other only holds the lift key. `leadFollower…`: one plays, the other repeats the walking keys 0.3 s later and never lifts. `leadRandom…`: one plays, the other presses at random. `File`, `Side` and `Dash` name the way of the one who plays. The one who plays is player 1 in one round and player 2 in the next. The leader has the values of the practised pair. A share of 50% or less in the column for second 10 can mean that the leader waits, or acts only from one of the two sides.

**The goal.** Three panes on Plain Street and in Rush Hour, two on Truck Street. A name after the round in table 4 is an entry of `SECOND_VERSION` in `src/tuning.js`: `onePaneMore` (one pane more than the round has), `heavierGlass` (`worker.response` 14 → 9), `quickShoes` (`worker.walkSpeed` 270 → 310, on Plain Street and in Rush Hour).

With 600 rounds a row, chance moves the difference between two rows by up to about 6 points in 19 of 20 cases.

## 1. The physics

Command: `node lift-your-end/model/physics.mjs 1000`, seed 4071, random keys for both players, the three streets in turn.

| Measure | Value |
|---|---|
| Steps of 1/60 s | 3672000 |
| Largest move of a worker in one step while carrying (px); a walk at full speed is 4.50 | 8.558 |
| Largest move in one step while a knocked worker slides to the kerb (px) | 8.000 |
| New pane after a smash, both workers placed at the glass shop (named event, outside the two rows above) | 14112 |
| Overlaps of a worker with a car or truck | 0 |
| Workers outside the field | 0 |
| Largest difference between the distance of the workers and the length of the pane (px) | 1.7e-13 |
| Both pull straight apart for 5 s: largest move in one step (px), changes of direction | 0.000, 0 |
| Both pull apart at a slant for 5 s: largest move in one step (px), changes of direction | 2.627, 0 |
| Repeats with the same seed and keys that ended differently | 0 |

## 2. The plans of a pair

Command: `node lift-your-end/model/tables.mjs plans 600`, seed 20261229, 600 rounds a row.

| Round, second version | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet | under | practised | 96.3% | 2.95 | 0.28 | 0.25 | 0.02 | 0.00 | 0.01 | 34.7 | 81.5% | 100.0% | 82% | 2.02 |
| plainStreet | under | strangers | 72.0% | 2.65 | 1.86 | 1.50 | 0.32 | 0.00 | 0.05 | 42.1 | 69.5% | 100.0% | 61% | 2.02 |
| plainStreet | under | clumsyStrangers | 46.3% | 2.18 | 3.16 | 2.17 | 0.88 | 0.00 | 0.12 | 45.3 | 73.7% | 100.0% | 53% | 2.02 |
| plainStreet | sideways | practised | 83.5% | 2.82 | 0.51 | 0.46 | 0.03 | 0.00 | 0.02 | 42.2 | 52.7% | 58.2% | 66% | 2.02 |
| plainStreet | sideways | strangers | 34.8% | 1.98 | 2.98 | 2.44 | 0.40 | 0.00 | 0.14 | 45.5 | 65.2% | 82.8% | 52% | 2.02 |
| plainStreet | sideways | clumsyStrangers | 18.7% | 1.59 | 4.13 | 3.16 | 0.81 | 0.00 | 0.16 | 46.9 | 72.7% | 86.2% | 46% | 2.02 |
| plainStreet | underHoldAlways | practised | 1.2% | 0.60 | 7.32 | 0.34 | 6.97 | 0.00 | 0.00 | 44.1 | 97.5% | 100.0% | 100% | 2.02 |
| plainStreet | underHoldAlways | strangers | 1.2% | 0.49 | 7.42 | 1.89 | 5.54 | 0.00 | 0.00 | 45.3 | 98.8% | 100.0% | 100% | 2.02 |
| plainStreet | underHoldAlways | clumsyStrangers | 0.3% | 0.40 | 7.64 | 2.37 | 5.27 | 0.00 | 0.00 | 41.4 | 98.7% | 100.0% | 100% | 2.02 |
| plainStreet | dash | practised | 0.0% | 0.06 | 3.59 | 3.58 | 0.01 | 0.00 | 0.01 | none | 100.0% | 100.0% | 74% | 2.02 |
| plainStreet | standStill | practised | 0.0% | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | none | 0.0% | 0.0% | none | 0.00 |
| rushHour | under | practised | 93.8% | 2.93 | 0.21 | 0.19 | 0.02 | 0.00 | 0.00 | 36.0 | 74.0% | 100.0% | 84% | 2.02 |
| rushHour | under | strangers | 62.2% | 2.50 | 1.87 | 1.43 | 0.41 | 0.00 | 0.03 | 43.4 | 66.7% | 100.0% | 64% | 2.02 |
| rushHour | under | clumsyStrangers | 37.8% | 2.05 | 3.32 | 2.24 | 1.01 | 0.00 | 0.07 | 45.8 | 72.2% | 100.0% | 55% | 2.02 |
| rushHour | sideways | practised | 6.8% | 1.52 | 0.35 | 0.30 | 0.04 | 0.00 | 0.01 | 52.3 | 22.3% | 28.8% | 53% | 2.02 |
| rushHour | sideways | strangers | 3.7% | 1.12 | 2.32 | 1.87 | 0.35 | 0.00 | 0.10 | 46.1 | 54.0% | 72.5% | 54% | 2.02 |
| rushHour | sideways | clumsyStrangers | 1.0% | 0.87 | 3.45 | 2.54 | 0.75 | 0.00 | 0.16 | 49.8 | 64.5% | 79.0% | 50% | 2.02 |
| truckStreet | choose | practised | 94.8% | 1.95 | 1.71 | 1.05 | 0.26 | 0.35 | 0.06 | 28.6 | 100.0% | 100.0% | 60% | 2.02 |
| truckStreet | choose | strangers | 44.5% | 1.31 | 5.36 | 2.17 | 0.71 | 2.26 | 0.22 | 38.3 | 85.8% | 100.0% | 48% | 2.02 |
| truckStreet | choose | clumsyStrangers | 30.0% | 1.04 | 6.35 | 2.47 | 1.03 | 2.58 | 0.28 | 39.4 | 87.0% | 99.5% | 42% | 2.02 |
| truckStreet | underWatch | practised | 70.3% | 1.66 | 3.41 | 0.38 | 0.01 | 3.02 | 0.00 | 35.1 | 71.7% | 100.0% | 77% | 2.02 |
| truckStreet | underWatch | strangers | 20.7% | 0.73 | 5.87 | 1.70 | 0.25 | 3.89 | 0.03 | 38.5 | 79.0% | 100.0% | 59% | 2.02 |
| truckStreet | underWatch | clumsyStrangers | 7.0% | 0.41 | 6.83 | 2.10 | 0.40 | 4.27 | 0.06 | 40.7 | 80.5% | 100.0% | 52% | 2.02 |
| truckStreet | under | practised | 7.2% | 0.59 | 12.31 | 0.67 | 0.00 | 11.63 | 0.00 | 41.6 | 99.5% | 100.0% | 66% | 2.02 |
| truckStreet | under | strangers | 4.5% | 0.36 | 8.73 | 1.58 | 0.15 | 6.98 | 0.02 | 45.6 | 94.0% | 100.0% | 50% | 2.02 |
| truckStreet | under | clumsyStrangers | 3.7% | 0.22 | 8.88 | 2.24 | 0.27 | 6.33 | 0.04 | 39.5 | 94.8% | 100.0% | 46% | 2.02 |
| truckStreet | sideways | practised | 0.0% | 0.01 | 0.08 | 0.02 | 0.01 | 0.05 | 0.01 | none | 3.7% | 3.7% | 10% | 2.02 |
| truckStreet | sideways | strangers | 1.7% | 0.23 | 2.13 | 1.16 | 0.04 | 0.93 | 0.01 | 33.5 | 45.5% | 48.0% | 59% | 2.02 |
| truckStreet | sideways | clumsyStrangers | 1.8% | 0.24 | 4.57 | 2.61 | 0.09 | 1.84 | 0.03 | 47.7 | 59.5% | 61.5% | 50% | 2.02 |
| plainStreet | sidewaysNoLift | practised | 56.2% | 2.32 | 2.89 | 1.03 | 1.86 | 0.00 | 0.00 | 43.1 | 57.7% | 57.7% | none | 2.02 |
| plainStreet | sidewaysNoLift | strangers | 6.0% | 0.93 | 7.17 | 1.86 | 5.30 | 0.00 | 0.00 | 47.0 | 83.0% | 83.0% | none | 2.02 |
| truckStreet | chooseNoLift | practised | 5.7% | 0.34 | 9.51 | 0.33 | 6.11 | 3.07 | 0.00 | 36.6 | 100.0% | 100.0% | none | 2.02 |
| truckStreet | chooseNoLift | strangers | 0.7% | 0.09 | 9.40 | 1.34 | 4.12 | 3.94 | 0.00 | 33.7 | 99.8% | 99.8% | none | 2.02 |
| truckStreet | sidewaysNoLift | practised | 0.0% | 0.01 | 0.07 | 0.02 | 0.01 | 0.04 | 0.00 | none | 3.7% | 3.7% | none | 2.02 |
| truckStreet | sidewaysNoLift | strangers | 0.0% | 0.07 | 2.40 | 0.93 | 0.34 | 1.14 | 0.00 | none | 48.0% | 48.0% | none | 2.02 |
| truckStreet | underHoldAlways | practised | 0.0% | 0.16 | 14.07 | 3.42 | 0.77 | 9.88 | 0.00 | none | 100.0% | 100.0% | 100% | 2.02 |
| truckStreet | underHoldAlways | strangers | 1.5% | 0.09 | 9.31 | 2.19 | 1.20 | 5.92 | 0.00 | 34.0 | 98.3% | 100.0% | 100% | 2.02 |

## 3. One person carries the round

Command: `node lift-your-end/model/tables.mjs solo 600`, seed 20261229, 600 rounds a row.

| Round, second version | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet | dragIdleFile | practised | 0.0% | 0.00 | 11.89 | 0.79 | 11.09 | 0.00 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| plainStreet | dragIdleSide | practised | 0.0% | 0.00 | 7.08 | 3.09 | 4.00 | 0.00 | 0.00 | none | 27.5% | 27.5% | none | 2.02 |
| plainStreet | dragIdleDash | practised | 0.0% | 0.00 | 4.94 | 3.39 | 1.55 | 0.00 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| plainStreet | dragHolderFile | practised | 0.0% | 0.01 | 6.74 | 0.57 | 6.17 | 0.00 | 0.00 | none | 100.0% | 100.0% | 7% | 2.02 |
| plainStreet | leadFollowerFile | practised | 0.0% | 0.01 | 13.05 | 2.81 | 10.24 | 0.00 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| plainStreet | leadFollowerSide | practised | 0.0% | 0.00 | 12.02 | 9.10 | 2.92 | 0.00 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| plainStreet | leadFollowerDash | practised | 0.0% | 0.09 | 3.12 | 2.11 | 1.01 | 0.00 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| plainStreet | leadRandomFile | practised | 0.0% | 0.00 | 15.02 | 4.85 | 4.63 | 0.00 | 5.54 | none | 100.0% | 100.0% | 0% | 2.02 |
| plainStreet | leadRandomSide | practised | 0.0% | 0.00 | 14.81 | 5.95 | 3.26 | 0.00 | 5.59 | none | 100.0% | 100.0% | 0% | 2.02 |
| truckStreet | dragIdleFile | practised | 0.0% | 0.00 | 8.42 | 0.24 | 0.29 | 7.89 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| truckStreet | dragIdleSide | practised | 0.0% | 0.00 | 0.08 | 0.01 | 0.00 | 0.07 | 0.00 | none | 0.5% | 0.5% | none | 2.02 |
| truckStreet | dragIdleDash | practised | 0.0% | 0.00 | 8.28 | 8.04 | 0.23 | 0.01 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| truckStreet | dragHolderFile | practised | 0.0% | 0.00 | 8.20 | 0.07 | 0.00 | 8.13 | 0.00 | none | 100.0% | 100.0% | 9% | 2.02 |
| truckStreet | leadFollowerFile | practised | 0.0% | 0.00 | 14.35 | 4.30 | 1.23 | 8.82 | 0.00 | none | 100.0% | 100.0% | none | 2.02 |
| truckStreet | leadFollowerSide | practised | 0.0% | 0.00 | 8.64 | 8.39 | 0.23 | 0.02 | 0.00 | none | 50.0% | 50.0% | none | 2.02 |
| truckStreet | leadFollowerDash | practised | 0.0% | 0.02 | 5.79 | 4.91 | 0.86 | 0.01 | 0.00 | none | 94.0% | 94.0% | none | 2.02 |
| truckStreet | leadRandomFile | practised | 0.0% | 0.00 | 14.62 | 4.40 | 0.20 | 4.33 | 5.68 | none | 100.0% | 100.0% | 0% | 2.02 |
| truckStreet | leadRandomSide | practised | 0.0% | 0.00 | 14.05 | 4.85 | 0.07 | 3.02 | 6.11 | none | 100.0% | 100.0% | 0% | 2.02 |

## 4. The numbers of the second version

Command: `node lift-your-end/model/tables.mjs second 600`, seed 20261229, 600 rounds a row.

| Round, second version | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet, onePaneMore | under | practised | 81.8% | 3.77 | 0.35 | 0.32 | 0.03 | 0.00 | 0.01 | 44.3 | 81.5% | 100.0% | 82% | 2.02 |
| plainStreet, onePaneMore | under | strangers | 38.2% | 3.03 | 2.23 | 1.78 | 0.38 | 0.00 | 0.06 | 50.0 | 69.5% | 100.0% | 61% | 2.02 |
| plainStreet, onePaneMore | sideways | practised | 42.0% | 3.24 | 0.65 | 0.59 | 0.04 | 0.00 | 0.02 | 50.0 | 52.7% | 58.2% | 66% | 2.02 |
| plainStreet, onePaneMore | sideways | strangers | 8.7% | 2.06 | 3.17 | 2.61 | 0.42 | 0.00 | 0.14 | 49.3 | 65.2% | 82.8% | 52% | 2.02 |
| rushHour, onePaneMore | under | practised | 74.5% | 3.67 | 0.27 | 0.24 | 0.02 | 0.00 | 0.01 | 45.3 | 74.0% | 100.0% | 84% | 2.02 |
| rushHour, onePaneMore | under | strangers | 26.8% | 2.77 | 2.20 | 1.70 | 0.46 | 0.00 | 0.04 | 50.3 | 66.7% | 100.0% | 64% | 2.02 |
| rushHour, onePaneMore | sideways | practised | 0.2% | 1.52 | 0.35 | 0.30 | 0.04 | 0.00 | 0.01 | 53.9 | 22.3% | 28.8% | 52% | 2.02 |
| rushHour, onePaneMore | sideways | strangers | 0.7% | 1.13 | 2.33 | 1.88 | 0.35 | 0.00 | 0.10 | 50.7 | 54.0% | 72.5% | 54% | 2.02 |
| truckStreet, onePaneMore | choose | practised | 80.5% | 2.75 | 2.59 | 1.26 | 0.42 | 0.79 | 0.13 | 39.7 | 100.0% | 100.0% | 59% | 2.02 |
| truckStreet, onePaneMore | choose | strangers | 16.7% | 1.48 | 6.17 | 2.43 | 0.80 | 2.69 | 0.24 | 45.2 | 85.8% | 100.0% | 48% | 2.02 |
| truckStreet, onePaneMore | underWatch | practised | 32.7% | 1.98 | 4.80 | 0.53 | 0.02 | 4.26 | 0.00 | 48.0 | 71.7% | 100.0% | 76% | 2.02 |
| truckStreet, onePaneMore | underWatch | strangers | 2.0% | 0.76 | 6.34 | 1.80 | 0.26 | 4.25 | 0.03 | 49.7 | 79.0% | 100.0% | 58% | 2.02 |
| truckStreet, onePaneMore | under | practised | 0.5% | 0.59 | 12.58 | 0.69 | 0.00 | 11.89 | 0.00 | 50.1 | 99.5% | 100.0% | 66% | 2.02 |
| truckStreet, onePaneMore | under | strangers | 0.2% | 0.36 | 8.82 | 1.58 | 0.15 | 7.06 | 0.02 | 48.7 | 94.0% | 100.0% | 50% | 2.02 |
| truckStreet, onePaneMore | sideways | practised | 0.0% | 0.01 | 0.08 | 0.02 | 0.01 | 0.05 | 0.01 | none | 3.7% | 3.7% | 10% | 2.02 |
| truckStreet, onePaneMore | sideways | strangers | 0.0% | 0.23 | 2.16 | 1.18 | 0.04 | 0.94 | 0.01 | none | 45.5% | 48.0% | 59% | 2.02 |
| plainStreet, heavierGlass | under | practised | 93.8% | 2.92 | 0.25 | 0.22 | 0.01 | 0.00 | 0.01 | 36.0 | 77.3% | 100.0% | 83% | 2.02 |
| plainStreet, heavierGlass | under | strangers | 67.3% | 2.58 | 1.65 | 1.26 | 0.34 | 0.00 | 0.05 | 41.5 | 65.7% | 100.0% | 63% | 2.02 |
| plainStreet, heavierGlass | sideways | practised | 66.5% | 2.60 | 0.65 | 0.57 | 0.04 | 0.00 | 0.04 | 45.8 | 52.8% | 61.8% | 64% | 2.02 |
| plainStreet, heavierGlass | sideways | strangers | 33.7% | 1.98 | 2.34 | 1.88 | 0.37 | 0.00 | 0.09 | 47.6 | 57.0% | 79.2% | 54% | 2.02 |
| rushHour, heavierGlass | under | practised | 89.7% | 2.88 | 0.21 | 0.18 | 0.03 | 0.00 | 0.00 | 37.2 | 69.7% | 100.0% | 85% | 2.02 |
| rushHour, heavierGlass | under | strangers | 55.8% | 2.38 | 1.80 | 1.34 | 0.42 | 0.00 | 0.04 | 44.0 | 62.8% | 100.0% | 65% | 2.02 |
| rushHour, heavierGlass | sideways | practised | 5.3% | 1.43 | 0.55 | 0.46 | 0.03 | 0.00 | 0.05 | 51.6 | 24.7% | 33.8% | 55% | 2.02 |
| rushHour, heavierGlass | sideways | strangers | 2.8% | 1.13 | 2.03 | 1.59 | 0.35 | 0.00 | 0.08 | 50.0 | 51.0% | 71.7% | 56% | 2.02 |
| truckStreet, heavierGlass | choose | practised | 83.8% | 1.84 | 2.37 | 1.59 | 0.23 | 0.44 | 0.10 | 32.4 | 100.0% | 100.0% | 65% | 2.02 |
| truckStreet, heavierGlass | choose | strangers | 41.8% | 1.27 | 5.15 | 1.95 | 0.64 | 2.28 | 0.28 | 39.2 | 80.2% | 99.5% | 50% | 2.02 |
| truckStreet, heavierGlass | underWatch | practised | 59.8% | 1.52 | 3.97 | 0.32 | 0.02 | 3.63 | 0.00 | 36.7 | 67.8% | 100.0% | 79% | 2.02 |
| truckStreet, heavierGlass | underWatch | strangers | 16.0% | 0.66 | 5.82 | 1.46 | 0.23 | 4.11 | 0.02 | 37.6 | 74.0% | 100.0% | 59% | 2.02 |
| truckStreet, heavierGlass | under | practised | 6.0% | 0.58 | 11.68 | 1.36 | 0.01 | 10.31 | 0.00 | 39.5 | 98.7% | 100.0% | 67% | 2.02 |
| truckStreet, heavierGlass | under | strangers | 5.3% | 0.36 | 8.45 | 1.49 | 0.15 | 6.77 | 0.03 | 39.9 | 93.0% | 100.0% | 51% | 2.02 |
| truckStreet, heavierGlass | sideways | practised | 0.0% | 0.01 | 0.04 | 0.02 | 0.01 | 0.01 | 0.00 | none | 3.3% | 3.3% | 56% | 2.02 |
| truckStreet, heavierGlass | sideways | strangers | 2.2% | 0.21 | 2.54 | 1.31 | 0.04 | 1.17 | 0.02 | 31.3 | 48.8% | 51.5% | 62% | 2.02 |
| plainStreet, quickShoes | under | practised | 97.3% | 2.97 | 0.47 | 0.42 | 0.04 | 0.00 | 0.01 | 32.6 | 88.3% | 100.0% | 78% | 2.02 |
| plainStreet, quickShoes | under | strangers | 79.8% | 2.75 | 2.15 | 1.68 | 0.41 | 0.00 | 0.07 | 40.1 | 82.7% | 100.0% | 59% | 2.02 |
| plainStreet, quickShoes | sideways | practised | 94.7% | 2.94 | 0.49 | 0.42 | 0.05 | 0.00 | 0.01 | 36.7 | 67.3% | 70.7% | 68% | 2.02 |
| plainStreet, quickShoes | sideways | strangers | 51.8% | 2.33 | 3.14 | 2.55 | 0.47 | 0.00 | 0.12 | 44.7 | 74.8% | 90.7% | 52% | 2.02 |
| rushHour, quickShoes | under | practised | 98.0% | 2.98 | 0.27 | 0.24 | 0.02 | 0.00 | 0.00 | 33.4 | 82.8% | 100.0% | 80% | 2.02 |
| rushHour, quickShoes | under | strangers | 72.7% | 2.66 | 2.12 | 1.58 | 0.48 | 0.00 | 0.06 | 42.1 | 78.0% | 100.0% | 62% | 2.02 |
| rushHour, quickShoes | sideways | practised | 9.0% | 1.51 | 0.33 | 0.29 | 0.04 | 0.00 | 0.00 | 49.7 | 27.5% | 30.2% | 49% | 2.02 |
| rushHour, quickShoes | sideways | strangers | 5.3% | 1.25 | 2.54 | 2.04 | 0.42 | 0.00 | 0.09 | 47.7 | 57.8% | 78.5% | 56% | 2.02 |

## 5. The second at which the first car has passed under the glass

Command: `node lift-your-end/model/first-act.mjs 600`, seed 20261229, 600 rounds a row, Plain Street, plan `under`.

| Pair | A tenth of the rounds by | Half of the rounds by | Nine tenths by |
|---|---|---|---|
| practised | 2.9 | 3.9 | 5.2 |
| strangers | 3.0 | 4.8 | 8.9 |
| clumsyStrangers | 3.1 | 4.8 | 11.3 |

## 6. One person with the partner played by the computer

Command: `node lift-your-end/model/tables.mjs partner 200`, seed 20261229, 200 rounds a row.

Player 2 is the partner of the game (`src/partner.js`): the values of the practised pair, `under` on Plain Street and in Rush Hour, `choose` on Truck Street. It walks over a lane when player 1 walks forward, and lifts with player 1 or when a car comes. Player 1 has the values of the pair named in the row, uses the same plan and takes the first step. With 200 rounds a row, chance moves the difference between two rows by up to about 10 points in 19 of 20 cases.

| Round | Player 1 | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Lifts within 0.25 s |
|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet | practised | 92.0% | 2.90 | 1.05 | 1.00 | 0.04 | 0.00 | 0.01 | 36.7 | 80% |
| plainStreet | strangers | 80.0% | 2.75 | 1.73 | 1.57 | 0.14 | 0.00 | 0.02 | 39.8 | 70% |
| plainStreet | clumsyStrangers | 74.5% | 2.67 | 2.10 | 1.80 | 0.28 | 0.00 | 0.01 | 40.2 | 64% |
| rushHour | practised | 92.5% | 2.92 | 0.81 | 0.78 | 0.03 | 0.00 | 0.01 | 38.1 | 83% |
| rushHour | strangers | 73.0% | 2.65 | 1.63 | 1.50 | 0.11 | 0.00 | 0.01 | 40.3 | 73% |
| rushHour | clumsyStrangers | 68.5% | 2.60 | 1.89 | 1.60 | 0.26 | 0.00 | 0.03 | 41.2 | 66% |
| truckStreet | practised | 84.0% | 1.78 | 2.25 | 1.23 | 0.38 | 0.61 | 0.03 | 31.5 | 58% |
| truckStreet | strangers | 69.0% | 1.57 | 3.44 | 1.60 | 0.44 | 1.29 | 0.10 | 35.8 | 57% |
| truckStreet | clumsyStrangers | 59.0% | 1.43 | 3.79 | 1.46 | 0.70 | 1.48 | 0.15 | 34.8 | 57% |

## 7. One pane fewer after two lost rounds in a row

Command: `node lift-your-end/model/tables.mjs given 600`, seed 20261229, 600 rounds a row. A row with "1 pane given" asks for one pane fewer than the street has (`HELP` in `src/tuning.js`).

| Round, second version | Plan | Pair | Won | Panes delivered | Panes smashed | of it: worker hit | of it: pane low | of it: truck too tall | of it: slid off | Second of the win | Delivered or smashed by second 10 | Same, or a car has passed under | Lifts within 0.25 s | Longest time without influence (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plainStreet | under | practised | 96.3% | 2.95 | 0.28 | 0.25 | 0.02 | 0.00 | 0.01 | 34.7 | 81.5% | 100.0% | 82% | 2.02 |
| plainStreet, 1 pane given | under | practised | 99.2% | 1.99 | 0.19 | 0.17 | 0.01 | 0.00 | 0.01 | 22.6 | 81.5% | 100.0% | 81% | 2.02 |
| plainStreet | under | strangers | 72.2% | 2.65 | 1.86 | 1.50 | 0.32 | 0.00 | 0.05 | 42.1 | 69.5% | 100.0% | 61% | 2.02 |
| plainStreet, 1 pane given | under | strangers | 93.0% | 1.93 | 1.32 | 1.06 | 0.23 | 0.00 | 0.03 | 30.9 | 69.5% | 100.0% | 61% | 2.02 |
| plainStreet | under | clumsyStrangers | 46.5% | 2.18 | 3.15 | 2.16 | 0.88 | 0.00 | 0.11 | 45.3 | 73.8% | 100.0% | 53% | 2.02 |
| plainStreet, 1 pane given | under | clumsyStrangers | 75.8% | 1.72 | 2.44 | 1.70 | 0.66 | 0.00 | 0.09 | 34.7 | 73.8% | 100.0% | 53% | 2.02 |
| rushHour | under | practised | 93.8% | 2.93 | 0.21 | 0.19 | 0.02 | 0.00 | 0.00 | 36.0 | 74.0% | 100.0% | 84% | 2.02 |
| rushHour, 1 pane given | under | practised | 99.3% | 1.99 | 0.15 | 0.14 | 0.01 | 0.00 | 0.00 | 24.1 | 74.0% | 100.0% | 83% | 2.02 |
| rushHour | under | strangers | 62.3% | 2.51 | 1.88 | 1.44 | 0.40 | 0.00 | 0.03 | 43.6 | 66.7% | 100.0% | 64% | 2.02 |
| rushHour, 1 pane given | under | strangers | 89.5% | 1.88 | 1.33 | 1.04 | 0.28 | 0.00 | 0.01 | 32.6 | 66.7% | 100.0% | 64% | 2.02 |
| rushHour | under | clumsyStrangers | 37.3% | 2.05 | 3.33 | 2.24 | 1.02 | 0.00 | 0.07 | 45.6 | 72.2% | 100.0% | 55% | 2.02 |
| rushHour, 1 pane given | under | clumsyStrangers | 71.3% | 1.67 | 2.58 | 1.73 | 0.79 | 0.00 | 0.06 | 36.0 | 72.2% | 100.0% | 55% | 2.02 |
| truckStreet | choose | practised | 95.0% | 1.95 | 1.68 | 1.05 | 0.24 | 0.33 | 0.06 | 28.5 | 100.0% | 100.0% | 61% | 2.02 |
| truckStreet, 1 pane given | choose | practised | 99.8% | 1.00 | 0.60 | 0.26 | 0.04 | 0.26 | 0.04 | 12.0 | 100.0% | 100.0% | 49% | 2.02 |
| truckStreet | choose | strangers | 45.3% | 1.32 | 5.31 | 2.17 | 0.69 | 2.24 | 0.22 | 38.3 | 85.8% | 100.0% | 49% | 2.02 |
| truckStreet, 1 pane given | choose | strangers | 87.2% | 0.87 | 2.83 | 0.88 | 0.35 | 1.43 | 0.18 | 21.9 | 85.8% | 100.0% | 41% | 2.02 |
| truckStreet | choose | clumsyStrangers | 30.2% | 1.04 | 6.36 | 2.47 | 1.03 | 2.58 | 0.28 | 39.9 | 87.2% | 99.5% | 42% | 2.02 |
| truckStreet, 1 pane given | choose | clumsyStrangers | 73.7% | 0.74 | 4.03 | 1.30 | 0.65 | 1.83 | 0.24 | 24.2 | 87.2% | 99.5% | 36% | 2.02 |

## 8. The first pulls of a sitting

**The assumed person.** Nobody has measured how a person answers an unexpected pull. All values here are assumed (`SURPRISE` and `READING_SECONDS` in `model/first-pulls.mjs`):

- A pull is felt when the own end moves along the glass at more than 35% of a walk while the own keys ask for nothing, or ask for the opposite. A new pull counts when the last one ended at least 0.5 s ago.
- One reaction time later the person drops the own plan and the lift key for 0.8 s. In half of the cases the person stands, in the other half the person pushes back.
- Each pull already met in this sitting multiplies that time by 0.7. The count goes on from round to round.
- `pullArrow`: a person who sees the arrow needs 0.6 of the time. This factor is the whole effect of the arrow in the model, so its figures repeat the assumption and measure nothing about the picture.
- `closedLane`: each person reads for 2 to 6 s once it is the own turn.

The first block uses these values, the next two half and double the 0.8 s, the fourth a person who gets used to it more slowly (times 0.85), the last a person who is never surprised.

**The ways.** `before`: 0.1.0. `closedLane`: the first round begins with the first lane closed and the clock standing. `pullArrow`: an arrow under the glass shows who pulls whom. `both`: the two together. All four play Truck Street with the values of 0.2.0. A sitting is five rounds: Plain Street, Rush Hour, Truck Street, Rush Hour, Truck Street, with one pane given after two losses in a row.

**What the columns count.** An opening pull is the first pull that each person feels. A vehicle can break the glass when it is over or under the glass, or reaches the pair within 2 s in a lane that the pair touches. With a closed lane this share is 0% by the design of the rule. The 15 seconds are those of the clock.

Command: `node lift-your-end/model/first-pulls.mjs 600`, seed 20261230, 600 sittings of 5 rounds a row. The script plays the closed lane of `src/rules.js` with `TUNING.closedLane`.

| Surprise | Pair | Way | First round won | Opening pulls while a vehicle could break the glass | Smashes in the first 15 s | Won of the opening five | Round 1 to round 5 | Closed lane: half open by, nine tenths by (s) |
|---|---|---|---|---|---|---|---|---|
| 0.8 s, times 0.7 a pull | strangers | before | 18% | 23% | 2.41 | 2.58 | 18%, 62%, 64%, 62%, 53% | none |
| 0.8 s, times 0.7 a pull | strangers | closedLane | 25% | 0% | 2.27 | 2.63 | 25%, 62%, 61%, 63%, 53% | 6.3, 10.4 |
| 0.8 s, times 0.7 a pull | strangers | pullArrow | 25% | 23% | 2.28 | 2.64 | 25%, 62%, 61%, 63%, 54% | none |
| 0.8 s, times 0.7 a pull | strangers | both | 35% | 0% | 1.96 | 2.71 | 35%, 62%, 58%, 63%, 54% | 6.3, 10.4 |
| 0.8 s, times 0.7 a pull | clumsyStrangers | before | 8% | 29% | 2.50 | 1.87 | 8%, 35%, 58%, 41%, 44% | none |
| 0.8 s, times 0.7 a pull | clumsyStrangers | closedLane | 10% | 0% | 2.42 | 1.89 | 10%, 36%, 56%, 42%, 44% | 6.3, 10.4 |
| 0.8 s, times 0.7 a pull | clumsyStrangers | pullArrow | 14% | 22% | 2.36 | 1.92 | 14%, 36%, 55%, 43%, 45% | none |
| 0.8 s, times 0.7 a pull | clumsyStrangers | both | 18% | 0% | 2.12 | 1.96 | 18%, 36%, 54%, 43%, 46% | 6.3, 10.4 |
| 0.4 s, times 0.7 a pull | strangers | before | 33% | 20% | 2.17 | 2.73 | 33%, 62%, 62%, 63%, 54% | none |
| 0.4 s, times 0.7 a pull | strangers | closedLane | 47% | 0% | 1.59 | 2.84 | 47%, 62%, 58%, 64%, 54% | 8.8, 11.0 |
| 0.4 s, times 0.7 a pull | strangers | pullArrow | 44% | 20% | 1.83 | 2.81 | 44%, 62%, 57%, 64%, 54% | none |
| 0.4 s, times 0.7 a pull | strangers | both | 57% | 0% | 1.13 | 2.94 | 57%, 62%, 57%, 64%, 54% | 8.8, 11.0 |
| 0.4 s, times 0.7 a pull | clumsyStrangers | before | 15% | 22% | 2.30 | 1.92 | 15%, 36%, 56%, 42%, 44% | none |
| 0.4 s, times 0.7 a pull | clumsyStrangers | closedLane | 24% | 0% | 1.97 | 2.01 | 24%, 36%, 54%, 43%, 45% | 6.3, 10.4 |
| 0.4 s, times 0.7 a pull | clumsyStrangers | pullArrow | 20% | 19% | 2.09 | 1.98 | 20%, 36%, 54%, 43%, 45% | none |
| 0.4 s, times 0.7 a pull | clumsyStrangers | both | 29% | 0% | 1.45 | 2.05 | 29%, 36%, 52%, 43%, 46% | 8.8, 11.0 |
| 1.6 s, times 0.7 a pull | strangers | before | 4% | 29% | 2.46 | 2.45 | 4%, 62%, 64%, 62%, 54% | none |
| 1.6 s, times 0.7 a pull | strangers | closedLane | 11% | 0% | 2.50 | 2.50 | 11%, 61%, 63%, 62%, 53% | 6.3, 10.4 |
| 1.6 s, times 0.7 a pull | strangers | pullArrow | 12% | 29% | 2.45 | 2.53 | 12%, 62%, 64%, 62%, 54% | none |
| 1.6 s, times 0.7 a pull | strangers | both | 16% | 0% | 2.40 | 2.56 | 16%, 62%, 63%, 62%, 54% | 6.3, 10.4 |
| 1.6 s, times 0.7 a pull | clumsyStrangers | before | 2% | 28% | 2.44 | 1.82 | 2%, 35%, 59%, 42%, 44% | none |
| 1.6 s, times 0.7 a pull | clumsyStrangers | closedLane | 4% | 0% | 2.51 | 1.84 | 4%, 36%, 59%, 42%, 44% | 6.3, 10.4 |
| 1.6 s, times 0.7 a pull | clumsyStrangers | pullArrow | 4% | 28% | 2.48 | 1.84 | 4%, 35%, 59%, 41%, 44% | none |
| 1.6 s, times 0.7 a pull | clumsyStrangers | both | 8% | 0% | 2.48 | 1.87 | 8%, 36%, 58%, 42%, 44% | 6.3, 10.4 |
| 0.8 s, times 0.85 a pull | strangers | before | 0% | 23% | 2.48 | 2.33 | 0%, 50%, 70%, 62%, 52% | none |
| 0.8 s, times 0.85 a pull | strangers | closedLane | 0% | 0% | 2.52 | 2.38 | 0%, 56%, 68%, 61%, 53% | 6.3, 10.4 |
| 0.8 s, times 0.85 a pull | strangers | pullArrow | 1% | 23% | 2.44 | 2.41 | 1%, 59%, 66%, 62%, 53% | none |
| 0.8 s, times 0.85 a pull | strangers | both | 4% | 0% | 2.43 | 2.45 | 4%, 63%, 64%, 62%, 53% | 6.3, 10.4 |
| 0.8 s, times 0.85 a pull | clumsyStrangers | before | 0% | 29% | 2.56 | 1.74 | 0%, 30%, 61%, 42%, 42% | none |
| 0.8 s, times 0.85 a pull | clumsyStrangers | closedLane | 0% | 0% | 2.56 | 1.76 | 0%, 31%, 61%, 42%, 43% | 6.3, 10.4 |
| 0.8 s, times 0.85 a pull | clumsyStrangers | pullArrow | 0% | 22% | 2.52 | 1.81 | 0%, 36%, 60%, 42%, 43% | none |
| 0.8 s, times 0.85 a pull | clumsyStrangers | both | 2% | 0% | 2.48 | 1.81 | 2%, 37%, 58%, 41%, 44% | 6.3, 10.4 |
| none | strangers | before | 71% | 21% | 0.57 | 3.09 | 71%, 64%, 57%, 66%, 50% | none |
| none | strangers | closedLane | 72% | 0% | 0.56 | 3.10 | 72%, 64%, 57%, 67%, 50% | 8.9, 11.1 |
| none | clumsyStrangers | before | 46% | 19% | 0.87 | 2.17 | 46%, 33%, 50%, 46%, 43% | none |
| none | clumsyStrangers | closedLane | 50% | 0% | 0.83 | 2.21 | 50%, 33%, 49%, 44%, 44% | 8.9, 11.1 |

The last block shows that the closed lane alone is no gift: strangers who are never surprised win as often with it as without it, and the 4 points of the clumsy strangers lie within the chance of 600 rounds.

## 9. Truck Street, 0.1.0 beside 0.2.1

`model/TRUCK-STREET.md` holds the table of 0.1.0 beside 0.2.1. 0.1.0: trucks drive 260 a second with 2.4 to 2.8 s between them, cars with 1.4 to 1.6 s. 0.2.1: trucks 450 a second with 1.9 to 2.1 s, cars with 2.4 to 2.7 s. Both sets stand in `model/truck-values.mjs`, so the command prints the same table before and after `src/tuning.js` changes. The people here are never surprised by a pull.

Command: `node lift-your-end/model/truck-street.mjs 600`, seed 20261229, 600 rounds a row.

The table below is the one of commit `89b02aac`, version 0.2.0: the trucks of 0.2.1 and the cars of 0.1.0. A pair that stays turned (`sideways`) wins 0% to 1.3% there and 86% to 100% in 0.2.1.

| Plan | Pair | Won, 0.1.0 | Won, 0.2.0 | Panes delivered, 0.1.0 | Panes delivered, 0.2.0 | Panes smashed, 0.1.0 | Panes smashed, 0.2.0 | Truck met the glass, 0.1.0 | Truck met the glass, 0.2.0 |
|---|---|---|---|---|---|---|---|---|---|
| choose | practised | 95.0% | 96.2% | 1.95 | 1.96 | 1.68 | 1.64 | 0.33 | 0.21 |
| choose | strangers | 45.3% | 48.3% | 1.32 | 1.35 | 5.31 | 5.83 | 2.24 | 2.51 |
| choose | clumsyStrangers | 30.2% | 28.0% | 1.04 | 1.02 | 6.36 | 7.10 | 2.58 | 2.95 |
| underWatch | practised | 70.3% | 0.0% | 1.66 | 0.00 | 3.41 | 11.20 | 3.02 | 11.09 |
| underWatch | strangers | 20.5% | 0.0% | 0.73 | 0.01 | 5.90 | 9.47 | 3.91 | 7.69 |
| underWatch | clumsyStrangers | 6.5% | 0.0% | 0.41 | 0.01 | 6.84 | 9.90 | 4.26 | 7.51 |
| under | practised | 7.2% | 0.0% | 0.59 | 0.00 | 12.31 | 11.34 | 11.63 | 11.21 |
| under | strangers | 4.0% | 0.0% | 0.35 | 0.01 | 8.78 | 9.81 | 7.01 | 7.92 |
| under | clumsyStrangers | 3.3% | 0.0% | 0.22 | 0.01 | 8.90 | 10.17 | 6.34 | 7.59 |
| sideways | practised | 0.0% | 0.0% | 0.01 | 0.01 | 0.08 | 0.03 | 0.05 | 0.00 |
| sideways | strangers | 2.0% | 1.3% | 0.23 | 0.14 | 2.13 | 2.52 | 0.92 | 1.24 |
| sideways | clumsyStrangers | 2.0% | 1.3% | 0.24 | 0.18 | 4.57 | 5.05 | 1.84 | 2.15 |
| withPartner | practised | 97.2% | 98.2% | 1.97 | 1.98 | 0.98 | 1.21 | 0.08 | 0.28 |
| withPartner | strangers | 83.2% | 85.3% | 1.81 | 1.83 | 2.44 | 2.93 | 0.74 | 1.17 |
| withPartner | clumsyStrangers | 75.0% | 74.2% | 1.70 | 1.64 | 3.13 | 3.99 | 0.91 | 1.60 |
| chooseNoLift | practised | 5.5% | 15.8% | 0.34 | 0.56 | 9.51 | 9.57 | 3.08 | 2.76 |
| chooseNoLift | strangers | 0.7% | 1.0% | 0.09 | 0.10 | 9.39 | 10.05 | 3.94 | 4.33 |
| underHoldAlways | practised | 0.0% | 0.0% | 0.16 | 0.00 | 14.07 | 11.54 | 9.88 | 10.95 |
| underHoldAlways | strangers | 1.5% | 0.0% | 0.09 | 0.00 | 9.31 | 10.39 | 5.93 | 8.44 |
| dragIdleFile | practised | 0.0% | 0.0% | 0.00 | 0.00 | 8.42 | 11.86 | 7.89 | 10.79 |
| dragIdleSide | practised | 0.0% | 0.0% | 0.00 | 0.00 | 0.08 | 0.21 | 0.07 | 0.04 |
| dragIdleDash | practised | 0.0% | 0.0% | 0.00 | 0.00 | 8.28 | 12.11 | 0.01 | 8.87 |
| dragHolderFile | practised | 0.0% | 0.0% | 0.00 | 0.00 | 8.20 | 11.78 | 8.13 | 11.34 |
| leadFollowerFile | practised | 0.0% | 0.0% | 0.00 | 0.00 | 14.35 | 12.09 | 8.82 | 8.31 |
| leadFollowerSide | practised | 0.0% | 0.0% | 0.00 | 0.00 | 8.64 | 10.04 | 0.02 | 0.85 |
| leadFollowerDash | practised | 0.0% | 0.0% | 0.02 | 0.00 | 5.79 | 11.60 | 0.01 | 0.21 |
| leadRandomFile | practised | 0.0% | 0.0% | 0.00 | 0.00 | 14.62 | 15.07 | 4.33 | 3.97 |
| leadRandomSide | practised | 0.0% | 0.0% | 0.00 | 0.00 | 14.04 | 15.38 | 3.03 | 2.75 |
| choose, 1 pane given | strangers | 87.2% | 86.5% | 0.87 | 0.86 | 2.83 | 2.90 | 1.43 | 1.37 |
| choose, 1 pane given | clumsyStrangers | 73.7% | 73.8% | 0.74 | 0.74 | 4.03 | 4.25 | 1.83 | 1.93 |
| choose, onePaneMore | practised | 80.7% | 88.5% | 2.75 | 2.85 | 2.54 | 2.33 | 0.76 | 0.42 |
| choose, onePaneMore | strangers | 16.8% | 19.8% | 1.49 | 1.55 | 6.12 | 6.71 | 2.65 | 2.93 |
| choose, heavierGlass | practised | 81.7% | 84.0% | 1.81 | 1.83 | 2.45 | 2.68 | 0.43 | 0.58 |
| choose, heavierGlass | strangers | 40.2% | 39.8% | 1.26 | 1.20 | 5.21 | 6.20 | 2.31 | 3.09 |

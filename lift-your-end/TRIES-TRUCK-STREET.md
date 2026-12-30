# Tries to carry a pane across Truck Street in the real file

Evidence class: automated demo QA. The packed file is opened from the disk without a network. One script drives both ends with real key events and plays the first three rounds; the third is Truck Street. The computer partner takes no part. Every person of the script sees the street 0.3 or 0.35 seconds late. Run by the lead, an agent, on 30 December 2026.

Two pairs:

- **`choose`**: the program of `src/bots.js` that turns for a truck, turns back and lifts for a car, and decides anew at every step.
- **Turned once**: one walks up, one down, both walk to the kerb, and both cross when a vehicle has just passed (`tests/taught-pair.mjs`). The pane stays turned over all three lanes.

"Gap" is the time in which no truck touches the place of the turned pane: shortest, middle, longest. "Across a truck lane" is the time from the first touch of the lane to the last.

| File | Pair | Try | Panes across | Smashed | Across a truck lane, seconds | Gap, seconds |
|---|---|---|---|---|---|---|
| 0.2.0, `89b02aac` | `choose`, 22 looks a second | 1, 2, 3 | 0, 0, 0 | 16, 15, 11 | first lane alone: 0.87 turned, 1.38 to 1.52 half turned, 2.20 to 2.87 level before the street had filled | 1.12 to 1.22, 1.33 to 1.37, 1.48 to 1.52 |
| 0.2.0, `89b02aac` | `choose`, every picture | 1, 2, 3 | 0, 0, 0 | 16, 13, 16 | first lane once: 2.07 level at the start | 1.18, 1.32, 1.52 |
| trial, `84e70b82`, cars 2.1 to 2.4 | `choose`, every picture | 1, 2, 3 | 0, 1, 0 | 17, 13, 14 | first lane once in each: 1.57, 2.13, 1.63 | 1.15, 1.32, 1.50 |
| 0.2.0, `89b02aac` | turned once | 1 | 0 | 8, all at the cars | first lane 8 times of 8: 0.67 to 0.75 turned | 1.22, 1.32, 1.43 |
| trial, `84e70b82`, cars 2.1 to 2.4 | turned once | 1 | 2 of 2 | 1 | 5 crossings: 0.67 to 0.73 turned | 1.23, 1.33, 1.42 |
| 0.2.1, `220b2e02`, cars 2.4 to 2.7 | turned once | 1 | 2 of 2 | 0 | 4 crossings: 0.70 to 0.80 turned | 1.22, 1.32, 1.45 |
| 0.2.1, `220b2e02`, cars 2.4 to 2.7 | turned once | 2 | 2 of 2 | 0 | 4 crossings: 0.78 to 0.82 turned, one 1.33 as the pane swung | 1.22, 1.28, 1.47 |
| 0.2.1, `220b2e02`, cars 2.4 to 2.7 | turned once | 3 | 2 of 2 | 0 | 4 crossings: 0.63 to 0.77 turned | 1.23, 1.37, 1.45 |

At the cars of 0.2.0 a turned pane has 0.4 to 0.6 seconds (1.4 to 1.6, less 1.01 for the length of the car and the glass), and it needs about 0.8 from a stand at the kerb. At the cars of 0.2.1 it has 1.4 to 1.7 seconds.

The tries of `choose` say nothing on a person: its keys arrive several steps late in the browser, and in the model a delay of 0.1 seconds takes it from 88% to 32% of the rounds with a pane across on the street of 0.2.0. `choose` was not tried in the real file of 0.2.1.

# Check of the brief "Lift Your End!"

By `game-master` (an agent), 29 December 2026. Evidence class: agent model. No person has played. Statements on how something feels are hypotheses.

**Verdict: passes after repairs 1 to 4.** In the pitch words: repairable. The rule of Plain Street holds as written. Three points need a change of numbers: Truck Street, the opening, and the list of numbers for the second version.

All own runs use seed 77003 (round n has seed 77003 + 7919 n) and steps of 1/60 s. The scripts lie on the working machine in `.scratch/gm-check/` and read the rule and the programs from `model/` unchanged. Commands run from that folder. With 600 rounds, chance moves a difference by up to about 6 points; with 300 rounds by about 8.

## Repairs, in order of weight

### 1. Truck Street: put the lift back into the changed round

The lead's candidate works. In the middle lane the gaps become too short for side by side, so the pair crosses the trucks side by side, turns the pane and lifts for the car lane. Values for `truckStreet` in `tuning.js`, together with repair 2:

- `targetPanes: 2`
- `traffic.car`: `gapSeconds: [1.4, 1.6]`, `longGapShare: 0`
- `traffic.truck`: `gapSeconds: [2.4, 2.8]`, `longGapShare: 0`

| Plan on Truck Street, 600 rounds | Practised | Strangers |
|---|---|---|
| Choose by the lane (`choose`) | 86.3% | 44.2% |
| One behind the other, waits for a gap for the whole pane (`underWatch`) | 59.2% | 15.0% |
| One behind the other (`under`) | 6.0% | 5.3% |
| Side by side (`sideways`) | 0.0% | 1.7% |
| Choose by the lane, nobody lifts | 3.0% | 1.0% |
| Side by side, nobody lifts | 0.0% | 0.0% |

Command: `node bench.mjs joint.json` (rows K). Choosing leads the next plan by 27 points (practised) and 29 (strangers). A practised pair wins at second 31 on average, strangers at 38. The pair lifts 16 to 17 times a round, both players counted together.

- With three panes in place of two, strangers win 16.7% and practised pairs 66.7% (300 rounds, `joint-second.json`). Two panes are needed for the 45%.
- Without repair 2 the same street needs `traffic.car.gapSeconds: [1.5, 1.7]` for the same share: choose 85.2% and 45.0%, `underWatch` 55.3% and 13.2%, side by side 0.3% and 10.5% (600 rounds, `final.json`).
- A middle lane of 1.6 to 1.8 seconds is too wide: there side by side wins as much as choosing for strangers, 55.0% and 51.5% (200 rounds, `search2.json`, row I).
- The goal line and the outlines of this round read "Two whole panes in 60 seconds!". The three lines at the top, the table of the named rounds and the third open point ("No street has been measured in which choosing by the lane leads") take the new figures.
- The line "too tall to lift for!" is true for two lanes and tells the pair nothing about the turn. Candidate: "Trucks: too tall! Turn the glass." Whether people find the turn within one round stays open.

### 2. The opening: the first step that anyone tries breaks the first pane

At the start player 2 stands 31 pixels before the point where a car in lane one touches. The first press toward the other side puts player 2 in danger within about 0.2 seconds, and the traffic is already running.

A pair that has never seen the game was modelled so: each presses "forward" at a random moment, the front one stops on the first island, and both lift when they see a car coming. 600 rounds each, `node opening.mjs 600`:

| First press between | Opening | A person is hit first | The first car passes under | Last moment for the first lift (10%, half, 90%) |
|---|---|---|---|---|
| 0.5 and 1.5 s | as written | 44.3% | 55.7% | second 1.5, 2.1, 2.7 |
| 0.5 and 1.5 s | first car at the glass at 4.0 s | 0.0% | 100.0% | second 3.8 |
| 1 and 2.5 s | as written | 54.3% | 45.7% | second 2.1, 2.6, 3.4 |
| 1 and 2.5 s | first car at the glass at 4.0 s | 0.0% | 100.0% | second 3.8 |

**Value:** a new number `traffic.firstAtGlassSeconds: 4`. When the round is created, the first lane is emptied and its first vehicle reaches y = 470 at second 4.0: `nextVehicleSeconds` = 4 − (470 + 250) / speed, so 1.6 for a car and 1.23 for a truck. The other lanes stay busy. It holds in every round. The arrow lights at 1.6 seconds, 2.4 seconds before the car is there. The feeling line then keeps its "about second 4".

With it on Plain Street (600 rounds, `second.json`): one behind the other 93.3% and strangers 67.8%, side by side 64.8% and 31.5%. The order stays.

Left open by this value: a pair that keeps walking over the island is hit in lane two in 75% to 79% of the rounds. One smash that shows its cause may be a good teacher. Whether it is, people show.

### 3. The numbers of the second version: one is unsafe, one is limited

Each number works when it changes between two rounds, because `createRoundState` reads it anew; no value may change inside a running round. Order of plans on each street, practised and strangers:

| Number | Plain Street (designer's table, reprinted) | Rush Hour, 300 rounds | Truck Street as in repair 1, 300 rounds | Verdict |
|---|---|---|---|---|
| `targetPanes`, one more than the round has | order stays, 68% and 28% | order stays, 55.0% and 17.7% | 2 → 3: order stays, 66.7% and 16.7% | Safe. For a pair that wins too easily. |
| `traffic.car.longGapShare` → 0.5 | both ways equal, and side by side without any lift wins 77.2% for a practised pair | side by side rises from 4% to 93.7% | with the middle lane of 1.5 to 1.7 s: side by side 100% and 87.0%, and without any lift 100% and 82.7% | Unsafe. It takes the act of the title out of the game. Remove it. |
| `worker.walkSpeed` 270 → 310 | order stays, 95% and 74% | order stays, 94.3% and 66.7% | choose 86.0% and 47.3%, `underWatch` 80.7% and 39.3%, so the lead shrinks to 5 and 8 points | Safe on Plain Street and Rush Hour. On Truck Street keep 270. |
| `worker.response` 9 → 14 (candidate for the free place) | order stays, 95.0% and 63.3%; side by side 78.7% and 28.7% | order stays, 92.2% and 55.5% (600 rounds) | choose 93.3% and 49.7%, `underWatch` 70.7% and 21.7% | Safe on all three. |

A key named `targetPanes` in the second version overwrites the value of the named round. With 4 the pair would face four panes on Truck Street too. The change has to be "one more than the round has".

The rows for Rush Hour, for `longGapShare` and for `response` on Plain Street and Rush Hour were measured with the opening as written (`node bench.mjs second.json`); the other Truck Street rows with repair 2 (`node bench.mjs joint-second.json`).

### 4. The steering: `worker.response` 14 from the start

What most likely feels wrong to two hands (hypothesis): the same key does two different things. With the glass lying flat, "up" swings only the own end at full speed. As the glass turns, the same held key becomes a pull along the glass, and the end slows to half speed while the partner is dragged. The delay of about 0.11 seconds at rate 9 hides which of the two is happening. The glide after releasing the key is about 30 pixels at rate 9 and 19 at rate 14, and a waiting player stands only 14 pixels before the danger.

Change `worker.response` first, 9 → 14. It costs nothing in the tables: every order stays (table in repair 3), one player alone stays at 0% (600 rounds each of `leadFollowerFile`, `leadFollowerDash`, `dragIdleFile`), and the first person to try the keys starts with the lighter pane. The brief may also keep 9 for the first trial by hand and hold 14 ready. The half speed of dragging stays as it is, because it is what stops one player from carrying the round.

### 5. "One player carries: 0%" needs one more sentence

The figure holds against every plan that a person could play:

| Leader and partner on Plain Street | Won | Command |
|---|---|---|
| Reads all visible traffic without error and runs only when the whole way is free; partner still, partner copies the walking keys 0.3 s later, partner holds lift | 0% in 60 rounds each | `node solo-reader.mjs 60 plainStreet idle` (`echo`, `hold`) |
| Partner copies all keys 0.3 s later, the lift too: three ways to walk | 0.0% (600 rounds each; strangers at most 0.3%) | `node bench.mjs final.json` |
| Knows every future car and searches the best keys; partner stands still | 0 of 4; 0 of 12 with `longGapShare` 0.5; 0 of 4 on the new Truck Street | `node solo-beam.mjs 4 60 plainStreet idle` |
| The same leader; partner copies the walking keys and never lifts | 18 of 20; 5 of 12 on Truck Street with a middle lane of 1.5 to 1.7 s | `node solo-beam.mjs 20 60 plainStreet echo` |
| The same leader; partner only holds the lift key | 1 of 2 | `node solo-beam.mjs 2 40 plainStreet hold` |

The last two leaders know cars that are not yet on the screen, which no person can. They show that the rule leaves a narrow way open. A partner who stands still is ruled out in every case tried. The sentence to write: "0% in every plan that reads only the screen".

## What was checked and stands

- **The three lines reprint.** All 60 rows of the four commands (`plans`, `solo`, `second`, `first-act`, 600 rounds, seed 20261229) are identical to `TABLES.md`. With seed 77003 the best plan of round one gives 91.3% and 61.8% in place of 91.8% and 63.8%.
- **The own cheap plan does not break Plain Street.** A pair that lifts whenever the glass lies over a car lane, without looking at the cars, wins 11.3% (strangers 5.0%) against 91.3% (61.8%). The moment of the lift counts there.
- **On the new Truck Street the same cheap plan wins 75.0% and 41.5%** against 85.2% and 45.0% (measured with 1.5 to 1.7 s and the opening as written). There the pair has to turn and lift, and the exact moment counts little. That suits a round whose new thing is the turn.

## What stays open

- Whether two strangers find the turn on Truck Street, and whether the dragged partner feels weight or a fault. Only two people at one keyboard answer both. The one question for the first trial is the brief's own: "When your partner pulls, do you feel pulled, or does the game feel broken?"
- Repairs 1, 2 and 4 together were measured on Truck Street with 300 rounds. Plain Street with repair 2 and rate 14 together, and Rush Hour with repair 2, are not measured. The designer's tables run again after the repair.
- With rate 14 the lead of choosing over `underWatch` is 23 points for a practised pair and 28 for strangers. The physics check has not run at that rate.
- Six keys at once on the table laptop, as the brief says.

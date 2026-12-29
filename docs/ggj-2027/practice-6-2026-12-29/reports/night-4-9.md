Agent measurement with bots, automated demo QA. No person played.

- Commit measured: e9932f5f, `out-you-go/` unchanged.
- Command, from the top of the checkout: `node docs/ggj-2027/practice-6-2026-12-29/reports/night-4-9/measure.mjs`. Two runs gave the same output, saved as `night-4-9/measure.txt`.
- Start 09:13:47 UTC, end of the measurement 09:21:06 UTC, 29 December 2026.
- 1000 rounds per pairing or variant, seeds 20000 to 20999, 60 steps a second, the rules of `src/rules.js` and the bots of `src/bots.js`.

## D1: throws that the result counts

"Median" and "highest" are of the share inside one round. Every round had a counted throw.

| Number | "Act" against "Act" (17876 throws) | "Aside" against "Aside" (13697 throws) |
|---|---|---|
| Thrown one stood outside before the hit, all rounds | 32.4% (5792) | 18.0% (2471) |
| median of a round / highest | 33.3% / 72.2% | 15.4% / 87.5% |
| Throw led to a new hole, all rounds | 41.3% (7378) | 63.3% (8670) |
| median / highest | 43.8% / 100.0% | 64.3% / 100.0% |
| Throw moved the thrown one from inside to outside, all rounds | 67.5% (12071) | 81.9% (11213) |
| median / highest | 66.7% / 100.0% | 84.6% / 100.0% |
| Still flying when the round ended (included above) | 143 | 111 |

## D2: one inside and one outside on the same spot of a closed wall

| Number | "Act" against "Act" | "Aside" against "Aside" |
|---|---|---|
| Share of the round's seconds: all rounds / median / highest | 0.5% / 0.0% / 29.0% | 0.8% / 0.3% / 27.8% |
| Times it begins: a round on average / median / highest | 0.77 (773 in all) / 0 / 21 | 2.50 (2505 in all) / 2 / 23 |
| Longest stretch: median of a round / highest | 0.000 s / 1.033 s | 0.100 s / 0.983 s |
| Rounds in which it happens | 28.6% | 68.5% |

## D3: presses 7.5 times a second in the snow, then stops; the opponent is "Act"

9590 stays in the snow in each variant; in 9438 the player got up, and in 152 the round ended first. The numbers count the 9438.

Presses that begin after the player is free:

| Number | Stops 0.3 s after getting up | Stops 0.15 s after getting up |
|---|---|---|
| Presses: all rounds / median of a round / highest | 20058 / 20 / 66 | 9421 / 10 / 28 |
| For one stay: mean / median / highest | 2.13 / 2 / 3 | 1.00 / 1 / 1 |
| Nothing, the press is refused: share (count); median / highest of a round | 76.4% (15328); 15 / 49 | 49.8% (4691); 5 / 13 |
| Nothing, a run-up that ends without a dash | 0 | 0 |
| Short dash: share (count); median / highest | 23.6% (4730); 5 / 17 | 50.2% (4730); 5 / 17 |
| Full dash | 0 | 0 |
| Miss "small": share of presses (count); median / highest | 23.5% (4723); 5 / 17 | 50.1% (4723); 5 / 17 |
| Miss with another reason | 0 | 0 |
| A throw or a push | 0 | 0 |
| Short dash with no result recorded | 7 | 7 |

Dashes that come from a press begun in the snow and still held on getting up (outside the table above), the same in both variants:

| Number | Value |
|---|---|
| Such dashes | 4703, 0.50 for one stay |
| Short dash, miss "small" | 4691 |
| Short dash, no result recorded | 12 |

## Definitions chosen

- D1: a throw is counted when a player's `throws` grows in a step. The position before the hit is the round at the start of that step. "New hole" means that the thrown one's flight sent the event `hole`. "Inside to outside" means inside before the hit and outside when the flight ended, or at the last step when the round ended first.
- D2: judged after each step. Neither player flying, one `isWithinWalls` and one not, centres closer than 44 px, and `moveOnFoot` from one to the other is stopped, which is the rules' own test for a closed wall between two positions. A player in the snow counts. A stretch begins when this turns from false to true.
- D3: the press cycle is 2/15 s, the key down for half of it, on the round's clock, in the snow and after it. No press begins after the stop moment; a press in progress is released as usual, and from then on "Act" decides. "Act" steers while the player presses on the ground; in the snow there is no steering. The measured player changes seat each round. "Free" means that the player was out of the snow at the start of the step of the press. A press is followed through its run-up and dash to the end, also past the stop moment.
- "Refused" is the rules' event `refused`.
- Each measure is checked inside the script on positions built by hand with a known answer: a counted throw outside the walls with no hole; a throw through a closed wall; 60 steps on the same spot of the top wall; a pair at a doorway with none; a stay in the snow with two presses after getting up (one short dash with miss "small", one refused), and one press with the 0.15 s stop.

## What the numbers do not show

- What a person sees, understands or minds, and whether the game is fun.
- How often people stand, press or throw as the bots do. The bots walk to the fire along fixed paths and aim in eight directions.
- D2 measures distance between centres. It does not measure how much of the two drawn figures overlaps on the screen, and pairs 44 px apart or more are not counted.
- D3 is one pressing rhythm and two stop moments. It does not show what a press costs the player afterwards.

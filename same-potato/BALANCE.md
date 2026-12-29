# Balance of version 0.2.0, "Small Potatoes"

Version 0.2.0 changes one number of the build that two friends of the owner played on 28 December 2026 (version 0.1.0, commit `6742fce`): `highestLimit` in `src/tuning.js` is 200, and it was 1,000 there. The hidden limit of a potato therefore lies between 20 and 200. The title shows the name of the round, "Small Potatoes".

**Class of evidence: agent model.** `npm run balance` lets bots play the game's own rules (`src/rules.js`), 600 rounds a cell, with the seats exchanged on every second round and a reaction of 0.4 seconds. It shows which plan wins. Whether people notice the difference, or like it, is open until people play.

A plan has two prices: buy the potato from the rival below the first one, sell it from the second one on. The best answer comes from a search over 58 plans with 100 rounds each. A cell reads "the row won : the column won" in percent, and ties make up the rest. The last digit moves a little with the order in which the two bots look.

## Version 0.1.0: hidden limit 20 to 1,000

| Row won : column won | buy < 250, sell from 430 | buy < 400, sell from 430 | buy < 170, sell from 800 | buy < 60, sell from 90 | never press |
|---|---|---|---|---|---|
| **buy < 250, sell from 430** | same | 45.5 : 54.3 | 49.3 : 50.5 | 68.5 : 31.5 | 91.8 : 8.2 |
| buy < 60, sell from 90 | 32.2 : 67.8 | 32.2 : 67.8 | 56.7 : 43.3 | same | 94.3 : 5.7 |

The best answer that the search found leads "buy below 250, sell from 430" by 9 points.

## Version 0.2.0: hidden limit 20 to 200

| Row won : column won | buy < 250, sell from 430 | buy < 40, sell from 60 | buy < 60, sell from 90 | never press |
|---|---|---|---|---|
| **buy < 250, sell from 430** | same | **2.3 : 97.7** | 3.0 : 96.8 | 62.5 : 36.5 |
| buy < 40, sell from 60 | 97.3 : 2.5 | same | 42.5 : 56.8 | 99.7 : 0.3 |
| buy < 60, sell from 90 | 96.7 : 3.3 | 55.0 : 44.8 | same | 99.7 : 0.2 |

The former best plan never reaches its selling price, because every potato bursts at 200 or below. It loses 97.7% of the rounds to "buy below 40, sell from 60".

This version has one small region of best prices of its own, between 40 and 90. It gives a pair that knows version 0.1.0 a second price to learn. The change makes no circle of plans that beat each other.

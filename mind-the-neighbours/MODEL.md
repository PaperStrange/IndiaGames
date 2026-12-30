# The model of the week

Evidence class: agent model. Two bots play the rules of the build, and their hands are guesses. The tables show which plan the rules pay for. They say nothing about what a person feels.

| Hand | Sees the wall this late | Error on the angle | Error on the speed | Chips the wrong side |
|---|---|---|---|---|
| practised | 0.2 s | 0.6° | 1.5° per second | 2% |
| newcomer | 0.4 s | 1.5° | 4° per second | 8% |

- **quick**: the hammer as soon as three bricks are loose.
- **full**: all eight bricks. The better of two players stands in the table: one who swings early when the wall is about to be lost, and one who never does.
- **closed eyes**: a beat from left to right with the eyes shut, the best of 18 plans, with at most one look at the way the wall leans.
- **the better way** of a day stands in `src/days.js` as `better`, and `tests/week.test.mjs` checks it for both hands.

| Tables | Command, in this folder |
|---|---|
| [`model/build.md`](model/build.md) | `node tests/measure-week.mjs 150 60 build` |
| [`model/faster-walls.md`](model/faster-walls.md) | `node tests/measure-week.mjs 150 60 faster-walls` |
| [`model/heavier-chisel.md`](model/heavier-chisel.md) | `node tests/measure-week.mjs 150 60 heavier-chisel` |
| [`model/shorter-day.md`](model/shorter-day.md) | `node tests/measure-week.mjs 150 60 shorter-day` |

The same command gives the same table, because each day and each week has its own number for the random sequence. The four commands together take about 25 seconds side by side.

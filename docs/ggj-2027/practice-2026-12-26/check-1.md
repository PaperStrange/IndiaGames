# Check of pitch 1, "Bless You!"

**Word: repairable.** All measured conditions hold as written. The weakest point is the preparation: a player who sneezes at once whenever the other one is close wins 47.0% of rounds against 53.0% for the player who saves up. With a reach at once of 90 in place of 130 this becomes 20.0% against 80.0%.

Evidence class: agent model, 200 rounds a cell, sides exchanged on every second round. No person has played it, and whether the big sneeze is fun is a hypothesis.

## Commands

From `/home/user/IndiaGames/.scratch/kickoff-transmission/models/check-1/`:

- The whole list with other values of the rule: `node check.mjs '{"smallReach":90}'`. The first argument is JSON and takes every name of `RULE` at the top of the file. It takes about 25 seconds, longer when the machine is shared.
- One "Act" chosen by hand: `node check.mjs '{"smallReach":90}' all counter`. Without the third argument the program picks the plan whose worst result against five others is the best.
- One part: `duel` (the plans against each other), `short` (G-36, Q5 and N2), `e1`, `e2` in the place of `all`.

Outputs: `run-1-*` as written, `run-4-*` with the repair, `run-5-tables.txt` with the repair and a puddle, `run-6-no-sneeze-in-tumble.txt`. `run-2-tables.txt` and `run-3-tables.txt` (a puddle; a puddle in a smaller field) were stopped by their limit and hold a part of the cells.

## The repair, for the text

1. **Reach: 90 at once, growing evenly to 280 with a full breath.** This is the only number that changes.
2. The lines of the rule under "Open places" below.
3. The careful dodger is answered (below), so the riskiest assumption becomes: a person sees that the other one's breath is nearly full and walks away in time.

## "Act" and the careful dodger

The hand in this model sees the other one's place and breath 0.20 to 0.35 s late and decides every 0.07 to 0.15 s. The designer's "Act" walks at the rival all the time. My plans keep a distance until the breath is full and walk away from a breath that is nearly full (from 0.6 s before it is full, inside reach + 60).

| Plan | In words |
|---|---|
| "Walk in" (`designer`) | The designer's "Act" |
| "Keep 320" (`counter320`), the "Act" of the tables | Stay 320 away until your breath is full, begin a breath only while the other one is empty or more than 420 away, leave when the other one is nearly full, then walk in |
| "Keep 380 and wait for the rest" (`counter`) | The same at 380 |
| "Keep 380" (`dodge380`) | 380 away, breathing at every chance |
| "Careful" | Keeps 380 and leaves a nearly full rival even with a full breath of its own |

**No plan beats all others.** "Walk in" beats "Keep 320" by 62.0 to 38.0, "Keep 380 and wait for the rest" beats "Walk in" by 80.0 to 20.0 (79.0 to 21.0 in the exchanged cell), and "Keep 320" beats that one by 84.0 to 16.0. The rule that a plan which beats "Act" becomes "Act" therefore never ends. "Act" is "Keep 320", whose worst lead over five other plans was the smallest loss (60 rounds a cell, `lead of` lines), and the four conditions are measured with three further plans as "Act" too. The order of the plans depends on the details of hands and time steps. The circle stands in the runs as written and with the repair. With letting go in the tumble forbidden, "Keep 320" loses to nobody beyond chance.

**The careful dodger does not win.** "Careful" wins 0.0% against "Keep 320", 3.5% against "Keep 380" and 37.0% against "Walk in". A player who lands one hit and then only runs wins 20.5%, 23.5% and 11.0% in the same order: the walls and one full sneeze turn the lead.

Full sneezes that miss: 40.4% with "Keep 320", 45.8% with "Keep 380", 51.7% with "Keep 380 and wait for the rest", 40.0% with "Walk in". The designer's window for an open duel is 25% to 67%.

## Limits

| Limit | Kept | Reason |
|---|---|---|
| 1. Act on each other | yes | A sneeze moves germs and body of the other one |
| 2. Both from the opening second | yes | Both keys work from 0.7 s |
| 3. 60 to 90 s | yes | 75 s, ended by the clock alone |
| 4. One action key | yes | Hold and let go |
| 5. Theme word absent | yes | The pitch shows none. "Transmit", "infect", "spread" and "pass on" stay off the screen in all three languages |

## Numbers

| | As written | With reach 90 | Limit |
|---|---|---|---|
| N1 against "never" | 100.0 / 0.0 | 100.0 / 0.0 | lead 15 |
| N1 against "answer", the stronger "Wait" | 76.0 / 24.0 | 76.0 / 24.0 | lead 15 |
| N2, a full sneeze that hits | 100% within 15 s, 14.1 a round, first at 3.7 s | the same | 90% |
| Full preparation against one who acts at once | 53.0 / 47.0 (exchanged cell 54.0 / 46.0) | 80.0 / 20.0 (76.5 / 23.5) | more rounds |
| Longest time without a hit, mean | 14.6 s | 14.6 s | none |
| N3 | theme 3, act 2 | the same | 1 and 1 |

The designer counts 38.3 full hits a round, because both bots walk in and nobody dodges. With dodging it is 14.1 to 24.9.

**Price by arithmetic (G-6, G-15).** Full: 5 germs in 3.3 s, 1.52 a second. At once: 1 germ in 0.8 s, 1.25 a second. The factor of 1.2 for the preparation is small, and the early sneeze also blows the other one 160 away for 0.8 s, which spoils the aim of a breath that is almost full. The text prices the germs and leaves out this second gain. A reach of 90 makes the early sneeze go nearly to the body, inside the full reach of 280.

## Table for Q5, with reach 90, "Act" = "Keep 320"

Rounds won / lost by the row, in percent; the rest are draws. As written these cells were measured in `run-1-tables.txt`.

| Row against | Act | Wait ("answer") | Never presses | Stay behind |
|---|---|---|---|---|
| Act | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| Wait ("answer") | 25.0 / 75.0 | 0.0 / 0.0 | 0.0 / 0.0 | 45.0 / 55.0 |
| Never presses | 0.0 / 100.0 | 0.0 / 0.0 | 0.0 / 0.0 | 0.0 / 99.5 |
| Stay behind (acts in the last 15 s) | 0.0 / 100.0 | 54.0 / 46.0 | 99.5 / 0.0 | 44.0 / 56.0 |
| By the clock, 0.7 s (opening), plan b | 48.5 / 51.5 | 76.0 / 24.0 | not measured | 100.0 / 0.0 |
| By the clock, 0.8 s (rest, tumble, protection), plan b | 48.5 / 51.5 | 76.0 / 24.0 | not measured | 100.0 / 0.0 |
| By the clock, 1.5 s (holding a full breath), plan b | 48.5 / 51.5 | 76.0 / 24.0 | not measured | 100.0 / 0.0 |
| By the clock, 2.5 s (the whole breath), plan b | 48.5 / 51.5 | 76.0 / 24.0 | not measured | 100.0 / 0.0 |
| By the clock, 4 s (breath and holding), plan b | 48.5 / 51.5 | 76.0 / 24.0 | not measured | 100.0 / 0.0 |
| By the clock, 5 s (a germ grows), plan b | 48.5 / 51.5 | 76.0 / 24.0 | not measured | 100.0 / 0.0 |

"By the clock" lets go when the interval has passed since the breath began. Plan a wins 0.0 to 3.5% against "Act" in every row. The added presses of plan b change no round with this "Act" (0.0 a round), so its rows give no evidence on timing; the evidence is plan a. With "Walk in" as "Act" plan b adds 63.4 presses a round at 0.7 and 0.8 s and wins 1.0%, and adds 41.8 at 1.5 s and wins 0.5%. The breath grows evenly, so it has no single step to give a row.

| Condition | "Keep 320" | "Walk in" | "Keep 380" | "Keep 380 and wait for the rest" |
|---|---|---|---|---|
| 1. Act over Wait, lead of 15 | 52.0, met | 100.0, met | 22.0, met; 11.0 in the exchanged cell, 16.5 over both | 18.0, met; 16.0 in the exchanged cell |
| 2. Two who wait win fewer | 0 against 100, met | met | met | met |
| 3. Stay behind | 0.0, met | 0.0, met | 0.0, met | 0.0, met |
| 4. By the clock | equal, met | equal, met | equal, met | equal, met |

All four conditions are met with "Keep 320" as "Act", as written and with the repair; the other three columns were measured with the repair only. Condition 1 is close with two of the four plans, and one of the two cells of "Keep 380" lies below 15: the player who keeps away and answers each breath with one breath is a good player. Two of them against each other never sneeze and draw.

## Plans of G-36 against "Keep 320", rounds won

| Plan | As written | Reach 90 |
|---|---|---|
| Sneeze at once when close | 47.0 | 20.0 |
| Prepare 20% / 40% / 60% / 80% | 8.5 / 15.0 / 32.5 / 3.5 | 5.0 / 7.0 / 32.0 / 0.0 |
| Hold until it bursts | 7.0 | 7.0 |
| Stand and accept every sneeze | 0.0 | 0.0 |
| Hit once, then only run | 20.5 | 20.5 |
| Tap at every chance | 14.5 | 5.0 |

"Lock" and closed eyes on a beat: the rule has no pretence with a lock and no beat. Speed: 300 on foot against 170 with a breath, so a runner escapes in the open and is caught at the walls.

## E1 and E2

- **E1 passed.** 66 pairs of 11 plans, 6600 rounds, as written and with the repair: every round ends at 75 s with a winner or a draw. The clock is the only end. "Undo" is left out: a sneeze cannot be taken back.
- **E2 passed.** 1000 rounds of "Act" against "Act", all with a leader ten seconds before the end; 197 were turned by a press, with the repair as well. The designer's act moves the difference by 10.

## Q1 to Q8

- Q1, Q3, Q4, Q8: useful answers. Q8 is a hypothesis until somebody draws it.
- Q2: useful. "Yuck! Take it back!" also names what to do next.
- Q5: the full sneeze, from second 3.2 to the end. Confirmed.
- Q6: the rest counts, the tumble does not, because a key pressed in it starts a breath. "Act": 9.9 s, 13.2%, highest 12.3 s. Tapping: 59.2 s, 78.9%. The key works again after 0.8 s. Replace the designer's 16.4 s with 9.9 s for this "Act".
- **Q7: in doubt.** The purple face is on the rival, where the player looks (G-20), and the last helpful step comes about 1 s after it begins (G-21). It leaves the player a choice (G-22).
- **An option for Q7, measured:** a full sneeze that hits nobody leaves a green puddle 200 in front of the sneezer, 45 in radius, for 10 s; the first who touches it gets 2 germs, and the sneezer loses none. A player who backs away from a purple face can back into it: "Red, behind you!" With reach 90 and "Keep 380" as "Act": Act over Wait 59.0 / 41.0, 68.0 / 32.0 in the exchanged cell; the early sneeze wins 21.5%; N2 100%, 20.2 hits a round; 2.0 puddles stepped into a round. Condition 3 reads 0.0; the clock rows at 2.5 s read equal. E1 and E2 with the puddle: not measured. It costs one more thing to draw and explain. I leave it out of the repair, because the pitch passes without it and the open point is a question, which the gate names beside the pitch.

## Open places of the text

| Open place | Value in my model | Line for the rule |
|---|---|---|
| Letting go during the tumble | allowed, in the facing from before the hit | "A figure that tumbles can let its breath go, in the direction it faced before the hit." This decides much: when it is forbidden, "Walk in" falls from a lead of 23 over "Keep 320" to a loss of 93 (60 rounds a cell) |
| A breath that is full too long during the tumble | bursts out | "The burst also comes in the tumble." |
| The flight of 160 | takes 0.3 s in a straight line, stops at the wall and does not slide | The same. The designer's model moves the figure at once |
| Pushed or protected figure hit by a sneeze | the sneeze is spent, nothing moves | "A sneeze at a protected figure is lost." |
| Both on one spot | the sneeze goes in the facing direction and hits | The same |
| Distance of the reach | from middle to middle | The same |
| Both in one moment | random order, one step of 1/30 s; the second one still counts only when the first one has not protected the target. A hit does not stop the breath of the one who is hit | The build takes both, as the text says; my model has no case of its own for it |
| Facing at the start | to the other one | in the text |
| A sneezer with no germs | the sneeze blows away and counts as the last hit for a tie | "It counts as a hit for the tie." |
| E2: the breath that the player holds ten seconds before the end | is taken away together with the presses | Only for the model |

## The owner's rule tricks (test T3)

The pitch builds on "Stack, then strike" (JRPG, G-15): the breath is the stack, the sneeze the strike. T3 finds its pitch here. What the other side does in the preparing time: it runs, comes close, or fills its own. The state shows on the head. The owner's words also name a progression and a money system, and a round of 75 s holds neither.

## Cards used, and what each changed

| Card | What it changed |
|---|---|
| G-15 and G-6 | The word: from "strong" to "repairable", through the factor of 1.2 and the share of the early sneeze. The repair: reach 90 |
| G-36 | The plan "sneeze at once when close" as a row against a player who dodges |
| G-20, G-21 | The doubt at Q7 and the puddle as an option; the word stays |
| G-18 | What counts in Q6; the word stays |
| G-22, G-30, G-35 | Nothing |

## Proposed cards

1. **An early strike has two gains: its points and the time that it takes from the other one. Both belong in the price of a preparation.** Agent model: with 1.25 germs a second for the early sneeze against 1.52 for the full one, the early one won 47.0% against a player who dodges, and 20.0% when its reach went from 130 to 90. Work it changes: row b, the arithmetic of a pitch on "stack, then strike". It changed the repair here. Hypothesis.
2. **A plan is tested against a rival who dodges.** Against bots that walk straight at each other the full sneeze won 100.0 to 0.0 over the early one; against a bot that keeps its distance 53.0 to 47.0. Work it changes: the designer's model in row a. It changed the word here. Hypothesis.
3. **When plans beat each other in a circle, no plan is "Act".** The table is then measured with each plan of the circle, and the conditions have to hold for all of them. Such a circle is also a good sign for a duel (G-14). Work it changes: row b. It changed the table here, and neither word nor repair. Hypothesis.

**The find that nobody asked for.** Fencing has the same question as this rule: how far away do I stand while my own attack is not ready. The model's circle of 320, 380 and walking in is a duel about distance. The team could draw the full reach as a faint ring on the floor while a breath is held, so that a stranger sees the distance as the thing they play with. This comes from general knowledge, with no source read.

**Next study item:** how far ahead a new player sees a growing sign (a swelling head, a rising bar), because the whole duel rests on it.

**One question for the owner's play:** when you saw the purple face, did you walk away, or did you run in, and did you do that on purpose?

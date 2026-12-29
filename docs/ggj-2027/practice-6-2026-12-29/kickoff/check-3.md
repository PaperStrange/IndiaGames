# Check of pitch 3, "One More Box" (the free pitch, one person)

Start 00:13:53 UTC on 29 December 2026 (hour 0:13 of the run). Evidence class of every number: agent model, 60 steps a second, 200 rounds a cell. Nobody has played this. Sentences on fun and understanding are hypotheses.

**Word: repairable.** As written, the strongest plan plays the whole round beside the car: 35.6 unloadings a round, mean place x 1058 with the car at 1130, and 0.7 squeezes. The tower and the walk with full arms, which the sentence promises, are almost absent. The change below brings both back, and every condition holds with it.

## The change, to copy into the rule

| Value | As written | Repaired |
|---|---|---|
| Garden gate | none | A line at x 820. Aunts stay left of it, and a hug begins only while the player is left of it |
| Places of the aunts | (480, 250), (640, 500), (760, 260), (900, 480) | (480, 250), (600, 500), (660, 260), (740, 480) |
| An aunt who is not called | walks to the player at 50 | walks to the player at 50 when the player is within 120 px, otherwise walks home to her place at 50 |
| One more box from each aunt | every 1.5 s | every 1.0 s; the first one at once, as before |
| An aunt who joins a hug | no effect on the squeeze | brings the squeeze 0.3 s nearer, as long as the arms are down; at least 0.45 s of warning remain |

All other values stay. The gate is also a picture: behind it the family, in front of it the street. The good round becomes 141 boxes.

Commands, in `models/check-3/`: `node measure.js` for the rule as written (output `written.txt`), and `node measure.js gateX=820 noticeRadius=120 boxSeconds=1 joinHaste=0.3` for the repaired rule (`repaired.txt`). Any other value goes in as `name=value`, with the names of `DEFAULTS` in `rule.js`. `gate.txt` holds the gate alone: there an added call every 0.5 or 1.5 s won 99% and 100% against "Act", which is why the gate needs the other lines. `home.txt` holds a step every 0.8 s with 0.2 s: 0.3 squeezes a round, too few for a danger.

## Act

- **As written:** goes to the nearest aunt, calls when three are within 380 px, stands while they run, slips out after 1.6 s, at 8 boxes, or 0.3 to 0.5 s after the arms go up. Middle result 130. The designer's "Act" has 110 in this model (107 in the designer's own) and wins 0.5% of rounds against it, loses 99%.
- **Repaired:** stands at (810, 378), calls when all four are awake and in reach, slips out after 1.1 s, at 8 boxes, or 0.3 to 0.5 s after the arms go up, and carries every pile to the car. Middle result 141.

The plan was searched over three places, seven loads, three limits of the pile, four lengths of the hug and five numbers of aunts for the call.

## Table for Q5

Rounds that the row wins and loses against "Act", in percent, then the middle result.

| Row | As written: won / lost, boxes | Repaired: won / lost, boxes |
|---|---|---|
| Act, other errors of the hand | 23 / 24.5, 130 | 39 / 44, 141 |
| Wait, never presses | 0 / 100, 54 | 0 / 100, 18 |
| Wait, one press at raised arms (the stronger) | 0 / 100, 90 | 0 / 100, 36 |
| Wait, one press 0.3 s after each hug starts | 0 / 100, 93 | 0 / 100, 27 |
| Late, acts in the last 15 s | 0 / 100, 24 | 0 / 100, 20 |
| Clock 0.45 s, warning (the pause makes it 0.5) | b: 13.5 / 83.5, 126 | b: 3 / 18.5, 141 |
| Clock 0.5 s, pause and protection | b: 13.5 / 83.5, 126 | b: 3 / 18.5, 141 |
| Clock, one more box: 1.5 s, repaired 1.0 s | b: 21 / 71, 129 | b: 0 / 3, 141 |
| Clock 1.3 s, shortest squeeze | b: 15 / 80.5, 125 | b: 0 / 4, 141 |
| Clock 2.4 s, middle squeeze and dizzy time | b: 17 / 77.5, 128 | b: 0 / 31, 140 |
| Clock 3.5 s, longest squeeze | a: 0 / 100, 74; b adds no press that changes a round | b: 0 / 1, 141 (2 rounds changed) |
| Clock 2.5 s, run of an aunt | b: 19 / 76, 128 | b: 0 / 1, 141 (2 rounds changed) |

Where plan b changes only a few rounds, plan a is the evidence on timing. Repaired, plan a loses at least 99.5% in every row; its best is 2.5 s with 111 boxes. The growth of the pile has no upper end, so a row for the whole growth does not apply.

| Condition | Limit | As written | Repaired |
|---|---|---|---|
| N1 and 1: Act ahead of Wait | 15 points | 100, kept | 100, kept |
| 2: good round, Act and Wait | 10 points apart | 60 and 0, kept | 52 and 0, kept |
| 3: Late | under 15 ahead | 100 behind, kept | 100 behind, kept |
| 4: every clock row | under 15 ahead | 50 behind or worse, kept | highest row 1 behind, kept |

In the row "Clock" of the written rule the nearest one is 1.5 s, 21 against 71.

**Odd plans of G-36.** Repaired, won / lost against "Act": accepts every squeeze 0 / 100 (72 boxes); one trip for the whole round 0 / 99 (80 boxes); presses all the time and walks to the nearest aunt 0 / 100; "Act" without errors of the hand 40.5 / 45. A smaller load changes nothing, because the player carries each pile at once. As written: accepts every squeeze 0 / 100 (108), one trip 14 / 79.5 (116), presses all the time 0 / 100 (108). No plan beats "Act" in either rule.

## Limits, numbers, checks

- **Limits.** 3: every plan ends at 75.0 s, kept. 5: "One More Box" and "Boxes" name no theme, kept. Two doubts for the writer: "aunts" says family, so first names alone stand on the screen as the pitch promises, and the lesson texts avoid family words. The lit doorway carries no word. 1, 2 and 4 do not apply to one person; one key is used.
- **N2.** Two aunts or more and three boxes or more within 15 s: 100% in both rules. First at 1.7 s as written, 1.3 s repaired; 18.9 and 21.9 times a round. Kept.
- **N3.** Theme 2, act 3 by the text. With the gate, the theme also has a place. Kept.
- **E1.** 200 rounds for each plan and for a person who presses nothing: longest round 75.000 s, a result in every round. Passed in both rules. A person who neither steers nor presses first loses boxes at 5.5 s in the middle round as written (earliest 4.4 s, slightly under the five seconds of the sheet). Repaired, nobody comes and nothing is lost.
- **E2.** Does not apply: no rival and no best earlier round on the screen. Showing "best today" would give the room something to compare and makes E2 apply.
- **Q1.** Holds. Repaired, the aunts run at the first call at second 2 to 3. If the player does nothing, the screen stands still, so one aunt should wave from the start.
- **Q2.** Holds; the danger takes the place of the rival.
- **Q3.** Holds in the repaired rule. As written, the best player never goes far from the car, so the rule says "unload" and the theme is lost.
- **Q4.** Two for steering, one short press. Holds.
- **Q5.** The call of all four aunts, from the first seconds until about second 70. In the repaired rule the best plan without a call gets 70 boxes against 139.
- **Q6.** Presses of "Act": 23.9 as written, 12.0 s or 16%; repaired 22.2, 11.1 s or 15%. At 7.5 presses a second 146 presses count, and the pauses fill 73 s, 97%. The key works again after 0.5 s each time. For somebody who hammers the key in the repaired rule, 85 of 88 calls also reach nobody, because the aunts are dizzy for 2.4 s. A call that reaches nobody needs a visible sign, such as an aunt who waves weakly.
- **Q7.** Stays in doubt. The arms go up at the figure itself, 0.45 s ahead. With the change a fourth aunt who joins is a danger with a place of her own: from 380 px she needs about 1.5 s, and her arrival brings the squeeze nearer. "Suitcase, Rosa behind you!" is then a fact, and slipping out or staying depends on the pile. The share of rounds in which such a call helps is not measured. "Act" calls all four at once, so they arrive nearly together.
- **Q8.** Holds. The tower is about 7 boxes in the best plan, so the drawing must make 8 boxes look tall.
- **G-6, by hand, repaired.** A hug of four gives 4 boxes at once and 4 more after 1.0 s. A squeeze takes 4 of 8. A walk from the gate to the car and back takes about 2.5 s, so slipping out at once wastes the walk: 116 boxes at best, against 139 for 1.1 s and 133 for waiting until the arms go up.
- **G-35.** The figure can walk at once after a squeeze. Holds.
- **Owner's rule tricks (T3).** The pitch builds on none of the three, as its table says.

## The press of a newcomer

200 rounds, standing at (330, 378), pressing whenever the key is free. "Act" is better in 100% of them.

| | As written | Repaired |
|---|---|---|
| Presses a round | 146 | 146 |
| Slips out after at least one box | 72 | 58 |
| Calls that reach somebody | 74 of 74 | 3 of 88 |
| Boxes on the pile at the end | 96 | 87 |
| Boxes in the car | 0 | 0 |
| Result of "Act" | 130 | 141 |

No press adds to the result. The presses do show something: the pile grows with every hug. The rule therefore needs the lesson of the pitch, "Take them to the car!" at five boxes, with an arrow at the car. A person who follows it at any later moment brings the pile in. The pile of a person who stands may grow to 87, so the drawing needs an upper picture, for example "12 and more".

## What the text leaves open, with the value in my model

1. The pile goes into the car during a hug too, as soon as the player is within 80 px. As written this makes a hug at the car free of the squeeze. The gate closes this case.
2. The key works during the 0.5 s of protection, and it then calls.
3. A call reaches only aunts within 380 px who are awake; a dizzy aunt does not come later.
4. An aunt who runs keeps running 2.5 s even when the player walks away, and a new call restarts the time.
5. Protection keeps an aunt who is close from starting a hug; she takes hold when it ends.
6. An aunt has no body: aunts and player pass through each other.
7. Each aunt counts her own time to the next box from her own arrival.
8. The arms go up once for the whole hug. An aunt who joins after that does not move the squeeze.
9. The slip and the squeeze in the same step: the slip counts.
10. The player slows by the pile at once, with no upper limit for the pile.
11. The hug and the slip leave everybody where they stand; nobody is pushed.
12. At second 75 a pile on the arms is lost, also one step before the car.
13. Repaired: the player crosses the gate freely. A hug that has begun stays, and an aunt who runs stops at the line.
14. The edge: centres stay in x 50 to 1230 and y 186 to 570.

## Points that stay in doubt

- The best plan is a rhythm of about 3.4 seconds, 21.5 trips in 75 seconds, with 1.8 squeezes. Whether this stays funny is open until a person plays. A change that nobody has measured: from second 40 a fifth aunt.
- Waiting for the raised arms costs only 6 boxes against counting to one, so both styles work.
- Q7, as above.

## Proposed cards (this file only)

- **Where the store is, the player camps.** When the place that banks a gain lies within reach of the source of the gain, the best plan stands at the store and the risk of carrying is gone. Evidence: agent model of this pitch, 35.6 unloadings and 0.7 squeezes a round. Use: for each rule that carries something home, measure the mean place of "Act" and the times that the danger strikes. Hypothesis.
- **A line that the danger does not cross needs a danger with a home.** With the gate alone, all aunts gathered at the line and a call by the clock won 99% of rounds against the best plan of the search; with aunts who walk back, the call was worth twice the boxes. Evidence: agent model, `gate.txt` and `repaired.txt`. Hypothesis.

**A find that nobody asked for.** The gate is the threshold from children's games of tag with a safe base: tag needs a rule against staying at the base, such as "no guarding". The team could keep the question "who guards the base?" for every pitch that has one. It comes from general knowledge; no source was read for it.

**The question for the owner's play.** Does the person call the aunts back on purpose after the first squeeze, and do they laugh when the arms go up?

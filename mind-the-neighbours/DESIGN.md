# Mind the Neighbours

**The feeling: daring.** It comes at about second 10 of the first day, when five bricks are loose, the wall speeds up and the player takes one more brick. The sign that a watcher sees: the player leans to the side to which the wall should go, or says "one more". (A hypothesis until people play.)

**The best plan is** to read the news of each morning and to swing at three bricks on the days that pay for every wall, and at all eight on the days that pay for a full wall: the new house has 537 bricks at the end of the week with a practised hand and 267 with a newcomer's. **It is beaten by** nothing that the model tried: always all eight brings 489 and 130, always three 351 and 241, the wrong way every day 318 and 119, and no beat with closed eyes brings more than 15 bricks on any day. The plan pays only while the player looks at the wall, and it turns with each morning's news. (Agent model, 150 days and 60 weeks a cell, `MODEL.md`.)

**Three numbers of a second version**, to change while guests are there. They stand in `SECOND_VERSION` at the end of `src/tuning.js`, and `node tests/measure-week.mjs 150 60 <name>` measures each one alone. The cells hold the bricks of the house after the week, practised / newcomer.

| Name | Number | From → to | Change it when | Reads the news | Always three | What it costs |
|---|---|---|---|---|---|---|
| `build` | none | | | 537 / 267 | 351 / 241 | |
| `faster-walls` | `wall.tiltGain`, low and high | 0.15 and 0.3 → 0.25 and 0.45 | nobody loses a wall | 443 / 170 | 349 / 215 | for a newcomer three bricks every day is then the better plan |
| `heavier-chisel` | `chip.push` | 8 → 11 | the hand waits for the wall | 451 / 155 | 295 / 157 | a newcomer gains nothing from the news |
| `shorter-day` | `roundSeconds` | 60 → 45 | somebody looks away before a day ends | 390 / 210 | 257 / 170 | |

The question for people: **"Is it a pleasure to hold the wall up while you chip?"**

## Brief

- Theme or brief: a game of balance and demolition for one person, the second of the solo demos for friends of the owner.
- Who plays: one person, with a keyboard, a mouse, a finger or a gamepad. A week takes about eight minutes, and a day one minute.
- What the player does: chip at the foot of a crooked wall, left and right, to loosen its bricks while it sways worse and worse, and bring it down with one blow of the hammer before it comes down by itself on the house next door.
- The verb: chip on one side, and the wall goes that way.
- Why they would play it: the player causes the danger, watches it grow and takes one more brick. (Hypothesis.)
- Why this over the alternatives: one look at the wall says what to do, one minute is a whole day, and each morning asks for another plan. (Hypothesis.)
- The distinctive experience: the wall is the clock, the danger and the reward at once. (Hypothesis.)
- The one strength visitors should remember: open, the owner names it.

## The world

A row of old houses has to make room for one new house. The crew of one takes the walls down, and every brick goes into the new house. **Tobit Larch** lives in the last house of the row. He watches every wall from his window with a cup of tea, and the cup slides when the wall leans his way. On the other side lives a cat. The last wall of the seventh day is Tobit's own, and after a paid week he moves into the new house. Behind the eighth brick of a wall lies something that a neighbour lost: a spoon, a key, a medal, a boot, a tin bird, a kite, a cup.

Every person, line, drawing, sound and rule text is the team's own.

## The rules

1. A wall stands still and leans by 3.5 to 6.5 degrees until the first chip.
2. A chip on the left pushes it to the left, a chip on the right to the right, by 8 degrees a second, up to 70% more or less by chance. Two chips lie 0.5 seconds apart.
3. Each chip loosens one brick, up to eight, and each loose brick makes the wall tilt faster. A high wall gains twice as much as a low one.
4. The hammer needs three loose bricks and 0.4 seconds. It brings one brick for the wall and one for each loose brick, and what the day adds.
5. At 12 degrees the wall comes down alone on the house on that side, brings nothing, and the roof costs bricks.
6. A day has 60 seconds. They begin with the first chip, or after 5 seconds of news. In the evening the crew takes 7 bricks. When it cannot be paid, the week is over.
7. The first wall of a day with all eight loose shows what lay behind it. The finds stay in the ledger through later weeks.

| Day | Wall | What it pays | What else changes | Seen on the screen as | Better for both hands |
|---|---|---|---|---|---|
| 1 `plain` | low | | | the news names the wage of every evening | |
| 2 `long` | low | all eight: +8 | 4 seconds of walking | lamps that pass by, +8 beside the eighth slot | all eight |
| 3 `town` | high | every wall: +3 | | +3 on the wall | three |
| 4 `builder` | low | all eight: +12 | | +12 beside the eighth slot | all eight |
| 5 `roofs` | high | every wall: +3 | a roof costs 16 | taller roofs with −16 | three |
| 6 `wind` | high | every wall: +2 | gusts of up to 6 degrees/s² | the wind drawn in the sky | three |
| 7 `tobit` | high | all eight: +20 | Tobit's house is the last wall | +20 beside the eighth slot, his door and his words | all eight |

## What the three lessons of the last demos ask, and where the game answers

| Lesson | In the game |
|---|---|
| A rule is read from the picture | The side to chip has the larger arrow on the first wall. The wall, the two limits and the cup show the danger. Eight bricks turn white one after the other. The hammer counts "1/3" and "2/3", then it is cocked, turns black and shows what the wall pays now. |
| A change has to be seen | Every morning names the day and its change, and the change stands on the wall, on the eighth slot or on the roof all day. |
| Friends looked for a collection | The ledger of the evening shows seven days with walls, roofs, bricks and the find of each day, outlines for what is still hidden, and the new house one layer higher. |

## Cut from the brief

- The house and the ledger on the title screen, and the line under the title.
- Walls that differ by more than their height: the model needs two heights.

## Evidence

- Agent model: `MODEL.md`.
- Automated demo QA: the suites of `tests/`, and the cold play in `REPORT-COLD-PLAY.md`.
- An agent's look at frames: `LOOK-PASS.md`.
- Human evidence: none so far.

## Credits and tools

Phaser, Tone.js, i18next and Vite, with their licences beside each build. Drawings and sounds are code, written by agents. No image or sound file and no picture from a generator is part of the game. The Japanese and Chinese texts are agents' drafts until a fluent person has read them.

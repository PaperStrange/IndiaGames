Automated demo QA by an agent. No person played.

Build: `.scratch/cold-3/index.html` from its file address, English, 1280 x 720, Chromium through Playwright, real key events.
SHA-256: 2a30549472c32a05db8813ce1d92a36897585b446c577aceda302fe6a8d4e579
Run start: 08:51:57 UTC (hour 8:52 of the run), 29 December 2026. No help or prior knowledge. No picture was opened.

## Before the first round (written at 08:52:30 UTC, hour 8:52)

- What wins: "Throw the other one out of the house. Whoever is alone inside collects warmth; the most warmth wins."
- Keys: "Green moves with W A S D, holds Space and lets go to throw. Blue moves with the arrows, holds Enter and lets go to throw. P pauses, M mutes, L changes the language."
- What I would try first: "Both press their key to start, walk at the other figure, face it, hold the key, let go and see what flies where."

## After the first round (written at 08:53:50 UTC, hour 8:53)

- What wins: "Warmth. A player collects it while inside the house alone, the last 10 seconds count double, and the higher warmth wins unless the lead is under 1.0."
- Why a throw works or fails: "Hold the key until my face is red, let go towards the other. It fails when the dash does not reach them ('Missed!', 'Use a gap!'). When both faces are red the longer hold throws the other ('0.87 beats 0.77'). Just after a throw the other cannot be thrown ('Rival is safe!')."

## Rounds

Times are UTC; "t" is seconds after the round began. "×N" is the result screen's "Threw out ×N".

| Round | Start (about) | End | How the seats played | Result screen |
|---|---|---|---|---|
| 1 | 08:52:27 | 08:53:28 | Green walks at Blue and throws on red; Blue waits by the fire | Green 5.7 ×3, Blue 13.1 ×1, "New holes 2", Blue wins |
| 2 | 08:53:57 | 08:54:59 | Green attacks as before; Blue follows the advice (script stood stuck at the top wall from t=22) | Green 9.1 ×1, Blue 50.0 ×0, holes 1, Blue wins |
| 3 | 08:55:35 | 08:56:36 | Wall probes, no throws | Green 0.0 ×0, Blue 6.5 ×0, holes 0, Blue wins |
| 4 | 08:56:57 | 08:58:00 | Arranged face-offs: same release, longer hold | at t=60: Green 17.1 ×3, Blue 4.6 ×0 (result screen not read) |
| 5 | 08:58:18 | 08:59:18 | Blue throws; Green stands or steps aside | Green 1.1 ×0, Blue 13.2 ×4, holes 2, Blue wins |
| 6 to 9 | 08:59:36 | 09:04:40 | Short tests: pause, standing still, throws at a buried rival, holding too long | draws with Warmth 0.0 to 0.0, "×2" and "×3", "A draw: less than 1.0 apart" |
| 10 | 09:04:46 | 09:05:49 | Green starts naive and takes up each piece of advice after a loss; Blue holds 0.25 s past red every time | Green 19.4 ×8, Blue 5.4 ×4, Green wins |
| 11 on | 09:06:12 | 09:11:30 | Holding too long, wall overlap, pressing keys across the round end, throws made outside the house | last one: Green 0.0 ×0, Blue 0.0 ×3, "New holes 0", "A draw: less than 1.0 apart" |

In rounds 1 and 10 the result counts matched the hits the script saw, and warmth matched the state (cut to one decimal). Many throws hit; by the result screens alone rounds 1, 5 and 10 hold 4, 4 and 12.

## Advice, with numbers

- "Both red? The longer hold throws!": 3 of 3 arranged face-offs went to the longer hold ("1.30 beats 0.93", "1.32 beats 0.92", "1.32 beats 0.93"). Same release, 3 of 3: "Same!", both thrown.
- Round 10: Green took up "longer hold" at t=13.4, "dig" at t=19.6, "step aside" at t=43.8. Blue hit at t=18.9, 28.7, 30.6, 36.1; Green hit at t=33.5, 39.5, 43.8, 50.2, 53.2, 55.5, 57.4, 59.5. The advice helped against this opponent, whose hold never changed.
- "Step ASIDE": standing still, Green was thrown 2 of 2; stepping away 0.15 s before Blue let go, Blue missed 3 of 3. A dash from 200 px reached the target about 0.15 s after it began (by the state), so the step has to start while the red face shows. The line says "from the dash".
- "Press fast: dig yourself out!": buried time 1.18 to 1.2 s without presses (4 cases), 0.83 to 0.86 s with presses (2 cases).

## Texts that taught something

| Text | First seen | Before or after it was needed |
|---|---|---|
| "Throw the other one out!", "Be alone inside. Most warmth wins!", keys | opening screen | before |
| "Be ALONE INSIDE to get warm! Most warmth wins. Last 10 seconds count double. A lead under 1.0 is a draw." | t=0 of every round | before |
| "Hold Space until your face is RED. Let go TOWARDS the other!" | t=0 | before |
| "RED!", "LET GO!" | while holding (about 0.8 s, 1.5 s) | in time |
| "Out of breath!" | about 1.8 s of holding, 3 of 3 | after; "LET GO!" warns first |
| "W A S D / Arrows: go inside. Your warmth grows while you are ALONE!" | first throw (t=41.8 round 1, t=6.4 round 2) | after the first throw; the goal line already said it |
| "Both red? The longer hold throws!" | first clash of faces (t=3.3 round 2) | after the first loss in round 1; before the release in the face-off test |
| "0.87 beats 0.77", "Longer hold!" | on a clash | after |
| "Enter fast / Space fast: dig yourself out!" | on being buried | in time |
| "Thrown again? Step ASIDE from the dash, then hit back!" | t=51.6 round 1 | after two losses, before the next need |
| "Use a gap!" | on walking or dashing into a wall, 3 s walk tried on several walls | at the moment |
| "Missed!", "Hold longer!", "Same!", "Rival is safe!", "Still in the snow!" | on the event | after |

## Moments with no answer from the screen

- Both stand still for 10 s (3 times, once 29 s): no new text, no movement. The two key hints stay on screen.
- The labels "II 0.0", "II 6.5" beside the figures: no text explains them. "II" is also the pause button's sign.

## The six checks on purpose

| Check | Tries | Seen |
|---|---|---|
| Same moment hold and release | 3 | "Same!", both thrown out, both buried |
| One holds longer | 3 | longer hold wins, both numbers shown |
| 3 s against a closed wall | left, right, top (outside), plus shorter presses inside | figure stops, "Use a gap!" |
| P while a key is held | 3 (one with the key let go while paused) | time stops; the charge is dropped; no throw on resume. Pause screen: "Paused", "Press P or tap to continue" |
| Throw when the other is in the snow | 3 with a full hold | no hit, "Still in the snow!" |
| Both stand still 10 s | 3 | nothing changes |

## Restart

Space or Enter starts a new round from the result screen. A release 0.6 s after the result appeared was ignored. With both keys pressed about every 0.12 s across the round end, the result stayed 2.1 s and then a new round began (1 try).
A single press of Space as soon as the result was seen did not restart (1 try).

## Start and goal (measured)

- The two start keys begin the round at once (the play scene was up at the next reading, within 0.7 s).
- The goal is on the opening screen before any key, and again at t=0 of the round.
- Smallest text seen at 1280 x 720: 28 px.

## Defects

| Defect | Steps | Expected | Happened | How often | Weight |
|---|---|---|---|---|---|
| D1 "Threw out ×N" counts hits on a rival who was never in the house | Both walk below the house. Blue throws Green three times. Let the round end. | "Threw out ×0" | "Blue Warmth 0.0 Threw out ×3", "New holes 0"; "OUT!" also shows on each hit | 2 rounds of 3 throws, 6 of 6 throws counted | confuses |
| D2 A figure outside and a figure inside stand on the same spot of a wall | Green walks down onto the top wall from outside. Blue walks up against the same wall from inside, under Green. | The wall keeps the two bodies apart, or the screen shows who is inside | Centres at y=267.5 and y=270 (wall drawn 259 to 276), image boxes 100 x 100. Blue collects warmth, Green does not. Bottom wall: 489.8 and 484.7, same result | 3 of 3 arranged tries (top twice, bottom once); also arose in round 2. Capture 17-overlap.png | confuses |
| D3 Following "Press fast: dig yourself out!" ends in short hops and "Hold longer!" | Get buried, press the action key about every 0.11 s for 1.4 s. | The presses end with the digging | Free after 0.75 s, then two short dashes (about 190 px together) and "Hold longer!" | 3 of 3 with 1.4 s of pressing; 2 of 2 earlier with presses stopping when the state left "snow" | small |

## Three weakest places for a newcomer (the playtester's reading)

1. At a wall, who is inside: the two figures can cover each other while only one clock runs (D2).
2. The "II 0.0" labels beside the figures have no explanation anywhere seen, and "II" is also the pause button's sign.
3. The counter-advice comes late and points at the dash: "Step ASIDE from the dash" first appeared after the second loss (t=51.6 of round 1), and the dash crosses 200 px in about 0.15 s, so the step has to start during the red face.

## Other measured facts

- A figure thrown towards the screen edge stops at the edge. In round 10 Green hit Blue 4 times in a row at the bottom edge (t=53.2 to 59.5) with neither moving far. Blue's script walked towards Green; walking away was not tried there.
- Round 2's long stall came from the player script (it stood against the top wall and kept throwing into it), so round 2's scores say little about the game.

## Console, errors, requests

- Page errors: 0. console.error: 0. Failed requests: 0.
- Requests: the HTML file and blob addresses only.
- Warnings: "The AudioContext was not allowed to start" twice at load, before any input. WebGL "GPU stall due to ReadPixels" and a Canvas2D readback notice, which fit the script's own captures and pixel readings.

## Not tried

Touch and tap, language switch (L) and ja / zh-Hans, mute (M) and volume keys, the "2 players" setting, one-player play, other window sizes and portrait, reload during a round, keyboard focus, reduced motion, 200% text, blocked storage. Sound was not heard.

## Files

All in `.scratch/cold-3-play/`: scripts `s*.js`, `pilot.js`, `duel.js`; logs `round1.log`, `round2.log`, `round-advice.log`, `walls.log`, `duels.log`, `aside.log`, `misc.log`, `more.log`, `pause.log`, `hop.log`, `skip.log`, `console.log`; captures `*.png` (not opened).

Whether the game is fun, how it looks, sounds and feels in the hand belongs to people.

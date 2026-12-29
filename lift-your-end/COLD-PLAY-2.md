# Cold play 2: Lift Your End!

**Evidence class: automated demo QA by an agent.** One agent played both seats. It gives no evidence of fun, comprehension or retention, and its results do not measure difficulty.

- Build: session build of f8d7432d (the screen shows v0.1.0), `.scratch/cold-play-2/game.html` over `file://`
- 29 December 2026, 23:27 to 23:38 UTC, English, headless Chromium, 1280 x 720, real key events through Playwright
- Read: text objects of the running game (`window.game`, read only), page text, status text, and positions of people and vehicles. No picture was opened, so drawn arrows, signs and poses are known by name and place only. The page description was read with the title, before the first key.
- Key presses came from scripts that read positions about every 20 ms and were rewritten between rounds. Logs: `r1.txt` to `r7.txt`, `tired.txt`, `hold.txt`, `solo.txt`.

## Rounds

| Round | Street | Goal shown | Result | How it was played |
|---|---|---|---|---|
| 1 | Plain Street | 3 panes | Lost, 0 of 3 | walked without lifting, then stood still |
| 2 | Rush Hour | 3 | Lost, 0 of 3 | walked on, both lifted when a car came |
| 3 | Trucks: too tall! | 1 (after two losses) | Lost, 0 of 1 | stopped between lanes, glass kept level |
| 4 | Rush Hour (after T and a new start) | 2 (after losses) | Lost, 1 of 2 | between lanes; the script missed the way back |
| 5 | Plain Street (after N) | 3 | Won, 3 of 3, 36 s left | between lanes, lifted together |
| 6 | Rush Hour | 3 | Won, 3 of 3, 37 s left | same |
| 7 | Trucks: too tall! | 2 | Lost, 1 of 2 | glass turned when the panel said so |
| 8 | Rush Hour | 3 | Won, 3 of 3, 32 s left | same as 6 |
| 9 | Trucks: too tall! | 2 | Won, 2 of 2, 39 s left | glass level all round, through gaps |

Plain Street had two rounds: the game moves to the next street after a loss as well. Two extra starts tested long holds and the computer partner.

## What was believed, and when

- Title: two people carry something and lift it. "Lift: hold Space". The goal was unknown from the drawn title; only the page description says "Three whole panes in 60 seconds!".
- Round 1, second 0: carry three panes over before time ends. "Three whole panes in 60 seconds!", "Carry the glass across".
- Round 1, second 16 to 18: a hit costs the pane and starts the crossing again. "Hit by traffic!", then both people stood at the start.
- Round 1, second 18: lifting saves the glass. "Hold Space: lift TOGETHER when a car comes". It stayed 0.3 s, then "walk through a gap in the traffic" replaced it.
- Round 2: lifting while walking is enough. This was wrong: with both ends up, a car hit the person in the lane (seconds 1 and 7). From round 3: people wait between lanes, and cars pass under the glass.
- Round 3, second 5: lifting does not help with trucks. "Truck too tall!"
- Round 4, second 25: the next pane goes the other way. "Next pane: back the other way!"

## Answers

1. **Way to win.** Plain Street and Rush Hour: three whole panes in 60 seconds, people through gaps, glass lifted over cars. The goal was known at second 0; the method only in round 3, from hits. Trucks: two whole panes, "Trucks: turn the glass. Cars: lift it.", known at second 0. The result screen names the winner: "You two beat the street" or "The street wins". No text seen before the end said that running out of time gives the street a point.
2. **After a delivery.** Carry the next pane back from the far side. "1 of 3! Next pane: back the other way!" told it at once and stayed 2.7 s. Later deliveries say only "2 of 3!" or "1 of 3!".
3. **Long hold.** The arms give out after about 4 s and the glass comes down. "Arms tired!" appears at that moment; "Arms gave out!" follows when a car then hits it (0.6 s later in the test). The figures change to a tired picture about 1.5 s before the end, with no text. Nothing seen earlier states a limit.
4. **After two losses.** The goal is one pane lower: "The street gives you one: one pane" (Trucks, 2 to 1) and "The street gives you one: two panes" (Rush Hour, 3 to 2). After a win the full goal returns.
5. **One person.** Press C on the title: "C: play with the computer". Then "Player 1 presses to start", "Computer partner", and Space starts. The partner lifted 0.25 s after Player 1.
6. **Text that was wrong, late, too fast or in conflict.** See findings 1 to 7.
7. **Errors.** No console error, no page error, no freeze. Only the browser's warnings on audio before a key press and on WebGL speed.

## Findings by weight

1. **The lift advice leaves out the people.** "lift TOGETHER when a car comes" was followed in round 2 and "Hit by traffic!" came, because a person stood in the lane. The same words appear for a hit on the glass and a hit on a person. No text says to wait between lanes. Steps: Rush Hour, walk without stopping, both lift for each car. Role: `writer-localizer` with `gameplay-engineer`.
2. **The arm limit is told only when the glass drops.** Steps: Plain Street, walk 0.9 s, both hold. Tired picture at 2.5 s, "Arms tired!" at 4 s, "Arms gave out!" at 4.6 s. Role: `writer-localizer`, `gameplay-engineer`.
3. **"Trucks: turn the glass" is not needed to win.** Round 9 was won 2 of 2 with the glass level from start to end; the first pane was over 5 s into the count. In round 3 the level glass met "Truck too tall!" 15 times, with less careful timing. Whether people find this is a question for a human session. Role: `game-designer`.
4. **Truck advice changes in the middle of a crossing.** In round 7 the panel went from "turn the glass along the truck lane" to "turn it back, then lift for the cars" once the first truck lane was passed. Obeying meant turning between lanes; three hits came within 1 s of that change. It is long to read while walking.
5. **Advice is replaced fast.** In round 1 "lift TOGETHER" stood 0.3 s before the next hit replaced it.
6. **"N: count from zero" also returns to Plain Street**, and its text speaks of the score only. T keeps the score and goes on with the next street. After Trucks the game returns to Rush Hour, so N was the only way back to Plain Street that was found.
7. **The street's title and advice leave after about 2 s.** "The street gives you one" goes with them. The goal line at the top stays and shows the lower number.

## What worked

- First response to a key: "Ready!" within 0.1 s. The goal is on screen from the first moment of the round.
- "Lift at the same time!" appeared 0.6 to 0.8 s after one person lifted alone.
- Result numbers matched the deliveries seen in all nine rounds. "Press Space or Enter for the next round" appears 2 s after the result.

## Open for people

Whether the drawn arrows, signs and tired pose tell what the text leaves out; whether two people time a lift by voice; look, sound and fun.

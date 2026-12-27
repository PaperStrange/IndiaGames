# The round on the new file 1, played by a program, 27 December 2026

**File 1 can go to the pair.** Nothing blocked or broke in one full round and a restart.

Evidence class: automated demo QA by an agent. A program pressed real keys for both seats with knowledge of the rules and of the scene state, so this is an informed route. No person played, and nothing here is a word of the owner. No picture was opened. Fun, look and sound stay open.

| | |
|---|---|
| File | `.scratch/table/files/1-game-a7b513f.html`, version 0.1.0, opened from its file address |
| Commit in the log | a7b513f17c4f04369046be5cf5fb783178faaa91 |
| Language and window | English, 1280 × 720, headless Chromium 159, keyboard only |
| Time | 17:34 to 17:36 UTC |
| Route | player 1 stands still and keeps pressing twice, and plays for lawn in between; player 2 makes two useless holes first, then plays for lawn |
| Stopping point | second 3 of the second round |

## The round

- Full round: yes, 77.2 s by the clock of the log. The clock of the game starts at 75.
- Result: player 2 wins with 52% of the lawn against 48%.
- Player 1's share: 56% at second 5, 41% at second 40, 59% at second 65, 57% at second 70, 48% at the end.
- Holes: 38 and 23 on the result screen, the same as the holes that opened. "Threw the other one out" reads 13x and 8x, the same as the last scene state.
- Every hole that closed did so 1.8 s after it opened (59 of 61; the round ended before the last two).
- No page error, no request to a server. The browser warned that sound waits for a first key, before any key was pressed.

## Player 1 stands still and keeps pressing

| Stand | Place | Presses | Holes opened | What they won |
|---|---|---|---|---|
| second 2.4 to 13.9 (11.5 s) | one place, untouched | 35 | 9, one about every 1.4 s | the first closed at second 4.4 and won 6 squares; the other eight closed on time and won 0 |
| second 42.5 to 52.8 (10.3 s) | thrown once to a new place | 30 | 8 | the first closed at second 44.4 and won 2 squares; the other seven won 0 |

Holes close while the player keeps pressing, and the first one wins squares. Every later hole at the same place wins nothing, because the lawn there is already the player's. No line says so at that moment: player 1 had won a hole at second 2.3, and from then on that seat gets no more help lines for the round. A person who stands and presses sees holes open and close and the share stand still. Whether a person moves on by themselves is a question for the pair.

## Every line during play

Seconds are the clock of the game, counted from the start of the round. Always on screen: "Most lawn wins!", "Time 75" counting down, "P1  50%" and "P2  50%" (a star at the leader), "II".

**Player 1, lower left**

| Line | Shows at second | For |
|---|---|---|
| W A S D: stop near their lawn | 0.0, 0.1, 0.3, 0.5, 1.8, 2.1 | 0.1 s to 1.2 s |
| Space: RIP a hole now! | 0.1, 0.2, 0.4, 1.7, 2.1 | 0.02 s to 0.07 s |
| no line | from 2.3 to the end | the first winning hole has closed |

**Player 2, lower right**

| Line | Shows at second | For |
|---|---|---|
| Arrows: stop near their lawn | 0.0 | 2.8 s |
| Enter: RIP a hole now! | 2.8 | 0.1 s |
| That lawn was yours already! | 2.9 | 3.0 s |
| Arrows: stop near their lawn | 6.0 | 0.5 s |
| More of YOUR colour around the hole! | 6.4 | 3.0 s |
| Arrows: stop near their lawn | 9.4 | 4.8 s |
| Enter: RIP a hole now! | 14.2, 14.4, 15.3 | 0.07 s, 0.3 s, 0.1 s |
| Arrows: stop near their lawn | 14.3, 14.8, 15.4 | 0.2 s, 0.5 s, 1.8 s |
| More of YOUR colour around the hole! | 17.1 | 2.5 s, until the first winning hole closed |
| no line | from 19.7 to the end | |

**On the lawn**

| Text | How often | First at second | For |
|---|---|---|---|
| + and the number of squares won | 30 | 2.3 | 0.6 s to 0.7 s |
| OFF! | 21 | 13.3 | 0.6 s to 0.7 s |

## What can mislead

1. "RIP a hole now!" stood for at most 0.3 s each time while the program walked past the border. The two lines replace each other too fast to read during a walk. A player who stops at a good place keeps the line for longer.
2. At second 15.3 player 2 pressed while "Enter: RIP a hole now!" stood there. The hole won nothing, and the next line was "More of YOUR colour around the hole!". The line looks at the edge at the moment of the press, and the edge can change in the 1.8 s until the hole closes.
3. After the first winning hole, further presses at the same place win nothing and no line says why (section above).

None of the three stops a round, so none is a reason for the standby file. The standby file was not played in this round.

The two new lines were right in the two tests made for them: a hole deep in the own lawn gave "That lawn was yours already!", a hole deep in the other lawn gave "More of YOUR colour around the hole!".

## Result screen and restart

- Key 0 was the first key. The log was saved, and its file name showed on the page.
- "Press Space or tap to play again" was there when the screen was read again after 2.5 s.
- Space started a clean second round: clock at 75, 140 squares each, both at 50%, no hole, no count carried over, both players at their first places, both help lines back.
- The first hole of the second round opened at second 0.7, closed 1.8 s later and won 2 squares.

## The log

`.scratch/table/log-owner-2/session-2026-12-27T17-36-03-909Z.json`, with the output of `npm run read:session` in `read-session.txt` beside it.

| Measure | Reading |
|---|---|
| M1 | the first round started 1.3 s after the title showed |
| M2 | player 1 steers at 0.2 s and acts at 0.8 s; player 2 steers at 0.2 s and acts at 2.0 s |
| M3 | presses of the action key: 86 and 23. 48 presses of player 1 came while the key was resting and opened no hole |
| M4 | round 1 is full: 77.2 s, ended by "timeUp" |
| M5, M6 | result screen still open, no restart: the log was saved before the restart |
| M11 | longest gap between two frames 65 ms; 5 gaps above 50 ms |
| M12 | 5 keys at once (KeyD, ArrowRight, ArrowUp, KeyW, Space) at 2.9 s |

M1 and M2 are the speed of a program, M11 comes from a machine without a physical GPU, and M12 comes from key events of a program.

## For the owner to try by hand

- Stand at the border and keep pressing: is it clear after the first hole that it is time to move?
- Five keys at once on the laptop's own keyboard.
- Whether the sound of a hole that wins differs from the sound of a hole that wins nothing.

Captures for the owner, unopened: `title.png`, `result.png` and `restart.png` in `.scratch/table/log-owner-2/`.

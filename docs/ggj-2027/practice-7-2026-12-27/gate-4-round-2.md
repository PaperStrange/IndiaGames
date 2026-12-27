# Gate 4: the second game, the round in the owner's place

**Automated demo QA by an agent, 27 December 2026.** A script pressed both players' keys. No person played, and the owner's answer at gate 4 stays open.

| | |
|---|---|
| Build | `.scratch/gate4-2/gate4-game-acd25c0.html`, version 0.1.0 on the title, commit `acd25c0` by the file name, opened from its file address |
| SHA-256 | `48e030b4b047828635d8dc16e36c61c3a595e4a5ae8bb36a930599c9ad2773ba` |
| Setting | English, headless Chromium, emulated window of 1280 × 720, real key events, real time |
| Known before | The owner's text about the game and part 1 of the session sheet |
| How it was observed | Text on the screen and the state of the running game. No picture was opened. |
| How the script plays | It reacts after 0.22 seconds, walks to a place where its own colour has most of the edge, and rips when the ground at its mark looked so 0.22 seconds earlier. It does not step out of the way of holes and does not turn a hole on purpose. A person would choose places in another way, so the counts below describe this script. |

What wins, before the first round: unknown from the title, which says how a hole closes and names no goal. The owner's text gives "most lawn". "Most lawn wins!" stood on the first frame of play.

The numbers come from run 2. Run 1 played the same course with a wrong idea of the size of a hole; only its results and its checks of P and M are used here.

## Does it open, and does a full round play

- **The file opens: yes.** The title was there 0.6 seconds after the page was called. No page error and no request to a network.
- **A full round from start to restart: yes, 1 minute 19 seconds.** Play ran for 75 seconds, and one press of Space on the result began the second round. From opening the page to the second round it took 1 minute 22 seconds.
- Round 2 reached its result too, and Enter alone began a third round.

## What each key did

| Key | What came back |
|---|---|
| Space on the title | "Ready" for player 1; the game waited for player 2 |
| Enter on the title | The round started |
| W A S D, arrows | Each moved its own player, also with both holding keys |
| Space, Enter in play | A hole at the player's mark, 80 px ahead. It closed about 1.7 to 1.8 seconds later |
| Space, Enter too soon after a hole | No hole; a "refused" mark showed (48 times for player 2 in round 2) |
| Space in the first moment of the result | Ignored; "Press Space or tap to play again" came later |
| Space or Enter after that line | The next round, for both players |
| P (run 1) | "Paused", "Press P or tap to continue"; a second P went on |
| M (run 1) | The sound sign changed from on to off. The sound itself was not checked |

## What the holes did

| | Round 1, player 1 | Round 1, player 2 | Round 2, player 1 | Round 2, player 2 (runs into red) |
|---|---|---|---|---|
| Holes ripped | 42 | 44 | 38 | 49 |
| Closed in the own colour with a gain | 10 (40 cells) | 14 (47 cells) | 7 (35 cells) | **0** |
| Changed nothing | 23 | 28 | 27 | **47** |
| Gave ground away | 8 (36 cells) | 1 (4 cells) | 4 (16 cells) | 1 (1 cell) |
| Still open at the end of the time | 1 | 1 | 0 | 1 |
| Threw the other one out | 8 | 10 | 0 | 0 |

The lawn has 280 cells; a hole takes 16 to 21 of them.

**Between the press and the closing the edge can change.** In round 1 the ripper's colour led the edge at the press for 27 of player 1's holes and 31 of player 2's; 20 and 21 of those brought nothing or a loss. Most of these holes lay on ground that was already in the own colour. Others turned: player 1's hole at 9.6 seconds had an edge of 16 to 4 for red at the press and closed with a loss of 6 cells. The rim changed its colour while open on 22 of 84 closed holes in round 1 and on 4 of 86 in round 2. Two of those changes came less than 0.2 seconds before the closing (player 1, round 1, at 6.6 and 9.6 seconds).

## Did the screen tell the coming colour before each press

- **By its own marks: no, on any of the 222 presses** (87 in round 1, 135 in round 2). The mark ahead of the player has one look everywhere, over a good place and a bad one. No rim is drawn until the hole is open. Only the colours of the lawn around the mark tell it, and the player has to weigh the edge by eye.
- **By a line of text: at most three times.** The lesson "RIP a hole now!" stood for player 1 at 2.2 seconds and player 2 at 7.3 seconds of round 1, and for player 1 at 9.7 seconds of round 2. What followed: 6 cells gained, nothing, 3 cells lost.
- **While the hole is open: yes, by the rim.** It is drawn red, blue or a pale third colour for an even edge. In 5 of 170 closed holes the script's reading of the rim did not match the result. With several holes open it may have read a neighbour's rim, so this is a question for the engineer and no proven defect.

## The results

| | Player 1 | Player 2 | The screen said |
|---|---|---|---|
| Round 1 | 36%, 42 holes, 8 throws | 64%, 44 holes, 10 throws | Player 2 wins |
| Round 2 | 58%, 38 holes, 0 throws | 42%, 49 holes, 0 throws | Player 1 wins |
| Run 1, round 1 | 71%, 46 holes, 7 throws | 29%, 47 holes, 9 throws | Player 1 wins |
| Run 1, round 2 (player 2 runs into red) | 54%, 41 holes, 0 throws | 46%, 48 holes, 0 throws | Player 1 wins |

Holes and throws on the result agree with the state of the game. The result does not say how many holes brought ground.

## How the share of player 1 ran, in percent

| Second | 0 | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 | 50 | 55 | 60 | 65 | 70 | 75 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Round 1 | 50 | 54 | 52 | 47 | 46 | 45 | 33 | 31 | 31 | 31 | 31 | 35 | 34 | 37 | 36 | 36 |
| Round 2 | 50 | 47 | 47 | 46 | 49 | 55 | 56 | 57 | 57 | 57 | 57 | 57 | 57 | 57 | 57 | 57 |

The lead changed hands once in each round. Round 1 stood at 31 for about 20 seconds. Round 2 hardly moved after second 35: one player ripped in red, the other mostly in its own ground.

## The lessons

- Both players begin with "walk to where the colours meet". It changes to "RIP a hole now!" at a place where a rip is thought good, and changes back when the player leaves it.
- **It changes too fast to read.** Walking past good places, "RIP a hole now!" stood for 0.05 to 0.45 seconds each time, and the two lines swapped up to ten times in the first three seconds. The script never stops at a place, so a person who stops would see it for longer.
- **It goes at the press, before the player has seen a hole close.** It went for player 2 in round 1 on a hole that changed nothing, and for player 1 in round 2 on a hole that gave 3 cells away. In both cases it did not come back.
- In round 2 player 2 kept "walk to where the colours meet" for the whole 75 seconds, which fits what it did wrong.

## What blocked, confused or broke

1. **The impatient player gets nothing and is not told why.** 49 holes in round 2, no gain. No line of text appeared after a hole that changed nothing or gave ground away; a gain shows "+N". A mark named `calm` exists in the scene; what it shows and whether a person understands it is open. To repeat: player 2 walks to the middle of red and presses Enter again and again. For the engineer and the writer.
2. **Nothing at the mark shows the coming colour before the press.** This is the choice the game is about. For the designer and the artist.
3. **The lesson leaves too early and changes too fast**, as described above. For the engineer.
4. **The title says less than the rule.** "It closes in the colour of its edge" leaves out "most of the edge", and "Rip a hole in the other one's lawn" sends a new player to the middle of the other colour, which is the course that brought nothing in round 2. For the writer.

Nothing stopped the game, and no error appeared.

## What a person has to judge

- Whether the edge can be weighed by eye, and whether the rim is seen and understood while running.
- Whether a turn just before the closing feels like the other player's work or like chance.
- Whether being thrown out is funny, and whether two people begin to do it on purpose.
- Look, sound, fun, and the owner's own answer: worth building on, yes or no.

Scripts, logs and pictures (unopened): `.scratch/gate4-play-2/`, with `play.mjs`, `digest.mjs`, `run-1/` and `run-2/`.

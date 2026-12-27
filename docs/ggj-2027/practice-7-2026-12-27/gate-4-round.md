# Gate 4: the round in the owner's place

**Automated demo QA by an agent, 27 December 2026.** A script pressed both players' keys. No person played, and the owner's answer at gate 4 stays open.

| | |
|---|---|
| Build | `.scratch/gate4/gate4-game-a3406c2.html`, version 0.1.0 on the title, commit `a3406c2` by the file name, opened from its file address |
| SHA-256 | `2b5095f0fc18d945d1e991f74eea8b9ecf8d474999bb233bc3a722047ad2aabc` |
| Setting | English, headless Chromium, emulated window of 1280 × 720, real key events, real time |
| Known before | The owner's text about the game and part 1 of the session sheet |
| How it was observed | Text on the screen and the state of the running game. No picture was opened. |
| How the script plays | It reacts after 0.2 seconds, walks to the nearest honey, chases with a glowing pot and steps away from a glowing pot. It knows the exact places of everything, so it finds and hits more surely than a new player. |

What wins, before the first round: unknown from the title alone, which says "bump into the other one and wear what comes off". The owner's text gives "most pieces". The line "Most pieces wins!" stood on the first frame of play.

## Does it open, and does a full round play

- **The file opens: yes.** The title was there 0.6 seconds after the page was called. No page error and no request to a network. The console holds only warnings about sound before the first key and about the graphics driver.
- **A full round from start to restart: yes, 1 minute 20 seconds.** Play ran for 75 seconds, the result came at once, and the second round began after one press of Space. From opening the page to the second round it took 1 minute 23 seconds.
- A second full round, its result and the start of a third round followed in the same page.

## What each key did

| Key | What came back |
|---|---|
| Space on the title | Player 1 showed "Ready"; the game waited for player 2 |
| Enter on the title | The round started |
| W A S D, arrows | Each moved its own pot; both players could hold keys together |
| Space, Enter with one or two drops | A bump. With a hit it took one piece for each drop |
| Space, Enter with the glow | A bump. With a hit it took up to eight pieces; the miss at 5.6 seconds of round 1 ended the glow and cost one drop |
| Enter while the lid rattled | The bump went off, the rattle ended and one drop was lost, with no piece gained |
| Space, Enter too soon after a bump | No bump; a mark showed for about a quarter of a second |
| Space in the first moment of the result | Ignored. "Press Space or tap to play again" appeared after 2 seconds |
| Space, Enter on the result after that | Each alone started the next round, for both players |
| P | "Paused" with "Press P or tap to continue"; a second P went on |
| M | Pressed once in round 3; the visible text stayed the same. Whether the sound stopped was not checked |

## How often each kind of bump hit

| | Round 1, both wait for the glow | Round 2, player 2 never waits |
|---|---|---|
| Player 1, bumps with the glow | 7 pressed, 6 hit, 48 pieces | 12 pressed, 8 hit, 33 pieces |
| Player 1, bumps without the glow | 1 pressed far away, to try the key | none |
| Player 2, bumps with the glow | 8 pressed, 7 hit, 44 pieces | none |
| Player 2, bumps without the glow | 1 pressed far away, to try the key | 53 pressed, 39 went off, 16 hit, 21 pieces |

In round 1, one of player 2's seven hits moved no piece, because player 1 had none left. Once both pressed with the glow, 0.1 seconds apart: the first press took eight pieces, and the second player's three drops were gone with nothing gained.

## The results

| | Player 1 | Player 2 | The screen said |
|---|---|---|---|
| Round 1 | 16 pieces, 12 from the other pot, 6 big bumps | 8 pieces, 8 from the other pot, 7 big bumps | Player 1 wins |
| Round 2 | 24 pieces, 12 from the other pot, 8 big bumps | 0 pieces, 0 from the other pot, 0 big bumps | Player 1 wins |
| Both stand still (a separate run) | 12 | 12 | A draw |

Pieces and "From the other pot" agree with the pieces on the pots at the end. "Big bumps" also counts the hit that moved no piece.

## How the pieces ran

Player 1 to player 2, at each change:

- **Round 1:** 12-12, at 7 s 4-20, at 10 s 0-24, at 21 s 8-16, at 28 s 16-8, at 33 s 8-16, at 39 s 0-24, at 45 s 8-16, at 51 s 16-8, at 55 s 24-0, at 59 s 16-8, at 64 s 24-0, at 72 s 16-8. Player 1 led for 30 seconds, player 2 for 39 seconds, and the lead changed hands three times. Four times a pot had nothing left, and each time it came back to 8 pieces.
- **Round 2:** at 3 s 11-13, at 3.5 s 19-5, at 9 s 24-0. From there player 2 stood between 0 and 6 pieces until the end. Player 1 led for 72 of 75 seconds.

## The lessons at the bottom

- "Fill up with 3 honey drops" stood on the first frame for each player and changed to "Wait for the glow, then Space: BUMP!" (Enter for player 2) with that player's third drop. The glow followed the third drop after 1.7 seconds.
- In round 1 each lesson went with that player's first big hit: at 6.7 seconds for player 2, at 20.9 seconds for player 1.
- In round 2 both lessons came again from the start. Player 1's went at 3.5 seconds. Player 2 never filled up, so "fill up with 3 honey drops" stayed for the whole round.
- "Most pieces wins!" stayed on the screen through every round and on the result.

## What blocked, confused or broke

Nothing blocked the round and nothing broke. By weight:

1. **The impatient player is out after nine seconds.** Round 2 ended 24-0. Sixteen small hits brought 21 pieces, and eight big ones took 33. A player who has 0 pieces can still move and bump. One scripted round shows that this can happen; whether people feel shut out is a question for them. For the designer.
2. **The early press is punished without a word.** The lesson that names the key and "BUMP!" appears while the lid still rattles. A press in those 1.7 seconds costs a drop, and the visible text gives no reason. In this run player 2 did it at 2.5 seconds. For the designer and the writer.
3. **A big hit on a pot with nothing left moves nothing and still counts.** Steps: bring the other pot to 0 pieces, fill up, hit it with the glow. The drops are gone, no "+" and "-" number appears, and the result counts one more big bump. In round 1 this happened at 15.7 seconds, and the loser's line shows more big bumps than the winner's. For the gameplay engineer, once the designer says what the number should count.
4. **The title leaves out the honey, the glow and what wins.** All three come within the first seconds of play. For the writer.

## What a person has to judge

- Is it fun, and is it worth building on? This is the answer at gate 4.
- Can the eye tell the rattle from the glow, and one pot's pieces from the other's, while both move?
- Does the lead that jumps by eight pieces feel exciting or arbitrary?
- Does the player at 0 pieces still want to go on? To try by hand: let one of the two never wait, as in round 2.
- Is a new player able to fill up, wait and hit about seven times in 75 seconds, as the script did?
- The sound, and two people's hands on one keyboard. A script cannot show whether a given keyboard drops keys when four or more are held.

## The files

In `.scratch/gate4-play/`: the scripts `play.mjs`, `digest.mjs` and `result-screen.mjs`; in `run-1/` the log, its digest, the samples of both rounds and a capture every 15 seconds. The captures were not opened.

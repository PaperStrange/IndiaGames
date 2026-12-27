# The round of hour 7, played by a program, 27 December 2026

Evidence class: automated demo QA by an agent. A program pressed real keys for both seats, with knowledge of the rules and of the scene state, so this is an informed route. No person played, and nothing here is a word of the owner. No picture was opened. Whether the game is fun, and how it looks and sounds, stays open.

| | |
|---|---|
| File | `.scratch/table/files/1-game-31864f6.html`, version 0.1.0, opened from its file address |
| Commit in the log | 31864f6061f43bcfef3364ec87a7c68019ecd9d7 |
| Language and window | English, 1280 × 720, headless Chromium 159, keyboard only |
| Time | 16:58 to 17:00 UTC |
| Route | each player rips with the centre of the hole inside the own lawn near the border, then moves to the next place |
| Stopping point | the first half second of the second round |

## The round

- Full round: yes. 77.3 s by the clock of the log, 1.3 minutes. The clock of the game starts at 75.
- Result: player 1 wins with 66% of the lawn against 34%.
- Holes: 21 and 30. The program pressed the action key 21 and 30 times, so the result screen counts what happened. "Threw the other one out" reads 11x and 9x, the same numbers as the last scene state of the round.
- The lead changed during the round: player 1 had 60% at second 10, 49% at second 25 and 65% at second 75.
- Key 0 was the first key on the result screen. The log was saved, and its file name showed at the lower left.
- Restart: Space started a new round after the wait of 2 s, with the clock at 75, both at 50% and no holes.
- No page error, no request to a server.

## The log

`.scratch/table/log-owner/session-2026-12-27T17-00-18-717Z.json`, with the output of `npm run read:session` in `read-session.txt` beside it.

| Measure | Reading |
|---|---|
| M1 | the first round started 1.3 s after the title showed |
| M2 | player 1 steers at 0.1 s and acts at 0.8 s; player 2 steers at 0.2 s and acts at 1.1 s |
| M3 | actions: 21 and 30 |
| M4 | round 1 is full: 77.3 s, ended by "timeUp" |
| M5, M6 | result screen still open, no restart: the log was saved before the restart |
| M11 | longest gap between two frames 102 ms; 17 gaps above 50 ms in 77.3 s |
| M12 | 5 keys at once (ArrowLeft, ArrowDown, KeyA, KeyS, Enter) at 3.1 s |

M1 and M2 are the speed of a program. M11 comes from a machine without a physical GPU while the program read the page about every 40 ms, so it says nothing about the owner's laptop. M12 comes from key events of a program: whether a physical keyboard reports five keys at once stays open.

## Every text, as it stands

**Title**

- GET OFF MY LAWN
- Both players press to start
- Press Space or tap here (after the press: Ready)
- Player 1   Move: W A S D   Rip: Space / Touch: left half of the screen
- Press Enter or tap here
- Player 2   Move: arrows   Rip: Enter / Touch: right half of the screen
- Pause: P   Mute: M
- Language (L): English
- v0.1.0

**Round**

- Time 75 (counts down)
- Most lawn wins!
- P1  50% and P2  50% (the leader has a star: P1  53% ★)
- II (the pause control)
- W A S D: go where colours meet
- Arrows: go where colours meet
- Space: RIP a hole now!
- Enter: RIP a hole now!
- OFF! (when a player is thrown)
- +7 (the number of squares won)

**Result**

- GET OFF MY LAWN
- Time!
- Player 1   Lawn 66%   Holes 21   Threw the other one out 11x
- Player 2   Lawn 34%   Holes 30   Threw the other one out 9x
- Player 1 wins
- Most lawn wins!
- Press Space or tap to play again (appears after 2 s)
- the name of the log file at the lower left, after key 0

The program did not press P, M or the volume keys, so the pause screen and the volume line are missing here.

## Lines that sound unnatural in English

This is an agent's reading. A fluent person decides.

| Line | Why | A natural form |
|---|---|---|
| Threw the other one out 11x | "the other one" sounds like a thing, a person is thrown off a lawn, and "11x" has no clear way to be read aloud | Threw the other player off 11 times |
| W A S D: go where colours meet, Arrows: go where colours meet | the article is missing | go where the colours meet |
| Space: RIP a hole now!, Enter: RIP a hole now! | the capitals can be read as the letters R.I.P. | Rip a hole now! |

The remaining lines read as usual game English. The source of the game at the present commit already has another text for the second row ("stop near their lawn"); the file on the table shows the text above.

## The other three files

Each was opened once from its file address, and the text objects of its title screen were read.

| File | Title shown | Other |
|---|---|---|
| `2-standby-acd25c0.html` | yes, GET OFF MY LAWN | no page error |
| `3-sample-fb3fd7b.html` | yes, SPARK | no page error; the browser tab reads "Game Starter" |
| `4-same-potato-6742fce.html` | yes, SAME POTATO | no page error |

## The key L on the title of file 1

First press Japanese (うちの芝生から出てけ！), second press Simplified Chinese (别踩我家草坪), third press English again, with every line back in English.

## For the owner to try by hand

- Five keys at once on the laptop's own keyboard: both players walk diagonally while one of them rips.
- Whether the sound of a rip and of a closing hole can be told apart.

Captures for the owner, unopened: `title-*.png`, `result.png` and `restart.png` in `.scratch/table/log-owner/`.

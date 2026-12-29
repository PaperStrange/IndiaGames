# Gate 4, round 1: Out You Go!

**An agent played in the owner's place. Automated demo QA. No person played.**

Commit `20e8cdc8`, file `.scratch/copies/1/out-you-go-20e8cdc.html`, version on the title 0.1.0. The lead's full check passed on it at 01:58 UTC (hour 1:58; the lead's statement, not run again here). Real key events from Playwright, 1280 × 720, English, real time, 57 to 61 frames per second. No picture was opened: the report reads the text and image objects of the scene. Hour 0:00 is 00:00 UTC, so 02:02 UTC is hour 2:02.

A script pressed the keys for both players by set rules, from positions, face colour and signs. It had help that no person has: two short tries before the rounds (two more followed them), and a reaction of about 50 ms.

## Two complete rounds

| | Round A, 02:00:11 to 02:01:12 (hour 2:00) | Round B, 02:02:00 to 02:03:01 (hour 2:02) |
|---|---|---|
| Players | Neither changes anything; Green ignores the sign to dig | Both dig when the sign says so; after two throws in a row a player starts to hold from further away |
| Result | Green 0.0, Yellow 47.8 | Green 22.3, Yellow 28.5 |
| Green / Yellow thrown | 14 / 0 | 8 / 7 |
| Change of leader | none | 4 |

Round B is the round of the captures. Round A stays here because it shows what happens when one player finds no answer.

## Round B by the clock

- **02:01:59, title.** "Be alone by the fire. Throw the other out!", "Both players press to start". Space turned one side to "Ready"; Enter started the round at 02:02:00. `1-start.png`: both people, the fire, "Time 60", the two scores at 0.0, one hold sign for each player.
- **02:02:02, presses that gave nothing.** Yellow tapped Enter twice for about 0.16 s. Each tap was a short lunge with no throw, and "Hold longer!" stood over Yellow for about 1.6 s.
- **02:02:04.2, first throw, 3 s into the round.** Yellow held 0.73 s, "LET GO!" came up, Yellow let go, "OUT!" came up and Green flew 450 px. `2-first-throw.png`: Green in the flying picture, Yellow in the tired one, "OUT!", and a new sign for Yellow: "Arrows: get to the fire. / Your seconds run while you are ALONE!"
- **02:02:04.7, the way back.** Green lay in the snow under "Space fast: / dig yourself out!". Fast presses freed Green in 0.3 s (in round A, with no presses, 1.2 s). Green walked back through a hole at the left wall, and that hole stayed for the whole round.
- **The warm seconds.** Yellow's number ran from the throw and stopped with "II" when Green was inside again: 2.9 at 02:02:07. Green's number did the same after Green's throw: 2.5 at 02:02:14.
- **02:02:22, both red.** Both let go together, "Redder wins!" came up, and the one who had held longer threw the other. The rule stood in a sign from 02:02:08: "Both red? The one who held / Enter longer throws the other!"
- **02:02:42, a miss.** Green let go 174 px away: "Missed!", and nobody flew.
- **02:03:01.5, result, word for word.** "OUT YOU GO!", "Time!", "2 players", "Green Warm seconds 22.3 Throws 7", "Yellow Warm seconds 28.5 Throws 8", "Yellow wins", "Be alone by the fire! Most warm seconds wins. Last 10 seconds count double. A lead under 1.0 is a draw." The numbers equal the last score on the play screen and the throws in the log (`3-result.png`).
- **02:03:04.1, restart.** "Press Space or tap to play again" came 2.6 s after the result. One press of Space by one player started round 2 with 60 seconds and both scores at 0.0; an Enter 0.7 s later already counted as a lunge (`4-after-restart.png`). It was played for 12 s: two throws by Yellow, one by Green.

**Seconds 0 to 30:** eight throws, four on each side. Yellow led from 4 s, Green from 19 s, Yellow again from 28 s.

**The last ten seconds:** "×2" came up at 02:02:50.8 with Green ahead, 19.3 to 18.3. Yellow threw Green twice and stood at 24.2 to 19.9 at "Time 5". Green threw Yellow once more at 02:02:58 and gained 2.4. The lead at "Time 10" did not decide the round.

## Plain, unclear, broken

- **Plain at once:** the goal, the keys and what wins stood on the screen before the first act. Each failed press had words: "Hold longer!", "Missed!", and in a try "Out of breath!" after about 1.3 s of holding.
- **Unclear:** the title says "Hold, let go" and does not say what it does; the round says it. The both-red rule appears only after a player's second throw or later. In round A the thrown player never got that sign; only the winner did.
- **Unclear:** at the start both people stand outside the room and walked in with no hole there. Whether a player sees an entrance is not known from the objects.
- **Broken:** nothing. No page error, no console error, no failed request in either round.

## For the owner's question: worth building on?

**For**
- The picked idea is in the game and works: throw, hole, way back through the hole, warm seconds while alone.
- A throw comes every four seconds on average in round B, and the first came after 3 s.
- Once both answered each other, the leader changed four times, and the doubled seconds turned the result.
- The thrown player had acts to do outside: dig, walk, and hold on the way in.

**Against**
- In round A the same exchange ran 13 times after the first throw: Green came back, both held, Yellow had begun 0.1 to 0.2 s earlier and threw again. Green ended with 0.0. The one inside starts to hold first, and the screen never told Green why it lost.
- In round B the walkers used the same line, at one height, through the same two holes; no throw made a third hole. These are the script's straight walks, so people may differ.
- The way back took about 3 s of each throw, in which the two do not touch each other.

**What an agent cannot judge:** whether the throw is funny, how the hold feels in the hand, the look and the sound. To try by hand: lose three times in a row and see whether you find the answer; come back by another side; hold for longer than the other on purpose.

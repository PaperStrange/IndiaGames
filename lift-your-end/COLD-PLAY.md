# Cold play of Lift Your End!

**What wins, before the first round:** unknown. The title screen says who walks and lifts with which keys, and it says nothing about winning.
**What wins, after the first round:** the two people bring three whole panes of glass across the street within 60 seconds. Otherwise the street gets the point. The screen states this at second 0 of the round.

| | |
|---|---|
| Evidence class | automated demo QA: play by an agent, no human evidence |
| Date | 29 December 2026 |
| Build | `.scratch/cold-play/game.html`, version 0.1.0, commit `e2b37c4e3df93028ce781b34b2351177adb5dd99` (read from the saved log), SHA-256 `51852f6baa39142ec37c50864653309fd82dd089704d44e4366a063609a332f0` |
| Set-up | Chromium through Playwright 1.63.0, `file://`, 1280 × 720, English, real key events; software drawing at 23 to 56 frames per second |
| Prior knowledge | "a game for two people at one keyboard" |
| How the pair played | A script pressed the keys. The second person acts 0.35 seconds after the first in most rounds. It reads the same texts and the positions of people, cars and trucks. |
| Evidence | `.scratch/cold-play/evidence/` (scripts, outputs `02-out` onward, captures that nobody opened, saved logs) |

The script times a gap between cars less well than a person may. The counts of broken panes show which rules caused a break. They are no measure of how difficult the game is for people.

## Course of the rounds

Each row is one sitting in a fresh page. "Clock" is the number on the screen, which counts down from 60. The street won every round.

| Sitting | Round | What the pair believed and tried | Panes | Breaks, and what followed |
|---|---|---|---|---|
| 1, first contact | Plain Street | Goal clear at once. Each pressed one key alone. One walk key moves both people. | 0 of 3 | "It slid off!" at clock 55, when one person lifted alone. "Hit by traffic!" at 49, when both stopped in the lane. Goal, walking and the shared lift were understood by clock 49. |
| 2 (twice) | Plain Street, Rush Hour | Both waited for a wide gap and never walked. | 0 of 3, each time | No break and no reminder for 60 seconds. |
| 3 | Plain Street | Walk through a gap, lift when a car is near. | 0 of 3 | "Glass too low!" 7 times. |
| 3 | Rush Hour | The same | 1 of 3 (clock 54) | None. The pair then stayed at the van. |
| 4 | Plain Street | The same | 1 of 3 (18) | "Glass too low!" 4 times. The pair then stayed at the van. |
| 4 | Rush Hour | Hold the lift the whole time. | 1 of 3 (53) | None. The pair pressed right at the van from clock 53 to 0. The held lift went down and up by itself. |
| 4 | Trucks | The habit of round two: hold the lift. | 0 of 2 | "Truck too tall!" 15 times, "Glass too low!" once. |
| 4 | Rush Hour | The same habit | 0 of 3 | "Glass too low!" 9 times. |
| 5 | Plain Street | Walk back after a delivery to fetch the next pane. | 1 of 3 (39) | On the "walk back" the pair already carried a pane: "Glass too low!" 8 times. |
| 5 | Rush Hour | The same | 0 of 3 | 5 breaks |
| 5 | Trucks | Turn the glass along the lane, as the screen says. | 0 of 2 | Past the trucks at the first try, then "Hit by traffic!" at 56 beside the second lane. The script then waited in front of the first lane until the end. |
| 5 | Rush Hour, Trucks, Rush Hour | The same. In this second truck round the script used the lift habit again. | 0, 0, 0 | 7 breaks, 17 breaks (16 of them "Truck too tall!"), 5 breaks |
| 6, informed | Plain Street, Rush Hour | Carry in both directions. | 2 of 3 (51, 35), 0 of 3 | 3 breaks, 7 breaks |
| 6, informed | Trucks | Keep the glass turned to the end. | 0 of 2 | None. The pair stood between the first and the second lane from clock 57 to 0. |
| 6, informed | Rush Hour | Carry in both directions. | 1 of 3 (38) | 4 breaks |
| 7, informed | Plain Street, Rush Hour | Lift earlier. | 0, 0 | 6 breaks, 8 breaks |
| 7, informed | Trucks | Turn for the trucks, turn back for the cars, then lift. | 0 of 2 | 8 breaks, 7 of them while the pair turned back at the second lane. |
| 8 | Plain Street, then T, title, Rush Hour | Two people leave to the title and return. | 0 of 3, 1 of 3 (53) | 8 breaks, 7 breaks. The game went on with Rush Hour and kept the score. |
| 9, alone | Plain Street, then T, Rush Hour | C on the title: "Computer partner". | 1 of 3 (52), 0 of 3 | The first pane arrived after 8 seconds without a break. Then the script's own stop rule left the pair at the van. 5 breaks in the second round. |

## Round three: time until the pair knew what to do differently

- **The trucks.** The screen told it at second 0: "Trucks: too tall! Turn the glass", and beside each person "turn the glass along the truck lane". Player 1 pressed W and Player 2 pressed Down, and the glass stood along the lane about 2 seconds after the first key. Which two keys turn it is left to a trial. The large title disappeared after 2 seconds, and the hints disappeared with the first turn.
- **The cars after the trucks.** The glass has to be turned back before the second lane. No text said so. I understood it after two truck rounds in which I had followed the instruction, 120 seconds of play. The evidence was that a turned glass found no gap in the second lane from clock 57 to 0.

## Findings, ordered by weight

1. **Round three states the first half of its solution.** Moment: the pair stands behind the truck lane with the glass turned. What happened: in one round a car broke the turned glass at the second lane, in another the pair stood there for 57 seconds, and in a third the turn back cost 7 panes. How often: all 3 rounds with a turned glass. No truck round of the 5 brought a pane. That the script turns back clumsily is part of this count. A player would say: "We turned it, as it said. And now?"
2. **After a delivery nobody says that the next pane goes the other way.** Moment: "1 of 3!" at the van. The pair at once holds a new pane, which belongs at the shop. The texts say nothing about it, and the only sign I found is a frame with a tick at both ends. How often: in three rounds the pair stayed at the van until the clock ended (18, 53 and 54 seconds). In sitting 5 it took the way for an empty-handed walk, did not lift and lost 8 panes. A player would say: "Do we have to go back and fetch one?"
3. **A held lift goes down by itself, and no text says so.** Moment: both hold the lift for about 4 seconds. The glass sinks although both keys are down. While the keys stay down it goes on, about 1.5 seconds up and 1 second down. How often: about 20 times in one round of sitting 4, and again in a separate timing trial. The break then reads "Glass too low!". "Lift again and again" in Rush Hour is the only hint. A player would say: "I was holding it!"
4. **"It slid off!" gives no reason.** A second lift that came 0.35 seconds after the first kept the glass, and one that came 0.6 seconds after it broke the glass (one trial each, then 0.9 seconds with the same result). The text names neither the person who was late nor the time limit. How often: 10 times in the rounds of the table. A player would say: "Was that you or me?"
5. **One person can do all the walking.** One walk key moved both people about 140 px in 0.9 seconds while the other pressed nothing. In the first two rounds the second person has a needed action only at the lift. Seen in sittings 1 and 9.
6. **A pair that stands still gets no reminder.** Four rounds without a key ran to 0 with the first hint unchanged. A player would say: "Has it started?"
7. **A break costs about 2 seconds and the whole way.** The pair returns to the side where the pane began. In Trucks the trip to the second lane took 4 to 7 seconds each time, so one round held 8 attempts at the same place.
8. **The help beside the players appears once.** The hints for walking, lifting and turning did not return in a later round of the same sitting. In the second truck round only the large title named the trucks, for 2 seconds.
9. **After T the computer partner stays selected and the next street comes.** A pair that wants to play together after a round alone has to find "C: play with a friend". A new pair starts at Rush Hour with the score of the pair before it, unless it reads "N: count from zero". Seen once for each case.

## What worked

- Start: both people press their key and the play screen appears at once. "Ready!" confirms the first key.
- The goal is on the screen from second 0 and stays there with the clock and three pane signs.
- "Hold Space: lift TOGETHER when a car comes" appears within about 1 second of the first walk.
- "Glass too low!", "Hit by traffic!" and "Truck too tall!" matched what the positions showed.
- The numbers of the result screens matched the deliveries that I counted, and the score counted one point for each round.
- Space and Enter both start the next round, about 2 seconds after the result appears. T, C, L, M and P responded. No text was missing on the title in Japanese and Chinese (presence checked; fluent reading is open).
- No page error, no stop. The smallest text is 27 px at 1280 × 720.
- The key 0 on the result screen saved a log file in all five sittings where it was pressed (17 to 152 KB), and the page then shows the name of the file.

## What an agent cannot judge

Look, sound, feel, fun and the time that two people need to agree on a lift. Four things for the owner to try by hand:

1. After the first delivered pane, does the picture show both of you which way to go?
2. Hold the lift for five seconds: do the drawn arms tell you that it is about to go down?
3. In Trucks, do you turn the glass back by yourselves after the first lane?
4. Do four hands on one keyboard get all their keys through?

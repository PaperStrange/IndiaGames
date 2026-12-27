# Three pitches for the theme "Repair"

All three are for two people at one device, 75 seconds a round, one action key each beside four steering keys. Left player: W A S D and F. Right player: arrow keys and full stop. All numbers are agent models at 60 steps a second, from the game master's models in `models/check-A/`, `models/check-B/` and `models/check-C/`. Nobody has played any of the three. The answers to the product questions are hypotheses.

| | A. My Cork Now | B. Half of Your Teapot | C. Get Off My Lawn | Limit |
|---|---|---|---|---|
| Meaning of the theme | One machine is taken apart to keep the other running | Kintsugi, and whose pot it is once the parts are exchanged | Inpainting: a hole fills with what surrounds it | |
| Origin | Card G-32 | The owner's trick "Stack, then strike" | Outside what the owner has asked for | |
| N1, "Act" against never pressing | 100.0 : 0.0 | 100.0 : 0.0 | 100.0 : 0.0 | lead of 15 |
| N1, "Act" against answering each press | 100.0 : 0.0 | 100.0 : 0.0 | 100.0 : 0.0 | lead of 15 |
| N2, by second 15 | 97.4% of 1000 rounds | 91.4% of 1000 rounds, 90.8% of 2000 others | 95.5% of 200 rounds | 90% |
| N2, times in a round; middle first time | 15.8; 4.4 s | 6.7; 3.9 s | 17.7; 4.0 s | |
| N3, things that show the theme / the act | 2 / 2 | 2 / 2 | 2 / 2 | 1 / 1 |
| E2, rounds of 1000 turned by a press | 442 | 196 | 127 | 100 |

**Accepted words of the theme, for all three:** repair, fix, mend, restore, patch, patch up, heal, make whole again, put back together, and their forms ("fixing", "repaired", "mending").

**Common to all three**

- World 1280 × 720 pixels. Field: x 60 to 1220 in A and B, 80 to 1200 in C; upper and lower edge as named in each pitch. Clock, counters, goal line and lessons stand above and below it.
- Steering has eight directions, diagonal speed equals straight speed, and speed changes at once with no run-up. Where figures touch the edge of the field they slide along it, also during a lunge or a bump, for its full time.
- At the start each figure faces the other one. The middle of a figure stays 34 (A), 36 (B) or 20 (C) pixels inside the edge. A throw happens in one step; at the edge it stops, and the rest of its length is lost.
- Figures do not block each other. They overlap freely when neither is lunging.
- A press while the key is resting is ignored, and it is not remembered.
- A lunge goes in the last steered direction, which is fixed at the press.
- "Touch" is measured from middle to middle, after both figures have moved in that step. Two figures that already touch at the press hit in the first step.
- When two middles lie on exactly the same point, the throw goes to the right.
- When two slow states come together, the slower one counts; they do not multiply.
- The round starts for both at the same moment and ends at second 75 whatever happens.
- Before the round the first person steers and presses freely in the field with no score. The free side shows its keys. The first press of the action key by the second person starts the round, with no menu between.

**How the tables are read.** Share of 200 rounds that the row wins : that the column wins, in percent, sides exchanged on every second round. "Act" sees everything of the other player and every thing on the field 0.3 s late. Plan a replaces the presses of "Act" by presses at the interval, plan b adds presses to them.

## Pitch A. My Cork Now

**The one sentence.** "You are both sinking, there is one cork, and it is in the other boat."

**The verb.** Lunge at the cork and get away with it.

**The loop of 30 seconds.** Lunge and pull the cork out → a fountain bursts from the other tub and your own water sinks → the other one comes for it, and after 6 seconds it pops out anyway.

**The rule**

1. Field: y 170 to 590. Each player is a figure in a round tub with a hole, radius 34. Start at (320, 380) and (960, 380). The cork floats at (640, 380).
2. Each tub holds water from 0 to 100 and starts at 50. With the cork it sinks by 6 a second, without it rises by 6 a second. It stops at 0 and at 100. At 100 the tub sits on the bottom with the hat and the arms above the water, and it moves and acts as before.
3. Speed 240 a second, with the cork 180.
4. A press starts a lunge: 640 a second for 0.25 s, about 160 pixels. A lunge that hits nothing is followed by 0.6 s of drifting at 30% of the speed. The key works again 1.1 s after the press. A new lunge ends the drift.
5. A floating cork is plugged only by a tub in its lunge whose middle comes within 52 of it. Steering over it does nothing. When both reach it in the same step the nearer one gets it, and at the same distance chance decides.
6. Lunging tub without the cork within 72 of the tub that has it: the cork changes over. The robbed tub is thrown 160 straight away from the robber and spins for 0.6 s at 40% of its speed; its key keeps working, so it can lunge out of the spin, and the spin goes on after that lunge. For 0.8 s after a change or a plugging the cork cannot be pulled. A lunge that meets a protected tub passes on, and it still pulls the cork when the 0.8 s end during the lunge.
7. Lunging tub with the cork within 72 of the other: the other one is thrown 160 away, spins for 0.6 s and takes 6 water. This works during the 0.8 s of rule 6 as well, and a pushed tub has no protection from the next push.
8. Both lunge and touch, and one of them has the cork: the cork flies 200 in a random direction (kept 60 inside the edge), both are pushed 60 apart, spin for 0.6 s and drift for 0.6 s from the clash. This comes before rule 6, also during its 0.8 s. The key rests for the remainder of its 1.1 s. When no tub has the cork, two lunging tubs pass through each other.
9. After a theft or a plugging the lunge ends, there is no drift, and the key works again after 0.25 s. After a push of rule 7 the lunge ends, there is no drift, and the key works again 1.4 s after the hit.
10. One tub can keep the cork for 6 s. For the last 2 s the cork rattles, and a ring of bubbles shows where it will come up: a random place at least 260 from both tubs at the moment the ring appears, 60 inside the edge. At 6 s it pops out and floats there at once. A tub that is in its lunge at that place plugs it in the same step, also the one that had it before. When the cork changes over earlier, the ring goes and the 6 s start again.
11. At second 75 the tub with less water wins. At equal water the one that has the cork wins; with no cork plugged it is a draw.

**Tables** (`final-*.txt`, `row-c-*.txt` in `models/check-A/`). "Act": aims along the lunge, lunges from about 210 pixels, and leaves for the ring in time.

| Row | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.0 : 50.0 | 100.0 : 0.0 | 93.0 : 7.0 |
| Wait | 0.0 : 100.0 | 0.0 : 0.0 | 0.0 : 100.0 |
| Stay behind until second 60 | 6.5 : 93.5 | 100.0 : 0.0 | 44.5 : 51.5 |
| Clock 0.25 s (key after a theft), b (a 24.0 : 75.0) | 49.0 : 50.0 | 100.0 : 0.0 | 93.0 : 7.0 |
| Clock 0.6 s (spin, drift), b (a 30.0 : 69.5) | 48.0 : 51.0 | 100.0 : 0.0 | 93.0 : 7.0 |
| Clock 0.8 s (protection), b (a 0.5 : 99.5) | 48.0 : 51.0 | 100.0 : 0.0 | 93.0 : 7.0 |
| Clock 1.1 s (the key), b (a 29.0 : 71.0) | 48.0 : 51.0 | 100.0 : 0.0 | 93.0 : 7.0 |
| Clock 1.4 s (after a push), b (a 1.0 : 99.0) | 48.0 : 51.0 | 100.0 : 0.0 | 93.0 : 7.0 |
| Clock 2 s (ring), b (a 0.0 : 100.0) | 48.5 : 50.5 | 100.0 : 0.0 | 93.0 : 7.0 |
| Clock 6 s (holding), a; (b) adds no press | 0.0 : 100.0 | 77.5 : 22.5 | 0.5 : 99.5 |

"Wait" is the player who answers each press; never pressing gives the same 0.0 : 100.0 against "Act".

| Check | Value | Limit |
|---|---|---|
| Condition 1 | "Act" leads "Wait" by 100 points | 15 |
| Condition 2 | Two who wait: 0% of rounds with a winner, two who act 99.0% | 10 below |
| Condition 3 | 6.5 against 49.0 | less than 10 above |
| Condition 4 | Best row 49.0 against 49.0. Plan b adds a press in at most 5 rounds of 200 | less than 10 above |
| E1 | Longest round 75.00 s in 2100 rounds (21 pairs of six plans), 315 of them a draw | 75 s |
| E2 | 442 of 1000 | 100 |
| Same thief every time; in the first four thefts | 0 of 1000 (0.0%); 23 (2.3%) | information |
| Same player gets every free cork; the first four | 0 of 1000 (0.0%); 68 (6.8%) | information |

**Product questions (hypotheses).** Why play: the theft is instantly visible and gets instant revenge. Why this over the alternatives: a tag game has a victim and a hunter; here one object saves one and sinks the other. Distinctive: one cork, two holes, a fountain that says who is losing.

**What a bystander sees in ten seconds.** Two people in bathtubs ram each other, and each time the fountain jumps from one tub to the other. **Who plays.** Two at one device.

| | Answer |
|---|---|
| N3 | Theme, 2: the cork in one hole, the open hole with its fountain. Act, 2: the lunge with its wake, the robbed tub that spins |
| Q1 | Second 3: both tubs spout, both race to one cork in the middle. Second 6: one tub is dry with the cork, the other spouts and chases it. Second 10: the cork has changed over; the water lines in the two tubs differ |
| Q2 | Pulls the cork out of the other tub. "Give me my cork!" |
| Q3 | The hole that spouts, and stops at the instant the cork is in |
| Q4 | Two for steering, a tapped action key; no key is held for the action |
| Q5 | The lunge, from second 0 to second 75 |
| Q6 | **In doubt** for the share. "Act": the key rests 57.6 s on average, 65.4 s at worst (87.2%), longest rest 1.63 s. At 7.5 presses a second: 69.6 s at worst (92.8%), longest rest 3.63 s, where rests join. Steering works all the time, and nobody is out |
| Q7 | The ring of bubbles, at least 260 pixels away from both, while both watch each other. It stands 2.0 s before the cork comes up. The call: "Red, bubbles by the left edge!" It names a place and leaves the choice between chase and ring. The seconds are tight |
| Q8 | One hat above the water, and beside it a dry tub with a waving owner and a cork |
| Loser's part (G-35) | Spouts and spins for 0.6 s; the key lunges all the time |
| Act for E2 | Pulling the cork: 6 seconds with it change the gap by up to 72 water |

**Open point.** A round holds 22.7 pushes and 15.8 thefts, so the push is the commoner act beside a sentence that promises the theft.

**First playable.** Kept from the starter: scenes, languages, two sets of keys, clock, result. Replaced: `rules.js`, `tuning.js`, the content of `play-scene.js`. Two circles with a filling water line, one dot, one ring.

**Riskiest assumption.** Two people see at once who has the cork. Test of one hour: grey circles, five rounds, ask after each theft who has it.

## Pitch B. Half of Your Teapot

**The one sentence.** "Your teapot is falling apart, so get sticky, bump into the other one and wear what comes off."

**The verb.** Gather honey, then bump.

**The loop of 30 seconds.** Three drops → the lid rattles and the pot glows → bump: eight pieces of the other pot jump over and stick to yours → you are dry again and the other one is gathering.

**The owner's trick (card G-15).** Drops 1, 2 and 3 make a bump worth 1, 2 and 8 pieces. Three single bumps bring 3 pieces, one prepared bump brings 8. The full preparation wins 79.5 : 19.0 against bumping at once, 74.5 : 23.5 against bumping after one drop and 59.5 : 37.0 after two. The run of a roguelike, its growth steps and its money are not in the pitch.

**The rule**

1. Field: y 170 to 590. Two teapots on legs, radius 36, start at (340, 380) and (940, 380), speed 250.
2. Each pot starts with 12 pieces of china of its own colour, with visible gaps, and with 1 drop of honey. The 24 pieces are all there are. The most pieces at second 75 win; 12 to 12 is a draw. A pot with 0 pieces is a handle on legs and plays on as before.
3. Six drops of honey lie on the table, each at a random place at least 150 from both pots and 40 inside the edge. A pot whose middle comes within 44 takes one, up to three; the nearer pot gets it, and at the same distance chance decides. A pot takes none during its bump. A drop under a thrown pot is taken in the same step. A new drop appears 1.0 s after one was taken.
4. With the third drop the lid rattles for 1.7 s. Until it stops, the pot bumps as one with two drops. After that it glows and is ready. A third drop that is gathered again rattles for 1.7 s again.
5. A press starts a bump at 780 a second for 0.22, 0.26, 0.30 or 0.36 s with 0, 1, 2 or 3 working drops: about 172, 203, 234 or 281 pixels. The working drops are fixed at the press for the whole bump. The key works again 0.8 s after the press. A wobble or a slow walk does not slow a bump.
6. A bumping pot within 72 of the other one hits. With 0, 1, 2 or 3 working drops 0, 1, 2 or 8 pieces come over and stick, at most as many as the other pot has. The bumper has 0 drops afterwards, its bump ends, and its key rests for the remainder of the 0.8 s with no slow walk.
7. The hit pot is thrown 180 straight away and wobbles for 0.7 s at half speed, also after a bump with 0 drops; its key works all the time. Its own bump ends, with no drop lost and no slow walk for the miss. It cannot be hit for 1.2 s, and it may bump and hit in that time. It loses as many drops as the bumper had working. A pot with three drops, rattling or glowing, loses none to a bump with fewer than three, and its rattle runs on.
8. Both bump and touch in the same step: both hits count with the drops fixed at the press. Each pot gives the pieces that it owed before the clash, at most as many as it had then, and both are thrown.
9. A bump that hits nothing costs one drop and 0.4 s at half speed. With 0 drops it costs the slow walk alone. A bump that meets a pot in its safe 1.2 s passes through; when the safe time ends while they touch, it hits. When a pot with three drops misses, rattling or glowing, it has two drops left and its rattle or glow ends at once.
10. Pieces count at the touch. A bump under way at second 75 brings nothing.

**Tables** (`g21-*-1.7*.txt` in `models/check-B/`, `call-1.7.txt` and `fresh.txt` in `models/call-B/`). "Act": gathers three drops and waits for the glow; bumps earlier at a pot with more drops; travels by empty bumps to a drop more than 150 away; keeps out of the lines of a pot that is about to glow.

| Row | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 50.5 : 45.5 | 100.0 : 0.0 | 75.0 : 22.0 |
| Wait | 0.0 : 100.0 | 0.0 : 0.0 | 0.0 : 100.0 |
| Stay behind | 28.0 : 71.5 | 100.0 : 0.0 | 49.5 : 45.0 |
| Clock 0.4, 0.7, 0.8 and 0.82 s (slow walk, wobble, key, one drop), b each (a at best 3.5 : 95.5) | 37.5 : 56.5 | 100.0 : 0.0 | 68.5 : 28.5 |
| Clock 1.0 s (new drop), b (a 2.0 : 97.5) | 44.0 : 54.5 | 99.5 : 0.0 | 71.0 : 28.0 |
| Clock 1.2 s (safe time), b (a 4.0 : 96.0) | 47.0 : 50.5 | 100.0 : 0.0 | 66.5 : 31.0 |
| Clock 1.7 s (rattle), b (a 1.5 : 98.5) | 48.0 : 48.0 | 100.0 : 0.0 | 77.0 : 19.5 |
| Clock 4.93 s (whole growth), b (a 7.0 : 93.0) | 49.5 : 45.5 | 100.0 : 0.0 | 75.0 : 22.0 |

"Wait" is the player who answers each press; never pressing gives the same 0.0 : 100.0 against "Act".

| Check | Value | Limit |
|---|---|---|
| Condition 1 | "Act" leads "Wait" by 100 points | 15 |
| Condition 2 | Two who wait 0.0%, two who act 96.0% | 10 below |
| Condition 3 | 28.0 against 50.5 | less than 10 above |
| Condition 4 | Best row 49.5 against 50.5 | less than 10 above |
| E1 | Longest round 75.00 s in 5500 rounds (55 pairs of ten plans), each with a winner or a draw | 75 s |
| E2 | 196 of 1000 | 100 |
| Same player has every big hit; the first four | 20 of 1000 (2.0%); 120 (12.0%) | information |
| Same player has every third drop; the first four | 0 of 1000 (0.0%); 96 (9.6%) | information |

**Product questions (hypotheses).** Why play: the growing pot in two colours shows what you have taken. Why this over the alternatives: a ramming game takes points away; here the points are seen on the body of the winner. Distinctive: you put yourself together from the other player.

**What a bystander sees in ten seconds.** Two broken teapots run about for honey; one glows, bumps, and is suddenly half blue. **Who plays.** Two at one device.

| | Answer |
|---|---|
| N3 | Theme, 2: the gaps in the pots, the foreign pieces that fill them with a golden seam. Act, 2: the glowing pot, the pieces in flight |
| Q1 | Second 3: two pots with gaps run for golden drops, one lid rattles. Second 6: in more than half of the rounds one pot has bumped, and eight pieces fly across. Second 10: a red pot wears blue pieces, the blue one is thin and gathers |
| Q2 | Knocks eight pieces off and wears them. "That's my spout!" |
| Q3 | A gap in the red pot, closed by a blue piece with a golden seam. It needs seams that can be seen at a radius of 36 pixels |
| Q4 | Two for steering, a tapped action key |
| Q5 | The bump with three drops, from about second 3 to second 75 |
| Q6 | "Act": the key rests 28.7 s on average, 44.8 s at worst (60%). At 7.5 presses a second it rests all 75 s, in pieces of 0.8 s. The longest rest is 0.8 s, and nobody is out |
| Q7 | The rattling lid of the other pot, while the eyes are on the next drop. From the third drop to the hit: 1.72 s in the fastest tenth, 1.85 s in the middle, 2.15 s in the slowest tenth. An answer up to 1.5 s after the third drop still helps, call and press together. The call: "Blue, hot pot behind you!" Blue can run, step off the line, or bump first for one or two pieces and throw the hot pot back. Whether a room calls in this time is a question for the rehearsal |
| Q8 | A huge pot in two colours beside a handle on two legs |
| Loser's part (G-35) | Wobbles off with fewer pieces; the key still bumps during the 0.7 s |
| Act for E2 | The bump with three drops: a change of 16 in the gap |

**Open point.** With 0 drops, empty bumps in a row travel at about 333 a second against 250 on foot. It gives a dry pot a use for its key, and it looks like the mistake that the hour test counts. A bump of 0.10 s with 0 drops was measured in its place with a rattle of 1.5 s (`change-B.md`): the empty bumps that hit nothing went from 16.32 to 30.78 a round, with a goal of 8.16 at most, so rule 5 keeps 0.22 s.

**First playable.** Kept as in A. Two circles with 24 dots on them, six yellow dots, a ring that shows the rattle.

**Riskiest assumption.** Strangers understand that honey comes before the bump. Test of one hour: a cold start in grey, count the bumps with 0 drops close to the other pot in the first 20 seconds.

## Pitch C. Get Off My Lawn

**The one sentence.** "Rip a hole in the other one's lawn, and it grows back in the colour of its edge." The words "grows back" stay off the screen, because in Japanese and Chinese they come close to healing.

**The verb.** Run along the border and rip.

**The loop of 30 seconds.** Rip → the hole stands open for 1.8 s, and its edge shows which colour is ahead → it closes in your colour, or the other one rips the edge away first.

**The rule**

1. Field: y 180 to 580, x 80 to 1200: 28 columns and 10 rows of cells of 40 pixels, 280 in all, 140 for each player. The border at the start is at x 640, moved by +80, +80, −80, −80, 0, 0, +80, +80, −80, −80 in the rows from top to bottom.
2. Two gardeners, start at (480, 380) and (800, 380); speed 260 on every colour and across holes.
3. A press rips a hole. Its middle is 80 pixels ahead of the figure in the last steered direction, also when it lies outside the field. All cells whose middle is within 100 become open, about 20. The key works again 1.2 s after the press. When both press in the same step, both holes are ripped; the later one is that of the left player in even steps and of the right one in odd steps.
4. The other gardener within 100 of the middle of the hole at that instant is thrown out to 150 from its middle and tumbles for 0.9 s at 40% of the speed. With two rips in one step both throws are measured after both rips, from the places before any throw. A figure that would land outside is moved 20 inside the edge, also when that leaves it in the hole. A second throw starts the 0.9 s again. The key works during the tumble. The one who ripped never falls, and a figure in a hole that closes stays unharmed.
5. A hole closes 1.8 s after it was ripped (card G-21; the tables below were measured with 1.4 s, those of 1.8 s stand in `get-off-my-lawn/DESIGN.md`). The edge is every closed cell whose middle is more than 100 and at most 140 from the middle of the hole. The colour with more cells in the edge gets all cells of the hole. At equal numbers, or with no closed cell in the edge, each cell keeps its former colour. Cells outside the field count for nobody.
6. Open cells in the edge count for nobody. A cell that two holes contain belongs to the later one and closes with it. A hole whose cells all belong to later holes changes nothing. Of two holes that close in the same step the one ripped earlier closes first.
7. The edge is counted at the moment of closing. While the hole is open its rim glows in the colour that is ahead. An open cell counts in the score with its former colour.
8. At second 75 the colour with more cells wins. A hole that is due in the last step closes and counts; holes still open count with their former colours. Equal numbers are a draw. When one colour has no cell left, the round goes on to its end.

**Tables** (`q5*-0.txt`, `e2-0.txt`, `clockA-0.txt`, `row-c-*.txt` in `models/check-C/`). "Act": every 0.3 s compares 26 places within 370 pixels by the cells that would be won there, goes to the best one and rips.

| Row | Act | Wait, never | Wait, answers | Stay behind |
|---|---|---|---|---|
| Act | 54.5 : 45.0 | 100.0 : 0.0 | 100.0 : 0.0 | 92.0 : 8.0 |
| Wait, never | 0.0 : 100.0 | 0.0 : 0.0 | 0.0 : 0.0 | 0.0 : 100.0 |
| Wait, answers | 0.0 : 100.0 | 0.0 : 0.0 | 0.0 : 0.0 | 6.5 : 93.5 |
| Stay behind | 8.5 : 91.0 | 100.0 : 0.0 | 94.0 : 5.5 | 48.0 : 50.5 |
| Clock 1.2 s (the key), b (a 45.5 : 53.0) | 57.5 : 42.0 | 100.0 : 0.0 | 99.0 : 1.0 | 91.0 : 8.5 |
| Clock 1.4 s (the hole), b (a 0.0 : 100.0) | 43.5 : 55.5 | 100.0 : 0.0 | 100.0 : 0.0 | 88.5 : 10.5 |
| Clock 0.9 s (tumble), b (a 0.0 : 100.0) | 57.5 : 42.0 | 100.0 : 0.0 | 99.0 : 1.0 | 91.0 : 8.5 |

A resting key ignores a press, so plan b at 0.9 s gives the same rounds as at 1.2 s. Plan b adds 54.8 presses a round at 1.2 s and 22.4 at 1.4 s. Pressing whenever the key is free is therefore as good as choosing the moment; the place decides.

| Check | Value | Limit |
|---|---|---|
| Condition 1 | "Act" leads "Wait" by 100 points | 15 |
| Condition 2 | Two who wait end at 140 : 140, a draw, so 0% with a winner; two who act 99.5% | 10 below |
| Condition 3 | 8.5 against 54.5 | less than 10 above |
| Condition 4 | Best row 57.5 against 54.5 | less than 10 above |
| E1 | All 2800 rounds (28 pairs of seven plans) end at second 75, which is the only end that the rule has: 2491 with a winner, 309 a draw | 75 s |
| E2 | 127 of 1000 | 100 |
| Same player has every throw; the first four | 0 of 1000 (0.0%); 51 (5.1%). No danger belongs to one player at a time | information |

**Product questions (hypotheses).** Why play: one press changes a patch of the screen. Why this over the alternatives: in a colouring game you paint; here you break, and the surroundings decide. Distinctive: a hole whose result both can still turn.

**What a bystander sees in ten seconds.** Two gardeners tear holes in a two-coloured lawn, one is thrown out of a hole, and the hole closes in the other colour. **Who plays.** Two at one device.

N2 counts a closing that turns at least 8 cells, two fifths of a hole.

| | Answer |
|---|---|
| N3 | Theme, 2: a hole that closes from its edge, a patch that has just changed colour. Act, 2: a fresh rip, a gardener who tumbles |
| Q1 | Second 3: two gardeners at a jagged border, two open holes. Second 6: one hole has closed in red where blue was. Second 10: a red bay in the blue lawn, a new hole on its edge, blue tumbles |
| Q2 | Rips the ground away and it comes back in the other colour. "That was my grass!" |
| Q3 | The hole that closes from its edge. 38% of the closings change nothing, and a stranger then sees a hole that closes as it was |
| Q4 | Two for steering, a tapped action key |
| Q5 | The rip at a place where the own colour holds the edge, from second 0 to second 73.6. After that a rip still opens a hole of the other one again |
| Q6 | **In doubt.** "Act": the key rests 60.8 s on average, 68.4 s at worst (91%), in pieces of 1.2 s; at 7.5 presses a second about 75 s. In 3.0% of rounds one colour is gone before the end, first at 58.0 s, and from then on no press of that player changes anything |
| Q7 | **In doubt.** A hole behind a gardener who watches the own one: about 1.7 such holes a round for each player lie farther than 200 pixels away. In 95% of them a start within 1.0 s still arrives, a start at 1.5 s never. The call: "Red, hole top right!" It names a place, and Red can rip its edge or rip elsewhere. A call of about a second and a press of 0.3 s use the whole window |
| Q8 | A lawn two thirds in red, with a blue gardener on the smaller part. The middle result is 193 to 87 cells |
| Loser's part (G-35) | Flies out of the hole and tumbles for 0.9 s; the key still rips |
| Act for E2 | A rip into a bay of the other colour, up to 20 cells and a change of 40 in the gap |

**Open point: three other numbers that belong together.** A hole that closes after 2.2 s, a key that works again after 0.6 s, and an edge in which the colour of the one who ripped counts 8 cells more, shown as eight seeds in the hole. Q7 stays in doubt with the rule above; this change would widen its window to about 1.8 s. Measured in part: "Act" against "Act" 48.0 : 50.5 (200 rounds), clock 0.6 s plan a 20.0 : 80.0, and with 40 rounds N2 100.0%, 61.9 changed patches a round, a middle gap of 66 cells, the lead lost in the last ten seconds in 27.5%, no colour gone. N1, conditions 2 and 3, the other clock rows, E1 and E2 are not measured with it. Two doubts: 62 changes a round may read as noise, and the surroundings decide less.

**First playable.** Kept as in A. A grid of 280 squares, two circles, holes in black.

**Riskiest assumption.** People see before the press which colour the hole will take. Test of one hour: show a hole ring ahead of the figure, ask before ten presses which colour comes.

## Recommendation

**Pitch B.** I expect the clearest answer to "what did you do to the other one": the winner wears it. The theme is on the body of both figures all the time, the owner's trick pays (59.5 : 37.0 against the next best preparation), its key rests least of the three, and I expect its last picture to be the easiest to draw from memory. Pitch A has the simplest rule and the most open end (442 of 1000) and is the fastest to build. Pitch C is the most unusual one and asks the most of a stranger. The thing to check with your own hands in B: does gathering three drops feel like a plan or like a chore?

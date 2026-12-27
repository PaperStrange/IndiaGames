# Three pitches for the theme "Repair"

All three are for two people at one device, 75 seconds a round, one action key each beside four steering keys. Left player: W A S D and F. Right player: arrow keys and full stop. All numbers come from the designer's models in `models/designer/` (agent models, 60 steps a second). Nobody has played any of the three. The answers to the product questions are hypotheses.

| | A. My Cork Now | B. Half of Your Teapot | C. Get Off My Lawn | Limit |
|---|---|---|---|---|
| Meaning of the theme | One machine is taken apart to keep the other running | Kintsugi, and whose pot it is once the parts are exchanged | Inpainting: a hole fills with what surrounds it | |
| Origin | Card G-32 | The owner's trick "Stack, then strike" | Outside what the owner has asked for | |
| N1, "Act" against never pressing | 100.0 : 0.0 | 100.0 : 0.0 | 100.0 : 0.0 | lead of 15 |
| N1, "Act" against answering each press | 100.0 : 0.0 | 98.5 : 1.0 | 99.0 : 1.0 | lead of 15 |
| N2, share of rounds by second 15 | 91.5% | 99.5% | 96.5% | 90% |
| N2, times in a round; middle first time | 12.4; 4.9 s | 13.2; 3.7 s | 14.0; 3.9 s | |
| N3, things that show the theme / the act | 2 / 2 | 2 / 2 | 2 / 2 | 1 / 1 |
| Two waiting players: rounds with a winner | 0% | 0% | 0% | 10 points below two who act |
| "Stay behind" against "Act" | 16.5 : 83.0 | 15.5 : 81.5 | 0.0 : 100.0 | |
| Best "By the clock" against "Act" | 53.5 : 46.0 | 4.0 : 95.0 | 50.0 : 49.0 | |
| "Act" against "Act" | 51.0 : 49.0 | 44.0 : 50.5 | 51.0 : 47.5 | |
| E2, rounds of 1000 turned by a press | 384 | 177 | 122 | 100 |
| Full preparation against acting at once | no preparation | 88.0 : 12.0 | no preparation | more wins |
| Output files | `cork-4.txt`, `cork-q6.txt` | `teapot-6.txt`, `teapot-q6.txt` | `lawn-3.txt`, `lawn-q6.txt` | |

The rows for Q5 and E2 are the designer's own reading; the game master measures them with another model.

**Common to all three**

- World 1280 × 720 pixels. Field: x 60 to 1220 in A and B, 80 to 1200 in C; upper and lower edge as named in each pitch. Clock, counters, goal line and lessons stand above and below it.
- Steering has eight directions, diagonal speed equals straight speed, and speed changes at once with no run-up. Where figures touch the edge of the field they slide along it.
- Figures do not block each other. They overlap freely when neither is lunging.
- A press while the key is resting is ignored, and it is not remembered.
- A lunge goes in the last steered direction, which is fixed at the press. At the start each figure faces the other one. The middle of a figure stays 34 (A), 36 (B) or 20 (C) pixels inside the edge, also when it is thrown.
- "Touch" is measured from middle to middle, after both figures have moved in that step.
- The round starts for both at the same moment and ends at second 75 whatever happens.
- Before the round the first person steers and presses freely in the field with no score. The free side shows its keys. The first press of the action key by the second person starts the round, with no menu between.

## Pitch A. My Cork Now

**The one sentence.** "You are both sinking, there is one cork, and it is in the other boat."

**The verb.** Lunge at the cork and get away with it.

**The loop of 30 seconds.** Lunge and pull the cork out → a fountain bursts from the other boat and your own water sinks → the other one comes for it, and after 6 seconds it pops out anyway.

**The rule**

1. Field: y 170 to 590. Each player is a figure in a round tub with a hole, radius 34. Start at (320, 380) and (960, 380). The cork floats at (640, 380).
2. Each tub holds water from 0 to 100 and starts at 50. With the cork it sinks by 6 a second, without it rises by 6 a second. It stops at 0 and at 100. At 100 the tub sits on the bottom with the hat and the arms above the water, and it moves and acts as before.
3. Speed 240 a second, with the cork 215.
4. A press starts a lunge: 640 a second for 0.25 s, about 160 pixels. A lunge that hits nothing is followed by 0.9 s of drifting at 30% of the speed. The key works again 1.4 s after the press.
5. A floating cork is plugged only by a tub in its lunge whose middle comes within 52 of it. Steering over it does nothing. When both reach it in the same step the nearer one gets it, and at the same distance chance decides.
6. Lunging tub without the cork within 72 of the tub that has it: the cork changes over. The robbed tub is thrown 160 straight away from the robber and spins for 0.6 s at 40% of its speed; its key keeps working, so it can lunge out of the spin. For 0.8 s after a change or a plugging the cork cannot be pulled.
7. Lunging tub with the cork within 72 of the other: the other one is thrown 160 away, spins for 0.6 s and takes 6 water.
8. Both lunge and touch, and one of them has the cork: the cork flies 200 in a random direction (kept 60 inside the edge), both are pushed 60 apart and spin for 0.6 s. This comes before rule 6, also during the 0.8 s.
9. After a hit of rule 6 or 7 or a plugging, the lunge ends, there is no drift, and the key works again after 0.25 s. After rule 8 both drift as after a miss, and the key rests for the remainder of its 1.4 s.
10. One tub can keep the cork for 6 s. For the last 2 s the cork rattles, and a ring of bubbles shows where it will come up: a random place at least 260 from both tubs at the moment the ring appears, 60 inside the edge. At 6 s it pops out and floats there at once. When the cork changes over earlier, the ring goes and the 6 s start again.
11. At second 75 the tub with less water wins. At equal water the one that has the cork wins; with no cork plugged it is a draw.

**Product questions (hypotheses).** Why play: the theft is instantly visible and gets instant revenge. Why this over the alternatives: a tag game has a victim and a hunter; here one object saves one and sinks the other. Distinctive: one cork, two holes, a fountain that says who is losing.

**What a bystander sees in ten seconds.** Two people in bathtubs ram each other, and each time the fountain jumps from one tub to the other. **Who plays.** Two at one device.

| | Answer |
|---|---|
| N3 | Theme, 2: the cork in one hole, the open hole with its fountain. Act, 2: the lunge with its wake, the robbed tub that spins |
| Q1 | Second 3: both tubs spout, both race to one cork in the middle. Second 6: one tub is dry with the cork, the other spouts and chases it. Second 10: the cork has changed over or a ring of bubbles shows; the water lines in the two tubs differ |
| Q2 | Pulls the cork out of the other tub. "Give me my cork!" |
| Q3 | The hole that spouts, and stops at the instant the cork is in |
| Q4 | Two for steering, a tapped action key; no key is held for the action |
| Q5 | The lunge, from second 0 to second 75 |
| Q6 | The key rests for 37.7 s on average and 49.3 s at worst with "Act" (66% of the round), 71.8 s at 7.5 presses a second (96%). The longest rest is 1.4 s; at 7.5 presses a second counted as at most 2.33 s in the model, where two rests join. Steering works all the time |
| Q7 | The ring of bubbles, at least 260 pixels away from both, while both watch each other. It stands 2.0 s before the cork comes up. The call: "Red, bubbles by the left edge!" It names a place; leaving for it early gives up the chase |
| Q8 | One hat above the water, and beside it a dry tub with a waving owner and a cork |
| Loser's part (G-35) | Spouts and spins for 0.6 s, the key still lunges, everything works again after 0.6 s |
| Act for E2 | Pulling the cork: 6 seconds with it change the gap by up to 72 water |

**First playable.** Kept from the starter: scenes, languages, two sets of keys, clock, result. Replaced: `rules.js`, `tuning.js`, the content of `play-scene.js`. Two circles with a filling water line, one dot, one ring.

**Riskiest assumption.** Two people see at once who has the cork. Test of one hour: grey circles, five rounds, ask after each theft who has it.

## Pitch B. Half of Your Teapot

**The one sentence.** "Your teapot is falling apart, so get sticky, bump into the other one and wear what comes off."

**The verb.** Gather honey, then bump.

**The loop of 30 seconds.** Three drops → the lid rattles and the pot glows → bump: six pieces of the other pot jump over and stick to yours → you are dry again and the other one is gathering.

**The owner's trick (card G-15).** Drops 1, 2 and 3 make a bump worth 1, 2 and 6 pieces. Three single bumps bring 3 pieces, one prepared bump brings 6. The full preparation wins 88.0 : 12.0 against bumping at once, 83.0 : 15.5 against bumping after one drop and 62.0 : 33.5 after two.

**The rule**

1. Field: y 170 to 590. Two teapots on legs, radius 36, start at (340, 380) and (940, 380), speed 250.
2. Each pot starts with 12 pieces of china of its own colour and with visible gaps. The 24 pieces are all there are. The most pieces at second 75 win; 12 to 12 is a draw. A pot with 0 pieces is a handle on legs and plays on as before.
3. Five drops of honey lie on the table, each at a random place at least 150 from both pots and 40 inside the edge. A pot whose middle comes within 44 takes one, up to three; the nearer pot gets it, and at the same distance chance decides. A pot takes none during its bump. A new drop appears 1.0 s after one was taken.
4. With the third drop the lid rattles for 1.2 s. Until it stops, the pot counts as one with two drops. After that it glows and is ready.
5. A press starts a bump at 780 a second for 0.22, 0.26, 0.30 or 0.36 s with 0, 1, 2 or 3 working drops: about 172, 203, 234 or 281 pixels. The key works again 0.8 s after the press.
6. A bumping pot within 72 of the other one hits. 0, 1, 2 or 6 pieces come over and stick, at most as many as the other pot has. The bumper has 0 drops afterwards, and its bump ends.
7. The hit pot is thrown 180 straight away and wobbles for 0.7 s at half speed; its key works all the time. It cannot be hit for 1.2 s. It loses as many drops as the bumper had working. A pot with three drops loses none to a bump with fewer than three.
8. Both bump and touch in the same step: both hits count with the drops both had before, the left one's pieces move over first, and both are thrown.
9. A bump that hits nothing, or that meets a pot during its safe 1.2 s, costs one drop and 0.4 s at half speed. A third drop that is gathered again rattles for 1.2 s again.
10. After a hit the key of the bumper rests for the remainder of its 0.8 s, with no slow walk.

**Product questions (hypotheses).** Why play: the growing pot in two colours shows what you have taken. Why this over the alternatives: a ramming game takes points away; here the points are seen on the body of the winner. Distinctive: you put yourself together from the other player.

**What a bystander sees in ten seconds.** Two broken teapots run about for honey; one glows, bumps, and is suddenly half blue. **Who plays.** Two at one device.

| | Answer |
|---|---|
| N3 | Theme, 2: the gaps in the pots, the foreign pieces that fill them with a golden seam. Act, 2: the glowing pot, the pieces in flight |
| Q1 | Second 3: two pots with gaps run for golden drops. Second 6: one pot has bumped, and six pieces fly across. Second 10: a red pot wears blue pieces, the blue one is thin and rattles its lid |
| Q2 | Knocks six pieces off and wears them. "That's my spout!" |
| Q3 | A gap in the red pot, closed by a blue piece with a golden seam |
| Q4 | Two for steering, a tapped action key |
| Q5 | The bump with three drops, from about second 3 to second 75 |
| Q6 | The key rests for 16.5 s on average and 22.4 s at worst with "Act" (30% of the round). At 7.5 presses a second it rests all 75 s, in pieces of 0.8 s. The longest rest is 0.8 s |
| Q7 | The rattling lid of the other pot, while the eyes are on the next drop. From the third drop to the hit: 1.22 s in the fastest tenth, 1.32 s in the middle, 1.73 s in the slowest tenth. The call: "Blue, hot pot behind you!" Blue can run, or bump with fewer drops for two pieces. **In doubt**: the window may be short for a call and a press together |
| Q8 | A huge pot in two colours beside a handle on two legs |
| Loser's part (G-35) | Wobbles off with fewer pieces; the key still bumps during the 0.7 s |
| Act for E2 | The bump with three drops: a change of 12 in the gap |

**First playable.** Kept as in A. Two circles with 24 dots on them, five yellow dots, a ring that shows the rattle.

**Riskiest assumption.** Strangers understand that honey comes before the bump. Test of one hour: a cold start in grey, count the bumps with 0 drops in the first 20 seconds.

## Pitch C. Get Off My Lawn

**The one sentence.** "Rip a hole in the other one's lawn, and it grows back in the colour of its edge."

**The verb.** Run along the border and rip.

**The loop of 30 seconds.** Rip → the hole stands open for 1.4 s, and its edge shows which colour is ahead → it closes in your colour, or the other one rips the edge away first.

**The rule**

1. Field: y 180 to 580, x 80 to 1200: 28 columns and 10 rows of cells of 40 pixels, 280 in all, 140 for each player. The border at the start is at x 640, moved by +80, +80, −80, −80, 0, 0, +80, +80, −80, −80 in the rows from top to bottom.
2. Two gardeners, start at (480, 380) and (800, 380); speed 260 on every colour and across holes.
3. A press rips a hole. Its middle is 80 pixels ahead of the figure in the last steered direction, also when it lies outside the field. All cells whose middle is within 100 become open, about 20. The key works again 1.2 s after the press.
4. The other gardener within 100 of the middle of the hole at that instant is thrown out to 150 from its middle and tumbles for 0.9 s at 40% of the speed. The key works during the tumble. The one who ripped never falls.
5. A hole closes 1.4 s after it was ripped. The edge is every closed cell whose middle is more than 100 and at most 140 from the middle of the hole. The colour with more cells in the edge gets all cells of the hole. At equal numbers each cell keeps its former colour.
6. Open cells in the edge count for nobody. A cell that two holes contain belongs to the later one and closes with it.
7. The edge is counted at the moment of closing. While the hole is open its rim glows in the colour that is ahead. An open cell counts in the score with its former colour.
8. At second 75 the colour with more cells wins; holes still open count with their former colours. Equal numbers are a draw.

**Product questions (hypotheses).** Why play: one press changes a patch of the screen. Why this over the alternatives: in a colouring game you paint; here you break, and the surroundings decide. Distinctive: a hole whose result both can still turn.

**What a bystander sees in ten seconds.** Two gardeners tear holes in a two-coloured lawn, one is thrown out of a hole, and the hole closes in the other colour. **Who plays.** Two at one device.

N2 counts a closing that turns at least 8 cells, two fifths of a hole.

| | Answer |
|---|---|
| N3 | Theme, 2: a hole that closes from its edge, a patch that has just grown back in the other colour. Act, 2: a fresh rip, a gardener who tumbles |
| Q1 | Second 3: two gardeners at a jagged border, two open holes. Second 6: one hole has closed in red where blue was. Second 10: a red bay in the blue lawn, a new hole on its edge, blue tumbles |
| Q2 | Rips the ground away and it comes back in the other colour. "That was my grass!" |
| Q3 | The hole that closes from its edge |
| Q4 | Two for steering, a tapped action key |
| Q5 | The rip at a place where the own colour holds the edge, from second 0 to about second 73.6 |
| Q6 | The key rests for 59.2 s on average and 67.2 s at worst with "Act" (90% of the round), and nearly all 75 s at 7.5 presses a second, in pieces of 1.2 s. **In doubt** for the share; steering works all the time |
| Q7 | A hole behind a gardener who watches the own one. The last press that helps comes up to 1.4 s after the rip, less the way there. The call: "Red, hole top right!" Red can rip its edge or rip elsewhere. **In doubt**: 1.4 s is short for a call and a press |
| Q8 | A lawn nearly all red, with a blue gardener on the last blue patch |
| Loser's part (G-35) | Flies out of the hole and tumbles for 0.9 s; the key still rips |
| Act for E2 | A rip into a bay of the other colour, up to 20 cells and a change of 40 in the gap |

**First playable.** Kept as in A. A grid of 280 squares, two circles, holes in black.

**Riskiest assumption.** People see before the press which colour the hole will take. Test of one hour: show a hole ring ahead of the figure, ask before ten presses which colour comes.

## What the models decide, for the check

- A press or a turn that answers the other player comes 0.3 s late: the plans see the other figure as it was 18 steps before and carry its speed forward. The state of the cork, the drops and the lawn cells is seen without this delay and steers the figure at once; the check should delay it as well.
- "Stay behind" keeps its key still until the last 15 seconds, except while the round is level.
- "Act" in A: chases the tub with the cork and lunges at about 150 pixels; with the cork it flees, lunges at a near rival in half of the cases, and goes to the bubbles when they show.
- "Act" in B: takes drops while it keeps away from a pot that has some, goes for the other pot with three working drops, and bumps earlier when the other one has more drops and is within 200. In the last 3 s it bumps with any drop.
- "Act" in C: compares 40 places within 360 pixels every 0.3 s by the cells they would turn and by the holes of the other one that they would spoil.
- Errors of the hand: direction with a spread of 0.2 radians in A and 0.15 in B, distance with a spread of 25 and 20 pixels; in C a chance error in the value of a place.

## Recommendation

**Pitch B.** I expect the clearest answer to "what did you do to the other one": the winner wears it. The theme is on the body of both figures all the time, the owner's trick pays (88.0 : 12.0), its key rests least of the three, and I expect its last picture to be the easiest to draw from memory. Pitch A has the simplest rule, the most open end (384 of 1000) and is the fastest to build; its N2 of 91.5% has the least room. Pitch C is the most unusual one and asks the most of a stranger. The thing to check with your own hands in B: does gathering three drops feel like a plan or like a chore?

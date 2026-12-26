# Three pitches for "Transmission"

Rehearsal 2. All three are for two people at one device, player 1 on W A S D with Space and player 2 on the arrow keys with Enter. Evidence class of every number: agent model, 200 rounds a cell, sides exchanged on every second round, unless the line says otherwise. No person has played any of this, and every statement about fun or understanding is a hypothesis. A pair such as "76.0 / 24.0" gives the rounds won and lost by the row, in percent; the rest are draws.

Commands, each from its folder under `models/`:

- `final/`: `node sneeze-chain.mjs '{"smallReach":90,"safeSeconds":1.2}' all counter320`, where `designer` in place of `counter320` takes "Walk in" as "Act" and `chain` in place of `all` measures the chain of early sneezes
- `check-2/`: `node measure.mjs '{"isEverySplashPoint":true}' '{}' sure-careful`
- `check-3/`: `node check.mjs '{"postGap":200,"slamSeconds":0.42,"catGap":240,"landRestSeconds":0.3}' '{}' crowd`

**Recommendation: "Bless You!".** Its key has an effect in all but 13.2% of the round, which is the best value of the three, its lead can turn late in 197 of 1000 rounds, and the act is a joke that a room reads without a word. It also carries one of the owner's rule tricks. Order: 1, 2, 3. Pitch 2 has the rule closest to the theme, and its key is without effect for 63.8% of the round. Pitch 3 has the best call from the room and asks for the most exact timing.

| | Limit | Bless You! | Who Put Me in Reverse? | Get Off My Line! |
|---|---|---|---|---|
| N1, Act against the stronger "Wait" | lead of 15 points | 76.0 / 24.0, lead 52.0 | 97.5 / 2.0, lead 95.5 | 92.0 / 6.0, lead 86.0 |
| N2, within 15 s | 90% of rounds | 100% | 100% | 92.0% |
| N3, theme and act at second 10 | 1 and 1 | 3 and 2 | 3 and 2 | 3 and 2 |
| E1 | every round ends by its clock | passed | passed | passed |
| E2, rounds turned by a press | 100 of 1000 | 197 | 109 | 130 |
| Q6, Act | none set | 13.2% | 63.8% | 59.1% |

---

## Pitch 1. Bless You!

**The one sentence.** "You both have a cold: save up one gigantic sneeze and blow it all into the other one."

- **Meaning of the theme**: social. A cold moves from one body to the other.
- **Who plays**: two at one device. Uses the owner's rule trick "stack, then strike" (G-15).
- **Verb**: breathe in and sneeze. The hands steer the figure all the time, and one finger holds the key down and lets it go.
- **Loop of 30 seconds**: keep away and hold the key, the head swells and the walk slows → come within reach, let go → the other one is blown over and five green germs fly across → the other one now holds them and is already breathing in.
- **First ten seconds for a bystander**: two people with red noses, heads that swell like balloons, a burst, and one of them rolls away covered in green dots.

### The rule in numbers

| Part | Value |
|---|---|
| Round | 75 s; the clock ends it, nothing else does |
| Field | 1000 × 520 world pixels with walls. The figures start 250 to each side of the middle, face each other, and pass through each other |
| Walk | 300 per second in eight directions; 170 per second while breathing in |
| Facing | The last walked direction. A figure that stands still keeps it |
| Germs | Each figure starts with 10, drawn as dots on its body. Every 5 s each figure grows 1 more |
| Breath | Starts with the key down, also during a tumble. Full after 2.5 s. A full breath can be held 1.5 s more and then bursts out by itself, also in a tumble |
| Sneeze | On letting go, in the facing direction, 30° to each side. Reach 90 at once, growing evenly to 280 with a full breath, measured from middle to middle. When both stand on one spot, it hits, and the other one flies in the facing direction of the sneezer |
| What moves | A full sneeze hands over 5 germs, every other one 1. A figure with fewer hands over what it has. A sneeze with no germ still blows the other one away and counts as a hit for the tie |
| Hit | The other one flies 160 away from the sneezer in 0.3 s, in a straight line, and stops at a wall without sliding. It tumbles for 0.8 s from the hit without steering |
| Protection | For 1.2 s from the hit it takes no further hit. In the last 0.4 s of it the figure can already walk, breathe in and sneeze. A sneeze at a protected figure is lost |
| Breath of the one who is hit | It stays in and goes on filling. A figure that tumbles can let it go, in the direction it faced before the hit |
| After a sneeze | The key rests 0.8 s; walking goes on. A key held through the rest starts the breath when the rest ends |
| Both in the same moment | Both sneezes count: the germs cross and both figures fly. The model has no case of its own for this and takes the two in a random order within a step of 1/30 s |
| Opening | The key works from 0.7 s |
| Winner | Fewer germs at the bell. With equal germs the one who landed the last sneeze wins. With equal germs and no hit it is a draw |

### Numbers

"Act" stays 320 away until its breath is full, begins a breath only while the other one is empty or more than 420 away, leaves when the other one is nearly full, then walks in and lets go. The stronger "Wait" answers each breath of the other one with one breath.

| | Measured | Limit |
|---|---|---|
| N1 against "never" | 100.0 / 0.0 | lead of 15 points |
| N1 against "answer", the stronger "Wait" | 76.0 / 24.0 | lead of 15 points |
| N2, a full sneeze that hits | 100% of rounds within 15 s; 14.1 times a round; first at 3.7 s | 90% |
| N3 | Theme: the germs in the air, the dots on each body, the red noses. Act: the swollen head, the figure that rolls | at least 1 and 1 |
| Full preparation against a player who sneezes at once when close | 77.0 / 23.0; exchanged cell 73.0 / 27.0 | more rounds than the other |
| Longest time without a hit, mean | 14.6 s | none |

**Table for Q5**

| Row against | Act | Wait | Never presses | Stay behind |
|---|---|---|---|---|
| Act | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| Wait | 25.0 / 75.0 | 0.0 / 0.0 | 0.0 / 0.0 | 45.0 / 55.0 |
| Never presses | 0.0 / 100.0 | 0.0 / 0.0 | 0.0 / 0.0 | 0.0 / 99.5 |
| Stay behind | 0.0 / 100.0 | 54.0 / 46.0 | 99.5 / 0.0 | 44.0 / 56.0 |
| By the clock, 0.7 s, plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 0.8 s, plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 1.2 s (protection), plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 1.5 s, plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 2.5 s, plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 4 s, plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 5 s, plan b | 48.5 / 51.5 | 76.0 / 24.0 | 100.0 / 0.0 | 100.0 / 0.0 |

Plan b adds no press to this "Act", so its rows give no evidence on timing. Plan a wins 0.0 to 3.5% against "Act" in every row.

| Condition or check | Measured | Limit |
|---|---|---|
| 1. Act over Wait | lead of 52.0 | 15 points |
| 2. Two who wait have a winner in fewer rounds | 0% against 100% | 10 points fewer |
| 3. Stay behind against Act | 0.0, Act against itself 48.5 | less than 10 points above |
| 4. By the clock against Act | equal in each row | less than 10 points above |
| E1 | 19000 rounds of 190 pairs, with both plans of every clock row, end at 75 s with a winner or a draw | every round |
| E2 | 197 of 1000 rounds turned by a press | 100 |

**The same list with "Walk in" as "Act"**: walk at the rival all the time, breathe in at every chance, let go only with a full breath. It beats the "Act" above by 62.0 / 38.0. The stronger clock plan stands in each row.

| Row against | "Walk in" | "Answer" | Never presses | Stay behind |
|---|---|---|---|---|
| "Walk in" | 46.0 / 54.0 | 99.5 / 0.5 | 100.0 / 0.0 | 100.0 / 0.0 |
| "Answer" | 0.0 / 100.0 | 0.0 / 0.0 | 0.0 / 0.0 | 22.0 / 78.0 |
| Never presses | 0.0 / 100.0 | 0.0 / 0.0 | 0.0 / 0.0 | 0.0 / 92.0 |
| Stay behind | 0.0 / 100.0 | 78.0 / 22.0 | 97.0 / 0.0 | 52.5 / 47.5 |
| By the clock, 0.7 s and 0.8 s, plan b | 0.5 / 99.5 | 83.0 / 17.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 1.2 s, plan a | 0.0 / 100.0 | 0.0 / 100.0 | 88.5 / 0.0 | 46.0 / 47.5 |
| By the clock, 1.5 s, plan b | 0.5 / 99.5 | 83.0 / 17.0 | 100.0 / 0.0 | 100.0 / 0.0 |
| By the clock, 2.5 s, 4 s and 5 s, plan b, no press added | 46.0 / 54.0 | 99.5 / 0.5 | 100.0 / 0.0 | 100.0 / 0.0 |

| With "Walk in" as "Act" | Measured | Limit |
|---|---|---|
| Condition 1 and N1, against "answer" and against "never" | leads of 99.0 and 100.0 | 15 points |
| Condition 2 | 0% against 100% | 10 points fewer |
| Condition 3 | 0.0, Act against itself 46.0 | less than 10 points above |
| Condition 4 | highest row equal | less than 10 points above |
| N2 | 99.5% of rounds within 15 s; 24.9 times a round; first at 3.4 s | 90% |
| Full preparation against a player who sneezes at once | 100.0 / 0.0 | more rounds than the other |
| Q6 | 16.7 s, 22.2%, highest round 17.3 s | none |
| E1 | 19000 rounds of 190 pairs end at 75 s with a winner or a draw | every round |
| E2 | 157 of 1000 rounds turned by a press | 100 |

**The chain: a full sneeze that hits, then early sneezes for as long as they land.** The player walks in as above and knows where the other one comes to rest and when the protection ends; once the other one can walk, its place is seen late as usual. "From behind" chases only a figure that faces away.

| Chain against | "Act" | "Walk in" |
|---|---|---|
| Protection 1.2 s, chase in every case | 67.0 / 33.0; 0.71 early hits after a full one, longest 9 | 35.5 / 64.5; 0.33, longest 5 |
| Protection 1.2 s, only from behind | 64.0 / 36.0; 0.51, longest 10 | 42.5 / 57.5; 0.11, longest 3 |
| Protection 0.8 s, chase in every case | 54.5 / 45.5; 0.47, longest 8 | 36.0 / 64.0; 0.45, longest 8 |
| Protection 0.8 s, only from behind | 53.0 / 47.0; 0.33, longest 7 | 45.0 / 55.0; 0.17, longest 3 |
| Protection 1.2 s, chase with no delay at all, an upper bound | 99.0 / 1.0; 8.98, longest 51 | 53.0 / 47.0; 1.03, longest 18 |

With the chain as "Act" the conditions, E1, N2 (99.5%) and E2 (174) hold too. **Open point:** the chain pays against a player who keeps away and loses against one who walks in, and the length of the protection does not decide it. The grey-box has to show how many early sneezes in a row two people land.

**Several good plans.** Three ways of keeping a distance beat each other in a circle: walking straight in beats 320 (62.0 / 38.0), waiting at 380 for the other one's rest beats walking in (80.0 / 20.0), and 320 beats waiting at 380 (84.0 / 16.0). The four conditions also hold with each of the others as "Act"; the closest is condition 1 for a player who keeps 380 and breathes at every chance, with a lead of 22.0 in one cell and 11.0 in the exchanged one. A player who only dodges with a full breath wins 0.0% against "Act", and one who lands a single hit and then runs 21.5%. Of the full sneezes of "Act", 40.4% miss.

**Price by arithmetic (G-6, G-15).** Full: 5 germs in 3.3 s, 1.52 a second. At once: 1 germ in 1.2 s, because the protection lasts longer than the rest of the key, 0.83 a second, and it blows the other one away and spoils an aim. The reach of 90 is the price of the early sneeze: it has to be made almost at the body, deep inside the full reach of 280.

### Answers

- **Q1.** Second 3: two figures circle each other with swelling heads. Second 6: one rolls backwards with green dots flying into it. Second 10: the one with more dots swells again, and the other one runs in a curve.
- **Q2.** One blows a full cold into the other. The shout: "Yuck! Take it back!"
- **Q3.** The green dots that leave one body and land on the other.
- **Q4.** At most two for steering and one for the action.
- **Q5.** The full sneeze. It exists from second 3.2 to the end of the round.
- **Q6.** Act: 9.9 s, 13.2% of the round, highest round 12.3 s. Tapping 7.5 times a second: 59.2 s, 78.9%. The key works again after 0.8 s. The tumble does not count, because a key pressed in it starts a breath.
- **Q7, in doubt.** The room sees the other one's face turn from pink to purple in the last 1.5 s before the burst. The call: "Red, he's purple!" The last step or press that helps comes about 1 s after purple begins. Red can run, or walk in and sneeze first, and the better one changes with Red's own breath (G-22). The purple face is on the rival, where Red looks as well, so the room is hardly earlier than Red (G-20).
- **Q8.** One figure with a huge mouth, and one upside down covered in dots.
- **G-35, the loser.** Rolls over with the hat flying off; the key fills the next breath or lets one go during the roll; steering is back after 0.8 s.
- **G-30.** Before the second one comes, the first person walks about and sneezes at a pot plant, with no points and no loss. The press of the second one starts the round.
- **The act for E2.** A full sneeze that lands in the last ten seconds: it moves the difference by 10.

### Product questions, as hypotheses

- Why play: the pleasure of holding back until the big one.
- Why this one: the points are a disgusting thing that you hand to a friend, and what I lose you have.
- Distinctive: the score is worn on the body and changes owner.

### First playable in `templates/game-starter/`

Replaced: `rules.js`, `tuning.js`, `bots.js`, `scenes/play-scene.js`, the texts. The dash gives way to hold and release, so the release of the key is read as well. Kept: steering, two players, title, pause, result, languages, sound layer.

**Riskiest assumption.** That a person sees that the other one's breath is nearly full and walks away in time. Test of one hour: a grey-box with two figures whose heads grow; two people play five rounds, and the share of full sneezes that miss is counted. Between 25% and 67% keeps the duel open.

**What the model assumes about hands**: the place and breath of the other one are seen 0.20 to 0.35 s late, a decision comes every 0.07 to 0.15 s, and a player leaves from 0.6 s before the other one's breath is full, inside its reach plus 60.

---

## Pitch 2. Who Put Me in Reverse?

**The one sentence.** "Two cars that can't stop share one lever that turns them both around: pull it when your friend has the pond behind."

- **Meaning of the theme**: the object. One gearbox for two cars, with one reverse gear in it.
- **Who plays**: two at one device. Starts from outside what the owner has asked for.
- **Verb**: steer, and pull the lever. The hands turn left and right without pause, and the finger waits for the moment.
- **Loop of 30 seconds**: drive for a duck near the water, because a pull costs a duck → see the other car with its back to the pond, pull → both cars jerk, one splashes → it is back in the middle after 1.2 s, and the next duck lies at the water again.
- **First ten seconds for a bystander**: two little cars circle on a round island, a big lever in the middle snaps over, both cars turn their direction at once, and one of them flies into the pond.

### The rule in numbers

| Part | Value |
|---|---|
| Round | 75 s; the clock ends it. The last step counts, and a car still inside the circle then gives nothing |
| Island | A circle with a radius of 280 world pixels, water all round. The lever stands in the middle as a picture; cars drive over its foot |
| Cars | Always move at 260 per second, forward or in reverse. The left and right keys turn the car's nose at 3.6 radians per second, in reverse as well. Up and down do nothing |
| Start | 130 to each side of the middle, noses at a right angle to the line between them, one up and one down. The left car is in forward and the right car in reverse |
| The one reverse gear | At every moment one car is in forward and the other in reverse. A press of either key exchanges the two at once, also for a car in the water |
| Rest | After a press the key of that player rests 0.5 s. A press during the rest is lost. The other key is free, so a pull can be pulled back |
| Price | Every pull costs one duck from the puller's roof, from the water too, and counts for the tie. With an empty roof the key leaves the gears alone; the car quacks |
| Ducks on the roof | Each car starts with 3 and carries at most 3 |
| Duck on the island | One at a time, at a random place between 55% and 85% of the radius, also under a car. A car whose middle comes within 44 takes it, also with a full roof and also in the step in which it leaves the circle. The first can be taken from second 0; each next one shows at once at its new place and can be taken after 1.5 s |
| The lever glows | For 1.5 s after every pull, as a picture that shows who pulled. A further pull starts the 1.5 s again |
| Splash | A car whose middle leaves the circle gives the other player 1 point, at any moment and whoever pulled |
| After a splash | 1.2 s in the water, then back in the middle with the nose in a random direction, in the gear that the lever shows. The ducks stay on the roof. An empty roof gets 1 duck at the return, so in the water it has no pull |
| Two cars touch | They are pushed apart evenly to a distance of 44 and keep their directions. This can push a car into the water, which gives the point as well. A car returns to the middle also when the other one stands there, and the push applies at once. Two cars on exactly one spot are not pushed and part by their noses |
| Both in the water | Each splash counts by itself, so both players get their point |
| Both press in the same moment | Both presses count and both pay, so the gears stay as they were |
| Opening | The keys work from 0.7 s |
| Winner | More points at the end. With equal points the one who pulled more often wins; with equal pulls it is a draw |

### Numbers

"Act" drives for ducks and keeps room behind. It pulls when the rival would be in the water before being able to answer, or cannot be saved and has an empty roof; it checks that its own car survives the turn and a turn back, and it pulls back when its own car is lost otherwise. The stronger "Wait" stays in the middle and answers each pull with one pull after 0.28 to 0.48 s.

| | Measured | Limit |
|---|---|---|
| N1 against the stronger "Wait" | 97.5 / 2.0 | lead of 15 points |
| N2, a splash within 1.5 s of the rival's pull | 100% of rounds within 15 s; 22.5 times a round; first at 2.2 s in the middle round | 90% |
| N3 | Theme: the one lever, the shaft drawn from it to each car, the arrow on each roof that turns round. Act: the car that goes backwards, the splash | at least 1 and 1 |
| Mean result of Act against Act | 12.6 to 10.2 | |

**Table for Q5**

| Row against | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.5 / 49.5 | 97.5 / 2.0 | 92.5 / 7.0 |
| Wait | 4.5 / 95.5 | 0 / 0, all draws | 38.0 / 51.5 |
| Stay behind | 7.0 / 93.0 | 44.0 / 44.0 | 52.0 / 44.5 |
| By the clock, 0.5 s (rest), plan b | 54.0 / 45.0 | 99.0 / 0.5 | 95.5 / 4.5 |
| By the clock, 0.7 s (opening), plan b | 54.0 / 45.0 | 99.0 / 0.5 | 95.5 / 4.5 |
| By the clock, 1.2 s (splash), plan b | 48.5 / 51.5 | 98.5 / 1.0 | 93.0 / 6.5 |
| By the clock, 1.5 s (glow, next duck), plan b | 52.5 / 45.5 | 99.5 / 0.5 | 91.5 / 7.5 |
| By the clock, 5.6 s (one duck), plan b | 48.5 / 50.5 | 98.0 / 1.5 | 90.5 / 8.0 |
| By the clock, 16.8 s (whole roof), plan b | 49.5 / 49.5 | 97.5 / 2.0 | 92.5 / 7.0 |

The row of 16.8 s changes no round, so it gives no evidence on timing. Plan a wins at most 16.5% against "Act".

| Condition or check | Measured | Limit |
|---|---|---|
| 1. Act over Wait | lead of 95.5 | 15 points |
| 2. Two who wait have a winner in fewer rounds | 0% against 99% | 10 points fewer |
| 3. Stay behind against Act | 7.0, Act against itself 49.5 | less than 10 points above |
| 4. By the clock against Act | highest row 54.0, 4.5 above | less than 10 points above |
| E1 | Every round of every pair ends at 75.0 s with a winner or a draw | every round |
| E2 | 109 of 1000 rounds turned by a press | 100; the value lies close to it |

| Further plan against Act | Won / lost |
|---|---|
| Drives into the pond on purpose for its duck | 17.0 / 82.5 |
| Pulls only with a full roof | 1.0 / 99.0 |
| 7.5 presses a second | 5.5 / 94.0 |
| Pulls back 0.28 s after every pull, while Act expects 0.38 s | 68.0 / 25.0 |
| The same, while Act expects 0.28 s | 8.5 / 91.0 |

The last two rows are an open point for play: each person has to learn how fast the other one is.

**Price by arithmetic (G-6).** One pull costs one duck, and one duck lies 42 to 126 from the water. A good pull gives 1 point, a bad one gives the rival 1. A splash costs 1 point and brings at most 1 duck, so diving for ducks does not pay.

### Answers

- **Q1.** Second 3: two cars curve in opposite directions, and one arrow points backwards. Second 6: the lever has snapped over and one car is in the pond. Second 10: both chase a duck at the edge, one of them tail first.
- **Q2.** One pulls the lever while the other one has the water at the back. The shout: "I was going FORWARD!"
- **Q3.** The lever in the middle that turns both arrows at once.
- **Q4.** One for steering and one for the action.
- **Q5.** The pull while the rival's car would reach the water before its driver can answer. It exists from second 0.7 to the end.
- **Q6, in doubt.** Act: 47.8 s, 63.8% of the round, highest round 57.3 s; the longest stretch is 7.3 s on average and 14.3 s at most. At 7.5 presses a second: 73.3 s, 97.7%. The key works again 0.5 s after a pull, and with an empty roof at the next duck or after a splash. Steering works all the time outside the water.
- **Q7, in doubt.** The player watches the duck in front, and the water lies behind the car. The call: "Red, behind you!" By arithmetic the room has 0.4 to 0.9 s, the time in which Red turns away, which is short for a call (G-21). Red can steer, pull first or pull back, so the call is no order (G-22). The share of rounds that a call turns: not measured.
- **Q8.** Two cars, one lever, one of them with its wheels up in the water and a duck on it.
- **G-35, the loser.** The car bobs in the water with the wheels turning; with a duck on the roof the key still pulls the lever, so the loser can take the other one along, and with an empty roof it quacks. Driving is back after 1.2 s.
- **G-30.** Before the second one comes, the first person drives and can pull the lever, with an empty car on the other end that jerks along; no points and no loss. The press of the second one starts the round.
- **The act for E2.** A pull in the last ten seconds that ends in a splash: 1 point.

### Product questions, as hypotheses

- Why play: one press ruins two plans, and one of them is yours.
- Why this one: a driving game in which the other person has your gear in the hand.
- Distinctive: no press ever touches only one car.

### First playable in `templates/game-starter/`

Replaced: `rules.js`, `tuning.js`, `bots.js`, `scenes/play-scene.js`, the texts. Steering uses only left and right of the starter's keys; touch steers by the side of the pull. Kept: the action key, two players, title, pause, result, languages, sound layer.

**Riskiest assumption.** That a stranger can steer a car whose left and right belong to the car, and in reverse as well. Test of one hour: grey-box with two triangles; two people who have not seen it play three rounds. It holds when each of them takes a duck in round one and, by round two, says whose pull caused a splash. The same hour shows whether an empty roof sends a player hunting or leaves the player waiting for the key.

**What the model assumes about hands**: a driver answers the rival's pull after 0.28 to 0.48 s.

---

## Pitch 3. Get Off My Line!

**The one sentence.** "Two cats on one washing line: jump, and your landing runs down the line, throws the other cat off, and comes back for you."

- **Meaning of the theme**: technical. A pulse on a line and its echo from the end.
- **Who plays**: two at one device. Also from outside what the owner has asked for.
- **Verb**: hop. One key jumps over what comes and sends the next one.
- **Loop of 30 seconds**: hop and land → a bump in your colour runs to the other cat and passes under it → it turns at the post behind that cat and comes again from the back → the cat is tossed, or it has hopped twice, and then the bump comes home to you.
- **First ten seconds for a bystander**: two cats on a rope between two houses, a hump races along the rope, one cat flies up and hangs by one paw.

### The rule in numbers

| Part | Value |
|---|---|
| Round | 60 s; the clock ends it. Bumps still on the line then give nothing |
| Line | 1000 world pixels between two posts. The cats start 250 to each side of the middle |
| Where a cat can stand | From 200 to 800. A peg on the line shows each end of the walk |
| Walk | 160 per second to the left and right, also in the air |
| Distance | The cats stay at least 240 apart and push each other evenly. A cat pushed against the end of its walk stops, and the other one is held at 240 |
| Hop | Always 0.42 s in the air. A press in the air does nothing. A key held down counts as one press |
| Landing | Sends one bump towards the other cat, at 560 per second, from the place of landing. The key rests 0.3 s after it. While the cat's own bump is still on the line, a landing sends none |
| The bump | Never touches its sender on the way out. Runs to the post behind the other cat, turns once, runs back and ends at the sender's own post. Two bumps pass through each other. It keeps the colour of its sender after the turn |
| Toss | A bump that reaches a standing cat tosses it and is used up. A cat in the air lets it pass. A bump that arrives in the step of a landing tosses the cat |
| Two at once | When two bumps reach a cat in the same step, the older one tosses and the other passes. When both cats are tossed in the same step, both tosses score |
| Points | A toss by your bump gives you 2. A cat tossed by its own bump gives the other one 1 |
| Hanging | The cat hangs for 1.2 s at the place of the toss, cannot walk, and keeps the distance to the other one. From 0.5 s on a press swings it up at once; this landing sends a bump unless its own is still on the line. Without a press it climbs up after 1.2 s and sends none. Bumps pass a hanging cat |
| Protection | 0.6 s after coming back up. It runs together with the rest of the key |
| Opening | The keys work from 0.7 s |
| Winner | More points at the end; equal points are a draw |

At 200 from the post the bump and its echo arrive 0.71 s apart, so one hop never clears both. With 240 between the cats a bump needs 0.43 s from cat to cat.

### Numbers

"Act" hops over what it sees, always walks up to the rival, and lands an attack when nothing arrives within 1 s and its bump follows another one by 0.28 to 0.70 s, or when the line is quiet. The stronger "Wait" answers each press with one hop at the right moment.

| | Measured | Limit |
|---|---|---|
| N1 against "never" | 100 / 0 | lead of 15 points |
| N1 against "answer", the stronger "Wait" | 92.0 / 6.0 | lead of 15 points |
| N2, a toss by the rival's bump | 92.0% of rounds within 15 s; 16.1 times a round; first at 5.6 s in the middle round | 90% |
| N3 | Theme: the bump on its way, its return from the post, the line that joins the two. Act: the cat in the air, the cat that hangs by a paw | at least 1 and 1 |

**Table for Q5**

| Row against | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 41.5 / 54.5 | 92.0 / 6.0 | 86.5 / 12.5 |
| Wait | 9.0 / 88.5 | 0 / 0 | 19.5 / 67.0 |
| Stay behind | 14.0 / 81.5 | 65.5 / 20.5 | 37.5 / 39.0 |
| By the clock, 0.1 s, plan b | 12.0 / 86.0 | 50.0 / 48.0 | 46.0 / 46.5 |
| By the clock, 0.15 s, plan b | 12.0 / 86.0 | 50.0 / 48.0 | 46.0 / 46.5 |
| By the clock, 0.3 s (rest), plan b | 11.5 / 86.5 | 50.0 / 48.0 | 46.5 / 46.0 |
| By the clock, 0.42 s (hop), plan b | 1.5 / 98.0 | 21.5 / 75.5 | 18.0 / 77.0 |
| By the clock, 0.5 s (first press while hanging), plan b | 3.5 / 96.0 | 20.5 / 76.5 | 25.0 / 70.0 |
| By the clock, 0.6 s (protection), plan b | 2.5 / 97.0 | 22.0 / 76.0 | 23.0 / 72.5 |
| By the clock, 0.7 s (opening, echo at 200 from the post), plan b | 9.5 / 89.5 | 41.0 / 51.0 | 28.5 / 63.5 |
| By the clock, 1.2 s (hanging), plan b | 8.5 / 89.0 | 63.0 / 31.5 | 48.5 / 40.5 |
| By the clock, 1.4 s (echo near the middle), plan b | 49.0 / 48.0 | 92.0 / 4.5 | 86.5 / 12.0 |
| By the clock, 2.9 s (longest way of the own bump), plan b | 41.5 / 54.5 | 93.5 / 5.5 | 86.5 / 12.5 |

The row of 2.9 s adds no press against "Act", so it gives no evidence on timing. Plan a wins at most 0.5% against "Act".

| Condition or check | Measured | Limit |
|---|---|---|
| 1. Act over Wait | lead of 86.0 | 15 points |
| 2. Two who wait have a winner in fewer rounds | 0% against 96.0% | 10 points fewer |
| 3. Stay behind against Act | 14.0, Act against itself 41.5 and 54.5 | less than 10 points above |
| 4. By the clock against Act | highest row 49.0, 1.0 above the mean of Act against itself | less than 10 points above |
| E1 | 30000 rounds of 300 pairs, with both plans of every clock row, end at 60 s with a winner or a draw | every round |
| E2 | 130 of 1000 rounds turned by a press | 100 |

| Further plan against Act | Won / lost |
|---|---|
| Only hops over what comes | 9.5 / 88.0 |
| Stands at the end of the walk | 23.0 / 75.5 |
| Attacks at every chance | 3.5 / 96.5 |
| 7.5 presses a second | 0 / 99.0 |

With weaker hands (a hop that starts 0.1 to 0.3 s before arrival, 85% of bumps seen from the front and 70% from behind) "Act" beats "Wait" by 93.5 / 5.5, N2 reads 99.0% and E2 128. The row of 1.4 s then wins 59.0 / 34.5, about 12 points above "Act" against itself and over the limit of condition 4; it is an "Act" that attacks more often.

**Price by arithmetic (G-6).** A landing gives at most 2 points and risks 1 by its own echo and 2 by a bump that arrives during the rest. A hop to escape also sends a bump, so attack and defence are one press.

### Answers

- **Q1.** Second 3: a red hump runs along the line towards the blue cat. Second 6: a cat hangs by one paw. Second 10: a red and a blue hump cross in the middle, and both cats are in the air.
- **Q2.** One shakes the other off the line. The shout: "It came back!"
- **Q3.** The hump that runs down the line, turns at the post and returns in the same colour.
- **Q4.** One for steering and one for the action.
- **Q5.** The landing whose bump arrives close to another one, so that one hop does not clear both, made while pressing forward. It exists from second 0.7 to the end.
- **Q6.** Act: 35.4 s, 59.1% of the round, highest round 40.8 s, with every second in the air counted. At 7.5 presses a second: 52.9 s, 88.1%. The key works again after 0.72 s at the latest.
- **Q7.** The player looks at the rival in front. The bump that has passed under the player turns at the post behind. The call: "Blue, behind you!" The echo returns 1.39 s after passing at 390 from the post and 0.71 s at the end of the walk, where it is short for a call (G-21). The last press that helps comes just before it arrives. The hop needs the player's own timing, so the call leaves the act open (G-20, G-22).
- **Q8.** A line with a hump in it, one cat flying and one cat grinning.
- **G-35, the loser.** Hangs by one paw with the legs kicking; from 0.5 s on the key swings the cat up, and that landing is a shot back.
- **G-30.** Before the second one comes, the first person hops and has to jump over the own echo, with no points and no loss. The press of the second one starts the round.
- **The act for E2.** A landing in the last ten seconds that tosses the rival: 2 points.

### Product questions, as hypotheses

- Why play: each attack comes home, so attack and danger are one press.
- Why this one: a duel in which the weapon is the floor of both.
- Distinctive: the danger that you sent yourself hits you from the back.

### First playable in `templates/game-starter/`

Replaced: `rules.js`, `tuning.js`, `bots.js`, `scenes/play-scene.js`, the texts. Steering uses left and right. Kept: the action key, two players, title, pause, result, languages, sound layer.

**Riskiest assumption.** That a stranger can time a hop of 0.42 s and sees the echo as the same bump. Test of one hour: grey-box with a line and two squares; two people play three rounds. It holds when each clears half of the bumps in round two and one of them hops over an echo on purpose. The same hour shows whether two people feel a contest of timing or of luck, because very small differences decide in the model.

**What the model assumes about hands**: a hop starts 0.13 to 0.27 s before the bump arrives. A bump from the front is noticed in 92 of 100 cases and one from behind in 80. A new bump is noticed 0.25 s after the hop that sends it has begun.

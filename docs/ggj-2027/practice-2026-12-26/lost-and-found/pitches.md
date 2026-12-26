# Lost and Found: three pitches

Every number comes from an agent model in `models/`: 200 rounds for each cell, starting sides exchanged on every second round, 1000 rounds for E2. Nobody has played these games. Time budget: 48 hours, first playable round within 135 minutes of the pick.

In the tables "50 : 45" reads: the row wins 50% of the rounds, the column 45%, the others are draws.

## Pitch 1. Trousers at Dawn

**The sentence**: "I hide your trousers while you hide mine, and then the light goes out."

**Meaning of the theme**: the object, a thing mislaid. **Origin**: the owner's rule trick G-13, one clock with two modes.

**Who plays**: two people at one device.

**The verb**: run and grab. In the light the hands carry the rival's clothes to far places; in the dark they run to the places the player remembers, and to the rival.

**The 30-second loop**: hide three garments (4 s) → the light goes out, find your own, throw away the rival's, pull the trousers off a rival who is dressed (5.5 s) → dawn shows both people in what they have on → hide again, in a better place. Three such cycles pass in about 30 seconds.

**What a bystander sees in ten seconds**: two people in underwear run through a bright bedroom with armfuls of clothes, the light goes out, two small circles of lamplight hurry through the dark, and the light returns on somebody with bare legs.

### The rule in numbers

| Part | Value |
|---|---|
| Room | 1280 × 720, start at (320, 360) and (960, 360) |
| Round | 66.5 s: 7 cycles of 4 s light and 5.5 s dark |
| Speed | 420 px/s in the light, 300 px/s in the dark |
| Light, press | Puts one garment of the rival down where the player stands: trousers, then boots, then hat. With no garment in hand, a press picks up a lying garment of the rival within 60 px |
| When the dark begins | Garments still in hand drop at the carrier's feet. Both people are surprised for 0.2 to 0.5 s; this takes the place of a running pause |
| Dark | Each player has a circle of light of radius 75 px; a garment inside either circle is visible to both |
| Dark, press | Does the one thing that is in reach (60 px), in this order: puts on an own lying garment; throws a lying garment of the rival; pulls one worn garment off the rival (trousers, then boots, then hat) and throws it |
| Every throw | 380 px, away from the rival |
| Every press | The player who pressed stands still for 0.5 s, also when nothing is in reach. The one who was pulled keeps steering and keeps the key |
| Dawn | Worn trousers 2 points, boots 1, hat 1; at the last dawn each counts double. Worn garments go back to the rival's hands, the others stay where they lie |

What the night uses from the day: the places. What the night gives the next day: a garment that was not found lies in full light for four seconds, so its owner sees it again.

By arithmetic (G-6): the mildest dark needs three presses, 1.5 s. The harshest leaves 4 s of running, 1200 px, about one crossing of the room, so three garments in three corners cannot all be found. In the light 2.5 s of running give 1050 px: two far places and one on the way.

### Numbers

| | Reached | Limit |
|---|---|---|
| N1 | "Act" 89.5 : 5.5 "Wait", lead 84 points | lead of 15 points |
| N2 | One second after the light went out, both pairs of trousers lie outside their owners' circles of light: within 15 s in 100% of rounds, 5.2 times a round, first at second 5 (median) | 90% within 15 s |
| N3 | At second 10. Theme 2: bare legs, a boot nobody found in full light. Act 1: the rival's arms full of the other one's clothes | one of each |
| Preparation | Three far hiding places 66.5 : 28.5 dropping everything at once | more rounds won |
| E1 | 36 ordered pairs of plans, 100 rounds each: longest round 66.5 s, each with a winner or a draw | ends at its clock or earlier |
| E2 | 199 of 1000 rounds turned by a press; 127 when the last dawn counts once | 100 of 1000 |

Throws in the dark: 6.3 a round, first at second 18 (median), within 15 s in 25% of rounds. 3.2 of them are garments pulled off the body, first at second 28 (median). "Undo" is left out of E1, because the points of a dawn cannot be taken back. In E2 a player who presses nothing in the last dark gets no points there, so every change counts as turned by a press.

With a weaker memory (error of 200 px) and slower answers (0.3 to 0.6 s): N1 90.5 : 6, N2 100%, E2 222, preparation 59 : 37.

### Table for Q5

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 50.5 : 45 | 89.5 : 5.5 | 76 : 16 |
| Wait | 2.5 : 95 | 0 : 0 | 32.5 : 37 |
| Stay behind | 17.5 : 75.5 | 34 : 41 | 36 : 34.5 |
| By the clock, every 0.5 s, plan a | 0 : 100 | 0 : 100 | 0.5 : 88 |
| By the clock, every 0.5 s, plan b | 0 : 100 | 0.5 : 99.5 | 11 : 81 |

- **"Act"**: in the light, carry each garment far from the rival and far from the rival's other garments; with two seconds left over, pick up a garment near its owner and hide it again. In the dark, go to the own garment with the most points for the way; throw a rival's garment when the rival is near it; when dressed, run to the rival and pull.
- **"Wait"**: answers each press with one press. A player who never presses loses 100 : 0.
- The rule holds one pause, 0.5 s, so there is one interval.

| Condition | Reached | Limit |
|---|---|---|
| 1. "Act" against "Wait" | lead 84 points | 15 points |
| 2. Two who act, two who wait: rounds won together | 95.5% and 0% | 10 points more |
| 3. "Stay behind" against "Act" | 17.5% | 50.5%, "Act" against itself |
| 4. "By the clock" against "Act" | 0% in both plans | 50.5%, "Act" against itself |

### Answers

- **Q1**: second 3: a bright bedroom, two people in underwear, each running with the other one's clothes. Second 6: dark, two circles of light. Second 10: light again, two people run, one in trousers, one with bare legs, and a boot that nobody found lies in full light.
- **Q2**: hides the other one's trousers before the light goes out. The shout: "Where are my trousers?!" Later in the round, after a pull: "Give those back!"
- **Q3**: the bare-legged person whose circle of light finds only floor.
- **Q4**: two for steering and one for the action.
- **Q5**: hiding far away, going to the own garments, then pulling. The act exists in all 66.5 s: 28 s of light and 38.5 s of dark, for a dressed player too.
- **Q6**: "Act": 15.6 s, 23% of the round. At 7.5 presses a second: 61.8 s, 93%. The key works again after 0.5 s each time.
- **Q7**: the rival's lamp comes nearer while the player looks at the floor: "Behind!", after the name of the figure in front. From half the room away the rival needs 1.9 s.
- **Q8**: one person runs off with the other one's trousers, who stands in underwear and a hat.

**The act for E2**: in the last dark, a garment put on, thrown away or pulled off the rival.

**The room's lead (G-20)**: eyes on the floor inside the own circle; the danger, the rival's lamp, comes from across the room. **The call (G-22)**: at "Behind!" the player still picks up while the rival is more than 210 px away, because 0.5 s of standing still gives the rival 150 px, and runs when the rival is closer.

**First and second person (G-30)**: the first person runs about and drops a pair of trousers, with no points. The press of the second one starts the first four seconds of light.

**The loser (G-35)**: after a pull the person hops on in underwear and the key works at once. At dawn the undressed person covers up with a cushion for two seconds, and the key puts down a garment in that time.

### Product questions (hypotheses)

- Why play: everybody knows the search for clothes in the dark, and here a friend is to blame.
- Why this one: the hiding place is made by the person beside you, seconds before you need it.
- Distinctive experience: remembering something you only half saw because you were busy with your own trick.

### First playable

Kept: steering, the two-player mode, the action key, round clock, title, pause and result scenes, sounds, languages, bots. Replaced: motes become six garments with an owner and a state; shades and lives leave; the dash becomes the press with its five results; a dark layer with two circles of light is added in `play-scene.js`; the score comes at dawn. Must: one bedroom, six garments, light and dark, throw and pull, points at dawn, restart. Cut first: furniture, the cushion, the double last dawn.

**Riskiest assumption**: a stranger sees within four seconds that the clothes in the hands belong to the other person. **One-hour test**: two people, each with a cloth in the waistband and two more garments in their own colour, a room with a light switch and two phone lamps: four seconds of hiding, five and a half of searching and pulling, four times. It holds when both search for their own colour in the first dark without being told.

## Pitch 2. Keep Your Head

**The sentence**: "I knock your head off and run away with it under my arm."

**Meaning of the theme**: the verb, to lose one's head and to find it again. **Origin**: card G-32, a mishap that both risk.

**Who plays**: two people at one device.

**The verb**: charge. The hands steer the whole time and press to lunge.

**The 30-second loop**: lunge → the head pops off, rolls and calls out → whoever touches it takes it: its owner puts it on, the thief carries it off and earns time → the headless one lunges at the thief, and it rolls again. A lunge that misses leaves the player slow and open. In the model somebody runs off with a head for a second or longer about every four seconds.

**What a bystander sees in ten seconds**: two people charge at each other, a head bounces across the floor, and a body without a head runs after somebody who has two.

### The rule in numbers

| Part | Value |
|---|---|
| Room | 1280 × 720, start at (200, 360) and (1080, 360) |
| Round | 75 s; the key works from 0.7 s on |
| Speed | 360 px/s; 320 px/s with the rival's head under the arm |
| Press | A lunge of 0.2 s at 1100 px/s (220 px). The key works again 0.9 s after the press |
| A lunge that hits nobody | After the lunge the player goes on at 120 px/s until 0.9 s after the press |
| A lunge that hits | Within 50 px: full speed again at once, and every head that the rival holds comes off, on the neck and under the arm. Two lunges at the same moment take off both |
| The one who was hit | Stumbles for 0.5 s at 160 px/s; cannot be hit for 1.2 s; the key keeps working |
| Direction in which a loose head leaves | From the place of the body that was hit. A head from the neck leaves along the lunge that hit; when two lunges hit in the same step of 1/60 s, each head leaves along the lunge of the other player. A head that was under the arm leaves along the same lunge, turned to either side by chance by 0.6 radians, about 34 degrees (standard deviation) |
| A loose head | Leaves at 750 px/s, slows down by a factor of e every 0.59 s, bounces off walls, and walks 160 px/s in the direction its owner steers |
| Taking a head | After 0.5 s of rolling, the closer body within 45 px takes it, also during a lunge; at the same distance the owner gets it. The owner puts it on and cannot be hit for 1.2 s |
| Points | One for each second with the rival's head under the arm; both score when each holds the other's head. More whole seconds win, the same number is a draw |

By arithmetic (G-6): lunging again and again covers (220 + 0.7 × 120) / 0.9 = 338 px/s, slower than a free runner with 360 and quicker than a thief with 320. On foot a chaser gains 40 px/s on a thief.

### Numbers

| | Reached | Limit |
|---|---|---|
| N1 | "Act" 70.0 : 27.5 "Wait", lead 42.5 points | lead of 15 points |
| N2 | A head is carried off for at least one second: within 15 s in 100% of rounds, 17.6 times a round, first at second 3.0 (median) | 90% within 15 s |
| N3 | Theme 1: a body with no head. Act 1: the thief with two heads | one of each |
| E1 | 45 pairs of plans, 100 rounds each, standing still included: longest round 75.0 s | ends at its clock or earlier |
| E2 | 112 of 1000 rounds turned by a press | 100 of 1000 |

Both heads come off at the same instant 1.9 times a round, within 15 s in 27% of rounds.

### Table for Q5

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| Wait | 25.5 : 68.5 | 0 : 0 | 37.5 : 52.5 |
| Stay behind | 15.5 : 80.0 | 56.0 : 35.5 | 47.5 : 42.5 |
| By the clock, every 0.2 s, plan b (plan a against "Act": 7.0) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| By the clock, every 0.5 s, plan b (plan a: 7.5) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| By the clock, every 0.7 s, plan b (plan a: 4.0) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| By the clock, every 0.9 s, plan b (plan a: 4.5) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |
| By the clock, every 1.2 s, plan b (plan a: 8.5) | 49.5 : 48.0 | 70.0 : 27.5 | 81.0 : 17.0 |

- **"Act"**: run to the place where a loose head will be on arrival. When the rival reaches it first and is within 330 px, strike the rival. Lunge towards every goal more than 60 px away, also in flight. Keep the key back when the rival can be hit soon (within 420 px), and lunge from 200 px.
- **"Wait"**: steers as "Act" and answers each press with one press. Four other waiting plans win 0%.
- **"Stay behind"**: keeps at most one second behind level until 15 seconds before the end, then plays "Act".
- **"By the clock"**: plan b gives the same rounds as "Act", which already lunges whenever nothing is lost by it. A player who presses 7.5 times a second wins 10.0% against 86.5%.

| Condition | Reached | Limit |
|---|---|---|
| 1. "Act" against "Wait" | lead 42.5 points | 15 points |
| 2. Two who act, two who wait: rounds won together | 97.5% and 0% | 10 points more |
| 3. "Stay behind" against "Act" | 15.5% | 49.5%, "Act" against itself |
| 4. "By the clock" against "Act" | 49.5% in each row | 49.5%, "Act" against itself |

### Answers

- **Q1**: second 3: two bodies have met and one runs off with a head. Second 6: a headless body chases a thief with two heads. Second 10: the thief with two heads runs along the wall, the headless body behind.
- **Q2**: knocks the head off and carries it away. The shout: "Give me back my head!"
- **Q3**: a head that walks about while its body gropes for it.
- **Q4**: two for steering and one for the action.
- **Q5**: the lunge, from 0.7 s to the last second. It takes a head from the neck and wins one back from the thief's arm.
- **Q6**: "Act": 58.0 s, 77% of the round. At 7.5 presses a second: 70.7 s, 94%. The key works again 0.9 s after a lunge at the latest, also without a head, and steering works throughout.
- **Q7**: the room sees the rival coming while the player looks at the rolling head: "Behind!" A rival 640 px away is in reach of a lunge after about 1.0 s.
- **Q8**: a headless body with stretched arms behind a runner with a head on the neck and one under the arm.

**The act for E2**: the lunge that knocks the own head out of the thief's arm or takes the leader's head.

**The room's lead (G-20)**: eyes on the loose head; the danger is the rival's run from the other side. When both run for the same head, the rival arrives at the watched spot and the room has no lead. **The call (G-22)**: at "Behind!" the player runs on when the head is closer than the rival, and turns to lunge when the rival is closer; the lunge has to hit.

**First and second person (G-30)**: the first person lunges at a coat stand with a pumpkin on top and knocks it off, with no points. The press of the second one starts the round.

**The loser (G-35)**: the body stumbles with its arms out while the head complains and walks along with the steering; the key lunges at once unless its own pause runs. At the end the loser's head sits under the winner's arm, and the key makes it stick out its tongue.

**Texts**: the Japanese and Chinese titles leave out the idioms for losing one's head.

### Product questions (hypotheses)

- Why play: the act is rude, harmless and understood at a glance.
- Why this one: losing the head gives the player two bodies to steer and a reason to charge.
- Distinctive experience: you steer yourself in two pieces, and your own head runs away from you when you chase it, until a wall holds it.

### First playable

Kept: steering, two-player mode, the dash with its speed, pause and trail (values near the starter's), opening seconds, round clock, all scenes, sounds, languages, bots. Replaced: motes become two heads with the states neck, loose and arm; shades and lives leave; a missed dash is followed by slow steps; the score counts seconds of carrying. Must: two bodies, two heads, lunge, slow steps after a miss, take, carry, points, restart. Cut first: the coat stand, the voices of the heads, the tongue.

**Riskiest assumption**: a player without a head still knows which body and which head are the own ones. **One-hour test**: two circles and two smaller circles in the starter, same colour for each pair, and two people who have heard no rule. It holds when each headless player runs for the own head within two seconds in four of five cases.

## Pitch 3. Mind the Glasses

**The sentence**: "You are a pair of glasses. He cannot see without you, so you call him, and he nearly treads on you."

**Meaning of the theme**: the social one, the reunion, told by the one who is lost. **Origin**: outside what the owner has asked for: silent film comedy and a thing as the hero.

**Who plays**: one person. The man is the danger.

**The verb**: flash and hop aside. The hands steer the glasses and press to catch the light: "here I am".

**The 30-second loop**: flash → the man turns and hurries to the spot → hop out from under his shoes, flash again to lead him → slip under his hands → he puts you on and beams → leap off his nose in a direction of your choice, or be sneezed away → his steps come quicker. In the model this takes about three and a half seconds each time, and each reunion adds a mark to a row that stands beside the row of the best earlier round.

**What a bystander sees in ten seconds**: a huge man with narrowed eyes feels his way through a room, a tiny pair of glasses winks at him, and his shoe comes down beside it.

### The rule in numbers

| Part | Value |
|---|---|
| Room | 1280 × 720, glasses at (900, 420), man at (250, 300) |
| Round | Always 60 s |
| Glasses | 260 px/s |
| Press, pause | A flash, every time, with a pause of 0.6 s |
| Press while he walks | The newest flash is his goal, and he hurries: with no shadow on the floor, the next one appears at once |
| Press while he kneels | Within 150 px of him his hands go to the flash and he kneels for 1.1 s again; the 0.3 s before his hands find start again too. Farther away, he gets up and walks to the flash |
| Press on his nose | From 0.3 s on, the glasses leap 620 px in the direction the player steers |
| The man without a flash | Walks to a place chosen by chance |
| His steps | 150 px, one every 0.65 s; 5% quicker after each reunion, at the quickest 0.55 s, reached after four; each lands off its line by 55 px (standard deviation) |
| Shadow of the shoe | On the floor 0.55 s before the step |
| Shoe | Radius 70 px. Under it the glasses crack and one mark is taken away; the lowest count is zero. They cannot crack again for 1 s |
| His hands | Within 90 px of the place he kneels for 1.1 s; after the first 0.3 s, glasses within 65 px of the place are found |
| Reunion | One mark. With no press he sneezes the glasses 620 px away after 1.5 s, in a direction chosen by chance |
| A flight | Takes 0 s: the glasses are at the landing place in the next step of the model. Steering works from there at once, the key when its pause of 0.6 s is over (after a sneeze at once). For 0.6 s after the landing the glasses cannot crack; the picture of the flight is a trail drawn during that time |
| A flight that meets a wall | Every leap and sneeze ends exactly 620 px from the man and at least 60 px from each wall. A direction that would end outside turns to the nearest one that ends inside |
| A won round | More marks than the player's best earlier round |
| The first round | Neither won nor lost: its row becomes the row to beat |
| As many marks as the best round | A draw; the row to beat stays |

The price of a press is the hurried step: whoever presses at every chance brings the shoe down on the glasses and pays with marks. One mark is about 3.6 s of play (60 s for 16.6 marks). By arithmetic (G-6): a person who answers the shadow after 0.25 s moves 78 px, and the shoe has a radius of 70 px.

### Numbers

For one person the two results of the same round are compared: more marks against fewer. The man's targets, steps and sneezes are the same for both; the errors of the player's hand differ.

| | Reached | Limit |
|---|---|---|
| N1 | "Act" 100 : 0 "Wait"; mean marks 16.6 and 6.3 | lead of 15 points |
| N2 | The shoe comes down with less than 50 px between its edge and the glasses' centre and does not crack them: within 15 s in 96.5% of rounds, 10.6 times a round, first at second 4.4 (median) | 90% within 15 s |
| N3 | Theme 2: the hands that feel over the floor, the winking glasses. Act 2: the shadow of the shoe, the print beside the glasses | one of each |
| Preparation | Does not apply: the pitch promises no big act after a preparation | |
| E1 | Each plan alone, 100 rounds, a player who presses and steers nothing included: every round lasts 60.0 s and gives a number of marks | ends at its clock or earlier |
| E2 | Does not apply to a rival, because one person plays. Against an own earlier round with the same chance events: 121 of 1000 rounds turned by a press | 100 of 1000 |

A real earlier round has other chance events, so the figure for E2 describes how open the end is.

"Act" gets 0.1 cracks and 16.7 reunions a round. With an answer after 0.4 s: 1.1 cracks, 15.8 marks, N2 93.5%, and 7.5 presses a second lose 1.5 : 96.5 in plan a and 17.5 : 68 in plan b. Strangers may crack often; the marks that a crack takes are the first value to tune after a person has played.

### Table for Q5

| | Act | Wait |
|---|---|---|
| Act | 46.5 : 32.5 | 100 : 0 |
| Wait | 0 : 100 | the same round |
| Late | 0 : 100 | 10 : 80.5 |
| Leap into the corner, stand aside | 25.5 : 47 | 100 : 0 |
| Leap into the corner, stay at the flash | 2 : 88 | 100 : 0 |

| By the clock, against "Act" | Plan a | Plan b |
|---|---|---|
| Every 0.13 s (7.5 presses a second) | 0 : 99 | 14 : 67 |
| Pause of the flash and protection after a flight, 0.6 s | 0.5 : 97.5 | 16.5 : 63 |
| Step, 0.65 s | 0.5 : 98 | 19 : 61 |
| Shadow and quickest step, 0.55 s | 0 : 98 | 18 : 63.5 |
| Until his hands find, and until the leap, 0.3 s | 1.5 : 94 | 14 : 67 |
| Kneeling, 1.1 s | 0 : 99.5 | 35 : 34 |
| On the nose, 1.5 s | 0.5 : 98.5 | 43 : 30 |
| Protection after a crack, 1 s | 1 : 94.5 | 38 : 42 |
| Growth, one step, 3.5 s | 0 : 100 | 46.5 : 32.5 |
| Growth, whole, 14.1 s | 0 : 100 | 46.5 : 32.5 |

7.5 presses a second, plan a, end with 11.1 marks against 16.6. "Leap into the corner" ends with 16.1 marks and 0.2 cracks when it stands aside, and with 14.1 marks and 0.6 cracks when it stays.

- **"Act"**: approach him to 420 px and flash; wait 110 px beside the end of his way; go under his hands when he kneels. Flash again when the new place is at least 110 px closer to him, or after 1.5 s with no flash, while he is more than 240 px away. Leap as soon as the hand can, in any direction, because every flight is equally long.
- **"Leap into the corner"**: leaps towards the nearest corner the moment the key works and flashes again as soon as the pause is over.
- **"Wait"**: never presses, dodges, and runs to the place where he kneels by chance.
- **"Late"**: dodges for 45 s and plays "Act" for the last 15 s. It takes the place of "Stay behind", which does not apply: one person has nobody to trail, and no rule helps a trailing player.

| Condition | Reached | Limit |
|---|---|---|
| 1. "Act" against "Wait" | lead 100 points | 15 points |
| 2. Two who wait against two who act | Does not apply to pairs, because one person plays. Mean marks: "Act" 16.6, "Wait" 6.3 | "Act" higher |
| 3. "Stay behind" | Does not apply, for the reason above. "Late" against "Act": 0% | 46.5%, "Act" against itself |
| 4. "By the clock" against "Act" | highest row 46.5% | 46.5%, "Act" against itself |

### Answers

- **Q1**: second 3: the man kneels where the glasses winked and feels over the floor. Second 6: his shoe comes down beside them. Second 10: he hurries towards the next wink.
- **Q2**: the man, who takes the place of the other player, puts his shoe down where he was called. The player's shout: "Mind your feet!"
- **Q3**: the hands that search a hand's breadth away from the glasses.
- **Q4**: two for steering and one for the action.
- **Q5**: the flash, whose newest place is his goal, and the leap from his nose, from second 0.5 to the end.
- **Q6**: "Act": 31.2 s, 52.1% of the round. At 7.5 presses a second: 54.2 s, 90.4%. The key works again at most 0.9 s after a press or a reunion. Steering works throughout, and on the nose it chooses the direction of the leap.
- **Q7**: the room sees which way the man turns while the player watches the place under the hands: "Shoe!" A hurried step can follow a flash after 0.55 s, so the call has to come when he turns.
- **Q8**: a kneeling giant with narrowed eyes, his hand beside a tiny pair of glasses.

**The act for E2**: the flash that brings one more reunion before the clock ends.

**Limits**: 3 and 5 are kept: every round lasts 60 s, and no word of the theme on the screen, the result text included. 1 and 2 do not apply, because one person plays; 4 is kept.

**The room's lead (G-20)**: eyes on the kneeling place; the danger, the shoe, comes from the man's side of it. On a short walk both lie close together, and the room has no lead. **The call (G-22)**: at "Shoe!" the player chooses the side to hop to, and a hop too far misses the hands. **G-30**: does not apply, because it is a check for two people.

**The loser (G-35)**: one mark drops off the row, the cracked glasses wobble and see double for two seconds, and steering and flash go on at full speed. After a round below the best one he puts the cracked glasses on, bows to a coat stand, and a press starts again.

### Product questions (hypotheses)

- Why play: the helper is the danger, and calling him is the only way home.
- Why this one: the hero is the thing that is searched for.
- Distinctive experience: tenderness and fear of the same person.

### First playable

Kept: steering, one-player mode, action key with its pause, clock, all scenes, sounds, languages. Replaced: lives leave, and a crack takes a mark; shades become one man with the states walk, kneel and wear; motes leave; the dash becomes the flash and the leap; the score becomes a row of marks beside the best earlier row. Must: man, shadow, shoe, hands, flash in each of his states, leap, sneeze, marks, restart. Cut first: quicker steps, double sight, the bow.

**Riskiest assumption**: a stranger understands that being found is the goal. **One-hour test**: one person closes the eyes and walks to a finger snap, another moves a pair of old glasses on a string; ask three watchers what the glasses want. It holds when all three say "to be picked up".

## Recommendation

**Keep Your Head.** In the middle round somebody runs off with a head by second 3, the act needs no explanation in words, and a player who has lost the head still steers and lunges. It also keeps the most of the starter, so I expect a playable round well inside the 135 minutes. Its E2, 112 of 1000, stands close to the limit. The owner should check with their own hands whether the slow steps after a missed lunge feel like the player's own mistake, and whether chasing one's own head is funny the fifth time.

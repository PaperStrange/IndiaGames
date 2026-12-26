# Lost and Found: three pitches

Every number comes from an agent model in `models/` (200 rounds for each pair, starting sides exchanged on every second round). Nobody has played these games. Time budget: 48 hours, first playable round within 135 minutes of the pick.

## Pitch 1. Trousers at Dawn

**The sentence**: "I hide your trousers while you hide mine, and then the light goes out."

**Meaning of the theme**: the object, a thing mislaid. **Origin**: the owner's rule trick G-13, one clock with two modes.

**Who plays**: two people at one device.

**The verb**: run and put down or pick up. In the light the hands carry the rival's clothes to far places; in the dark they run to the places the player remembers.

**The 30-second loop**: hide three garments (5 s) → the light goes out, find your own three and throw away the rival's (7 s) → dawn shows both people in what they have found → hide again, in a better place. Two and a half such cycles pass in 30 seconds.

**What a bystander sees in ten seconds**: two people in underwear run through a bright bedroom with armfuls of clothes, the light goes out, and two small circles of lamplight hurry through the dark.

### The rule in numbers

| Part | Value |
|---|---|
| Room | 1280 × 720, start at (320, 360) and (960, 360) |
| Round | 72 s: 6 cycles of 5 s light and 7 s dark |
| Speed | 420 px/s in the light, 300 px/s in the dark |
| Light, press | Puts one garment of the rival down where the player stands: trousers, then boots, then hat. With no garment in hand, a press picks up a lying garment of the rival (the model leaves this press out). Pause 0.5 s |
| When the dark begins | Garments still in hand drop at the carrier's feet |
| Dark | Each player has a circle of light of radius 90 px; a garment inside either circle is visible to both |
| Dark, press within 60 px of an own garment | The player puts it on |
| Dark, press within 60 px of a rival's garment | Throws it 380 px, away from the rival. An own garment within reach comes before it |
| Any press in the dark | The player bends down for 0.5 s |
| Dawn | Worn trousers 2 points, boots 1, hat 1; at the last dawn each counts double. Worn garments go back to the rival's hands, the others stay where they lie |

What the night uses from the day: the places. What the night gives the next day: a garment that was not found lies in full light for five seconds, so its owner sees it again.

### Numbers

| | Reached | Limit |
|---|---|---|
| N1 | "Act" wins 89.0% against "Wait" (answers each press with one press), "Wait" wins 5.5%: lead 83.5 points. Against a player who never presses: 100% to 0% | lead of 15 points |
| N2 | One second after the light went out, a player's trousers lie outside the own circle of light: within 15 s in 90.5% of rounds, 7.0 times a round, first at second 6 (median) | 90% within 15 s |
| N3 | Theme 2: bare legs, a boot at the edge of the light. Act 2: the pile the rival dropped, the rival's lamp above the boot | one of each |
| Preparation | Three far hiding places win 83.0% against dropping everything at once, which wins 12.5% | more rounds won |

N2 stands at its limit, inside the 4 points of chance. The throw in the dark, the second act of the game, occurs within 15 s in 40% of rounds, first at second 18 (median).

### Answers

- **Q1**: second 3: a bright bedroom, two people in underwear, each running with the other one's clothes. Second 6: dark, two circles of light. Second 10: one person in trousers and bare feet bends down, the other lamp stands above a boot.
- **Q2**: hides the other one's trousers before the light goes out. The shout: "Where are my trousers?!"
- **Q3**: the bare-legged person whose circle of light finds only floor.
- **Q4**: two for steering and one for the action.
- **Q5**: hiding far away and going first to the own garments. The act exists in all 72 s: hiding in 30 s of light, finding and throwing in 42 s of dark.
- **Q6**: "Act": 19.0 s, 26% of the round, seconds with all six garments worn included. At 7.5 presses a second: about 68 s, 94%, because each press in the dark or drop starts a pause of 0.5 s. The key works again after 0.5 s each time, and the player stands still until then.
- **Q7**: the room watched both hiders while each player looked at the own hands, so it remembers the place: "Curtain!" The window is the rest of the dark, up to 7 s. The rival hears it too and can throw the garment first.
- **Q8**: two people at dawn, one fully dressed, the other in underwear with a hat.

**The act for E2**: a garment put on, or the rival's garment thrown away, in the last night. In the model the player who leads before the last night does not win in 22% of 200 rounds; the measurement with presses left out belongs to `game-master`.

**The room's lead (G-20)**: eyes on the floor inside the own circle; the danger, the rival's lamp near another own garment, appears across the room. **The call (G-22)**: at "Curtain!" the best act is to run there while the rival is farther away, and to take another garment when the rival is closer.

**First and second person (G-30)**: the first person runs about and drops a pair of trousers, with no points. The press of the second one starts the first five seconds of light.

**The loser (G-35)**: at dawn the undressed person covers up with a cushion for the first two seconds of the next light; the key puts down a garment in that time, so both act again at once.

### Product questions (hypotheses)

- Why play: everybody knows the search for clothes in the dark, and here a friend is to blame.
- Why this one: the hiding place is made by the person beside you, seconds before you need it.
- Distinctive experience: remembering something you only half saw because you were busy with your own trick.

### First playable

Kept: steering, the two-player mode, the action key, round clock, title, pause and result scenes, sounds, languages, bots. Replaced: motes become six garments with an owner and a state; shades and lives leave; the dash becomes put down / put on / throw; a dark layer with two circles of light is added in `play-scene.js`; the score comes at dawn. Must: one bedroom, six garments, light and dark, points at dawn, restart. Cut first: furniture, the cushion, the double last dawn.

**Riskiest assumption**: a stranger sees that the clothes in the hands belong to the other person. **One-hour test**: two people, six real garments in two colours, a room with a light switch and two phone lamps: five seconds of hiding, seven of searching, four times. It holds when both search for their own colour in the first dark without being told.

## Pitch 2. Keep Your Head

**The sentence**: "I knock your head off and run away with it under my arm."

**Meaning of the theme**: the verb, to lose one's head and to find it again. **Origin**: card G-32, a mishap that both risk in the same second.

**Who plays**: two people at one device.

**The verb**: charge. The hands steer the whole time and press to lunge.

**The 30-second loop**: lunge → the head pops off, rolls and calls out → whoever touches it takes it: its owner puts it on, the thief carries it off and earns time → the headless one lunges at the thief, and it rolls again. In the model a head comes off about every three and a half seconds.

**What a bystander sees in ten seconds**: two people charge at each other, a head bounces across the floor, and a body without a head runs after somebody who has two.

### The rule in numbers

| Part | Value |
|---|---|
| Room | 1280 × 720, start at (200, 360) and (1080, 360) |
| Round | 75 s; the key works from 0.7 s on |
| Speed | 360 px/s; 320 px/s with the rival's head under the arm |
| Press | A lunge of 0.2 s at 1100 px/s (220 px), then a pause until 0.9 s after the press |
| Hit | Within 50 px during the lunge: every head that the rival holds comes off, on the neck and under the arm. Two lunges at the same moment take off both |
| The one who was hit | Stumbles for 0.5 s at 160 px/s; cannot be hit for 1.2 s; the key keeps working |
| A loose head | Leaves at 750 px/s, slows down by a factor of e every 0.59 s, bounces off walls, and walks 160 px/s in the direction its owner steers |
| Taking a head | After 0.5 s of rolling, the closer body within 45 px takes it. The owner puts it on and cannot be hit for 1.2 s |
| Points | One for each second with the rival's head under the arm; more whole seconds win |

By arithmetic (G-6): a chaser gains 40 px/s on a thief and a lunge covers 220 px, so a thief who starts 440 px ahead is in reach after about six seconds, and walls shorten this.

### Numbers

| | Reached | Limit |
|---|---|---|
| N1 | "Act" wins 88.5% against "Wait" (steers alike, answers each press with one press), "Wait" wins 8.0%: lead 80.5 points. Against a player who stands and answers: 87.5% to 9.5%. Against one who never presses: 100% to 0% | lead of 15 points |
| N2 | A head is under the rival's arm: within 15 s in 100% of rounds, 31.1 times a round, first at second 2.5 (median) | 90% within 15 s |
| N3 | Theme 2: a body with no head, a head that looks back at its body. Act 2: the thief with two heads, the trail of the lunge | one of each |

### Answers

- **Q1**: second 3: two bodies have met and one head rolls. Second 6: a headless body chases a thief with two heads. Second 10: a head lies free, and both bodies run for it.
- **Q2**: knocks the head off and carries it away. The shout: "Give me back my head!"
- **Q3**: a head that walks about while its body gropes for it.
- **Q4**: two for steering and one for the action.
- **Q5**: the lunge, from 0.7 s to the last second. It takes a head from the neck and wins one back from the thief's arm.
- **Q6**: "Act": 16.5 s, 22% of the round. At 7.5 presses a second: about 72 s, 96%, because each lunge starts a pause of 0.9 s. The key works again 0.9 s after a lunge, also without a head, and steering works throughout.
- **Q7**: the room sees the rival coming while the player looks at the rolling head: "Behind!" At 360 px/s a rival from half the room away needs about 1.3 s to come into reach of a lunge.
- **Q8**: a headless body with stretched arms behind a runner with a head on the neck and one under the arm.

**The act for E2**: the lunge that knocks the own head out of the thief's arm or takes the leader's head. In the model the leader at ten seconds before the end does not win in 22.5% of 200 rounds; the measurement with presses left out belongs to `game-master`.

**The room's lead (G-20)**: eyes on the loose head; the danger is the rival's run from the other side. **The call (G-22)**: at "Behind!" the player runs on when the head is closer than the rival, and turns to lunge when the rival is closer; the lunge has to hit.

**First and second person (G-30)**: the first person lunges at a coat stand with a pumpkin on top and knocks it off, with no points. The press of the second one starts the round.

**The loser (G-35)**: in the two seconds after the mishap the body stumbles with its arms out while the head complains and walks along with the steering; the key lunges at once unless its own pause runs. At the end the loser's head sits under the winner's arm, and the key makes it stick out its tongue.

### Product questions (hypotheses)

- Why play: the act is rude, harmless and understood at a glance.
- Why this one: losing the head gives the player two bodies to steer and a reason to charge.
- Distinctive experience: you steer yourself in two pieces, and your own head runs away from you when you chase it, until a wall holds it.

### First playable

Kept: steering, two-player mode, the dash with its speed, pause and trail (values near the starter's), opening seconds, round clock, all scenes, sounds, languages, bots. Replaced: motes become two heads with the states neck, loose and arm; shades and lives leave; the score counts seconds of carrying. Must: two bodies, two heads, lunge, take, carry, points, restart. Cut first: the coat stand, the voices of the heads, the tongue.

**Riskiest assumption**: a player without a head still knows which body and which head are the own ones. **One-hour test**: two circles and two smaller circles in the starter, same colour for each pair, and two people who have heard no rule. It holds when each headless player runs for the own head within two seconds in four of five cases.

## Pitch 3. Mind the Glasses

**The sentence**: "You are a pair of glasses. He cannot see without you, so you call him, and he nearly treads on you."

**Meaning of the theme**: the social one, the reunion, told by the one who is lost. **Origin**: outside what the owner has asked for: silent film comedy and a thing as the hero.

**Who plays**: one person. The man is the danger.

**The verb**: flash and hop aside. The hands steer the glasses and press to catch the light.

**The 30-second loop**: flash → the man turns and strides to the spot → hop out from under his shoes → slip under his hands → he puts you on, beams, sneezes, and you fly across the room; his next steps come faster. In the model this takes about four seconds each time.

**What a bystander sees in ten seconds**: a huge man with narrowed eyes feels his way through a room, a tiny pair of glasses winks at him, and his shoe comes down beside it.

### The rule in numbers

| Part | Value |
|---|---|
| Room | 1280 × 720, glasses at (900, 420), man at (250, 300) |
| Round | 60 s, or until the third crack |
| Glasses | 260 px/s |
| Press | A flash: the man walks to the place where it happened. Once for each walk, pause 1 s |
| The man without a flash | Walks to a place chosen by chance |
| His steps | 150 px, one every 0.65 s; 5% quicker after each reunion, at the quickest 0.35 s; each lands off its line by 55 px (standard deviation) |
| Shadow of the shoe | On the floor 0.35 s before the step |
| Shoe | Radius 70 px. Under it the glasses crack once, and cannot crack again for 1 s |
| His hands | Within 90 px of the place he kneels for 1.1 s; after the first 0.3 s, glasses within 65 px of the place are found |
| Reunion | One point. He wears the glasses for 1.5 s and sneezes them 620 px away |

### Numbers

| | Reached | Limit |
|---|---|---|
| N1 | Same chance events for both: "Act" ends with more points than "Wait" (dodges, never presses) in 100% of 200 rounds: 15.9 against 0.2 points. Against a player who never presses and runs to where the man kneels: 98.0% to 1.5%, 6.6 points | lead of 15 points |
| N2 | The shoe comes down with less than 50 px between its edge and the glasses' centre: within 15 s in 93.5% of rounds, 11.0 times a round, first at second 6.2 (median) | 90% within 15 s |
| N3 | Theme 2: the hands that feel over the floor, the winking glasses. Act 2: the shadow of the shoe, the print beside the glasses | one of each |

The player of the model gets 1.7 cracks a round, and 24.5% of its rounds end with the third crack.

### Answers

- **Q1**: second 3: the glasses wink, the man turns his head. Second 6: his shoe comes down beside them. Second 10: he kneels and feels over the floor.
- **Q2**: the man puts his shoe down where the player has called him. The shout: "Mind your feet!"
- **Q3**: the hands that search a hand's breadth away from the glasses.
- **Q4**: two for steering and one for the action.
- **Q5**: the flash, in every walk of the man, from second 0.5 to the end.
- **Q6**: "Act": about 24 s on his nose and up to 1 s after each flash, together about 40 s, 67% of the round (by arithmetic from the 15.9 reunions). At 7.5 presses a second: about 57 s, 95%. The key works again after 1.5 s on the nose. This is the weak point of the pitch.
- **Q7**: the room sees which way the man turns while the player watches the place under the hands: "Shoe!" From his turn to the first step that can hit lie 0.65 s or more; the shadow alone gives 0.35 s, too short for a call.
- **Q8**: a kneeling giant with narrowed eyes, his hand beside a tiny pair of glasses.

**The act for E2**: does not apply, because one person plays and there is no lead to change. The last flash can still bring a last reunion.

**Limits**: 3 and 5 are kept: at most 60 s, and no word of the theme on the screen. 1 and 2 do not apply, because one person plays; 4 is kept.

**The room's lead (G-20)**: eyes on the kneeling place; the danger, the shoe, comes from the man's side of it. On a short walk both lie close together, and the room has no lead. **The call (G-22)**: at "Shoe!" the player chooses the side to hop to, and a hop too far misses the hands. **G-30**: does not apply, because it is a check for two people.

**The loser (G-35)**: cracked glasses limp and see double for two seconds, and steering and flash go on. After the third crack he puts them on, bows to a coat stand, and a press starts again.

### Product questions (hypotheses)

- Why play: the helper is the danger, and calling him is the only way home.
- Why this one: the hero is the thing that is searched for.
- Distinctive experience: tenderness and fear of the same person.

### First playable

Kept: steering, one-player mode, action key with its pause, lives (three cracks), clock, all scenes, sounds, languages. Replaced: shades become one man with the states walk, kneel and wear; motes leave; the dash becomes the flash. Must: man, shadow, shoe, hands, sneeze, points, restart. Cut first: quicker steps, double sight, the bow.

**Riskiest assumption**: a stranger understands that being found is the goal. **One-hour test**: one person closes the eyes and walks to a finger snap, another moves a pair of old glasses on a string; ask three watchers what the glasses want. It holds when all three say "to be picked up".

## Recommendation

**Keep Your Head.** Its act is on the screen by second 2.5 in the middle round, it needs no explanation in words, and both players keep a working key when things go wrong. It also keeps the most of the starter, so I expect a playable round well inside the 135 minutes. The owner should check with their own hands whether chasing one's own head is funny the fifth time.

# Three pitches for "What home means to you"

Every number comes from an agent model with 60 steps a second and 200 rounds for a cell, the seats exchanged on every second round. E2 rests on 1000 rounds. No person has played any of this. Sentences on fun and understanding are hypotheses.

| Pitch | Meaning of the theme | Who plays | Origin |
|---|---|---|---|
| 1. Out You Go! | Who may stay inside, and who stands in the snow | Two at one device | The owner's rule trick for JRPG, "Stack, then strike" |
| 2. That's My Cat! | The place one returns to, because one is called and fed there | Two at one device | From outside the owner's requests |
| 3. One More Box | The people who do not let you go | The free pitch: one person | From outside the owner's requests |

**Common to all three.** The screen has 1280 × 720 pixels. The field reaches from x 30 to 1250 and from y 166 to 590. The strip above holds the clock and the counters, the strip below holds the goal line and the lessons. Positions are centres of figures. Steering has eight directions, each of length 1, diagonals included. Speeds are in pixels a second.

In the tables a cell reads "rounds won by the row / rounds won by the column", in percent; the rest are draws.

---

## Pitch 1. Out You Go!

**One sentence for the booth.** "One warm cabin, two people in their underpants: throw the other one through the wall, and they come back in through the hole they made."

**Meaning of the theme in the rule.** It is the place you may be inside while it is cold outside. Only the one who is alone in the cabin gets warm, and each fight over the place takes the place apart.

**Accepted words (gate 2).** Home, house, shelter, "a roof over your head", "my place", "being let in", "locked out".

### The rule in numbers

**Place and start**

- **Round:** 60 seconds. Both act from the opening second.
- **Cabin:** x 460 to 820, y 268 to 488, with a fire at (640, 378). The fire is a picture without a body. Two doorways: (460, 302) in the left wall and (820, 454) in the right wall.
- **Openings:** a figure passes when its centre crosses the wall at most 32 px from the middle of a doorway or a hole. Openings stay until the round ends. A hole at a corner belongs to the wall that is crossed first.
- **Start:** player 1 at (300, 302) facing right, player 2 at (980, 454) facing left, each in line with a doorway. Radius 22; figures stay that far inside the field.

**Moving and the key**

- **Steering:** 230 on foot, 130 while the key is held. The figure faces the last direction that was steered, one of eight. On foot it slides along a wall.
- **Holding the key:** the run-up is full after 0.7 seconds and stays full for 1.0 second. At 1.7 seconds after the press the figure is out of breath: the run-up is lost, and the figure stands for 0.35 seconds. The face gets redder with every tenth of a second.
- **Releasing the key:** a dash at 640 in the direction that the figure faces. It lasts 0.14 seconds (90 px) before the run-up is full and 0.38 seconds (243 px) with a full one. Then the figure stands for 0.35 seconds. A dash that meets a wall stops there, runs out its time and does not slide.
- **A key that is still down** when a figure stands up or ends its stand starts a run-up at once.

**Hits**

- A hit happens during a dash when the centres come closer than 50 px. The dash ends, and the one who hit stands for 0.15 seconds.
- **A small dash** pushes the other one 90 px (450 for 0.2 seconds). A push stops at a wall and makes no hole. A run-up that is being held goes on filling during the push; a release during the push dashes when the push ends.
- **A full dash** throws the other one 450 px (900 for 0.5 seconds) through every wall. The run-up of the thrown one is lost. Where the body crosses a wall more than 12 px from the middle of every opening, a hole in the shape of a body stays. A throw slides along the edge of the field.
- **Two dashes that meet:** a full one beats a small one, which is cancelled. Of two full ones the longer run-up wins, counted in seconds since the press: its player throws the other one and stays. When both were held equally long to the step of 1/60 second, both fly. Two small ones push both.
- A figure that is being pushed, or that stands after a dash, can be hit. A flying or sticking figure cannot. A dash passes through a protected figure.
- Without a dash, two figures pass through each other. Nobody can block a doorway.

**Snow**

- After a throw the figure sticks for 1.2 seconds. Each new press takes 0.12 seconds off; holding digs nothing. Then it stands up facing the fire, and no hit reaches it for 0.6 seconds, in which it can act.

**Points and winner**

- **Warm seconds:** the clock of a player runs while this player alone is inside. It runs on the figure itself as well as in the strip above. With both inside, or nobody, no clock runs. A flying figure, and one on the line of the wall, counts as outside. A figure that sticks inside after a throw counts as inside.
- **The last 10 seconds:** the fire flares up, and every warm second counts double for either player.
- **Winner:** a lead of at least 1.0 warm second. A smaller lead is a draw.
- **On the screen** the word "cabin" is left out, because it is close to the theme.

| State | What the key does |
|---|---|
| On foot | The hold fills the run-up, the release dashes |
| Pushed | The held run-up goes on filling |
| Sticking in the snow | Each press digs 0.12 s |
| Flying, dashing, standing after a dash | No effect on this state; a key still down starts a run-up when the stand ends |

### Plans

- **"Act":** starts to hold when the rival has 0.5 seconds of snow left and is within 460 px. Releases as soon as one of the eight lines will meet the moving rival. Sees the state of the rival 0.3 seconds late.
- **"Wait":** never presses. The player who answers each press with one press also loses to "Act", 0 / 99.5.
- **"At once":** releases a small dash as soon as the rival is in reach.

### Numbers

| | Measured | Limit |
|---|---|---|
| N1 | "Act" 100, "Wait" 0 | Lead of 15 points: kept |
| N2 | A thrown body breaks a new hole into a wall by second 15 in 100% of rounds, 5.2 times a round, first at second 2.0 in the middle round | 90%: kept |
| N3 | Theme 2: the lit cabin in the snow, the figure at the fire. Act 3: the hole in the shape of a body, the flying figure, the legs in the snow | One of each: kept |
| Full preparation against "at once" | 100 / 0 | More rounds: kept |
| E1 | Longest round 60.0 s, a winner or a draw in every round of the 153 pairs of 17 plans, 100 rounds each; the rows by the clock play plan (b) | Kept |
| E2 | 228 of 1000 rounds turned by a press | 100: kept |
| Rounds without a point, two players of "Act" without errors | 0 of 200 | Half: kept |
| "Act" against "Act" | 21.0 throws a round, 30.4 warm seconds for each player | |

**The table for Q5**

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.0 / 44.0 (mean of the two seats 46.5) | 100 / 0 | 74.5 / 20.5 |
| Wait | 0 / 100 | 7.5 / 10.5 | 5.0 / 95.0 |
| Stay behind | 20.5 / 74.5 | 95.0 / 5.0 | 43.5 / 39.5 |

**By the clock, against "Act".** Plan (a) replaces the presses of "Act", plan (b) adds one press at the interval.

| Interval | a | b |
|---|---|---|
| 0.14 s, small dash | 0 / 100 | 3.0 / 97.0 |
| 0.15 s, stand after a hit | 0 / 100 | 3.0 / 97.0 |
| 0.2 s, small push | 0 / 100 | 2.5 / 97.5 |
| 0.35 s, stand and breath | 0 / 100 | 5.0 / 94.5 |
| 0.38 s, full dash | 0 / 100 | 3.5 / 95.5 |
| 0.5 s, flight | 0 / 100 | 2.5 / 97.0 |
| 0.6 s, protection | 0 / 100 | 4.0 / 95.5 |
| 0.7 s, run-up | 0 / 100 | 6.0 / 93.5 |
| 1.0 s, full run-up stays | 0 / 100 | 4.5 / 95.5 |
| 1.2 s, snow | 0 / 100 | 5.0 / 95.0 |
| 1.7 s, run-up and stay | 0 / 100 | 5.0 / 91.5 |
| 2.2 s, a longer interval | 1.0 / 99.0 | 32.5 / 59.5 |

| Condition | Measured | Limit |
|---|---|---|
| 1 | 100 against 0 | Lead of 15: kept |
| 2 | Two who wait have a winner in 18.0% of rounds, two who act in 93.0% | 10 fewer: kept |
| 3 | "Stay behind" 20.5 against 46.5 | No more: kept |
| 4 | Highest row 32.5 against 46.5 | No more: kept |

### Q1 to Q8

- **Q1.** Second 3: two people in underpants in a lit room, and one of them flies out through the wall. Second 6: a hole in the shape of a body, two legs kicking in the snow, the other one warming a behind at the fire. Second 10: the thrown one is back in through a hole, and both take a run-up with red faces.
- **Q2.** One throws the other through the wall. The shout: "Through the WALL!", and from the snow: "I made that door!"
- **Q3.** The cabin: one figure glows at the fire, one shivers outside, and the wall between them is full of holes.
- **Q4.** Two keys for steering and one held for the action. On one touch screen that is two fingers each, four together.
- **Q5.** The full throw beats a rival who waits. It exists from second 2 to the end.
- **Q6.** "Act": 9.7 seconds in the mean and 11.9 at worst, 20% of the round, longest stretch 1.23 seconds. At 7.5 presses a second: 55.4 seconds at worst, 92%, longest stretch 1.0 second, because each press becomes a small dash with a stand. The key works again at once after each stretch, and nobody is out.
- **Q7, in doubt.** The thrown one comes back through a hole behind the player who watches the fire and the doorway. The window is about 1.4 seconds, which is short for a call and a press. The call: "Red, the hole behind you!" Whether to turn and hit, to step aside or to leave the fire depends on the run-up of the other one. A second call reads the faces: "Blue is redder!"
- **Q8.** A cabin with body-shaped holes, one figure at the fire and two legs sticking out of the snow.
- **The act for E2:** a full throw that puts the leader out in the last ten seconds.
- **Who throws first:** in 14.1% of 1000 rounds one player makes the first four throws, and in 0.6% one player makes every throw.
- **The loser's part:** the thrown one leaves a hole, kicks in the snow and digs with the key. Both can act again after at most 1.7 seconds.
- **One price:** every mishap costs warm seconds.

**A player who stands still and presses** wins no round. Of 139 presses a round, 51 (36%) give something or take something: 35.0 dig, 12.0 push the rival, 3.5 carry the player into the cabin. The second dash from the start already passes the doorway. The lesson that this player needs comes first on the screen: a held key and a red face, "Hold!"

**Before the second person comes,** the first one walks about and throws a snowman through the wall, without points. The press of the second one starts the round.

### Product questions, as hypotheses

- **Why play it?** To throw a friend through a wall in the first five seconds.
- **Why this one?** The losses build the level: each throw opens a new way back in.
- **What is distinctive?** Two people fight over a warm place until hardly any of it is left.

### Four pitch questions

- **The one sentence:** above.
- **What a bystander sees in ten seconds:** a person in underpants flies through a wall and walks back in through the hole.
- **The theme in the rule:** being allowed inside; warmth counts for the one who is in.
- **Who plays:** two at one device.

### First playable, risk and test

- **Kept from the starter:** the round, the two seats, the keys and touch areas, the result screen, the three languages. **Replaced:** `src/rules.js`, `src/tuning.js`, the field in `src/scenes/play-scene.js`, the events.
- **Must:** cabin, doorways, run-up with the red face, throw, holes, a warm clock on each figure, end, restart. **Could:** the snowman, footprints. **Cut first:** the picture of its own for the small dash.
- **Riskiest assumption:** people understand that they have to be alone inside to score.
- **One-hour test:** plain rectangles, no line of text, two people. After 30 seconds each is asked how one wins.
- **For the owner's hands:** when both hold, do you wait one moment longer because it is a dare?

---

## Pitch 2. That's My Cat!

**One sentence for the booth.** "Nine cats, two front doors: rattle a tin at your neighbour's door, and their cats walk off with you."

**Meaning of the theme in the rule.** It is where you go back to because somebody calls and feeds you. A cat lives where it was brought last, and another call can always bring it elsewhere.

**Accepted words (gate 2).** Home, house, belonging, "where you are fed", "where the cat lives", adoption, coming back.

### The rule in numbers

**Place and start**

- **Round:** 75 seconds. Both act from the opening second.
- **Doormats:** player 1 at (230, 378), player 2 at (1050, 378), each with a ring of 95 px, the yard.
- **Start:** each player stands on the own mat. Two cats live in each yard, 20 px behind the mat at y 340 and y 416. One free cat sits 140 px in front of each mat at y 378. Three free cats sit in the middle, at x 610 to 670 by chance and at y 248, 378 and 508.
- **Steering:** 260, kept 20 px inside the field. Players pass through each other and through cats.

**The rattle**

- **A press** rattles the tin. Of the cats closer than 170 px that can hear, the three nearest follow the caller at once. Cats that already live with the caller stay where they are and take none of the three places.
- **The next rattle** is possible after 0.8 seconds. A press during this pause is lost.
- **An empty rattle:** when no cat that can hear is within 170 px, every cat that follows the caller sits down where it is, as a free cat. Own cats that live at the mat do not count as cats that hear. The figure turns the tin upside down, and the line sits down in one move.
- **Ears:** after a call a cat hears no other call for 2.5 seconds, also when it moves in during this time. Its ears lie flat. When both call one cat in the same step, it goes to the nearer caller, and at equal distance to player 1.
- **The scarf:** a cat that answers a rattle wears a scarf in the colour of its caller until it sits down as a free cat.

**Cats**

- **Following:** at 300 towards the caller, stopping at 46 px, each cat with a place of its own in the line. It lasts 5 seconds after the call. A cat that already follows hears its caller again once its ears are up; it then takes one of the three places, and its 5 seconds start again. When they are over, it sits down as a free cat.
- **Stealing on the way:** a cat that follows the rival can be called away once its ears are up.
- **Moving in:** a following cat that crosses the ring of its caller lives there from this moment and lies down. In the ring of the rival it goes on following. A cat that lives in a yard can be called away by the rival once its ears are up.
- **Free cats** stroll at 40 in a direction that turns by chance, at least 20 px inside the field. A stroll turns round at a ring, so a free cat never lies in a yard without counting.
- **Order inside one step:** players move, calls are read, cats move.

**Winner:** more cats that live in the own yard at the end. When level, more cats that follow at that moment. When that is level too, a draw. The counter reads "Cats"; no word for the place where they live stands on the screen.

### Plans

- **"Act":** goes to the group of cats with the most worth for each second of the way, where a cat of the rival's yard counts three, a cat that follows the rival two and a free cat one. Counts the time until ears are up, waits for a further cat that is about to come into reach, and calls 0.3 to 0.4 seconds after a cat can be called.
- **"Wait":** answers each rattle with one rattle 0.3 seconds later. The player who never presses also loses every round.

### Numbers

| | Measured | Limit |
|---|---|---|
| N1 | "Act" 100, "Wait" 0 | Lead of 15 points: kept |
| N2 | A cat that lived with one player walks off with the other by second 15 in 100% of rounds, 88.3 times a round, first at second 3.3 in the middle round | 90%: kept |
| N3 | Theme 3: the lit door, the cats asleep in the yard, the line on its way there. Act 2: the tin with its ring, the cats that get up | One of each: kept |
| Preparation | Does not apply, because the pitch promises no big act after a preparation | |
| E1 | 6600 rounds of 66 pairs of plans: longest 75.0 s, a winner or a draw in every round | Kept |
| E2 | 604 of 1000 rounds turned by a press | 100: kept |

**The table for Q5**

| | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 50.0 / 50.0 | 100 / 0 | 48.5 / 51.5 |
| Wait | 0 / 100 | 0 / 0, all draws | 1.0 / 96.0 |
| Stay behind | 52.0 / 47.5 | 94.5 / 2.0 | 48.0 / 43.0 |
| By the clock, every 0.8 s, plan b (plan a: 4.0 / 94.5) | 50.5 / 49.5 | 100 / 0 | 51.0 / 49.0 |
| By the clock, every 2.5 s, plan b (plan a: 0 / 100) | 52.0 / 48.0 | 100 / 0 | 51.0 / 49.0 |
| By the clock, every 5 s, plan a; (b) adds no press | 0 / 100 | 43.5 / 44.5 | 0 / 100 |

| Condition | Measured | Limit |
|---|---|---|
| 1 | 100 against 0 | Lead of 15: kept |
| 2 | Two who wait have a winner in 0% of rounds, two who act in 100% | 10 fewer: kept |
| 3 | "Stay behind" 52.0 against 50.0 | Below 10 more counts as equal: kept |
| 4 | Highest row 52.0 against 50.0 | The same: kept |

### Q1 to Q8

- **Q1.** Second 3: a figure shakes a tin, and cats get up. Second 6: two lines of cats in two colours of scarves cross in the middle. Second 10: one yard is full of cats, the other mat is bare, and its owner runs to the full one.
- **Q2.** One rattles a tin at the other's door and leaves with the cats. The shout: "That's MY cat!"
- **Q3.** The cats asleep in the yard: they get up and lie down again at another door.
- **Q4.** Two keys for steering and one short press.
- **Q5.** The raid on the yard beats a rival who waits. It exists from second 3 to the end.
- **Q6.** "Act": 35.8 rattles with 0.8 seconds of pause each, 29 seconds, 38% of the round. For somebody who presses all the time the pauses cover the whole round, 100%, in stretches of at most 0.8 seconds. Steering works in every second, and nobody is out.
- **Q7.** The rival crosses the middle towards a yard whose owner is away. The way from yard to yard takes about 2.1 seconds. The call: "Red, your door!" The owner can turn back or go on and rob the other yard, and which is better depends on who leads cats at that moment. A call after the rival has passed the middle is late.
- **Q8.** Two front doors, one with a heap of cats, and a person with a tin and a line of cats in between.
- **The act for E2:** the last raid, in which up to three cats change doors with one rattle. The lead at second 65 says little about the winner, and whether the early raids feel as if they count is open.
- **The loser's part:** the robbed one throws up both arms at a bare mat, and can walk and rattle in the same second.
- **One price:** every mishap costs cats.

**A player who stands still and presses** wins no round. The first press brings the free cat in front of the mat, which moves in. Of 94.0 presses a round 1.0 brings a cat, and none takes one from the rival, because no cat that can hear is in reach. The first rattle that brings nothing shows the lesson: "Your neighbour has some. Go and rattle there!"

**Before the second person comes,** the first one rattles, and three cats follow about without points. The press of the second one starts the round.

### Product questions, as hypotheses

- **Why play it?** To walk off with somebody's three cats while they watch.
- **Why this one?** Nobody is hit. The theft is a friendly noise, and the stolen things choose to come.
- **What is distinctive?** The points have legs, and they fall asleep at whichever door fed them last.

### Four pitch questions

- **The one sentence:** above.
- **What a bystander sees in ten seconds:** a person shakes a tin, and the neighbour's cats leave in a line behind them.
- **The theme in the rule:** the place where one is called and fed is the place one goes back to.
- **Who plays:** two at one device.

### First playable, risk and test

- **Kept from the starter:** as in pitch 1. **Replaced:** the rules, the tuning, the field, the events.
- **Must:** two mats, nine cats with scarves, the rattle with its ring, the empty rattle, following, moving in, the count, end, restart. **Could:** names for the cats. **Cut first:** the strolling of free cats.
- **Riskiest assumption:** two raiders who pass each other all the time still feel that they act on each other, and a room can follow more than one cat a second changing doors.
- **One-hour test:** circles for cats, two people, one round. Count how often one of them speaks to the other.
- **For the owner's hands:** does the lead before the last ten seconds matter to you?

---

## Pitch 3. One More Box (the free pitch, for one person)

**One sentence for the booth.** "You only want to leave, but four aunts keep hugging you and piling boxes of food on your arms: get to the car with as many as you can."

**Meaning of the theme in the rule.** It is the people who never let you go without one more hug and one more box. On one side of the garden gate they hold you and give to you; on the other side is the street.

**Accepted words (gate 2).** Home, family, going home, "leaving home", relatives, "mum's food". On the screen the four aunts carry only first names, the counted thing is "Boxes", and the lessons avoid words for relatives.

### The rule in numbers

**Place and start**

- **Round:** 75 seconds, then the car drives off. The result is the number of boxes in the car. A pile on the arms at that moment is lost, also one step before the car.
- **A good round:** 141 boxes, the middle result of "Act".
- **Start:** the player at (330, 378). The car at (1130, 378) with a circle of 80 px. Aunts at (480, 250), (600, 500), (660, 260) and (740, 480).
- **The garden gate:** a line at x 820. Aunts stay to the left of it, and one who runs stops at the line. A hug begins only while the player is to the left of it, and a hug that has begun stays. The player crosses freely.
- **Edge:** centres stay in x 50 to 1230 and y 186 to 570.

**Moving**

- **The player:** 270, less 13 for each box on the arms, never under 110. The pile has no upper limit. During a hug the player stands still.
- **An aunt who is not called** walks to the player at 50 when the player is within 120 px. Otherwise she walks back to her place at 50. One aunt waves from the first second.
- **A called aunt** runs at 230 for 2.5 seconds, also when the player walks away. A new call starts this time again.
- Aunts and the player have no bodies and pass through each other.

**The key**

- **Outside a hug:** "Right, I'm off!" Every aunt within 380 px who is awake runs to the player. A dizzy aunt does not come later; she waves weakly, so that a call that reaches nobody has a sign.
- **Inside a hug:** the player slips out. All aunts of the hug are dizzy for 2.4 seconds and hug nobody. For 0.5 seconds nobody can start a hug; an aunt who is close takes hold when this time ends. The key works during it and calls.
- After every press the key rests for 0.5 seconds.

**The hug**

- **Start:** an awake aunt comes closer than 44 px. Others who come that close join in. Nobody is moved by a hug or a slip.
- **Boxes:** each aunt puts one box on the pile when she takes hold, and another one every 1.0 second, counted from her own arrival.
- **The squeeze:** its moment is drawn at the start of the hug, evenly from 1.3 to 3.5 seconds later. Each aunt who joins while the arms are down brings it 0.3 seconds nearer. The arms go up 0.45 seconds ahead of it, once for the whole hug, and at least this warning remains. An aunt who joins after that changes nothing.
- **At the squeeze** half of the pile, rounded up, bursts open and is lost, and the hug ends as if the player had slipped out. When slip and squeeze come in the same step, the slip counts.

**The car:** within 80 px of it the whole pile goes in at once.

**The lesson:** at five boxes an arrow points at the car, with "Take them to the car!" Above 12 boxes the pile shows "12 and more".

### Plans

- **"Act":** stands at (810, 378), just inside the gate. Calls when all four aunts are awake and in reach. Slips out after 1.1 seconds, at 8 boxes, or 0.3 to 0.5 seconds after the arms go up. Carries every pile to the car.
- **"Wait":** walks from hug to hug without calling, and slips out with one press at raised arms. Its middle result is 36 boxes; never pressing gives 18.
- **"Late":** acts in the last 15 seconds.

### Numbers

| | Measured | Limit |
|---|---|---|
| N1 | "Act" is better in 100% of rounds, "Wait" in 0% | Lead of 15 points: kept |
| N2 | Two aunts or more hold the player and three boxes or more have landed by second 15 in 100% of rounds, 21.9 times a round, first at second 1.3 in the middle round | 90%: kept |
| N3 | Theme 2: the aunts with open arms, the garden gate with the lit doorway behind it. Act 3: the hug, the swaying pile, the car with its boot open | One of each: kept |
| E1 | 200 rounds for each plan and for a person who presses nothing: longest 75.0 s, a result in every round | Kept |
| E2 | Does not apply: there is no rival, and the screen shows no earlier best round | |

**The table for Q5,** each row against "Act" in the same round

| Row | Better / worse | Middle result |
|---|---|---|
| Act, other errors of the hand | 39 / 44 | 141 |
| Wait, never presses | 0 / 100 | 18 |
| Wait, one press at raised arms | 0 / 100 | 36 |
| Wait, one press 0.3 s after each hug starts | 0 / 100 | 27 |
| Late | 0 / 100 | 20 |
| By the clock, 0.45 s and 0.5 s, plan b | 3 / 18.5 | 141 |
| By the clock, 1.0 s, plan b | 0 / 3 | 141 |
| By the clock, 1.3 s, plan b | 0 / 4 | 141 |
| By the clock, 2.4 s, plan b | 0 / 31 | 140 |
| By the clock, 2.5 s, plan b | 0 / 1 | 141 |
| By the clock, 3.5 s, plan b | 0 / 1 | 141 |

Plan (a), which replaces all presses, is worse than "Act" in at least 99.5% of rounds in every row; its best middle result is 111 boxes, at 2.5 seconds.

| Condition | Measured | Limit |
|---|---|---|
| 1 | 100 points ahead | Lead of 15: kept |
| 2 | A good round in 52% of rounds for "Act", 0% for "Wait" | 10 fewer: kept |
| 3 | "Late" is 100 points behind | Less than 15 ahead: kept |
| 4 | The highest row is 1 point behind | Less than 15 ahead: kept |

### Q1 to Q8

- **Q1.** Second 3: aunts run in with open arms, and boxes land on the pile of a small figure. Second 6: the figure staggers through the gate behind a tower of boxes. Second 10: the figure is back at the gate, all four run in again, and the car sounds its horn.
- **Q2.** The aunts hug the player and squeeze the boxes flat. The player shouts: "Let me GO!", and a second later presses the key that calls them back.
- **Q3.** The hug that gives and holds at the same time, on the inner side of the gate.
- **Q4.** Two keys for steering and one short press.
- **Q5.** The call that brings all four at once beats waiting for them. It exists until about second 70.
- **Q6.** "Act": 22.2 presses with a rest of 0.5 seconds each, 11.1 seconds, 15% of the round. For somebody who presses all the time the rests cover 73 seconds, 97%, and 85 of 88 calls reach nobody, because the aunts are dizzy.
- **Q7, in doubt.** An aunt who joins from behind brings the squeeze nearer. From 380 px she needs about 1.5 seconds. The call: "Suitcase, Rosa behind you!" Staying or slipping out depends on the pile. The raised arms show only 0.45 seconds ahead, beside the player's own figure, which is too short for a call.
- **Q8.** A tower of boxes with two legs under it and four pairs of arms around it. Eight boxes are drawn so that they look tall.
- **The act for E2:** does not apply, as above.
- **The loser's part:** after a squeeze the figure stands covered in noodles and can walk at once.
- **One price:** the squeeze and the late car both take boxes from the pile, which is what the player looks at.
- **Limits:** 3 is kept with 75 seconds, 5 with the title and "Boxes". 1, 2 and 4 speak of two people and do not apply; one key is used.

**A player who stands still and presses** brings no box into the car. Of 146 presses a round 58 slip out of a hug with at least one box, and the pile on the arms grows to 87. The arrow and the lesson at five boxes send this player to the car, and a walk there at any moment brings the pile in.

### Product questions, as hypotheses

- **Why play it?** Everybody has tried to leave a visit and has been handed one more box.
- **Why this one?** The danger loves you, and calling it is the best move.
- **What is distinctive?** Greed and affection are the same act.

### Four pitch questions

- **The one sentence:** above.
- **What a bystander sees in ten seconds:** a person who tries to leave is caught by four aunts and disappears behind a tower of boxes.
- **The theme in the rule:** the people who make it difficult to go fill your arms on the way out.
- **Who plays:** one person, and the room watches the tower.

### First playable, risk and test

- **Kept from the starter:** the round for one player, the result screen, the languages. **Replaced:** the rules, the tuning, the field, the events.
- **Must:** four aunts, the gate, the call, the hug, the squeeze with its warning, the pile, the car with its arrow, end, restart. **Could:** a line of speech for each aunt. **Cut first:** the different faces.
- **Riskiest assumption:** the rhythm of about 3.4 seconds from call to car stays funny for 75 seconds.
- **One-hour test:** circles for aunts, one person, no text. Does the person call the aunts back on purpose after the first squeeze?

---

## Recommendation

1. **Out You Go!** The act is seen from the back of a hall in the second second, the holes make every round look different, and the cabin that is taken apart by the fight over it is a picture of the theme. Its open point is whether strangers understand that only the one who is alone inside scores.
2. **That's My Cat!** It has the friendliest shout, and nobody is ever out. Its open point is the lead that changes all the time: the last raid decides six rounds in ten.
3. **One More Box.** It has the closest tie to people's own memories. One person plays while the others watch, the best play is a steady rhythm, and Q7 is in doubt.

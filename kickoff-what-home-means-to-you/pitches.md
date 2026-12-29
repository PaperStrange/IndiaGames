# Three pitches for "What home means to you"

Every number comes from an agent model in `models/designer/` (`cabin.js`, `cats.js`, `aunts.js`, output in the `.txt` file of the same name), with 60 steps a second and 200 rounds for a cell, the seats exchanged on every second round. No person has played any of this. Sentences on fun are expectations.

| Pitch | Seed and meaning | Who plays | Origin |
|---|---|---|---|
| 1. Out You Go! | S1, M1: who may stay inside | Two at one device | The owner's rule trick for JRPG, "Stack, then strike" |
| 2. That's My Cat! | S2, M2: the place one returns to | Two at one device | From outside the owner's requests |
| 3. One More Box | S3, M3: the people who do not let you go | The free pitch: one person | From outside the owner's requests |

**Common to all three.** The screen has 1280 × 720 pixels. The field of the model reaches from x 30 to 1250 and from y 166 to 590. The strip above holds the clock and the counters, the strip below holds the goal line and the lessons. Positions are centres of figures. A direction has length 1, diagonals included. Speeds are in pixels a second.

---

## Pitch 1. Out You Go!

**One sentence for the booth.** "One warm cabin, two people in their underpants: throw the other one through the wall, and they come back in through the hole they made."

**Meaning of the theme in the rule.** It is the place you may be inside while it is cold outside. Only the one who is alone in the cabin gets warm. Each fight over the place takes the place apart.

**Accepted words (gate 2).** Home, house, shelter, "a roof over your head", "my place", "being let in", "locked out".

### The rule in numbers

- **Round:** 60 seconds. Both act from the opening second.
- **Cabin:** a rectangle from x 460 to 820 and from y 268 to 488, with a fire in the middle at (640, 378). At the start it has two doorways, one near the upper end of the left wall, at (460, 302), and one near the lower end of the right wall, at (820, 454).
- **Openings:** a doorway or a hole lets a figure pass when its centre crosses the wall at most 32 px from the middle of the opening. Everywhere else a wall stops a figure on foot, in a dash or in a small push. Openings stay until the round ends.
- **Start:** player 1 at (300, 302) facing right, player 2 at (980, 454) facing left, each in line with a doorway. Figures have a radius of 22 and are kept that far inside the field.
- **Steering:** 230 on foot, 130 while the key is held. The figure faces the last direction that was steered.
- **The key, held:** the run-up fills in 0.7 seconds and then stays full for 1.5 seconds. After that the figure is out of breath: the run-up is lost and the figure stands for 0.35 seconds.
- **The key, released:** the figure dashes in the direction that it faces, at 640. A dash lasts 0.14 seconds (90 px) before the run-up is full, and 0.38 seconds (243 px) with a full one. Then it stands for 0.35 seconds.
- **A hit:** during a dash the centres come closer than 50 px. The dash ends, and the one who hit stands for 0.15 seconds.
  - A small dash pushes the other one 90 px (450 for 0.2 seconds) in the direction of the dash. A run-up that is being held goes on filling during the push.
  - A full dash throws the other one 450 px (900 for 0.5 seconds) in the direction of the dash, through every wall, and the run-up of the thrown one is lost. Where the body crosses a wall more than 12 px from the middle of every opening, a new hole in the shape of a body stays, and it may overlap an older one. A throw that reaches the edge of the field slides along it.
- **Both dash into each other:** with equal strength both are hit, so two full dashes throw both. With different strength the full one hits and the small one does nothing.
- **In the snow:** after a throw the figure sticks for 1.2 seconds, and each press of its key takes 0.12 seconds off. Then it stands up facing the fire, and no hit reaches it for 0.6 seconds. It can act during this time. A figure that is flying or sticking cannot be hit.
- **Points:** warm seconds. The clock of a player runs while this player alone is inside. With both inside, or nobody, no clock runs. In the last 10 seconds of the round the fire flares up and every warm second counts double, for either player. A flying figure counts as outside. A figure that sticks inside the cabin after a throw counts as inside.
- **Winner:** more warm seconds, compared in tenths. When they are level, the player who was alone inside last wins. When nobody ever was, it is a draw.

| What the key does in each state | |
|---|---|
| On foot | Holds the run-up; the release dashes |
| Pushed | The held run-up goes on filling |
| Flying, 0.5 s | No effect |
| Sticking in the snow | Each press digs 0.12 s |
| Dashing or standing after a dash, 0.14 to 0.73 s | No effect |

**The plans of the model.** "Act" walks in through the nearest opening, starts to hold when the rival is within 330 px, waits a chance time of up to 0.8 seconds with a full run-up, and releases when the rival is within 245 px, with an error of aim of up to 14 degrees. It digs at five presses a second. "Wait" is the stronger of a player who never presses and one who answers each press with one press 0.3 seconds later. "At once" releases a small dash as soon as the rival is in reach.

### Three numbers

| | Measured | Limit |
|---|---|---|
| N1 | "Act" wins 100% against the player who never presses and 100% against the one who answers; "Wait" wins 0% | A lead of 15 points or more: kept |
| N2 | A thrown body breaks a new hole into a wall within 15 seconds in 97.5% of rounds, 7.3 times a round, first at second 2.1 in the middle round. All throws together: 18.4 a round | 90%: kept |
| N3 | Theme: 2 (the lit cabin in the snow, the figure at the fire). Act: 3 (the body-shaped hole, the flying figure, the legs in the snow) | One of each: kept |
| Full preparation against "at once" | 100% to 0% | The preparation wins more rounds: kept |
| E2, 1000 rounds | 185 leads changed, 177 of them turned by a press | 100: kept |
| "Act" against "Act" | 50.5% to 49.5%; two doorways and 7.3 holes at the end | |

### Q1 to Q8 and E2

- **Q1.** Second 3: two people in underpants in a lit room, and one of them flies out through the wall. Second 6: a hole in the shape of a body, two legs kicking in the snow, the other one warming a behind at the fire. Second 10: the thrown one is back in through the hole, and both take a run-up with red faces.
- **Q2.** One throws the other through the wall. The shout: "Through the WALL!", and from the snow: "I made that door!"
- **Q3.** The cabin: one figure glows at the fire, one shivers outside, and the wall between them is full of holes.
- **Q4.** Two for steering and one held for the action. On one touch screen that is two fingers each, four together.
- **Q5.** The full throw beats a rival who waits. It exists from the first second to the last.
- **Q6.** Calculated from the rule: about 9 flights of 0.5 seconds and about 9 own dashes with their stand of 0.5 to 0.7 seconds, together about 10 seconds of 60, or 17%. Dashes that miss are not in this number. The longest single stretch is 0.73 seconds. The key works again at once after each. The rhythm of 7.5 presses a second is open for the game master.
- **Q7.** The room sees the thrown one stand up and come in through a hole at the back while the one inside watches the fire and the doorway. From the dig to the first hit it takes 0.75 seconds of digging and about 0.7 seconds of running, so about 1.4 seconds. The call: "Red, the hole behind you!" The called player can turn and hit, step aside, or leave the fire, and which is best depends on whether the other one holds a full run-up.
- **Q8.** A cabin with body-shaped holes, one figure at the fire and two legs sticking out of the snow.
- **The loser's part (G-35).** The thrown one leaves a hole, kicks in the snow and digs with the key. Both can act again after at most 1.7 seconds.
- **The act for E2.** A full throw that puts the leader out for the last seconds.
- **One price (more than one mishap).** Every mishap costs warm seconds and nothing else.
- **A player who stands still and presses.** The first presses are small dashes towards the cabin, because the figure faces it. They carry the player in through the doorway. After a throw the figure faces the fire again, so its next presses go back through its own hole. In the model this player still loses every round against "Act". The count of presses with a gain is open for the game master.
- **Before the second person comes (G-30).** The first one walks about and throws a snowman through the wall, without points. The press of the second one starts the round.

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

- **Kept from the starter:** the round, the two seats, the keys and touch areas, the result screen, the three languages. **Replaced:** `src/rules.js`, `src/tuning.js`, the field in `src/scenes/play-scene.js`, the events. Must: cabin, doorways, run-up, throw, holes, warm clocks, end, restart. Could: the snowman, footprints. Cut first: the small dash's own picture.
- **Riskiest assumption:** people understand that they have to be alone inside to score.
- **One-hour test:** plain rectangles, no line of text, two people. After 30 seconds each is asked how one wins.

---

## Pitch 2. That's My Cat!

**One sentence for the booth.** "Nine cats, two front doors: rattle a tin at your neighbour's door, and their cats walk off with you."

**Meaning of the theme in the rule.** It is where you go back to because somebody calls and feeds you. A cat lives where it was brought last, and a warmer call can always bring it elsewhere.

**Accepted words (gate 2).** Home, house, belonging, "where you are fed", "where the cat lives", adoption, coming back.

### The rule in numbers

- **Round:** 75 seconds. Both act from the opening second.
- **Doormats:** player 1 at (230, 378), player 2 at (1050, 378), each with a circle of 95 px, the yard.
- **Start:** each player stands on the own mat. Nine cats: two live in each yard, 20 px behind the mat at y 340 and y 416; one free cat sits 140 px in front of each mat at y 378; three free cats sit in the middle, at x 610 to 670 by chance and at y 248, 378 and 508.
- **Steering:** 260, kept 20 px inside the field. The players pass through each other and through cats.
- **The key, pressed:** the tin rattles. Among the cats closer than 170 px, the three nearest that can hear follow the caller at once. A cat that already lives with the caller stays where it is and takes none of the three places. The next rattle is possible after 1.2 seconds.
- **Ears:** a cat that has followed a call hears no other call for 2.5 seconds. Its ears lie flat during this time. When both call one cat in the same step, it goes to the nearer caller, and at equal distance to player 1.
- **Following:** a cat walks at 300 towards its caller and stops at 46 px. It follows for 5 seconds after the call, and a new call of the same player starts these seconds again. When they are over, it sits down as a free cat.
- **Moving in:** a following cat that comes within 95 px of the mat of the one it follows lives there from this moment and lies down. A cat that lives in a yard can be called away by the rival.
- **Free cats** stroll at 40 in a direction that turns by chance.
- **Winner:** more cats that live in the own yard at the end. When level, more cats that follow at that moment. When that is level too, a draw.

| What the key does in each state | |
|---|---|
| A cat that hears within 170 px | Up to three follow |
| No such cat | The tin rattles and nothing follows; the next rattle waits 1.2 s |
| Less than 1.2 s after a rattle | No effect |

**The plans of the model.** "Act" goes to the largest group of cats that are not its own, weighed against the way there and back, calls 0.3 to 0.4 seconds after a cat comes into reach, and goes back with two or more cats, or with one when the mat is within 260 px or the time runs out. "Wait" is as in pitch 1.

### Three numbers

| | Measured | Limit |
|---|---|---|
| N1 | "Act" wins 100% against the player who never presses. It wins 96.0% against the one who answers, who wins 1.5% | A lead of 15 points or more: kept |
| N2 | A cat that lived with one player walks off with the other within 15 seconds in 100% of rounds, 79.8 times a round, first at second 3.3 in the middle round | 90%: kept |
| N3 | Theme: 3 (the lit door, the cats asleep on the mat, the line of cats on its way there). Act: 2 (the rattling tin with its ring, the cats that get up) | One of each: kept |
| Preparation | Does not apply, because the pitch promises no big act after a preparation | |
| E2, 1000 rounds | 282 leads changed, 282 turned by a press | 100: kept |
| "Act" against "Act" | 52.0% to 47.5%, 0.5% draws; 21 rattles for each player | |
| By the clock, every 1.2 s, replacing all presses | "Act" wins 76.5%, the clock 23.0% | No more than an even share: kept |

### Q1 to Q8 and E2

- **Q1.** Second 3: a figure shakes a tin, and three cats get up. Second 6: two lines of cats cross in the middle, each behind a different neighbour. Second 10: one porch is full of cats, the other mat is bare, and its owner runs to the full one.
- **Q2.** One rattles a tin at the other's door and leaves with the cats. The shout: "That's MY cat!"
- **Q3.** The mat with the cats asleep on it: they get up and lie down again at another door.
- **Q4.** Two for steering and one short press.
- **Q5.** The raid on the yard beats a rival who waits. It exists from about second 3 to about second 70.
- **Q6.** By the pause of the key: 21 rattles of 1.2 seconds are 25 seconds of 75, or 34%. For somebody who presses all the time, 41 rattles give 49 seconds, or 66%. No single stretch is longer than 1.2 seconds. This is the weak number of the pitch, and the full tin on the figure shows when the key works again.
- **Q7.** The room sees the neighbour cross the middle towards a yard whose owner is away stealing. From leaving one yard to the first rattle at the other it takes about 2.1 seconds. The call: "Red, your door!" The owner can turn back and call the cats once their ears are up, or go on and rob the other yard in the same moment, and which is better depends on who carries more cats.
- **Q8.** Two front doors, one with a heap of cats, and a person with a tin and a line of cats in between.
- **The loser's part (G-35).** The robbed one stands at a bare mat, throws up both arms, and can walk and rattle in the same second.
- **The act for E2.** The last raid: up to three cats change doors with one rattle.
- **One price.** Every mishap costs cats in the yard and nothing else.
- **A player who stands still and presses.** The first press brings the free cat in front of the mat, which moves in. Later presses bring strolling cats that come within 170 px. In the model this player ends with fewer cats than "Act" in every round, and most of the 33.6 presses bring nothing. The lesson after two rattles without a cat: "Your neighbour has some. Go and rattle there!"
- **Before the second person comes (G-30).** The first one rattles, and three cats follow about without points. The press of the second one starts the round.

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

- **Kept from the starter:** as in pitch 1. **Replaced:** the rules, the tuning, the field, the events. Must: two mats, nine cats, the rattle with its ring, following, moving in, the count, end, restart. Could: names for the cats. Cut first: the strolling of free cats.
- **Riskiest assumption:** two raiders who pass each other all the time still feel that they act on each other. In the model a cat changes doors about once a second.
- **One-hour test:** circles for cats, two people, one round. Count how often one of them speaks to the other.

---

## Pitch 3. One More Box (the free pitch, for one person)

**One sentence for the booth.** "You only want to leave, but four aunts keep hugging you and piling boxes of food on your arms: get to the car with as many as you can."

**Meaning of the theme in the rule.** It is the people who never let you go without one more hug and one more box. The longer you stay in their arms, the more you take with you, and the worse the squeeze gets.

**Accepted words (gate 2).** Home, family, going home, "leaving home", relatives, "mum's food". On the screen the four carry only first names, and the counted thing is "Boxes".

### The rule in numbers

- **Round:** 75 seconds, then the car drives off. The result is the number of boxes in the car. Boxes on the arms at the end count for nothing.
- **A good round:** 107 boxes, the middle result of "Act".
- **Start:** the player at (330, 378). The car at (1130, 378) with a circle of 80 px. Four aunts at (480, 250), (640, 500), (760, 260) and (900, 480).
- **Steering:** 270, less 13 for each box on the arms, never under 110. During a hug the player stands still.
- **Aunts:** they walk towards the player at 50 all the time. An aunt who is called runs at 230 for 2.5 seconds.
- **The key outside a hug:** "Right, I'm off!" Every aunt within 380 px who is not dizzy runs to the player.
- **The key inside a hug:** the player slips out. All aunts of the hug are dizzy for 2.4 seconds: they stand and hug nobody. For 0.5 seconds nobody can start a hug. After every press the key rests for 0.5 seconds.
- **A hug:** begins when an aunt comes closer than 44 px. Other aunts who come that close join in. Each aunt puts one box on the pile when she takes hold and another one every 1.5 seconds.
- **The squeeze:** at the start of a hug its moment is drawn by chance, evenly from 1.3 to 3.5 seconds later. 0.45 seconds ahead of it all arms go up. At the squeeze half of the pile, rounded up, bursts open and is lost, and the hug ends as if the player had slipped out.
- **The car:** within 80 px of it the whole pile goes in at once.

**The plans of the model.** "Act" calls when two or more aunts are within 380 px and none is running, stands still while they run, stays in the hug until the arms go up or until the pile holds 14, slips out 0.3 to 0.5 seconds after the arms go up, and goes to the car with 9 boxes or when the time runs out. "Wait" is the stronger of a player who never presses and one who walks from hug to hug and slips out once at each raising of the arms.

### Three numbers

| | Measured | Limit |
|---|---|---|
| N1 | "Act" has the better result in 100% of rounds against the player who never presses (middle 51 boxes). Against the one who answers (middle 88) it is better in 97.5% and worse in 1.0% | A lead of 15 points or more: kept |
| N2 | Two aunts or more hold the player and have put on three boxes or more within 15 seconds in 100% of rounds, 15.7 times a round, first at second 2.1 in the middle round | 90%: kept |
| N3 | Theme: 2 (the aunts with open arms, the lit doorway behind them). Act: 3 (the hug, the swaying pile, the car with its boot open) | One of each: kept |
| Condition 2 | A good round is reached by "Act" in 54.5% of rounds, by "Wait" in 1.0% | 10 points: kept |
| By the clock, every 0.5 s | "Act" is better in 94.5% of rounds and worse in 5.0% | Kept |
| E2 | Does not apply: there is no rival, and the pitch shows no earlier best round | |

### Q1 to Q8 and E2

- **Q1.** Second 3: two aunts have a small figure in their arms, and boxes land on its pile. Second 6: the figure staggers to the car behind a tower of boxes. Second 10: four aunts run in with open arms, and the car sounds its horn.
- **Q2.** The aunts hug the player and squeeze the boxes flat. The player shouts: "Let me GO!", and a second later presses the key that calls them back.
- **Q3.** The hug that gives and holds at the same time.
- **Q4.** Two for steering and one short press.
- **Q5.** The call that brings several aunts at once beats waiting for them. It exists until about second 70.
- **Q6.** The key rests 0.5 seconds after each of 18.3 presses: about 9 seconds of 75, or 12%. For somebody who presses all the time, 146 presses fill 73 seconds with pauses, 97%, although each press takes effect when it counts. A press with no aunt in reach changes nothing.
- **Q7.** A fourth aunt runs in from behind while the player watches the arms of the hug. From 380 px she needs about 1.5 seconds. The call: "Suitcase, Rosa behind you!" She brings another box, so staying for her or slipping out depends on the pile and on the arms. The warning of the squeeze, 0.45 seconds, is too short for a call from the room. This question is in doubt.
- **Q8.** A tower of boxes with two legs under it and four pairs of arms around it.
- **The loser's part (G-35).** After a squeeze the figure stands covered in noodles and can walk at once.
- **The act for E2.** Does not apply, as above.
- **One price.** The squeeze and the late car both take boxes from the pile, and the pile is what the player looks at.
- **Limits.** 3 is kept with 75 seconds. 5 is kept: "One More Box" and "Boxes" name no theme. 1, 2 and 4 do not apply to one person; the key is still one.
- **A player who stands still and presses.** The first press calls the two nearest aunts, the others walk up, and each hug gives a box for each aunt before the next press ends it. The pile grows and the car stays at zero, because nobody carries it. The lesson at five boxes: "Take them to the car!"

### Product questions, as hypotheses

- **Why play it?** Everybody has tried to leave a visit and has been handed one more box.
- **Why this one?** The danger loves you, and calling it is the best move.
- **What is distinctive?** Greed and affection are the same act.

### Four pitch questions

- **The one sentence:** above.
- **What a bystander sees in ten seconds:** a person who tries to leave is caught by four aunts and disappears behind a tower of boxes.
- **The theme in the rule:** the people who make it hard to go are the reason to come back with full arms.
- **Who plays:** one person, and the room watches the tower.

### First playable, risk and test

- **Kept from the starter:** the round for one player, the result screen, the languages. **Replaced:** the rules, the tuning, the field, the events. Must: four aunts, the call, the hug, the squeeze with its warning, the pile, the car, end, restart. Could: a line of speech for each aunt. Cut first: the different faces.
- **Riskiest assumption:** a player dares to call the aunts instead of running from them.
- **One-hour test:** circles for aunts, one person, no text. Does the person press the key a second time outside a hug within 20 seconds?

---

## Recommendation

1. **Out You Go!** The act is seen from the back of a hall in the second second, the holes make every round look different, and the cabin that is destroyed by the fight over it is a picture of the theme. Its open point is whether strangers understand that only the one who is alone inside scores.
2. **That's My Cat!** It has the friendliest shout, "That's MY cat!", and the last raid turns more than one round in four. Its open point is the pause of the key, a third of the round.
3. **One More Box.** It has the warmest joke and the closest tie to people's own memories. One person plays while the others watch, and Q7 is in doubt.

What the owner should check with their own hands in pitch 1: whether the wait with a full run-up, 1.5 seconds at most, feels like a dare.

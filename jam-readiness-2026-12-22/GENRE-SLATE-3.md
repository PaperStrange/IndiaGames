# Slate 3: six demos, the outside comes first

Written by a game designer on 29 December 2026.

**How to read the marks.** [M] is an agent model: a small program played the rule with bots. [H] is a hypothesis that nobody has tested with people. Every statement about fun, laughter or understanding is [H], also where the mark is missing. In a pair such as "56 : 42" the first number is the share of rounds in percent that the first plan won, and the second is the share that the other plan won. Draws make up the rest.

All six models stand in `slate-3-models/`, each with its output beside it (`cake`, `glass`, `saw`, `cat`, `sprouts` and `trail`). A cell holds 400 rounds in `cake`, `saw`, `cat` and `sprouts`, 300 in `trail` and 1000 in `glass`. The bots answer a surprise after about 0.3 seconds. They have no hands and no nerves, so the tables show the balance of the plans and leave the fun open. The values named below are the values of the models.

**Keys.** Player 1 uses W, A, S, D and Space. Player 2 uses the arrow keys and Enter. These are the ten keys of the starter.

## The six kinds of game

The owner has asked for none of the six kinds, and none of them is the main rule of a game in the inventory. An owner's trick lives inside three of them.

| | Title | Kind of game | How the two stand to each other | Owner's trick inside | Look | Main sound |
|---|---|---|---|---|---|---|
| 1 | Was That Your Hand? | Bluff with a choice at the same moment | They hide something from each other | Circle of counters | House lights | Cloth and crumbs in the dark |
| 2 | Lift Your End! | Cooperation against the clock | They share one stake | None | Warning sign (team's find) | A pane of glass that sings |
| 3 | Pull, Don't Push! | Rhythm duel without a song | They act against each other on one tool | Circle of counters | One unbroken line | A saw through wood |
| 4 | Don't You Dare! | Two unequal roles | They act against each other with different abilities | Prepare, then one big hit | Slant | Porcelain that rattles |
| 5 | Eat Your Sprouts! | Ball sport with goals that walk | They act against each other in the open | None | Bite (a child of Slant) | Teeth through a crisp apple |
| 6 | Don't Cut Me Off! | Trail game | They act against each other in the open | None | Lit window | Rain on a window |

Slant and Bite belong to one family. By the look study, only one of the two goes into a final three.

## 1. Was That Your Hand?

**Genre:** bluff with a choice at the same moment.

**The rule in one sentence:** Each time the lights go out, both guests secretly reach for the cake, reach for the other one's plate, or guard their own plate with a fork, and the fuller plate wins.

**Goal line:** "Most cake wins!"

**The picture of the tenth second.** Two guests sit at a long table in the dark blue room. The lamp is on. Between them stands a cake of three slices. Slices lie on both plates, eight on the left and three on the right, and the number stands beside each plate. A fork still sticks in the table where a hand was a moment ago. The three slices can be won, and the slices on the plates can be lost.

**Keys.** The key points at the thing on the screen.

| | Reach for the cake | Reach for the other plate | Guard the own plate |
|---|---|---|---|
| Player 1, sitting on the left | W | D | A |
| Player 2, sitting on the right | Up | Left | Right |

The last press before the lights go on counts. A player can therefore press one key loudly and change to another. The sound is the same for each choice.

**Rule in numbers.** The round opens with 1 second of light. Then 15 nights follow, 4 seconds each: 1.5 seconds of light with a new cake, 1.5 seconds of darkness for the choice, 1 second of light with all arms stretched out. Each cake has one slice or three, and both cases are equally likely. Each plate starts with four slices.

| This choice | meets this one | Result |
|---|---|---|
| Cake | Guard | The whole cake goes onto the plate |
| Cake | Cake | The hands bump, and nobody gets it |
| Other plate | Cake | The thief takes two slices, and the eater gets the cake |
| Other plate | Guard | The fork hits the hand, and the thief pays one slice |
| Other plate | Other plate | Each takes two from the other |
| Any choice | No key pressed | The sleeper guards nothing and gets nothing |

**The conditions.**

- **C1.** There is one cake, two plates and one number on each plate.
- **C2.** Each choice is an answer to the other person, and both choose in the same 1.5 seconds. Fifteen choices make a round.
- **C3.** The result screen and the title show the rounds won by each guest as clean plates in a pile.
- **C4.** *The eater* mostly takes the cake. *The thief* mostly takes from the plate. They are level: 47.5 : 46.8 [M]. The counter to the thief is the guard with the fork, 79.8 : 16.8. The counter to the eater is a hand that always goes to the plate, 70.0 : 25.0. A person who remembers the last five choices of the rival beats the eater 68.3 : 26.8 and the thief 77.0 : 19.3 [M]. A guest who presses nothing wins no round against any other plan.
- **C5.** Round seven is **Wedding Cake**: every cake has three slices. The eater then leads the thief 56.3 : 37.8, where the two were level in round one, so the hand on the plate becomes the answer that both expect [M]. Round four is **Diet Day**, with cakes of one slice, and the thief leads 54.0 : 40.5 [M]. The guest who lost the last round starts with two more slices, which gives 59.9 : 33.2 between two equal players [M].
- **C6.** The main action is the reach in the dark: a hand over cloth and crumbs. It uses the snow texture of the sound study at a higher pitch, 10 to 14 tiny crackles, never the same variation twice in a row. The knife texture plays when the light shows a hand in the cake.
- **C7.** 61 seconds.

**Look.** House lights, picked by the owner. The darkness is the reason for not knowing, and "all lights on" is the reveal. In the dark only two pairs of eyes are left on the screen. The two delicate things are the hands and the cake.

**The largest risk in three hours.** The reveal lasts one second, and it has to show nine pairs of choices so that a watcher understands each one. The arms, the fork and the moving slices need about half of the drawing time. The three poses of an arm come first, and the table of nine pairs is checked by script. The second doubt is one for people: a friend may feel that the first five nights are pure chance.

## 2. Lift Your End!

**Genre:** cooperation against the clock.

**The rule in one sentence:** Two workers carry one pane of glass across a busy street, both lift at the same moment to let the cars pass underneath, and together they need enough whole panes before the time is up.

**Goal line:** "Four whole panes beat the street!"

**The picture of the tenth second.** Two sign people stand on both sides of the last lane, and the glass spans it. A car is coming. One worker already holds the glass high, and the other end is still low, so the glass tilts. Four outlines of panes stand on the van at the edge, all of them still open, with the clock beside them. The pane can be delivered or smashed in the next second.

**Keys.** Player 1 walks with W, A, S, D and holds Space to lift the own end. Player 2 walks with the arrow keys and holds Enter to lift the own end.

**Rule in numbers.** The street has three lanes of 140 pixels. The pane is 200 pixels long, so it reaches exactly across one lane. The workers bring one pane to the right and the next one to the left, so no walk is wasted. Arms hold for 4 seconds. When one end stays up alone for 0.6 seconds, the pane slides off. After a smash it takes 2 seconds until a new pane is in the hands.

There are two ways across a lane:

- **Under.** The front worker crosses, both lift, cars pass under the glass, and the back worker follows. Each crossing needs a gap of about 0.9 seconds.
- **Sideways.** The two turn the glass along the lane and walk side by side. It never touches a car, and it needs a gap of about 1.6 seconds.

**The conditions.**

- **C1.** Everybody knows what happens to a pane of glass in traffic. The open outlines on the van say how many are missing.
- **C2.** The two hold one stiff pane, so each step of one pulls the other. The stake is shared: both win the round or both lose it.
- **C3.** The board says "You two" against "The street", in rounds won. A smaller line under it counts whose end broke each pane. I expect this line to start the arguments, and it brings back a part of the competition that the friends praised.
- **C4.** The rival is the street, and it has an answer to each way. Trucks are too tall for *Under*. Columns of motorbikes leave too little room for *Sideways*. The share of rounds in which two bots bring at least six panes [M]:

  | Street | Always under | Always sideways | Choose by the lane |
  |---|---|---|---|
  | Plain street | 71% | 17% | 90% |
  | Truck Street | 35% | 75% | 96% |
  | Bike Rally | 83% | 1% | 83% |

- **C5.** Round three is **Truck Street**, round five is **Bike Rally**, and round seven is **The Long Pane**: the glass is longer, turning takes 0.9 seconds, and going sideways reaches six panes in none of 1000 rounds. Choosing by the lane then brings no more than always going under, 70% and 71%, so the pair has to find a gap between two trucks [M]. The target starts at four panes, rises by one after a round won and drops by one after a round lost.
- **C6.** The main action is the lift: the glass sings like a bell in the wind, with one to three strikes. When both lift within 0.25 seconds, the two notes ring together. When one is late, the second note is bent. The smash is the loudest sound of the game.
- **C7.** 75 seconds.

**Look.** Warning sign, the team's find. Two workmen from a road sign carry glass with a straight face. Each kind of lane has its own sign shape. The delicate things are the poses of the two smashes and the glare on the pane.

**The largest risk in three hours.** Two people steer one stiff object. When both pull in different directions, the pane must turn and drag in a way that feels like weight, and neither worker may shake or pass through a car. The starter also knows a winner and a loser and has no word for "both". The model leaves the steering out: it gives each pair a slip in 4% of the lifts, and real strangers will slip more often, which is why the target starts at four. For the friends, who praised competition, this demo is the test of the opposite.

## 3. Pull, Don't Push!

**Genre:** rhythm duel without a song. The two players make the beat for each other.

**The rule in one sentence:** Two people pull one long saw in turns, a longer pull cuts deeper, and whoever cuts the last ring keeps the log.

**Goal line:** "Cut the last ring, keep the log!"

**The picture of the tenth second.** One single line runs from the left hand over the saw to the right hand. It is halfway through a thick log, and four rings are still whole. The left player has one log on the pile, the right player none. The blade is moving to the left at this moment. The log can be won with the next two pulls.

**Keys.** One key each. Player 1 holds Space to pull and lets go to stop. Player 2 does the same with Enter. Steering keys do nothing in this game, and the title shows only the two keys.

**Rule in numbers.** One ring takes 0.4 seconds of holding, and a pull cuts one, two or three rings. A log has 7 to 12 rings, and all of them can be counted on the screen.

- **Your turn** begins when the other one lets go. The blade springs back for 0.15 seconds. A press in the 0.45 seconds after that takes the saw.
- **Too early:** the saw jams, and the other one pulls again.
- **Too late:** the other one may pull again.
- **The snatch:** when a pull goes into its third ring, the blade bends for 0.2 seconds. A press in this moment tears the saw away, and the whole pull counts for nothing. A person cannot wait for the sign, because it is gone before the hand answers. The snatch is a guess about the rival.

The loser of a log starts the next one.

**The conditions.**

- **C1.** The log, the rings that are left and the two piles stand on the screen. The saw shows whose turn it is by its direction.
- **C2.** Both hold one saw. Each pull sets the moment of the rival's next press, so nobody plays against a track.
- **C3.** The board shows rounds won as notches in a beam, on the result screen and on the title.
- **C4.** *Counting:* a player who leaves four or eight rings can always answer the rest. *Snatching:* a player tears long pulls away. Counting leads a player who snatches at seven of ten chances by 49.0 : 33.5. A player who snatches at every chance beats counting 49.8 : 35.5. The counter to that is bait, a pull of exactly two rings, which makes the snatcher jam: 94.0 : 1.8. Counting beats bait 99.8 : 0.3. Three plans stand in a circle, and "always pull long" loses to a snatcher 19.3 : 71.8 [M].
- **C5.** Round seven is **Matchsticks**: logs have only four to six rings. Counting loses its lead over the snatcher, 45.5 : 48.3, and nearly every pull can be the last one [M]. Round four is **Wet Wood**, in which the blade bends for 0.3 seconds and invites the snatch; this change is not in the model.
- **C6.** The main action is the pull itself: a rough stroke through wood with one short burst of teeth for each ring. The strength is the length of the pull, which both can see. Player 1 sounds lower than player 2. It comes from noise and tiny breaks, as in the owner's examples of a knife and rain.
- **C7.** 60 seconds, about nine logs.

**Look.** One unbroken line, picked by the owner. The line is the player, the arm, the saw and the other player. The log is the one filled shape. When it is cut through, the ends whip back and the ground turns cream for half a second. The delicate things are the two hands.

**The largest risk in three hours.** The game lives from moments of 0.15 to 0.45 seconds. Each sound of the starter begins 0.1 seconds after its press, and the held saw sound has never been built. The delay is repaired first, and the reason for each jam has to be visible: too early, too late or snatched. The second doubt is the counting. A friend who finds it wins nearly every log against one who has not found it, and only a snatch answers it.

## 4. Don't You Dare!

**Genre:** two unequal roles.

**The rule in one sentence:** For half a round you are the cat who pushes the china off the shelf, then you are the butler who saves it, and the cat who broke more wins.

**Goal line:** "Most broken china wins!"

**The picture of the tenth second.** A long, crooked shelf runs across the yellow screen with five things on it and one gap. A black cat stands at the left end with a paw on a teapot and looks at the butler. On the right a vase rocks on the edge, and it will drop in about a second. The butler is halfway between the two. Three broken pieces are drawn beside the name of the cat. The vase can be broken or saved.

**Keys.** The cat walks with A and D, or with the left and the right arrow. A held Space or Enter pushes the thing under the paw. The butler walks with the same keys, and Space or Enter reaches up and puts back a thing that rocks. He catches whatever drops onto his tray without pressing. At half time the players change roles and keep their keys.

**Rule in numbers.** A round has two halves of 35 seconds. Six things stand 192 pixels apart. The cat runs 520 pixels a second and the butler 430.

- **Nudge:** hold for 0.25 seconds and let go. The thing rocks and drops by itself after 2.4 seconds.
- **Push:** hold for 0.7 seconds. The thing drops at once.
- A thing takes 0.7 seconds to reach the floor. A new one stands on the shelf 2 seconds after a loss or a catch. Putting a thing back takes the butler 0.45 seconds.

**The conditions.**

- **C1.** A cat, a shelf and a person below with a tray need no explanation. With the prepared strike the first thing breaks after 3 to 6 seconds, whatever the butler does [M].
- **C2.** The butler watches the paw at every moment, and the cat watches the feet. Each act of one changes where the other has to be.
- **C3.** The board shows rounds won as paw prints, on the result screen and on the title. The second cat sees the number to beat.
- **C4.** The cat has two ways: *push far away* from the butler, or *prepare and strike*, with two nudges and then a push at the other end. The butler has two answers: *stand under the cat*, or *tidy up* whatever rocks. Things broken in one half [M]:

  | | Butler stands under the cat | Butler tidies up |
  |---|---|---|
  | Cat pushes far away | 0.0 | 12.6 |
  | Cat prepares, then strikes | 20.0 | 7.9 |

  Each butler stops one cat and loses to the other. A butler who does both holds the prepared strike to 6.7. A butler who stands still loses 21 things or more.
- **C5.** Round seven is **Fishing Line**: a thread ties each thing to the one half a shelf away, and a nudge rocks both. Against the best butler the cat now breaks 13.2 things with nudges alone and 9.0 with the prepared strike, where it was 2.1 and 6.7 in round one, so the best plan changes [M]. Round four is **Velvet Cushions**: things drop for 1.1 seconds, and pushing far away brings 5.7 where it brought 12.6 [M].
- **C6.** The main action is the paw on the china: a run of two to four porcelain clicks that gets quicker towards the edge. The kinds of china have different pitches. The crash is the loud, rare event, and the music stops for it.
- **C7.** 70 seconds.

**Look.** Slant, picked by the owner. No line of this look is level, so a shelf on which everything slides fits it. The cat's paw is the tip of one slab, and the butler's arm is the tip of the other. The delicate things are the face of the cat and the breaking china. Six things on the field stay under the limit of ten in the look study.

**The largest risk in three hours.** The starter gives both players the same rules, the same start and the same help. Here the roles, the bots, the lessons and the score differ for each half, and the change at half time has to be understood in about three seconds. Both roles are written as one table of abilities from the first hour on. A second doubt: when one role is much more fun than the other, the friends will say so within two rounds.

## 5. Eat Your Sprouts!

**Genre:** ball sport with goals that walk.

**The rule in one sentence:** Two hungry heads snap up strawberries with an open mouth, and with a closed mouth they knock a huge sprout into the open mouth of the other one.

**Goal line:** "Most points win! Strawberry 1, sprout in the other mouth 5."

**The picture of the tenth second.** Two huge heads stand on a violet field. The right one has its mouth wide open in front of a strawberry. A sprout as large as its nose flies towards that mouth, in the colour of the left head, which has just hit it. The score is 6 to 1. The strawberry gives one point, and the sprout costs five.

**Keys.** Player 1 steers with W, A, S, D and holds Space to keep the mouth shut. Player 2 steers with the arrow keys and holds Enter to keep the mouth shut.

**Rule in numbers.** An open head moves 360 pixels a second, and a shut one 250. A shut head knocks the sprout away at 1100 pixels a second. A mouth stays shut for 1.6 seconds at most and then gasps for 0.7. After a strawberry the head chews with an open mouth for 1 second. One strawberry is on the field, and the next one comes 3 seconds after it is eaten.

The sprout wears the colour of the head that hit it last. It only goes into the mouth of the other one, and only while it flies. A head that has swallowed one turns green and keeps its mouth shut for 1.5 seconds.

**The conditions.**

- **C1.** One thing is sweet, one thing is a sprout, and both heads are goals. The two values stand in the goal line.
- **C2.** Every strawberry opens a mouth for the rival. The sprout belongs to nobody until it is hit.
- **C3.** The board shows rounds won as dessert plates licked clean, on the result screen and on the title.
- **C4.** *The eater* goes for strawberries and shuts the mouth when the sprout comes. *The striker* hunts with the sprout. *The ambusher* waits beside the strawberry. The eater beats the striker 56.3 : 42.0, the striker beats the ambusher 59.8 : 35.3, and the ambusher beats the eater 52.5 : 44.5 [M]. The last of the three leads is 8 points and may be chance. A head that never shuts its mouth loses to the striker 10.0 : 89.3 [M].
- **C5.** Round seven is **Second Helping**: two sprouts fly at the same time. The eater loses the lead over the striker, 48.0 : 49.8, and a player who hits only when the other one eats now beats the eater 63.3 : 33.5 after 46.8 : 50.3 in round one [M]. Round three is **Strawberry Rain** with three berries, and the eater's lead over the striker grows to 66.8 : 32.3 [M].
- **C6.** The main action is the bite: teeth through a crisp apple, the knife texture of the sound study with three or four skin breaks. An open mouth is silent, and each shutting is a crunch. The sprout in the mouth is a dull, wet sound and the loudest of the round.
- **C7.** 60 seconds, with about five sprouts eaten between the eater and the striker, worked out from their points [M].

**Look.** Bite, the child of the owner's pick Slant: violet, lime and black, and two slabs that close like a mouth. Here each head is such a pair of slabs. The delicate things are the teeth and the green face. In the trial of this look, player two reached a contrast of 2.06 in the usual figure, and the limit is 3, so the outline of player two is the first thing to repair.

**The largest risk in three hours.** The feel of the ball. The model came to its circle only with the values above, and it assumes that a player overlooks one flying sprout in four. When people overlook fewer, the eater becomes too strong; when they overlook more, the striker does. The point value of the sprout is the number that repairs both, and it is changed first after the first round between people.

## 6. Don't Cut Me Off!

**Genre:** trail game.

**The rule in one sentence:** Two lamps race through a dark window, every pane they pass stays lit and becomes a wall, and whoever runs into a lit pane gives the other one four points.

**Goal line:** "Most points win! Moth 1, crash of the other lamp 4."

**The picture of the tenth second.** A dark window has 18 panes across and 9 down. An amber path and an ice-blue path wind through it, and the amber one has closed off a corner. The blue lamp is inside with about ten dark panes left. A moth sits outside. The score is 2 to 1. The blue player sees that the room is getting small, and so does everybody behind the chairs.

**Keys.** Player 1 turns with W, A, S, D and hops with Space. Player 2 turns with the arrow keys and hops with Enter.

**Rule in numbers.** The lamps never stop and move one pane in 0.15 seconds. The hop jumps over exactly one pane and can be used again after 4 seconds, which the lamp shows by its flame. A moth gives one point, and the next one can be eaten 3 seconds later; its shadow shows the place before that. After a crash the window goes dark pane after pane for 1.2 seconds, and both start again. A lamp waits at its start until its player presses a direction or 1.5 seconds have passed, so that nobody crashes before the first press.

**The conditions.**

- **C1.** A lamp, its path and a room that gets smaller explain themselves. The two values stand in the goal line.
- **C2.** Every pane that one player lights is a wall for the other. There is one shared window and no own half.
- **C3.** The board shows rounds won as lit panes above the window, on the result screen and on the title.
- **C4.** *Fencing* takes the larger room and lets the rival run out of space. *Gathering* takes the moths and leaves the rival alone. They are level: 45.3 : 49.7 [M]. The counter to gathering is a fence that has the moth inside, 73.3 : 23.3. The counter to plain fencing is to gather and always keep an exit, 71.3 : 27.0 [M]. The hop is the way out of a closed fence, so a fence works best while the flame of the rival is small.
- **C5.** Round seven is **Open Window**: a lamp that leaves on the left comes back on the right. Corners lose their worth, and fencing drops from level to 22.7 : 71.7 against gathering [M]. Round four is **Two Moths**, which gives the player who is not being chased something to do; this change is not in the model.
- **C6.** The main action is the step onto a new pane: one raindrop on glass, each a little different. One lamp makes a drizzle, both together a shower, and at a crash the rain stops. For a player's own act, the hop, a deeper drop answers.
- **C7.** 60 seconds, with several crashes in each round.

**Look.** Lit window, the owner's pick "Lamp behind glass". Its sentence is "the window keeps your colour where you have been", which is the rule of this game. The look file exists as a trial. The delicate things are the rose and the kite of the two lamps. The unlit glass is the dark green of the look study.

**The largest risk in three hours.** The movement is a grid of steps, and the starter moves its players freely with physics. A quick double turn within one step must not get lost, so the game keeps the last two presses of each player. The bots need to look ahead for the checks. For the evening the risk is another one: many people know games of this kind, so a friend may enjoy it at once and forget the name the next day.

## What the models leave open

- In *Pull, Don't Push!* the bots hit the moment of the snatch with a spread of 0.05 seconds. A person who is less exact jams more often, and the snatch is then worth less.
- *Was That Your Hand?*, *Don't You Dare!* and *Pull, Don't Push!* depend on reading a person. A bot shows that reading pays. Whether two friends enjoy reading each other is for people.
- *Lift Your End!* has no model of the steering, and the values for its slips are assumed.
- Whether a sound pleases is for the owner's ear.

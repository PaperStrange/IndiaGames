# Lift Your End!

1. **The feeling:** "Together!" (hypothesis). It comes at about second 5, when the first car drives through under the glass (middle of 600 rounds: second 4.8 for strangers, 3.9 for a practised pair), and the sign for a watcher is that both lift keys go down within a quarter of a second and one of the two calls "Now!" or "Up!".
2. **The best plan and its answer:** One player who carries the round alone wins 0% in every plan that reads only the screen, the pair that works together 96% (strangers 72%). The pair's best plan of round one is to walk one behind the other and lift for each car, it wins 96% there and loses on Truck Street, 0%, also when the pair waits for a gap for the level glass, 0%. Turning the glass wins 100% there, with a turn back and a lift for the cars or without (strangers 72%, 2%, 2%, and 89% to 92%).
3. **The numbers of the second version:** one pane more than the round has, `extraPanes` 0 → 1 (best plan of round one, practised 96% → 82%, strangers 72% → 38%); the heavier glass, `worker.response` 14 → 9 (96% → 94%, strangers 72% → 67%); quick shoes, `worker.walkSpeed` 270 → 310 on Plain Street and in Rush Hour only (96% → 97%, strangers 72% → 80%).

Every sentence here on fun, laughter, understanding or how something feels is a hypothesis. Numbers marked [M] come from an agent model: two programs that exchange nothing play the real rule of the game, 600 rounds for each value. `model/TABLES.md` holds every table with its command and seed. "Strangers" and "practised" are pairs with assumed mistakes, listed there. Numbers marked [C] come from the check by the game master, `CHECK-BRIEF.md`.

## Brief

**Genre.** Two people on one side against the clock.

**The rule in one sentence.** You two carry one pane of glass across a busy street, both lift at the same moment to let a car drive through underneath, and enough whole panes on the other side beat the street.

**Goal line.** "Three whole panes in 60 seconds!" On Truck Street it reads "Two whole panes in 60 seconds!". The number is `round.panesNeeded`, and as many outlines of panes stand at the top.

**Who plays.** Two people at one keyboard, on the same side. Both win the round or both lose it.

**The verb.** Walk with your end, and lift it together.

**The three product questions** (hypotheses). *Why play it:* two people hold one breakable thing and have to say "now" at the same moment. *Why this over the alternatives:* one key each besides walking, and the first car comes within seconds. *The distinctive experience:* a stiff pane that passes every step of the partner on to your own hands.

**The view.** The street is seen from above, and the people and vehicles on it stand upright like figures of road signs. A figure is 160 high and is drawn upwards from its feet. The rule knows only the feet: a circle with a radius of 22. What stands lower on the screen is drawn in front. The feet stay between y = 240 and y = 700, so a head never goes above y = 62 and the goal line, the clock and the panes have the strip above it.

**The picture of the tenth second.** A blue ground with three vertical lanes. A sign man with a helmet and a sign man with a suitcase stand on the two sides of a lane, with one long pane between them. A car is coming down that lane. One end of the glass is already up and the other is still low, so the pane hangs crooked. Three outlines of panes stand at the top, often with the first one just filled, and the clock beside them. *What wins:* full outlines. *Who is ahead:* the clock is a bar cut into as many parts as the round has panes, and the pair is ahead when more outlines are full than parts are used up. With the best plan a pane has been delivered or smashed by second 10 in 82% of the rounds (practised) and 70% (strangers), and in 100% a car has passed under by then or one of the two has happened [M].

**Keys.** Player 1 walks with W, A, S, D and holds Space to lift the own end. Player 2 walks with the arrow keys and holds Enter. Keys alone; no other key has a use in the round.

### The rule in numbers

All values stand in `src/tuning.js`. Lengths are pixels of a world of 1280 × 720.

- **Street.** From left to right: a bank of 315, then three lanes of 130 with two islands of 130 between them, and a bank of 315. The first and third lane run down the screen, the middle one runs up.
- **Pane.** 260 long, which is one lane and one island. So when both walk one behind the other from kerb to kerb, both arrive at the same time.
- **Walking.** Full speed 270 a second, 80% of it with the own end lifted.
- **Steering.** Each worker asks for a speed of the own end. The mean of the two speeds moves the pane, and their difference across the pane turns it. The difference along the pane cancels out. The pane approaches the asked speed with a rate of 14 a second, which gives it weight. Four things follow:
  - both the same way: full speed;
  - one alone along the pane: the partner is dragged, at half speed;
  - one alone across the pane: only the own end swings, at full speed;
  - both apart along the pane: nothing moves and nothing shakes.
- **Lift.** An end is up 0.2 seconds after the press; it counts as high from 70% of the height. Cars pass under when both ends are high. Arms last 4 seconds, come back at 1.5 seconds for each second of rest, and rest for 1 second after they have given out.
- **Slide.** When one end is high and the other is low for more than 0.6 seconds, the pane slides off the low end.
- **Vehicles.** A car is 88 wide and 140 long, drives 300 a second and fits under. On Plain Street the time between two cars is 1.5 to 2.0 seconds, and 2.1 to 2.5 in 15% of the cases. A truck is 100 wide and 240 long, drives 450 a second on Truck Street and is too tall. A vehicle enters 250 before the edge of the picture; an arrow at the end of its lane lights up from that moment.
- **The closed lane.** The first round of a sitting with two people begins with the first lane closed and the clock standing. Player 2 pulls the partner once, then player 1 pulls back, and the lane opens (part 2 of the build list).
- **Opening.** The first lane is empty when the clock starts, and its first vehicle reaches the glass at second 4.0 (`traffic.firstAtGlassSeconds`), in every round. Its arrow lights at second 1.6 for a car and 2.4 for a truck. The other two lanes are busy from the start.
- **Smash.** Four causes, each with its own sign: a worker is touched by a vehicle; a vehicle meets a low pane; a truck meets the pane; the pane slides off. The vehicle stops at a worker and never drives over one. The knocked figure slides to the kerb. 2 seconds later both stand with a new pane at the shop from which this one had come.
- **Delivery.** A pane counts when both workers have left the last lane. After 0.5 seconds the next pane is in the same hands and goes back the other way, so who walks in front changes with every pane.
- **Round.** 60 seconds; three panes on Plain Street and in Rush Hour, two on Truck Street. The last pane ends the round at once, on Plain Street after 35 seconds (practised) or 42 (strangers) on average [M].

**The numbers of the second version** are the list `SECOND_VERSION` in `src/tuning.js`. `createRoundState(roundName, seed, secondVersion)` takes an array of their names: `onePaneMore`, `heavierGlass`, `quickShoes`. A change counts from the next round on, never inside a running one. `quickShoes` has no effect on Truck Street: there it brings a pair that waits for a gap close to the pair that turns the glass [C].

**The shared thing that both can lose.** The pane in their hands, and with it the time of the way it has come. The line "Street: 2, you two: 3" counts rounds won in this sitting. The game shows which end broke the pane, by a crack at that end; it keeps no count of guilt.

**What comes toward them without a press.** The next car in every lane.

**Two ways to cross, and why this is a decision.** One behind the other needs a gap of 1.0 to 1.2 seconds in each person's own lane and an agreement for each car. Side by side, with the glass along the street, needs a gap of 1.9 to 2.1 seconds in one lane, and there the lift only saves a pane that comes too late. Both values are arithmetic with a quarter of a second to spare. On Plain Street the first way wins 96% and the second 84% (strangers 72% and 35%) [M]: the second is a way that can win and that a careful pair may prefer. On Truck Street every gap is long enough for side by side, and the gaps between trucks are too short for a level pane. A pair that turns the pane once can walk across all three lanes; a pair that turns it back for the cars has to lift.

**Why the trucks drive faster than a person walks.** A truck is 100 wide and a worker reaches 22 to each side, so a crossing takes 144 pixels at 270 a second, 0.53 s, plus 0.07 s until the glass moves at full speed. At the speed `v` of the trucks:

| Seconds that a gap has to last | Sum | `v` = 260, gap 2.4 to 2.8 (0.1.0) | `v` = 450, gap 1.9 to 2.1 (from 0.2.0 on) |
|---|---|---|---|
| Level pane | 0.53 + 0.07, + 260 / 270 for the length of the glass, + 0.15 because the front worker drags the partner for one reaction time of 0.3 s, + 44 / `v` | 1.88 | 1.81 |
| Turned pane | 0.53 + 0.07, + (260 + 44) / `v`, because the truck drives along the whole glass | 1.77 | 1.28 |
| Room to spare, level | gap less the sum | 0.52 to 0.92 | 0.09 to 0.29 |
| Room to spare, turned | gap less the sum | 0.63 to 1.03 | 0.62 to 0.82 |

The turn saves 0.96 s of walking and costs 260 / `v` seconds of truck. It pays when the trucks are faster than the 270 of a walk, and the more so the faster they are. A shorter gap alone takes the same from both ways.

**The gap between the cars of Truck Street.** A car drives 300 a second, so it needs 1.01 s along the whole turned glass. With 0.60 s for the way across, a turned pane asks for 1.61 s, and a pair that starts 0.3 s after it sees the car leave asks for 1.9 s. The gap is 2.4 to 2.7 s, which leaves 0.5 to 0.8 s for a start that is late or apart. A pair that turns once, walks up to each kerb and crosses behind each vehicle wins 100% of 150 rounds with a reaction of 0.3 s, 93% with 0.4 s and 33% with 0.5 s, the last two with starts up to 0.2 s apart [M, `tests/taught-pair.mjs`].

### The conditions

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| A rule seen in ten seconds | Glass and traffic explain each other. | Second 10: see the picture above. A person who only watches says what wins. |
| How the two stand to each other | On one side, on one stiff pane. Each step of one moves the other or loads the other's hands. | The longest time in which neither can change anything for the other is 2.0 seconds, after a smash [M]. |
| The danger's answer to the best plan | Trucks are too tall to lift for. | 96% on Plain Street, 0% on Truck Street, with and without waiting for a gap [M]. |
| One player cannot do it alone | Without the partner's lift the pane slides off or is hit; with the partner dragged the pair is half as fast. | 0% in every plan that reads only the screen: nine plans on each of Plain Street and Truck Street [M]. |
| No key held down wins | Arms last 4 seconds. | Both lift keys held all the time: 1% on Plain Street, 0% on Truck Street (strangers 1% and 0%) [M]. |
| Something that differs | Round 3. | The table of the named rounds. |
| The lift counts in every round | Nobody lifts for a truck. In the middle lane of Truck Street the lift is one of two ways, for a pair that turned the pane back. | Truck Street with the pane turned back and without a lift: 77%, with it 100% (strangers 40% and 89%) [M]. |
| One textured sound | The lift. | Rules R1 to R14 of the sound study. |
| Length | At most 60 seconds. | The clock ends every round. |

### The named rounds

Each cell gives practised and strangers [M].

| Round | Name and line | What changes | One behind the other | Side by side | Turn for trucks, lift for cars |
|---|---|---|---|---|---|
| 1 | "Plain Street" | The plain rule, three panes | 96%, 72% | 84%, 35% | the same as one behind the other |
| 2 | "Rush Hour: lift again and again" | 1.4 to 1.8 seconds between cars, 2.0 to 2.6 in 15%, three panes | 94%, 62% | 7%, 4% | the same as one behind the other |
| 3 | "Trucks: too tall!", "Trucks: turn the glass. Cars: lift it." | Lanes one and three carry trucks at 450 a second with 1.9 to 2.1 seconds between them; 2.4 to 2.7 seconds between the cars of the middle lane; two panes | 0%, 2% | 100%, 92% | 100%, 89% |

On Truck Street a pair that stays one behind the other and waits for a gap for the whole pane wins 0% of the rounds when practised, 2% as strangers and 1% as clumsy strangers [M, `model/TRUCK-STREET.md`]. In 0.1.0 it won 70%, 21% and 7%. With the turn the three pairs win 100%, 89% and 75%. A bolder pair that runs level right behind a truck won 39%, 12% and 9% on the street of 0.2.0 (200 rounds) [C, `CHECK-0.2.0.md`]; on the street of 0.2.1 it is unmeasured. One person beside the computer partner wins 100%, 99% and 98% there with the turn. Clumsier strangers win 46% of round 1, 38% of round 2 and 75% of round 3 with the best plan of each, so for a pair that has understood the turn round 3 is the easiest of the three. Round 1 is therefore won by the two kinds of strangers in 72% and 46% of the rounds; which of them a real pair is, only people show. After round 3 the list starts again with round 2. On Truck Street each lane has a sign at both ends for the whole round: the truck lanes a pane along the lane beside a truck, the car lane a pane across it with a car under it. The line under the name says both rules in words. The lesson of the turn has two halves: behind the first truck lane, passed side by side, it says "turn it back, then lift for the cars", until a car has passed under the glass or the car lane lies behind both.

**Help after lost rounds.** After two rounds lost in a row the street asks for one pane fewer, never for less than one, until the pair wins (`HELP` in `src/tuning.js`). The line before the round says so: "Street goes easy: only two panes". With one pane fewer, strangers and clumsy strangers win [M, tables 7 and 9 of `model/TABLES.md`]:

| Round | Strangers, the plain goal | Strangers, one fewer | Clumsy strangers, the plain goal | Clumsy strangers, one fewer |
|---|---|---|---|---|
| 1 | 72% | 93% | 47% | 76% |
| 2 | 62% | 90% | 37% | 71% |
| 3 | 89% | 98% | 75% | 92% |

**What the street says while the pair plays** (`HINTS` in `src/tuning.js`). The building that the pane goes to has a frame as long as the pane is carried. An arrow on the next island or bank in front of the pair shows the way from each new pane on until both are behind the first lane, and again when the pane has made no way for 4 seconds. The first delivery of a sitting says "Next pane: back the other way!" for 2.6 seconds in the place of the goal at the top. When 1.4 seconds of the arms are left (`tiringSeconds`), "Arms tired!" stands at that player, sweat flies and the head tips, back with the arms high and forward with the arms low; when the glass comes down, "Arms gave out!" stands there. A person who is hit by a car reads "Stay out of the lane!". The second smash of one kind in a round brings back the lesson that prevents it; on a street with trucks the lesson of the turn keeps its place until the pair has turned. A pair that has stood for 5 seconds sees a frame blink around its lesson; with reduced motion the frame stands still.

### The sound of the lift

The main action is the lift, with the texture "A bell in the wind" from the sound study: the glass sings.

- **Strength 1 to 3** is 1 plus the number of vehicles that have passed under this pane, at most 3. Both see it: each passed car leaves one bright stripe on the glass, up to two stripes. The event `lift` carries `strength`.
- Player 1 sounds an octave below player 2. When the second end goes up within 0.25 seconds of the first, the event carries `together: true` and both notes ring as one clean pair. Later than that, the second note is bent by one semitone [H]. On Plain Street, one behind the other, 82% of the lifts of the practised pair and 61% of those of the strangers are together [M].
- The first strike comes on the press, as rule R7 asks. The texture's 0.9 seconds of ring are cut to 0.35, so that strikes that follow each other quickly stay apart.
- Rare events, at least 4 dB above the lift: the smash (glass, with a different first noise for each cause) and the delivery. A pane that hangs crooked creaks from 0.3 seconds on, as the warning before it slides.

### The look: Warning sign

Blue ground `#0b4fb3`, white `#ffffff`, black `#0b0f14`, red `#c4122f`, green `#0b7a43`. Player 1 is filled white with a helmet; player 2 is black with a white edge of 6 and carries a suitcase on the back. Lanes are black, islands and banks blue. Cars are white sign cars, and trucks are white with a red edge and stand half as high again as a figure. Words stand on black or blue. The ground turns red for half a second at a smash and green at a delivery, and each of the two has its own shape on the sign.

**The two delicate things:** the pane that tilts with its glare (its two ends are drawn at the real height of each end), and the poses of the two figures at the four kinds of smash.

### Build order

1. *First playable.* The rule stands in `src/rules.js` and its values in `src/tuning.js`. `step(state, inputs, seconds)` returns `{ round, events }` and uses no Phaser. The scene draws `round.workers`, `round.vehicles` and `round.pane`, and as many outlines as `round.panesNeeded`. The keys, one round, the result "You two beat the street" or "The street wins", restart. Replaced from the starter: motes, shades, dash, combo, lives, the score of each player and the winner of two. Kept: the fixed step, input, languages, title, pause, sound layer, the look file.
2. *The lift's sound, the tilt of the glass, the four signs of the smash.* A person tries the keys here.
3. *Round 3 with the turn*, its goal of two panes, and the name of the round and its line before the clock starts.
4. *Look and sound to the end.* Round 2, the line of rounds won.
5. *A partner played by the computer.* `createWorkerBot` in `src/bots.js` plays either end from the state alone, and `src/partner.js` makes the partner from it.
6. *Version 0.2.0.* The parts 1 to 6 of the build list: the rule and the values, then the screens, then the drawings and the words.
7. *Version 0.2.1.* The gap between the cars of Truck Street, 1.4 to 1.6 → 2.4 to 2.7 seconds, and the lesson of the turn that stays.

**The first check of the engineer:** the same seed and the same keys give the same last state in Node and in the browser. `model/physics.mjs` is the test for shaking and overlaps.

### The largest risk and its way out

Two hands pull on one pane, and no program can say whether that feels like weight or like a fault. In 1,000 rounds with random keys no worker overlapped a vehicle, the distance between the workers never differed from the length of the pane by more than 0.000000001, and the largest move of a worker in one step was 8.6 pixels [M]. A walk is 4.5; the larger value comes from an end that swings while the other is pressed against the edge of the field, which pushes it along. When both pull straight apart, nothing moves.

*The one question for a person's hands:* "When your partner pulls, do you feel pulled, or does the game feel broken?" The most likely cause of "broken" is that one key does two things: across the glass it swings the own end at full speed, and along the glass it drags the partner at half speed [C]. Two ways out:

- *The glass twitches or weighs nothing:* `heavierGlass`, the rate 14 → 9. It is measured on all three streets, and the order of the plans stays on each.
- *The dragging feels like a fault:* the first pull of each comes before a car can break the glass, and an arrow under the glass shows who pulls whom. The dragged figure leans back with its heels in the ground, and the pulling one leans forward. The half speed stays, because it stops one player from carrying the round.

Points that are open:

- The programs know both ways from the first second. How long two strangers need to find them is unknown, and so is whether they find the turn on Truck Street within one round. That is why the line of round 3 names it.
- A truck at 450 a second reaches the glass 1.1 to 1.6 seconds after its arrow lights, depending on how low the pair stands. The programs know a truck from the moment of the arrow. Whether two people read the rhythm "go right behind the truck" from arrow and lane is a question for people.
- The closed lane shows the pull once to each. Whether that takes the distraction out of the first round, or only moves it to an earlier moment, people show.
- A pair that walks on over the first island without looking is hit in lane two in 75% to 79% of the rounds [C]. Whether that first smash teaches the rule or annoys, people show.
- A practised pair wins 56% on Plain Street side by side without a single lift (strangers 6%) [M]. The lift is worth 40 points there to a practised pair, and a pair that never lifts can still win.
- With `quickShoes` both ways are worth the same to a practised pair on Plain Street, 97% and 95% [M]. For strangers the first way stays ahead, 80% and 52%. It is a help for a pair that keeps losing.
- A leader who knows cars that are not yet on the screen can win with a partner who only copies the walking keys [C]. No person has that knowledge.
- Some keyboards lose a key when several are held. Both walk at a slant and lift: W, D, Space, Up, Right and Enter at once. The table laptop decides.

## Build list for 0.2.0

The version number in `package.json` becomes `0.2.0`. Places are the centre of an object in pixels of the world of 1280 × 720 unless a line says otherwise. Colours are roles of `PALETTE` in `src/art.js`; no new colour enters the look. Everything that this list leaves out stays as it is in 0.1.0: the keys, the three streets and their order, `HELP`, `HINTS` and `SECOND_VERSION`.

### 1. Tuning values (`src/tuning.js`)

| Value | 0.1.0 | 0.2.0 |
|---|---|---|
| `TUNING.closedLane` | does not exist | `{ fieldRight: 575, pullDistances: [40, 60], longestSeconds: 20, tugRate: 4, openingSeconds: 1.5 }` (`fieldRight` is the right kerb of the first island; player 1 has about 70 pixels of room, so 40 is enough there [C]) |
| `ROUNDS.truckStreet.intro` | does not exist (2 seconds) | `{ seconds: 3 }`: the banner has a longer line to read and the paint to look at |
| `ROUNDS.truckStreet.vehicles` | does not exist (trucks drive 260) | `{ truck: { speed: 450 } }` |
| `ROUNDS.truckStreet.traffic.truck.gapSeconds` | `[2.4, 2.8]` | `[1.9, 2.1]`, `longGapShare` stays 0 |

`TUNING.vehicles.truck.speed` stays 260. The whole entry of Truck Street of 0.2.1, with the cars at `[2.4, 2.7]`, stands as `AFTER` in `model/truck-values.mjs`.

### 2. The closed lane: the first pulls (`src/rules.js`)

**Why both ways are built.** The closed lane gives each player the first pull while no car can break the glass. The arrow of part 3 says who pulls whom, there and in every later moment. The figures rest on an assumed person who loses 0.8 seconds at the first unexpected pull and less at each later one [M, table 8, 600 sittings a value]:

| Measure, strangers / clumsy strangers | 0.1.0 | Closed lane | Arrow | Both |
|---|---|---|---|---|
| First round won | 18% / 8% | 25% / 10% | 25% / 14% | 35% / 18% |
| First round won, half the assumed time | 33% / 15% | 47% / 24% | 44% / 20% | 57% / 29% |
| First round won, double the assumed time | 4% / 2% | 11% / 4% | 12% / 4% | 16% / 8% |
| Opening pulls while a vehicle could break the glass | 23% / 29% | 0% / 0% | 23% / 22% | 0% / 0% |
| Smashes in the first 15 seconds | 2.41 / 2.50 | 2.27 / 2.42 | 2.28 / 2.36 | 1.96 / 2.12 |
| Won of the opening five rounds | 2.58 / 1.87 | 2.63 / 1.89 | 2.64 / 1.92 | 2.71 / 1.96 |

With both, strangers still lose the first round more often than they win it, except with half the assumed time, so the failures at the start stay. A pair that is never surprised wins as often with the closed lane as without it (72% and 71%). The gain of the arrow repeats an assumption, a surprise that is 0.6 as long, and people have to show whether the picture does that. The closed lane alone moves the first round by 7 points for strangers and 2 for clumsy strangers; its certain effect is that the first pull costs nothing.

**When.** The first round of a sitting (`sitting.roundNumber === 0`) with a person as player 2. A round with the computer partner starts as in 0.1.0, because that partner never pulls first. `createRoundState(roundName, seed, secondVersion, panesGiven, startsClosed = false)` takes the new fifth parameter.

**New state field.** `round.closedLane` is `null`, or `{ puller, pulledDistances: [0, 0], secondsLeft }`. It begins with `puller: 1` (player 2, who stands at the front and has room to walk) and `secondsLeft: longestSeconds`. `phase` stays `'carry'`.

**While it is there, each step:**

- `round.secondsLeft` stands still. `round.elapsedSeconds` goes on, so replays and logs keep one count of steps.
- The first lane has no vehicle, and its `nextVehicleSeconds` stands still. The other two lanes drive as always.
- The right edge of the field is `fieldRight`. The front worker reaches x = 553, on the first island, and no vehicle of the second lane can touch anybody there (its nearest edge is x = 596).
- The glass cannot slide off (as in `PRACTICE_CHANGES`) and gives no `creak`. Lifting works, and arms tire.
- The distance that the glass moves along itself counts for `puller` when the puller walks that way along the glass and the partner asks for no movement that way. Each direction counts.
- At the value of the puller in `pullDistances` the event `{ type: 'pulled', player: <the one who was pulled> }` comes, and `puller` becomes 0. After the pull of player 1 the lane opens.
- It also opens when `closedLane.secondsLeft` reaches 0. While both pull apart, `secondsLeft` runs `tugRate` times as fast, so such a pair is let through after 5 seconds.

**Opening.** Event `{ type: 'laneOpens' }`, `closedLane` becomes `null`, everything stays where it is, and from this step the clock runs. The fence and the glass that cannot slide stay for `openingSeconds`. The first car of the first lane reaches y = 470 exactly 4.0 seconds later, the same as at the start of every other round.

**Events (`src/events.js`).** `pulled`: sound `ready`, effect `words` (role `gain`, 900 ms), text key `pulledWords`, 208 above the feet of the pulled worker. `laneOpens`: sound `start`, effect `words` (role `chosen`, 1500 ms), text key `carsComing`, at x = 640, y = 250.

**On the screen while the lane is closed:**

| What | Texture or text | Size | Place | Depth |
|---|---|---|---|---|
| Two barriers across the first lane: a board with slanting stripes, `danger` and `control` in turn, edge `edge` 4, on two feet | `lane-barrier` | 146 × 46 | (380, 120) and (380, 676) | 3 |
| A fence along the right kerb of the first island: 14 wide blocks of 28 high, `danger` and `control` in turn, edge `edge` 3 | `lane-fence` | 14 × 656 | (575, 392) | 1.5 |
| The task, on its plate, role `chosen` | keys `pullTaskTwo`, then `pullTaskOne` | 40, widest 480 | (810, 202) | 90 |
| The mark of the player whose turn it is (`addPlayerMark`) | existing | 56 high | (810, 112) | 90 |
| Why nothing can happen, role `other`, on the closed lane between the barriers | key `newPulls` | 28, two lines, widest 400 | (380, 184) | 90 |

The arrow of the first lane and the way arrow are hidden while the lane is closed. The pull arrow of part 3 shows for the player whose turn it is before anybody presses. When the lane opens, task, mark and line vanish at once, the fence after `openingSeconds`, and the two barriers slide 180 pixels out of the picture, up and down, in 300 ms. With reduced motion the barriers vanish at once as well. The slanting stripes and the board across the road say "closed" without colour.

### 3. Who pulls whom (`src/scenes/street-view.js`)

An arrow on the ground under the glass points from the pulled worker to the pulling one, in every round, as long as `strainPoses` gives a `tow` or two times `pull`.

| Texture | Size | Drawing |
|---|---|---|
| `pull-arrow-one` | 96 × 44, points right | Player 1 pulls: filled `control`, edge `edge` 6 |
| `pull-arrow-two` | 96 × 44, points right | Player 2 pulls: filled `edge`, edge `control` 6 |

- *One pulls:* one arrow in the middle of the line between the two pairs of feet, turned by the angle of that line towards the puller.
- *Both pull apart:* both arrows, each 48 from the middle on its own side, pointing outwards.
- Depth 25: above the vehicles, the glass (10) and the figures (20), under the arms (30), so no pane covers it.
- It swings 5 along its own direction with a period of 0.6 seconds. With reduced motion it stands still.
- White with a black edge is the figure of player 1, black with a white edge is the figure of player 2. The direction of the arrow alone already names the puller, so no colour is needed.

### 4. Truck Street looks too tight for a level pane

Painted on both truck lanes (x = 380 and x = 900), there from the first picture of the round to the last, the same with reduced motion, at depth 1 under all vehicles:

| Texture | Size | Place | Drawing |
|---|---|---|---|
| `lane-edge-tight` | 14 × 656 | (322, 392) and (438, 392); (842, 392) and (958, 392) | Slanting stripes of 20, `danger` and `control` in turn. They leave 102 between them, and a truck is 100 wide: the lane is as wide as its truck. The right one is flipped. |
| `glass-too-wide` | 260 × 44 | (380, 302) and (900, 302) | A level pane in its actual length, drawn like the pane of `glass-fits`: a frame 260 × 26 in the middle of the height, line `control` 4, filled `control` at 0.35. The lane is 130 wide, so 65 stick out on each side. On each of these two parts lies a cross of 40 × 40, two lines 10 wide in `danger` on an edge of `control` 16 wide. |
| `glass-fits` | 86 × 260 | (380, 480) and (900, 480) | A pane along the lane in its actual length: a frame 26 × 260 in the middle, line `control` 4, filled `control` at 0.35. To its right a tick, two lines 7 wide in `control`, 24 × 24, at half height. |

- `glass-fits` stands at the height at which a pane starts (y = 470), so a turned pane covers it.
- *Free of the other things:* lane signs of the trucks at (495, 124), (495, 660), (785, 124), (785, 660); lane signs of the cars at (640, 180) and (640, 604); arrows at y = 96. The bars reach from x = 250 to 510 and from 770 to 1030 at y = 280 to 324; the shop with its frame ends at y = 212, the van at y = 232, the lessons start below y = 480 and end at x = 305 and 975. The way arrow (depth 2) can pass over the end of a bar and stays readable, because it lies above the paint.
- *Without colour:* a bar that is wider than the road with a cross at each end, and a bar inside the road with a tick.

**The name of the round.** On Truck Street alone the banner stands above the paint: name at y = 112, line at y = 194, the line of a given pane at y = 251, size 30. The first Truck Street of a sitting shows `newTrucks` in the place of the line, so a newcomer reads two lines, or three with a given pane. The other two streets keep 250, 340 and 410.

### 5. What the screen says

| Key | English | Where and when |
|---|---|---|
| `tagline` | You two are one team.⏎Carry 3 whole panes of glass across in 60 seconds to win. | Title, every build: the first sentence that the screen gives a newcomer. One text of two lines (⏎ is the line break), centred at (640, 128), size 32, never under 28, widest 840, role `chosen` (black on a white plate, the strongest role) |
| `newInVersion` | New: try a pull first. Trucks are faster! | Title for two people, every build, below the start line, (640, 266), size 28, role `quiet`, widest 780. A line of the second version takes its place while one of its entries is on |
| `newWithComputer` | New: the computer follows you. Trucks are faster! | The same place, while the computer partner is chosen: that round has no closed lane |
| `newPulls` | Road closed:⏎nothing can break | Closed lane, see 2 |
| `pullTaskTwo` | Player 2: walk right!⏎Player 1: press nothing! | Closed lane, turn of player 2. Both lines are needed: when both pull apart, nothing moves and nothing counts |
| `pullTaskOne` | Now player 1: walk left!⏎Player 2: press nothing! | Closed lane, turn of player 1 |
| `lessonTurn` | {{control}}:⏎one up, one down:⏎turn, then cross | The lesson of the turn, place unchanged. It says how the two turn the glass |
| `smashTall` | Truck too tall: turn the glass! | The words of a pane that a truck breaks |
| `pulledWords` | Pulled! | Event `pulled` |
| `carsComing` | Here come the cars! | Event `laneOpens` |
| `newTrucks` | New: fast trucks! One walks up, one down: the glass turns | First Truck Street of a sitting (`roundNumber === 2`), in the place of `lineTruckStreet`: (640, 194), size 36, role `other` |
| `lineTruckStreet` | Trucks: turn the glass. Cars: lift it. | Every later Truck Street |
| `controlsSession` | Pause: P   Mute: M   0: save the log | Title of the session build in the place of `controlsShared`, (640, 696), origin (0.5, 1), size 28 |
| `saveLog` | 0: save the log | Result screen of the session build, (1256, 696), origin (1, 1), size 28, role `other`, from the first moment of the screen |

**The title, from top to bottom.** The name of the game at (640, 40), size 64. The two lines of `tagline`: line one says that both are on one side, line two what wins. The start line at (640, 211), size 28. Then `newInVersion`, plain and small, because a newcomer has no earlier version to compare with. The board for trying the keys begins at y = 292. The condition `!__SESSION_BUILD__` around the tagline goes away. The writer keeps two short sentences in ja and zh-Hans, each with one meaning: one team; three unbroken panes in 60 seconds win.

The numbers in `tagline` are the placeholders `{{panes}}` and `{{seconds}}`, filled from `targetPanes` and `roundSeconds` of `tuningForRound('plainStreet', [])`. The other new keys hold no placeholder.

### 6. What the tests assert

1. *Closed lane, rule:* a round with `startsClosed` keeps `secondsLeft` at 60 and has no vehicle in lane 1 for as long as nobody presses; at 20.0 seconds it opens by itself.
2. Player 2 walks right alone: after 60 pixels one event `pulled` with `player: 0`, `puller` is 0. Player 1 then walks left alone, 40 pixels: `pulled` with `player: 1` and `laneOpens` in the same step, `closedLane` is `null`.
3. Both walk the same way: `pulledDistances` stays `[0, 0]`. Both walk apart: the same, and the lane opens after 5 seconds.
4. Nobody passes x = 553 while the lane is closed; 1,000 rounds with random keys give no `smash` before `laneOpens`.
5. The first car of lane 1 reaches y = 470 at 4.0 seconds after `laneOpens`, within one step.
6. `createRoundState` without the fifth value gives `closedLane: null` and, with the same seed and keys, the same round as 0.1.0 on Plain Street and in Rush Hour.
7. Round 0 with a second person starts closed, also after `N` has begun a new count. Every later round and every round beside the computer partner starts with `closedLane: null`.
8. *Truck Street:* `choose` wins at least 0.35 more than `underWatch` for strangers in the sample of `bots.test.mjs`; `tuningForRound('truckStreet', []).vehicles.truck.speed` is 450 and that of the other two streets 260.
9. *Pull arrow:* visible in the pose `tow` with the texture of the puller, two arrows when both have `pull`, hidden when both walk the same way.
10. *Screens:* the paint of Truck Street is there while the banner shows, and no text of the banner covers it; every new text fits in three languages; tagline and `newInVersion` show in the session build and in the plain build; the names of the key 0 show in the session build alone.
11. The checks that play the first round by keys build their script with `startsClosed` as well, or begin at `roundNumber` 1.

## Scope

- **Must:** the rule of round 1, the steering of the model, title, one round, result for both, restart, the lift's sound with its three strengths, the four signs of a smash, round 3 with the turn, its line and its goal of two panes, three languages, keys for two.
- **Should:** round 2, the count of rounds that the pair brought through against the street, the arrow for the next vehicle, the red and the green ground, the creak before the slide.
- **Could:** a partner played by the computer, one pane more as the goal after two rounds won, more named streets once each has its table.
- **Cut first:** round 2, then the count of rounds, then the stripes on the glass (the strength then follows the panes delivered in the round).

## Evidence

- Agent checks: the model in `model/`, run on 29 December 2026 before any game code existed. Tables in `model/TABLES.md`. Commands, from the root of the repository: `node lift-your-end/model/physics.mjs 1000`, `node lift-your-end/model/tables.mjs plans 600`, `node lift-your-end/model/tables.mjs solo 600`, `node lift-your-end/model/tables.mjs second 600`, `node lift-your-end/model/first-act.mjs 600`. One round step by step: `node lift-your-end/model/trace.mjs plainStreet under practised 7 20`. A quick look at one number of the second version: `node lift-your-end/model/try.mjs 100 onePaneMore plainStreet`; `none` in its place plays the plain values.
- Check of the brief by the game master: `CHECK-BRIEF.md`.
- Automated demo QA: two plays without knowledge of the rules, `COLD-PLAY.md` on `e2b37c4e` and `COLD-PLAY-2.md` on `f8d7432d`. An agent's look at pictures: `LOOK-PASS.md`. The full check passed twice in a row on `d16b58ea` (89 unit tests, 151 browser results in each run).
- Agent checks for version 0.2.0: `node lift-your-end/model/first-pulls.mjs 600` (table 8) and `node lift-your-end/model/truck-street.mjs 600` (table 9), run on 30 December 2026. Table 8 plays the closed lane of `src/rules.js`; the second holds the values of Truck Street of 0.1.0 and 0.2.1 side by side.
- Automated demo QA of 0.2.1 on `220b2e02` (the file for people, `8f5f9f11`, has the same bytes apart from the commit number): in the real file, with real key events and both ends driven by one script, a pair that turns the pane once and crosses behind each vehicle brought both panes over Truck Street in three tries out of three, without a smash. The computer partner took no part. `TRIES-TRUCK-STREET.md` holds every try on both versions.
- Automated demo QA of 0.2.0: one play without knowledge of the rules, `COLD-PLAY-3.md`, on `3fa5ad48`.
- Human sessions (on which build, each person as a label such as "visitor 1"): one session of two friends of the owner on 0.1.0 (`d16b58ea`), 29 December 2026, told by the owner and not recorded. "they both felt distracted when partners pull, however interesting after several failures, though only succeeding 2 in 5. On truck street, they would like to wait for chance more than flip the glass, however on obviously tight panel, turn the glass beat the wait."

## Gates

The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1".

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays. | not tested |
| 5. One strength people remember | Visitors name what stood out, and it is the one strength the owner named. | not tested |
| 6. Ready for the booth | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. | not tested |

## Iteration speed

- Brief received → model with tables: one session of an agent on 29 December 2026
- Brief or theme received → first playable:
- Typical time from "change requested" to "change checked in a browser":
- Hours spent on tooling, and on what:
- What a player or visitor asked for that a browser canvas does poorly:

## Lessons

Five lines after each rehearsal.

## Credits and tools

- People:
- AI tools used and for what: Claude wrote the design, the model and the programs that play it
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

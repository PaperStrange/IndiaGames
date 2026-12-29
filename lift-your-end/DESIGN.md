# Lift Your End!

1. **The feeling:** "Together!" (hypothesis). It comes at about second 4, when the first car drives through under the glass (middle of 600 rounds of strangers: second 3.6), and the sign for a watcher is that both lift keys go down within a quarter of a second and one of the two calls "Now!" or "Up!".
2. **The best plan and its answer:** The plan in which one player carries the round alone wins 0%, the pair that works together 92% (strangers 64%). The pair's best plan of round one is to walk one behind the other and lift for each car, it wins 92% there and loses in the changed round, 5%, where walking side by side with the glass along the street wins 93%.
3. **The numbers of the second version:** `targetPanes` 3 → 4 (best plan of round one, practised pair 92% → 68%, strangers 64% → 28%); `traffic.car.longGapShare` 0.15 → 0.5 (side by side, practised 57% → 99%, strangers 22% → 70%, so on Plain Street both ways are then worth the same); `worker.walkSpeed` 270 → 310 (help for a pair that keeps losing: strangers 64% → 74%).

Every sentence here on fun, laughter, understanding or how something feels is a hypothesis. Numbers marked [M] come from an agent model: two programs that exchange nothing play the real rule of the game, 600 rounds for each value. `model/TABLES.md` holds every table with its command and seed. "Strangers" and "practised" are pairs with assumed mistakes, listed there.

## Brief

**Genre.** Two people on one side against the clock.

**The rule in one sentence.** You two carry one pane of glass across a busy street, both lift at the same moment to let a car drive through underneath, and three whole panes on the other side beat the street.

**Goal line.** "Three whole panes in 60 seconds!"

**Who plays.** Two people at one keyboard, on the same side. Both win the round or both lose it.

**The verb.** Walk with your end, and lift it together.

**The three product questions** (hypotheses). *Why play it:* two people hold one breakable thing and have to say "now" at the same moment. *Why this over the alternatives:* one key each besides walking, and the first car comes within seconds. *The distinctive experience:* a stiff pane that passes every step of the partner on to your own hands.

**The view.** The street is seen from above, and the people and vehicles on it stand upright like figures of road signs. A figure is 160 high and is drawn upwards from its feet. The rule knows only the feet: a circle with a radius of 22. What stands lower on the screen is drawn in front. The feet stay between y = 240 and y = 700, so a head never goes above y = 62 and the goal line, the clock and the panes have the strip above it.

**The picture of the tenth second.** A blue ground with three vertical lanes. A sign man with a helmet and a sign man with a suitcase stand on the two sides of a lane, with one long pane between them. A car is coming down that lane. One end of the glass is already up and the other is still low, so the pane hangs crooked. Three outlines of panes stand at the top, one of them filled or all still open, with the clock beside them. *What wins:* full outlines. *Who is ahead:* the pair when more outlines are full than the clock has thirds used up; the clock is a bar cut into three parts for that reason. By second 10 a car has passed under the glass, or a pane has been delivered or smashed, in 100% of the rounds with the best plan [M]. A pane has been delivered or smashed by then in 50% (practised) and 55% (strangers) [M].

**Keys.** Player 1 walks with W, A, S, D and holds Space to lift the own end. Player 2 walks with the arrow keys and holds Enter. Keys alone; no other key has a use in the round.

### The rule in numbers

All values stand in `model/tuning.js`. Lengths are pixels of a world of 1280 × 720.

- **Street.** From left to right: a bank of 315, then three lanes of 130 with two islands of 130 between them, and a bank of 315. The first and third lane run down the screen, the middle one runs up.
- **Pane.** 260 long, which is one lane and one island. So when both walk one behind the other from kerb to kerb, both arrive at the same time.
- **Walking.** Full speed 270 a second, 80% of it with the own end lifted.
- **Steering.** Each worker asks for a speed of the own end. The mean of the two speeds moves the pane, and their difference across the pane turns it. The difference along the pane cancels out. The pane approaches the asked speed with a rate of 9 a second, which gives it weight. Four things follow:
  - both the same way: full speed;
  - one alone along the pane: the partner is dragged, at half speed;
  - one alone across the pane: only the own end swings, at full speed;
  - both apart along the pane: nothing moves and nothing shakes.
- **Lift.** An end is up 0.2 seconds after the press; it counts as high from 70% of the height. Cars pass under when both ends are high. Arms last 4 seconds, come back at 1.5 seconds for each second of rest, and rest for 1 second after they have given out.
- **Slide.** When one end is high and the other is low for more than 0.6 seconds, the pane slides off the low end.
- **Vehicles.** A car is 88 wide and 140 long, drives 300 a second and fits under. The time between two cars is 1.5 to 2.0 seconds, and 2.1 to 2.5 in 15% of the cases. A truck is 100 wide and 240 long, drives 260 a second and is too tall. The time between two trucks is 2.2 to 3.0 seconds, and 3.0 to 3.4 in 20%. A vehicle enters 250 before the edge of the picture; an arrow at the end of its lane lights up from that moment.
- **Smash.** Four causes, each with its own sign: a worker is touched by a vehicle; a vehicle meets a low pane; a truck meets the pane; the pane slides off. The vehicle stops at a worker and never drives over one. The knocked figure slides to the kerb. 2 seconds later both stand with a new pane at the shop from which this one had come.
- **Delivery.** A pane counts when both workers have left the last lane. After 0.5 seconds the next pane is in the same hands and goes back the other way, so who walks in front changes with every pane.
- **Round.** 60 seconds, three panes. The third pane ends the round at once, after 38 seconds (practised) or 44 (strangers) on average [M].

**The shared thing that both can lose.** The pane in their hands, and with it the time of the way it has come. The line "Street: 2, you two: 3" counts rounds won in this sitting. The game shows which end broke the pane, by a crack at that end; it keeps no count of guilt.

**What comes toward them without a press.** The next car in every lane.

**Two ways to cross, and why this is a decision.** One behind the other needs a gap of about 1.1 seconds in each person's own lane and an agreement for each car. Side by side needs a gap of about 2.0 seconds in one lane, and there the lift only saves a pane that comes too late (57% with it, 15% without it on Plain Street [M]). Both values are arithmetic with a quarter of a second to spare. On Plain Street the first way wins 92% and the second 57% (strangers 64% and 22%) [M]: the second is a way that can win and that a careful pair may prefer. On Truck Street the order is turned.

### The conditions

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| A rule seen in ten seconds | Glass and traffic explain each other. | Second 10: see the picture above. A person who only watches says what wins. |
| How the two stand to each other | On one side, on one stiff pane. Each step of one moves the other or loads the other's hands. | The longest time in which neither can change anything for the other is 2.0 seconds, after a smash [M]. |
| The danger's answer to the best plan | Trucks are too tall to lift for. | 92% on Plain Street, 5% on Truck Street [M]. |
| One player cannot do it alone | Without the partner's lift the pane slides off or is hit; with the partner dragged the pair is half as fast. | 0% in each of nine solo plans on Plain Street, at most 0.5% in three of them on Truck Street [M]. |
| No key held down wins | Arms last 4 seconds. | Both lift keys held all the time: 0.5% [M]. |
| Something that differs | Round 3. | Same table. |
| One textured sound | The lift. | Rules R1 to R14 of the sound study. |
| Length | At most 60 seconds. | The clock ends every round. |

### The named rounds

| Round | Name and line | What changes | One behind the other (practised, strangers) | Side by side (practised, strangers) |
|---|---|---|---|---|
| 1 | "Plain Street" | The plain rule | 92%, 64% | 57%, 22% |
| 2 | "Rush Hour: the gaps are shorter" | 1.4 to 1.8 seconds between cars, 2.0 to 2.6 in 15% | 83%, 50% | 4%, 1% |
| 3 | "Truck Street: too tall to lift for!" | Lanes one and three carry trucks | 5%, 1% | 93%, 45% |

[M] Two mixed plans were measured on Truck Street. A pair that goes side by side over truck lanes and one behind the other over the car lane wins 80% (strangers 30%). A pair that stays one behind the other and waits for a gap for the whole pane wins 32% (strangers 7%). Clumsier strangers win 34% of round 1, 25% of round 2 and 34% of round 3 with the best plan. The strangers' 64% and the clumsier ones' 34% stand on the two sides of one half; which of them a real pair is, only people show. After round 3 the list starts again with round 2. The sign with the shape of the truck stands at both ends of its lane from the first moment of the round, and the line under the name says the rule in words.

### The sound of the lift

The main action is the lift, with the texture "A bell in the wind" from the sound study: the glass sings.

- **Strength 1 to 3** is 1 plus the number of vehicles that have passed under this pane, at most 3. Both see it: each passed car leaves one bright stripe on the glass, up to two stripes. The event `lift` carries `strength`.
- Player 1 sounds an octave below player 2. When the second end goes up within 0.25 seconds of the first, the event carries `together: true` and both notes ring as one clean pair. Later than that, the second note is bent by one semitone [H]. On Plain Street, one behind the other, 83% of the lifts of the practised pair and 63% of those of the strangers are together [M].
- The first strike comes on the press, as rule R7 asks. The texture's 0.9 seconds of ring are cut to 0.35, because two people lift about once in two seconds each.
- Rare events, at least 4 dB above the lift: the smash (glass, with a different first noise for each cause) and the delivery. A pane that hangs crooked creaks from 0.3 seconds on, as the warning before it slides.

### The look: Warning sign

Blue ground `#0b4fb3`, white `#ffffff`, black `#0b0f14`, red `#c4122f`, green `#0b7a43`. Player 1 is filled white with a helmet; player 2 is black with a white edge of 6 and carries a suitcase on the back. Lanes are black, islands and banks blue. Cars are white sign cars, and trucks are white with a red edge and stand half as high again as a figure. Words stand on black or blue. The ground turns red for half a second at a smash and green at a delivery, and each of the two has its own shape on the sign.

**The two delicate things:** the pane that tilts with its glare (its two ends are drawn at the real height of each end), and the poses of the two figures at the four kinds of smash.

### Build order

1. *First playable.* `model/carry.js` moves to `src/rules.js`, and `model/tuning.js` to `src/tuning.js`. `step(state, inputs, seconds)` returns `{ round, events }` and uses no Phaser. The scene draws `round.workers`, `round.vehicles` and `round.pane`. The keys, one round, the result "You two beat the street" or "The street wins", restart. Replaced from the starter: motes, shades, dash, combo, lives, the score of each player and the winner of two. Kept: the fixed step, input, languages, title, pause, sound layer, the look file.
2. *The lift's sound, the tilt of the glass, the four signs of the smash.* A person tries the keys here.
3. *Round 3*, then the name of the round and its line before the clock starts.
4. *Look and sound to the end.* Round 2, the line of rounds won.
5. *A partner played by the computer.* `createWorkerBot` in `model/bots.js` plays either end from the state alone and is the start for it.

**The first check of the engineer:** the same seed and the same keys give the same last state in Node and in the browser. `model/physics.mjs` is the test for shaking and overlaps.

### The largest risk and its way out

Two hands pull on one pane, and no program can say whether that feels like weight or like mud. In 1,000 rounds with random keys no worker overlapped a vehicle, the distance between the workers never differed from the length of the pane by more than 0.000000001, and the largest move of a worker in one step was 8.4 pixels [M]. A walk is 4.5; the larger value comes from an end that swings while the other is pressed against the edge of the field, which pushes it along. When both pull straight apart, nothing moves.

*The one question for a person's hands:* "When your partner pulls, do you feel pulled, or does the game feel broken?" When the answer is "broken", `worker.response` goes from 9 to 14, which makes the pane lighter, and the tables run again. A model has not measured that value.

Three further points are open:

- The programs know both ways from the first second. How long two strangers need to find them is unknown, and so is whether they find side by side on Truck Street within one round. That is why the line of round 3 stands on the screen.
- On Truck Street a pair that goes side by side and never lifts still wins 89% (strangers 35%) [M]. Round 3 is therefore a round of steering together, and the key of the title has little to do there. The pair still needs two people who steer: with a partner who only repeats the leader's keys it is 0%. Whether a pair misses the lift in that round is a question for people. A street with one truck lane in the middle was tried with 150 rounds: side by side 71%, choosing by the lane 67%, one behind the other 29%. No street has been measured in which choosing by the lane leads.
- Some keyboards lose a key when five are held. Both walk at a slant and lift: W, D, Space, Up, Right and Enter at once. The table laptop decides.

## Scope

- **Must:** the rule of round 1, the steering of the model, title, one round, result for both, restart, the lift's sound with its three strengths, the four signs of a smash, round 3 with its line, three languages, keys for two.
- **Should:** round 2, the count of rounds that the pair brought through against the street, the arrow for the next vehicle, the red and the green ground, the creak before the slide.
- **Could:** a partner played by the computer, a fourth pane as the goal after two rounds won, more named streets once each has its table.
- **Cut first:** round 2, then the count of rounds, then the stripes on the glass (the strength then follows the panes delivered in the round).

## Evidence

- Agent checks: the model in `model/`, run on 29 December 2026 before any game code existed. Tables in `model/TABLES.md`. Commands, from the root of the repository: `node lift-your-end/model/physics.mjs 1000`, `node lift-your-end/model/tables.mjs plans 600`, `node lift-your-end/model/tables.mjs solo 600`, `node lift-your-end/model/tables.mjs second 600`, `node lift-your-end/model/first-act.mjs 600`. One round step by step: `node lift-your-end/model/trace.mjs plainStreet under practised 7 20`. A quick look at changed values: `node lift-your-end/model/try.mjs 100 '{"targetPanes":4}' plainStreet`.
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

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

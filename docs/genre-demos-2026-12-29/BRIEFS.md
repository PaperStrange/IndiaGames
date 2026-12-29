# Six demos and two reserves: the briefs

Written by the game master on 29 December 2026, from the studies in this folder, two independent challenges and the game master's own models.

**How to read the marks.** [M] is an agent model: a small program played the rule with bots. [H] is a hypothesis that waits for people. [S] is a starting value that nobody has measured. [E] is an engineer's estimate. In a pair such as "84 : 13" the first number is the share of rounds in percent that the first plan won, the second is the share that the other plan won, and draws make up the rest. Bots with one plan give extreme pairs, and two people will stand closer together [H]. Lengths are in world pixels on the 1280 × 720 picture of the starter. Nobody has played any of the eight games.

This file holds every rule value, so a team can build from it alone. The models and trial files named here lie in the lead's working folder, `.scratch/genre-demos/`, which git leaves out.

## The slate

The points are those of `VALUE.md` (0, 1 or 2 for each criterion, times the weights 25, 25, 20, 15, 15). The game master gave them before anybody played, so the order is a hypothesis. Demos whose sums lie within 25 of each other are level.

| Order | Id | Title | Genre | Where the rule comes from | Look | V1 room | V2 laugh | V3 again | V4 named | V5 theme | Sum |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `was-that-your-hand` | Was That Your Hand? | Bluff with a secret choice at the same moment | Outside what the owner asked for | House lights | 1 | 2 | 2 | 2 | 2 | 175 |
| 2 | `mind-the-piano` | Mind the Piano! | Ball sport over a wall | Outside what the owner asked for | Warning sign, the team's find | 2 | 2 | 1 | 2 | 1 | 165 |
| 3 | `i-said-half` | I Said Half! | Slicing game | The owner: "knife cutting on the fruit" | One unbroken line | 2 | 1 | 2 | 2 | 1 | 160 |
| 4 | `now-you-run` | Now YOU Run! | Chase with a circle of counters | Owner's trick: circle of counters | Slant | 1 | 2 | 2 | 1 | 2 | 160 |
| 5 | `thats-my-chair` | That's My Chair! | Race, as musical chairs | Outside what the owner asked for | Lit window | 2 | 2 | 1 | 1 | 1 | 150 |
| 6 | `the-last-bite-is-mine` | The Last Bite Is Mine! | Duel for the last hit, by command | Owner's trick: stack, then strike | Bite, the violet values of Slant | 1 | 2 | 1 | 2 | 1 | 140 |

Reserves: `dont-you-dare` (two unequal roles) and `pull-dont-push` (rhythm duel). Their short briefs stand after the six.

**The owner's three tricks.** "Circle of counters" is demo 4, "Stack, then strike" is demo 6. "Build by day, hold by night" has no demo on this slate. The rule tried for it, boards that lead rain away from a bed, has one best plan: a player who looks at both beds at once won 86.5% or more of the rounds in every measured weather. With a second kind of board, a long one that breaks, one plan again led all others at each of four settings [M, `rain-two-boards.mjs`]. The trick is playable today in `lovely-neighbours` (`INVENTORY.md`), and it stays open for the jam.

**The part of "Stack, then strike" that demo 6 tests** is the core: prepare, then one big hit. The money and the run of many fights from the owner's words ("rouge-like with a well designed progression and finincial system") are outside these three hours.

**How the two players stand to each other.** In demo 1 they hide something from each other. In the five others they act against each other in the open. The friends praised the competition, and a tally of rounds won needs a rival. When demo 1 is close to the third place, rule 2 in `README.md` ("How six become three") speaks for it.

**The nearest game of each demo.**

| Demo | Nearest game | What they share | What is new |
|---|---|---|---|
| `was-that-your-hand` | `no-bread-sorry` | Bluff between two people | Both choose in secret at the same moment. There, the bluff is in the open. |
| `mind-the-piano` | `yours-i-think` | A heavy thing comes down on a player, a shadow shows where, one key sends it to the other one, and the flat figure is the joke | A wall, a flight, two kinds of strike, and the place where you stand. For the final three the two count as one kind of game. |
| `i-said-half` | `get-off-my-lawn` | One shared ground, a press that takes a piece of it, and a short time in which the rival can still turn who gets it | The ride: the rival jumps onto the piece |
| `now-you-run` | The starter's sample "Spark", which two friends played on 28 December, and `yours-i-think` | Things to gather for points, one key for a leap, a chase | Who hunts depends on the animal, and a pad turns it round |
| `thats-my-chair` | `out-you-go` | Throwing the other one back | One seat, a sudden start, and about eleven short races |
| `the-last-bite-is-mine` | `half-of-your-teapot` | Preparing for one hit | The target gets smaller by itself, and the hit has to be exactly as long as what is left |

**The order of an evening** follows the grounds of the looks, each strongly different from the one before it (`LOOKS.md`): `now-you-run`, `thats-my-chair`, `mind-the-piano`, `i-said-half`, `was-that-your-hand`, `the-last-bite-is-mine`. Slant and Bite belong to one family, so at most one of demos 4 and 6 goes into the final three with its look. When friends pick both, one of them takes another look.

---

## What all six share

One engineer writes these parts once, tested on the starter's sample, before the six teams start. Each demo gets a copy. 1 hour 15 minutes [E].

**S1. Two players and ten keys.** `OFFERED_MODES` in `src/modes.js` is `['duo']`. Keys: W, A, S, D and Space for player 1, the arrow keys and Enter for player 2. T goes from the result screen to the title, and N on the title begins a new sitting; both also have a sign to tap. A key that a demo does not use does nothing and is named nowhere. The demos of this evening are played with keys. A tap still starts, pauses and restarts.

**S2. The rules run without a picture.** `src/rules.js` holds `createRoundState(roundName, seed)` and `step(state, inputs, seconds)`, both pure, in steps of 1/60 second. The state holds the number behind all chance (`state.randomSeed`), and `step` moves it on, so the same state and the same keys always give the same next state. `step` returns `{ round, events }`. The scene draws `round` and hands each event to `happen()`. The bots in `src/bots.js` read the state and return the same inputs as two people.

**S3. The table of plans.** `node tests/balance.mjs` plays every pair of plans, exchanges the sides on every second round, and prints won : lost for each named round. The engineer turns values with 100 rounds a cell and runs 400 a cell once at the end. Chance moves the difference between two cells of 400 rounds by about 7 points in 19 of 20 cases.

- Every bot answers something new after 0.3 seconds at the earliest. It misreads what it sees and presses a little early or late, each by a named value.
- Two bots stand in every table beside the plans of the brief: **best of both ways**, which mixes way one and way two as well as its author can, and **one key only**.
- *The table passes* when best of both ways and one key only each lose to some plan by 10 points or more in at least five of the seven named rounds.

**S4. The count board (condition C3).** `src/tally.js` is pure. `recordRound(tally, leader)` returns `{ wins: [a, b], draws, rounds, towardCup: [a, b], cups: [a, b] }`. A draw raises only `draws` and `rounds`. `wins` counts the whole sitting and goes on after a cup. `towardCup` goes back to 0 for both when somebody has four, and that player gets a cup beside the count. The tally lives until the page closes or until N on the title. The result screen shows it large and the title shows it small, with the words "Rounds won", in the picture that the brief names. At three wins toward a cup, the line before the round reads "This one can win the cup".
*Test:* unit tests for a win of each player, a draw, a cup and a new sitting. `tests/sitting-browser.mjs` lets bots play with real keys, compares the result screen with the winner after each round, goes back to the title with T and reads the same numbers there. It plays until somebody has a cup, and one of the endings is a draw.

**S5. Named rounds (condition C5).** `ROUNDS` in `src/tuning.js` lists seven rounds, each with a name and the values it changes. The number of the round is the number of rounds played plus one, so draws count. After round 7 the list goes on with round 2. The name and one short line of what is different stand on the screen for 2 seconds before the clock starts.
*Test:* the table of plans runs for every named round. One measure holds for all six: the share of rounds that way one wins against way two, compared with round 1. A change counts when this share moves by 10 points or more. At least three of the six changes count. The sitting check reads the name on the screen before each round.

**S6. Help for the loser.** The loser of a round starts the next one with one named advantage that ends with that round. The result screen names it.
*Test:* between two equal bots the help moves the share of rounds won by 10 to 20 points.

**S7. The effect "decide"** in `src/feel.js`. When a round or a big event is decided, the game holds still for 0.1 seconds, the whole ground takes the second colour of the look, and that picture stays for 0.5 seconds. The hold is a number in the state (`holdSeconds`) that `step` counts down. In a look whose ground turns, every text of the round stands on a plate, and each player has a drawing for both grounds. With reduced motion the ground changes and nothing shakes. The whole ground changes at most once in a second.

**S8. The next round.** The result holds for 2 seconds, and one press starts the next round. In those 2 seconds the loser's key does something small that both see; each brief names it.

**S9. Sound at the press.** `playSound` hands `Tone.immediate()` to every sound, so the sound comes 0.1 seconds earlier than with `Tone.now()`. Three quick rounds ran with this change and without an error [measured by an agent]. `npm run check:quick` is the check that covers it. Each demo takes `plans.js` and `textures.js` from `sound-lab/`, keeps one texture, and changes its pitches and variations as the brief says.
*Test for condition C6, in all six:* the unit test of `SOUND.md`, rules R1 to R9, over 1,000 presses. The sound check of the starter, rules R10 to R14. With real keys, eight presses for each player: the check counts the noises and tones that each press starts, compares the number with the plan of the sound, and finds no plan equal to the one before it. Whether the sound pleases is for people's ears.

**S10. What wins** stands in words under the title and under the clock, in the same sentence (`MODE_GOAL_KEYS`), in the three languages. The Japanese and Chinese texts are drafts.

**S11. An act that gives nothing** shows its reason on the spot, each time, with one sign for each reason.

**S12. The picture script** `measure/looks.mjs` reads a demo and prints the look numbers. "L" numbers are the rules in `LOOKS.md`. Agents read numbers and open no picture of a demo.

**The test for condition C1, in all six.** Second 10 is second 10 of the clock, which is second 12 for a person who watches. `node tests/second-ten.mjs` plays 400 rounds up to it and prints the share of rounds in which somebody has won or lost something by then. The limit is 90%. A browser then opens one round, goes to second 10 and lists every object on the screen with one label: mine, the rival's, to win, to avoid, or the clock. An object without a label leaves the screen. What a person understands is counted on the evening: a friend who only watches says after ten seconds what wins.

**The test for condition C2, in all six.** The table of plans also prints the longest time in a round in which neither player can change anything for the other. The limit is 10 seconds, and each brief names the value that its rule gives.

**The same game in the table and on the screen.** One round of way one against way two is played twice with the same seed, in Node and in the browser with real keys. The two results are equal.

**The exit test of a demo** names these checks: `npm run check:quick`, `check:layout`, `check:look`, `browser:sound`, the sitting check, `balance.mjs` and `second-ten.mjs`. The full check of the starter runs for the three demos that stay, one at a time.

**The clock of each build.** Step 1 ends with the first playable, at minute 90 at the latest. Step 2 brings depth and the count board. Step 3 brings look and sound. The look file and the sound file are begun beside step 1 by their own agents, and they join in step 3. When time runs short, rounds 5 and 6 go first, then the delicate drawings. The count board, "decide", round 7 and the sound of the main action stay.

**Before the evening** somebody tries the keys on the laptop for two minutes: step 1 of `docs/ggj-2027/sheets/laptop-check.md`, with W, D and Space together with Up, Right and Enter, and then A, S and Left, Down. Some keyboards lose a key from the third one on.

---

## 1. `was-that-your-hand`: Was That Your Hand?

*Every sentence here on fun, laughter, understanding, or how a sound or a look is felt is a hypothesis.*

**Genre.** Bluff with a secret choice at the same moment.

**The rule in one sentence.** Each time the light goes out, you secretly reach for the cake, reach for your friend's plate, or guard your own plate with a fork, and the fuller plate wins.

**Goal line.** "Most cake wins!"

**The picture of the tenth second.** Two guests sit at a long table in a dark blue room. The light has just come back for the second time, and every lamp is on. The left guest's arm lies across the whole table, and a fork stands in the table between the fingers, just before the other one's plate. One slice slides from the left plate to the right one, as the price for the attempt. The numbers 3 and 5 stand beside the plates. In the middle stands a cake of three slices that nobody touched. The cake can be won, and the slices on the plates can be lost.

**Keys.** The key points at the thing on the screen. Space and Enter are used on the title and result screens alone.

| | The cake | The other one's plate | Guard your own plate |
|---|---|---|---|
| Player 1, on the left | W | D | A |
| Player 2, on the right | Up | Left | Right |

The choice is the last key pressed before the light returns. A player may press one key loudly and change to another, so the fingers can lie.

**The rule in numbers.**

- The round opens with 2 seconds of light, so the second result shows from second 9 to second 10. Fifteen nights of 4 seconds follow: 1.5 seconds of light with the new cake, 1.5 seconds of darkness for the choice, 1 second of light with both arms stretched out.
- In the first night of a sitting the three keys stand on the three things, and the dark lasts until both have pressed. The clock waits for it.
- Each plate starts with four slices. Each cake has one slice or three, both equally often, and both guests see it before the dark.

| This choice | meets this one | Result |
|---|---|---|
| Cake | Guard | All of the cake goes onto the plate |
| Cake | Cake | The hands tear the cake. Each keeps half of it, and an odd slice ends on the floor. A cake of one is crushed |
| Other plate | Cake | The thief takes two slices, and the eater gets the cake |
| Other plate | Guard | The fork meets the hand, and the thief pays one slice to the guard |
| Other plate | Other plate | Each takes two from the other |
| Cake or other plate | No key pressed | The one who chose gets the cake or two slices. The sleeper gets nothing and guards nothing |
| Guard or no key | No key pressed | Nothing moves |
| Guard | Guard | Two forks stand in the table, and nothing moves |

A plate never goes below zero. A cake that nobody reached for is taken away.

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| C1 | One cake, two plates, one number on each plate. By second 10 the light has shown two results. | Objects at second 10: 2 guests, 2 plates, 2 numbers, 1 cake, the clock, the goal line. A slice has moved by then in 98.2% of 3,200 rounds between four plans [M]. |
| C2 | Every choice is an answer to the other person, and both choose in the same 1.5 seconds. | Fifteen choices in a round. The longest time without one is 2.5 seconds. |
| C3 | The board is two piles of clean plates, one plate for each round won. | S4 |
| C4 | The circle is cake, plate, fork. **Way one, eat:** mostly the cake. **Way two, steal:** mostly the other plate, and a cake or the fork in between. They are level, 48 : 47. **The counter to the eater** is way two played purely, a hand that always goes to the plate, 66 : 29. **The counter to the thief** is the fork, 99 : 1. **The counter to the fork** is the cake, 99 : 1. A player who mixes the three choices in the right shares is level with every other plan (44 : 49 to 47 : 47), and one who remembers the rival's last five choices leads the eater 64 : 30 and the thief 78 : 19. [M, 2,000 rounds a cell] | Plans: eater, thief, always the cake, always the plate, always the fork, best of both ways (cake and plate, half and half), leader guards, reader. Best of both ways loses to "always the plate" 0 : 100 in round 1, and each key alone loses to another one 0 : 100. |
| C5 | See the table below. | Five of six changes count. |
| C6 | The reach over the cloth. | S9, with rule R9 changed: every choice has the same strength. For one seed, the three choice keys give sounds that are equal in every number. |
| C7 | 62 seconds. | The clock ends every round. |

**The seven rounds.** [M, 2,000 rounds a cell]

| Round | Name and line | What changes | Eater : thief |
|---|---|---|---|
| 1 | "First Slice" | The plain rule | 48 : 47 |
| 2 | "Long Arms: a hand takes three" | The thief takes three | 16 : 82 |
| 3 | "Sharp Forks: the fork costs two" | The thief pays two slices to the guard | 69 : 27 |
| 4 | "Diet Day: small cakes only" | Every cake has one slice | 39 : 56, 9 points, so it does not count |
| 5 | "Birthday: huge or tiny" | A cake has one slice or five | 88 : 10 |
| 6 | "Leftovers: the cake waits for you" | A cake that nobody reached for stays, and the new slices are added, up to five | 66 : 30 |
| 7 | "Half of Everything" | A hand takes half of the plate, and the fork takes half of the thief's plate, both rounded up | 38 : 57 |

In round 7 no lead is safe. A guest who guards while in front and reaches while behind loses to the eater 39 : 52 in round 1 and beats the eater 71 : 25 in round 7 [M]. Whole halves of a plate slide over the table, so the last round also looks different.

**Help for the loser.** "A Good Lunch": two more slices at the start. Between two eaters this gives 62 : 32 [M].

**The loser's key after the round:** the guest bangs the fork on the table, and the plates jump.

**The look: House lights** (existing file, the owner's pick). The darkness is the reason not to know, and all lights at once are the common reveal. In the dark two pairs of eyes stay on the screen. The two delicate things are the hands and the cake. Three measured rules:

1. The decisive moment changes at least 2 times as much of the picture as a usual second, and at least 15% of it (L9). The look has 1.25 today. In the reveal the whole room turns from navy `#101a3a` to cream `#fff0c2`, and the figures stand in it as navy shapes. The clock, the goal and the numbers stand on plates.
2. The soft share, which is the measure for warm harmony, is 12% or less (L7). It is 10% today, and the grey-blue tiles `#424b72` make most of it, so the room keeps few of them.
3. Each guest stands at 3 to 1 or more against the ground, in the dark and in the light, also with 10% of stray light (L4). The lowest values of the look today are 7.35 in the dark room and 15.03 for the other player.

**The sound: a hand over cloth and crumbs**, from "A boot in fresh snow" in `SOUND.md`. Ten to fourteen bursts of white noise, 4 to 9 ms each and 9 to 16 ms apart, each through a bandpass (Q 1) at its own random place, sinking from about 5,200 to 3,400 Hz [S]; the low layer `weight` is left out. Four variations: flat, two peaks, slide, deep. The same strength for every choice, also when a player changes the choice. The rare events: a heavy light switch ends each dark spell, and the blade texture plays when the light shows a hand in the cake. The night is quiet, with the music lowered.

**Build order.** 50, 35 and 75 minutes [E].

1. *First playable.* `rules.js` with the table of results as data. The clock of the nights. Two guests as plain shapes with an arm that has three poses (forward to the cake, across to the plate, back with the fork). The numbers. The reveal with every arm stretched out at once. The bots and their table by minute 45. `controls.js` gets the names of the three choices, and `KEY_OWNERS` lists the six choice keys as `act`, so the log of the evening counts choices.
2. *Depth.* The count board, the named rounds, the help, and the slices that slide in the direction in which they go. Each of the nine pairs of choices shows its own picture for 1 second. A lesson line ends at the reveal, so it gives no choice away in the dark.
3. *Look and sound.* House lights with "decide" at each reveal in which a cake of three is won or a plate is robbed, hands and cake drawn with care, the cloth sound, the light switch.

**The exit test.** The checks of the shared part pass. A script plays all nine pairs of choices and the case without a key, and compares the plates with the table. In the dark no pixel of the picture changes when a player changes the choice: the script plays one round with W and one with D, on the same seed and with real keys, and compares the dark pictures byte by byte.

**The largest risk and its way out.** The game rests on a secret, and two hands lie side by side on one keyboard. A player who sees the other one's finger in time in one night of ten wins 65 : 29 against an equal player, with two nights of ten 80 : 16 [M]. Two people can test this with the printed table of results and no build: fifteen nights, and each writes down how often they knew the choice before the light. At two nights or more, a sheet of card between the hands is tried, and when that fails, `dont-you-dare` takes the place. When no two people are free before the build starts, the evening makes this count. The second doubt is the reveal: a watcher has to read nine different results in one second. When a cold play cannot name what happened in four of five reveals, the reveal grows to 1.4 seconds, the round goes to 13 nights, and the table of plans runs again.

---

## 2. `mind-the-piano`: Mind the Piano!

*Every sentence here on fun, laughter, understanding, or how a sound or a look is felt is a hypothesis.*

**Genre.** Ball sport over a wall.

**The rule in one sentence.** One grand piano flies back and forth over the wall between you, you strike it to the other side, and it counts against the one it comes down on.

**Goal line.** "Keep it off your side!"

**The picture of the tenth second.** A blue ground like a large warning sign. A wall stands in the middle, with a thin line on the ground at each side of it. On the left a little sign man with a helmet lies flat as paper in a dent in the shape of a piano, and he is just springing back. High above the wall hangs the next piano, without its lid. Its shadow slides over the right side, and there a sign man with a suitcase runs towards the shadow with open arms. Above the wall stand two large counts, 0 and 1.

**Keys.** Player 1 runs with A and D, strikes far with Space and short with S. Player 2 runs with the left and right arrows, strikes far with Enter and short with the down arrow. The up keys have no use.

**The rule in numbers.**

- Each side is 600 wide, from the wall outwards. A person runs 330 a second and reaches 95 to both sides. A strike counts when the piano is within reach and less than 0.25 seconds above the hands [S]. A strike at the wrong time makes the person stumble for 0.4 seconds [S].
- A far strike comes down 500 from the wall after 1.35 seconds. A short one comes down 90 from the wall after 0.96 seconds.
- **The fast strike:** whoever stands within 210 of the wall and has been in reach of the shadow for 0.2 seconds or more sends a far one that flies only 0.68 seconds. The line on the ground marks the 210, and the hands of the figure light up at the moment from which the fast strike is ready.
- With every strike of one exchange the time of the flight gets 7% shorter, and the piano loses a part. A shadow on the ground shows from the first moment where it will come down.
- The place where it comes down varies by about 38. A piano that comes down on the wall counts against the one who struck it.
- After a point the next piano starts after 1.6 seconds, on the side of the one who was hit. From round 2 on, the first piano of a round is as fast as after five strikes. In round 1 it flies at the usual speed. A piano in the air at the end of the clock still counts.

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| C1 | A piano in the air is meant to explain itself. | Objects at second 10: 2 people, 1 wall, 2 lines, 1 piano, 1 shadow, 2 counts, the clock, the goal line. A piano has come down by second 10 in 97.2% of 1,000 rounds of round 1, and in 99.5% or more of the other rounds [M]. |
| C2 | One thing flies between two people, and where one stands decides where the other sends it. | The longest time without a strike of either player is 3 seconds. |
| C3 | The board is a row of small warning signs with a flat man on each. | S4 |
| C4 | **Way one, send it far. Way two, drop it short.** They are level, 49 : 44, as the mean of nine pairs of places to stand: 260, 300 and 340 from the wall for each way. **The counter to the far one** is to stand near the back wall, 84 : 11. **The counter to the short one** is to wait near the wall and strike fast, 100 : 0. **A player who sees where the rival stands** and plays into the gap leads the far ones 68 : 22 and the short ones 97 : 1. **The counter to that player** is a trick: stand back, show an open front, and run forward at the moment of the strike, 99 : 0. **The counter to the trick** is the far strike, 67 : 21 from 260. [M, 300 rounds a cell] | Plans: back, wall, three places for far, three for short, best of both ways (into the gap), the trick from 330 and from 350. Way one and way two stand less than 15 points apart in round 1. Best of both ways loses to the trick by 89 points or more in all seven rounds. |
| C5 | See the table below. | Four of six changes count: rounds 2, 3, 5 and 7. |
| C6 | Every strike sounds the strings. | S9 |
| C7 | 60 seconds with about 12 points and 4 strikes for each point between bots [M]. | The clock ends every round. |

**The seven rounds.** [M, 300 rounds a cell, mean of nine cells]

| Round | Name and line | What changes | Far : short |
|---|---|---|---|
| 1 | "Moving Day" | The plain rule | 49 : 44 |
| 2 | "Bathtub: it floats a little" | All flights 15% slower, and a bathtub flies | 61 : 31 |
| 3 | "Low Wall: the short one drops at once" | The short one comes down at 70 after 0.85 seconds | 30 : 65 |
| 4 | "High Wall: the short one takes longer" | The short one comes down at 100 after 1.02 seconds | 58 : 36, 9 points; the final run of 400 rounds decides whether it counts |
| 5 | "Muddy Shoes: you run slower" | Running at 260 | 36 : 60 |
| 6 | "Quick Shoes: you run faster" | Running at 420 | 54 : 38, 5 points, so it does not count |
| 7 | "Goodnight: a feather bed" | All flights 30% slower, and a feather bed flies | 68 : 24 |

The direction changes from each round to the next, up to round 6, so a habit from one round is worth less in the next. Rounds 4 and 6 are the ones to leave when time runs short. In rounds 3 and 5 the strongest plan of the model, the trick from 350, has no answer that beats it by 10.

**Help for the loser.** "Good Shoes": running at 350 for one round [S]. The table shows whether it moves the share by 10 to 20 points.

**The loser's key after the round:** the flat man peels one corner off the ground and waves with it.

**The look: Warning sign** (new file, the team's own find). A thing that comes down on a little man is what such signs are about. Colours `#0b4fb3`, `#ffffff`, `#0b0f14`, `#c4122f`, `#0b7a43`. The figures are drawn new, and no picture of a real sign collection is copied. The two delicate things are the poses of the two flat men and the piano that loses its parts. Three measured rules:

1. Words for the room stand on black (19.22 to 1, and 7.44 with 10% of stray light) or on blue (7.54 and 4.81). No word stands on red or green alone.
2. The two people share 0.6 or less of their outlines (L5): one is filled white with a helmet, the other is black with a white edge of 6 and carries a suitcase. Each is 160 high or more.
3. When a piano hits, the ground turns from blue to red for 0.5 seconds: at least 2 times the change of a usual second, and at least 15% of the picture (L9).

**The sound: piano strings**, from "A bell in the wind" in `SOUND.md`. One to three strikes, each made of three sine voices at 1, 2.76 and 5.4 times its pitch, with the longest ring cut from 0.9 to 0.35 seconds because strikes come quickly. The pitches come from the five tubes C6, D6, E6, G6, A6, and under each lies the same tone two octaves lower as a quiet `Synth` with a triangle wave [S]. Strength 1 to 3 follows the number of strikes in the exchange: one string, then two, then three. Each part that has come off adds one tick of white noise, 4 ms long, above 5,000 Hz. Five variations (single, pair, climb, down, back). The layer `wind` stays quiet. The rare event is the crash: a low drum, noise and all strings at once, at least 4 dB above a strike, then thin sheet metal when the flat man springs back.

**Build order.** 75, 50 and 80 minutes [E].

1. *First playable.* The flight as a formula (start, end, time), so that rule and shadow always agree. Two people who run, both strikes and the fast one as rows of data for one flight function, the strike with its window in time, the wall, the counts. The bots by minute 45, playing the flight in real steps, with the table of plans. Half an hour of this step belongs to the feel of the strike.
2. *Depth.* The line at 210 and the lit hands, the count board, the named rounds, the stumble, a "too far" sign for strikes at nothing.
3. *Look and sound.* The sign look, the flat man, the parts that come off, "decide" in red, the strings.

**The exit test.** The checks of the shared part pass. In 1,000 flights the shadow and the place where the piano comes down differ by 0. The longest exchange between two readers stays under 20 strikes.

**The largest risk and its way out.** The strike has to feel right in the hands, and no agent can judge that. A person's hands are needed at minute 45 or as soon as they are there. When a cold player misses more than half of the first six pianos while standing in the shadow, the window goes to 0.35 seconds and the table runs again with other values for the fast strike. The value that moves the balance most is its 0.2 seconds in reach: at 0.3 the short ones lead 72 : 18, at 0.15 the far ones lead 64 : 26 [M, 400 rounds, both ways from 300].

---

## 3. `i-said-half`: I Said Half!

*Every sentence here on fun, laughter, understanding, or how a sound or a look is felt is a hypothesis.*

**Genre.** Slicing game. Its sound is meant to be the reason to play.

**The rule in one sentence.** Cut the fruit, and the smaller piece is yours, unless your friend is standing on it.

**Goal line.** "The smaller piece is yours. Most fruit wins!"

**The picture of the tenth second.** One large watermelon, drawn as a single thick cream line, fills more than half of a deep red picture. One corner of it is already gone. A line comes down from the upper edge of the screen and ends in the coil of player one, and another comes up from the lower edge and ends in the fold of player two. Player one has just pressed: a crack runs from the coil to both rims, the smaller side fills with black and shows the number 38, and player two runs towards it. The 38 points can be won, and player two can still steal them.

**Keys.** Player 1 moves over the fruit with W, A, S, D, in eight directions, and cuts with Space. Player 2 uses the arrows and Enter. The cut is a straight line through the place where the player stands, in the direction of the last step. A slanting direction stays for 0.1 seconds after one of its two keys goes up. A thin line through each player always shows where the cut would go.

**The rule in numbers.**

- The melon is 760 wide and 440 high, with its middle at (640, 400). The two start 150 to the left and to the right of the middle. A player walks 330 a second.
- After the press the crack waits 0.15 seconds and then runs 700 a second to both sides. The player who cuts stands still until it is through.
- The smaller piece goes to the one who cut. When the other one stands on it at the moment when the crack is through, it goes to that player, who rides it down and is back after 2 seconds.
- **The larger the piece, the longer the knife is stuck in the board.** After a cut the hand cannot cut for 0.8 seconds plus 3 seconds times the share of the piece: 1.1 seconds after a tenth of the fruit, 2.3 seconds after a half. The player can still walk and ride. The knife shows it by its open end.
- Points are the percent of the whole fruit. A piece above a quarter counts 1.25 times. The number stands on pieces of 10% or more [S].
- After a cut the cutter moves 12% of the way to the middle of the rest, and a person whose ground is gone moves 60%. Of two cracks at once, the second one cuts what the first one has left, and it ends when its player stood on the piece that went.
- A new fruit comes 0.6 seconds after less than 30% is left.
- When nobody has cut for 4 seconds, the next cut counts double, and the fruit shakes to say so [S].

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| C1 | One fruit, one crack, one number on the smaller side, in a shape that says whose it would be at this moment. | Objects at second 10: 1 fruit, 2 players, at most 2 cracks and 2 black pieces, 2 counts, the clock, the goal line. By second 10 somebody has points in 100 of 100 rounds for each of five pairs of plans in which both cut. When one of the two only rides, the share is 35% to 87% [M]; `second-ten.mjs` prints these pairs for themselves. |
| C2 | Both stand on one fruit, each cut takes ground from both, and each big cut asks the other one to jump. | Between two cutters 49 to 56 cuts in a round, of which 3 to 10 are taken by the one who rides [M]. The longest time without a cut is 4 seconds between two bots that cut. |
| C3 | The board is two bowls with one slice for each round won. | S4 |
| C4 | A circle of three. **Way one, the knife:** cut the largest piece that the other one cannot reach in time. **Way two, the rider:** stay close and jump onto the piece. **The rider beats the knife** 78 : 20. **The patient cutter**, small quick cuts until the rival's knife is stuck and then a big one, **beats the rider** 87 : 13. **The knife beats the patient cutter** 90 : 10. [M, 400 rounds a cell] | Plans: the knife, pieces of 12% to 28%, small pieces only, the patient cutter, the rider, one key only. The knife also rides when it can, so it is the best of both ways. The circle holds in all seven rounds, and all six plans lose to another one by 10 or more in each of them. |
| C5 | See the table below. | Three of six changes count: rounds 2, 3 and 4. |
| C6 | The cut. It gets the first hour of sound work. | S9, with two limits of its own: a long cut may last up to 0.7 seconds, and its grains follow the crack. |
| C7 | 60 seconds. | The clock ends every round. |

**The seven rounds.** [M, 400 rounds a cell]

| Round | Name and line | What changes | Knife : rider | Patient cutter : rider | Knife : patient cutter |
|---|---|---|---|---|---|
| 1 | "Watermelon" | The plain rule | 20 : 78 | 87 : 13 | 90 : 10 |
| 2 | "Hot Knife: it never gets stuck" | The hand rests 1 second after every cut, and the crack runs at 640 | 37 : 61 | 92 : 8 | 100 : 1 |
| 3 | "Crusty Loaf: the crack is slow" | The crack runs at 600 | 9 : 90 | 63 : 36 | 92 : 8 |
| 4 | "Every Crumb: no new fruit until it is gone" | A fruit stays until 5% is left | 36 : 62 | 89 : 11 | 82 : 19 |
| 5 | "Butter Knife: it gets stuck for long" | 0.5 seconds plus 6 seconds times the share | 14 : 85 | 80 : 20 | 84 : 16 |
| 6 | "Kiwi: no room to run" | The fruit is 520 wide and 340 high, and the crack runs at 540 | 27 : 72 | 94 : 6 | 80 : 20 |
| 7 | "Golden Crust: small pieces count three times" | A piece under 15% counts three times | 24 : 74 | 77 : 23 | 63 : 38 |

Round 7 turns a habit round: pieces of 12% to 28% beat small ones 97 : 4 in round 1 and lose to them 19 : 81 in round 7 [M]. Every round is one straight cut through a shape without hollows, so none needs new geometry. When time runs short, rounds 5 and 6 are left out.

The rest after a cut stays close to 0.8 seconds. With 1.4 seconds the rider beats every other plan by 14 points or more [M, 200 rounds a cell].

**Help for the loser.** "First Cut": the loser's knife works 1.5 seconds before the other one [S].

**The loser's key after the round:** the last small piece hops once with each press.

**The look: One unbroken line** (new file, the owner's pick). In this look the big moment is the line that is cut and whose loose ends whip back, and that is the verb of this game. Colours: ground `#9c120b`, line `#fff1d6`, danger `#0a0202`. The two delicate things are the coil of player one and the fold of player two. Three measured rules:

1. The line stands at 7.51 to 1 on the ground, and at 4.62 with 10% of stray light. It is 10 wide or more, and 14 at the players.
2. The black piece is the only filled shape, and it always has a cream edge, because black on this red reaches only 2.45 to 1. Its number is cream on black.
3. When a piece above 30% is taken, the ground turns cream with a red line for 0.5 seconds: at least 2 times the change of a usual second and at least 15% of the picture (L9). The sample of this look had 1.13.

**The sound: a blade through fruit**, the recipe of `SOUND.md`. Air: white noise through a bandpass (Q 1.5) that slides from 2,600 to 6,200 Hz in 50 ms, with a rise of 4 ms. Skin: bursts of white noise, 6 ms each, through a highpass near 3,800 Hz, the first after 18 ms and then 11 to 19 ms apart. Flesh: pink noise through a bandpass (Q 1.2) that slides down to less than half its pitch in 50 to 130 ms. Board: a low knock of `MembraneSynth` at 150 to 240 Hz. For a cut through the whole fruit the skin bursts go on along the crack until it reaches the rim [S], so a long cut sounds long and a small slice is one short bite. The board knocks when the piece comes down, louder for a larger piece. Every fruit has four variations of its own: the melon low and wet (700 Hz), the kiwi short (1,250 Hz, 50 ms), the loaf with the most skin bursts and no flesh, the golden crust with two layers of skin. The music is silent during the round, and a quiet room tone stays.

**Build order.** 70, 45 and 85 minutes [E].

1. *First playable.* The cut of a shape by a line (`final-models/slice-rules.mjs` holds it; over 10,000 cuts the two parts add up to the shape before them [M]), the thin line before the press, who stands on which side, the ride, the points, the new fruit. The table of plans by minute 45. The blade sound for the melon joins at minute 60. The page of `sound-lab/` can be heard before the build begins, so the choice of the blade can be made without a wait.
2. *Depth.* The count board, the knife that is stuck, rounds 2, 3, 4 and 7, the help, the double cut after 4 quiet seconds.
3. *Look and sound.* The line look with the ends that whip back, "decide" for pieces above 30%, the sounds of the other fruits, rounds 5 and 6.

**The exit test.** The checks of the shared part pass. The two parts of every cut add up to the shape before it, within 0.1%, over 10,000 random cuts. Two riders who play each other reach a result other than 0 : 0 in at least half of the rounds. The owner has heard ten cuts in a row and said whether the sound stays.

**The largest risk and its way out.** The demo stands on a sound that no agent can hear. The friend's word "satisfying" was about Same Potato, a game without a cut, so this sound is new to everybody. A person's ear decides, through the loudspeaker of the evening. "Too sharp" lowers `skin`, "too dull" raises it, "like a sword" lowers the air. When the third try still does not please, the snow texture takes the place of the blade, and every fruit becomes a loaf. The second doubt is the pace: two bots that cut in every pause make a cut each 1.2 seconds. When a watcher cannot say whose piece just went, small pieces go without a mark, and only pieces of 10% or more show their owner.

---

## 4. `now-you-run`: Now YOU Run!

*Every sentence here on fun, laughter, understanding, or how a sound or a look is felt is a hypothesis.*

**Genre.** Chase with a circle of counters, the owner's trick for a strategy game, carried by two people in the place of an army.

**The rule in one sentence.** The elephant fears the mouse, the mouse fears the cat, and the cat fears the elephant: step on a picture to become that animal, and catch the one who fears you.

**Goal line.** "Catch = 3, cheese = 1. Most points win!"

**The picture of the tenth second.** A yellow floor with three round pads, and on each pad one large black animal: mouse, cat, elephant. The elephant of player one runs to the left with its ears flat, and the small mouse of player two runs behind it. The black slab behind the mouse is wide, because the mouse hunts now, and the slab behind the elephant is thin. The elephant is two steps from the cat's pad. Three pieces of cheese lie on the floor. The counts read 1 and 2.

**Keys.** Player 1 walks with W, A, S, D and pounces with Space. Player 2 walks with the arrows and pounces with Enter.

**The circle.**

| You are | You catch | You run from | Sign on the pad |
|---|---|---|---|
| Mouse | Elephant | Cat | Round ears |
| Cat | Mouse | Elephant | Pointed ears and a long tail |
| Elephant | Cat | Mouse | Trunk and wide ears |

**The rule in numbers.**

- The field reaches from 60 to 1,220 and from 190 to 610. The players start at (200, 460) and (1,080, 460), and the round stands still for its first 0.5 seconds. Pads stand at (260, 250), (640, 560) and (1,020, 250), and count within 46.
- **The round begins with a hunt.** Chance picks one of the three hunting pairs. In round 1 chance also picks the hunter. In every other round the loser of the last round hunts, and after a draw the one who was hunted.
- Walking is 330 a second, 350 for the one who hunts. The pounce is a leap of about 145 in 0.16 seconds, and then the key rests for 1.6 seconds.
- A touch within 60 is a catch for the hunter. After it both stand on their own side again for 1 second as the same animal, chosen by chance. Two equal animals pass each other.
- Three pieces of cheese lie on the floor. Cheese is eaten within 44, and an eaten piece comes back elsewhere after 8 seconds.

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| C1 | One runs and one hunts from the first step. The pair of elephant and mouse is a joke that many people may know from cartoons. | Objects at second 10: 2 animals, 2 slabs, 3 pads, 3 pieces of cheese, 2 counts, the clock, the goal line. By second 10 a catch or a change of the hunter has happened in 90.9% of 1,600 rounds, 400 for each of four pairs of plans. Between two players who only eat it is 73% [M], and `second-ten.mjs` prints this pair for itself. |
| C2 | One hunts and the other runs, and a step onto a pad turns this round at once. | 9 to 15 catches and 18 to 44 changes of animal in a round as soon as one of the two hunts, and 0.9 catches when both only eat [M]. The longest time without a catch or a change is 10 seconds or less in rounds with a hunter. |
| C3 | The board is a row of paw prints, black for player one and white for player two. | S4 |
| C4 | A circle of three. **Way one, eat:** take cheese and run only when the hunter is near. **Way two, guard:** hunt, and stand between the other one and the pad they need. **Guarding beats eating** 64 : 32. **Speed beats guarding:** first on the right pad and then at once behind the rival, 59 : 38. **Eating beats that speed** 62 : 33. [M, 300 rounds a cell] | Plans: eater, guard, first on the pad, pad and then cheese, best of both ways (eat, and hunt whoever comes near), one key only (stand and pounce). Best of both ways loses to the guard by 10 or more in rounds 1, 2, 4, 6 and 7. A player who stands still loses in every round. |
| C5 | See the table below. | All six changes count. |
| C6 | The pounce: claws on a wooden floor. | S9 |
| C7 | 60 seconds. | The clock ends every round. |

**The seven rounds.** [M, 300 rounds a cell]

| Round | Name and line | What changes | Eater : guard | Guard : first on the pad | First on the pad : eater | Best of both : its best answer |
|---|---|---|---|---|---|---|
| 1 | "Now You Run" | The plain rule | 32 : 64 | 38 : 59 | 33 : 62 | 33 : 62 |
| 2 | "Quick Paws: pounce twice as often" | The key rests for 0.8 seconds | 6 : 92 | 43 : 55 | 44 : 53 | 17 : 80 |
| 3 | "Cheese Party" | Four pieces, back after 4 seconds | 64 : 32 | 41 : 55 | 7 : 92 | 45 : 53 |
| 4 | "Hungry Times: little cheese" | Two pieces, back after 6 seconds | 17 : 78 | 41 : 57 | 41 : 55 | 26 : 71 |
| 5 | "Big Pads" | Pads count within 80 | 62 : 34 | 41 : 57 | 20 : 77 | 46 : 51 |
| 6 | "Fat Catch: a catch counts five" | Five points for a catch | 16 : 82 | 39 : 59 | 49 : 49 | 22 : 77 |
| 7 | "One Pad: the light moves on" | One pad works at a time, and the light moves to the next one every 4 seconds, which both see coming | 11 : 83 | 46 : 43 | 79 : 18 | 7 : 89 |

The direction of the pair eater and guard changes from round to round up to round 6. Round 7 is chosen by what it does to the guard, who leads rounds 1, 2, 4 and 6: a player who steps on the lit pad and then eats, without ever chasing, beats the guard 82 : 11 there, and in round 1 the guard leads that plan 52 : 45 (150 rounds) [M].

A wider search with 43 plans found, for round 1, one mixed plan whose best answer leads it by only 52 : 45 [M]. Two people who both find that plan are level, and speed and nerve then decide.

**Help for the loser.** "Your Turn to Hunt": the loser begins the round as the hunter.

**The loser's key after the round:** the animal turns its back and shakes its tail.

**The look: Slant** (existing file, the owner's pick). The slab of the hunter is wide and the slab of the hunted one is thin, and they change size at the moment when a pad turns the chase round. The two delicate things are the tips of the slabs, which are the two animals. Three measured rules:

1. The outlines of every two animals share 0.6 or less (L5), for all nine pairs of one player's animal with the other's. Player one's animals are filled black, player two's are filled white with a black edge.
2. At most ten small things lie on the field. The plain round has eight: two animals, three pads, three pieces of cheese. "Cheese Party" has nine.
3. A turned chase changes at least 15% of the picture within 0.2 seconds, and at least 2 times as much as a usual second (L9). The look has 1.03 today, so this change is built with the first slab. A catch turns the yellow `#ffd21a` white for 0.5 seconds.

**The sound: claws on wood**, from "A run of clicks" in `SOUND.md`. Clicks of `Synth` with the overtones 1, 4 and 9, a rise of 1 ms and a fade cut from 140 to 60 ms [S], each with a tick of white noise, 4 ms long, through a bandpass near 1,800 Hz [S]. The mouse has five clicks, 30 to 42 ms apart, from E7 upwards; the cat three, 42 to 58 ms apart, from E6; the elephant two from E4, each with a low knock of `MembraneSynth` at 110 Hz [S]. Four orders of the clicks for the mouse and the cat, and four pairs of pitches for the elephant. Each pitch moves by up to 0.3 semitone. The rare event is the catch, at least 4 dB louder.

**Build order.** 55, 40 and 60 minutes [E]. It is the surest build of the six.

1. *First playable.* Three black outlines in one file and the check of the outlines, before the pads. Then walking, pads, pounce, cheese, catch, return, and a plain sign on the hunter. The table of plans by minute 45; `final-models/pads-rules.mjs` holds the rule with the seven rounds as options.
2. *Depth.* The slabs that change size, the count board, the named rounds, the help. A small sign over each animal names the pad that would turn the chase, until its player has used it three times.
3. *Look and sound.* Slant with the new slabs, "decide" at a catch, the three sets of claws. The rest of the pounce is a ring under the animal, so no second set of drawings is needed.

**The exit test.** The checks of the shared part pass. The table shows the circle of C4 in round 1. In at least four of the seven named rounds, each of the five plans that move loses to another one by 10 points or more; in the model these are rounds 2, 4, 6 and 7, and round 1 misses it by 2 points for one plan. A unit test compares the outlines for the nine pairs with `outlineOverlap` of `tests/look-measures.mjs`, and another walks a person onto each pad and reads who hunts. In 400 rounds no catch happens within the first second after a return.

**The largest risk and its way out.** A newcomer has to know at every moment who hunts, and the third part of the circle, the cat that fears the elephant, is no joke that people bring along. The first friend gets the question "Who is afraid of whom?". The slabs carry the answer: wide means hunter. When the cold play names the wrong hunter more than once in ten looks, the hunted animal gets wide eyes and a trembling outline, and the pads show a small arrow to the animal that they catch. When it still does not work, the first round has two pads, mouse and elephant, and the cat arrives in round 2. The second doubt: two people who only pick up cheese play a quiet game beside each other, near the sample that the two friends already know. When the log of the evening shows fewer than three catches in a round, a catch counts five from round 1 on.

---

## 5. `thats-my-chair`: That's My Chair!

*Every sentence here on fun, laughter, understanding, or how a sound or a look is felt is a hypothesis.*

**Genre.** Race, as musical chairs, with about eleven short races in a round.

**The rule in one sentence.** When the music stops, sit down first.

**Goal line.** "Music stops? Sit first! Most seats win."

**The picture of the tenth second.** A dance floor of glass panes that light up under the feet, amber and ice. One chair stands in a ring of light. The two dancers move round it with their eyes on the seat, and a small chair with an amber cushion already stands on the left edge, one seat won. The floor goes dark in one moment, because the music has stopped, and the ring opens. The seat can be won, and whoever comes late sits down on the floor.

**Keys.** Player 1 walks with W, A, S, D and shoves with Space. Player 2 walks with the arrows and shoves with Enter. The shove works only while the music plays.

**The rule in numbers.**

- The field reaches from 70 to 1,210 and from 190 to 610. The first chair stands at (640, 400), and the players start at (300, 400) and (980, 400). Walking is 330 a second.
- The music plays for 2 to 7 seconds. From second 2 on, it stops with a chance of about 30% in each second. While it plays, nobody can step into the ring of 100 round the chair.
- A shove reaches 100 and throws the other one 260 back, who stands up after 0.5 seconds. The chair blocks a shove: a line that passes within 36 of its middle does not reach. A shove at nothing makes the shover stumble for 0.9 seconds. After each shove the key rests for 1.6 seconds, and a ring under the figure shows it.
- Whoever comes within 48 of the chair after the stop sits and has the seat. After 1.4 seconds the chair stands somewhere else, between 340 and 940 across and 300 and 500 down, and both begin 200 away from it, on opposite sides.
- Of two who arrive in the same step, the closer one sits. With equal distances chance decides, from the seed.

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| C1 | One chair for two people. Many people may know this party game from childhood. A stop is seen as well as heard, because the floor goes dark. | Objects at second 10: 2 dancers, 1 chair, 1 ring, the panes, the seats won, the clock, the goal line. Somebody has a seat by second 10 in all of 1,600 rounds between four plans [M]. |
| C2 | One seat for two. Before the stop each wants the place beside the ring and wants the other one away from it. | The longest time in which neither can touch the other is the pause of 1.4 seconds after a seat. |
| C3 | The board is a row of small chairs, and the winner of a round sits on one of them. | S4 |
| C4 | A circle of three. **Way one, keep your place:** stand at the ring, and shove only whoever comes near. **Way two, hunt:** go to the other one and shove, then stand at the ring. **Hunting beats a player at the ring** 94 : 3, and 64 : 27 when that player shoves back. **Walking round the chair**, so that it always stands between the two, **beats hunting** 94 : 4. **Standing at the ring beats walking round** 90 : 5, because the ring is closer to the seat. [M, 300 rounds a cell] | Plans: at the ring, at the ring with a shove, walk round, shove only, hunt, best of both ways (hunt and keep the place, half and half), one key only (shove whenever it is ready). Best of both ways loses to another plan by 18 points or more in all seven rounds, and one key only loses to another plan by 90 or more in round 1. |
| C5 | See the table below. | Four of six changes count. |
| C6 | Every step onto a new pane rings one small glass bell. | S9 |
| C7 | 70 seconds, with about eleven seats [M]. | The clock ends every round. A race that is running at the end is still decided. |

**The seven rounds.** [M, 200 rounds a cell]

| Round | Name and line | What changes | Keep your place : hunt | Best of both : its best answer |
|---|---|---|---|---|
| 1 | "Take a Seat" | The plain rule | 23 : 69 | 37 : 57 |
| 2 | "Big Ring: a longer way" | The ring has a radius of 130 | 41 : 48 | 28 : 61 |
| 3 | "Heavy Hands: a shove throws far" | A shove throws 400 | 36 : 53 | 18 : 75 |
| 4 | "Slow Shoes" | Walking at 240 | 34 : 58 | 15 : 78 |
| 5 | "Short Songs" | The music plays for 1 to 3 seconds | 28 : 65, 5 points, so it does not count | 19 : 75 |
| 6 | "Long Arms" | A shove reaches 140 | 32 : 60, 9 points, so it does not count | 31 : 59 |
| 7 | "Quick Hands: shove as often as you like" | The key rests for 0.8 seconds | 56 : 37 | 7 : 91 |

In round 7 the hunter loses the lead of six rounds, because whoever is hunted can shove back at once. In rounds 2 and 7 one plan of the model has no answer that beats it by 10: the hunter in round 2 and the player who keeps the place in round 7.

**Help for the loser.** "A Foot in the Door": for the loser the ring opens 0.05 seconds earlier in the next round [S]. The table shows whether it moves the share by 10 to 20 points.

**The loser's key after the round:** the dancer who sits on the floor drums with both feet, and the panes light up.

**The look: Lit window** (the trial stands in `starter-copy/src/looks/lit-window.js`; the owner's pick "Lamp behind glass"). The floor keeps the colour of whoever danced on a pane last, so the picture changes all the time and belongs to both. The floor holds no town and no person made of glass, because The Thirteenth Bell wears leaded glass. The two delicate things are the two dancers. Three measured rules:

1. The unlit glass is `#0f5a44`. Amber panes stand on it at 3.71 to 1, and no player goes below 3 to 1 (L4), on a lit pane of either colour and on the dark floor. This glass has not been drawn yet, so the look check runs on it before anything else is drawn.
2. A picture shows 10 different colours at most that fill 0.3% of it or more (L1). The trial has 9.0.
3. The floor goes dark within 0.2 seconds, at least 2 times the change of a usual second and at least 15% of the picture (L9). The trial had 1.21. When somebody sits, the whole floor takes the colour of the winner for 0.5 seconds.

**The sound: small glass bells**, from "A bell in the wind" in `SOUND.md`, with the longest ring cut from 0.9 to 0.35 seconds and no layer of wind. One strike for each new pane, at 1, 2.76 and 5.4 times its pitch, with a tick of white noise of 4 ms as the touch of the shoe [S]. The pitches are the five tubes C6, D6, E6, G6, A6, which agree with the music, so the two dancers play along with it. Three or more variations: single, with a quiet echo after 70 to 150 ms, with a second pane a step higher. A step comes at most every 0.3 seconds for each player [S]. The shove is a short rattle of several bells. The rare event is the stop itself: the music and every ring end at once, the last bell rings alone, and the seat gives a low, warm knock, at least 4 dB louder.

**Build order.** 55, 40 and 70 minutes [the game master's estimate; no engineer has checked this demo].

1. *First playable.* The clock of the music as part of the rules, the ring, the chair that moves, walking, shoving, stumbling, sitting. The floor as a grid of panes that take a colour. The stop, seen and heard in the same moment, is solved in the first 30 minutes. The table of plans by minute 45; `final-models/chair-rules.mjs` holds the rule.
2. *Depth.* The count board, the named rounds, the help, the figure that sits on the floor, a sign for a shove that the chair has blocked.
3. *Look and sound.* The dark green glass, "decide" when somebody sits, the bells.

**The exit test.** The checks of the shared part pass. The table shows the circle of C4 in at least five of the seven named rounds. In a browser the step in which the floor goes dark and the start time of the silence differ by 0.02 seconds or less. With the sound off, a bot that only reads the picture sits as often as one that reads the clock of the music.

**The largest risk and its way out.** The stop has to reach eye and ear in the same moment, because 0.1 seconds decide a race. Sound and picture come from one event of the rules, and S9 gives both the present moment. The delay of the laptop's loudspeaker comes on top, and nobody has measured it. When the floor feels ahead of the sound, the floor waits by a named value (`stopDelaySeconds`), and the rule waits with it. The second doubt is the shove: when both people only shove, the round is a brawl near `out-you-go`. The log of the evening counts shoves that hit and shoves at nothing. Above 25 hits in a round, a stumble lasts 1.6 seconds.

---

## 6. `the-last-bite-is-mine`: The Last Bite Is Mine!

*Every sentence here on fun, laughter, understanding, or how a sound or a look is felt is a hypothesis.*

**Genre.** Duel for the last hit, by command, in real time.

**The rule in one sentence.** You are the upper teeth and your friend is the lower teeth of one mouth: let your tooth grow or bite now, and whoever bites off the last layer gets the whole meal.

**Goal line.** "Bite off the LAST layer. Most meals win!"

**The picture of the tenth second.** Two huge jaws in black and lime close on a violet ground. Between them stands what is left of a cake, five layers. The upper tooth is four layers long, hangs beside the cake like a ruler, and its tip lies one layer above the plate. The lower tooth is one layer long. On the left edge stands one plate that is already won, with a bone on it. One more layer has to go, and then the long tooth takes the cake.

**Keys.** Moving away from the food makes the tooth longer, and moving towards it makes the tooth shorter. Player 1 is the upper jaw: W is longer, S is shorter, Space bites. Player 2 is the lower jaw: the down arrow is longer, the up arrow is shorter, Enter bites. The side keys have no use. A held key goes on step by step, and a press during another act is kept until that act ends.

**How the owner's trick is used.** One step of preparing doubles the bite: 1, 2, 4, 8 layers. The big hit comes when the tooth is exactly as long as what is left. The price of preparing is time, in which the other one can spoil the length.

**The rule in numbers.**

- The first meal of a round has 9 layers, and the others have 9 to 20. A meal loses one layer every 1.2 seconds by itself. A meal that melts away goes to nobody.
- **Each meal begins with teeth of length 2.** After a bite the tooth is back at 1, and the jaw rests for 0.4 seconds.
- A tooth grows one step in 0.4 seconds and shrinks one step in 0.3. The mouth opens for 0.5, 0.55, 0.6 or 0.7 seconds before a bite counts, longer for a longer tooth, so the rival sees it coming.
- A tooth that is longer than what is left bites the bone, and that player has toothache for 1.5 seconds.
- Of two bites that end in the same step, chance picks the first one, from the seed.
- The next meal comes after 1 second. The meal on the table when the clock ends is still eaten, for 10 seconds at most; what is left then goes to nobody [S].
- **The sign for "fits":** the tooth reaches from its own side along the food. When it is exactly as long as what is left, its tip lights up. When it is longer, the bone shows through.
- A layer is 18 high in rounds with meals of up to 20 layers, 15 in round 4 and 12 in round 7, so every meal has room between the two jaws.

| Condition | How it is met | How a test or a count shows it |
|---|---|---|
| C1 | One cake between two mouths, and plates at the side. | Objects at second 10: 2 jaws, 2 teeth, 1 meal, the plates won, the clock, the goal line. By second 10 of round 1 somebody has won a meal or bitten the bone in 95.8% of the rounds between 14 plans, and the first meal is won in 84.7% [M]. |
| C2 | Both bite the same meal, and each layer changes whether the other tooth fits. | The longest time without a bite is 3 seconds between two bots that act. |
| C3 | The board is two glasses with one gold tooth for each round won. | S4 |
| C4 | **Way one, small bites:** the tooth stays at 1 and spoils every plan. **Way two, the long tooth:** grow as far as fits and bite at once. They are level, 41 : 47. **The counter to the small bites** is the patient tooth, which grows and waits until the other one's bite makes it exact, 63 : 26. **The counter to the long tooth** is the middle tooth, grown to 4 and used at once, 65 : 25. **The counter to the middle tooth** is the small bites, 61 : 28. [M, 400 rounds a cell] | Plans: small, 2, middle, long, patient, exact, and eight that change from one to another during a meal. Best of both ways (long, and small from 8 layers on) and one key only (small) each lose to another plan by 10 or more in at least five named rounds. |
| C5 | See the table below. | All six changes count. |
| C6 | The bite. | S9 |
| C7 | 60 seconds and at most 10 more for the meal on the table, with about 9 meals [M]. | The clock ends every round at second 70 or earlier. `LONGEST_ROUND_SECONDS` is 73. |

**The seven rounds.** [M, 400 rounds a cell; the bots bite up to 0.1 seconds earlier or later than the rule says]

| Round | Name and line | What changes | Small : long | One key : its best answer | Best of both : its best answer |
|---|---|---|---|---|---|
| 1 | "Cake" | The plain rule | 41 : 47 | 26 : 63 | 30 : 59 |
| 2 | "Canapés: tiny meals" | Meals of 3 to 8 layers, the first one included | 15 : 76 | 15 : 76 | 14 : 77 |
| 3 | "Toffee: it melts slowly" | A layer melts every 2 seconds | 70 : 20 | 7 : 86 | 37 : 50 |
| 4 | "Roast: tall meals" | Meals of 16 to 24 layers, the first one included | 21 : 66 | 15 : 77 | 43 : 43 |
| 5 | "Hungry Jaws: no rest" | The jaw rests for 0.2 seconds | 84 : 11 | 26 : 62 | 32 : 57 |
| 6 | "Bad Tooth: the bone hurts longer" | Toothache lasts 3 seconds | 58 : 30 | 35 : 55 | 22 : 70 |
| 7 | "The Whole Ham: teeth grow at once" | Meals of 21 to 30 layers, the first one included; a tooth grows in 0.25 seconds and shrinks in 0.2 | 14 : 75 | 7 : 86 | 25 : 62 |

A player who presses one key only loses to another plan by 20 points or more in every round. Rounds 2 to 5 change the direction each time, and round 7 is the feast of the long tooth. Every named round lets the food melt.

**Help for the loser.** "Gold Tooth": the loser's tooth starts the first meal at 4 [S].

**The loser's key after the round:** the jaw chatters its teeth.

**The look: Bite** (the violet values in the file of Slant; the trial stands in `starter-copy/src/looks/bite.js`). The two slabs that hang from above and below are the players themselves. The two delicate things are the tips of the teeth and the edge of the bitten meal. Three measured rules:

1. Player two reaches 3 to 1 or more against the ground in every state (L4). The trial gave 2.06 in one state, so the look work begins with this repair.
2. Lime `#c6ff1a` on black carries every word: 16.51 to 1, and 6.42 with 10% of stray light.
3. The last bite sends both slabs to the middle, and the ground `#742ff8` turns lime for 0.5 seconds: at least 2 times the change of a usual second and at least 15% of the picture (L9). The trial had 1.01.

**The sound: teeth through a crust**, from "A boot in fresh snow" in `SOUND.md`, set lower than in demo 1 so that friends can tell the two apart. Ten to fourteen crackles of white noise, 4 to 9 ms each, 9 to 16 ms apart, through a bandpass (Q 1) that sinks from about 1,800 to 900 Hz [S]. Under them the body: pink noise through a lowpass at 420 Hz for 90 ms, and a knock of `MembraneSynth` at 150 Hz when the jaws meet. The strength is the length of the tooth: one more group of four crackles for each step. Four variations, one for each kind of step in the study. A step of growing is one short click, and the click rises with the length, so both hear how long the other tooth is. The rare event is the last bite, at least 4 dB louder, after the music has been silent for 0.3 seconds. The bone is one dull knock without crackles.

**Build order.** 60, 35 and 75 minutes [E].

1. *First playable.* One meal as a pile of equal layers, two teeth beside it as plain bars of the same layer height, the four acts with their times, melting, the bone, the plates. The sign for "fits" belongs to this step. The table of plans by minute 45; `final-models/bite.mjs` holds the rule and the fourteen plans.
2. *Depth.* The count board, the named rounds, the help. The jaw that opens before a bite, larger for a longer tooth.
3. *Look and sound.* The jaws in violet and lime, "decide" at the last bite, the crust.

**The exit test.** The checks of the shared part pass. No named round ends level in more than 15% of the rounds of its table (6% to 13% in the model). In a script the tip of the tooth and the edge of the layer that it reaches differ by 0 for every length and every meal. In round 1, best of both ways and one key only each still lose by 10 or more when the first bite takes 0.45 and when it takes 0.6 seconds.

**The largest risk and its way out.** People have to compare a tooth with a meal while the meal gets smaller from three causes. If they feel that they are doing sums, the joke is gone. The lit tip is meant to answer this without a number. A person sees this picture at minute 45, in plain shapes, and is asked one thing: "Who gets the cake?" When the answer takes longer than five seconds, meals start at 5 layers in round 1 and the tooth has three lengths, 1, 2 and 4, and the table runs again for these values. When that does not help either, `dont-you-dare` takes the place, because it carries the same trick. A second doubt is the bone: the bots have about six toothaches in a round [M], and the ache goes to 1 second when it annoys more than it amuses.

---

## Reserve 1. `dont-you-dare`: Don't You Dare!

It takes the place of `was-that-your-hand` when the open hands give the secret away, of `the-last-bite-is-mine` when people feel that they do sums, or of the first other demo that misses its first playable. It carries the owner's trick "Stack, then strike".

- **Genre.** Two unequal roles.
- **The rule in one sentence.** For half a round you are the cat who pushes the china off the shelf, then you are the butler who saves it, and the cat who broke more wins.
- **Goal line.** "Most broken china wins!"
- **The picture of the tenth second.** A long, crooked shelf with five things on it and one gap. A black cat at the left end has a paw on a teapot and looks at the butler. On the right a vase rocks on the edge. The butler stands halfway between the two with his tray. Three broken pieces stand beside the cat's name.
- **Keys.** Left and right walk, for both roles. The cat holds Space or Enter to push. The butler presses it to put back a thing that rocks, and he catches what comes down onto his tray without a press.
- **Numbers.** Two halves of 35 seconds. Six things, 192 apart, the first at 160. The cat runs 720 a second, the butler 330. A push of 0.25 seconds makes a thing rock, and it comes down by itself after 2.4 seconds. A push of 0.45 seconds sends it down at once. It takes 0.7 seconds to the floor, and the tray reaches 62. Putting a thing back takes 0.8 seconds. A new thing stands on the shelf after 2 seconds.
- **C4.** The cat pushes far away from the butler, rocks many things, or prepares two and then strikes. The butler stands under the cat, tidies up, or does both. Things broken in one half [M, 60 halves a cell]:

| | Stands under the cat | Tidies up | Does both |
|---|---|---|---|
| Pushes far away | 19.7 | 16.3 | 19.7 |
| Rocks many things | 16.9 | 20.5 | 15.0 |
| Prepares, then strikes | 20.7 | 17.1 | 15.4 |

  The best cat is another one for each butler, and the best butler is another one for the far push than for the two others. The differences are 1 to 5 things of about 18, so this table runs again with 400 halves before the build.
- **C5.** Two changes are planned: "Velvet Cushions", in which things take 1.1 seconds to the floor, and "Fishing Line" for round 7, in which a thread ties each thing to the one half a shelf away. Neither has been measured with the numbers above.
- **C6.** The paw on the china: a run of two to four porcelain clicks that gets quicker towards the edge.
- **C7.** 70 seconds.
- **Look.** Bite when it takes the place of demo 6. Otherwise Slant, or Warning sign when Slant is in use.
- **The largest risk.** The starter gives both players the same rules. Both roles are written as one table of abilities from the first hour on, and the change at half time holds the clock for 3 seconds with both roles named.

## Reserve 2. `pull-dont-push`: Pull, Don't Push!

It takes the place of any demo that needs the smallest rule: one key for each player and no walking. No other game of the team has rhythm as its main rule.

- **Genre.** Rhythm duel without a song. The two players make the beat for each other.
- **The rule in one sentence.** Two people pull one long saw in turns, a longer pull cuts deeper, and whoever cuts the last ring keeps the log.
- **Goal line.** "Cut the last ring, keep the log!"
- **The picture of the tenth second.** One single line runs from the left hand over the saw to the right hand. It is halfway through a thick log, and four rings are still whole. The left player has one log on the pile, the right player none. The blade is moving to the left at this moment.
- **Keys.** Player 1 holds Space to pull and lets go to stop. Player 2 does the same with Enter.
- **Numbers.** One ring takes 0.4 seconds of holding, and a pull cuts one, two or three rings. A log has 7 to 12 rings. After the other one lets go, the blade springs back for 0.15 seconds, and a press in the 0.45 seconds after that takes the saw. Too early jams the saw, and too late lets the other one pull again. **The snatch:** when a pull goes into its third ring, the blade bends for 0.2 seconds, and a press in this moment tears the saw away. It comes and goes too quickly for an answer, so a snatch is a guess about the rival. The loser of a log starts the next one.
- **C4.** A circle of three: counting rings so that four or eight are left beats bait 100 : 0, bait (a pull of exactly two rings) beats a player who snatches at every chance 94 : 2, and that snatcher beats counting 50 : 36. One key held as long as possible loses to a snatcher 24 : 65. A player who counts and also watches how often the rival snatches beats each of them, by 17 points or more. [M, 400 rounds a cell]
- **C5.** Round 7 is "Matchsticks", logs of four to six rings: counting then loses its lead over a player who snatches at seven of ten chances, 46 : 48 where it was 49 : 34 [M]. Five more rounds have to be found and measured.
- **C6.** The pull itself: a rough stroke through wood with one short burst of teeth for each ring. This held sound has not been built.
- **C7.** 60 seconds with about nine logs [M].
- **Look.** One unbroken line, or House lights when the line is in use.
- **The largest risk.** The counting is an old puzzle. A friend who knows it wins nearly every log against one who does not, and only a snatch answers it. S9 is needed before anything else, because the whole game lives in moments of 0.15 to 0.45 seconds.

---

## What was measured

The steps are 1/60 second, except for `hand.mjs` and the saw, which count turn by turn. All commands run in `.scratch/genre-demos/final-models/`, and each output stands beside its model.

| Demo | Command | Output |
|---|---|---|
| `was-that-your-hand` | `node hand.mjs 2000`; the glance at the hand: `node ../challenge-models/hand-more.mjs 1` | `hand.txt`; `hand-more.txt` |
| `mind-the-piano` | `node piano-named.mjs 0 300`, and 1 to 6 for the other rounds (number 3 is "Quick Shoes", number 5 is "High Wall") | `piano-named-0.txt` to `piano-named-6.txt` |
| `i-said-half` | `node slice-named.mjs Watermelon 400 5000`, and the names `HotKnife640`, `Loaf600`, `Crumb`, `ButterKnife`, `Kiwi540`, `Crust3`; `node slice-ten.mjs`; the longer rest: a fifth value of 0.6 | `slice-final/`, `slice-ten.txt`, `slice-rest/` |
| `now-you-run` | `node pads-circle.mjs 300 '{}' 'c3 r8,quick 0.8 r8,c4 r4,c2 r6,big pads 80 r8,c3 r8 catch 5,one pad 4 r8'`; `node pads-ten.mjs`; the wide search: `node pads-search.mjs` with one line of `pads-cases-2.txt` | `pads.txt`, `pads-ten.txt`, `pads-search-2.txt` |
| `thats-my-chair` | `node chair-search.mjs 300 '[{}]' all`, and with 200 rounds for the seven rounds; the share at second 10: `node chair.mjs 100` | `chair-base.txt`, `chair.txt`, `chair-search.txt` |
| `the-last-bite-is-mine` | `node bite.mjs '{"startTooth":1}' 400 80000`, and each line of `bite-named.txt` | `bite.txt` |
| `dont-you-dare` | `node cat-search.mjs` | `cat-search.txt` |
| `pull-dont-push` | `node ../slate-3-models/saw.mjs` | `saw.txt` |

**What no model has measured:** the feel of any key; every value marked [S]; every help for a loser except "A Good Lunch"; the double cut of demo 3; whether a press turns a round in its last ten seconds; the build hours of demo 5 and of the reserves.

## Finds that nobody asked for

**1. A person who shows an open front is a plan of its own.** In `mind-the-piano` a bot that plays into the gap beat every fixed plan of its table. A second bot answered it with a pretence: it stood back, left the front open, and ran at the moment of the strike without waiting to see where the piano went. It won 99 : 0. The far strike then beat the pretence. A table that holds only bots which wait and see never shows this layer. What the team can do with it: every table for a game in which players see each other gets one bot that **invites** an act and answers before it sees it. Proposed as a card for `docs/knowledge/game-design.md`, evidence class "Agent model", beside G-33 and G-36.

**2. Bots without mistakes can turn a balance upside down.** In a rain game modelled for this slate the winner of the first night won 67% of the rounds with one set of values and 5.7% with a slightly different one, as long as the bots misread nothing. With bots that misjudge each stream by a little, the share of the same round stayed between 64% and 68%. Two perfect players walk the same path every time, so one small number decides thousands of equal rounds. Rule S3 therefore asks for a misreading as a named value. Proposed for the same file.

## The one question for the evening

Each demo has its own doubts above. One question fits all six, and it is asked after the last one: "There is time for one more game. Which one?"

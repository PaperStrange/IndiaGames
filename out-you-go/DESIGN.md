# Out You Go!

The design record of this game, id `out-you-go`. The rule in numbers stands in pitch 1 of `docs/ggj-2027/practice-6-2026-12-29/kickoff/pitches.md`, with one value from this file in its place: a press in the snow takes 0.08 seconds off. Every number comes from agent models. Sentences on fun and understanding are hypotheses.

**The pick**, in the words of the session in the owner's place, at hour 0:47 (00:47 UTC on 29 December 2026): "Pick 1, next 2". No person answered.

## Brief

- **Theme:** "What home means to you", in the meaning of a place that you may be inside while it is cold outside. Each fight over the place takes the place apart.
- **The one sentence for the booth:** "One warm cabin, two people in their underpants: throw the other one through the wall, and they come back in through the hole they made."
- **Who plays:** two people at one device. `OFFERED_MODES` holds the mode for two alone.
- **The verb:** hold for a run-up, let go, and throw. The hands steer in eight directions and hold one key.
- **The act, and the thing that stands against it:** the act is the throw through the wall, and against it stands the hole that it leaves, because the thrown one comes back in through it.
- **The goal line:** "Get warm alone inside! Most warm seconds win. Less than 1 second apart: a draw." It stands on the screen during the whole round and on the result.
- **The one strength visitors should remember, named by the owner:** the look. A session in the owner's place named it at hour 2:24; no person answered. The look is Torn Sampler, taken because the art director put it first and the owner's side left the choice to that order.

**The three product questions, as hypotheses**

| Question | Answer |
|---|---|
| Why would someone play it? | To throw a friend through a wall in the first five seconds, and to be thrown and come back three seconds later |
| Why this one over the alternatives? | The losses build the level: each new hole is a way back in, so no two rounds have the same walls |
| What is distinctive? | Two people in underpants fight over a warm room and take it apart while they do |

**Accepted words for gate 2, which no screen, sound or text of the game shows:** home, house, shelter, "a roof over your head", "my place", "being let in", "locked out". The word "cabin" stays off the screen as well, because it is close to them. The same holds for their translations; `writer-localizer` names those in Japanese and Simplified Chinese.

## The rule in short

1. A round has 60 seconds. A player's clock runs while this player alone is inside. In the last ten seconds each warm second counts double.
2. A run-up is full after 0.7 seconds, stays full for 1.0 second, and then the breath is gone. A full dash throws the rival 450 pixels through every wall, and a small one pushes 90 pixels.
3. When two full dashes meet, the longer run-up wins. With equal run-ups both fly.
4. The thrown one is in the snow for 1.2 seconds, and each press takes 0.08 seconds off. After standing up nothing hits this player for 0.6 seconds.
5. A lead of at least 1.0 warm second wins. A smaller lead is a draw.

**Lessons, in this order:** "Hold!" with a red face; "Let go!" towards the rival; "Press, press!" in the snow; "Alone inside: your clock runs". The third and the fourth come up the first time that the case occurs.

**The loser's part (G-35).** The thrown one leaves a hole in the shape of the body, kicks two legs in the air, and digs with the key. Both can act again after at most 1.7 seconds.

**Before the second person comes,** the first one walks about and throws a snowman through the wall, without points. The first press of the second person starts the round.

## The result screen

The order on the screen is the order of the table (G-41). Shares come from 944 decided rounds of 1000, "Act" against "Act".

| Number | What it counts | Every act that adds to it | Loser has the higher one |
|---|---|---|---|
| "Warm seconds", first and largest, one decimal | Seconds in which this player alone was inside; those of the last ten seconds count twice | Being alone inside. A throw adds nothing by itself | Never: it decides |
| "Threw the other one out" | Full throws by this player. When both fly, each counts one | A full dash that hits | 6.3% |
| "New holes", one number for both players | Holes that thrown bodies made in this round, without the two doorways | A thrown body that crosses a wall away from every opening | Does not apply: it belongs to both |

The holes stand as one number for both, because counted for each player the loser has the higher one in 54.9% of rounds. The result also shows the walls as the round left them, with every hole. A draw reads "A draw: less than 1 second apart".

A number that appears during the round, such as "+1" on a running clock, has the colour of the player who gains.

## Scope for the 48 hours

An addition to the rules works on the throw or on the hole. Its entry says on which one, and what would be funny to watch.

**Must**
- The complete loop: start with two people, a round of 60 seconds, the result, a restart by either player.
- The room with two doorways and the fire; run-up with the red face; full throw and small dash; holes in the shape of a body; the snow with digging; the double seconds at the end.
- A warm clock on each figure and in the strip above; the goal line; the four lessons with "Hold!" at the start.
- The signs of rows 1, 5, 6, 8 and 11 of "When a press gives nothing", then the other rows.
- Two bots, "Act" and "Aside", for the checks and for a watching booth.
- English, Japanese and Simplified Chinese; keys for two and touch areas for two.
- One look and a sound for the throw, the wall, the kicking legs and the running clock.

**Should**
- The sound goes quiet while somebody is in the snow, so that a call is heard.
- The fire flares up with a sound of its own at second 50.
- The result picture with all holes, and a short pause on the last throw.
- The ways to carry the theme without a word, below: one of the three.
- The snowman for the person who waits.
- The first throw of a round in slow motion for 0.3 seconds, so that the room sees the case.

**Could**
- *Works on the hole:* each hole keeps the pose of its throw, with the colour of its maker. Funny to watch: people point at their own hole.
- *Works on the throw:* after five throws a plank of the wall hangs loose and drops on the next one who passes, as a picture without effect on the rule. Funny to watch: a hat of wood.
- Footprints in the snow; a coat of snow that melts at the fire; a second place with other doorways.

**Cut first, from the top:** the second place, the loose plank, the footprints, the slow motion, the snowman, the picture of its own for the small dash.

## Three ways to carry the theme without saying it

None of three agent readers named the theme from the rule alone; they said warmth, king of the hill and survival. All three proposals are Should, one is built, and three new readers get the text of the game with it.

| | Proposal | Why it could help (hypothesis) |
|---|---|---|
| Picture | Inside hang two coats, two mugs and two pairs of slippers in green and yellow, with pencil marks of two growing children on the door post. A throw makes the mugs jump, and nothing is ever replaced | The room belongs to both of them, so the fight is about a place where people live |
| Sound | Inside alone: a kettle, a clock and a low hum of a person. Outside: wind, with the same kettle dull behind the wall. A hole lets the kettle through | Outside, a player hears what is missing |
| Word | The result reads "Green lives here now!" in place of "Green wins" | It names what the seconds were about, and it uses none of the accepted words |

## Open points

| Point | State |
|---|---|
| A call and a step within 1.5 seconds (Q7) | Needs people. On the film: from the legs in the snow to the first call, and from the call to the step |
| Being alone inside as the way to score | The riskiest assumption. After 30 seconds two people are asked how one wins |
| Digging at 10 presses a second | Leads by 14.2 points against five a second (53.5 / 39.3), and 7.5 a second by 4.7. Whether hands reach 10 on this keyboard is open |
| Digging speed when both play "Aside" | Not measured |
| A press at every chance | Without effect for 92% of the round in the check of the pitch, in stretches of 1.0 second at most. The lesson "Hold!" comes first for this reason |
| "Hardly any of it is left" | By hand at most about 40% of the wall is open at the end, so no text promises more |
| A throw that carries the rival inside | The rule allows it. The model shows none in 1000 rounds of "Act". The clock on the figure explains it |
| Four fingers on one touch screen, two of them holding | Needs a test on a device |
| The theme in the rule | 0 of 3 readers. The three proposals above |
| For the owner's hands | When both hold, do you wait one moment longer because it is a dare, or do you step aside? |

## When a press gives nothing

Card G-40. Every row has a sign of its own, and the sign shows each time during the whole round. The shares come from the agent model with 1000 rounds for each player type, all against "Act" (`docs/ggj-2027/practice-6-2026-12-29/kickoff/models/longer-checks/reasons-dig08.txt`). The engineer replaces them with the counts of the build's bots. Shares are of all dashes of that player, unless the cell says otherwise.

- **"Act"**: the bot that holds for at least 1.2 seconds and releases on a line that meets the rival. 15.2 dashes a round, 54.7% of them throw.
- **Presser**: steers like "Act" and presses 7.5 times a second. 80.5 dashes a round.
- **Holder**: stands still, holds until the run-up is full, releases. 34.8 dashes a round, 0.9% of them throw.

When two reasons are true at once, the higher row shows its sign.

| | Reason | Sign on the screen | "Act" | Presser | Holder |
|---|---|---|---|---|---|
| 1 | The rival's run-up was longer (two full dashes meet) | Both red faces stop for a moment side by side, the redder one with a ring; over the thrown one: "Redder wins!" | 30.5% | none | 25.1% |
| 2 | Two full run-ups of equal length | Both fly, one star between them: "Same!" | 12.2% | none | none |
| 3 | A small dash meets a full one | The small one is swept along; the words of row 5 over its player | none | 5.6% | none |
| 4 | The rival cannot be hit | In the snow: the dash passes over two kicking legs, "Still in the snow!". Protected: a white outline of snow on the rival for the 0.6 seconds, and the dash leaves a white puff on it, "Snowed in!" | none | none | 0.2% (snow) |
| 5 | The run-up was too short (every small dash, hit or miss) | A pale face and a small puff of dust: "Hold longer!" | none | 93.2%, of which 2.6% push the rival | none |
| 6 | A wall was in the way | The figure is flat against the wall for the rest of the dash, and the wall shakes: "Use a hole!" | 1.2% | 1.1% | 40.1% |
| 7 | Missed: a full dash with nobody in reach | A long trail of footprints and a stumble: "Missed!" | 1.3% | none | 33.7% |
| 8 | Out of breath, 1.7 seconds after the press | The face turns from red to blue with a cloud of breath: "Out of breath!" | 1.6 a round, 9.5% of all run-ups | none | none |
| 9 | Standing after a dash | The figure bends over, hands on its knees, with a ring that closes in 0.35 seconds; a key held then starts the run-up when the ring is closed | no press | 342 presses a round, 76% of all | 34.9 presses a round |
| 10 | Holding the key in the snow | The legs stop kicking, and the drawn key goes up and down: "Press, press!" | does not occur | does not occur | does not occur |
| 11 | Both are inside, or nobody is, so no clock runs | Both clocks on the figures turn grey with a pause sign; with two inside, the fire bends from one to the other | both 4.0 s and nobody 5.2 s a round | both 4.9 s, nobody 1.2 s | both 2.3 s, nobody 1.7 s |

Row 1 is the reason that a good player meets most often, so its sign comes before the others in the build. For "Presser" the rows 3, 5 and 6 add up to 99.9%, by rounding. A press while the figure is pushed or flies counts in row 9.

## The three longer checks

Agent model, 60 steps a second, the seats exchanged on every second round. Nobody has played. Folder: `docs/ggj-2027/practice-6-2026-12-29/kickoff/models/longer-checks/`, with `dig=0.08`.

### Digging speed, and the number taken

**Each press in the snow takes 0.08 seconds off; the snow without a press stays at 1.2 seconds.**

| Value of a press | 7.5 presses a second against five, both "Act", 1000 rounds | No press against five | E2 of 1000 | N2 |
|---|---|---|---|---|
| 0.12 s | 53.4 / 39.4, lead 14.0 | 36.6 / 57.7 | 228 | 100% |
| **0.08 s** | **49.0 / 44.3, lead 4.7** | **39.3 / 54.4** | **189** | **100%** |

The gate with 0.08 seconds, 1000 rounds for each cell, and 200 for the preparation and for each row by the clock except the highest:

| | Measured | Limit |
|---|---|---|
| Condition 1, "Act" against "Wait" | 100 / 0 | Lead of 15: kept |
| Condition 2, rounds with a winner | 21.1% of two who wait, 94.4% of two who act | 10 fewer: kept |
| Condition 3, "Stay behind" against "Act" | 13.4 against 47.2 of "Act" against itself | No more: kept |
| Condition 4, the highest row by the clock (2.2 s) | 28.2 against 47.2 | No more: kept |
| Full preparation against "at once" | 99.5 / 0 | More rounds: kept |
| N2 / E2 | 100% / 189 of 1000 | 92% / 120: kept |
| "Act" against "Act" | 20.4 throws a round, 30.0 warm seconds for each | |

### Stepping aside, a plan stronger than "Act"

A player who steps sideways 0.3 seconds after the rival's face turns red, lets the dash go past and then takes the own run-up wins 89.9 to 8.4 against "Act". The gate holds with this plan in the place of "Act":

| | Aside from the red face, both players | Limit |
|---|---|---|
| Against "Wait" | 100 / 0 | Kept |
| Against itself | 50.2 / 47.3, 15.3 throws a round, 29.2 warm seconds for each | |
| "Stay behind" against it | 2.5 / 95.5 | Kept |
| Six rows by the clock against it, plan (b) | Highest 11.0 (2.2 s) | Kept |
| N2 / E2 | 99.9% / 188 of 1000 | Kept |
| Six other plans against it, small dashes and longer run-ups among them | Highest 20.0 / 80.0 | |

So a red face asks a real question: step aside, or hold longer. The second bot of the build plays this plan.

### The window of a call (G-21)

The called player answers after a delay, the uncalled one watches the fire until the rival's dash is over. A cell of the model names the last delay in steps of half a second at which the call still wins 10 points more rounds; the shorter of rule and model is the window.

| Danger, and the call | Seen from | Last press by the rule | Window in the model | Window |
|---|---|---|---|---|
| A. The thrown one digs behind the watcher: "Green, behind you!" | The two legs in the snow | 0.85 s of digging and 0.7 s of run-up: 1.5 s | Step aside: 2.0 s. Own run-up: 0.5 s | **1.5 s to step aside, 0.5 s for an own run-up** |
| B. The thrown one stands up | The snow flies off | 0.7 s | Step aside: 1.0 s. Own run-up: none | 0.7 s |
| C. The rival's face turns red while the player only walks: "Green, step aside!" | The first red | 0.7 s; 1.2 s against "Act" | Step aside: 1.5 s | 0.7 s |
| D. Both hold and the rival is redder: "Green, let go!" | The second face turns red | 0.7 s | Let go at once: 0.5 s | 0.5 s |

An own run-up that starts after the rival stands up is shorter than the rival's and loses. Q7 therefore reads: the call belongs to danger A, and its answer is a step to the side. The legs have to kick so visibly, and with a sound of their own, that the room calls at the landing in the snow. Whether 1.5 seconds are enough for a call and a step is open until people play.

### The round in seconds (G-23)

Middle round of 1000, "Act" against "Act".

| Second | What the room sees | What it can call |
|---|---|---|
| 0 to 2.4 | Both run in with red faces, one flies through the wall | Nothing yet: the first throw shows the room the case, at a small price, because the clocks have hardly run |
| 2.4 to 3.9 | Two legs kick, the other one is at the fire | A for the first time |
| 5.3, 8.6, 11.3, 14.4, 17.1, 20.2, 23.0 | The next landings in the snow, about every 2.9 seconds | A, B and D for either player; the danger is turned round when the other one flies |
| Between the end of a dash and the next landing | The one inside warms up, the clock on the figure runs | Nothing: about 1.4 of every 2.9 seconds |
| 50 to 60 | The fire flares up, warm seconds count double | "Get in!" to the one outside; 99.6% of rounds have a throw here |

- Each player comes back from the snow 10 times a round (10.0 and 9.9), and in 97.6% of rounds each has been thrown at least twice by second 50. One player makes the first four throws in 14.7% of rounds.
- **An answered danger looks different from one that passed.** Answered: the rival shoots past, "Missed!", and stumbles, and the called one turns round. Passed by itself: the rival's face goes blue, "Out of breath!".
- The game's own sound goes quiet from the landing in the snow until the figure stands up, so that the room can be heard.

### What a call gives and what it tells (G-24)

| Danger | The called player gains | The rival loses or learns | The act left to the rival |
|---|---|---|---|
| A | Up to 83 more rounds of 100 in the model, by stepping aside | The surprise; hears that the watcher is awake | Holds up to 1.0 second longer, or walks in through another hole |
| B | About 17 more rounds of 100, by stepping aside | The same | The same |
| C | Up to 46 more rounds of 100 | The dash goes past, and a stand of 0.35 seconds follows | Does not let go, and walks on with the red face |
| D | About 22 more rounds of 100, by letting go first | Loses the lead of the longer run-up | Lets go as soon as the call is heard; the quicker press decides |
| The fire flares up | Both hear the same call | Both hear it | Both |

A to D each help one player and cost the other one, and the maker of the plan always has an act left. Both players meet A and B equally often (10.0 and 9.9 a round); C and D were not counted for each player.

Every call begins with the name of the figure, which is the colour of the underpants: **Green** for player 1 and **Yellow** for player 2. Red and blue stay free for the faces, where they mean "run-up" and "out of breath".

## Evidence

- Agent checks: the models of the pitch, of its check and of the three longer checks. Checks of the build stand under "Numbers of the build".
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Gates

**Answers of a session in the owner's place. No person answered.**

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". For a one-player pitch the row of gate 3 reads "does not apply". The hours count from the theme.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays by hour 6 of a 48-hour jam, and by hour 3 of a rehearsal of one day. | not tested by a person. A session in the owner's place answered "Played. Worth it: yes" at hour 2:16, from the report of an agent that played (automated demo QA). |
| 5. One strength people remember | Visitors name what stood out, and it is the one strength the owner named in the brief. | not tested |
| 6. Ready for the booth | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. | not tested |

## Iteration speed

Filled in after each working session. The owner uses these numbers, together with market feedback, to judge whether Godot or Unity would serve better than the browser.

- Theme received → first playable: 1 hour and 58 minutes, with the full check passed
- Typical time from "change requested" to "change checked in a browser": open
- Hours spent on tooling, and on what: open
- What a player or visitor asked for that a browser canvas does poorly: open

## Lessons

Five lines after the run: open.

## Credits and tools

- People: PaperStrange, owner of the project. No person took part in this practice run.
- AI tools used: AI agents wrote the idea, the rule and its models, this record, the code, the pictures and sounds as code, and the texts in three languages. The Japanese and Chinese texts are drafts until a fluent person has read them.
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

## Numbers of the build

Measured on 29 December 2026 with `node tests/measure-rounds.mjs`: `src/rules.js` with the bots of `src/bots.js`, 60 steps a second, 1000 rounds for each line with the seeds 20000 to 20999, one press in the snow digs 0.08 seconds. Automated engineering evidence. Nobody has played.

| | "Act" against "Act" | Model | "Aside" against "Aside" | Model | Limit |
|---|---|---|---|---|---|
| N2, rounds with a new hole by second 15 | 100.0% | 100% | 100.0% | 99.9% | 90%: kept |
| New holes in a round | 6.1 | | 7.5 | | |
| Throws in a round | 19.1 | 20.4 | 15.1 | 15.3 | |
| Warm seconds, player 1 / player 2 | 29.3 / 30.0 | 30.0 for each | 28.3 / 29.1 | 29.2 for each | |
| Rounds won, player 1 / player 2 / draw | 47.0 / 47.1 / 5.9% | | 48.2 / 48.4 / 3.4% | 50.2 / 47.3 / 2.5% | |
| E2, rounds turned by a press in the last ten seconds | 192 of 1000 | 189 | 210 of 1000 | 188 | 100: kept |
| First throw, player 1 / player 2 / both at once | 41.6 / 43.1 / 15.3% | 59% player 1 | 45.9 / 52.1 / 2.0% | | |
| The first four throws by one player | 20.9% of rounds | 14.7% | 37.6% of rounds | | |

With the first value of a press, 0.12 seconds, the model gave 21.0 throws, 30.4 warm seconds for each player and an E2 of 228.

E2 counts a round in which the leader at the start of the last ten seconds does not win, and in which that leader wins when the other player presses nothing in these ten seconds.

"Aside" against "Act", the seats exchanged on every second round: 81.7 to 15.9%, draws 2.4% (model 89.9 to 8.4%).

### What a dash gave, in the build

| Result of a dash | "Act", 14.7 dashes a round | "Aside", 10.9 dashes a round |
|---|---|---|
| Throws the rival | 57.5% | 68.3% |
| The rival's run-up was longer | 30.4% | 12.0% |
| Two run-ups of equal length | 7.7% | 1.0% |
| Missed | 3.0% | 10.6% |
| A wall was in the way | 1.4% | 8.1% |
| Out of breath, for each player and round | 2.4 times | 5.1 times |
| No clock runs: both inside / nobody inside | 5.3 s / 4.2 s | 9.3 s / 1.9 s |

### A player who stands where the round begins and presses

200 rounds against "Act", 7.5 presses a second, 450 presses a round. 15.9% of the presses gave something: 66.8 dug in the snow, 1.9 hit the rival and 3.0 carried the player inside. No round passed without such a press. The player won no round, with 0.1 warm seconds against 65.7.

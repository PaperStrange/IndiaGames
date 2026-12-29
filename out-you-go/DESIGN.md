# Game title

The design record of this game. The fuller prompts live in `templates/game-demo/` (01 concept, 02 player journey, 03 systems, 04 art and UX); move into them when the game continues past its first playable. An unknown field stays visibly unknown.

The starter's sample, Spark, is played by one person or by two at one device: each player gathers motes for their own score and loses their own lives, a player without lives leaves the field while the other plays on, and the result names the leader or a tie. State who plays this game under Brief, and fix the mode in `src/modes.js` when the game is for one or for two players only.

## Brief

- Theme or brief:
- Who it is for and why they would play:
- Who plays (one person, or two at one device):
- How it differs from what they could play today:
- The distinctive experience (one sentence a stranger understands):
- The verb (what the player's hands do every second):
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner:

## Scope

- Must (a complete loop: start, play, end, restart):
- Should:
- Could:
- Cut first:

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

Agent model, 28,000 rounds and more, 60 steps a second, the seats exchanged on every second round. Nobody has played. Folder: `docs/ggj-2027/practice-6-2026-12-29/kickoff/models/longer-checks/`, with `dig=0.08`.

### Digging speed, and the number taken

**Each press in the snow takes 0.08 seconds off; the snow without a press stays at 1.2 seconds.**

| Value of a press | 7.5 presses a second against five, both "Act", 1000 rounds | No press against five | E2 of 1000 | N2 |
|---|---|---|---|---|
| 0.12 s | 53.4 / 39.4, lead 14.0 | 36.6 / 57.7 | 228 | 100% |
| **0.08 s** | **49.0 / 44.3, lead 4.7** | **39.3 / 54.4** | **189** | **100%** |

The gate with 0.08 seconds, 1000 rounds for each cell and 200 for each row by the clock:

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
| Longer dares, small dashes and four other plans against it | Highest 20.0 / 80.0 | |

So a red face asks a real question: step aside, or hold longer. The second bot of the build plays this plan.

### The window of a call (G-21)

The called player answers after a delay, the uncalled one watches the fire until the rival's dash is over. A cell of the model names the last delay in steps of half a second at which the call still wins 10 points more rounds; the shorter of rule and model is the window.

| Danger, and the call | Seen from | Last press by the rule | Window in the model | Window |
|---|---|---|---|---|
| A. The thrown one digs behind the watcher: "Red, behind you!" | The two legs in the snow | 0.85 s of digging and 0.7 s of run-up: 1.5 s | Step aside: 2.0 s. Own run-up: 0.5 s | **1.5 s to step aside, 0.5 s for an own run-up** |
| B. The thrown one stands up | The snow flies off | 0.7 s | Step aside: 1.0 s. Own run-up: none | 0.7 s |
| C. The rival's face turns red while the player only walks: "Red, step aside!" | The first red | 0.7 s; 1.2 s against "Act" | Step aside: 1.5 s | 0.7 s |
| D. Both hold and the rival is redder: "Red, let go!" | The second face turns red | 0.7 s | Let go at once: 0.5 s | 0.5 s |

An own run-up that starts after the rival stands up is shorter than the rival's and loses. Q7 therefore reads: the call belongs to danger A, and its answer is a step to the side. The legs have to kick so visibly, and with a sound of their own, that the room calls at the landing in the snow. Whether 1.5 seconds are enough for a call and a step is open until people play.

### The round in seconds (G-23)

Middle round of 1000, "Act" against "Act".

| Second | What the room sees | What it can call |
|---|---|---|
| 0 to 2.4 | Both run in with red faces, one flies through the wall | The first throw: it costs about one second of warmth, and it shows the case |
| 2.4 to 3.9 | Two legs kick, the other one is at the fire | A for the first time |
| 5.3, 8.6, 11.3, 14.4, 17.1, 20.2, 23.0 | The next landings in the snow, about every 2.9 seconds | A, B and D for either player; the danger is turned round when the other one flies |
| Between the end of a dash and the next landing | The one inside warms up, the clock on the figure runs | Nothing: about 1.4 of every 2.9 seconds |
| 50 to 60 | The fire flares up, warm seconds count double | "Get in!" to the one outside; 99.6% of rounds have a throw here |

- Each player comes back from the snow 10 times a round (10.0 and 9.9), and in 97.6% of rounds each has been thrown at least twice by second 50. One player makes the first four throws in 14.7% of rounds.
- **An answered danger looks different from one that passed.** Answered: the red one shoots past, "Missed!", and stumbles, and the called one turns round. Passed by itself: the red one goes blue, "Out of breath!".
- The game's own sound goes quiet from the landing in the snow until the figure stands up, so that the room can be heard.

### What a call gives and what it tells (G-24)

| Danger | The called player gains | The rival loses or learns | The act left to the rival |
|---|---|---|---|
| A | Up to 83 more rounds of 100 in the model, by stepping aside | The surprise; hears that the watcher is awake | Holds up to 1.0 second longer, or walks in through another hole |
| B | About 17 more rounds of 100, by stepping aside | The same | The same |
| C | Up to 46 more rounds of 100 | The dash goes past, and a stand of 0.35 seconds follows | Does not let go, and walks on with the red face |
| D | About 22 more rounds of 100, by letting go first | Loses the lead of the longer run-up | Lets go as soon as the call is heard; the quicker press decides |
| The fire flares up | Both hear the same call | Both hear it | Both |

A to D each help one player and cost the other one, both players meet them equally often, and the maker of the plan always has an act left. Every call begins with the name of the figure: Red or Blue.

## Evidence

- Agent checks (what was run, on which commit):
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". For a one-player pitch the row of gate 3 reads "does not apply". The hours count from the theme.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays by hour 6 of a 48-hour jam, and by hour 3 of a rehearsal of one day. | not tested |
| 5. One strength people remember | Visitors name what stood out, and it is the one strength the owner named in the brief. | not tested |
| 6. Ready for the booth | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. | not tested |

## Iteration speed

Filled in after each working session. The owner uses these numbers, together with market feedback, to judge whether Godot or Unity would serve better than the browser.

- Brief or theme received → first playable:
- Typical time from "change requested" to "change checked in a browser":
- Hours spent on tooling, and on what:
- What a player or visitor asked for that a browser canvas does poorly:

## Lessons

Five lines after each rehearsal.

## Credits and tools

- People:
- AI tools used and for what:
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

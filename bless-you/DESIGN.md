# Bless You!

The design record of this game (game id `bless-you`). The fuller prompts live in `templates/game-demo/` (01 concept, 02 player journey, 03 systems, 04 art and UX); move into them when the game continues past its first playable. An unknown field stays visibly unknown.

**The one sentence.** "You both have a cold: save up one gigantic sneeze and blow it all into the other one."

## Brief

- Theme or brief: "Transmission". The meaning used is the social one: a cold moves from one body to the other. The text on the game's screens does not name the theme.
- Who it is for and why they would play: two people at one device, for a short duel at a jam booth. The pull is holding back until the big sneeze (hypothesis).
- Who plays (one person, or two at one device): two at one device. `src/modes.js` offers two players only.
- How it differs from what they could play today: the score is germs worn on the body, and they change owner (hypothesis).
- The distinctive experience (one sentence a stranger understands): you hand something disgusting to your friend, and what I lose you have.
- The verb (what the player's hands do every second): steer, hold the key to breathe in, let go to sneeze.
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner: open, for the owner.

## Product questions, as hypotheses

- Why would someone play it: the pleasure of holding back until the big one.
- Why this over the alternatives: the points are a disgusting thing that you hand to a friend.
- What distinctive experience does it offer: the score is worn on the body and changes owner.

## Rule

Every number here is the value of the model. Lengths are world pixels, times are seconds.

| Part | Rule |
|---|---|
| Round | 75 s; only the clock ends it |
| Field | 1000 x 520 with walls; a figure's middle stays inside it |
| Start | The figures stand 250 to each side of the middle, at half height, facing each other. They pass through each other |
| Walk | 300 per second, 170 per second while breathing in. Keys give eight directions; a finger, the mouse and a stick give every angle, and the sneeze follows it |
| Facing | The last walked direction. A figure that stands still keeps it |
| Germs | Each figure starts with 10, drawn as green dots on its body. Each figure grows 1 more at every 5 s of the round |
| Opening | The key works from 0.7 s |
| Breath | Starts with the key down, also during a tumble. Full at 2.5 s. A full breath can be held 1.5 s more; at 4.0 s it bursts out by itself, also in a tumble |
| Sneeze | On letting go, in the facing direction, 30 degrees to each side. A sneeze with a full breath is a full sneeze, every other one is an early sneeze |
| Reach | Middle to middle: 90 + 190 x (breath seconds / 2.5), at most 280. With both on one spot the sneeze hits, and the other one flies in the sneezer's facing direction |
| What moves | A full sneeze hands over 5 germs, an early one 1. A figure with fewer hands over what it has. A hit with no germ still blows the other one away and counts for the tie |
| Hit | The other one flies 160 straight away from the sneezer in 0.3 s and stops at a wall without sliding. It tumbles for 0.8 s from the hit without steering |
| Protection | For 1.2 s from the hit the figure takes no further hit. A sneeze at it is lost. From 0.8 s to 1.2 s it walks, breathes in and sneezes while still protected |
| Sign of protection | The figure shows a clear sign for the whole 1.2 s, which stays visible during the 0.4 s of walking (for example a blinking outline) |
| Breath of the one who is hit | It stays in and goes on filling. A tumbling figure can let it go, in the direction it faced before the hit |
| After a sneeze | The key rests 0.8 s; walking goes on. A key held through the rest starts the breath when the rest ends |
| Pause or lost focus | The breath leaves without a sneeze, and the key does not rest. After the round goes on, a new breath needs a new press |
| Two sneezes in the same step | Both are judged on the positions, germs and protection from before the step. Both count: the germs cross and both figures fly |
| Face | From 1.0 s of breath the face turns from pink towards purple and is fully purple at 2.5 s. The head swells during the whole breath |
| Sign of "full" | At 2.5 s one sharp, unmistakable change: a flash, a jolt of the head and a short sound. A breath of 2.4 s moves 1 germ and one of 2.5 s moves 5 |
| Names | The two figures differ by hat colour, Red and Yellow, and by a second mark that does not depend on colour |
| Winner | Fewer germs at the bell. With equal germs, the one who landed the last hit. When the last two hits landed in the same step, or no hit landed, it is a draw |
| Sound | The music goes quiet while a face is turning purple |

## Look direction

**Slant, chosen by the lead, the owner's pick is open.** The one strength is open too. Attitude: "A shouting match between two slabs, and the loudest shape on the screen is a held sneeze." Contrast ratios here are computed from the inks in `src/looks/slant.js`; no picture was looked at. Lengths are world pixels. `game-artist` changes `src/looks/`, `src/art.js` and `src/figure.js` alone.

| Part | Rule |
|---|---|
| Inks | The eight of `slant.js` and the mixes of pink with purple; no ninth. Green means germs and cloud, purple means breath, red means Red's hat. Yellow and amber are ground and Yellow's hat |
| Shape code | Round and smooth is safe (protection), spiked is danger (a full breath). No other shape in a round has spikes, except the still burst of an event under reduced motion |
| Slabs | Each figure stays the tip of its own slab: Red from the left at -0.15 rad, Yellow from the right at 0.19 rad. They follow the figure and do nothing else |
| White burst | It leaves the round: at 260 px it would open inside the reach of 280 px and hide the sign of "full". It stays on the title and the result. In a round the white spiked shape belongs to a full breath alone. This is the one break of harmony, about 14 times a round in the model |
| Detail budget | Two things: the face (eyes, mouth, nose) and the germs. Body, hats, slabs, cloud and ring stay flat, at most three inks each |

**Red and Yellow.** Red on the ground is 3.21 to 1. Yellow's hat has the ground's own ink and is held by its black rim (13.49 to 1), so colour alone never names a player.
- Second mark: the outline of the hat. Red is the disc, 50 across; Yellow is the tall tilted diamond, 34 x 62. Overlap of the outlines at most 0.60 in all three hat states. Hats keep their size while the head swells.
- Every "Red" or "Yellow" in words has its hat beside it, 36 high, and stands in white on black or black on white. No word is set in red or yellow.

**The head, from breath to full.**
- Breath: the head grows evenly from 1.05 to 1.75. Pink holds until 1.0 s. Then five steps begin at 1.0, 1.3, 1.6, 1.9 and 2.2 s, step n mixing n/6 purple into pink. Against pink they read 1.28, 1.65, 2.17, 2.86 and 3.73 to 1, so the darkening also reads in grey. The textures `head-0` to `head-5` keep their names.
- Full purple (4.70 to 1 against pink) belongs to `head-full` and appears at 2.5 s in one frame.
- Sign of "full": a white star with a black outline behind the head, tips at radius 39 of the texture (68 on screen). The width jumps from about 90 to at least 125 px in one frame. Each tip shows at least 12 px of white on screen inside an outline of at least 4 px. White on purple is 7.16 to 1, the outline on the ground 13.49, white on a black slab 19.5. In `art.js` the outline takes the role `shield` and the filling `edge`.
- The star has no spikes from 45 to 135 degrees (straight down), so the germs on the body stay visible.
- The full face has two wide eyes, white (role `body`) with black pupils, and a white mouth: black on full purple is only 2.73 to 1. The star stays, without blinking, until the breath leaves, and turns with a tumble. The jolt is extra; the sign holds without it.

**Germs, cloud, flight, tumble, protection.**
- Germ: a green dot, 12 across with a black ring; green on the white body is 5.11 to 1. About 15 fit on the body. From the 16th they spill over its edge, wanted as disgusting; none is left out, and the number on the screen stays the exact count. Flying germs are the same dot at the same size.
- Cloud: exactly the shape of the rule, 30 degrees to each side and as long as the reach; no jag or puff goes past it. Green line 6 wide with a black line 3 wide on its outer side, both inside the reach, filling at 0.4, below the figures. It stands still, 0.45 s for a full sneeze and 0.25 s for an early one.
- Flight and tumble: hat, head, body, germs and star turn as one piece, one turn in 0.8 s; the nose keeps pointing where a sneeze would go. With reduced motion the figure lies at 90 degrees. No trail and no dust.
- Protection: one smooth ring, radius 66, black 6 wide on white 12 wide, for the whole 1.2 s. It blinks 2.5 times a second and dims to 0.55, not lower (3.92 to 1 on the ground; 0.45 gives 2.92). With reduced motion it is steady.

**The result.** Red stands left at (160, 560), Yellow right at (1120, 560), each on its slab, at 1.6 times the size in the round and with the germs it ended with. The winner stands upright, pink, in its usual hat. The loser lies at 90 degrees, pink, hat on. In a draw both stand. So the result reads without colour or words. At least 24 px to every text; both poses stand still. This is the Could item "a reaction for each result": `figure.js` offers one function for it, and its call in `over-scene.js` belongs to `gameplay-engineer`.

**What stays quiet.** The two amber stripes (1.11 to 1) and the wall line (at 0.3) are the only marks on the open ground. While a breath is held nothing else on the ground starts to move. Camera shake belongs to the full sneeze and the white camera flash to a hit.

**Floors, from `npm run check:look -- slant` in en, ja and zh-Hans.** Text 4.5 to 1. Figures, marks and signs 3 to 1 on their ground. Outline overlap at most 0.60. Text at least 28 px, touch targets 88 px. The check takes the clearest 15% of a figure, so the white length of the star, the width jump and the dimmed ring are measured by the artist apart from it. `house-lights` still passes after every change to `art.js` and `figure.js`.

**Leave out.** Gradients, shadows, textures and outlines in a new colour; drops, slime and letters such as "ACHOO"; a breath bar; a second pattern on the slabs; new texture names (the look check lists them); a new role in `src/look.js`.

**For people's eyes.** Whether "full" is seen from two metres, whether Yellow holds on a yellow ground, whether germs past the edge disgust in the wanted way, and whether Slant is the owner's pick.

## Hands for the bots

All three see the other figure's place and breath 0.20 to 0.35 s late and decide every 0.07 to 0.15 s. They walk in eight directions. They let go only with a full breath, when the other one is within 0.9 of the reach, stands in the walking direction and is not protected. "Moving away" picks the direction that is farthest from the other one after 0.4 s and favours open floor over walls.

- **Act**: keeps 320 away until its breath is full. Begins a breath only while the other one is not breathing in or is more than 420 away. Moves away when the other one's breath is within 0.6 s of full or past it and the distance is under 340, as long as its own breath is not full. Otherwise it walks at the other one.
- **Walk in**: walks at the other one all the time, breathes in at every chance and lets go only with a full breath. Against "Act" it wins 32.5 to 66.5 in the game's own rules at 60 steps a second (200 rounds, `tests/bot-duels.mjs`) and 62 to 38 in the pitch model at 30 steps a second: which plan leads depends on the step length.
- **Wait**: answers each breath that the other one begins with one breath of its own. Keeps 380 away while its breath is not full and moves away from a nearly full one.

## Scope

- Must (a complete loop: start, play, end, restart): title where both players press their key to start; one round by the whole table under "Rule", with germ dots, swelling and purple head, the sign of "full", the sneeze cloud, flight, tumble and protection sign; germ counts and clock on screen; result with winner or draw; restart for both; on-screen text in en, ja and zh-Hans.
- Should: the sneeze, breath and hit sounds and the quiet music; germs that visibly fly from body to body; hats flying off; pause; the pot plant that the first player sneezes at while waiting for the second, with no points; bots by "Hands for the bots" for the checks.
- Could: a reaction of the face and the figure for each result; a mark on the floor where a full sneeze went.
- Cut first: the Could list, then the pot plant, then hats.

First playable in `templates/game-starter/`: replace `rules.js`, `tuning.js`, `bots.js`, `scenes/play-scene.js` and the texts. The dash gives way to hold and release, so the release of the key is read too. Keep steering, two players, title, pause, result, languages and the sound layer.

## Calls from the room

All values are from the agents' model and the rule; no person has played.

**Window of the call.** The danger is a face turning purple. By the rule the window is 1.5 s, from the first purple (1.0 s of breath) to the earliest full sneeze (2.5 s). In the model, with "Act" on both sides, a player who moves away a set delay after the first purple wins at least 10 points more rounds than one who does not for delays of 0.5 to 2.0 s, and not at 2.5 s. The window is the shorter value, 1.5 s. Against "Walk in" moving away does not help; the helpful call there is to sneeze first, which is not measured. The owner times call and press at a rehearsal.

**The round in seconds, as expected.** Full sneezes come when players hold their breath, so no second is scripted. In the model with "Act" on both sides the first full hit is at about 3.7 s, there are about 14 a round, and the mean longest stretch without a hit is 14.6 s.

| Case | When, expected | Danger | What everyone sees after an answering press |
|---|---|---|---|
| Small price, the room learns it | 1.0 to 3.7 s, both at 10 germs | First purple face | The cloud goes into the air, or germs cross |
| A call can help | Any later purple face, one player still empty | Purple face on the rival | The threatened figure runs off and the cloud misses |
| Turned round | A player breathing in while the rival is also purple | Both faces purple | The quicker sneeze blows the other away, germs cross |
| Nothing to call | About 1.8 s after each sneeze (0.8 s rest and 1.0 s of pink breath) | none | |

The model does not measure the seconds at which each case comes.

| Danger | What the called player gains | What the rival loses or learns |
|---|---|---|
| Red's face turns purple (call to Yellow) | Time to move out of the sneeze, or to sneeze first | Red's full breath misses, or Red learns that Yellow watches and holds it up to 4.0 s |
| Yellow's face turns purple (call to Red) | The same, for Red | The same, for Yellow |
| Red follows a hit with early sneezes (call to Yellow) | Yellow turns to face Red or walks off in the 0.4 s of protected walking | Red's early sneeze is lost |
| Yellow follows a hit with early sneezes (call to Red) | The same, for Red | The same, for Yellow |

Both players meet the same dangers by the rule; how many each meets in one round is not measured. After a lost sneeze its maker can breathe in again 0.8 s later.

## Open for the first play

- **Early sneezes in a row.** After a full hit a player who keeps chasing wins 67% against "Act" in the model (54.5% with a protection of 0.8 s) and 35.5% against "Walk in". Count how many early sneezes in a row two people land.
- **Riskiest assumption.** A person sees that the other one's breath is nearly full and walks away in time. Test of one hour: a grey-box with two swelling heads, five rounds by two people, count the share of full sneezes that miss. Between 25% and 67% keeps the duel open.

## Evidence

- Agent checks (what was run, on which commit): models of the rule in `docs/ggj-2027/practice-2026-12-26/models/`, 200 rounds a cell. The build of gate 4 is `682e3f4`: every suite of `npm run check` passed on it at hour 1:29 (automated demo QA), and the look check passed in three languages for `slant` and `house-lights`.
- The game master's test of the riskiest assumption, by bots: between "Act" and "Act" 39.0% of the full sneezes miss, inside the 25% to 67% asked for. Bots see through no eyes, so the question stays open for people.
- Cold play by one agent that had the session build of `58ebc9d` and the session sheet alone (automated demo QA, 16:16 to 16:26 UTC): start, three full rounds and restarts without help; the goal understood in round two; the words written for the theme were "Sneeze" and "Contagious". Repaired afterwards: the goal in every result line, and the line "hold" for a player who hardly walks. Open: a breath bursts out by itself at 4.0 s and no text says so; "Spikes? Let go!" shows while no breath is held; whether a page that loses its focus should pause.
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". For a one-player pitch the row of gate 3 reads "does not apply". The hours are those of a 48-hour jam, scaled to the time budget of a rehearsal.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays by hour 6. | not tested |
| 5. One strength people remember | Visitors name what stood out, and it is the one strength the owner named in the brief. | not tested |
| 6. Ready for the booth | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. | not tested |

## Iteration speed

Filled in after each working session. The owner uses these numbers, together with market feedback, to judge whether Godot or Unity would serve better than the browser.

- Brief or theme received → first playable: 1 hour 29 minutes to a full round that passes the full check, 15 of them a wait for the owner (26 December 2026)
- Typical time from "change requested" to "change checked in a browser": 2, 7 and 10 minutes for the three repairs, without the full check of 4 minutes
- Hours spent on tooling, and on what: unknown; one script that runs the browser suites side by side
- What a player or visitor asked for that a browser canvas does poorly: nobody has played

## Lessons

Five lines after each rehearsal.

## Credits and tools

- People:
- AI tools used and for what: AI agents for the pitch, the rule models, the code with the pictures it draws and the sounds it plays, the texts, the translations, the checks and this record
- Licence: "Copyright (c) 2026 PaperStrange. All rights reserved.", a stand-in by the lead (option C3 of `docs/ggj-2027/REHEARSAL-3.md`). The owner's choice is open.
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

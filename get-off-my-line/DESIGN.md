# Get Off My Line!

The design record of this game (game id `get-off-my-line`), a sketch of the drill "pick by playing" of 26 December 2026. Source of the rule: the third pitch in `docs/ggj-2027/practice-2026-12-26/pitches.md`. An unknown field stays visibly unknown.

**The one sentence.** "Two cats on one washing line: jump, and your landing runs down the line, throws the other cat off, and comes back for you."

## Brief

- Theme or brief: "Transmission", read technically: a pulse on a line and its echo from the end. The text on the game's screens does not name the theme.
- Who it is for and why they would play: two people at one device, for a short duel at a jam booth. Each attack comes home, so attack and danger are one press (hypothesis).
- Who plays (one person, or two at one device): two at one device. `src/modes.js` offers two players only.
- How it differs from what they could play today: a duel in which the weapon is the floor of both (hypothesis).
- The distinctive experience (one sentence a stranger understands): the danger that you sent yourself hits you from the back.
- The verb (what the player's hands do every second): hop. One key jumps over what comes and sends the next one; left and right walk.
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner: open, for the owner.

## Rule

Lengths are world pixels, times are seconds. The numbers are the values of the model.

| Part | Rule |
|---|---|
| Round | 60 s; only the clock ends it. Bumps still on the line then give nothing |
| Line | 1000 long between two posts. The cats start 250 to each side of the middle |
| Where a cat can stand | From 200 to 800 on the line. A peg shows each end of the walk |
| Walk | 160 per second to the left and right, also in the air |
| Distance | The cats stay at least 240 apart and push each other evenly. A cat pushed against the end of its walk stops, and the other one is held at 240 |
| Hop | Always 0.42 s in the air. A press in the air does nothing. A key held down counts as one press |
| Landing | Sends one bump towards the other cat, at 560 per second, from the place of landing. The key rests 0.3 s after it. While the cat's own bump is still on the line, a landing sends none |
| The bump | Never touches its sender on the way out. Runs to the post behind the other cat, turns once, runs back and ends at the sender's own post. Two bumps pass through each other. It keeps the colour of its sender after the turn |
| Toss | A bump that reaches a standing cat tosses it and is used up. A cat in the air lets it pass. A bump that arrives in the step of a landing tosses the cat |
| Two at once | When two bumps reach a cat in the same step, the older one tosses and the other passes. When both cats are tossed in the same step, both tosses score |
| Points | A toss by your bump gives you 2. A cat tossed by its own bump gives the other one 1 |
| Hanging | The cat hangs for 1.2 s at the place of the toss, cannot walk, and keeps the distance to the other one. From 0.5 s on a press swings it up at once; this landing sends a bump unless its own is still on the line. Without a press it climbs up after 1.2 s and sends none. Bumps pass a hanging cat |
| Protection | 0.6 s after coming back up. It runs together with the rest of the key. The cat shows a clear sign for the whole time |
| Opening | The keys work from 0.7 s |
| Names | The two cats differ by colour, Red and Blue, and by a second mark that does not depend on colour. A bump carries the colour and the mark of its sender |
| Winner | More points at the end; equal points are a draw |

## Hands for the bots

A hop starts 0.13 to 0.27 s before a bump arrives. A bump from the front is noticed in 92 of 100 cases, one from behind in 80. A new bump is noticed 0.25 s after the hop that sends it has begun. The plans are written out in `docs/ggj-2027/practice-2026-12-26/check-3.md`, and `models/line.mjs` beside it holds the designer's model.

- **Act**: hops over what it sees, always walks up to the rival, and lands an attack when nothing arrives within 1 s and its bump follows another one by 0.28 to 0.70 s, or when the line is quiet.
- **Wait**: answers each press of the other one with one hop at the right moment.
- **Never**: presses nothing.

## Scope

- Must (a complete loop: start, play, end, restart): title where both players press their key to start; one round by the whole table under "Rule", in plain shapes; both scores and the clock on screen; result with winner or draw; restart for both; on-screen text in en, ja and zh-Hans.
- Should: pause, sounds and effects as far as the starter's own give them; bots by "Hands for the bots" for the checks.
- Could: the first person hops over the own echo while waiting for the second.
- Cut first: the Could list.

## Open for the first play

- **Price of the own echo**, the change that the second verdict names, unmeasured: a cat tossed by its own bump gives the other one 2 points in place of 1. With less exact hands a fixed beat of 1.4 s wins 59.0 to 34.5 against "Act".
- **Riskiest assumption.** A stranger can time a hop of 0.42 s and sees the echo as the same bump. It holds when each of two people clears half of the bumps in round two and one of them hops over an echo on purpose.
- Whether two people feel a contest of timing or of luck.

## Evidence

- Agent checks (what was run, on which commit), automated demo QA: every step of `npm run check` passed on `e3594fe` in the look `plain`, with the five browser suites side by side. Bots in the game's own rules, 200 rounds each: "Act" against "Act" 55.5 to 43.0, "Act" against "Wait" 83.0 to 13.0 (92.0 to 6.0 in the pitch model), `tests/bot-duels.mjs`. Order inside one step: timers, presses, walking, landings and climbs, bumps, tosses.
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

- Brief or theme received → first playable: 37 minutes from the scaffold to a full round that passes the full check, built beside a second game (26 December 2026)
- Typical time from "change requested" to "change checked in a browser":
- Hours spent on tooling, and on what:
- What a player or visitor asked for that a browser canvas does poorly:

## Lessons

Five lines after each rehearsal.

## Credits and tools

- People:
- AI tools used and for what: AI agents for the pitch, the rule models, the code with its plain shapes and starter sounds, the texts, the translations, the checks and this record
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

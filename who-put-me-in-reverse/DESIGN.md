# Who Put Me in Reverse?

The design record of this game (game id `who-put-me-in-reverse`), a sketch of the drill "pick by playing" of 26 December 2026. Source of the rule: the second pitch in `docs/ggj-2027/practice-2026-12-26/pitches.md`. An unknown field stays visibly unknown.

**The one sentence.** "Two cars that can't stop share one lever that turns them both around: pull it when your friend has the pond behind."

## Brief

- Theme or brief: "Transmission", read as the object: one gearbox for two cars, with one reverse gear in it. The text on the game's screens does not name the theme.
- Who it is for and why they would play: two people at one device, for a short duel at a jam booth. One press ruins two plans, and one of them is yours (hypothesis).
- Who plays (one person, or two at one device): two at one device. `src/modes.js` offers two players only.
- How it differs from what they could play today: a driving game in which the other person has your gear in the hand (hypothesis).
- The distinctive experience (one sentence a stranger understands): no press ever touches only one car.
- The verb (what the player's hands do every second): steer left and right without pause, and pull the lever at the right moment.
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner: open, for the owner.

## Rule

Lengths are world pixels, times are seconds. The numbers are the values of the model.

| Part | Rule |
|---|---|
| Round | 75 s; only the clock ends it. The last step counts, and a car still inside the circle then gives nothing |
| Island | A circle with a radius of 280, water all round. The lever stands in the middle as a picture; cars drive over its foot |
| Cars | Always move at 260 per second, forward or in reverse. The left and right keys turn the car's nose at 3.6 radians per second, in reverse as well. Up and down do nothing |
| Start | 130 to each side of the middle, noses at a right angle to the line between them, one up and one down. The left car is in forward and the right car in reverse |
| The one reverse gear | At every moment one car is in forward and the other in reverse. A press of either key exchanges the two at once, also for a car in the water |
| Rest | After a press the key of that player rests 0.5 s. A press during the rest is lost. The other key is free, so a pull can be pulled back |
| Price | Every pull costs one duck from the puller's roof, from the water too, and counts for the tie. With no duck on the roof the key leaves the gears alone; the car quacks |
| Ducks on the roof | Each car starts with 3 and carries at most 3 |
| Duck on the island | One at a time, at a random place between 55% and 85% of the radius, also under a car. A car whose middle comes within 44 takes it, also with a full roof and also in the step in which it leaves the circle. The first can be taken from second 0; each next one shows at once at its new place and can be taken after 1.5 s |
| The lever glows | For 1.5 s after every pull, as a picture that shows who pulled. A further pull starts the 1.5 s again |
| Splash | A car whose middle leaves the circle gives the other player 1 point, at any moment and whoever pulled |
| After a splash | 1.2 s in the water, then back in the middle with the nose in a random direction, in the gear that the lever shows. The ducks stay on the roof. A roof with no duck gets 1 at the return, so in the water it has no pull |
| Two cars touch | They are pushed apart evenly to a distance of 44 and keep their directions. This can push a car into the water, which gives the point as well. A car returns to the middle also when the other one stands there, and the push applies at once. Two cars on exactly one spot are not pushed and part by their noses |
| Both in the water | Each splash counts by itself, so both players get their point |
| Both press in the same step | Both presses count and both pay, so the gears stay as they were |
| Opening | The keys work from 0.7 s |
| Signs | Each car shows its gear by an arrow in its direction of travel, and its ducks on the roof. A line joins the lever with each car |
| Names | The two cars differ by colour, Red and Blue, and by a second mark that does not depend on colour |
| Winner | More points at the end. With equal points the one who pulled more often wins; with equal pulls it is a draw |

## Hands for the bots

A driver answers the rival's pull after 0.28 to 0.48 s. The plans are written out in `docs/ggj-2027/practice-2026-12-26/check-2.md`, and `models/check-2/` beside it holds the model with its rule.

- **Act**: drives for ducks and keeps room behind. Pulls when the rival would be in the water before being able to answer, or cannot be saved and has no duck; checks that its own car survives the turn and a turn back, and pulls back when its own car is lost otherwise.
- **Wait**: stays in the middle and answers each pull with one pull after 0.28 to 0.48 s.
- **Never**: steers and presses nothing.

## Scope

- Must (a complete loop: start, play, end, restart): title where both players press their key to start; one round by the whole table under "Rule", in plain shapes; both scores and the clock on screen; result with winner or draw; restart for both; on-screen text in en, ja and zh-Hans.
- Should: pause, sounds and effects as far as the starter's own give them; bots by "Hands for the bots" for the checks.
- Could: the first person drives and pulls the lever while waiting for the second.
- Cut first: the Could list.

## Open for the first play

- **A roof without ducks**, the change that the second verdict names, unmeasured: a roof that has had no duck for 3 s gets 1, in the water as well. By the model the key does nothing for 63.8% of the round.
- **Riskiest assumption.** A stranger can steer a car whose left and right belong to the car, and in reverse as well. It holds when each of two people takes a duck in round one and, by round two, says whose pull caused a splash.
- A driver who pulls back 0.28 s after every pull wins 68.0 to 25.0 against an "Act" that expects 0.38 s.

## Evidence

- Agent checks (what was run, on which commit), automated demo QA: every step of `npm run check` passed on `fbe5fbc` in the look `plain`, with the five browser suites side by side. Bots in the game's own rules: "Act" against "Act" 49.0 to 50.1 over 2000 rounds, "Act" against "Wait" 97.5 to 1.5 over 200, `tests/bot-duels.mjs`. In "Act" against "Act" the key does nothing for 63% of the round. Order inside one step: presses, water or driving, duck, push, splash, timers.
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

- Brief or theme received → first playable: 34 minutes from the scaffold to a full round that passes the full check, built beside a second game (26 December 2026)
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

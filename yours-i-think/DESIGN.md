# Yours, I Think

The design record of this game. The fuller prompts live in `templates/game-demo/` (01 concept, 02 player journey, 03 systems, 04 art and UX); move into them when the game continues past its first playable. An unknown field stays visibly unknown.

A practice game of 27 December 2026 for two people at one device. Every number about play below is an "agent model": 60 steps a second, 200 rounds a cell unless a line says otherwise. Statements about fun or understanding are hypotheses. The rule comes from "Pitch 3" in `docs/ggj-2027/practice-2026-12-27/pitch-step/pitches.md`.

## Brief

- Theme or brief: "Extinction". The meaning used is the object: everything under the rock is gone, and a nest goes on only with its next egg.
- Words that stay off the screen in all three languages: the theme word and its translations, dinosaur, meteor, asteroid, die, dead. The figures are called by their colour. The title and the word "egg" are allowed.
- Who it is for and why they would play (hypothesis): two people who stand at a booth together. A disaster becomes somebody else's problem with one slap.
- Who plays (one person, or two at one device): two at one device. `OFFERED_MODES` holds `duo` alone.
- How it differs from what they could play today (hypothesis): nobody needs a sentence before the first act. Passing a danger on before the clock runs out is a well-known party structure; the shove, the shared crater and the changing roles are what this game adds.
- The distinctive experience (one sentence a stranger understands): "A giant rock is falling on your dinosaur, so slap your friend with your tail and it falls on them." This is what the booth says aloud; its word "dinosaur" stays off the screen.
- The verb (what the player's hands do every second): chase or run, and slap with the tail. Two keys for steering, one short press.
- The goal in one line: "Most eggs left wins! Same number? Draw!" (an agent's proposal of hour 7, in the place of the owner's words). The second half is the rule for equal eggs: no further count decides. The line stands under the clock and on the result screen (`goalDuo`).
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner: open

**Product questions (hypotheses).**

| Question | Answer |
|---|---|
| Why play it? | One slap turns my disaster into yours, in front of everybody |
| Why this over the alternatives? | The danger, the way out and the victim are all visible in the picture before anybody explains them |
| What is the distinctive experience? | The end of the world as a thing that two people politely hand to each other |

**Accepted words for the theme: list of the lead.** They are for the cards of gate 2, and none of them stands on the screen. The owner judges the cards and can change the list.

| Language | The theme word and words of the same meaning | Words a player is likely to write first |
|---|---|---|
| en | extinction, extinct, mass extinction, die out, dying out, wiped out, end of a species | dinosaurs, the end of the dinosaurs, meteor, asteroid, end of the world, apocalypse |
| ja | 絶滅, 大量絶滅, 絶滅する, 死に絶える, 滅亡, 滅びる | 恐竜, 恐竜の絶滅, 隕石, 世界の終わり |
| zh-Hans | 灭绝, 大灭绝, 物种灭绝, 绝种, 灭亡, 消亡 | 恐龙, 恐龙灭绝, 陨石, 小行星, 世界末日 |

A card that names only the picture, such as "dinosaurs" or "meteor", shows that the picture was read. The owner decides whether it counts for the theme. The ja and zh-Hans words are an agent's draft.

## The rule in numbers

World 1280 × 720. Figures stay between x 60 to 1220 and y 60 to 660, reach their speed at once and can walk through each other. Distances run from centre to centre. Both players act at the same time on the picture of the step before.

| Part | Value |
|---|---|
| Round | 72 s, ends by its clock with the twelfth rock |
| Start | x 400 and x 880, y 360; 14 eggs in each nest; chance decides who has the first shadow |
| Walking speed | 330 a second; 400 with the shadow |
| Slap | One press, one swing of the tail; holding the key adds none. A full circle around the figure, range 105, exactly 105 included. It needs no aim |
| Swing | Lasts 0.2 s: the step of the press and the 12 steps after it. It hits in the first of these steps in which the other one is within 105, and ends with that hit. The figure walks on at its speed and can steer. A swing also ends when its player is hit or lies under the rock. When both swings hit in the same step, both count |
| A slap that hits | The other one slides away: 900 a second at first, down to 0 over 0.3 s, about 135 in all. During the slide steering rests, and the key works for one answer (next line). When both stand on one spot, the slide goes to the right |
| Answer to a slap | A figure that was hit can slap back within 0.3 s, the length of its slide, when its own key is not resting. The answer counts from the spot of the hit, so it always hits, and it belongs to the same step as the first slap: both slide, and the shadow changes sides at most once. A hit player who had the shadow passes it on by the answer; one who has just received it keeps it. An answer cannot be answered |
| Slide at a wall | The wall stops the part of the slide towards it; the slide along the wall goes on for the rest of the 0.3 s |
| A hit during a slide or a slow walk | Counts, starts a new slide of 0.3 s, and the shadow jumps |
| Passing on | When the slapping player has the shadow, it jumps to the other one at once. A slap without the shadow only shoves the other one off |
| A slap that misses | Only a swing that runs its 0.2 s without a hit is a miss. At its end the player spins and walks at 40% of the speed for 0.5 s; the 40% count for the speed with the shadow too. A new slap is allowed after the rest, and a new miss starts the 0.5 s again |
| Key after a slap | Rests for 0.3 s, counted from the press, so 0.1 s longer than the swing |
| Rocks | One lands every 6 s, at 6, 12, … 72 s, exactly on the player with the shadow. A slap in the step of the landing counts first |
| Rock as a warning | Falls at the upper edge of the screen and turns white in its last 2 s |
| Under the rock | The player with the shadow loses 1 egg. The other one loses 1 egg too when within 120, exactly 120 included |
| The twelfth rock | Larger to look at, and it takes 3 eggs from each one it hits. The 120 stay |
| After the rock | For each one that was hit, the next one hatches on the spot, and swing, rest, slide and slow walk end at once. A player who was not hit keeps them |
| Next shadow | Falls on the player who did not have the last one, also when both were hit |
| Two slaps in one step | Both count: both slide, and the shadow changes sides once |
| Craters | Picture only; they stay on the ground until the end of the round |
| Winner | More eggs left; with equal numbers a draw. A nest can reach 0 only at the last rock (14 − 11 − 3), so nobody is out early |

**The plan "Act", for the bots.** With the shadow, stay within 190 of the rival until 0.8 s before the rock, then run in and slap. Without it, run in the direction that keeps the most distance over the next 1.2 s, and do not slap. The player sees the touch coming 0.3 s ahead and presses 0.1 to 0.3 s after that.

**What the models measured with these numbers.**

| Measure | Value | Limit |
|---|---|---|
| N1, "Act" against "Wait" (one press, 0.3 s after each slap) | 91.0 to 5.5 | Lead of 15 points |
| N2, a slap passes the shadow on by second 15 | 90.5%, 10.9 a round, first at 5.5 s | 90% |
| N3, theme / act in the picture of second 10 | 3 / 2, read from the text | 1 / 1 |
| Two who act against two who wait, rounds with a winner | 96.0% to 54.0% | 10 points |
| "Stay behind" against "Act"; "Act" against itself | 15.5; 48.5 | Below 10 points more |
| Best row that presses by the clock, against "Act" | 54.0 (every 6 s) | Below 10 points more than 48.5 |
| E1, the longest round of 45 pairs of plans | 72 s | Every round ends at its clock |
| E2, a press turns the leader of second 62 | 111 of 1000 | 100 |
| 7.5 presses a second against "Act" | Wins no round; key without effect for 68.0 s | None |

## Scope

- Must (a complete loop: start, play, end, restart), in plain shapes on the starter:
  1. Two figures of different outline and colour that walk; keys and touch areas of the starter; the dash becomes the slap, with swing, rest, slide, answer and slow walk.
  2. One shadow that belongs to one player at every moment, visibly joined to that figure, and that jumps at a slap.
  3. The rock at the upper edge with its clock of 6 s, white in the last 2 s; the landing, the crater of 120, the lost egg.
  4. Two nests with 14 eggs as counts, and the figure that hatches on the spot.
  5. Clock of 72 s, goal line, larger twelfth rock with 3 eggs, result with the draw, restart. The starter's pause and three languages stay. The motes, the shades and the lives go.
  6. Unit tests for every row of the rule, two bots that play "Act", `npm run check:quick` passes.
- Should: the flat figure that peels off the ground and the small one with a piece of shell on its head that can slap at once; footprints that end in each crater; one sound each for slap, white rock, landing and hatching; quiet music while the rock is white; the first person alone slaps a pebble around with no score, until the press of the second one cracks the second egg and the first rock appears; lessons in the order run, slap with the shadow, stay clear of the crater.
- Could: a different small face for each figure that hatches; the ground with all craters as a picture on the result screen; a longer tail swing in the drawing of the last rock.
- Cut first: the picture on the result screen, then the play of the first person alone, then the footprints, then the lessons beyond the second.

## What a room can call

### The window of a call (card G-21)

The danger is the white rock over the player who has the shadow. It can be seen from 2.0 s before the landing. A slap in the step of the landing still counts, so the rule gives 2.0 s to a player who already stands within 105 of the rival.

The model plays "Act" on both sides, and one player starts the run-in only after the call. When the shadow arrives inside the last 2 s, the delay counts from its arrival. Rounds won against "Act":

| Seconds from the white rock to the player's start | 200 rounds | 1000 rounds |
|---|---|---|
| Misses every white rock | 0.0 | 0.0 |
| 0.5 | 40.0 | 46.8 |
| 1.0 | 40.0 | 46.5 |
| 1.2 | 40.0 | 46.5 |
| 1.5 | 32.0 | 33.4 |
| 1.7 | 5.0 | 4.8 |
| 2.0 | 0.0 | 0.0 |

"Act" against itself wins 48.5 (49.0 in 1000 rounds). In steps of half a second the search ends at 2.0 s, so the model gives 1.5 s, and the shorter value counts: **the window is 1.5 s**. Up to 1.2 s the call costs the player nothing, because the run-in of "Act" begins there. The time of the room's call plus the time to the player's start has to stay below 1.5 s; both are open until a film of a round exists.

### The round in seconds (card G-23)

The white rock comes at the same place in each stretch of 6 s: 4 s without a call, then 2 s with one.

| Second | What the room meets | Its part |
|---|---|---|
| 0 to 4 | Nothing to call. The shadow lies on one player, who stays near the other | Quiet |
| 4 to 6 | First white rock, for 1 egg of 14 | The case at a small price: white rock, slap, jumping shadow, crater, one egg gone |
| 6 to 10 | The next shadow, the walk towards each other | Quiet |
| 10 to 12, 16 to 18, 22 to 24 | Second to fourth white rock | A call can help the player with the shadow |
| The first rock after a pass that failed | The other player starts with the shadow and now needs the call | The case turned round. The rule gives no second for it: in 512 of 1000 rounds of two who play "Act" the same player starts with all of the first four shadows, in 180 with all twelve |
| 28 to 66 | Seven more white rocks (28, 34, 40, 46, 52, 58 and 64), 4 s of quiet before each | Call, answer, quiet |
| 66 to 70 | The clock runs out, the larger rock is on its way | Quiet before the last call |
| 70 to 72 | The twelfth rock, for 3 eggs | The loudest case. A press after second 62 turns the leader in 111 of 1000 rounds |

- **What everyone sees when a press answered the rock**: a tail swings, the shadow jumps across the gap, the other one slides away, and the rock lands on that one. **When the call came to nothing**: the shadow stays where it was, and the rock lands on the player who was called. **When a slap misses**: the player spins and walks slowly under the white rock.
- **Sound**: one short sound when the rock turns white, then the game's music goes quiet until the landing.

### Each danger, for both players (card G-24)

| Danger and call | What the called player gains | What the rival loses or learns |
|---|---|---|
| The rock is white and Green has the shadow. "Green, the rock!" | Up to 1.5 s to start the run-in, slap, and save an egg | Loses an egg when the slap hits. Hears that Green is about to come, and can run for a corner with more room or keep the answer ready |
| The rock is white, Green has the shadow and Red stands still near by. "Red, run!" | Distance before the run-in. A player who stands still through every white rock wins 5.2% against "Act", one who starts after 1.0 s 44.4%, after 1.5 s again 5.2% (1000 rounds): a window of 1.0 s | Has a longer way and may come too late. Keeps the higher speed, 400 against 330 |
| The shadow has just jumped to Red inside the last 2 s. "Red, give it back!" | Something only at a wall or beside the rival: after a slap at 100 the way back takes about 1.9 s in the open. "Act" passes twice under one rock in 309 of 12,000 rocks | Learns to run away at once |
| Both stand within 120 when the rock is about to land. "Apart!" | The one without the shadow keeps an egg | The one with the shadow loses the shared crater, which would have made the rock even |

The first two calls help one player and cost the other. The slap back within 0.3 s of a hit is too short for any call. The maker of the plan keeps an act after the call: the runner can turn, and the player with the shadow can still wait for a later moment inside the 2 s.

**Equal shares in one round: missed.** The rule is the same for both sides, so over many rounds each player meets equally many dangers. Inside one round of two who play "Act", the player with fewer first shadows has 2.5 of 12 on average. The first open point names the cause.

The call starts with the player's colour. `writer-localizer` writes the calls in three languages, and the owner says the longest one with a stopwatch against 1.5 s, and "Red, run!" against 1.0 s.

## Open points

- **The roles seldom change between two who play well.** The next shadow falls on the player who did not have the last one. After a slap that worked, that is the player who has just slapped, so the same person chases again and the other one runs again, until a slap fails. The longest run of the same first holder is 8 rocks in the middle round and all 12 in 180 of 1000 rounds (agent model).
  - The other value: the next shadow falls on the player who had the last one. The longest run becomes 2 rocks in the middle round, the player with fewer first shadows has 5.4 of 12, N2 rises from 90.5% to 99.5%, and the leader of second 62 fails to win in 251 rounds of 1000 where it is 117 now (counted without the test whether a press turned it).
  - Its price: "Act" against "Wait" goes from 91.0 to 5.5 down to 53.0 to 5.5, with 41.5% draws, and N2 of that pair falls from 72.5% to 48.5%, because a player who never passes the shadow on keeps it. The four conditions, E1 and E2 are not measured with this value.
  - To watch at the first human play: how many rocks in a row does the same person chase, and does the runner say "again me"? The rule in force stays until the owner decides.
- **The runner has a key that is better left alone.** A slap without the shadow lets the other one answer and pass the shadow on. Together with the first point one person can go through several rocks with nothing to press.
- **The result rests on the press at the touch.** An exact player who slaps in the very step of the touch and runs in at 1.2 s wins 73.5 to 24.0 against "Act". No person reaches that step; how near two strangers come is open.
- **The price of being near.** A chaser who only comes within 120 makes the rock even without a slap. No model has played this on purpose.
- **Hammering the key** wins no round, and the key is without effect for 68.0 s of 72. To watch: does that player understand why?
- **The nearest reading of the theme.** Other entries may show the same picture. Gate 2 rests on the picture alone, because a person who reads only the title and "eggs" may write "breakfast" or "manners".
- **Riskiest assumption**: the slap in the last second feels like the player's own doing. Test of one hour: the plain shapes of Must, three rounds, and after each lost egg the player says "my mistake" or "bad luck".
- **For the owner's own hands**: when the rock turns white over you, is there time to decide, and does the slap feel like your own doing?

**For the days after**, from the review and the cold play on `544d7e2`, both by agents:

- One rock takes an egg from each player when both stand within its reach: 8 of 12 rocks in one round of the cold play and 5 of 12 in two others. No text says it. To watch with people: do they notice, and do they call it fair?
- The last rock takes three eggs, and only "-3" at the rock says so, about 6 s before it lands. The cold plays of `584490c` and `17c4d85` by agents both named this.
- The words that agents wrote for the theme in three cold plays name the act: passing a problem on, shadow, hot potato.
- "Slaps" on the result counts every swing, also one that touches nobody: 193 slaps with 0 shadows passed on for a player who hammered the key.
- The result names Space alone for the next round, and Enter starts it as well.
- The lesson "keep away from the shadow" can stand while the shadow is on that same player.
- The field of the build is y 166 to 590, and the model's was 60 to 660. The build's bots pass the shadow on by second 15 in 87.8% of 1000 rounds, below the 90% of N2. The bot test counts a pass at any second of the round.
- The lesson of the slap no longer says when it helps: it also shows to the player without the shadow, and it leaves out the word "slap" that the title uses for the same key.
- The last rock, falling, overlaps the lower edge of the goal line by up to about 20 px for under 0.5 s when the player stands at the upper edge (`src/scenes/play-scene.js`).
- The line "Shadow on you? Get close, slap, and it is theirs." is absent from the session build, as every line that explains the game. The owner's round of hour 7 is played on that build, so nobody reads this line aloud before it is published.
- The slap rests in the first 0.7 s of a round.
- A nest with a missing egg, footprints in the crater, and music that goes quiet under the white rock are design texts that the build does not hold.
- Both seats of the cold play, two agents' guesses in one run, wrote "passing the blame" and "shadow" for the theme. The accepted words were not among them.

## Evidence

- Agent checks (what was run, on which commit): agent models of the rule only, on 27 December 2026. The rule, its limits and its tables: `docs/ggj-2027/practice-2026-12-27/pitch-step/models/check-3/rock-answer.mjs` with the plan `lead30Run8`. The windows of a call and the run of the roles: a copy of that model with a called player, in `docs/ggj-2027/practice-2026-12-27/models-design-b/`. The build of gate 4, `b88f4ba`, passed the full check; `544d7e2` with House lights passed the quick, layout, look and game checks and was reviewed and played cold by agents (automated demo QA). `17c4d85` passed the full check twice, once inside the package, and was played by agents for two full rounds cold; its hashes stand in `SUBMISSION.md`.
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". For a one-player pitch the row of gate 3 reads "does not apply". The hours count from the theme.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays at hour 5:15 or earlier, the second first playable. | not tested |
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

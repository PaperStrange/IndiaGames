# No Bread, Sorry

The design record of this game. The fuller prompts live in `templates/game-demo/` (01 concept, 02 player journey, 03 systems, 04 art and UX); move into them when the game continues past its first playable. An unknown field stays visibly unknown.

A rehearsal game of one day for two people at one device. Every number below comes from an agent model (60 steps a second, 200 rounds a cell unless a line says otherwise). Statements about fun or understanding are hypotheses.

## Brief

- Theme or brief: "Extinction", picked by the owner's scripted answer in a practice day. The meaning used is the term of psychology: a trained answer fades when the reward stops. The theme word and words of its meaning (extinct, die out, trained, learned, fade, forget, reward) stay off the screen in all three languages.
- Who it is for and why they would play (hypothesis): two people who stand at a booth together. Lying to pigeons is funny, and the pigeons find out.
- Who plays (one person, or two at one device): two at one device. `OFFERED_MODES` holds `duo` alone.
- How it differs from what they could play today (hypothesis): a bluff that twelve birds judge in front of everybody.
- The distinctive experience (one sentence a stranger understands): "Whistle the pigeons off your friend's hat just before the photo, and hope they still believe that you have bread."
- The verb (what the player's hands do every second): run for the bread, and whistle at the right moment. Two keys for steering, one short press.
- The goal in one line: "Most photos wins! If equal, the last photo won decides." The second half names the rule for a round that ends level: with equal photos, the last photo that belonged to somebody decides. This line stands under the clock and on the result screen (`goalDuo`).
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner: open

## The rule in numbers

World 1280 × 720. Figures stay between x 60 to 1220 and y 60 to 660, reach their speed at once and walk through each other. Distances run from centre to centre.

| Part | Value |
|---|---|
| Round | 72 s, ends by its clock with the last photo |
| Start | x 400 and x 880, y 360; 12 pigeons on the square, all able to hear; bread at 640, 360; belief 3 for each player; no bread in a pocket |
| Walking speed | 340 a second |
| Order inside a step | Belief, walking, whistles, bread, photo |
| Whistle | Heard on the whole square, no aim. Calls 4 birds for each step of belief: 12, 8, 4 or 0. With bread in the pocket it calls 12 |
| Which birds | Those on the rival's hat first, then those on the square, then the own ones. A bird that cannot hear is passed over |
| Called bird | Changes its owner at once, flies 0.7 s, then pecks 0.8 s. It hears nothing for these 1.5 s |
| Own bird called again | Stays on the hat, keeps counting, hears nothing for 1.5 s |
| Whistle without bread | Takes one step of belief after the birds have answered, also when no bird can hear it |
| Whistle with bread | Uses the bread, also when no bird can hear it. Belief becomes 3 and no step is taken |
| Whistle at belief 0 without bread | Changes nothing. The count towards belief goes on |
| Belief comes back | One step after each 9 s, up to 3. A whistle at belief 1 to 3, or with bread, starts the 9 s again |
| Key after a whistle | Rests 0.3 s; walking goes on |
| Two whistles in one step | Chance decides which is heard first |
| Bread | One at a time, taken within 40, one for each pocket. Two who arrive in one step: chance decides. While somebody carries it, none lies on the square |
| Next bread | 10 s after the use of the last one, at a chance x from 160 to 1120 and a chance y from 60 to 660 |
| Photos | 17: the first at 4 s, the last at 72 s. The 16 gaps are drawn from 3.6 to 5 s and scaled to end at 72 s; a draw with a gap outside 3.6 to 5 s after scaling is drawn again |
| Lamp | Goes on 2.0 to 2.8 s before each photo, drawn anew for each one, and stays on until the photo |
| Points | A photo belongs to the player with more landed birds on the hat; with equal numbers to nobody. A bird in flight counts for neither. After the photo the birds stay |
| Winner | More photos; with equal photos the last photo that belonged to somebody; without any such photo a draw |

**The plan "Act", for the bots.** Wait at 640, 360 and fetch each bread. Whistle 0.6 s after the lamp (spread 0.07 s) when at least 8 birds are called and the whistle turns the photo or guards it. When the rival took the birds too early, whistle again as soon as that gives more birds.

**What the model measured with these numbers.**

| Measure | Value | Limit |
|---|---|---|
| "Act" against a player who answers each whistle 0.3 s later | 100.0 to 0.0 | Lead of 15 points |
| At least 4 birds leave the rival's hat for a player with no bread, by second 15 | 97.0% of 1000 rounds, 10.6 a round | 90% |
| A whistle that some birds refuse, by second 15 | 99.9% of 1000 rounds, 8.7 a round | None |
| "Stay behind" against "Act"; "Act" against itself | 32.0; 57.5 | Below 10 points more |
| Best row that presses by the clock alone, against "Act" | 12.5 (every 3 s) | Below 10 points more than 57.5 |
| Leader at second 62 loses because of a press | 115 of 1000 | 100 |
| 7.5 presses a second against "Act" | Wins 0.5%; the longest wait without effect 9.2 s | None |

The pitch had a lamp of 1.6 to 2.8 s. The rows for presses at 9, 10 and 27 s were measured only with that lamp (at most 7.0 against "Act").

## Scope

- Must (a complete loop: start, play, end, restart), about two hours of one engineer on the starter in plain shapes:
  1. Two circles with hats that walk; keys and touch areas of the starter; the dash becomes the whistle.
  2. Twelve dots for the birds with owner, flight and deafness; one square for the bread.
  3. Belief, visible: three marks beside each player, one goes out after each whistle without bread. Birds that refuse turn towards the player and stay.
  4. The camera at the upper edge: lamp, photo, flash, and the photo count of each player.
  5. Clock of 72 s, goal line, result with the rule for equal photos, restart. The starter's pause and three languages stay.
  6. Unit tests for every row of the rule, two bots that play "Act", `npm run check:quick` passes.
- Should: the bread bubble above each bird that bursts at a refusal; the pocket turned inside out for the player without birds, with a bird that looks into it; one sound each for whistle, lamp, photo and refusal; the quiet lamp seconds of the table below; the first person alone whistles and three pigeons come and go with no score, until the press of the second person starts the round; lessons in the order bread, whistle, refusal.
- Could: the photos of the round as small pictures on the result screen; a stubborn pigeon with a face of its own; pigeons that walk about while they wait.
- Cut first: the pictures on the result screen, then the play of the first person alone, then the lessons beyond the first.

## What a room can call

### The window of a call (card G-21)

The danger is the lamp. The last press that still brings birds comes 0.7 s before the photo, because the birds fly 0.7 s.

| Lamp | Window by the rule | Called player who whistles 0.5 / 1.0 / 1.5 / 2.0 / 2.5 s after each lamp, rounds won against "Act" | Player who misses every lamp |
|---|---|---|---|
| 2.0 to 2.8 s, in force | 1.3 to 2.1 s | 55.5 / 45.5 / 42.0 / 41.5 / 3.5 | 0.0 |
| 1.6 to 2.8 s, the pitch | 0.9 to 2.1 s | 56.5 / 47.5 / 43.0 / 26.0 / 0.5 | 0.0 |

The search ends at 2.5 s, so the model gives 2.0 s. The shorter value counts: **the window is 1.3 s with the shortest lamp**. The time of the room's call plus the time of the press has to stay below it; both are open until a film of a round exists.

### The round in seconds (card G-23)

Times are means; each gap varies from 3.6 to 5 s.

| Second | What the room meets | Its part |
|---|---|---|
| 0 to 1.6 | Nothing to call. Both run for the first bread | Quiet |
| 1.2 to 4 | First lamp and first photo, one of 17 | The case at a small price: the room sees lamp, birds, flash, one photo |
| 4 to about 5.9 | Dark lamp, the run for the bread | Quiet |
| 5.9 to 8.3 and 10.1 to 12.5 | Second and third lamp | A call can help the player with fewer birds |
| From about 12 | The first refusals have been seen. The birds change hats, so the other player now needs the call | The case turned round. The rule makes it likely and gives no guarantee |
| 14.4 to 62 | Eleven or twelve more lamps, each followed by about 1.9 s of dark lamp (0.8 to 3.0 s) | Call, answer, quiet |
| 62 to 72 | The last two or three photos | A press here turns the leader in 115 of 1000 rounds |

- **What everyone sees when a press answered the lamp**: a cloud of birds crosses the picture to the hat of the player who whistled, and the flash shows that hat full. **When the danger passed by itself**: no bird moves, and the flash shows the bare hat.
- **When birds refuse**: they turn their heads and stay, and one mark of belief goes out. The room sees that the call arrived and the birds said no.
- **Sound**: one short click when the lamp goes on, then the game's music goes quiet until the photo.

### Each danger, for both players (card G-24)

| Danger and call | What the called player gains | What the rival loses or learns |
|---|---|---|
| The lamp is on and Red has fewer birds. "Red, the lamp!" | Up to 2.1 s to take the birds and the photo | Loses this photo if Red's whistle works. Hears that Red is about to whistle, and can keep a step of belief for the answer |
| The rival whistled early, before the lamp or at once with it, and took the birds. "Blue, your birds!" | Can take them back, from 1.5 s after that whistle to 0.7 s before the photo. A press before the 1.5 s are over wastes a step of belief | Loses the birds and the step that the early whistle cost. Keeps an act: another whistle 1.5 s after Blue's, when time and belief are left |
| A new bread lies on the square while both watch the camera. "Red, bread!" | An earlier start for the run | Hears it too, so the call helps both and the nearer player decides |
| The rival whistles with an empty pocket. "No bread!" | Learns that the rival now has one step less | Loses nothing through the call: the birds have already answered, so the bluff stays worth making |

The first two calls help one player and cost the other. The rule is the same for both sides, so over many rounds each meets equally many; one single round can give one player more of them. A whistle 0.6 s after the lamp cannot be taken back before the photo (0.6 + 1.5 + 0.7 = 2.8 s, the longest lamp), so the second danger exists only after an early whistle. The call starts with the player's colour. `writer-localizer` writes the calls in three languages, and the owner says the longest one with a stopwatch against 1.3 s.

## Open points

- **The careful plan hides the theme.** A plan that whistles only when all 12 birds believe does as well as "Act", and when both play it no bird refuses in the whole round. With the numbers in force "Act" wins 45.5% against it (54.5% for the careful plan; 56.0% when it stands in the row). With one step of belief after 18 s and the pitch's lamp "Act" also wins 45.5%, against 48.0% with 9 s, and the leader is turned in 75 of 1000 rounds, below the limit of 100. So 9 s stays. To watch at the first human play: do people ever whistle at belief 2 or 1?
- **The theme needs a sentence from the maker.** A stranger may read "they do not trust you". Gate 2 rests on it, and only people can answer it.
- **Hammering the key** leaves a player almost without birds, for up to 9.2 s at a time. To watch: does that player understand why?
- **Riskiest assumption**: players notice why fewer birds come. Test of one hour: the plain shapes of Must, three rounds, then ask each person why the birds stayed.
- **The answers to the presses by the clock** at belief 0 change no round, so only the rows with those presses alone say something about timing.
- **For the owner's own hands**: when your birds stay behind, do you know why, and do you want to whistle again?

## Evidence

- Agent checks (what was run, on which commit): agent model of the rule only (`.scratch/kickoff-extinction/models/check-2/model.mjs`, 27 December 2026). No build has been checked yet.
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". For a one-player pitch the row of gate 3 reads "does not apply". The hours count from the theme.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays by hour 3 of this day. | not tested |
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

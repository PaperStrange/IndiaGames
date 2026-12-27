# Half of Your Teapot

The design record of this game. The full rule with its tables is pitch B in [`pitches.md`](../docs/ggj-2027/practice-7-2026-12-27/pitch-step/pitches.md), the seeds, checks and verdicts stand in the same folder. All numbers here are agent models. Nobody has played the game, and every statement about fun or understanding is a hypothesis.

## Brief

- **Theme or brief:** "Repair", for the practice run of rehearsal 2 on 27 December 2026. The meaning in the rule: a broken pot becomes whole again with the pieces of the other pot, and the seam stays visible in gold.
- **Who it is for and why they would play:** two people who know each other or stand side by side at a booth. The growing pot in two colours shows what you have taken, and the other one wants it back.
- **Who plays:** two at one device, at the same time. `src/modes.js` offers two players only.
- **How it differs from what they could play today:** in a ramming game points go away or appear in a counter. Here they sit on the body of the winner.
- **The distinctive experience:** you put yourself together from the other player.
- **The one sentence:** "Your teapot is falling apart, so get sticky, bump into the other one and wear what comes off."
- **The verb:** gather honey, then bump.
- **The goal in one line, on the screen:** "Most pieces wins!"
- **A level end:** 12 to 12 at second 75 is a draw. The result shows both pots side by side at the same size and names no winner. In the model 32 of 1000 rounds end so.
- **The one strength visitors should remember, named by the owner:** open. Proposal of the designer: the winner wears the other one's pieces.

**Accepted words of gate 2:** repair, fix, mend, restore, patch, patch up, heal, make whole again, put back together, and their forms ("fixing", "repaired", "mending"). None of them stands on the screen, in any of the three languages; "glue" and "kintsugi" stay off the screen as well.

## The keys

| | Steering | Bump |
|---|---|---|
| Left pot, red | W A S D | Space |
| Right pot, blue | Arrow keys | Enter |

These keys hold for the build. The bump is a tap; holding the key does nothing more.

## The rule in short

`pitches.md` decides every case. The numbers that a player feels:

| Thing | Value |
|---|---|
| Round | 75 s, both start at once |
| Field | x 60 to 1220, y 170 to 590 |
| Pieces | 12 for each pot, 24 in all; most pieces at the end win |
| Honey | 1 drop in each pot at the start, 6 on the table, a new one 1.0 s after one was taken, at most 3 in a pot |
| Third drop | The lid rattles for **1.7 s**, then the pot glows |
| Bump with 0, 1, 2, 3 working drops | 0, 1, 2, 8 pieces; 172, 203, 234, 281 pixels |
| Key | Works again 0.8 s after a press |
| The pot that is hit | Thrown 180, wobbles 0.7 s with its key working, cannot be hit for 1.2 s |
| A miss | One drop and 0.4 s at half speed; with three drops the rattle or glow ends at once |
| A pot with 0 pieces | A handle on legs that plays on |

The title waits for the press of both players, and the round starts with the second one.

## Scope

- **Must** (start, play, end, restart): the title with one line on how to play and the keys of both sides; both pots, honey, the rattle and the glow, the bump, pieces that jump over and stay in the colour of their first owner; the clock and both counts; the goal line; the result with both pots as they ended; one press for the next round. Plain shapes are enough. The screen shows which pot is hot by a sign beside the colour, such as a jumping lid.
- **Should:** golden seams on foreign pieces; the wobble and the throw as funny pictures; the sound of the rattle, of the glow and of the hit; a lesson of three words when a pot bumps with 0 drops close to the other one; a bare handle that still has a face.
- **Could:** a last picture in which the loser reaches for its pieces; seams that show how often a piece has changed hands; touch areas for a tablet.
- **Cut first:** the seams that count owners, then the extra last picture, then the lesson for the empty bump. The rattle, the glow and the foreign colour stay, because the rule cannot be read without them.

## The first playable

Kept from the starter: scenes, languages, two sets of keys, clock, result. Replaced: `src/rules.js`, `src/tuning.js`, their tests, the content of `src/scenes/play-scene.js`, the keys in `src/controls.js`. Two circles with 24 dots, six yellow dots, a ring that shows the rattle and turns full when the pot glows.

**Riskiest assumption:** strangers understand that honey comes before the bump. Test of one hour: a cold start in grey, count the bumps with 0 drops close to the other pot in the first 20 seconds.

## What a room can call

The danger is the third drop of the other pot. The figures come from "Act" against "Act" on 1000 rounds with a rattle of 1.7 s, and from 200 rounds for each called player (`models/call-B/call-1.7.txt`).

### The window of a call (card G-21): 1.5 s

| Rattle | Window by the rule, third drop to hit in the fastest tenth | Window by the model |
|---|---|---|
| 1.5 s | 1.50 s | 1.0 s |
| **1.7 s, in the rule** | 1.72 s | **1.5 s** |

The model at 1.7 s, against "Act". The uncalled player wins 27.0% of rounds.

| The called player answers after | Rounds won : lost | Lead over the uncalled player |
|---|---|---|
| 0.5 s | 51.0 : 44.0 | 24.0 points |
| 1.0 s | 49.5 : 46.0 | 22.5 |
| 1.5 s | 46.0 : 51.5 | 19.0 |
| 2.0 s | 23.0 : 75.0 | none |

The 1.5 s hold the call and the press together. With 0.3 s for the press, 1.2 s are left for the room. A called player still loses about half of the rounds, so the room does not decide them.

### The round in seconds (card G-23)

A round holds 23 dangers in the middle case (20 to 26), and each lasts about 2.1 s.

| Second, middle case | What happens | What the room meets |
|---|---|---|
| 0.9 | First third drop | The lid rattles: the first sight of the sign |
| 2.0 | Second one | Mostly the other pot, a first turned case |
| 3.9 to 4.6 | First bump with three drops | The result: eight pieces fly |
| 5.6 | Third one | From here a call can help a room that has seen the result |
| 9.1, 12.2, 15.8 | Fourth to sixth | The same, with changing sides |
| about every 3 s to 75 | The others | 99.8% of rounds have one that begins in the last ten seconds |

- **A first case at a small price:** in 56.0% of rounds a bump for one or two pieces comes before the first one for eight. In the others the room learns from the full price. This part of the card is met in about half of the rounds.
- **A case turned round:** met. Each player meets at least three dangers in 99.8% of rounds.
- **Seconds with nothing to call:** 35 of 75 in the middle case; the longest stretch lasts 4.9 s.
- **What everyone sees when a press has answered:** the hot pot is thrown back 180 pixels and loses one or two pieces, or it shoots past, slows down and stops glowing. The second picture also comes when the hot pot misses by itself, so it does not prove to the room that its call arrived.
- **Sound:** the music goes down while a lid rattles, and the rattle itself stays quieter than a voice. The room is reached by sound, because the players look at the screen.

### What a call gives, and to whom (card G-24)

| Danger | The call | What the called player gains | What the rival loses or learns |
|---|---|---|---|
| Red's lid rattles | "Blue, hot pot!" | Blue can run, step off the line, or bump first for one or two pieces. Of the dangers, 38.0% end in a hit for a player called after 1.0 s, against 66.2% for one who misses them | Red learns that Blue has seen it. Red still has an act: keep the glow, which does not run out, and wait for a better line. A miss costs Red one drop, 0.4 s and a new rattle, about 2.7 s in all |
| Blue's lid rattles | "Red, hot pot!" | The same for Red | The same for Blue |
| Both lids rattle | "Both hot!" | Each can take the first good line | Each learns the same, and the quicker good line decides |

The table holds: a call helps one player and costs the other, and the maker of the plan has an act left. The two players do not meet equally many dangers in one round: the middle difference is 4 of 23. `writer-localizer` writes the calls in three languages with their syllables, and the owner says the longest one aloud with a stopwatch against 1.2 s.

## Measured on the build

Bots against bots on `src/rules.js`, "Act" for both seats with 0.3 s reaction, a rattle of 1.7 s, 1000 rounds for each number, run with `node tests/measure-rounds.mjs` on 27 December 2026 (automated demo QA, no people).

| Number | Limit | Model | Build |
|---|---|---|---|
| N2, rounds in which a bump of three drops takes eight pieces by second 15 | 90% | 91.4% | **91.7%** |
| N2, bumps of three drops that take eight pieces, in a round | | 6.7 | 6.4 |
| N2, all bumps of three drops that hit, in a round | | | 8.7 |
| N2, the first bump for eight pieces in the middle case | | 3.9 s | 4.7 s |
| E2, rounds turned by a press in the last ten seconds | 100 of 1000 | 196 | **211** |
| Draws | | 32 of 1000 | 31 of 1000 |

Both limits are met. N2 stands 1.7 points above its limit. A bump of three drops takes fewer than eight pieces when the other pot holds fewer.

## Open points

1. **N2 has little room.** Eight pieces jump over by second 15 in 91.4% of 1000 rounds and in 90.8% of 2000 other rounds; the limit is 90%. A set of 200 rounds read 88.5%. With a rattle of 1.5 s the first two readings were 91.7% and 93.7%, so the longer window costs up to 3 points. New players will be later than "Act". The bots of the build measure N2 again. When it falls below 90%, the values to try first are eight drops on the table in place of six; with a rattle of 1.8 s they gave 93.0%.
2. **Q7, the window.** From the third drop to the hit: 1.72 s in the fastest tenth, 1.85 s in the middle, 2.15 s in the slowest tenth. Whether a room calls and a player presses within 1.5 s is known after a rehearsal with people. A rattle of 1.8 s with six drops misses N2 with 89.8%, and 2.0 s with 88.5%.
3. **Empty bumps are faster than walking.** With 0 drops, bumps in a row travel at about 333 a second against 250 on foot. A player who only walks wins 32.5 : 64.0 against "Act". A stranger may learn from it that the bump needs no honey.
4. **The change that was left out.** A bump of 0.10 s with 0 drops, in place of 0.22 s, was meant to halve the empty bumps that hit nothing. They rose from 16.32 to 30.78 a round (goal: 8.16 at most; rattle of 1.5 s), so 0.22 s stays.
5. **The seams have to be seen.** 24 pieces sit on a body with a radius of 36 pixels. Whether they read from the back of a room is a question for the first large screen.
6. **Three signs before the promised moment.** A stranger has to learn honey, rattle and glow. The second verdict put the pitch behind "My Cork Now" for this reason and called it repairable.
7. **Plan or chore.** Does gathering three drops feel like a plan? This is the one thing to check with the owner's hands: when your lid rattles, do you wait for the glow or go at once, and did you decide that?
8. **The owner's trick in part.** "Stack, then strike" is in the rule. The run of a roguelike, its growth steps and its money are not.
9. **The room cannot always tell an answered danger from a miss** (card G-23, above).
10. **A bare pot.** On the build 88 of 500 rounds between two bots end 24 to 0, and the middle gap at the end is 16 pieces (20 to 4). Whether the player with few pieces keeps playing gladly is a question for people.

## Evidence

- Agent checks (what was run, on which commit): the models of the rule, with a rattle of 1.7 s: N1 100.0 : 0.0 against both kinds of waiting; conditions 1 to 4 of Q5 met; E1 75.00 s in 5500 rounds; E2 196 of 1000 (limit 100); the full preparation 59.5 : 37.0 against bumping after two drops. Outputs: `g21-*-1.7*.txt` in `models/check-B/` and `models/call-B/`, in the folder of the pitch step. The checks of the first playable stand in `docs/ggj-2027/practice-7-2026-12-27/reports/engineer.md`.
- Three agents read a description of the rule without its name: three of three wrote an accepted word, two of them as the first guess (agents' answers).
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". The hours count from the theme.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays by hour 3 of this day. | "Gate 4: no" (the owner's part, played by a session of the practice run, in the chat, 27 December 2026, hour 2:13, on `a3406c2`; no person has played) |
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

- People: the owner, who picked the game and gave the rule trick "Stack, then strike"
- AI tools used and for what: AI agents worked in these roles: game designer (seeds, pitches, models of the rule, this record), game master (checks of the rule, its changes and the second verdict), gameplay engineer (code and tests), producer (clock and plan of the waves), and a lead who coordinated them. Later roles are added when they have worked
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

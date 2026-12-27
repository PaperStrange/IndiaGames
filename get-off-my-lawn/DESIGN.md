# Get Off My Lawn

The design record of this game. The full rule is pitch C in [`pitches.md`](../docs/ggj-2027/practice-7-2026-12-27/pitch-step/pitches.md), with one number set in this file: a hole closes **1.8 s** after it was ripped. All numbers here are agent models. Nobody has played the game, and every statement about fun or understanding is a hypothesis.

## Brief

- **Theme or brief:** "Repair", for the practice run of rehearsal 2 on 27 December 2026. The meaning in the rule is a term from picture editing, inpainting: a hole is filled with whatever stands around it.
- **Who it is for and why they would play:** two people side by side at a booth. One press changes a whole patch of the screen, and the other one sees at once whose it became.
- **Who plays:** two at one device, at the same time. `src/modes.js` offers two players only. No player leaves the field before the round ends.
- **How it differs from what they could play today:** in a colouring game you paint. Here you break the ground, and the surroundings decide.
- **The distinctive experience:** a hole whose result both can still turn while it is open.
- **The one sentence:** "Rip a hole in the other one's lawn, and it closes in the colour of its edge."
- **The verb:** run along the border and rip.
- **The goal in one line, on the screen:** "Most lawn wins!"
- **A level end:** 140 to 140 at second 75 is a draw. The result shows the lawn as it ended, both gardeners on it, and names no winner. Two players who never press end so.
- **The one strength visitors should remember, named by the owner:** open. Proposal of the designer: the lawn itself is the score, and every patch on it was a fight.

**The look:** House lights. The owner's answer in the chat, 27 December 2026, 13:39 UTC: "2".

**Accepted words of gate 2, list of the lead**, because the owner's answer named no word. The owner can change it until the pair sits down.

- Part 1, these count. English: the words below. Japanese: 修理, 修復, 直す, 補修, つくろう, 元通り, 治す. Simplified Chinese: 修理, 修复, 修补, 补, 复原, 恢复, 愈合. The Japanese and Chinese words are an agent's draft.
- Part 2, each one counts only when the owner has ticked it: hole, hole filling, filling in, closing, growing back, regrowth, lawn care; territory, border, turf war, stealing land, tearing up. From the cold play: borders, filling the gap, digging.

The words of the pitch: repair, fix, mend, restore, patch, patch up, heal, make whole again, put back together, and their forms ("fixing", "repaired", "mending"). None of them stands on the screen in any of the three languages. The words "grows back" stay off the screen too, because in Japanese and Chinese they come close to healing.

## The keys

| | Steering | Rip |
|---|---|---|
| Left gardener, red | W A S D | Space |
| Right gardener, blue | Arrow keys | Enter |

The rip is a tap; holding the key does nothing more. The title waits until both players have pressed their action key.

## The rule in short

`pitches.md` decides every case that is not named here.

| Thing | Value |
|---|---|
| Round | 75 s, both start at once |
| Field | x 80 to 1200, y 180 to 580; 28 columns, 10 rows, cells of 40 pixels; 140 cells for each colour |
| Border at the start | x 640, moved by +80, +80, −80, −80, 0, 0, +80, +80, −80, −80 from the top row to the bottom row |
| Gardeners | Start at (480, 380) and (800, 380), speed 260 on every ground |
| Rip | A hole with a radius of 100, its middle 80 ahead of the figure, about 20 cells; the key works again after 1.2 s |
| The other one in the hole | Thrown to 150 from the middle, 0.9 s at 40% of the speed, the key works |
| A hole closes | After **1.8 s**, all in the colour with more closed cells between 100 and 140 from its middle; at equal numbers each cell keeps its former colour |
| Open cells | Count for nobody in an edge, and with their former colour in the score |
| Overlapping holes | Between the two players a cell belongs to the later hole. A new hole takes no cell of an open hole of the same player |
| While a hole is open | Its rim glows in the colour that is ahead |
| End | The colour with more cells wins. A colour with no cell left plays on to second 75 |

A rip after second 73.2 closes no more. It still opens a hole of the other one again.

## Scope

- **Must** (start, play, end, restart; this is what the engineer builds now, because no wave follows): the title that waits for both players, with one line on how to play and the keys of both sides; the lawn in two colours that also differ in their pattern; both gardeners; the rip, the open hole, its rim in the colour that is ahead, the closing; the throw and the tumble; the clock and both counts; the goal line; the result with the lawn as it ended; one press for the next round. All text in English, Japanese and Simplified Chinese.
- **Should:** a hole that closes from its edge to its middle, so that the eye sees where the colour comes from; a short sound for the rip, the throw and the closing, and a different one when the ground changes its owner; a faint ring that shows where the next hole will be.
- **Could:** flowers on ground that has kept one colour for long; a gardener who shakes a fist on the last patch; touch areas for a tablet.
- **Cut first:** the flowers, then the fist, then the ring. The colour of the rim stays, because it is the only sign of what a hole will do.

## The first playable

Kept from the starter: scenes, languages, two sets of keys, clock, result. Replaced: `src/rules.js`, `src/tuning.js`, their tests, the content of `src/scenes/play-scene.js`, the keys in `src/controls.js`. A grid of 280 squares, two circles, holes in black with a coloured rim.

**Riskiest assumption:** people see before the press which colour the hole will take. Test of one hour: ask before ten presses which colour comes.

## What a room can call

The danger is a hole of the other player that would take at least 8 cells, judged by its edge at the moment of the rip. The figures come from "Act" against "Act", 200 rounds each, with holes that close after 1.8 s (`call-1.8.txt`, `g-danger-1.8.txt`).

### The window of a call (card G-21): 1.0 s

| A hole closes after | Window by the rule, for a player beside the hole | Window by the model | N2, limit 90% (1000 rounds) |
|---|---|---|---|
| 1.4 s | 1.4 s | 0.5 s | 95.5% (200 rounds) |
| **1.8 s, in the rule** | 1.8 s | **1.0 s** | 92.2% |
| 2.0 s | 2.0 s | not measured | 86.9% |

The model at 1.8 s, against "Act". The uncalled player, who sees no hole of the rival, wins 1.5% of rounds.

| The called player answers after | Rounds won : lost | Lead over the uncalled player |
|---|---|---|
| 0.5 s | 45.5 : 54.0 | 44.0 points |
| 1.0 s | 13.5 : 85.5 | 12.0 |
| 1.5 s | 3.0 : 97.0 | 1.5 |

The 1.0 s hold the call and the press together, and with 0.3 s for the press 0.7 s are left for the room. That is short: the room will often be late, and most answers come from the players themselves. A longer hole breaks N2, so the number ends here.

### The round in seconds (card G-23)

A round holds 14 dangers in the middle case (10 to 19). Two of them lie more than 200 pixels from the threatened gardener, and these are the ones that a room sees first.

| Second, middle case | What happens | What the room meets |
|---|---|---|
| 1.4 | First danger | A hole opens and its rim glows |
| 4.9 | First patch of 8 cells or more changes hands | The result of a hole that nobody answered |
| 5.7 | Second danger | From here a call can help a room that has seen the result |
| 10.9, 16.5, 21.4, 26.2 | Third to sixth | The same, with changing sides |
| to 75 | The others | 74.5% of rounds have one that begins in the last ten seconds |

- **A first case at a small price:** met. In 93.5% of rounds a closing of 1 to 7 cells comes before the first one of 8 or more.
- **A case turned round:** met. Each player meets at least three dangers in 95.0% of rounds.
- **Seconds with nothing to call:** 52 of 75 in the middle case; the longest stretch lasts 12.1 s. The throws, about 26 in a round, fill them with something to laugh at and nothing to warn of.
- **What everyone sees when a press has answered:** a second hole bites into the rim, the rim changes its colour, and the hole closes for the threatened side. A danger that passes by itself shows no second hole. Of the dangers 17.5% take 8 cells or more, 43.3% close for the threatened side or level, and 39.2% take fewer than 8.
- **Sound:** the music goes down while such a hole is open, and the closing has the clearest sound.

### What a call gives, and to whom (card G-24)

| Danger | The call | What the called player gains | What the rival loses or learns |
|---|---|---|---|
| Blue's hole in red ground | "Player 1, top right!" | Red can rip the edge away, or let it go and rip where Blue is not. A saved hole is worth 8 to 20 cells | Blue learns that Red is coming, and can throw Red out when the key is back after 1.2 s |
| Red's hole in blue ground | "Player 2, bottom left!" | The same for Blue | The same for Red |
| Both have a hole open at one border | "Both, middle!" | Each can bite into the other rim | The later hole owns the shared cells, so the last press decides |

The table holds: a call helps one player and costs the other, and the maker of a hole has an act left. The two players meet nearly equally many dangers: the middle difference is 2 of 14. `writer-localizer` writes the calls in three languages with their syllables, and the owner says the longest one aloud with a stopwatch against 0.7 s.

## Open points

1. **Q6, in doubt: the key rests most of the round.** "Act" waits 60.5 s of 75 on average and 68.0 s at worst (91%), in pieces of 1.2 s. In 3.5% of rounds one colour is gone before the end, first at second 52.5, and from then on no press of that player changes anything.
2. **Q7, in doubt: the window is short.** In 99% of the holes that take 8 cells or more a walk that starts after 1.0 s still arrives, in 88% one that starts after 1.5 s. The model of the call gives 1.0 s for call and press.
3. **E2 has little room.** A press turned the lead in the last ten seconds in 108 of 1000 rounds and in 139 of 1000 others; the limit is 100. With a hole of 1.4 s the first reading was 127. The middle result is a gap of 74 cells, 177 to 103.
4. **45% of the closings change nothing.** A stranger then sees a hole that closes as it was. With 1.4 s the share is 38%, so the longer hole costs 7 points here. Count at the first cold start whether people ask what the hole was for.
5. **N2 has 2.2 points of room:** 92.2% of 1000 rounds. The bots of the build measure it again. When it falls below 90%, a hole that closes after 1.4 s is the value to return to.
6. **Three numbers together, left out.** A hole of 2.2 s, a key of 0.6 s and 8 more cells in the edge for the one who ripped. With 40 rounds the lead changed in the last ten seconds in 27.5%, and N2 read 100.0%. Condition 4 fails: a player who adds a press whenever the key is free wins 73.0 : 26.0 against "Act", where "Act" against itself reads 48.0 : 50.5. It also makes 62 patches change in a round, which may read as noise.
7. **The place decides, the moment little.** At 1.8 s a player who presses at the interval of the key wins 40.5 : 58.0 against "Act".
8. **None of the owner's rule tricks is in this game.** It is the pitch from outside.
9. **For the owner's hands:** before you press, do you know which colour the hole will take?

## Evidence

- Agent checks (what was run, on which commit): the models of the rule with holes that close after 1.8 s, in `docs/ggj-2027/practice-7-2026-12-27/pitch-step/models/call-C/`. The checks of the first playable stand in `docs/ggj-2027/practice-7-2026-12-27/reports/engineer-2.md`.

| Part of the gate | Value | Limit |
|---|---|---|
| N1, "Act" : never pressing / : answering each press | 100.0 : 0.0 / 94.0 : 6.0 | lead of 15 |
| N2 | 92.2% of 1000 rounds; 12.8 times a round, middle first time 4.9 s | 90% |
| Condition 2, two who wait / two who act: rounds with a winner | 0% / 100% | 10 below |
| Condition 3, "Stay behind" / "Act", each against "Act" | 7.5 / 46.5 | less than 10 above |
| Condition 4, best row of "By the clock" / "Act" | 46.0 / 46.5 | less than 10 above |
| E1 | All 2800 rounds (28 pairs of seven plans) end at second 75, 2488 with a winner and 312 a draw | 75 s |
| E2 | 108 of 1000, 139 of 1000 others | 100 |
| One player has every throw; the first four | 0 of 1000; 53 | information |

- Three agents read a description of the rule without its name: none of three wrote an accepted word. They wrote "Hole", "Territory", "Border" and "Edge" (agents' answers). Gate 2 is therefore the gate that this game is most likely to miss.
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

## Measured on the build

`src/rules.js` with "Act" for both seats, holes that close after 1.8 s, `node tests/measure-rounds.mjs 1000 <first seed>`, about 32 seconds for each set of 1000 rounds. Bots against bots; no person has played.

| Number | Limit | Model | Build, seeds from 5000 | from 20000 | from 40000 |
|---|---|---|---|---|---|
| N2, 8 cells or more change by second 15 | 90% | 92.2% | 97.6% | 97.3% | 98.1% |
| Such holes in a round | | 12.8 | 18.1 | 18.1 | 18.0 |
| E2, rounds of 1000 turned by a press in the last ten seconds | 100 | 108 and 139 | 131 | 125 | 139 |
| Closings that change no cell | | 45% | 38.2% | 38.1% | 37.8% |
| Middle gap, in cells | | 74 | 90 | 98 | 100 |
| One colour gone before the end | | 3.5% | 4.6% | 4.8% | 7.2% |

Both limits hold in all three sets. With holes that close after 1.4 s, rules and bots of the build gave the same course as the model in 100 of 100 rounds.

## What a player reads during a round

One line on the side of each player, until the first own hole has closed and won. The Japanese and Chinese lines are an agent's drafts.

- On the way: "{{control}}: stop near their lawn". Where a press now wins 3 cells or more: "{{control}}: RIP a hole now!", for at least 0.8 s for a player who stops.
- After a hole that won nothing, for 3 s: "More of YOUR colour around the hole!", or inside the own lawn "That lawn was yours already!".

## The practice pair of 27 December, by an agent

Automated demo QA: one agent in both seats, scripted keys, commit `31864f6`, 18:05 to 18:19 UTC. No gate rests on it. The whole record with the cards word for word is `docs/ggj-2027/practice-7-2026-12-27/pair.md`, the log `logs/pair.json` beside it.

| Measure | Value | Against the reading written before the day |
|---|---|---|
| M1, title to the start | 22.9 s | above 20 s; the agent read the screen by script |
| M2, first steering and first act | player 1 4.6 and 5.6 s, player 2 4.6 and 5.4 s | within the limit |
| M3, acts in round 1 and in round 4 | 86 and 85, 26 and 20 | within the limit |
| M4 | 4 of 4 rounds finished, the first after 76.3 s | finished |
| M5, seconds on the result screen | 33.4, 21.1 and 18.2 | within the limit |
| M6, rounds started unasked | 3 | within the limit |
| M7, M8, M10, M14, M16 to M18 | unknown; M8: no help | a person is needed |
| M9, the theme | "Neighbours", "Borders"; "Holes", "Turf war" | no accepted word |
| M11 | longest gap 78 ms, 17 above 50 ms in 304.9 s | within the limit; no physical laptop |
| M12 | 4 keys at once | a physical keyboard is open |
| M15 | one card for Same Potato, one for this game | |

In rounds 1 and 2 the scripts stood still for long parts. Rounds 3 and 4 were played throughout.

## Open after 27 December

The first four come from the practice pair on `31864f6`; the build `a7b513f` holds four repairs that this pair did not meet.

- Who gets the lawn of a closed hole stands in no text of the session build. One seat guessed it in round 4, the other never knew. The line after a hole that won nothing (`a7b513f`) says a part of it.
- "+4" has one colour for both players, so a gain of the other player reads as the own one.
- "Threw the other one out 26x" reads as a score, and 26 throws lost against 4.
- "Press Space or tap to play again" leaves out Enter, which works.

Findings of the review (`review.md`) and of the cold play (`cold-play.md`) of 27 December 2026 in `docs/ggj-2027/practice-7-2026-12-27/`, automated demo QA, that were not repaired on that day:

- Both players who press on through the end lose sight of the result after 2.7 s, and one player's key starts the next round (C-2).
- The first press after a restart counts at once: an Enter 0.1 s after the restart by Space rips a hole (R-5). The starter's pause of 0.7 s is switched off, and its two checks with it.
- A hole ripped in the last 1.8 s counts as a hole and changes nothing, while its rim shows a colour (R-6, C-3).
- A steering key that is held before the round starts does nothing until it is pressed again (R-7).
- The Japanese title calls the act やぶる and the lesson calls it 穴をあける; a fluent reader decides (R-8).
- The result screen names Space alone; Enter starts the next round too (R-9, C-4).
- "That lawn was yours already!" also shows when a later hole of the rival has taken the cells of the rival out of the hole: 14 of 1491 and 34 of 604 such lines in bot rounds (S-1).
- Once a seat has won a hole, no line says why a later one won nothing. A player who stood still for 10 seconds won 6 and 2 cells with the first hole and nothing with the next eight and seven. The request to rip stood for at most 0.3 s while a player walked, and one press during it won nothing (`hour-7-round-2.md`).
- The request to rip helps a player who stops at once in 36 of 38 walks and one who stops 0.4 s later in 12 of 38 (R-2).
- The music stays at its level while a dangerous hole is open, and the cells of the next hole are not lit (third change of the look direction) (R-10).

## Look direction

House lights: the theatre is dark, the lawn is the lit stage, and cream light belongs to whoever acts. The owner's pick, 27 December 2026: "2". Sources of the numbers: **(m)** measured on 27 December 2026, from the inks of `src/looks/house-lights.js` with the contrast formula of WCAG; **(c)** `node tests/look-browser.mjs --short house-lights`, English, on the build in `dist/`; **(r)** read in a source file. How the picture feels is for the owner's eye.

- **The brightest thing** is cream (lightness 0.875 of 1, m): the ring around each gardener, the mark of the next hole, the sign in a hole, the texts. The eye finds the two people first. On the lawn no large area is cream. Mint comes close (0.808) and coral stays at 0.359, so the right player's rims shine more than the left player's (m).
- **The two lawns:** left rust with a V of three squares in each cell, right teal with a cross of five (r). The hues differ; the lightness hardly does, 1.13 to 1 (m). The pattern therefore carries the difference for a person who does not see the hues, and it has to be strong.
- **The two gardeners:** left coral, tall, pointed hat; right mint, short and broad, wide hat. Both wear a cream ring of 4 pixels inside a navy edge of 4.5 (r). Their outlines share 0.46 to 0.56 of the joint area (c); the limit is 0.6. The right side is mint on the screen, so a call says "Player 2" or "green", and "blue" in this file means the right gardener.
- **An open hole** is navy, a light that went out. Its rim of 7 pixels (r) has the colour that is ahead, and inside it the V or the cross of that colour grows in three stages. At equal numbers the rim is cream and the inside stays dark. The sign in the middle is the hat of the player who ripped it.

| Pair | Must reach | Now |
|---|---|---|
| Every text on its ground | 4.5; 7 for texts that the room reads | 7.45 lowest (c) |
| Gardener on the ground, in every state | 3 | 4.18 lowest (c) |
| Mark of the next hole, sign, equals sign, burst | 3 | 4.18, 6.65, 4.18, 3.63 (c) |
| Rim on the open hole: coral, mint, cream | 3 | 6.65, 13.94, 15.03 (m) |
| Open hole beside the lawn: rust, teal | 3 | 3.20, 3.60 (m) |
| Mark of a lawn on its cell: left, right | 3 | 3.20, 3.60 (m, calculated) |
| Rim "equal" against rim "right player ahead" | 3, or a different shape | 1.08, the even rim is dashed (m, r) |

**Off the screen:** a tenth ink (the look holds nine, r); lit tiles, clouds or scenery around the lawn during a round; soft glows and gradients; a colour as the only sign of anything; any word of the theme.

**Three changes that would do most for the look, in this order:**

1. **An even rim is broken into dashes.** `src/lawn.js`, `drawRim`. Test: with `ahead` null, 40% to 60% of the rim's length is drawn, in pieces of at most 20 pixels; with a colour ahead, 100%.
2. **The marks of the lawn become switched-off lamps.** `src/looks/house-lights.js`, `bladeOne` and `bladeTwo` take the ink `navy`; `ember` and `moss` leave the list. Test: both marks reach 3 on their cell (navy gives 3.20 and 3.60, m), seven inks remain, and `npm run check:look -- house-lights` passes.
3. **The next hole is lit before the press.** This is the idea of the look, "only what a player can reach next is lit"; today a cross alone marks the middle. `src/looks/lawn-cells.js` gets a cell whose V or cross is cream, and `src/lawn.js` shows it on the cells that a rip would open now. Test: in a round of two bots the lit cells equal the cells of the next rip at every reading, none is lit for a player whose key rests, and both gardeners still reach 3.

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`, for a jam or rehearsal game. The owner writes each row: "not tested", "passed" or "open" (tested and unmet), with the date, the build and what happened. Gate 4 rests on the owner's own play. The other gates rest on people from outside the team, each written as a label such as "visitor 1". The hours count from the theme.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | not tested |
| 4. Small, and finished | A full round, from start to restart, plays by hour 4:28 of this day, the hour for the second game after the owner's no to the first one at 2:13. | "Gate 4: yes" (the owner, played by another session of this practice run, in the chat, 27 December 2026, 13:34 UTC, hour 3:29, build `acd25c0`). The answer does not say whether a full round was played. Automated demo QA. |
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

27 December 2026, the practice day: "No results today: this is a practice without people." (the owner, played by another session, 18:20 UTC). No lesson of the owner, no smallest line from two metres, no ticked word.

## Credits and tools

- People: none on this practice day. Another session of the practice run answered in the place of the owner: the pick, the two answers at gate 4, the look and the file of the pair
- AI tools used and for what: AI agents worked in these roles: game designer (seeds, pitches, models of the rule, this record), game master (checks of the rule and the second verdict), gameplay engineer (code and tests), producer (clock and plan of the day), and art director (look direction), playtester (rounds in the place of the owner, the cold play, both seats of the pair), independent reviewer, release integrator (texts of the package), and a lead who coordinated them
- Third-party assets (name, author, licence, link): none
- Licence: "Copyright (c) 2027 PaperStrange. All rights reserved.", the stand-in of a rehearsal
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

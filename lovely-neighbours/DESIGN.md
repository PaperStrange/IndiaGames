# Lovely Neighbours

The design record of this game. The fuller prompts live in `templates/game-demo/` (01 concept, 02 player journey, 03 systems, 04 art and UX); move into them when the game continues past its first playable. An unknown field stays visibly unknown.

Lovely Neighbours is a game for two players at one device only, both acting at the same time. By day they hang out washing in two neighbouring gardens; by night they take socks from each other. `src/modes.js` offers `['duo']`.

## Brief

- Theme or brief: "Duality" (practice day of a jam). The meaning used: the double life. The same figure wears an apron by day and a burglar's mask by night, in the same two gardens. The theme word and words of the same meaning stand in no on-screen text.
- Who it is for and why they would play (hypothesis): two people at one device. The sentence "By day you hang out your washing like good neighbours; by night you steal each other's socks" makes them smile before the first press, and each dusk is a small joke that both see coming.
- Who plays (one person, or two at one device): two at one device.
- How it differs from what they could play today (hypothesis): the making and the stealing use the same place, so a player robs a yard whose plan they watched being made.
- The distinctive experience (one sentence a stranger understands, hypothesis): eight seconds of politeness and twelve seconds of betrayal, four times over, with your own sock hanging in the wrong garden in between.
- The verb (what the player's hands do every second): steer and press one key. Hang by day, snatch by night: the hand does what the hour calls for.
- The one strength visitors should remember (look, sound, design or use of the theme), named by the owner: placeholder of the practice lead: use of the theme; the owner has not named it

The rule trick is the owner's, Sandbox card G-13: "Build by day, hold by night" (a clock splits the round into making and defending).

## Rules in numbers

| Item | Value |
|---|---|
| Field | 1280 x 720 world px. Walking area: x from 20 to 1260, y from 110 to 700. The fence stands at x = 640. Left yard: player 1. Right yard: player 2. |
| Round | 80 s: four times 8 s of day then 12 s of night, starting with day. |
| Start | Player 1 at (540, 400), player 2 at (740, 400), arms and yards without socks, both scores 0. |
| Walking | 340 px/s, minus 34 px/s for each sock carried. Arms hold 3 socks. |
| Day | The fence is closed: each player stays in their own yard. A cart with 16 socks, new each morning and shared by the two, stands at (640, 400). Within 60 px of it a player with room in the arms receives 1 sock every 0.3 s. |
| Night | The cart is gone and the fence is open. |
| The key, case 1: catch | Night, the player is in their own yard, the rival stands in that yard within 80 px. A rival across the fence is safe. The thief moves to x = 60 (player 1) or x = 1220 (player 2) and keeps their height. The socks the thief carried go to the catcher; those the catcher's arms cannot hold hang where the thief stood, also closer than 70 px to another sock. |
| The key, case 2: hang | The player is in their own yard, has a sock in the arms and no hanging sock within 70 px: hang one sock on this spot. |
| The key, case 3: snatch | Night, the player is in the rival's yard, arms not full, a hanging sock within 70 px: take the nearest one. |
| The key, case 4: lunge | Every other press: lunge in the direction steered. |
| Order of the cases | The first case that fits applies, in the order 1, 2, 3, 4. |
| Lunge | Lasts 0.12 s. Length = 45 px x (seconds since the last lunge / 1.2), at most 45 px. The first lunge of a round is 45 px. A press during a lunge starts the next one. The small jump and its sound show also for a very short lunge. |
| Warning | In the last 2 s of each day and of each night the sky changes visibly. |
| Dawn | At the end of each night, without pausing the 80 s clock: each player who is in the other yard moves to their own yard at the x of their start position (540 or 740), at the same height, and the socks they carried hang where they stood, in the yard they were stolen from. Socks in the arms of a player who is at home stay in the arms and earn nothing at this dawn. Then every hanging sock earns points for its yard, and the count shows while both players move. Hanging socks stay for the next day. |
| Points per sock and dawn | By the distance from the fence: 1 below 200 px, 2 from 200 to below 400 px, 3 from 400 px. The three strips of lawn show 1, 2 and 3. |
| Result | The sum of four dawns. The higher sum wins; equal sums are a tie. |

## Plans for the bots

The numbers come from the models `docs/ggj-2027/practice-2026-12-23/models/model-b-laundry.mjs` and `models/master/laundry.mjs` beside it. A bot sees the rival as they were 0.2 s ago. When a plan wants to press, the press happens with chance 0.6 in each step of 1/30 s.

- **Act.** By day: fill the arms at the cart, then hang each sock where points divided by walking time are highest. By night: catch or chase a thief in the own yard who is within 400 px; otherwise snatch the most valuable socks far from the rival, turn home with full arms, with the rival near or with the time running out, and hang the loot.
- **Wait.** Never opens. It answers each press of the rival with one press, and by night it robs as Act does.
- **Stay behind.** For three days and nights it presses only while its score plus the points hanging in its yard plus 2 is below the rival's score plus the points hanging in the rival's yard. In the last day and night (20 s) it plays Act.

Expected rounds won by the row against the column, in percent (agent model, 200 seeds; lunge 45 px, chase distance 400 px):

| Percent | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.0 | 100 | 90.5 |
| Wait | 0 | 0 | 0 |
| Stay behind | 12.0 | 98.0 | 46.5 |

## Look direction

Look `slant`, standby `plain`. A placeholder pick of the practice lead; the owner has not seen it. Work in `src/looks/slant.js` and `src/art.js`, same texture names. Feel is expectation; numbers are from the code.

**Stance:** the game is a menu that fights back: each player is the tip of a slanted slab from their own side. **Harmony break:** a 13-pointed white-and-black burst opens under the two only at night, both in one yard, closer than 260 px (test the sides with x < 640). I expect 1 to 6 times a round, not measured. No burst by day; title and result keep theirs.

**The build that this direction started from, `cb07ea2`:** the ground is `#ffd21a` in all states and only the 100 px sky (13.9 % of the field) changes; white sky on yellow 1.45; amber stripes on yellow 1.11; sock 28 x 34, carried 17 x 20; key picture 48 with 4 px strokes; player 2's day band sticks out about 9 px a side and the night band is 12 x 5; the burst shows at the start of a round, across the fence.

**Inks, five:** yellow `#ffd21a`, black `#0c0c0c`, white `#ffffff`, duskSky `#ff8a5c`, nightSky `#8fa3c4`. Remove `amber` and `dawnSky`. Black reads on them at 13.49, 19.56 (white), 8.42 and 7.64. No white words on coral (2.32) or blue (2.56).

| State | Ground colour (whole 1280 x 720) | Sky role |
|---|---|---|
| day | yellow | `skyDay`: yellow |
| 2 s warning of dusk | duskSky | `skyDusk`: duskSky |
| night | nightSky | `skyNight`: nightSky |
| 2 s warning of dawn | duskSky (mask and open fence tell it from dusk) | `skyDawn`: duskSky |
| title, result | yellow, white stripes with a 4 px black edge, slanted | |
| pause | frozen round under black 60 %, yellow board | |

In `grounds.play`, draw a full-field rectangle first and recolour it each frame. It gets no warning flag: import `TUNING`, `t = (roundSeconds - secondsLeft) % 20`, warning for t in 6 to 8 and 18 to 20. The last count of a round, with `secondsLeft` at 0, keeps duskSky. No stripes in play.

**Drawn with care, two:** the two figures with apron and mask, and the hanging sock. All else is flat. Slabs keep their angles; far half height 80 becomes 48.

- Player 1 is a disc 76 across; player 2 a tall leaning diamond 46 x 98. Black outline, white inside, within 100 x 100.
- **Apron adds below the middle, mask adds above it**, each at least 16 px beyond the body.
- Player 1 apron: a flared skirt, corners (24,66) (76,66) (96,97) (4,97). Player 2 apron: a flat sash across the middle, x 8 to 92, y 52 to 68.
- Player 1 mask: one tail up to the right, tip near (99,4), and a white band 48 x 12 edged black 4 px; the outline of the disc is 8 px. Player 2 mask: one tail up to the left, tip near (6,4), and a white band 30 x 10 edged black.
- Sock: scale 1.6 (40 x 50 with edge; carried 24 x 30), black with white edge, a rounded heel and toe and two white cuff stripes of 4 px. No third ink.
- Whose sock: the side of the fence, which is the yard it scores for. `src/rules.js` keeps socks by yard and not by who hung them; ask for nothing more.

**Key pictures**, `KEY_PICTURE_SIZE` 56, strokes 6 px, one silhouette each:

| Picture | Shape |
|---|---|
| hang | a line across the top with a sock hanging under it |
| snatch | one solid block arrow pointing up, about 26 x 36, nothing else |
| catch | a ring 28 across with a diagonal handle (a net), no crosshair; inverted: `keyInk` plate, `keyPlate` drawing |
| lunge | two chevrons pointing right |

**Limits, measured:** text at least 4.5 to 1; figures and socks at least 3 to 1 against each of the three grounds and on a slab; outline overlap of the two players at most 0.6, day and night; smallest text at least 14 CSS px at 844 x 390 (28 world px); title bounds at least 12 world px clear of the volume line with the line shown (if short, title `angle` -3 becomes -1.5); no sixth colour apart from blends.

## Scope

- Must (a complete loop: start, play, end, restart): cart, hang, dusk, snatch, catch, lunge, a small picture above each figure of what the key does now (hang, snatch, catch or lunge), the dusk and dawn warning, dawn count, result, restart.
- Should: the slower walk with full arms; drawn figures in the dawn count.
- Could: the thief hums while in the other yard, and the hum rises as dawn comes near (sound alone, no rule change).
- Cut first: the slower walk with full arms, then the drawn figures of the dawn count.

## Evidence

- Agent checks (what was run, on which commit): the model of the rules (agent model, 200 seeds, table above); it is a simulation outside the game build. The full check passed on `cb07ea2` (23 December 2026, automated demo QA). `npm run bots` on the game's own rules, 200 seeds: Act against Act 46.5 to 52.5 with 1.0 ties, Act against a player who never presses 100 to 0.
- The plans on the game's own rules (`npm run bots`, 23 December 2026, automated demo QA): Act beats the plan that waits and the plan that stays behind; a press added every 1.2 s brings no measurable advantage (200 seeds: 49.5 against 47.5; 1000 seeds: 48.6 against 48.9); neither seat shows an advantage over 1000 seeds. The figures stand in `WAVES.md`, "Night list".
- The package (automated demo QA, 23 December 2026): `374c444` passes the full check in a fresh clone, and the unzipped `index.html` plays a full round and restarts from its file address by real keys.
- Cold play by an agent (automated demo QA, 23 December 2026, build `2573f40`, English, 1280 x 720 with keys and 844 x 390 with touch, three rounds to the end screen): it worked out the cart, hanging, snatching and catching alone, and the meaning of the numbers at the end of round 1. It never worked out what the lunge is for and where a caught thief's socks go. It lost the thread at the first dusk and at the first morning count, which ended 0 to 0 with nothing on the screen that says how to score.
- Human sessions (on which build, each person as a label such as "visitor 1"): none yet

Open questions for people:

- Does a stranger name the four effects of the key after two rounds? The owner plays two rounds and names afterwards what the key did. If one of the four is not named, that case goes and the model runs again without it.
- Does being robbed make people laugh or give up?
- Do the two players speak by day, when nobody can steal?
- Do players see that the far strip is worth more, and riskier?
- Does a player who scored nothing on the first morning know what to do on the second day?
- Do two hands on one phone get in each other's way? The cart stands on the line between the two halves.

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

- Brief or theme received → first playable:
- Typical time from "change requested" to "change checked in a browser":
- Hours spent on tooling, and on what:
- What a player or visitor asked for that a browser canvas does poorly:

## Lessons

Five lines after each rehearsal.

## Credits and tools

- People: the owner (source of the rule trick).
- AI tools used and for what: AI agents (Claude Code) for concept, rules, code, art, sound and text. The source of the rule is the owner's rule trick.
- No picture or music generator was used. The statement stands in `AI-STATEMENT.md`.
- Prepared before the day: the team's game starter, first committed on 4 December 2026, last changed before the day on 22 December 2026.
- Third-party assets (name, author, licence, link): none
- Libraries, each under the MIT licence: Phaser, Tone.js, i18next, i18next-browser-languagedetector, Vite and vite-plugin-singlefile (`package.json` holds the versions). The build carries the licence texts in `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt`.
- Licence of the game: the owner's choice, open

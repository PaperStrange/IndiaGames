# Out You Go!

The design record of this game, id `out-you-go`. The rule in numbers stands in pitch 1 of `docs/ggj-2027/practice-6-2026-12-29/kickoff/pitches.md`, and where the two differ, "The rule in short" in this file counts: a press in the snow takes 0.08 seconds off, and rules 3, 4 and 6. Every number comes from agent models. Sentences on fun and understanding are hypotheses.

**The pick**, in the words of the session in the owner's place, at hour 0:47 (00:47 UTC on 29 December 2026): "Pick 1, next 2". No person answered.

## Brief

- **Theme:** "What home means to you", in the meaning of a place that you may be inside while it is cold outside. Each fight over the place takes the place apart.
- **The one sentence for the booth:** "One warm cabin, two people in their underpants: throw the other one through the wall, and they come back in through the hole they made."
- **Who plays:** two people at one device. `OFFERED_MODES` holds the mode for two alone.
- **The verb:** hold for a run-up, let go, and throw. The hands steer in eight directions and hold one key.
- **The act, and the thing that stands against it:** the act is the throw through the wall, and against it stands the hole that it leaves, because the thrown one comes back in through it.
- **The goal line:** "Be ALONE INSIDE to get warm! Most warmth wins. Last 10 seconds count double. A lead under 1.0 is a draw." It stands on the screen during the whole round and on the result. The opening screen shows its short form, "Be alone inside. Most warmth wins!", in every build, the build for people included.
- **The one strength visitors should remember, named by the owner:** the look. A session in the owner's place named it at hour 2:24; no person answered. The look is Torn Sampler, taken because the art director put it first and the owner's side left the choice to that order.

**The three product questions, as hypotheses**

| Question | Answer |
|---|---|
| Why would someone play it? | To throw a friend through a wall in the first five seconds, and to be thrown and come back three seconds later |
| Why this one over the alternatives? | The losses build the level: each new hole is a way back in, so no two rounds have the same walls |
| What is distinctive? | Two people in underpants fight over a warm room and take it apart while they do |

**Accepted words for gate 2, which no screen, sound or text of the game shows:** home, house, shelter, "a roof over your head", "my place", "being let in", "locked out". The word "cabin" stays off the screen as well, because it is close to them. The same holds for their translations; `writer-localizer` names those in Japanese and Simplified Chinese.

## The rule in short

1. A round has 60 seconds. A player's warmth grows by 1 each second while this player alone is inside the four walls, near the fire or far from it. In the last ten seconds it grows by 2 each second.
2. A run-up is full after 0.7 seconds, stays full for 1.0 second, and then the breath is gone. A full dash throws the rival 450 pixels through every wall, and a small one pushes 90 pixels.
3. **Both red: the longer hold throws the other one.** The holds are compared at the moment in which the two touch, and a player who still holds the key counts as well: whoever dashes into a red face with the longer hold flies back the way they came. The one who throws stands for 0.15 seconds, and the own run-up is used up. With equal holds and both dashing, both fly.
4. A wall protects. A dash hits only when the straight line between the two figures crosses no wall, or crosses it at a doorway or a hole.
5. The thrown one is in the snow for 1.2 seconds, and each press takes 0.08 seconds off. After standing up nothing hits this player for 0.6 seconds. A press that begins in the snow, or within 0.3 seconds after standing up (`snow.noHopSeconds`, range 0.15 to 0.5), gives no dash when it is let go before the run-up is full; held until the face is red, it gives the full dash.
6. A lead of at least 1.0 wins. A smaller lead is a draw. The comparison uses the tenths that the screen shows, so 28.8 against 27.8 is a win.

**Three answers to a red face**: hold longer, wait until the rival's breath is gone (a stand of 0.35 seconds), or step aside and hit back. The step aside gains most at the moment of getting up from the snow in front of a rival who already holds, and against a rival who lets go early ("Stepping aside, in the build").

### What a player is told, and when

A lesson is a line at the player's own side. The first lesson in this table whose moment is there is shown, and it goes when its player has done it.

| Order | Lesson | Moment | Done when |
|---|---|---|---|
| 1 | `dig`: "Space fast: dig yourself out!" | In the snow | Three digs |
| 2 | `aside`: "Thrown again? Step ASIDE of the dash, then hit back!" | Two full clashes lost since the own last throw. It already shows in the snow once `dig` is done, so that it is read before the player gets up | The own next throw. It comes back with the next two losses |
| 3 | `longer`: "Both red? The longer hold throws!" | One full clash lost since the own last throw; in the snow as `aside`. Also the first time in a round that both faces are red, for the one whose hold is shorter, and for both when the holds are equal: once per player and round, for 3 seconds, also after a key is let go | After a lost clash: the own next throw, and it comes back with the next loss. For the red faces: after 3 seconds |
| 4 | `hold`: "Hold Space until your face is RED. Let go TOWARDS the other!" | From the first second | The first own throw, wherever the other one stood |
| 5 | `warm`: "Arrows: go inside. Your warmth grows while you are ALONE!" | After `hold` | 3.0 of warmth |

The signs over the figures:

| Moment | Sign |
|---|---|
| The run-up is full, 0.7 s | "RED!" It names the state, because waiting can be the better choice |
| 1.4 s of hold, 0.3 s before the breath is gone | "LET GO!" |
| A clash is lost | Over the thrown one for 1.2 s: "1.42 beats 1.18", the two holds in seconds, the winner's number in the winner's colour. Over the winner: "Longer hold!" |
| Equal holds | "Same!" between the two |
| Out of breath | "Out of breath!" |
| 0.5 s of steering against a closed wall without moving | "Use a gap!" stays over the figure until it moves again, turns away or stops steering; another sign of the same player takes its place while it shows. Every doorway and hole blinks twice with a sound, again after 3 s at the earliest. A dash into a wall shows the same words at once, as a sign that leaves by itself |

**The face shows the length of the hold.** From 0.7 s on one more puff of steam joins on each side every 0.25 s: none at 0.7, one at 0.95, two at 1.2, three at 1.45. The textures are `face-red` without steam and `face-redder` with one, two or three puffs. Two holds that lie closer than 0.25 s look alike, and the two numbers of the clash name the difference.

**The loser's part (G-35).** The thrown one leaves a hole in the shape of the body, kicks two legs in the air, and digs with the key. Both can act again after at most 1.7 seconds.

**Before the second person comes,** the first one walks about and throws a snowman through the wall, without points. The first press of the second person starts the round.

## The result screen

The order on the screen is the order of the table (G-41). Shares come from 944 decided rounds of 1000, "Act" against "Act".

| Number | What it counts | Every act that adds to it | Loser has the higher one |
|---|---|---|---|
| "Warmth", first and largest, one decimal and no unit | 1 for each second alone inside, 2 in the last ten seconds, so 70 at most | Being alone inside. A throw adds nothing by itself | Never: it decides |
| "Threw out" with "×" and the count | Throws after which the other one alone flew, and who stood inside the walls when hit | A full dash that hits, or a longer hold that a dash runs into, against a rival inside. "Same!" counts for nobody, and a throw at a rival outside flies as always and adds nothing | 10.5% of 960 decided rounds of the build, "Act" against "Act"; 15.1% of 945 with "Aside" |
| "New holes" (Should), one number for both players | Holes that thrown bodies made in this round, without the two doorways | A thrown body that crosses a wall away from every opening | Does not apply: it belongs to both |

The holes stand as one number for both, because counted for each player the loser has the higher one in 54.9% of rounds. The result also shows the walls as the round left them, with every hole. A draw reads "A draw: less than 1.0 apart". The restart line reads "Press Space or Enter, or tap, to play again", and one press by either player starts the next round.

A number that appears during the round, such as "+1" on a running clock, has the colour of the player who gains.

## Look direction: Torn Sampler

**The pick**, in the words of the session in the owner's place, at hour 2:24: "No pick from me: take the look that your art director puts first. Strength: look". No person answered. The live sample is look 1 in `docs/ggj-2027/practice-6-2026-12-29/looks/`. Sentences about how the picture feels are expectations until people see it. Contrast values are worked out from the colour values; the second value of a pair holds 10% of stray light, the team's assumption for a projector.

**The stance.** The game is a cross-stitch picture, the kind that hangs framed on a living-room wall, and every throw rips it.

- **Grid:** one stitch is a cross in a cell of 6 × 6 world pixels, two strokes 3 px wide. Everything that lives on the field consists of stitches.
- **The rule that breaks harmony:** torn threads are the only smooth curves in the picture, 4 px wide.
- **Drawn with care, two things:** the torn wall with its threads, and the border. Everything else is a plain table of stitches.
- **What the picture shows of the rule:** the rug has the pattern of the one who is alone inside. A bare floor means that no clock runs.

### Palette by role

Six inks, one more than the five that the team sets for a look file. The sixth is the green of player 1. It frees red for a single meaning, "ready to throw".

| Ink | Value | Roles of `src/look.js` | Has to keep |
|---|---|---|---|
| `cloth` | `#e6d5ae` | `ground`, `floor`, `light` | The ground of every figure |
| `snow` | `#ffffff` | `edge`, `fireHeart`, `face`; plates of words, eyes, shorts | 1.45 on cloth, therefore always with the blue edge below |
| `dark` | `#24140f` | `wall`, `faceInk`, `control`; words | On snow 17.77 / 7.23, on cloth 12.26 / 5.18 |
| `red` | `#a8142a` | `fire`, `faceHot` | On cloth 5.18 / 3.44, on snow 7.50 / 4.79 |
| `blue` | `#1c3f86` | `chip`; player 2, edge of the snow | On cloth 6.89 / 4.02, on snow 9.98 / 5.60 |
| `green` | `#17603a` | Player 1 | On cloth 5.23 / 3.46, on snow 7.58 / 4.82 |

Limits: words 4.5, figures and signs 3, and words for the room 7 in a dark room and 4.5 with stray light.

| Text role | Ink on plate | Contrast |
|---|---|---|
| `title`, `main`, `quiet`, `gain`, `other` | `dark` on `snow` | 17.77 |
| `loss` | `snow` on `dark` | 17.77 |
| `chosen`, the button "Ready" | `snow` on `red` | 7.50 |
| `gainOne`, new: the running clock and "+1" of player 1 | `snow` on `green` | 7.58 |
| `gainTwo`, new: the same of player 2 | `snow` on `blue` | 9.98 |

**Snow against cloth, the repair.** Every white shape that lies on cloth carries a back-stitched line of `blue`, 3 px wide, along its left and lower side: drifts, the mound over the legs, the flakes, the protection ring, the breath. The edge then reads 6.89 / 4.02 against the cloth and 9.98 / 5.60 against the snow, where white on cloth alone gives 1.45. The snow lies in about 40 drifts of 5 to 9 stitches in place of single white stitches, so that each one has a side to carry the line.

### The two players: Green and Blue

| | Player 1 | Player 2 |
|---|---|---|
| Name | Green, みどり, 小绿 | Blue, あお, 小蓝 |
| Thread | `green` for skin, `dark` for hair | `blue` for skin, `dark` for hair |
| Outline | Tall and thin, spiky hair, shorts with stripes | Short and round, two hair buns, shorts with dots |
| Rug | Lattice of diamonds | Rows of small crosses |

- **Why:** Yellow gives 1.09 on this cloth, and Blue gives 6.89. Red stays with the face and the fire, so nobody is called by the colour that means "ready to throw". Green keeps its name in every text and call.
- **The face that lost its breath is white** with a blue edge, blue lips and a cloud, 9.98 on Blue and 7.58 on Green. Row 8 of "When a press gives nothing" is drawn this way.
- The two threads have nearly the same lightness (1.32 to 1). Outline, shorts and rug pattern keep the players apart for an eye that does not separate the hues; the shared outline stays at 0.6 or less (0.42 in the sample).
- Red on Green gives 1.01. The red face therefore keeps a full row of `cloth` between itself and the body, and shows its state by eyes, teeth and size as well.
- **One stitch of bare cloth** surrounds every figure. It parts Blue from the dark wall and one player from the other.

Places that carry the names or the colours:

| Place | What changes |
|---|---|
| `src/locales.js`, `nameTwo` and `controlsPlayerTwo` | Six strings: "Yellow", "きいろ" and "小黄" become "Blue", "あお" and "小蓝" |
| `tests/browser.mjs`, `PLAYER_NAMES` (line 72) | `['Green', 'Blue']` |
| `src/looks/plain.js`, comment in line 2 and `createPeople` | Player 2 takes the ink `blue` |
| `src/modes.js`, `PLAYER_NAME_KEYS` | Stays: the keys name no colour |
| `src/looks/slant.js`, `house-lights.js` | Keep their own colours as comparison looks. They take the new text roles `gainOne` and `gainTwo` with the values of their `gain`, and `fontFamily` |
| This file | "Red and blue stay free for the faces" and "Yellow" under "What a call gives", "green and yellow" in the proposal "Picture", "from red to blue" in row 8 |
| `docs/ggj-2027/practice-6-2026-12-29/reports/gate-4-round-1.md` | Stays: it reports the build of its hour |

### Figures

Each picture is a table of letters, one letter for one stitch, as `LONG`, `ROUND` and `LEGS` in `looks/look-1.js` of the sample. The canvas stays 100 × 100 px (`PERSON_FIGURE`), the table has at most 16 × 16 stitches, and the margin of cloth lies inside it. A texture key of player 2 begins with `player-two`. "New" marks a key that the build lacks.

| State | Texture | Stitches, green / blue | What is drawn | How it moves |
|---|---|---|---|---|
| Stand | `player` | 11 × 16 / 13 × 13 | Arms out, shorts on show | Still |
| Walk | `player`, `player-walk` (new) | The same | One leg forward | The two pictures change every 0.15 s; the position moves on whole stitches |
| Run-up | `player-run-up` (new) | 12 × 15 / 13 × 13 | Knees bent, arms back | Legs change every 0.1 s |
| Small and full dash | `player-dash`, `player-dash-diagonal` (new) | 16 × 11 / 16 × 13 | Flat out, arms ahead | Mirrored, or turned by 90 degrees at a time, so the stitches stay on the grid |
| Flight | `player-fly` | 15 × 16 / 15 × 13 | Four limbs spread, mouth open | Turned by 90 degrees every 0.125 s, which makes one full turn in the 0.5 s of a throw; still with reduced motion |
| Legs in the snow | `player-snow`, `player-snow-kick` (new) | 11 × 13 / 13 × 12 | Shorts, two legs, a mound of 15 stitches with the blue edge | The two pictures change with `kickCount` |
| Tired | `player-tired` | 12 × 14 / 14 × 12 | Bent over, hands on the knees | `ring-close` (new) over it, below |
| Flat against a wall | `player-flat` (new) | 9 × 16 / 11 × 13 | Arms and legs spread, seen from the back | Still for the rest of the dash |
| Protected | `shield`, `shield-turned` (new), 114 × 114 px | Ring of 19 stitches | White flakes with a blue edge, eight gaps; the second one has its gaps between those of the first | The two change every 0.15 s; still with reduced motion |

**Faces.** The object `face` keeps its place on the body and changes its texture. The tint and the smooth growth of `src/person.js` go, because both leave the grid.

| Heat | Texture (second player: `face-two…`) | Stitches | Drawing |
|---|---|---|---|
| 0 | `face` | 5 × 5 / 7 × 5 | Own thread, white eyes |
| 0.1 to 0.9 | `face-warm` (new) | The same | Red from the chin up to the eyes |
| 1, ready to throw | `face-red` (new) | 7 × 7 / 9 × 7 | Red, white teeth |
| 1.5 to 2, redder | `face-redder` (new) | 9 × 9 / 11 × 9 | Red, teeth, four red stitches of steam on each side |
| Out of breath, `stand` after 1.7 s | `face-cold` (new) | 7 × 7 / 9 × 7 | White with the blue edge, blue lips |

### Things on the field

| Thing | Texture | Size in px | Drawing | Movement |
|---|---|---|---|---|
| Cloth with the room, trees, drifts, border | `sampler-cloth` (new) | 1280 × 720 | Everything that never changes | None, baked once |
| Rug, centred at (640, 394) | `rug-one`, `rug-two` (new) | 276 × 126 | 1 stitch in 8 filled, in the ink of its player | Shown while its player is alone inside; none otherwise |
| Fire | `fire`, `fire-left`, `fire-right`, `fire-high` (last three new) | 66 × 78, high 90 × 108 | Red flame, white heart, dark logs | `fire` and its mirror change every 0.2 s |
| Hole | `hole`, `hole-two` | 100 × 100 | The body in bare cloth, a frayed edge of dark stitches with gaps | None |
| Loose ends | `threads-1` to `threads-3` (new) | 72 × 96 | Three or four short curves in `dark` | Baked, one of the three at each hole; swings 4 degrees |
| The long thread | A `Graphics` object | 4 px wide | One curve from the newest hole to the body that made it | Drawn again in each frame while its player is outside |
| Drawn key | `key-up`, `key-down` (new) | 60 × 48 | A key with a red seam | The two change every 0.15 s |
| Ring that closes | `ring-close-1` to `ring-close-4` (new) | 96 × 96 | A quarter, half, three quarters, full ring in `dark` | One step every 0.0875 s |
| Star | `star` (new) | 90 × 90 | Eight points in `red`, white heart | Shown for 0.5 s |
| Puff, breath | `puff`, `breath` (new) | 72 × 54, 48 × 36 | White cloud with the blue edge | Shown for 0.4 s, moves up by two stitches |
| This one is inside | `inside-one`, `inside-two` | 54 × 54 | The house with a chimney from the border, in the ink of the one inside, on a margin of cloth | Shown while one player is inside, one outside, their centres are closer than 44 px and a wall stands between them. It hangs beside the head, 84 px to the side away from the rival, and moves with the figure; it is still, also with reduced motion |

**Who is on top.** While the sign shows, the body, face, ring of protection and refusal mark of the one inside are drawn above everything of the rival (depth 6.5 over 6).

**The room.** The walls are three stitches (18 px) of `dark`; the two doorways are gaps with a cut end. The floor is bare cloth inside the walls.

**The torn wall.** A hole removes the dark stitches in the shape of the flying body. Two or three stitches at its rim are half crosses, and one of `threads-1` to `threads-3` hangs there until the round ends. The long thread runs from the rim to the foot of the thrown player, lies on the snow while the legs kick, and is drawn in when the player comes back inside. It shows where this player will come from.

**A place for the theme.** The owner's side is being asked whether a picture carries it. The place is kept free of the rug and of every sign, and the cloth stays bare there when the answer is no.

| Part | Where | How it is stitched |
|---|---|---|
| Two coats on pegs | Under the upper wall, x 502 to 574, y 283 to 325 | 5 × 7 stitches each, one long and green, one wide and blue |
| Two mugs on a shelf | Under the upper wall, x 700 to 760, y 289 to 313 | `mug` and `mug-two` (new), 4 × 4 stitches; each throw lifts them by one stitch for 0.15 s |
| Two pairs of slippers | Inside the lower wall, x 502 to 574, y 461 to 473 | 4 × 2 stitches a pair |
| Pencil marks of two growing children | Left wall below the doorway, x 472 to 484, y 346 to 442 | Nine short lines, green on the left and blue on the right, the higher ones closer together |

All four are half crosses, a single diagonal for each stitch. They read lighter than the figures and look flat, because players walk across them. Coats, slippers and marks are part of `sampler-cloth`; the mugs alone are objects. Nothing is ever replaced during a round.

### Border, labels, title and result

- **Border.** Motifs of 7 × 7 stitches, one every 10 stitches, in the order gabled front, heart, key, pine tree, in turn red and blue. In the round it runs along the bottom between y 594 and 630 with motifs of 6 stitches, and at the top it stands left and right of the goal line with three motifs on each side, y 114 to 156. A zigzag of red stitches fills x 6 to 24 and x 1256 to 1274. A motif that a text would touch is left out.
- **Labels.** Every text lies on a plate, as a name tag sewn into a shirt. The labels that stay in place carry a dashed seam of 3 px, 5 px inside the edge, drawn from the texture `label` (new) as a nine-slice: seam `green` or `blue` for a player's label, `dark` for the clock and the goal line. Texts that move have the plate alone.
- **Type.** Bold, `Georgia, 'Noto Serif', 'Hiragino Mincho ProN', 'Noto Serif CJK JP', 'Songti SC', serif`, a new part `fontFamily` of every look. `src/art.js` reads it there, and the other looks hold the value of today's `FONT_FAMILY`. No text is smaller than 28 px, which is 15.2 CSS px on a telephone of 844 × 390. No text is made of stitches.
- **Title.** The border stands on all four sides. The name lies on one label with a red seam, centred at y 144, at most 780 px wide. `addGameName` keeps it in one line and makes the letters smaller, from 120 px down to 28 px at the least. For the long names of `tests/layout-browser.mjs` I expect about 32 px for the English one with 32 characters, 44 px for the Japanese one with 17 and 41 px for the Chinese one with 18. The label takes the width of the name, so a short name has a short label. Green stands left and Blue right of the button row, and one long thread leads from Blue to the last letter of the name.
- **Pause.** A label of cloth, 900 × 420 px, with a dark seam lies over the round, which keeps its full colours.
- **Result.** The room stands in the middle as the round left it, with every hole and thread, in half size (180 × 110 px) between the two players' lines. The winner stands inside on the own rug; the other one is two legs in the snow outside. A draw shows both legs outside and a bare floor. The verdict takes `gainOne` or `gainTwo`, a draw takes `main`. The border is the one of the title.

### Events in stitches

"Effect" names an entry of `EFFECTS` in `src/feel.js`. New is `stamp`: it shows one or two textures at a place for a set time, stands still with reduced motion, and takes `{ textures, milliseconds }`.

| What happens | Event | What the picture does |
|---|---|---|
| Face full | `full` | `face-red`, "LET GO!" |
| Throw | `throw` | The body turns in quarter turns, the long thread runs out behind it, the camera shakes for 160 ms, the mugs jump |
| The body meets the wall | `hole` | The dark stitches there go within one frame, 20 blue and white chips fly, the loose ends appear and swing. For 0.1 s the first picture of the hole is `burst` |
| Landing | `land` | Mound and legs, twelve chips, the thread lies on the snow |
| Both red, one redder | `clash` | Both figures stop for 0.15 s side by side, `ring` (new, 108 × 108 px, red with a white edge) round the redder face, "Redder wins!" over the other one |
| Both red, equal | `clashSame` (new) | `star` between them, "Same!", then both fly |
| Small dash | `push`, `miss` with `small` | `puff` at the feet, "Hold longer!" |
| Dash into a wall | `missWall` (new) | `player-flat`, the wall piece next to it shows six white stitches for 0.2 s, "Use a hole!" |
| Dash at a protected rival | `missSafe` (new) | `puff` on the rival's ring, "Snowed in!" |
| Missed | `missNobody` (new) | `player-tired`, "Missed!" |
| Out of breath | `breathless` | `face-cold` and `breath` |
| Stand after a dash | State `standing` | `ring-close-1` to `-4` in 0.35 s; it is complete when the key works again |
| Holding the key in the snow | `holdInSnow` | The legs stop, `key-up` and `key-down` change beside them |
| Both inside | State, no event | No rug, and the flame bends to one player and to the other, every 0.5 s; upright with reduced motion |
| A warm second | `warm` | The clock grows for 150 ms, and one more stitch of the own ink joins a row under the own label above, up to 60 |
| Last ten seconds | `finale` | `fire-high`, "×2" on a red label, and the zigzag at both sides loses its stitches from top to bottom, one tenth each second |
| End of the round | `over` | 0.7 s of rest on the last picture; the winner's rug stays, and the long thread is pulled tight |

### Order of the build

Every step is for one agent, in at most 30 minutes. The minutes are estimates. Every step ends with `npm run check:quick` and with the test named here, inside `out-you-go/`. A new key enters the lists in `tests/game.mjs` in the same step.

| Step | Minutes | Files | Adds | Exit test | Freeze |
|---|---|---|---|---|---|
| 1. Names and look file | 25 | `src/looks/torn-sampler.js`, `src/looks/index.js`, `src/looks/plain.js`, `slant.js`, `house-lights.js`, `src/look.js`, `src/art.js`, `src/locales.js`, `tests/browser.mjs`, `tests/torn-sampler.test.mjs` | The six inks, roles, text roles, `fontFamily`, tables for the five poses of both; `GAME_LOOK_ID` | `npm test`: every letter has an ink, no table is wider or higher than 16, every pair of the palette tables reaches its limit. `npm run check:look -- --short torn-sampler` | Must |
| 2. Cloth, walls, rug, fire | 25 | `src/looks/torn-sampler.js`, `src/art.js`, `src/scenes/play-scene.js` | `sampler-cloth`, `rug-one`, `rug-two`, `fire`, the snow with its edge | A browser test reads the pixels: beside each drift there is `blue` on the left and below; the rug of the one alone inside is visible and no rug otherwise | Must |
| 3. Faces and poses | 30 | `src/looks/torn-sampler.js`, `src/art.js`, `src/person.js` | `face-warm`, `face-red`, `face-redder`, `face-cold`, `player-walk`, `player-run-up`, `player-dash-diagonal`, `player-snow-kick` | A test sets heat 0, 0.5, 1, 1.6 and a lost breath and reads five different texture keys; the angle of a body is always a multiple of 90 degrees | Must |
| 4. Torn wall and thread | 25 | `src/art.js`, `src/looks/torn-sampler.js`, `src/scenes/play-scene.js` | `hole`, `hole-two`, `threads-1` to `-3`, the long thread | After a throw one hole and one thread object exist, the end of the long thread lies within 30 px of the thrown body, and the thread is gone when the player is inside | Must |
| 5. Labels, title, result | 30 | `src/art.js`, `src/scenes/title-scene.js`, `over-scene.js`, `pause-scene.js`, `play-scene.js` | `label`, the border, the room in half size | `npm run check:layout` , which also draws the long names in three languages: nothing overlaps, no text is below 28 px; `npm run check:look` | Must; the half-size room can go |
| 6. Reasons, first part | 25 | `src/events.js`, `src/feel.js`, `src/scenes/play-scene.js`, `src/art.js`, `tests/events.test.mjs` | `stamp`, `clashSame`, `missSafe`, `missWall`; `ring`, `star`, `puff`, `ring-close-1` to `-4`, `player-flat` | `tests/events.test.mjs`: every event has a sound and a picture. A round with fixed states reads the right key for rows 1, 2, 4, 6 and 9 | Must for `ring`, `star` and `puff` |
| 7. Reasons, second part | 25 | The same as step 6, and `src/person.js` | `missNobody`; `breath`, `key-up`, `key-down`, `fire-left`, `fire-right`, `fire-high` | The same for rows 7, 8, 10 and 11 | Can go, from the end: bending fire, breath |
| 8. The theme in the room | 15 | `src/looks/torn-sampler.js`, `src/art.js`, `src/scenes/play-scene.js`, `src/feel.js` | Coats, slippers, marks, `mug`, `mug-two` | The box of no part meets a doorway or the fire; each mug is back in its place 0.2 s after a throw | Only with a yes of the owner's side |

Steps 1 to 6 come to 160 minutes, and all eight to 200. All of them change `src/art.js`, so they run one after the other.

**Frame time.** All textures are drawn once, in `createTextures` during the boot scene. `sampler-cloth` holds the cloth, the walls, the snow, the trees and the border, so a frame draws it as one image. No frame draws a stitch. A frame draws at most: the cloth, one rug, the fire, two images for each hole, both bodies and faces, the signs, and one curve for each player who is outside. Step 2 adds `tests/look-frame-time.mjs`: one round of the bots with the seed 1, once with `?look=plain` and once with `torn-sampler`, and the mean time of a step with drawing. The limit is 2 ms more than `plain` on the same machine. Boot stays below 1 second more than `plain`.

### What only people can settle

Whether white with a blue edge reads as snow and cold, whether Blue and the dark wall stay apart in a quick fight, whether whole-stitch movement feels good at 230 px a second, whether the stitches read from the back of a room, and whether the form alone makes somebody name the theme.

## For the engineer, wave 1

"M" is Must for wave 1. The owner of a text file changes its words; the engineer changes the rest. Every row ends with `npm run check:quick`. The build holds rule 3 alone, and `tests/measure-rounds.mjs` measures it.

| | Change | File and place | Exit test |
|---|---|---|---|
| 1 M | Rule 3, longest hold at the touch. A full dash that touches a rival in the state `foot` or `pushed` with `runUpSeconds` at 0.7 or more, and longer than `dash.runUpSeconds`: the rival throws. The dashing one flies against the own direction, the rival stands for `dash.standAfterHitSeconds`, `runUpSeconds` goes to 0. The event `clash` carries `winner` and `holds`, the two numbers | `resolveHits` in `src/rules.js`. No new number: it uses `runUp.fullSeconds` and `dash.standAfterHitSeconds` of `src/tuning.js` | Unit test: holds of 1.2 and 0.9 s, the shorter lets go first by 0, 35, 60 and 100 ms at 70 px: the longer one throws each time, and also when it never lets go. The probe of defect D-1 gives the same |
| 2 M | Rule 4, a wall protects | `resolveHits`: no hit when `crossedWall` between the two finds a wall away from every opening by more than `opening.halfWidth` | Unit test: from y 240 outside against y 288 inside nothing happens; through a doorway the hit counts |
| 3 M | Rule 6, the tenths decide | `leaderOf` in `src/rules.js` | 28.80 against 27.85 has a winner; 28.7 against 27.8 is a draw |
| 4 M | "Same!" counts for nobody | The count `throws` in `resolveHits` | After "Same!" both counts are unchanged |
| 5 M | Two counters: full clashes lost since the own last throw, and in a row the lessons of "What a player is told, and when" in that order | `src/rules.js` (`clashesLostInARow`), `src/lessons.js`; `hold` is done with `allThrows > 0` | Unit test: a player who never wins a clash reads `longer` after the first loss and `aside` after the second one, with 0 of warmth. A round of a player who lets go at 0.72 s against "Act" shows both |
| 6 M | Signs: "RED!" at 0.7 s, "LET GO!" at 1.4 s, the two holds after a clash | A new event `lastBreath` in `stepOnFoot`, a new number `runUp.lastBreathSeconds: 0.3`, `report` in `src/scenes/play-scene.js`, `src/events.js` | `tests/events.test.mjs`; in a round with fixed keys the winner's number is always the larger one |
| 7 M | Steam by length of the hold | `heatOf` in `src/person.js`; steps of 0.25 s from 0.7 s on. In step 3 of the look build `face-redder` gets one, two and three puffs | Holds of 0.8, 1.0, 1.25 and 1.5 s read four different pictures |
| 8 M | A walk against a wall | A new event `blocked` after 0.5 s of steering in which the figure moved less than 2 px at a wall away from every opening, again after 3 s; `player.blockedSeconds: 0.5` in `src/tuning.js`; openings blink twice, or stand out for 1 s with reduced motion | From the start, down to y 378 and then straight on: "Use a gap!" within 0.6 s of the stop |
| 9 M | Texts of the table below | `src/locales.js`, `src/scenes/title-scene.js` (`goalShort` outside the `__SESSION_BUILD__` condition), `src/scenes/over-scene.js` | `npm run check:layout`; the session build shows `goalShort` on the opening screen; no listed theme word anywhere |
| 10 M | "Act" lets go as soon as its dash would hit, in two cases. From 0.7 s of hold on: when the rival holds nothing, or seems to hold shorter than "Act". From 1.4 s on: in every case. A rival without a run-up counts as the shorter hold, because a player who sees an unprepared rival has no reason to wait. "Aside" builds on it, and also steps aside when it gets up from the snow in front of a rival who already holds | `src/bots.js` | `node tests/measure-rounds.mjs`: N2 at 92% or more and E2 at 120 or more for both bots. "Numbers of the build" is filled again |

| Key | English | Japanese, draft | Simplified Chinese, draft |
|---|---|---|---|
| `goalShort`, new | Be alone inside. Most warmth wins! | 中でひとりになれ。ぬくもりが多いほうの勝ち！ | 独自待在里面，暖意多的一方获胜！ |
| `goalDuo` | Be ALONE INSIDE to get warm! Most warmth wins.<br>Last 10 seconds count double. A lead under 1.0 is a draw. | 中でひとりになって暖まれ！ ぬくもりが多いほうの勝ち。<br>最後の10秒は2倍。差が1.0未満なら引き分け。 | 独自待在里面取暖！暖意多的一方获胜。<br>最后10秒加倍，差距不到1.0算平局。 |
| `tagline`, outside the build for people only | Throw the other one out! | 相手を放り出せ！ | 把对方扔出去！ |
| `lessonHold` | Hold {{control}} until your face<br>is RED. Let go TOWARDS the other! | 顔が赤くなるまで {{control}} を長押し。<br>相手に向かって放せ！ | 按住{{control}}，直到脸变红。<br>朝着对方松开！ |
| `lessonLonger` | Both red?<br>The longer hold throws! | どちらも赤い？<br>長くためたほうが投げ飛ばす！ | 两个人都红了？<br>按得更久的一方扔出对方！ |
| `lessonAside`, new | Thrown again? Step ASIDE<br>of the dash, then hit back! | また飛ばされた？<br>横によけて、やり返せ！ | 又被扔出去了？<br>往旁边躲开，再撞回去！ |
| `lessonWarm` | {{control}}: go inside. Your warmth<br>grows while you are ALONE! | {{control}}: 中へ入れ。<br>ひとりの間だけぬくもりが増える！ | {{control}}：走到里面。<br>只有独自一人时暖意才增加！ |
| `signFull` | RED! | 赤い！ | 红了！ |
| `signLastBreath`, new | LET GO! | 放せ！ | 松开！ |
| `signHolds`, in place of `signRedder` | {{longer}} beats {{shorter}} | {{longer}} が {{shorter}} に勝ち | {{longer}} 胜过 {{shorter}} |
| `signLonger`, new | Longer hold! | 長くためた！ | 按得更久！ |
| `missWall`, also for the walk | Use a gap! | すき間を通れ！ | 从缺口走！ |
| `resultPlayer` | {{name}}   Warmth {{seconds}}   Threw out ×{{throws}} | {{name}}   ぬくもり {{seconds}}   放り出し ×{{throws}} | {{name}}   暖意 {{seconds}}   扔出 ×{{throws}} |
| `resultTie` | A draw: less than 1.0 apart | 引き分け: 差は1.0未満 | 平局：差距不到1.0 |
| `again` | Press Space or Enter, or tap, to play again | スペースか Enter、またはタップでもう一度 | 按空格键或 Enter 键，或点击屏幕，再来一局 |

`writer-localizer` checks length and wording. The words of this table count wherever the look direction still quotes other ones, such as at `clash` in "Events in stitches".

## Scope for the 48 hours

An addition to the rules works on the throw or on the hole. Its entry says on which one, and what would be funny to watch.

**Must**
- The complete loop: start with two people, a round of 60 seconds, the result, a restart by either player.
- The room with two doorways and the fire; run-up with the red face; full throw and small dash; holes in the shape of a body; the snow with digging; the double seconds at the end.
- A warm clock on each figure and in the strip above; the goal line, also in its short form on the opening screen; the five lessons with "Hold" at the start.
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
Empty since hour 7:05. A session in the owner's place decided it: "Cut A, the extras: Cut it." No person answered.

**Cut first, from the top:** the slow motion, the snowman, the picture of its own for the small dash.

## Three ways to carry the theme without saying it

None of three agent readers named the theme from the rule alone; they said warmth, king of the hill and survival. All three proposals are Should. The picture is built, step 8 of the look direction: the owner's side gave no answer at hour 2:28, and the lead's advice counts. Three new readers get the text of the game with it.

| | Proposal | Why it could help (hypothesis) |
|---|---|---|
| Picture | Inside hang two coats, two mugs and two pairs of slippers in green and blue, with pencil marks of two growing children on the door post. A throw makes the mugs jump, and nothing is ever replaced | The room belongs to both of them, so the fight is about a place where people live |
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
| The loser of a clash names the reason | Needs people: after the first lost clash, what does the player say? The right answer is "held shorter" |
| A player who is late with every hold and never steps aside | Wins 32.7% of rounds against "Act" when 0.15 s late and 2.9% when 0.3 s late, by the bots of the build. Whether the lesson `aside` changes what people do is open |
| When people let go of a full run-up | Decides how much the step aside is worth. On the film: does a player with a red face let go at once at a rival who holds nothing, or wait? |
| A throw without letting go, when a dash runs into the longer hold | Whether people take it as fair and funny is open |
| Call D under rule 3 | Its window and gain are not measured |
| For the owner's hands | When both hold, do you wait one moment longer because it is a dare, or do you step aside? |

## When a press gives nothing

Card G-40. Every row has a sign of its own, and the sign shows each time during the whole round. The shares come from the agent model with 1000 rounds for each player type, all against "Act" (`docs/ggj-2027/practice-6-2026-12-29/kickoff/models/longer-checks/reasons-dig08.txt`). The engineer replaces them with the counts of the build's bots. Shares are of all dashes of that player, unless the cell says otherwise.

- **"Act"**: the bot that holds for at least 1.2 seconds and releases on a line that meets the rival. 15.2 dashes a round, 54.7% of them throw.
- **Presser**: steers like "Act" and presses 7.5 times a second. 80.5 dashes a round.
- **Holder**: stands still, holds until the run-up is full, releases. 34.8 dashes a round, 0.9% of them throw.

When two reasons are true at once, the higher row shows its sign.

| | Reason | Sign on the screen | "Act" | Presser | Holder |
|---|---|---|---|---|---|
| 1 | The rival's hold was longer, and the rival dashes or still holds | Both red faces stop for 0.15 s side by side, the one with the longer hold in a ring; over the thrown one the two holds, "1.42 beats 1.18" | 30.5% | none | 25.1% |
| 2 | Two full run-ups of equal length | Both fly, one star between them: "Same!" | 12.2% | none | none |
| 3 | A small dash meets a full one | The small one is swept along; the words of row 5 over its player | none | 5.6% | none |
| 4 | The rival cannot be hit | In the snow: the dash passes over two kicking legs, "Still in the snow!". Protected: a white outline of snow on the rival for the 0.6 seconds, and the dash leaves a white puff on it, "Snowed in!" | none | none | 0.2% (snow) |
| 5 | The run-up was too short (every small dash, hit or miss) | A pale face and a small puff of dust: "Hold longer!" | none | 93.2%, of which 2.6% push the rival | none |
| 6 | A wall was in the way | The figure is flat against the wall for the rest of the dash, and the wall shakes: "Use a gap!" | 1.2% | 1.1% | 40.1% |
| 7 | Missed: a full dash with nobody in reach | A stumble with the hands on the knees: "Missed!" | 1.3% | none | 33.7% |
| 8 | Out of breath, 1.7 seconds after the press | The face turns from red to white with blue lips and a cloud of breath: "Out of breath!" | 1.6 a round, 9.5% of all run-ups | none | none |
| 9 | Standing after a dash | The figure bends over, hands on its knees, with a ring that closes in 0.35 seconds; a key held then starts the run-up when the ring is closed | no press | 342 presses a round, 76% of all | 34.9 presses a round |
| 10 | Holding the key in the snow | The legs stop kicking, and the drawn key goes up and down: "Press, press!" | does not occur | does not occur | does not occur |
| 11 | Both are inside, or nobody is, so no clock runs | Both clocks on the figures turn grey with a pause sign; with two inside, the fire bends from one to the other | both 4.0 s and nobody 5.2 s a round | both 4.9 s, nobody 1.2 s | both 2.3 s, nobody 1.7 s |

Row 1 is the reason that a good player meets most often, so its sign comes before the others in the build. For "Presser" the rows 3, 5 and 6 add up to 99.9%, by rounding. A press while the figure is pushed or flies counts in row 9. A press that belongs to the digging and is let go early (rule 5) shows the mark of a refused press, the ring with a bar, with its sound.

## The three longer checks

Agent model, 60 steps a second, the seats exchanged on every second round. Nobody has played. Folder: `docs/ggj-2027/practice-6-2026-12-29/kickoff/models/longer-checks/`, with `dig=0.08`.

"Digging speed, and the number taken" and "Stepping aside, a plan stronger than "Act"" come from the model of the kickoff with its own players. In it "Act" holds for at least 1.2 seconds, and a player who still holds can be thrown by a shorter hold. The values of the game as built stand under "Numbers of the build".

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

A player who steps sideways 0.3 seconds after the rival's face turns red, lets the dash go past and then takes the own run-up wins more rounds than "Act", in the model of the kickoff and in the build (69.9 to 27.9). The gate of the kickoff holds with this plan in the place of "Act", measured with the model of the kickoff:

| | Aside from the red face, both players | Limit |
|---|---|---|
| Against "Wait" | 100 / 0 | Kept |
| Against itself | 50.2 / 47.3, 15.3 throws a round, 29.2 warm seconds for each | |
| "Stay behind" against it | 2.5 / 95.5 | Kept |
| Six rows by the clock against it, plan (b) | Highest 11.0 (2.2 s) | Kept |
| N2 / E2 | 99.9% / 188 of 1000 | Kept |
| Six other plans against it, small dashes and longer run-ups among them | Highest 20.0 / 80.0 | |

So a red face asks a real question: step aside, or hold longer. The second bot of the build plays this plan.

### Who wins when both are red

**Longest hold at the touch** is the rule of the game (rule 3). The table compares it with two other rules, in a trial of 29 December 2026 at hour 2:44. **It was measured with the bots of that trial**: each rule has an "Act" of its own, whose hold stands in the first row, and an "Aside" that builds on it. The table shows what separates the rules. N2, E2, throws, warmth and "Aside" against "Act" of the present game stand under "Numbers of the build", measured with the bots of the build; the conditions have not been measured with those. 200 rounds for the conditions, 1000 for each pair. Automated engineering evidence; nobody has played.

| Bots of the trial | Longer hold, only when both dash | **Longest hold at the touch** | First to let go |
|---|---|---|---|
| Hold of the trial's "Act" | 1.2 s | 1.4 s, and lets go earlier only when it seems to hold longer | 0.71 s |
| "Aside" against itself: condition 2 / 3 / 4 | 96.6% / 8.0 of 48.3 / 24.5 | **98.0% / 9.0 of 49.0 / 9.5** | 98.3% / 11.5 of 49.1 / 7.0 |
| Condition 1, "Act" against "Wait" | 100 / 0 | **100 / 0** | 99.5 / 0.5 |
| Condition 2, winners of waiting / acting | 27.0 / 94.1% | **27.0 / 96.1%** | 27.0 / 99.5% |
| Condition 3, "Stay behind" against the limit | 17.0 / 47.0 | **22.5 / 48.0** | 15.5 / 49.8 |
| Condition 4, highest of eight rows by the clock | 31.0 | **17.5** | 12.0 |
| "Act" against a small dash at once | 85.5 / 13.5 | **99.5 / 0.5** | 60.0 / 39.0 |
| Rounds in which one player makes every throw | 0.2% | **0.3%** | 33.7% |
| Two red faces wait for each other: mean / longest | 0.28 / 1.02 s | **0.51 / 1.02 s** | 0.29 / 1.02 s |

"First to let go" also misses the limit of E2: 67 of 1000 rounds of the trial's "Act" against itself, where 120 are asked.

The share of clashes that the longer hold wins, for two figures that face each other 60 to 230 pixels apart with holds that differ by 0.05 to 0.4 s, 4000 clashes of the same trial. The hold is taken at the release:

| Time between the two releases | 0 | 50 | 100 | 150 | 200 | 250 ms |
|---|---|---|---|---|---|---|
| Longer hold, only when both dash | 100% | 95.2% | 86.5% | 76.2% | 64.3% | 57.8% |
| **Longest hold at the touch** | **100%** | **100%** | **100%** | **98.2%** | **94.7%** | **89.8%** |
| First to let go | 0%, both fly | 51.4% | 49.6% | 50.1% | 48.6% | 48.9% |

In the clashes that remain, the other player went on holding after the first release and had the longest hold at the touch. The two numbers of the sign show exactly these holds, so sign and winner always agree.

### The player who finds no answer

This player starts every hold later than the rival, an "Act" in time. The values are those of the two tables under "Stepping aside, in the build", with the bots of the build.

- **0.15 s late:** wins 32.7% of rounds with the plan of the rival, and 67.6% with the step aside.
- **0.3 s late:** wins 2.9% with the plan of the rival, and 50.4% with the step aside.
- **Where the help ends:** it depends on when the rival lets go. The player who is 0.3 s late gains by the step aside against all four kinds of "Act" in the second table. The one who is 0.15 s late gains against the "Act" of the build and against one who never lets go early. Against an "Act" who lets go early only at a rival who holds, both plans of this player win about equally often (60.0 and 56.3%, inside the margin), and against one who does so only when both are red, the longer hold wins more (59.3 and 46.0%).

**The lesson `aside` comes after two lost clashes.** The first loss brings `longer`, so a player tries the longer hold before the step aside. Every own throw sets the counter back to zero, so the lesson reaches only a player whose holds have lost twice without a throw in between. I expect the late player among them; whether people who read it are helped is open. The lesson stands on the screen when this player gets up, which is the moment where the step gains most: without the step at getting up "Aside" against "Act" is even (49.0 to 47.7%).

The rule gives the thrown player no head start and keeps the protection at 0.6 s. This rests on the trial of hour 2:44 with the bots of that trial, 200 rounds each, and has not been measured with the bots of the build. A run-up that began 0.1 to 0.3 s ahead after the snow did not help the late "Act" of the trial beyond 2 points of rounds won, and at 0.2 s the step aside lost its lead. A protection of 0.9 or 1.2 s changed the result of the late player by at most half a point.

### The window of a call (G-21)

The called player answers after a delay, the uncalled one watches the fire until the rival's dash is over. A cell of the model names the last delay in steps of half a second at which the call still wins 10 points more rounds; the shorter of rule and model is the window.

| Danger, and the call | Seen from | Last press by the rule | Window in the model | Window |
|---|---|---|---|---|
| A. The thrown one digs behind the watcher: "Green, behind you!" | The two legs in the snow | 0.85 s of digging and 0.7 s of run-up: 1.5 s | Step aside: 2.0 s. Own run-up: 0.5 s | **1.5 s to step aside, 0.5 s for an own run-up** |
| B. The thrown one stands up | The snow flies off | 0.7 s | Step aside: 1.0 s. Own run-up: none | 0.7 s |
| C. The rival's face turns red while the player only walks: "Green, step aside!" | The first red | 0.7 s; 1.2 s against "Act" | Step aside: 1.5 s | 0.7 s |
| D. Both hold and the rival's face has more steam: "Green, step aside!" | The second face turns red | 1.0 s at most, until the rival's breath is gone | Not measured with rule 3 | Open |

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
- **An answered danger looks different from one that passed.** Answered: the rival shoots past, "Missed!", and stumbles, and the called one turns round. Passed by itself: the rival's face goes white, "Out of breath!".
- The game's own sound goes quiet from the landing in the snow until the figure stands up, so that the room can be heard.

### What a call gives and what it tells (G-24)

| Danger | The called player gains | The rival loses or learns | The act left to the rival |
|---|---|---|---|
| A | Up to 83 more rounds of 100 in the model, by stepping aside | The surprise; hears that the watcher is awake | Holds up to 1.0 second longer, or walks in through another hole |
| B | About 17 more rounds of 100, by stepping aside | The same | The same |
| C | Up to 46 more rounds of 100 | The dash goes past, and a stand of 0.35 seconds follows | Does not let go, and walks on with the red face |
| D | Leaves the line of a clash that the longer hold would win; the gain is not measured | The throw; the breath runs out soon | Dashes at once, before the step is done |
| The fire flares up | Both hear the same call | Both hear it | Both |

A to D each help one player and cost the other one, and the maker of the plan always has an act left. Both players meet A and B equally often (10.0 and 9.9 a round); C and D were not counted for each player.

Every call begins with the name of the figure, which is the colour of its thread: **Green** for player 1 and **Blue** for player 2. Red stays free for the face, where it means "ready to throw", and a white face means "out of breath".

The windows and gains of A to C come from the model of the kickoff, in which a player who still holds can be thrown by a shorter hold.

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

| | "Act" against "Act" | "Aside" against "Aside" | Limit |
|---|---|---|---|
| N2, rounds with a new hole by second 15 | 100.0% | 100.0% | 92%: kept |
| New holes in a round | 8.6 | 8.7 | |
| Throws in a round | 18.7 | 13.8 | |
| Throws after which one player alone flew | 17.9 | 13.7 | |
| Of these on the result, the thrown one stood inside | 12.2 | 11.3 | |
| Decided rounds in which the loser has the higher "Threw out" | 10.5% of 960 | 15.1% of 945 | |
| Warm seconds, player 1 / player 2 | 28.8 / 30.7 | 30.8 / 29.9 | |
| Rounds won, player 1 / player 2 / draw | 44.6 / 51.4 / 4.0% | 48.8 / 45.7 / 5.5% | |
| E2, rounds turned by a press in the last ten seconds | 175 of 1000 | 204 of 1000 | 120: kept |
| First throw, player 1 / player 2 / both at once | 51.7 / 47.5 / 0.8% | 50.6 / 48.6 / 0.8% | |
| The first four throws by one player | 35.9% of rounds | 15.5% of rounds | |

E2 counts a round in which the leader at the start of the last ten seconds does not win, and in which that leader wins when the other player presses nothing in these ten seconds.

The two seats are equal within the margin: in 16000 further rounds of "Act" against "Act" with other seeds player 2 won 0.8 points more, with a margin of 1.5 points. Player 2 had 0.5 warm seconds more, margin 0.4, for a cause that nobody has examined. The seeds of every measurement come in whole groups of four, in which each pair of hands plays from both seats.

### Stepping aside, in the build

One player against an "Act" in time, 1000 rounds each, the seats exchanged on every second round. A late player starts every hold later by the time given.

| | "Aside" | "Act" 0.15 s late | "Aside" 0.15 s late | "Act" 0.3 s late | "Aside" 0.3 s late |
|---|---|---|---|---|---|
| Rounds won / lost | 69.9 / 27.9% | 32.7 / 64.7% | 67.6 / 29.1% | 2.9 / 96.5% | 50.4 / 46.7% |
| Throws after which one player alone flew, own / against | 10.9 / 5.6 | 8.3 / 9.8 | 11.5 / 5.3 | 5.1 / 13.7 | 8.9 / 6.8 |

"Aside" also steps to the side when it gets up from the snow in front of a rival who already holds. Without this step it reads 49.0 to 47.7% against "Act".

The lead depends on how "Act" uses "lets go earlier only when it seems to hold longer". The bot of the build counts a rival without a run-up as the shorter hold. Its row repeats the 1000 rounds of the table above; the other rows have 400 rounds each, with a margin of about 5 points for each share. All cells read won / lost against the "Act" of the row:

| "Act" lets go before 1.4 s | "Aside" | "Act" 0.15 s late | "Aside" 0.15 s late | "Act" 0.3 s late | "Aside" 0.3 s late |
|---|---|---|---|---|---|
| Against any rival who seems to hold shorter or holds nothing, the build | 69.9 / 27.9% | 32.7 / 64.7% | 67.6 / 29.1% | 2.9 / 96.5% | 50.4 / 46.7% |
| Only against a rival who holds | 46.0 / 50.5% | 60.0 / 38.3% | 56.3 / 41.3% | 17.8 / 79.5% | 50.8 / 47.8% |
| Only when the rival's face is red too | 49.5 / 47.8% | 59.3 / 37.3% | 46.0 / 51.5% | 14.3 / 83.5% | 42.0 / 56.3% |
| Never | 87.8 / 10.5% | 14.3 / 83.3% | 87.8 / 11.0% | 3.5 / 96.0% | 79.5 / 17.0% |

### What a dash gave, in the build

| Result of a dash | "Act", 15.1 dashes a round | "Aside", 12.8 dashes a round |
|---|---|---|
| Throws the rival | 55.0% | 53.5% |
| The rival's run-up was longer | 23.3% | 7.1% |
| Two run-ups of equal length | 2.8% | 0.3% |
| Missed | 8.2% | 23.0% |
| A wall was in the way | 10.6% | 16.1% |
| Out of breath, for each player and round | 4.9 times | 5.7 times |
| No clock runs: both inside / nobody inside | 5.3 s / 3.9 s | 6.3 s / 2.0 s |

### A player who stands where the round begins and presses

200 rounds against "Act", 7.5 presses a second, 450 presses a round. 4.2% of the presses gave something: 14.9 dug in the snow, 1.7 hit the rival and 2.2 carried the player inside. No round passed without such a press. The player won no round, with 0.0 warm seconds against 65.6.

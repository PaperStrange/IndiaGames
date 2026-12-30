# The look of Open After Ten, version 0.4.0

The direction behind version 0.3.0, with its reasons, is `docs/look-study-2026-12-30/README.md` on branch `checkpoint/look-study-shop-2026-12-30`. **Where the two differ, this file counts.** Every figure is an agent measurement or a calculation, and "I expect" marks an opinion of the `art-director`. Whether the picture attracts is decided by the owner's eye.

On 30 December 2026 the owner saw version 0.3.0 and answered "Better, not enough". Three points were named as missing: "People look flat", "Colours and light", "No motion or life". Each has a part below: 1, 2 and 3. The rules C1 to C9 of the street follow after them in their final form.

## The stance

The street has been switched off, and every person in it is a lamp that is running out. People have no colour of their own: they wear the colour of the fruit that they are fed. This holds in all three looks.

## How to read the rules

- **Pixels** are pixels of the game, 1280 × 720. "Seat" is the x of a place: 400, 720, 1040; the shelf stands at 150. "Lightness" is CIELAB L* from 0 to 100, "chroma" is CIELAB chroma.
- **[first]** marks what a row draws before anything else. **[may leave]** marks what a row leaves out when its time ends. A rule without a mark comes between the two.
- **A changed pixel** differs by 8 or more in one channel. **A changed tile** is a square of 16 × 16 pixels with 8 changed pixels or more. **An area that moves** is a connected group of 4 changed tiles or more, corners included. A person with patch and part makes one area, and a single footlight makes none.
- **The clock.** Phaser's `TweenManager` reads `Date.now()`, so a tween stands almost still while a check steps the game. Every motion of 0.4.0 is a function of the scene's own time: the sum of `delta`, counted in `update` before every early return. A check then steps 1/60 second at a time and reads exact moments. An old tween moves over to that time when a rule below gives it a number.
- **"Read at rest"**: the check plays with reduced motion, where nothing moves, and reads one picture. All rules of C1 to C9 are read at rest.
- **"Read in motion"**: the check steps the game without reduced motion and reads the canvas every 4 steps (67 ms).

## Who draws what

| Row | Files | Its rules | First | May leave |
|---|---|---|---|---|
| A, people | `src/people.js`, `src/art.js` | P1 to P9 | P1, P2, P3, P5, and of P7 `setAct`, `setSunk`, `hop`, `squint`, `served`, `lost` | P9, then the habits of the four strangers in P4 |
| B, looks | `src/looks/`, `src/look.js` | L1 to L8 | the inputs of the ground for C, L1, L2, L3 with both ink tables, L4 and L5 | L7, then the stripes and slats of L4 and the drawn house lines of L5 |
| C, motion | `src/feel.js`, `src/motion.js`, `src/events.js`, `src/scenes/`, `src/morning.js` | M1 to M7, F1 to F12 | M1, M2, F1, F3, F4, F6 | M5, M6, F12, F10 |

**What A hands to C.** `addNeighbourFigure` returns a figure with three new functions. C calls them, A draws what they show.

- `figure.setRest({ seconds, gaze, isStill })` once a frame. `seconds` is the time of the scene, `gaze` is `'left'`, `'right'` or `'down'`, `isStill` is reduced motion.
- `figure.setAct(name, share)`, with `name` one of `'none'`, `'hop'`, `'flinch'`, `'squint'`, `'served'`, `'lost'`, and `share` the elapsed part from 0 to 1.
- `figure.setSunk(pixels)` lowers the figure behind the counter and crops it at the counter's upper edge.

Until A has pushed them, C works on F1, F6, F8, F9 and M2 to M4, which use none of the three.

**What B hands to A and C.** A look has two new parts: `personStyle`, which `art.js` reads when it makes the textures (L4, L5), and the value `isSearched`, which the ground of `play` receives (F5). In the first 20 minutes B pushes the inputs of the ground: `seconds`, for each light `outerShare`, `innerGrowth` and `isFullInk`, plus `poolGrowth`, `lossColumns`, `windowInks` and `footlightPhase`. B draws them, C sets them.

## 1. People

**What 0.3.0 lacks, read from the code and from screenshots.** Clothes and skin use the same steps of light (`p` equals `b`, `q` equals `m` in `LETTERS`), so a body is one large shape. No neighbour has a hand of flesh. A person is one image that never moves. Arriving and leaving people are drawn over the wood of the counter.

### P1. Four parts that move [first]

A person is built from separate textures made at the start: the body with what stands behind the head, the head with its hat and face, one living hand, and one small part for the habit. The arm, the machine part and the ring stay as they are.

- The head comes in six states for each light: waiting with the eyes to the left, to the right and down, blinking, worried, served.
- The head stands on a neck that is drawn 16 longer than what shows, so a head that rises by 12 opens no gap.
- Program: at each seat a visible person has 4 images or more beside arm, part, ring and wanted fruit. With the head at 12 above its place, no pixel of the wall shows between head and body.

### P2. A hand on the counter [first]

- The living hand rests on the counter's edge at seat − 132 to seat − 76, y 448 to 476: four fingers and a thumb in blocks of 4, the navy edge of 4, three tones or more with light on it, and a cuff in the pattern of P3.
- A second pose, the raised hand, stands at seat − 132 to seat − 84, y 356 to 412. In `squint` it stands at seat − 112 to seat − 64, y 308 to 364.
- Program: the hand has 800 pixels or more in view, shares no pixel with the knife, the roof box or another seat, and its second and third tone cover 10% or more each.

### P3. Clothes that differ from skin [first]

Each garment carries a pattern in blocks of 8 from steps that exist. On the lit side the pattern pairs step 1 with step 3, on the shade side `personShade` with `personDeep`. It stays one block away from the outline, so the 3 to 1 on the navy edge holds.

| Person | Pattern of the garment |
|---|---|
| Wenna | an apron with a checked bib and two straps |
| Osric | upright stripes and a row of five buttons |
| Mirrin | two pockets with flaps, a tool in one of them |
| Lorcan | two wide lapels in the shape of a V, diamonds below |
| `stranger-0` | slanted streaks of rain on the cape |
| `stranger-1` | a zigzag of knitting |
| `stranger-2` | three large buttons on a coat with a belt |
| `stranger-3` | level stripes, one scarf end |

- Program, on the body alone below the chin with light on it: the second tone of the pattern covers 20% to 40%, and it differs from the tone around it by 8 steps of lightness or more. The patterns of no two people overlap by more than 0.5 (shared pixels divided by all pixels of both). 90% of the body takes 5 to 8 colours.
- **The budget of one person**: 8 colours at most beside navy and cream, 5 to 6 on the face, one sign, one mark, one pattern, one hand, one habit. Nothing else is added. The faces and the cut fruit stay the two careful drawings of the game (card A-2).

### P4. One habit for each person

The habit is one image of 64 × 64 or less that is swapped or moved, or one more pose. It repeats with the period in the table.

| Person | Habit | Period |
|---|---|---|
| Wenna | her hand pushes forward by 8 and back, twice, and three specks of flour, 4 × 4, drop 24 from her cheek | 4.1 s |
| Osric | the needle of the dial on his cap jumps between two places | 1.0 s |
| Mirrin | the gear on her rack turns by half a tooth | 1.4 s |
| Lorcan | he lifts his chin by 8 for 600 ms, and the painted star shows a spark of 24 × 24 for 200 ms | 5.3 s |
| `stranger-0` | a drop of 4 × 8 leaves the tip of the hood and travels 56 down | 1.7 s |
| `stranger-1` | the cat's tail swings to its other side, and every third time the cat closes its eyes | 1.8 s |
| `stranger-2` | the tuft of hair takes its second shape | 0.8 s |
| `stranger-3` | four taps of the fingers, 4 high, 120 ms apart | 3.7 s |

Order of drawing: Wenna, Osric, Mirrin, Lorcan, `stranger-1`, `stranger-2`, `stranger-0`, `stranger-3`. Program: over 12 seconds each person shows a change inside the box of the habit while the head stands still, and the time between two repeats is the period ± 50 ms.

### P5. Breath, blink and eyes [first]

- **Breath.** The head rises by 4 and sinks again, and the body grows by 4 at its upper edge while its foot stays on the counter. Half a period up, half a period down.

| | Wenna | Osric | Mirrin | Lorcan | `stranger-0` | `-1` | `-2` | `-3` |
|---|---|---|---|---|---|---|---|---|
| Period, seconds | 2.6 | 3.4 | 2.2 | 3.0 | 2.8 | 3.8 | 2.0 | 3.2 |
| Start, seconds | 0 | 0.37 | 0.74 | 1.11 | 1.48 | 1.85 | 2.22 | 2.59 |

- Three people never move in step. Calculated over 20 seconds: at most 18% of the steps of one person lie within 50 ms of a step of another. Limit: 35%.
- **Blink.** Both eyes close for 120 ms. The time between two blinks is 1.7 times the breath period of that person.
- **Eyes.** The pupils look at the knife: to the left or right when it stands at another place, down when it stands before this person. They change within 100 ms after a turn. On the title both people look at the start line, and Osric looks at his ear for 0.8 seconds every 5 seconds.
- Program: the y of each head in steps of 1/60 second gives period, distance and start; the box of the eyes gives the blink; the centre of the navy inside each eye lies 4 or more to the left, right or below its place in the other states.

### P6. The light runs low

| Blocks left | What the person does |
|---|---|
| 5 to 8 | rests as in P5 |
| 3 or 4 | the breath takes 0.7 of its period, and every 1.5 seconds the eyes look at the own part for 400 ms |
| 1 or 2 | the worried face; the head shakes by 4 to each side, one step every 125 ms; the hand holds the edge of the counter, 8 nearer to the body |
| 0 | F4 |

Program: at 6, 4 and 2 blocks the head's path over 3 seconds has three different descriptions, in period or in direction.

### P7. The acts

**[first]**: `setAct`, `setSunk`, `hop`, `squint`, `served` and `lost`.

| Act | Pose | Time and distance |
|---|---|---|
| `hop`, after a clean cut that leaves cuts to do | the head jumps | 8 up, back after 160 ms |
| `flinch`, after a dull cut | eyes closed, the head goes back | 8 to the left for 200 ms |
| `squint`, while the beam is within 120 of the seat | eyes closed, the hand raised in front of the face | as long as the beam is near |
| `served` | the served face, the hand raised (12 to the left and 40 higher than in the second pose, so that the mouth is free; Wenna and `stranger-0` keep the second pose), two jumps | 12 up, 140 ms each, then `setSunk` from 0 to 208 between 300 and 620 ms |
| `lost` | wide eyes for 200 ms, then closed, the head 8 lower | `setSunk` from 0 to 208 between 250 and 900 ms. `setSunk` leaves the part out: it turns about its own centre, which moves to y 409 (F4). |
| arriving | the waiting face, eyes to the knife | `setSunk` from 160 to 0 in 220 ms |

Each act starts from the lowest point of the breath, and breath and habit wait until it ends.

Program: **no pixel of a person, arm or part lies below y 476 in any of these acts**, apart from the arm's and the part's present rows at the counter's edge. The seat is free for the next person at once, as today. A person who leaves stands behind one who arrives. An arrival ends the patch, column and part of the last guest in its first frame; coins travel on.

### P8. The near view lives

The near Wenna and the near Osric breathe, blink and carry their hand. While the first 1.2 seconds of a question run, the mouth changes between waiting and worried every 160 ms. The rules of C7 hold at rest; in motion the head may rise by 4.

### P9. A second light on the outline [may leave]

One row of blocks on the side of head and shoulder that faces the part takes the brightest step of the light. Program: with 5 blocks or more, 40% or more of the outline between y 300 and 440 on that side has the brightest step beside the navy edge.

## 2. Colours and light

### L1. Three looks, one drawing [first]

| | House lights | Loud Slant | Negative |
|---|---|---|---|
| id | `house-lights` | `loud-slant` | `negative` |
| Name in ja, zh-Hans (agent drafts) | 客席の明かり, 剧场灯光 | 傾く光, 斜光 | ネガ, 底片 |
| Stance | The street is a stage whose lights are out. | Everybody shouts with light: each person throws a slanted beam across a violet street. | The night is developed as a film negative: the street is pale, and light is the dark ink in it. |
| Where light lies | a stepped oval around the part | a slanted beam from the counter to the ledge | rings around the part, one for each block that is left |
| Surfaces | flat, brick inside the light | slanted stripes and slats | flat and pale, houses as drawn lines |
| Edges | navy, 4 | near-black, 4, with a shadow of 8 to the right | pale, 4, with rows of shade on the clothes |

**The order is Loud Slant, Negative, House lights.** The game opens in Loud Slant (`LOOKS` and `GAME_LOOK_ID` in `src/looks/index.js`).

All three share the places of street, seats, texts and people. One module draws all grounds and takes the colours and the shape of the light as parameters. The names of inks and steps are those of House lights in every look. They are slots: `navy` is the edge and the page, `cream` is text, eyes, knife and glow, `coral` is wild, `mint` is sealed, `slate` is a person without light, `wood` is the counter, `grey` is plates and frames.

**Wild is warm and sealed is cool in every look**, and the shapes stay: round with a leaf, square with a label.

House lights keeps every colour of version 0.3.0. Its people and its motion change as parts 1 and 3 say.

### L2. The key and its words [first]

- **C** changes the look on the title, in the morning and in a night, in the order of L1: Loud Slant, Negative, House lights, and then Loud Slant again. The game gives this key no other use. The parameter `?look=<id>` chooses the first look.
- **On the title**: "Look (C): House lights", ja "見た目 (C): 客席の明かり", zh-Hans "画面 (C)：剧场灯光". 28 pixels, role `gain`, right end x 1150, lower end y 696, on the line of the language words. The widest of nine measured widths is 319 and 28 for the plate.
- **In a night and in the morning**: "C: House lights" and its translations. 28 pixels, role `quiet`, right end x 1272, y 668 to 712. The widest measured text takes 207, so it begins at x 1065. In `src/lessons.js` the constant `SIDE_MARGIN` goes from 200 to 240, so the line of lessons ends at x 1040 or before.
- A tap on the words does the same. The touch area is 88 high on the title. In play it is x 1040 to 1280, y 632 to 720, and it takes no tap while answer plates are open.
- Program: in three languages and three looks the words share no pixel with another text, tool, plate or footlight. `state` is the same before and after the key, apart from what the time of one step changes. The first frame in the new look comes 400 ms after the key or sooner, and no press of the knife during that time is lost.

### L3. What tells the looks apart [first]

Read at rest, with three people at 8, 5 and 2 blocks, and on the title.

| Limit | House lights | Loud Slant | Negative |
|---|---|---|---|
| Darker than lightness 20 | 50% or more (measured 61%) | 25% or less (calculated 20%) | 6% or less (calculated 3%) |
| Lighter than lightness 72 | 10% or less (4%) | 12% or less (6%) | 70% or more (84%) |
| Chroma of 40 or more | 10% or less (1.4%) | 65% or more (86%) | 30% or more (43%) |
| Mean lightness | 20 to 32 (26) | 30 to 42 (34) | 72 to 84 (80) |

At a third of the size, 427 × 240, the mean colour difference (the distance in CIELAB, over all pixels) between any two looks is 30 or more. Calculated: 45, 75 and 90 with three people, 37, 89 and 106 on the title. "Calculated" is a recoloured picture of 0.3.0 with the new light painted in.

### L4. Loud Slant

**The sentence.** Everybody shouts with light: each person throws a slanted beam across a violet street, and the houses are black.

It starts from the owner's own picks: slanted shapes and heavy black (cards A-10, A-19, A-30), with violet, magenta, orange and cyan of the team's choice. Five colours carry it: near-black, violet, magenta, orange, cyan. The text is cream.

| Slot | Value | L | Contrast that counts |
|---|---|---|---|
| `navy` | `#14062b` | 4 | cream 18.0, person without light 8.3 |
| `coral` | `#ffa51f` | 75 | 4.6 on wood, 3.9 on `wood2` |
| `mint` | `#5ff2ea` | 88 | 6.7 on wood, 5.6 on `wood2` |
| `cream` | `#fff7dc` | 97 | text |
| `grey` | `#4a1a9e` | 26 | cream 10.1 |
| `slate` | `#b09ef2` | 70 | 3.3 on the wall, 3.9 on wood |
| `wood` | `#8a0f5a` | 31 | cream 8.5; a pulsing line at 0.75 has 5.3 |
| `wall` | `#6526d2` | 36 | cream 7.1; a pulsing line at 0.75 has 4.6 |
| `house` | `#37166e` | 18 | cream 13.0 |
| `houseFar` | `#220d47` | 10 | cream 16.1; `meterRest` 7.7 |
| `coralWall1` | `#d92f86` | 50 | 1.7 on the wall |
| `coralWall2` | `#ff6a2b` | 63 | 2.7 on the wall |
| `mintWall1` | `#2f6bf0` | 49 | 1.6 on the wall |
| `mintWall2` | `#17b4e6` | 68 | 3.1 on the wall |
| `creamWall` | `#a878e8` | 60 | 2.4 on the wall, no text on it |
| `wood1` | `#960f62` | 33 | cream 7.7, pulsing 4.9 |
| `wood2` | `#9f1168` | 36 | cream 7.1, pulsing 4.5 |
| `personShade` | `#7a5fd0` | 48 | 4.0 on the edge |
| `personDeep` | `#5a3fb0` | 36 | inside a figure only |
| `personCoral1`, `2`, `3` | `#ee6a8a` `#ff8a4a` `#ffc05a` | 62, 69, 82 | 6.5 or more on the edge |
| `personMint1`, `2`, `3` | `#6fa2ff` `#5cc8ff` `#9cfff4` | 67, 77, 94 | 7.6 or more on the edge |
| `quietCoral` | `#c9741c` | 57 | 5.5 on a dark pane |
| `quietMint` | `#2a7f92` | 49 | cream glow 4.3 |
| `wildFlesh1`, `2` | `#cf7a14` `#a8520f` | 59, 45 | cream glow 3.0 and 5.1 |
| `meterRest` | `#b7a6cf` | 71 | 7.7 on `houseFar` |

| Part of the ground | In Loud Slant |
|---|---|
| Sky | `wood`, magenta, on every page; the ledger's upper part is `wall` |
| Houses | black shapes in `houseFar` and `house`, the first one in `houseFar` |
| Wall | `wall` with slanted stripes in one more step, `wallStripe` `#5a1fc0`, 32 wide, every 128 |
| Patch of light | a beam from y 232 to the counter, with its centre at seat + 24 on the counter. It reaches 10 + 9.75 × blocks to each side, and 90% of that for a person who is not faced. The inner half has step 2. Smooth edges. It ends at x 1200. |
| Pool | a slanted shape with the sizes of House lights' pool, in `wood1` and `wood2`, with a line of 4 in `coralWall1` around it. Its outer step ends at y 656, above the lessons and the words of the look |
| Counter | slats in `wood1`, 32 wide, every 128, with the lean of the wall |
| Windows | `quietCoral` and `quietMint`; full ink when the rent is paid |
| Footlights | triangles, 16 wide, one in four in cream |
| Edge of figures | each person, part and fruit has a shadow of 8 to the right in `navy` (`personStyle.shadow`) |

**The rule that breaks harmony.** Wild light leans to the right and sealed light leans to the left, by 0.25 of its height, so neighbouring beams run at each other and never become parallel. It also tells wild from sealed without colour.

Program: the middle of the lit row at y 240 lies 40 or more to the right of the middle at y 470 for wild, and as far to the left for sealed. One person at 4 blocks has 50% to 65% of the lit area at 8 (calculated 56%). Three people light 35% of the wall or more at 8 blocks each (38%) and 15% or less at 2 (13%). A dark column of 8 or more stands between two beams in each row.

### L5. Negative, the team's find

**The sentence.** The night is developed as a film negative: the street is pale, and light is the dark ink in it.

**Why it is here.** Nobody asked for it, and the owner's taste cards hold no light look with dark light (card A-7). It turns the first complaint, "too dark", around by 54 steps of lightness and keeps the rule of the game readable: a person who runs out of light turns pale and loses rings, and the company's search light crosses the street as a black column. It comes from photography, outside games. It stays clear of the closed direction "a white sheet with black ink" (card A-3) by its ground of sulphur green and pink. I expect it to be the one that divides opinion most.

Five colours carry it: sulphur green, pink, crimson, blue, and a violet that is nearly black for all text.

| Slot | Value | L | Contrast that counts |
|---|---|---|---|
| `navy` | `#e4f59a` | 94 | text 15.4, person without light 4.0 |
| `coral` | `#c00f42` | 41 | 4.6 on wood, 3.5 on `wood2` |
| `mint` | `#1a53b0` | 37 | 5.4 on wood, 4.1 on `wood2` |
| `cream` | `#1c0b38` | 7 | text |
| `grey` | `#ffc4dc` | 85 | text 12.3 |
| `slate` | `#7a6d94` | 49 | 3.5 on the wall and on wood |
| `wood` | `#ffd3e2` | 89 | text 13.6, pulsing 7.0 |
| `wall` | `#d6e58e` | 88 | text 13.4, pulsing 7.1 |
| `house` | `#b9c58a` | 77 | text 9.9 |
| `houseFar` | `#c8d68c` | 83 | text 11.7 |
| `coralWall1` | `#e9b48a` | 77 | 1.4 on the wall |
| `coralWall2` | `#d9566a` | 55 | 2.8 on the wall |
| `mintWall1` | `#a3c9b4` | 78 | 1.3 on the wall |
| `mintWall2` | `#5b8fc4` | 58 | 2.5 on the wall |
| `creamWall` | `#aeb886` | 73 | 1.6 on the wall |
| `wood1` | `#fbc2d6` | 84 | text 12.0, pulsing 6.5 |
| `wood2` | `#f5b0c9` | 79 | text 10.3, pulsing 6.0 |
| `personShade` | `#82769b` | 52 | 3.6 on the edge |
| `personDeep` | `#a49cb0` | 66 | inside a figure only |
| `personCoral1`, `2`, `3` | `#a84470` `#a8264f` `#8f0a34` | 44, 38, 30 | 4.8 or more on the edge |
| `personMint1`, `2`, `3` | `#4a68a8` `#2f55a4` `#123c8c` | 44, 37, 27 | 4.7 or more on the edge |
| `quietCoral` | `#dd8f7a` | 67 | 2.2 on a pale pane; the frame carries it |
| `quietMint` | `#9bbfae` | 74 | dark glow 9.1 |
| `wildFlesh1`, `2` | `#dd8079` `#eba98c` | 64, 75 | dark glow 6.4 and 9.2 |
| `meterRest` | `#6c695f` | 44 | 4.0 on the wall |

| Part of the ground | In Negative |
|---|---|
| Sky | `navy`, sulphur green |
| Houses | `houseFar` and `house`, each with an outline of 4 in `slate` |
| Wall | `wall`, flat |
| Patch of light | the oval of House lights in `coralWall1` or `mintWall1`, and in it one ring of 5 in step 2 for each block that is left; ring k has the radius reach × √(k ÷ 8), where reach belongs to 8 blocks. Smooth edges. |
| Pool | two smooth ovals with the sizes of House lights' pool, each with a line of 4 in `coralWall2` |
| Counter | `wood`, flat, with its seam in `navy` |
| Windows, door | `quietCoral`, `quietMint`; a dark pane is a pale one here. Each window and the door have a line of 4 in `slate` around them |
| Footlights | as in House lights, one in four in the dark ink |
| Edge of figures | the pale edge of 4; on the clothes, every second row of blocks on the shade side takes `personDeep` (`personStyle.rows`) |
| Sweep | the beam on the wall in the dark ink at full strength |

**The rule that breaks harmony.** Every eye is a dark hole with a pale pupil, and it is the darkest thing in a person, while the street around stays pale and friendly in its lightness.

Program: the number of rings on a line from the centre of the light to the left equals the number of blocks, at 8, 5, 2 and 1. Each lit step is darker than the wall. The lit half of a face is 8 steps or more **darker** than the other half. The row of the sweep at y 400 holds 120 or more pixels of the dark ink.

### L6. Floors in every look

Text 4.5 to 1, a pulsing line at its weakest moment too. A figure 3 to 1, on its ground or on a complete edge of its own. The glow 3 to 1 on every tone of the flesh. Marks and eyes 7 to 1. `npm run check:look -- <id>` reads them for each id. The suites `light-browser.mjs` and `people.test.mjs` hold colours of House lights; for the other looks they take colours from the look and turn the direction of lightness around in Negative.

### L7. The title in each look [may leave]

In Loud Slant the beams of Wenna and Osric reach y 292, the upper edge of the wall, and lean away from the start line. In Negative the rings stay below y 292. No light lies under an unplated text: the start line takes x 408 to 871.

### L8. The page around the picture

The ground outside the canvas is `navy` of the look, and it changes with the key in the same frame.

## 3. Motion and feedback

### What moves at rest

Measured on 0.3.0 in 1.0 second: the title changes 2.9% of its pixels, the counter with three people 4.7%, the morning 0.4%, the ledger 0.02%.

**M1. The limit [first].** In any 1.0 second at rest, read every 67 ms over 6 seconds, the pixels that change at least once are counted. The glow and the fruit are hidden for the counter.

| Screen | Areas that move | Share of the pixels |
|---|---|---|
| Title | 4 or more | 4% or more |
| Counter with three people, 7 served | 4 or more, one at each seat | target 3.5% or more, floor of the check 2.5% |
| Counter with nobody, 7 served | 2 or more | 1% or more |
| Morning | 2 or more | 1% or more |
| Ledger of the nights 1 to 4 | 2 or more | 1% or more |
| Ledger of later nights | 1 or more | 0.8% or more |

The shares are estimates from the sizes of the moving parts. The counter with three people is measured: in its lowest second the finished picture changes 2.8% to 4.2% of its pixels, depending on the look, and the limit counts for that second. When a row finds that its finished rules give another number, it reports the number to the lead and leaves the limit as it is.

Upper limit for all: 25% of the pixels, and no text that stands still in 0.3.0 moves or changes its size, apart from the plate of the chosen sign (M4).

**M2. The light breathes [first].** The inner step of each patch grows by 14 to every side and shrinks again. Period 1.6 seconds at 8 blocks, 1.0 at 4, 0.5 at 2, so that a short light flutters. Loud Slant: the inner half of the beam gets 14 wider. Negative: one ring at a time is 8 wide, and this place travels outward by one ring every 125 ms, so the period is the number of blocks × 125 ms. The pool on the counter breathes with 8 and period 2.0 seconds. One patch changes about 9,100 pixels (calculated), which is under the area of a flash. The size of the outer step stays, because it shows the rule. Baked textures in two sizes are swapped, so nothing is drawn again.

**M3. Footlights run** on every page, one lamp every 400 ms, as on the title today. On the ledger and in the morning they run too.

**M4. The page's own mover.** Title: 12 of 24 windows are lit, and every 400 ms three open and three others close. Night: every 800 ms up to three lit windows, at most half of them, go dark together for 200 ms, and the next ones follow. The window of a sale stays dark until its frame shows at 480 ms, and from then on it stays lit until the next sale. Morning: the plate of the chosen sign rises by 4 and sinks, period 1.0 second, with its text; the light at the door grows and shrinks by 8, period 2.0 seconds. Ledger: the pool under the last line grows and shrinks by 8, period 2.0 seconds, and on the pages with a street the windows do as in a night.

**M5. People at home [may leave].** In a lit window a head of 12 × 16 in `navy` passes from one side to the other in 1.2 seconds, one window at a time, one every 1.6 seconds.

**M6. Moths [may leave].** Two moths of 8 × 8 in `cream`, wings in two shapes changed every 100 ms, circle each part with 3 blocks or more at 56 to 72 from its centre, once in 2.4 seconds. They pass behind the person. At 2 blocks they leave for the part with the most light. In the morning three circle the door, on the ledger three stand over the pool.

**M7. With reduced motion** M2 to M6 and P4 to P6 stand still: breath at its lowest point, eyes open and turned to the knife, patches at their usual size. Program: two pictures 2 seconds apart at rest are the same, apart from time, light and glow of a running night.

### What answers each act

**The common rules.** The first changed frame comes 100 ms after the act or sooner, read as the first step whose picture differs outside the knife and the glow. "Share" is the part of the picture that differs from the moment before the act, at the time in the table. An answer in the column "still" with "yes" catches the eye in one frame: its share is 3% or more and its largest piece has 8 to 1 or more between its lightest and darkest colour.

| | Act | What shows | Ends at | Size | Share, read at | Still |
|---|---|---|---|---|---|---|
| F1 [first] | Clean cut | The knife is down in the first frame. A burst of 12 rays in the full ink of the fruit opens around the cut, with 16 shards of 8 to 16 that travel 80 to 200. The halves jump 18 apart. The person hops. After the last cut of a fruit its two halves stand 26 to each side, turned by 12 degrees, and from 160 ms fly by (+92, −150) to the part of the buyer while they shrink to 0.4. | 420 ms | 320 × 200 | 3% at 67 ms | yes |
| F2 | Dull cut | The knife stands 10 degrees turned and shakes by 4, four times. Three cracks of 48 to 72 in `cream` stand on the fruit. The person flinches. The pool loses its inner step. | 600 ms, the time in which the knife is stuck | 200 × 140 | 1.5% at 100 ms | no |
| F3 [first] | Sale | The light of the served person stands at 8 blocks in both steps, outer step in the full ink for 160 ms. The person jumps with a raised hand. 8 coins of 12 × 12 in `cream` travel from the part to the count of the coins, which grows to 1.25. At 480 ms the new window opens with a frame of 80 × 64. | 700 ms | 330 × 244, and the path to (100, 52) | 6% at 100 ms | yes |
| F4 [first] | Lost guest | The patch closes to nothing in 200 ms. A column, 200 wide, stands behind the person from the ledge to the counter: `grey` in House lights (1.72 to 1 on the wall), `navy` in Loud Slant (2.53), `slate` in Negative (3.48). Column to wall has 1.7 to 1 or more. The person sinks. **The part stays alone on the counter**, turns by 80 degrees about its own centre, which moves to y 409, covers seat + 15 to seat + 169 and goes at 900 ms. The ring of alarm and the wanted fruit are gone in the first frame. One window goes dark. The present shake of the camera stays. | 900 ms | 200 × 244 | 4% at 250 ms | yes |
| F5 | Search called | From right to left the lit windows close their upper half within 400 ms (`isSearched`), and open again after the sweep. The dots of the meter jump by 8, one after another, 60 ms apart. The ring searches as today, with its inside in `creamWall`. | until the sweep | the street above the ledge | 1.5% at 400 ms | no |
| F6 [first] | Sweeping | The beam of C2, with two edge lines of 8 in `cream` drawn **in front of** the people from y 232 to 624. Everybody within 120 squints. | 1000 ms | 164 to 240 wide | 5% in the middle | yes |
| F7 | Caught | The beam reaches the knife at 350 ms and holds until 650 ms. The fruit stays until 350 ms, rises from y 556 to 280 until 650 ms while it turns by 180 degrees, then is gone. The count of the coins shakes by 4, four times. The present shake stays. | 700 ms | 176 × 96 on its way | 5% at 500 ms | yes |
| F8 | Passed | Each light comes back behind the beam, as in C2, with its inner step 16 wider for 160 ms, and that person hops. | 200 ms for each person | the patch | 2% at each return | no |
| F9 | Rent paid | The windows open in full ink from left to right in 500 ms. All footlights burn. Everybody who still waits raises a hand. | 700 ms, then the ledger | the whole street | 3% at 500 ms | yes |
| | Shop closed | The windows go from right to left in 500 ms, then the footlights, then the pool. | 700 ms | the whole street | 4% at 700 ms, after the pool has gone | no |
| F10 [may leave] | Turn | The knife leans 10 degrees into its way, and two copies of it at 40% and 20% stand behind it. The pool moves in the first frame, every pair of eyes follows. | 120 ms | 88 × 112 for each copy | 3% at 33 ms | yes |
| F11 | Arrival | The person rises behind the counter, and the patch opens from the middle in 220 ms. | 220 ms | 144 × 200 | 4% at 150 ms | no |
| F12 [may leave] | Refused, shelved, handed, bought | as in 0.3.0, with a step of 4 of the thing that is named | 160 ms | the thing | none | no |

**With reduced motion**, each answer is one still picture that stands for the time in "Ends at", and the change of place is left out:

| Answer | Still form |
|---|---|
| F1 | the rays without shards, 420 ms |
| F2 | the cracks and the closed eyes |
| F3 | the light in full ink, the served face with the raised hand, the frame around the new window |
| F4 | the column, the closed eyes, the part upright; then all three go together |
| F5 | the half closed windows |
| F6, F7, F8 | the beam stands at the knife with its edge lines, as today; the fruit is gone; all light returns together |
| F9 | the last picture at once |
| F10, F11 | knife, pool, eyes and person in their new place at once |

**Flashes.** A flash is a pair of opposite changes of relative luminance by 10% or more, where the darker one is under 0.80, over a connected area of more than 21,824 pixels (WCAG 2.2, 2.3.1, the area rule at 1024 × 768, taken here without enlarging it). At most two in any second, counted together with a pair of changes to and from a saturated red. A second F1 or F3 within 334 ms of the last one shows its shards and coins and leaves out rays and full ink. F1 and F3 of one press count as one answer; the limit applies between presses. While the beam is visible and 300 ms after, F1 and F3 show shards and coins only, and F8 leaves out the wider step. Program: a night of seed 1 with the bot, one picture every 67 ms, the luminance of blocks of 16 × 16 and the count of pairs in every window of 1 second.

**The strongest moment for a still picture** is F4 in House lights, F3 in Loud Slant and the middle of F6 in Negative. I expect these three to carry a page of pictures.

## The time of a frame

A frame with three people takes 16.7 ms or less in the software browser of the checks, in each look, and in the middle of F3 with three people. New images are small and opaque; the only large layer with transparency is the beam over the wood. No mask and no filter is used: `setSunk` crops. Textures are made at the start: at most 320 for all people of one look.

**When the limit is broken, effects leave in this order:**

1. M6, the moths.
2. M5, the people at home.
3. The two copies of the knife in F10.
4. Half of the shards and coins: 8 and 4.
5. The thicker ring and the breath of the patches for people who are not faced (M2).
6. The shadow of parts and fruit in Loud Slant, then that of people.
7. The inside of the ring in F5.

Breath, blink, eyes, hands, F3, F4 and F6 stay.

## The street: rules C1 to C9

These rules hold in all three looks for places, sizes, areas and contrasts. Where a rule names a colour, it names the slot. L4 and L5 say what replaces the shape and the direction of light.

### C1. The machine part is the lamp

The patch in House lights: centre seat + 24, y 406; reach 205 × √(blocks ÷ 8), 90% of it for a person who is not faced; width 0.8 of the reach to each side; inner step 62%, moved right by 0.24 of the reach onto the part; between y 232 and the counter. It ends at x 1200. The side of the body that faces the part, the arm and the farewell figure take the light, and every person has an edge of 4.

Checks: one person, patch at 4 blocks 50% to 75% of the area at 8. Three people, lit share of the whole wall with the part of it that stands behind the people: 45% or more at 8 blocks each, 25% or less at 2, 0% at none; Loud Slant has the limits of L4. A dark column of 8 or more between two patches at each faced place. Every lit step lighter than the dark wall, in Negative darker. A person keeps 3 to 1 on the edge.

### C2. Only the place under the knife has the full light

The pool: 256 and 176 to each side, 128 and 88 above and below y 548. While a question is open it stays at the faced place. None in the morning.

The sweep: the street goes dark when the beam appears, and each person's light returns once the beam's centre has passed seat − 60. The parts, the ring of alarm, the glow and the texts keep their light. In the middle of it the beam on the wall lies behind the people in full `cream`; over the wood it is transparent. With reduced motion everything returns together when the beam goes.

Checks: lit wood lies only around the knife at each of the four places. With the same blocks the faced patch is larger than another; with 6 blocks or fewer it is smaller than another's with 8, because the size of a light shows first whose is short. In the middle of a sweep no lit step of a person ahead of the beam and no pool is on the screen.

### C3. Full colour belongs to people and goods

Windows of served people in the two quiet inks, in full ink when the rent is paid. The bright edge of the counter is `wood2`, and `cream` inside the pool. The dial of the meter and its unlit dots take `meterRest`. A lit dot is `coral`, because it counts a wild sale.

Checks, in a night at rest: no pixel of pure `coral` or `mint` lies outside the people, their parts, the fruit, the shelf, the roof box, Osric's gift, the tools, the answer plates, the knife and the meter's dots. With one person and a wild fruit, 80% or more of these pixels lie on people and goods. During F1, F3, F4 and F9 the effects may use both inks. The first mark of the attention model lies on no part of the status display, in House lights.

### C4. Eight people

Each body with its sign is 144 wide (seat − 136 to seat + 8), y 276 to 476, in blocks of 8. In rows 0 to 4 (y 276 to 316) a sign may reach to seat + 72. In motion a head and its sign may rise to y 264. The face stands in a box of 80 × 72 in blocks of 4, y 308 to 380, with open corners at the jaw, so that the chin ends above the knife. The mouth is visible in its three states. Each eye has a ring of its own, with skin between the two rings, between eyes and mark, and between mark and mouth. A served person closes both eyes. A mark has strokes and gaps of 8 or more (4 is allowed for one bar of 16 or longer) and at most two pieces. A mark is worn, stuck on, spilled or painted, and is never a trait of a body.

| Person | Sign in the outline | Mark on the face |
|---|---|---|
| Wenna (`baker`) | a scarf with a knot and two hanging ends at the left | flour on the right cheek |
| Osric (`reader`) | a tall flat cap with the dial, a listening horn at the right | one long eyebrow drawn with a pencil |
| Mirrin (`reseller`) | a rack of old parts rising beside the head at the right | a price label stuck on one cheek |
| Lorcan (`poster`) | a stage collar with one high wing at the right and a low one at the left | a painted star with four points below one eye |
| `stranger-0` | a rain hood with a long peak to the right | a wet leaf stuck on one cheek |
| `stranger-1` | a cat on the left shoulder, touching the head | a dab of cream on the tip of the nose |
| `stranger-2` | a long tuft of hair blown to the right | a clothes peg on the nose |
| `stranger-3` | a folded umbrella across the back, its grip at the right | a square plaster on the right cheek |

A stranger who arrives while the same stranger waits or leaves takes a free body of the four. The choice belongs to the picture.

Checks, at rest: five or six colours cover 90% of a face with light on it, four or five of a face without light. With light the lit half of the skin, read without edge and eye inks, is 10 or more steps of lightness from the other, in Negative 8; without light the halves are at most 3 apart. `personDeep` stands inside a figure, away from its outline and its jaw. The white of an eye and the mark have 7 to 1 or more on their ground; the line of a closed eye has 3 to 1 on the skin. The face fills 0.55% of the picture or more and shares no pixel with the knife. All 28 pairs overlap by 0.65 or less in the outline of rows 0 to 12, head and sign. No body or sign touches a part, a wanted fruit, a body of another seat, the roof box or its lid; the shadow of Loud Slant is left out of this reading. In a played night no two seats show the same body. In House lights with three people at 8 blocks, 16% or more of the picture lies between lightness 33 and 72.

### C5. A street that the light finds

Six houses with the ledge at y 224 to 232, one door frame in `grey` and, in House lights, brick courses inside a patch. Houses 3 and 5 take `houseFar`; house 2 has a stepped gable, house 4 a chimney, and the tallest roof stands at y 80. The wall corners stand between the people, at x 252, 576 and 896. The door stands at x 1208 to 1272, y 236 to 476, in the last house. Its window is x 1224 to 1256, y 284 to 332, dark while a night runs and lit during a farewell and in the morning. The sign hangs above it with its right end at x 1272. Osric's gift stands on a roof, centre (1026, 106). The penalty of the meter stands at y 201 and its dots at y 173.

Checks: every window inside a house. Three roof heights or more, neighbouring houses in different inks, nothing of a house above y 76. No wall corner within seat − 136 to seat + 164. `cream` on 5% or less of the bell. No `cream` piece in the door larger than 14 × 24. 8 pixels or more between the penalty and the ledge in three languages. Largest rectangle without an edge between y 64 and 476: 10% of the picture or less with nobody, one person and three. In House lights and Negative 30% or more of the cells without edges, in Loud Slant 20%. `slate` 3 to 1 on the wall.

### C6. The counts take one row

Coins, rent, goal and time in one row at y 52, level with the two controls; it reaches down to y 72. The bar of the shelf is `slate`. The best week stands on the pause screen. The search line stands at y 100 and is at most 712 wide. With reduced motion the search ring rests at x 488. The words of the look stand at the lower right (L2).

Checks: while a night runs, no text that stands still between y 76 and 224, apart from the door sign, the meter's penalty and the speech of a near view. The row and the two controls hold 12% or less of the tiles with detail with one person, in House lights. The layout suite passes in three languages.

### C7. The person who asks comes near

The near view is 144 wide (seat − 136 to seat + 8), y 212 to 476, with a face in blocks of 4 and the rest in blocks of 8, the same sign, mark and light, waiting and worried. Its speech stands at y 168 between x 252 and 1098. The person's part stays beside it. The reply after the answer stands at y 248.

Checks: head 184 to 200 high and at most 1.55 times as high as wide, shoulders 64 or more. No shared pixel with the roof box, its lid, the own part, the gift, the door sign, the ring at rest or a neighbour, at each of the three places. Gone in the step after the answer. The layout suite passes with the search line, the speech and both plates together.

### C8. The light stands on every page

On the title the name stands at y 168 and its line at y 268, and Wenna and Osric have their light. In the morning the window of the door is lit, and its light lies in x 1144 to 1280, y 232 to 476, in `creamWall`; it goes when the shop opens. On the ledger a pool lies under the line that leads on.

Checks: pixels in named light steps above zero on the title, in play, on the morning page and on every page of the ledger. Every text on a lit step keeps 4.5 to 1, a pulsing line also at its weakest moment (`alpha` 0.75). The first news line of the morning begins at y 236 or below, with 12 pixels or more between the lines in three languages.

### C9. The fruit holds the light

The wild fruit is 176 × 96 with a `coral` rim and flesh that changes in two steps towards the core. The sealed fruit is 224 × 104. Both textures are 224 × 128, so that the leaf fits.

Checks: the wild fruit covers 1.4% of the picture or more. Four tones each cover 3% or more of the wild fruit, and three of the sealed one. The `cream` bar of the glow has 3.0 to 1 or more on every tone of the flesh; the rim is left out on all four sides, and the bar is read at full strength. Pure `mint` covers 20% or more of the sealed fruit. The rim has 3 to 1 on `wood2`. Wild and sealed overlap by 0.60 or less. The night of seed 1 ends with 163 coins earned, 29 served and 0 lost.

## State

| Part | State | Measured |
|---|---|---|
| C1 to C9 in House lights | done in 0.3.0 | 114 rules of `node tests/light-browser.mjs` pass at `20fac37` |
| The time of a frame in 0.3.0 | the figure to beat | 15.6 to 16.5 ms with three people, of which the ground takes 10.8 |
| L1 to L8 | done | every rule of `node tests/looks-browser.mjs` passes; L6 also in `node tests/look-browser.mjs <id>` |
| L3 | done | in the order of the table of L3: darker than 20: 62.5%, 19.5%, 2.6%; lighter than 72: 4.1%, 5.8%, 82.6%; chroma of 40 or more: 1.6%, 86.4%, 40.1%; mean lightness 25.4, 33.6, 79.4. Between two looks 46, 76 and 91 with three people, 50, 90 and 103 on the title |
| L4 | done | the beam moves 57 in 230 rows; 55% of its area at 4 blocks; three beams light 38% of the wall at 8 blocks and 12% at 2; the narrowest dark column is 33 |
| L5 | done | 8, 5, 2 and 1 rings; the lit half of three faces is 10 to 14 steps darker; the sweep holds 128 pixels of the dark ink at y 400 |
| P1 to P8 | done | 52 rules of `node tests/people-browser.mjs` pass. Four images for each person, the hand 1,376 pixels, a pattern on 21% to 29% of the coat, five colours, a breath of 2.0 to 3.8 seconds, a blink of 117 to 133 ms, eight habits, three stages of worry, 94 textures in each look |
| P9 | left out | the second light on the outline |
| M1 to M7 | done | `node tests/motion-browser.mjs --look <id>` passes in each look. The limit with three people is 2.5% of the picture in the calmest second, with 2.82% to 4.22% measured; the limit of the title is 4%, with 4.36% or more measured. At most 2 flashes in one second, and no movement with reduced motion |
| F1 to F11 | done, F8 without its wider step | in the order House lights, Loud Slant, Negative, share of the picture that changes: F1 5.66%, 5.65%, 5.65%; F2 5.27%, 5.38%, 5.31%; F3 8.60%, 7.75%, 9.60%; F4 8.56%, 8.27%, 8.94%; F5 5.15%, 5.07%, 5.51%; F6 22.56%, 18.84%, 22.86%; F7 24.92%, 21.43%, 25.23%; F8 at least 6.05%, 4.83%, 6.11%; F9 rent paid 4.15%, 4.11%, 4.63%, shop closed 9.68%, 8.70%, 9.11%; F10 17.78%, 15.81%, 20.20%; F11 7.53%, 7.16%, 7.85% |
| F12 | left out | |
| The time of a frame in 0.4.0 | done | with three people, the slowest of three medians: 11.6 ms in Loud Slant, 11.5 ms in Negative, 10.7 ms in House lights |

## What the art director still finds weak

- The knife stands in front of the guest in the middle and covers a part of the body and the arm.
- "Gone −2" is pale after 300 ms and gone after 900 ms, so a first player may miss the loss.
- On the screen of a question the plate with the words cuts the white ring of the search.
- In the ledger the head of the guest touches the last window of the lower row.
- The morning has four plates of four widths above the signs, and it shows no person.
- The small habits (the needle of the dial, the gear, the drop) hardly show at the size of the game.
- House lights keeps the colours that the owner called too dark.
- Negative is expected to divide opinion most.

## Rules that a program may read wrongly

- **M1, areas that move.** The moving parts of one person and the light behind join into one area, so the count of areas says little about the life of a face. P4 and P5 read that by themselves.
- **F1 to F11, "yes" for a still picture.** Share and contrast describe size and strength. Whether an eye goes there is open.
- **P3, the overlap of patterns.** It compares places and knows no meaning: two patterns can pass and still read as the same coat.
- **P6, three descriptions of worry.** The program tells three paths apart. Whether a person reads worry in them is open.
- **L3, one glance.** The mean colour difference is an average over the picture and says nothing about a single part.

## Open for the owner's eye

Which of the three looks the owner wants to keep; whether Negative reads as light at all; whether people seem alive or restless; whether the part that stays behind in F4 is sad or funny; whether the dark sweep is felt as a threat or as a fault of the picture; whether the four strangers are remembered after one night.

# Look pass of 30 December 2026

The eight findings describe commit `cb7e350`. Commits `106ba4b` and `1958bc1` draw them. "The closing look" at the end of this file describes `1958bc1`.

The first look, at the build `dist/index.html` of commit `cb7e350` (version 0.1.0, English, seed 1), by the art director: 14 frames at 1280x720 in `.scratch/look-pass/`, beside numbers read from the pixels, from the text boxes in the page and from the code. The owner allowed this look on 29 December 2026 ("Approve the art director look at screenshots of our demos"). "I see" is an agent's look, "I expect" is a guess about a player. No person has played this build for this file.

All drawings below use the four inks. Coordinates are in the figure's own space of `src/figures.js`: the origin is its foot or centre, y goes up as it falls below 0. Each "Change" is the proposal as it was computed from the code. `src/` holds the numbers in force, and it differs in three places: the lesson plate keeps its margin of 14 and the arrows stand at `ARROW.y` 33; the key plate grows to at most 262 wide; the hammer counts "0/3", "1/3", "2/3" until it can swing and then shows what the wall pays, as "+4".

**The three that matter most: 1, 2 and 3.**

| | Question | Read from the picture of `cb7e350`? |
|---|---|---|
| | Which house is in danger | Yes: the wall leans over it and its roof carries −8. How close the fall is reads weakly (finding 4). |
| | Which side to chip | Weakly: two arrows of the same ink, 75 and 60 wide (finding 2). |
| | The hammer can swing now | Weakly: a sign turns from white to black (finding 1). |
| | What changed today | Yes for the pay and the roofs. No for the wind on the morning of day 6 (finding 6). |

## 1. The hammer looks like a signpost, and its counter speaks the opposite colour of the wall

**I see** a blank board on a short post with a number, and under it eight upright cards. I do not see a hammer or bricks. When the third brick is loose the board turns black, and the plate "Space" below it stays the same.

**Measured.** Board 202 to 210 wide and 94 to 96 high, visible handle 24 to 30 wide and about 50 long. A slot is 25 x 34 (upright), a brick at the foot of the wall 34 x 21 (lying). A loose brick is white on the wall and black in the counter; a brick still in place is black on the wall and white in the counter. The key plate is 118 x 54 in both states.

**Source.** `drawHammer`, `SLOTS`, `slotLeft`, `drawSlots` in `src/figures.js`; `HAMMER`, `createHammer`, `drawPanel` in `src/scenes/play-scene.js`.

**Change.**

- `HAMMER` becomes `{ x: 1142, y: 325, slotsY: 502, signY: 470, keyY: 612 }`. The tap area (y 255 to 645) stays.
- Hammer, drawn in this order, with the black or white pair of colours that `isReady` chooses today for the head:
  - handle, black with a white edge of 5: `[[-18, 42], [14, 42], [-58, 165], [-90, 160]]`
  - end of the handle above the head, black: `[[-14, -48], [-12, -70], [12, -72], [14, -52]]`
  - head with cut corners: `[[-92, -44], [-104, -28], [-100, 36], [-84, 48], [86, 38], [102, 22], [98, -42], [82, -56]]`
  - one band beside each face of the head, in the head's edge colour, 6 wide: `[[-76, -46], [-70, -46], [-66, 47], [-72, 47]]` and `[[64, -54], [70, -54], [74, 39], [68, 39]]`
- When `isReady`, the hammer is cocked: `this.hammer.setAngle(10)` and `this.hammerText.setAngle(6)`. Otherwise 0 and −4.
- The key plate takes part: role `quiet` (yellow) while the hammer cannot swing; role `gain` (white) and `setScale(1.25)` when it can. This is the code that the two arrows already use for "works now".
- The counter becomes a small piece of wall: two rows of four lying bricks, `SLOTS = { count: 8, columns: 4, width: 52, gap: 6, height: 22 }`. For `index`: `x = -113 + (index % 4) * 58`, `y = index < 4 ? 28 : 0`. The bottom row fills first, and the eighth brick lies at the top right, under its `+`.
- Same colour as the wall: a brick in place is black, a loose brick is white with the black edge of 5, moved 3 up and turned by 4 degrees. In `drawSlots` the two values of `fill` change places.
- The line of the least number of bricks goes under the first three: `[[-115, 56], [55, 53], [55, 60], [-115, 63]]`.

## 2. The side to chip is a small difference of size, and the lesson covers the arrows

**I see** two white arrows that look equally right. I notice the larger one only when I search for it. The lesson plate lies over the lower edge of both.

**Measured.** Asked arrow about 75 wide, the other about 60, the same white plate and black tip. With its edge the asked arrow ends at y 663; the lesson plate begins there at about y 658, so 5 pixels are covered, and about 6 on the right. The wall itself has no mark at the place where the chisel should go.

**Source.** `drawArrow` and `drawWall` in `src/figures.js`; `ARROW`, `drawPlayer`, `drawStanding` in `src/scenes/play-scene.js`; `BOTTOM_MARGIN` in `src/lessons.js`.

**Change.**

- While an arrow is asked, the other one gets a black plate (`PALETTE.wall`), the white edge of 5 and a white tip (`PALETTE.edge`). White on black is 19.56 to 1.
- On the asked side the first brick at the foot of the wall lights up: `drawWall` takes `askedSide` and `isLit`, and draws `footBrick(askedSide, 0)` in `PALETTE.ground` (yellow on black, 13.49 to 1) with a white edge of 4. `isLit` changes every 0.35 seconds from the clock of the scene, because the round does not advance before the first chip. With reduced motion it stays lit.
- `ARROW.y` from 44 to 36 and `BOTTOM_MARGIN` from 14 to 6. The asked arrow then ends at y 655 and the plate begins at about y 665.

## 3. The first five seconds stand still, and the people have no face to look at

**I see** a still picture until the first key. Tobit's cup hides his face when the wall leans to the cat. The worker's face is a white disc without an eye. When the wall comes near, Tobit's hat rises into the black frame of his window and is gone.

**Measured.** On the mornings of days 1, 2 and 6, 0 pixels change between y 130 and y 660 in 2 seconds of game time (3 seconds for days 1 and 2). At a lean of −1 the cup covers 45% of Tobit's face, at −3 34%, at 0 37%, and nothing from +6 on. The top of the hat stands at sill −60 at rest and at sill −74 at full danger; the opening of the window ends at sill −66. The worker's face has a radius of 9 and holds no mark. This finding answers the owner's earlier remarks on another demo, "People look flat" and "No motion or life".

**Source.** `drawWorker`, `drawTobit`, `drawCat`, `drawHouse` in `src/figures.js`; `drawPlayer`, `drawHouses` in `src/scenes/play-scene.js`; `drawSway` in `src/scenes/title-scene.js`.

**Change.** `drawHouse` and `drawWorker` receive `seconds` from the clock of the scene, on the title too. With reduced motion `seconds` is 1.

- Tobit moves to the left of his window and the cup keeps the right: the head is drawn at `middle - 16`, the cup at `middle + 22 + Math.max(0, slide) * 34`. At rest the cup begins at +10 and the head ends at +5.
- Fear makes him duck under the flying hat: `headY = sill - 30 + danger * 16`, `hatY = sill - 43 - danger * 6`. At full danger the hat reaches sill −66 and leaves a yellow gap of 6 above the head.
- Tobit and the worker blink: for 0.12 seconds of every 3.1 (Tobit) and 2.3 (worker) an eye is a line 7 (4) long and 2.5 thick.
- The worker gets an eye at `(headX + 6, -69)`, radius 2.4, and a nose, black: `[[headX + 9, -69], [headX + 16, -64], [headX + 9, -62]]`.
- He breathes: `const bob = 2.5 * Math.sin(seconds * 5)` is added to y of the two upper corners of the body, of the head, the cap and the arm. The feet stay.
- The tip of the cat's tail swings: its two upper corners get `+ 7 * Math.sin(seconds * 2)` in x.

## 4. The two limits do not say what happens when the wall reaches them

**I see** two dashed lines in the sky. The wall comes near one of them and the line grows thicker. Nothing joins the line to the roof.

**Measured.** The line is 5 wide at rest and 15 wide at a lean of 9.5 degrees, which is 79% of the way to the fall. It stays black and dashed (20 drawn, 14 open) at every lean. On a high wall it ends at x 890, y 180, and the peak of the threatened roof lies at x 906, y 402.

**Source.** `drawLimits` in `src/figures.js`.

**Change.**

- From `warning` 0.6 on the dashes close into one band: the length of a dash goes from 20 to 34.
- Three arrowheads fly from the line to the roof from `warning` 0.35 on, black with a white edge of 4, with their centres at `(side * 191, -238)`, `(side * 219, -222)` and `(side * 245, -203)`. Each points along the arc, turned by `side * 26`, `side * 33` and `side * 40` degrees. Shape before the turn, for the right side: `[[-s, -s * 0.8], [s, 0], [-s, s * 0.8]]` with `s = 7 + 9 * warning`.

## 5. The largest words hide the moment they speak of, and the shake opens the edge of the picture

**I see** "Sorry about the roof!" across the hammer and against the broken roof. After all eight bricks the words lie on both roofs, and the find is a sentence; its picture stays small in the corner. Yellow strips appear at the left and at the bottom of the black street.

**Measured.** Roof words: x 370 to 1280, y 307 to 433, over the hammer board (x 1036 to 1250, y 290 to 405), 1 pixel above the broken roof (its highest point y 434). "All eight! +29": x 340 to 940, over the news plate, which ends at x 367. The line of the find: y 363 to 437, over both roof peaks (y 402). The find beside the slots is about 35 high. The strip beside the street was up to 22 wide at the left and up to 12 high at the bottom in the 24 frames after the fall.

**Source.** `EVENTS` in `src/events.js`; `show`, `drawPanel`, `WORDS_Y` and `this.sky` in `src/scenes/play-scene.js`; `drawStreet`, `drawStripes`, `drawControlCorner` in `src/looks/slant.js`.

**Change.**

- `roof.words.size` from 72 to 52, at `wordsX: FOOT.x`, `wordsY: 330`. Measured in the three languages: at most x 307 to 973, y 281 to 379.
- `fullEight.words.size` from 84 to 64, and `wordsY` from 300 to 280. `WORDS_Y` from 400 to 372, so that the line of the find ends at about y 409.
- In phase `dust` with `outcome.findsKeepsake`, the find itself stands on the rubble: `drawKeepsake(graphics, { id: day.keepsake, x: 640, y: 492, scale: 2.4, isFound: true })`, depth 5, about 140 high.
- Every ground reaches 40 past the picture: street `[[-40, 591], [1320, 571], [1320, 760], [-40, 760]]`; stripes `[[-40, 259], [1320, 145], [1320, 188], [-40, 316]]` and `[[-40, 506], [1320, 312], [1320, 388], [-40, 578]]`; the control corner takes x 1320 for 1280 and y −40 for 0. The sky rectangle becomes `(640, 270, 1360, 620)`.

## 6. The morning of the windy day has no wind

**I see** the picture of day 3 with another number. The word "wind" stands in the news alone. Day 2 says "far apart", and its picture shows one wall as on day 1.

**Measured.** `round.gust` is 0 until the first chip or the end of the 5 seconds of news, and `drawWind` draws nothing below 0.05.

**Source.** `drawHouse` in `src/figures.js`; `drawHouses` and `refresh` in `src/scenes/play-scene.js`.

**Change.**

- On day `wind` every roof carries a pole with a streamer, all day. Pole, black: `[[middle - 8, -172], [middle - 6, -236], [middle - 1, -236], [middle - 1, -172]]`. Streamer, black with a white edge of 4, from the top of the pole, with `reach = 34 + 60 * |push|` and `d` the sign of the wind: `[[x, -236], [x + d * reach, -230 + 30 * (1 - |push|)], [x, -214]]`. The x of the two houses is mirrored, `d` is the same for both, so both streamers point to one side.
- Before the round starts `push` is `0.5 * Math.sin(seconds * 2)`: the streamers wave from side to side and name no direction. With reduced motion it is 0, and they hang.
- On day `long` one lamp stands in the picture before the first chip, at `x: 60, y: 580`; it leaves with the first walk.

## 7. The wall reads as a black tower, and every figure is one sheet

**I see** a dark plank with two windows. Its bricks appear only where the chisel has been. Houses and wall are front faces without a side. The two stripes in the sky give almost no distance.

**Measured.** The joints are three lines on a low wall, 3 thick, with a contrast of 3.22 to 1 on the wall, all of them level: there is no upright joint. The stripes have 1.11 to 1 against the sky.

**Source.** `drawWall`, `drawHouse` in `src/figures.js`.

**Change.**

- Upright joints between the rows of lines, two per row, at `x = -24 + shift` and `x = 24 + shift`, with `shift` 12 and −12 in turn, 42 long, 3 thick. All joints take alpha 0.7 in `PALETTE.stripe`, about 6 to 1. The windows and the loose bricks are drawn above them. The foot below y −97 stays free for the loose bricks.
- The wall gets an open top, white with a black edge of 5, drawn before the front: `[[-half - 5, top], [half - 14, top - 18], [half, top - 30], [-half + 11, top - 13]]`. The two outer edges that meet the limits stay as they are.
- A house gets a side away from the wall, drawn before the front and mirrored by `flip`: side wall in yellow with a black edge of 6, `[[far, 4], [far + 26, -4], [far + 24, eaves - 4], [far - 3, eaves - 4]]`; side of the roof, black with a white edge of 6, `[[middle - 6, eaves - roofHeight], [middle + 32, eaves - roofHeight + 6], [far + 44, eaves - 2], [far + 14, eaves + 2]]`. It ends at x 1023, left of the counter, which begins at x 1026. The broken house has the side wall without the side of the roof.

## 8. The new house looks like a stack of trays, and "Tobit moves in!" has no Tobit

**I see** black slabs on each other after day 4, and after day 1 a shape like a bench. No window or door says "house" before the roof of day 7. The plate "Best house" cuts off the peak of that roof.

**Measured.** Body 230 wide, a layer 42 to 77 high, no opening in any layer. The peak lies at y 183 and the plate at y 156 to 212: 29 pixels are covered. The week holds the finds in 7 outlines about 45 high; they are drawn well enough to be told apart, and they stay.

**Source.** `drawNewHouse` in `src/figures.js`; `HOUSE`, `addHouse` in `src/scenes/over-scene.js`.

**Change.**

- `HOUSE.height` from 300 to 262. The peak then lies at y 221, 9 below the plate.
- The plan of the finished house stands behind the layers from day 1, a black line of 3 without a fill: `[[-115, 0], [-115, -262], [-135, -264], [-6, -336], [137, -270], [115, -265], [115, 0]]`.
- Every layer of 30 or more gets two white windows, `h = Math.min(28, layer - 14)` high, centred in the layer, from x −90 to −64 and from x 64 to 90.
- A white door once the house is 66 high: `[[-17, 0], [-16, -58], [16, -60], [17, 0]]`, with a black knob of 5 x 5 at `(8, -30)`.
- With the roof, Tobit looks out: a yellow opening with a white edge of 5, `[[-40, -152], [40, -155], [40, -84], [-40, -84]]`, then `drawTobit(graphics, 0, -84, 0, 0)`.

## What stays

The four inks, the slanted plates and the black street hold on every frame. The cat, asleep and awake, the seven finds and the taller roofs of day 5 read as what they are. Black on yellow has 13.49 to 1.

## What only people can settle

Whether somebody who has read nothing chips on the right side with the first key, and whether they swing at the third brick without the sentence below.

## The closing look

Seven frames of commit `1958bc1` (English, seed 1, 1280x720) in `.scratch/look-pass/after/`, opened once by the art director. Every figure is whole, and the parts lie in the right order of depth. An agent's look; no person has played this build for this file.

**I expect that a person who reads no word can tell both: the side to chip from the lit brick, the worker and the one large white arrow, and the roof in danger from the lean, the thicker limit and its arrowheads.** The arrowheads appear from a lean of 4.2 degrees on, so a wall that starts between 3.5 and 4.2 shows the first two signs only.

### Repair now

1. **The news covers the first words about a broken roof.** When the first wall of a day falls on a house, the news plate lies above "Sorry about the roof!" and cuts the upper half of its "S". Measured on day 5: the news ends at x 376, y 324, and the words begin at x 307, y 279, so up to 69 x 45 pixels are shared. On day 1 the shared strip is 6 wide.
   `src/scenes/play-scene.js`, `refreshHud`: take `phase` from the round too, and hide the news as soon as the first wall is down: `this.newsText.setVisible(phase !== 'dust' && (!isStarted || wall.number === 1))`. The words keep their place at x 640, y 330.

### For the owner's eye

- The raised hammer touches Tobit's house: the end of its handle lies at x 1026, y 467, the corner of the roof at x 1023, y 466. With the two lower corners of the handle in `drawHammer` at `[-46, 145]` and `[-78, 140]` the gap is about 12 between the white edges.
- While the sky flashes white, a yellow wedge up to 10 high stays between the sky and the street at the left, for 0.32 seconds. The sky rectangle ends at y 580 and the street begins there at y 590.
- The white top of the wall reaches about 15 past the front on the right side and stays inside it on the left.
- Tobit's hat runs 4 into the black frame of his window, so its brim looks hung up there.
- The find on the rubble is larger than the worker: is that a joke or a mistake of scale?
- The new house with its bent storeys resembles a pagoda more than the crooked houses of the street.

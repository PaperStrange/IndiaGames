# Three looks for Out You Go!

`index.html` opens from its file address and shows the three looks moving. The button "Hold the moment" stops them at the picture of the captures. The held picture joins two moments of one throw: the flight, and the legs in the snow after it. In the moving sample, as in the rule, one of the two shows at a time.

The samples are drawn by an agent in code, with the canvas functions that a Phaser canvas texture also uses. No agent has looked at a picture. Sentences about how a look feels are expectations. The values are an agent's measurement, `measures.txt`, from `capture-looks.mjs`.

| Digit | Text contrast, lowest (limit 4.5) | Figure contrast, lowest (limit 3) | Smallest text at 844 × 390 (limit 14 CSS px) | Shared outline of the two players (0.6 at most) | Overlaps |
|---|---|---|---|---|---|
| 1 | 17.77 | 5.18 | 15.2 | 0.42 | None |
| 2 | 11.11 | 10.22 | 17.3 | 0.50 | None |
| 3 | 12.35 | 12.35 | 16.2 | 0.58 | None |

The figure contrast is the one of `docs/jam-readiness-2026-12-22/LOOK.md`: the clearest 15% of the figure's pixels against the median ground round it.

In all three looks one player is tall and thin with spiky hair and striped shorts, and the other is short and round with two hair buns and dotted shorts. The same head or figure stands beside each counter.

## 1. Torn Sampler

**The team's find, from outside the owner's requests and outside games.** The source is a folk craft: the cross-stitch picture that hangs framed on a living-room wall. The form itself points at the theme before anybody reads a word. It stands near pixel art, a family the owner picked (A-20).

The whole game is a cross-stitch picture, the kind that hangs framed above a fireplace. Every throw rips it, and the loose thread shows the way back in.

- **The capture shows:** the round player flying out through a torn wall on a loose thread, the tall player with red heat round the head at the fire on a red rug, two legs in a mound of white stitches, a border of gabled fronts, hearts, keys and pine trees above and below, sewn labels for the counters, the clock, the goal line and the lesson.
- **Palette:** cloth `#e6d5ae`, white `#ffffff`, red `#a8142a`, blue `#1c3f86`, dark `#24140f`. Words are dark on white alone.
- **Type:** a bold serif system font on white labels with a dashed seam.
- **Figures:** small tables of letters, one letter for one stitch of 6 pixels. A flight is the same table turned by 90 degrees. The tall player is red, the round one blue.
- **Drawn with care:** the border and the torn threads.
- **What the picture says about the rule:** the rug takes the pattern of the one who is alone inside; the thread ties the hole to the one who made it.
- **Rule that breaks harmony:** everything sits on the grid of stitches except the torn threads.
- **Cost:** 35 minutes of an agent, an estimate: 15 for the poses of both players, 10 for the cloth and the rug as textures, 10 for the holes and threads at any place of the wall.
- **Risk:** the white snow on the pale cloth is quiet (1.45 to 1), so the cold may read less than in look 2. Figures move in steps of 6 pixels, which a person has to judge in motion.

## 2. Light Gets Out

It joins three of the owner's picks: Lamp behind glass (3), House lights (8) and Cut house (9).

One warm room burns in a black night, and every hole lets its light spill over the snow. Step into the light and you turn into a shadow; get thrown out and you freeze pale.

- **The capture shows:** the round player as a black shadow in the light that pours through the hole, splinters round the body, the tall player with a red face at the fire, two pale legs in the dark snow, a gable with a small lit window and a smoking chimney above the room, the clock written on the moon, an amber plate behind the counter that runs.
- **Palette:** night `#080b18`, snow in the dark `#22325f`, amber `#ffb52e`, ice `#cdeeff`, red `#f0402f`. Words are night on ice, ice on night, night on amber and amber on night.
- **Type:** a round bold system font without plates, on the dark strips.
- **Figures:** flat silhouettes in one ink. Each is drawn twice, pale in the dark and black where the light reaches, and the two meet at the exact edge of the light.
- **Drawn with care:** the fire and the edge of the light.
- **What the picture says about the rule:** light pours out of every opening only while one player is alone inside, which is when a clock of warm seconds runs. More holes give more light on the snow.
- **Rule that breaks harmony:** the red of the face and the fire is the one ink that ignores light and dark.
- **Cost:** 45 minutes of an agent, an estimate: 15 for the poses, 20 for the mask that turns a figure over at the edge of the light, 10 for beams at any hole.
- **Risk:** the two players share their inks and differ by outline alone, so a mix-up in a quick fight is possible. The gable is painted on ground where players walk, and somebody may take it for an obstacle. The mask needs a frame-time reading in Phaser.

## 3. Redrawn Plan

It starts from chart and diagram, a family the owner picked (A-20) and no game of the team has used.

You play on an architect's drawing with a bed, a bath and a table. Everything is ruled with a ruler except you two, and the drawing measures how far you threw the other one.

- **The capture shows:** the round player flying from a hole in the shape of the body, a dashed violet path and a dimension line that reads 4.5 m, the tall player at the fire inside rings of heat on red hatching, two legs in the snow, a bed, a bath, a table with chairs, the two doors with their arcs, trees as an architect draws them.
- **Palette:** paper `#bfeadd`, white `#ffffff`, ink `#14203a`, vermilion `#cf3218`, violet `#5b2ba3`. Words are ink on paper, ink on white, white on ink and paper on ink.
- **Type:** a bold system font with letters of equal width, in ruled boxes.
- **Figures:** white bodies with a dark outline; hair and shorts in the player's own ink.
- **Drawn with care:** the furniture and the dimension line.
- **What the picture says about the rule:** the hatching belongs to the one who is alone inside, and each throw gets its length.
- **Rule that breaks harmony:** the people, the holes and the path of a throw are drawn by hand over ruled lines.
- **Cost:** 30 minutes of an agent, an estimate: 15 for the poses, 10 for the plan, 5 for the dimension line.
- **Risk:** lines everywhere compete with the figures in a busy moment (A-26). Furniture looks like something to bump into, and the rule has no such body. A plan is a cool thing, so the warmth has to come from the fire and the faces alone.

## Order

1. **Torn Sampler (1).** The readers of the theme cards found heat and a fight for a place, and this form adds what they missed without a word. I expect it to be the picture that nobody else at a jam shows, and a hole in a stitched picture is a joke that a room gets from afar.
2. **Light Gets Out (2).** It explains the points best, because light pours out exactly while a clock runs, and it has the highest figure contrast after look 3. It ranks second because a dark scene with one warm light is a common picture among games.
3. **Redrawn Plan (3).** It carries the theme through bed, bath and table and costs the least. It ranks third because it has the most lines round the figures and the least warmth.

Expected pick of the owner, for the score of card A-11: Light Gets Out, because it joins three looks that the owner has picked before.

## What only people can settle

Whether the theme reaches a viewer without a word, whether the two players stay apart in a quick fight, whether the stitches read from the back of a room, and which look makes a passer-by stop.

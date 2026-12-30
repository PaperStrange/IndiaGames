# The look of Open After Ten, version 0.3.0

The direction with its reasons is `docs/look-study-2026-12-30/README.md` on branch `checkpoint/look-study-shop-2026-12-30`. This file holds what is built: the rules as they stand after a second look on 30 December 2026, their figures, and the state of each change. **Where the two differ, this file counts.** Every figure is an agent measurement or a calculation. Whether the picture attracts is decided by the owner's eye.

## The stance

The street has been switched off, and every person in it is a lamp that is running out. People have no colour of their own: they are blue-grey in the dark and wear the colour of the fruit that they are fed.

Pixels are pixels of the game, 1280 × 720. "Seat" is the x of a place: 400, 720, 1040; the shelf stands at 150.

## The second look (row 0)

The `art-director` measured `02fb8ff` and read five parts against it. The `independent-reviewer` challenged the same five parts from the text and the code. Verdict on all five: repair.

| Part | Verdict | The rule now | Reason |
|---|---|---|---|
| The dark sweep | repair | The street goes dark when the beam appears, and each person's light returns once the beam's centre has passed seat − 60. The parts, the ring of alarm, the glow and the texts keep their light. With reduced motion everything returns together when the beam goes. The beam stands behind the people. | A sweep lasts 1.0 second and comes 11.8 times on the night `inspection` in the model, so a full second of dark each time would take 12 of 60 seconds and hide who is short of light. At most two flashes in one second, under the limit of three in WCAG 2.3.1. |
| The quiet flesh of the sealed fruit | repair | Quiet mint flesh, a rim of full mint of 8 pixels on all four sides, a navy label. No second, lighter texture for either fruit. | The glow has 3.4 to 1 on the quiet mint and 1.08 on the mint of version 0.2.0. A lighter strip would lower it to 2.6, below the 3 to 1 that every figure keeps. The second of three cuts runs through the label. |
| The near view | repair | 144 wide (seat − 136 to seat + 8), y 212 to 476. Head 184 to 200 high, shoulders 64 or more. Speech at y 168 between x 252 and 1098. | At 160 wide it covers the lid of the roof box. A head of 256 leaves 8 pixels for the shoulders. The speech ran into the door sign. |
| The lit door | repair | Door x 1208 to 1272, y 236 to 476. The sign ends at x 1272. The window of the door is lit for a farewell and on the morning page. | The part, its ring and the wanted fruit of place 3 end at x 1204, and this is the one free column. |
| The eight signs and marks | repair | The table under C4. A mark is worn, stuck on, spilled or painted, and is never a trait of a body. | Three dots between the eyes, a ladder of lines, stitches, uneven eyes and a missing tooth can be read as the sign of a group, as scars or as mockery. A scarf up to the nose hides the mouth. |

### What was measured at `02fb8ff`

| Measure | One person, wild fruit, place 1 / 2 | Three people with 8, 5 and 2 blocks |
|---|---|---|
| Darker than lightness 35 | 91.8 / 92.0% | 86.0% |
| Lightness 35 to 72 | 4.3 / 4.5% | 9.6% |
| Cells without edges | 63.3 / 63.7% | 56.7% |
| Strong colour, and its share on people and goods | 2.1 / 2.5%, 36 / 46% | 2.9%, 53% |
| Largest rectangle without an edge, y 64 to 480 | 19 / 10% | 7% |
| Detail in the top 31% of the height | 46 / 47% | 39% |

Version 0.2.0 moved none of the figures of one person by more than one point against the version that the owner saw.

## The rules of the nine changes

The inks and the steps of light are those of the direction's table, with one change: the shade side of a person is slate with 15% navy, `#596696`, which keeps 3.06 to 1 on the navy edge. The two rows for flesh in the glow fall away with the second texture.

### C1. The machine part is the lamp

The patch as the direction describes it: centre seat + 24, y 406; reach 205 × √(blocks ÷ 8), 90% of it for a person who is not faced; width 0.8 of the reach to each side; inner step 62%, moved right by 0.24 of the reach onto the part; between y 232 and the counter. Coral light on the wall is mixed with 28% and 48% coral. It ends at x 1200. The side of the body that faces the part, the arm and the farewell figure take the light, and every person gets a navy edge of 4.

Checks: one person, patch at 4 blocks 50% to 75% of the area at 8. Three people, lit share of the whole wall, with the part of it that stands behind the people, 45% or more at 8 blocks each, 25% or less at 2, 0% at none. The share of the wall that is free of people is measured beside it and has no limit. A dark column of 8 or more between two patches at each faced place. Every lit step lighter than the dark wall. A person keeps 3 to 1 on the navy edge. The coral part has 2.48 to 1 on the inner coral step of the wall and is carried by its navy edge, which counts only when it goes all the way around.

### C2. Only the place under the knife has the full light

The pool as the direction describes it: 256 and 176 to each side, 128 and 88 above and below y 548. While a question is open it stays at the faced place. None in the morning.

The sweep as in the table above. In the middle of it the beam on the wall lies behind the people in full cream; over the wood it keeps its present form.

Checks: lit wood lies only around the knife at each of the four places. With the same blocks the faced patch is larger than another; with 6 blocks or fewer it is smaller than another's with 8, because the size of a light shows first whose is short. The pool says who is served. In the middle of a sweep no lit step of a person ahead of the beam and no pool is on the screen; after the beam has passed seat − 60 that person's patch has the area of before.

### C3. Full colour belongs to people and goods

Windows of served people in quiet coral and quiet mint, in full ink when the rent is paid. The bright edge of the counter is wood step 2, and cream inside the pool. The dial of the meter and its unlit dots take the ink "the meter at rest". A lit dot stays coral, because it counts a wild sale.

Checks: while a night runs, no pixel of pure coral or pure mint lies outside the boxes of the people, their parts, the fruit, the shelf, the roof box, Osric's gift, the tools, the answer plates, the knife and the meter's dots. With one person and a wild fruit, 80% or more of the pure coral and pure mint pixels, counted together, lie on people and goods. The first mark of the attention model lies on no part of the status display.

### C4. Eight people

Each body with its sign is 144 wide (seat − 136 to seat + 8), y 276 to 476, in blocks of 8. In rows 0 to 4 (y 276 to 316) a sign may reach to seat + 72. The face stands in a box of 80 × 72 in blocks of 4, y 308 to 380, with open corners at the jaw, so that the chin ends above the knife. The mouth is visible in its three states: waiting, worried, served. Each cream eye has a navy ring of its own, with skin between the two rings, between eyes and mark, and between mark and mouth. A served person closes both eyes. A mark has strokes and gaps of 8 or more (4 is allowed for one bar of 16 or longer) and at most two pieces.

| Person | Sign in the outline | Mark on the face |
|---|---|---|
| Wenna (`baker`) | a scarf with a knot and two hanging ends at the left | flour on the right cheek |
| Osric (`reader`) | a tall flat cap with the dial, a listening horn at the right | one long eyebrow drawn with a pencil |
| Mirrin (`reseller`) | a rack of old parts rising beside the head at the right | a price label stuck on one cheek |
| Lorcan (`poster`) | a stage collar with one high wing at the right and a low one at the left | a painted star with four points below one eye, each point 4 wide |
| `stranger-0` | a rain hood with a long peak to the right | a wet leaf stuck on one cheek |
| `stranger-1` | a cat on the left shoulder, touching the head | a dab of cream on the tip of the nose |
| `stranger-2` | a long tuft of hair blown to the right | a clothes peg on the nose |
| `stranger-3` | a folded umbrella across the back, its grip at the right | a square plaster on the right cheek |

A stranger who arrives while the same stranger waits or leaves takes a free body of the four. The choice belongs to the picture.

Checks: five or six colours cover 90% of a face with light on it, four or five of a face without light, where five inks are all there is. With light the lit half of the skin, read without navy and cream, is 10 or more steps of lightness above the other; without light the halves are at most 3 apart. One further ink, slate with 40% navy (`#444f7b`), may stand inside a figure, away from its outline and its jaw. The white of an eye and the mark have 7 to 1 or more on their ground; the line of a closed eye has 3 to 1 on the skin. The face fills 0.55% of the picture or more and shares no pixel with the knife. All 28 pairs overlap by 0.65 or less in the outline of rows 0 to 12, head and sign. No body or sign touches a part, a wanted fruit, a body of another seat, the roof box or its lid. In a played night no two seats show the same body. Three people at 8 blocks: 16% or more of the picture between lightness 33 and 72. The band begins at 33 because the lit step of the wood has a lightness of 34.7. With each faced place in turn the picture has 19.7% to 21.4% from 33. Read from 35, the band of the study, it has 12.3% to 15.3%, against 9.3% at `02fb8ff`.

### C5. A street that the light finds

Six houses with the ledge at y 224 to 232, one door frame in grey and brick courses inside a patch. Houses 3 and 5 take a second ink, slate at 20% in navy (`#212c50`); house 2 has a stepped gable, house 4 a chimney, and the tallest roof stands at y 80. The wall corners stand between the people, at x 252, 576 and 896. The door stands at x 1208 to 1272, y 236 to 476, in the last house. Its window is x 1224 to 1256, y 284 to 332, dark while a night runs and lit in cream during a farewell. The sign hangs above it with its right end at x 1272. Osric's gift stands on a roof, centre (1026, 106), clear of every window and of the volume line. The bell and its frame are slate with a cream clapper; the stall has a slate frame and canopy with coral fruit. The window of the door has a grey cross, 4 wide. The fine of the meter stands at y 201 and its dots at y 173.

Checks: every window inside a house. Three roof heights or more, neighbouring houses in different inks, nothing of a house above y 76. No wall corner within seat − 136 to seat + 164. Cream on 5% or less of the bell. No cream piece in the door larger than 14 × 24. 8 pixels or more between the fine and the ledge in three languages. Largest rectangle without an edge between y 64 and 476: 10% of the picture or less with nobody, one person and three. 30% or more of the cells without edges. Slate 3 to 1 on the wall. The window of the door is visible in full on a full night with a farewell.

### C6. The counts take one row

Coins, rent, goal and time in one row at y 52, level with the two controls; it reaches down to y 72. The bar of the shelf is slate. The best week moves to the pause screen. The search line stands at y 100 and is at most 712 wide. With reduced motion the search ring rests at x 488.

Checks: while a night runs, no text that stands still between y 76 and 224, apart from the door sign, the meter's penalty and the speech of a near view. The row and the two controls hold 12% or less of the tiles with detail with one person. The layout suite passes in three languages.

### C7. The person who asks comes near

As in the table of the second look. Face in blocks of 4, the rest in blocks of 8, with the same sign, mark and light, waiting and worried. The person's part stays beside it. The reply after the answer stands at y 248.

Checks: head 184 to 200 high (26% to 28% of the picture) and at most 1.55 times as high as wide, shoulders 64 or more. No shared pixel with the roof box, its lid, the own part, the gift, the door sign, the ring at rest or a neighbour, at each of the three places. Gone in the step after the answer. The layout suite passes with the search line, the speech and both plates together.

### C8. The light stands on every page

As the direction describes it. On the title the name stands at y 168 and its line at y 268. The morning light at the door lies in x 1144 to 1280, y 232 to 476, in the one cream step, and goes when the shop opens.

Checks: pixels in named light steps above zero on the title, in play, on the morning page and on every page of the ledger. Every text on a lit step keeps 4.5 to 1, a pulsing line also at its weakest moment (`alpha` 0.75). The first news line of the morning begins at y 236 or below, clear of the ledge, with 12 pixels or more between the lines in three languages.

### C9. The fruit holds the light

The wild fruit is 176 × 96 with a coral rim and flesh that gets deeper in two steps towards the core. The sealed fruit keeps 224 × 104. Both textures are 224 × 128, so that the leaf fits.

Checks: the wild fruit covers 1.4% of the picture or more. Four tones each cover 3% or more of the wild fruit, and three of the sealed one: full mint, quiet mint and the navy of its label. A fourth between the two mints would take the glow below 3 to 1. The cream bar of the glow has 3.0 to 1 or more on every tone of the flesh; the rim is left out on all four sides, and the bar is read at full strength. Pure mint covers 20% or more of the sealed fruit. The rim has 3 to 1 on wood step 2. Wild and sealed overlap by 0.60 or less. The night of seed 1 ends as at `02fb8ff`.

## State of the changes

| Change | State | Measured |
|---|---|---|
| C1 | done | One person: 57.9% of the light at 4 blocks against 8. Three people: 60.8% to 61.5% of the whole wall at 8 blocks (43.6% to 44.7% beside the people), 20.2% at 2, 0% at none. The dark column between two lights is 16 wide or more. |
| C2 | done | Lit wood only around the knife at four places. Faced light against another with the same blocks 1.09 or more; with 6 blocks 0.96 and with 4 blocks 0.68 of another's with 8. No lit step in the middle of a sweep. |
| C3 | done | 0 pixels of pure coral or mint outside people and goods, and 93.6% on them with one person. The first mark of the attention model lies at (712, 456), in the middle of the counter. |
| C4 | done | Outlines overlap by 0.57 at most. Lit skin 11.1 steps or more above the other half. Eyes and marks 15.0 to 1. Face 0.55% or more. 20.9% to 21.8% of the picture between lightness 33 and 72. |
| C5 | done | Largest rectangle without an edge 7.0% with nobody, 7.0% with one person, 4.2% with three. Cells without edges 62.3%, 54.8%, 45.2%. |
| C6 | done | The row and the two controls hold 7.7% of the tiles with detail. No still text between y 76 and 224. |
| C7 | done | Near heads 192 and 184 high, shoulders 72 and 80, outline 1.50 and 1.41 times as high as wide. No shared pixel with anything around it. |
| C8 | done | Light on all 11 pages that were measured. Lowest text on a lit step 6.94 to 1, a pulsing line at its weakest 4.75 to 1. |
| C9 | done | Wild fruit 1.44% of the picture, four tones; sealed three. Glow 3.11 to 1 or more on wild flesh, 3.39 on sealed. Outlines overlap by 0.57. The night of seed 1 ends with 163 coins earned, 29 served and 0 lost. |

The figures come from `node tests/light-browser.mjs`: 114 rules, each printed with its limit.

A frame with three people takes 15.6 to 16.5 ms in a browser without a graphics card, against 9.6 to 9.8 ms at `02fb8ff`. The ground takes the most of it, 10.8 ms. No physical graphics card has been measured.

## What the art director still finds weak

1. The sweep: person, part and speech cover most of the beam, so it can read as a pale patch behind a person.
2. The morning page: text and plates with nobody on it, and one small light at the right edge.
3. The ledger after the first night: a dark middle without a figure, and a line about Wenna without her picture.
4. The counter: the wood at the left of the pool is one large dark area, about a fifth of the picture.
5. The head of near Wenna is still longer than her head at the seat.
6. The search ring: a line of speech covers its upper or lower edge in the near view.
7. The clothes peg of `stranger-2` can be taken for teeth or a fish bone.

## Open for the owner's eye

Whether the dark sweep is felt as a threat or as a fault of the picture; whether the four strangers are remembered after one night; whether a near face is worth its place.

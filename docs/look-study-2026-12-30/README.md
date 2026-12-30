# The look direction for Open After Ten

Written by the art director on 30 December 2026. The studies behind it, with the address of every outside picture, are in [`STUDIES.md`](STUDIES.md).

This folder stands on the checkpoint branch `checkpoint/look-study-shop-2026-12-30` and stays out of `main`.

## The owner's words

On 30 December 2026 the owner saw three frames of the demo and wrote:

> "Well the first glimpse on the three frames you provided seem not so attractive for me compared to the example game, I mean, the example is not used to copy and paste, it should be served as a indicator for you to explore more kinds of game within time range"

Two earlier directions weigh on every line below. On 16 December 2026: "I would like to experience those games with strong sense of personal art style instead of always keeping a harmony, warmful design" (card A-1), and "where to be delicate on details where to be pixel-like need balance" (card A-2).

## How to read this file

- **The demo** is `open-after-ten/` on branch `open-after-ten`. The three frames came from commit `ca4d56f4`, and every number about "today" was measured on them. The changes are written for commit `783eb592`, in which Tollbright's meter and its search light are part of the night.
- **Pixels** are pixels of the game, whose picture is 1280 × 720. A light **step** is one flat colour. **Lightness** runs from 0 (black) to 100 (white).
- **"Calculated"** marks a value from a script that applied the rules below to the pixels of the first frame and measured the result. It shows that the limits can hold together. Nobody has drawn or seen the changed game.
- **"I expect"** marks an opinion of the art director. Every other number is an agent measurement. No person has been asked yet.

## The stance

**The street has been switched off, and every person in it is a lamp that is running out.**

The light in the picture comes from the machine parts of the neighbours. It lies on their faces, on the wall behind them and on the counter, and it shrinks with the share of light that they have left. A player who loses people makes the picture dark.

This takes the look that the owner picked on 22 December 2026 at its word: "The board sits in the dark like a stage, and only what a player can reach next is lit." It also shows what the design record of the demo calls its distinctive experience: "the neighbours' light is the score, the clock and the lamp of the street at once."

**The team's find, which nobody asked for:** people have no colour of their own. They are blue-grey in the dark, and they wear the colour of the fruit that they are fed, coral or mint. One rule covers eight people and two fruits, and code holds it in a few constants.

**The rule that breaks harmony on purpose:** when the company's search light sweeps the counter, every coral and mint light on the wall and the pool on the counter go dark for the 0.7 seconds of the sweep, and the pale beam is the only light in the street. The parts keep their blocks, so nobody loses the count. The event comes after a counted number of wild sales, six on a usual night.

## The gap

| Picture | Darker than 35 | From 35 to 72 | Cells without edges | Strong colour | Share of the strong colour on people and goods |
|---|---|---|---|---|---|
| Demo, frame 1 | 91% | 5% | 62% | 2.6% | 38% |
| Demo, frame 2 | 92% | 3% | 60% | 0.3% | 39% |
| Example, two pictures of the shop (P0, P7) | 55% | 38% and 42% | 9% and 8% | not measured | not measured |
| That's Not My Neighbor, pictures 2 and 7 | 58% and 59% | 31% and 28% | 32% | 2.2% and 2.6% | not measured |
| Venba, picture 3, at night | 92% | 8% | 65% | 8.3% | 97%, on the two people alone |

1. **The light touches nothing.** Frame 1 has 33 things that the story calls light, and none of them changes the colour of a surface. The example's shop has twelve lit surfaces, and beside one of them the wall goes from lightness 55 to 41 within 42 pixels.
2. **The darkness is given to nobody.** The night picture of Venba is as dark and as calm as the demo, and it belongs to a game whose art is praised. There 97% of the strong colour lies on two people. In frame 1 it is 38%, and most of the remainder is in a row of small windows.
3. **The middle steps are missing.** 3% to 5% of the demo's picture has a lightness between 35 and 72. In four room pictures of the example and of That's Not My Neighbor it is 28% to 42%. A shape in the demo has one tone, so no side of it faces a light.
4. **The face holds three marks.** The head has the size of the heads in the example's room, 12% of the height of the picture. Inside it are two eyes and one mouth in one flat colour. A face in the example has six tones.
5. **The two frames show one person twice.** The body is the same to the pixel. Eight people share four bodies, and the outlines of their heads overlap by 58% to 78%.
6. **The detail stands in the counts, and the place is missing.** The top 31% of the height holds 50% of all detail in frame 1. Windows hang on plain navy with no house around them, and the largest part without an edge is 17% to 19% of the picture, beside the only person. The third frame is a table with 45 texts and no drawn scene.

By these measures the three frames stand nearest to the example's three menu pages: 92% to 96% darker than 35, and 57% to 62% of the cells without edges. I expect that this describes what the owner met, a page of information where a scene was awaited.

## What stays

- **House lights**, the owner's pick, with its seven inks, its blocks of 8 pixels and its footlights.
- **The dark.** The sky stays navy, and in every calculated picture 86% or more stays darker than lightness 35.
- **Coral is wild and mint is sealed**, and shape says the same: round with a leaf, square with a label.
- **The rules, the texts and the tuning.** No change touches `rules.js`, `nights.js`, `week.js` or a number in `tuning.js`.
- **The three floors** of card A-4: text of 14 CSS pixels, touch targets of 44, text contrast of 4.5 to 1. A figure keeps 3 to 1.
- **Two things drawn with care** (card A-2): the face of a neighbour, near and far, and the cut fruit. Everything else is flat on purpose.

## The inks and the steps of light

Light adds named steps to the seven inks. Each step is a mixture of two inks, every step is one flat colour with a sharp edge of 8-pixel blocks, and no gradient is used. This keeps the look clear of the closed direction "layered warm light" (card A-3). A colour that is neither an ink nor a named step is an error, apart from the blended edge of letters and curves and the beam during its sweep.

| Step | Mixture | Value | Lightness | Contrast that was calculated |
|---|---|---|---|---|
| The wall in the dark | navy, 15% slate | `#1d274a` | 17 | slate 3.2, cream 12.8 |
| A house above the ledge | navy, 30% slate | `#2a355a` | 23 | 1.4 on navy, cream 10.5 |
| Coral light on the wall, 1 and 2 | wall, 20% and 34% coral | `#4a384d` `#6a434f` | 26, 33 | 1.4 and 1.8 on the dark wall; coral 3.2 or more, cream 7.3 or more |
| Mint light on the wall, 1 and 2 | wall, 20% and 36% mint | `#3c5067` `#55717f` | 33, 46 | 1.8 and 2.8 on the dark wall; mint 4.2 or more, cream 4.6 or more |
| Cream light on the wall | wall, 15% cream | `#3f455c` | 30 | 1.5 on the dark wall; cream 8.3 |
| Light on the wood, 1 and 2 | wood, 10% and 20% cream | `#58352f` `#6a4a40` | 26, 35 | coral 3.1 or more, cream 6.9 or more |
| The shade side of a person | slate, 25% navy | `#505d8b` | 40 | 2.7 on the navy edge |
| Coral light on a person, 1 to 3 | slate, 45%, 65%, 90% coral | `#ab7683` `#c97874` `#f07961` | 55, 59, 64 | the brightest has 3.0 on coral step 2 |
| Mint light on a person, 1 to 3 | slate, 35%, 50%, 70% mint | `#83a0b9` `#90b4c1` `#a0cecc` | 65, 71, 80 | the brightest has 3.0 on mint step 2 |
| A quiet window | navy, 60% coral or 50% mint | `#9f544d` `#64888b` | 45, 54 | 3.1 and 4.4 on a dark pane |
| The meter at rest | navy, 50% cream | `#88857e` | 56 | 4.0 on the dark wall |
| Wild flesh, middle and core | coral, 18% and 36% navy | `#d46953` `#a9574e` | 57, 47 | cream 3.1 and 4.5; on the coral rim cream has 2.3 |
| Sealed flesh in the glow | mint, 40% navy | `#759d9b` | 62 | cream 2.6; on the flesh at rest, the quiet mint, cream has 3.4 |

Every body, arm and farewell figure gets the navy edge of 4 pixels that the machine parts have today. Slate has 3.7 to 1 on that edge, so a person stays separate from the wall wherever the light lies.

## The nine changes, by effect for each hour

**The order** is the order of building. C2, C5, C7 and C8 use what stands before them. One `game-artist` does all nine, because each of them writes to `house-lights.js`, `art.js` or `play-scene.js`.

**The hours** are estimates for the team's `game-artist` agent, with its checks. The one record behind them is the wave record of 29 December 2026: two rewritten check suites with all repairs took 31 minutes. No record exists for drawing eight people, so the lead sets the figure of C4.

**The checks** go into a new suite, `tests/light-browser.mjs`. It opens the staged screens of `tests/look-measures.mjs` with reduced motion and reads the pixels as `tests/look-browser.mjs` does. After every change `npm run check:quick`, `npm run check:layout` and `npm run check:look` pass as well.

### C1. The machine part is the lamp (0.7 hours)

- **Change.** Behind each person a patch of light in the colour of the part lies on the wall between y 232 and the counter, in two flat steps. Its centre is at seat + 10, y 406. Its reach is 232 pixels times the square root of (blocks ÷ 8); the width is 0.8 of the reach to each side, and the inner step has 62% of the reach. The faced person has the full reach and another person 70% of it, so patches are 186 and 130 pixels wide to each side and never meet. With no block left the wall is dark. The side of the body that faces the part, the arm and the farewell figure take light too. A person who has not answered yet has mint light, as the part shows today. A patch is drawn again only when its number of blocks or the faced place changes, and at the start and end of a sweep.
- **Files.** `src/looks/house-lights.js`, `src/look.js` (the values that the ground of `play` receives: place, colour and blocks of each person), `src/scenes/play-scene.js` (`refresh`), `src/scenes/title-scene.js`, `src/art.js` (`createBodyTextures`, `addNeighbourFigure`).
- **A program checks.** One person: the patch at 4 blocks has 50% to 75% of the area at 8 blocks (calculated 62%). Three people: 45% or more of the visible wall is lit at 8 blocks each (calculated 54%), 25% or less at 2 blocks (18%), and 0% at none. Between two patches at least one column of 8 pixels is dark, for each of the three faced places (calculated 8). Every lit step is lighter than the dark wall. Every figure keeps 3 to 1.
- **On a screenshot.** I can say whose light is short without reading a number.
- **Why it attracts.** A light that reaches a wall has a source at which a viewer can point, and one sentence describes it (card A-19). It gives the picture its middle steps and shows the rule at the same time (card A-24).

### C2. Only the place under the knife has the full light (0.2 hours)

- **Change.** A pool of cream light lies on the wood under the knife, in two flat steps: 256 and 176 pixels to each side of the knife, 128 and 88 above and below y 548. It moves with the knife and goes to the shelf as well. All other wood stays dark. In the morning, while the knife is put away, there is no pool. During the sweep the pool and all patches are dark.
- **Files.** `src/looks/house-lights.js`, `src/look.js`, `src/scenes/play-scene.js`.
- **A program checks.** The knife at each of the four places: below the bright edge of the counter, lit wood lies only around the knife. With the same number of blocks, the patch of the faced person has at least 1.5 times the area of another person's patch (calculated 1.65 at 8 blocks and 1.80 at 4). In the middle of a sweep no lit step of the wall and no pool is on the screen.
- **On a screenshot.** I cover the knife with a grey box and can still say who is being served.
- **Why it attracts.** This is the idea that the owner picked. That's Not My Neighbor keeps its whole event in one window with 32% of the picture; here the one place is a light that walks along the counter.

### C3. Full colour belongs to people and goods (0.2 hours)

- **Change.** The windows of served people use the quiet coral and the quiet mint. In the moment in which the rent is paid, every window burns in its full ink. The bright edge of the counter becomes wood step 2, and it is cream only inside the pool. The dial of the meter and its unlit dots use the ink "the meter at rest"; a lit dot is full cream.
- **Files.** `src/looks/house-lights.js` (`WAY_INKS`, `addCounter`, `titleWindows`), `src/art.js` (`meter`, `dot`).
- **A program checks.** While a night runs, no pixel of pure coral or pure mint lies outside the boxes of the people, their parts, the fruit, the shelf, the roof box, Osric's gift, the tools, the answer plates and the knife. In a picture like frame 1, 80% or more of the strong colour lies on people and goods (today 38%, calculated 83% with this change alone). The first mark of the attention model lies on no part of the status display.
- **On a screenshot.** I name the three strongest colours that I see, and each belongs to a person or to a fruit.
- **Why it attracts.** The night picture of Venba gives 97% of its strong colour to people. In Wilmot Works It Out the framed pictures own it, with 56% inside them and 0.6% outside. One reserved privilege leads the eye.

### C4. Eight people, each with an outline, a face and one odd mark (1.4 hours)

- **Change.** Eight bodies replace the four. A body stands on the counter line, is 160 pixels wide and 200 high with its sign, and keeps its blocks of 8. The face is 80 × 64 pixels in blocks of 4, between y 300 and 372, above the knife. It has a shade side, a middle and a lit side towards the part, a navy band under the hat or hood with two cream eyes in it, a nose, and a mouth with three states: waiting, worried, served. Each person has one sign that an outline alone shows, on one side only, and one odd mark on the face, drawn in cream on navy. A second stranger who arrives while the same stranger waits takes a free body from the four strangers. That choice belongs to the picture, so the rules and their seeds stay. Wenna, Osric and two strangers are drawn before the other four.

| Person | Sign in the outline | Odd mark on the face |
|---|---|---|
| Wenna, the baker | a tied scarf with two long ends | a bar of flour across the nose |
| Osric, the meter reader | a tall cap with a listening horn at its side | one long eyebrow, with none on the other side |
| Mirrin, who sells old parts | a rack of old parts at one shoulder | one missing tooth in a wide mouth |
| Lorcan, the retired performer | a stage collar wider than his head | a painted diamond below one eye |
| Stranger 1 | a rain hood with a long peak to one side | two eyes at different heights |
| Stranger 2 | a cat on one shoulder | three stitches on the chin |
| Stranger 3 | a scarf wound up to the nose | a row of three dots between the eyes |
| Stranger 4 | a folded umbrella across the back | a small ladder of lines on one cheek |

- **Files.** `src/art.js` (`BODY_HALVES`, `BODY_OF_PERSON`, `MOUTH`, `createBodyTextures`), `src/scenes/play-scene.js` (`addNeighbour`), `src/scenes/title-scene.js` (places), `tests/look-measures.mjs` (`outlineOverlap` on the heads).
- **A program checks.** Five or six colours cover 90% of a face (today one). With light on it, the lit half is at least 10 steps of lightness above the other half; without light the halves are at most 3 apart. Eyes and mark have 7 to 1 or more on their ground (cream on navy: 15.0). The face fills 0.55% of the picture or more (today 0.28%), and the boxes of face and knife share no pixel. Every one of the 28 pairs of heads with their signs overlaps by 0.65 or less in outline (today 0.58 to 0.78). No body or sign touches the part, the wanted fruit or the body of another seat, or the roof box. In every reading of a played night no two seats show the same body. With three people at 8 blocks, 12% or more of the picture has a lightness from 35 to 72 (today 5%, calculated 11% before the new bodies).
- **On a screenshot.** I fill the people with black and can still name the four who have a name. At the width of the phone view, 844 pixels, I can tell a waiting, a worried and a served face apart.
- **Why it attracts.** The six customers of the example have six outlines and faces of six tones. That's Not My Neighbor makes a visitor memorable with one wrong count on a plain face. The face is also one of the two careful drawings of this demo, so the hours belong here.

### C5. A street that the light finds (0.4 hours)

- **Change.** Six houses of different height stand behind the people. Above the ledge at y 224 to 232 they have the ink of a house, and below it the ink of the dark wall. The house behind the meter keeps the dark wall's ink over its whole height, so that the unlit dots stay clear. Every window belongs to a house. The corners of the houses, the ledge and one door frame are drawn in grey, the ink of the window frames. The door stands at the right end under the door sign, behind the place where a person says farewell. Tollbright's meter hangs on the first house. Inside a patch of light the wall shows its courses of brick in the next darker step; outside the patch it is flat.
- **Files.** `src/looks/house-lights.js` (`addWindows`, one table of house shapes, one function for the brick pattern, `grounds.title`, `grounds.over`), `src/scenes/play-scene.js` (the place of `doorSign`).
- **A program checks.** Every window lies inside the box of a house. The roofs have three heights or more. Between y 64 and 476 the largest rectangle without an edge is 10% of the picture or less, with one person, with three people and with nobody (today 17% to 19%, calculated 4% to 5%). At least 30% of all cells stay without edges, so that the eye can rest (calculated 37% with three people at 8 blocks). Slate has 3 to 1 on the wall behind the people.
- **On a screenshot.** I cover all words and can still say what kind of place this is.
- **Why it attracts.** The place exists where somebody has light, and this rule is the team's own. The door also gives the sign at the top right the thing that it belongs to, which answers a part of finding F-9 of the cold play.

### C6. The counts take one row (0.4 hours)

- **Change.** Coins, rent, the goal and the time stand in one row at the top, beside the controls for sound and pause. The best week moves to the pause screen; the last page of the ledger shows it already. The line for the search stands at y 100, over the roofs.
- **Files.** `src/scenes/play-scene.js` (`createHud`, `create`, `ALARM_Y`), `src/scenes/pause-scene.js`.
- **A program checks.** While a night runs, no text that stands still lies between y 64 and 224, apart from the door sign and the penalty that the meter shows. The texts of the row and the two controls hold 12% or less of all tiles with detail in a picture with one person (today 15% in frame 1, calculated about 10%). `check:layout` passes in the three languages. The row has 1,064 pixels, and its texts need 816 in English, 714 in Japanese and 600 in Chinese at the sizes of today, measured with the fonts of one machine.
- **On a screenshot.** The first thing below the row is a roof.
- **Why it attracts.** The demo keeps its large, clear numbers and gives them less room, so the street and the people own the picture.

### C7. The person who asks comes near (0.5 hours)

- **Change.** When the knife stands before Wenna or Osric and a question is open, a near view of that person takes the place of the small figure: 160 pixels wide, from y 212 to the counter, with a head of 256 pixels, 36% of the height of the picture. It is drawn for this size in blocks of 8, with the same sign, the same odd mark and the same light. The person's own part stays in view beside it, and the knife is hidden at that moment, as it is today. The line for speech stands at y 168, above the head, for as long as the near view is there. The view goes in the same step of the game in which the answer is given, the light runs out or the player turns away.
- **Files.** `src/art.js` (two near views with two states each), `src/scenes/play-scene.js` (`refreshAnswers`, `speak`, `showAnswer`).
- **A program checks.** The head takes 35% to 40% of the height. The near view covers no pixel of a machine part, a wanted fruit or a body of another seat, and none of the person's own part. It is gone in the step after the answer. `check:layout` passes with the search line, the speech and both answer plates on the screen together.
- **On a screenshot.** In the picture of a question, the first thing I name is the person who asks.
- **Why it attracts.** The heads in That's Not My Neighbor take 43% to 44% of the height, and a near view in the example takes a quarter. The demo has two stories and shows each of them so far with a face of 0.28% of the picture.

### C8. The light stands on every page (0.2 hours)

- **Change.** On the ledger a pool of cream light lies on the counter at the lower edge, under the line that leads on. On the morning page the small window of the door burns in cream and lights the wall around the door, below the sign that the player is choosing. The title gets the patches of C1 for its two people.
- **Files.** `src/looks/house-lights.js` (`grounds.over`, `grounds.title`, `grounds.play`), `src/morning.js`.
- **A program checks.** On the title, in play, on the morning page and on every page of the ledger, the number of pixels in named light steps is above zero. Every text on a lit step keeps 4.5 to 1 (cream has 4.6 on mint step 2 and 6.9 or more on every other step of wall and wood).
- **On a screenshot.** I can point at a lit surface on each page.
- **Why it attracts.** One of the three frames of the first glimpse was a ledger page. A look holds through one rule that every page keeps (cards A-1 and A-34).

### C9. The fruit holds the light (0.3 hours)

- **Change.** The wild fruit on the board grows from 136 × 88 to 184 × 104. Its rim is coral, and its flesh gets deeper in two steps towards the core. The sealed fruit keeps its size and gets a mint upper edge, a quiet lower edge and flesh in the quiet mint; the gap that each cut opens is its opening. A second, lighter texture of each fruit is drawn once, with each step of the flesh one step lighter, and only a strip of it around the glow is shown with `setCrop`, as the slices are cropped today.
- **Files.** `src/art.js` (`FRUIT_BODIES`, `drawWildFruit`, `drawSealedFruit`), `src/scenes/play-scene.js` (`refreshBoard`).
- **A program checks.** The wild fruit covers 1.6% of the picture or more (today 1.0%). Four tones each cover 3% or more of a fruit. The cream bar of the glow itself, measured without its navy edge, has 2.2 to 1 or more on every tone of the flesh below it (calculated 2.26 or more). The rim of each fruit has 3 to 1 on wood step 2. The night of seed 1 ends with the same result as before, because a cut is judged by time.
- **On a screenshot.** I hide the glow and can still point at the place in the flesh where the light is.
- **Why it attracts.** In the example the largest and most careful drawing belongs to the thing under judgement. Here that thing is the fruit in the second before the cut.

**Together: 4.3 hours by these estimates.** After C1 to C3, 1.1 hours, every frame of a night has changed. A picture for the owner is worth sending after C4, because it needs somebody to meet.

## How the owner should meet it

The next pictures come from the running game at three moments:

1. A full counter: three different people with 8, 5 and 2 blocks of light, the knife at the one with 2.
2. Wenna asks her question, near, with both answer plates.
3. The same counter in the middle of the sweep, when the company's beam is the only light.

Frame 1 of today stands beside them. The question for the owner is: **"What do you want to touch or ask about?"** "Nothing" is a full answer too, and it means that light is the wrong means for this demo.

**Expected answer, written down before the owner looks (card A-11):** I expect the owner to name a person, and I expect C4 to weigh more than C1.

## The other half of the owner's words

The owner calls the example an indicator "to explore more kinds of game within time range". This file answers for the look of one demo. Which further kinds of game the team explores is a question for the lead and the `game-master`, and it is open. Four rules of this direction hold for any game in House lights, whatever its kind:

- A light has a source, and its reach shows a number of the rule.
- One place has the full light, the place where the player acts.
- Strong colour belongs to people and to things that can be used.
- Each person has one sign in the outline and one odd mark on the face.

## What belongs to the other games

The rooms, people, signs, layouts, colour pairs and words of the four games in [`STUDIES.md`](STUDIES.md) stay with those games. What this direction takes from them are counts and measures. Every shape and every colour above is made for Sconce Street, and all of it is drawn by code. The signs of the example's customers are listed in the studies, and a new sign in C4 is compared with that list before it is drawn.

## What a still picture cannot show

- **Motion.** Whether the light should jump from step to step or slide, how a person arrives in the dark, and whether 0.7 seconds of darkness are felt as a threat.
- **Whether the worry comes.** I expect that a shrinking light is felt earlier than a blinking ring. Only a person who plays can say so.
- **Where a person looks first.** The attention model compares colours and knows no faces.
- **What the owner disliked.** The remark compares whole pictures and names no part. The six differences are the art director's reading.
- **Whether the four games are liked for their look.** Their review counts cover the whole game, and a store page shows the publisher's choice of moments.
- **Drawing time.** C1 draws parts of the ground again during play, and no telephone has been measured.
- **A projected picture.** The dark steps have a lightness of 17 to 33, and card A-31 expects the darkest steps to go first in a room with light in it.

## Cards proposed for the knowledge base

The lead or the art director enters them in `docs/knowledge/art-direction.md` with the next free numbers.

| Lesson | Evidence | How to apply | Status |
|---|---|---|---|
| A game that the owner names is compared with ours at the first look, so our first pictures show its people and its place in the moment with the most at stake. | Owner's direction, 30 December 2026 (the words at the top of this file). Agent measurement: two of the three frames held one person, the same to the pixel, and the third was a table with 45 texts. | The art director measures the first pictures of a game beside three pictures that attract, before the owner sees them. | Direction for the words; hypothesis for the measures |
| A picture can be as dark and calm as our demo and still belong to a praised look, when its strong colour lies on people. | Agent measurement on one store picture each: Venba 3 has 92% of its pixels darker than lightness 35 and 97% of its strong colour on two people; frame 1 of Open After Ten has 91% and 38%. | A dark look states the share of strong colour that people and goods own, and a check reads it: 80% or more. | Hypothesis |
| A look named after light needs a light that changes the surface beside it, and the reach of that light can show a number of the rule. | Agent measurement: frame 1 has 33 things called light and no lit surface; the example's shop has twelve lit surfaces. Agent model: with two flat steps mixed from the wall's own ink, a lit wall has 1.4 to 2.8 to 1 on the dark wall and a figure keeps 3 to 1. | Each light step is mixed from the surface it lies on and is lighter than it, and its contrast with the wall and with each figure is calculated before anything is drawn. | Hypothesis |
| A person in a game becomes somebody through one sign in the outline and one odd mark on a plain face. | Agent reading of store pictures: the example's six customers have six different heads, and a visitor in That's Not My Neighbor is told apart by one wrong count or shape. Agent measurement: eight people of our demo share four bodies whose heads overlap by 58% to 78%. | The look record lists one sign and one mark for each person, and a check compares the outlines of all pairs. | Hypothesis |

# What the friends saw and the checks passed: defects in the files of 30 December 2026

Written on 1 January 2027 by `playtester`, an agent. No game was changed and no picture was opened.

## Evidence classes

| Mark | Meaning |
|---|---|
| [session] | The evening of 30 December: four friends, told by the owner, notes put together a day later |
| [played] | Automated demo QA: a script pressed real keys in the same file and read positions or pixels. It tells nothing about fun |
| [source] | Read in the source of the exact commit |
| [record] | A record of the team |
| [guess] | The team's guess, open until people say it |

**The play was informed.** I had read the owner's notes and the sources first. The script players are the bots of the games' own folders, which know the rules. That they won rounds says nothing about difficulty.

## Count by kind

| Kind | Defects | Which |
|---|---|---|
| Things that cover each other | 7 | C-1 to C-7 |
| Things that cut through each other | 6 | T-1 to T-6 |
| Movement out of step | 4 | M-1 to M-4 |
| Feedback that does not answer an act | 5 | F-1 to F-5 |
| Text walls | 4 | W-1 to W-4 |
| **Together** | **26** | Lift Your End! has 7 and a share of M-4. Mind the Neighbours has 7 |

## The three that damage most

| Order | Defect | What was observed | Who should take it |
|---|---|---|---|
| 1 | **F-1 with T-1, Lift Your End!** | The glass is drawn at the height of the hands. The rule uses a line on the ground between the feet, 57 px lower when the glass is low and about 161 px lower when it is raised. A pair that lowers the glass when the car has visibly left it loses the pane | `gameplay-engineer` with `game-artist` |
| 2 | **M-1, M-2, T-5 and F-2, Mind the Neighbours** | The worker changes sides without a step, walks backwards, and houses pass through him. For 55% of day 1 and 72% of day 2 no key changes one pixel | `gameplay-engineer` with `game-artist` |
| 3 | **C-1 and C-2, titles that cover** | The title of Truck Street lies for three seconds on the signs that teach Truck Street. The name of Small Hours and the line below it are printed into each other at every window size, on the phone too | `game-artist` |

## Why the checks passed

`npm run check` had passed twice in a row on the commits of Lift Your End!, Don't You Dare!, Now YOU Run!, Open After Ten and Mind the Neighbours [record: each `CHECKPOINT.md`]. I found no such record for `f8097c2` of Same Potato. I built Lift Your End! and Mind the Neighbours again and ran their checks: 108 and 61 unit tests pass. The layout check of Lift Your End! passes in 3,543 layouts and the one of Mind the Neighbours in 1,011, with the sentence "no standing text covers the wall or a house". The look check of Mind the Neighbours passes as well. **The defects below were in those builds while these checks passed.** [played]

| No. | Reason | Where it stands | What it hid |
|---|---|---|---|
| R1 | The layout check leaves out everything that moves: people, cars, glass, passing words. Its comment says so: they "pass beside and below the texts, so they are left out" (translated from the Chinese) | `tests/layout-browser.mjs` of five games. Same Potato has no such file | C-1, C-3, C-5, C-6, part of C-4 |
| R2 | The layout check plays with reduced motion. In Mind the Neighbours the street then does not slide: the picture changes once in the middle of a walk. The check never saw the movement that people saw | `reducedMotion: 'reduce'` in all five; `walkedShare` in `play-scene.js` of Mind the Neighbours | T-5, T-6, M-2 |
| R3 | No check compares the picture with the rule. The unit tests check the line on the ground and the pictures check the drawing | `tests/rules.test.mjs`, `tests/look-browser.mjs` of Lift Your End! | F-1, T-1, T-2, T-3 |
| R4 | No check reads how far a figure moves in one step. `frames-browser.mjs` compares the state of the rules at several frame rates and says that it cannot prove that movement looks smooth | `tests/frames-browser.mjs` | M-1, M-4 |
| R5 | A check proves that the order was carried out. The order of the look asked for the shaking heads, and the check measures that they shake | `LOOK.md` P6, `tests/people-browser.mjs` of Open After Ten | M-3 |
| R6 | No check presses a key in each phase and asks for an answer | all six | F-2 |
| R7 | The cold plays opened no picture and wrote that they could not judge "whether text covers pictures". The art director saw still frames: 14, later 7, of Mind the Neighbours | `REPORT-COLD-PLAY.md`, `LOOK-PASS.md` | T-5, M-1, M-2 |
| R8 | A known fault was kept. The look pass of Lift Your End! says of the turned, raised glass that the arms "cover most of the head of player 2 ... so this can stay". In Open After Ten the 25 seconds of the morning stood as an open question for people | `LOOK-PASS.md`, finding F-16 of `REPORT-COLD-PLAY.md` | T-4, F-5 |

The first commit of Mind the Neighbours is from 17:49 UTC on 30 December and the commit of the played file from 18:30 UTC. Its repairs after the cold play were seen by no second cold play. [record]

## Game 12, Lift Your End! 0.2.1 (`8f5f9f11`)

The owner: "new bugs found like clipping issues happened on turning the glass or crossing the road", and A and B "felt difficult to catch the timing and decide whether to move or stop, less than 3 round they gave up the play". **Reproduced: both the clipping and a cause for the timing.** That this cause is what A and B felt is a [guess].

### F-1. The glass breaks when the picture says that it is safe

| Try | Steps, by real keys | Result |
|---|---|---|
| The pair trusts the picture when it lowers | Round 1, glass across the first lane, both hold the lift key. Both let go when the back of the car has left the drawn glass by 5 px | The pane breaks 0.07 s later, at second 5.05: "Glass too low!" The car still had 130 px to go to the line of the rule. Three tries with three seeds gave the same moment, because the first car of a round always comes at the same time |
| The pair trusts the picture when it lifts | Second lane, cars from below. Both lift when the front of the car is 37 px from the drawn glass | The pane breaks 0.02 s later in all four tries that reached the place (seeds 2, 3, 9, 11; seconds 3.7 to 4.2). The car had not touched the drawn glass. In six other tries the script did not reach the place |

Frames: `lift-timing-lower-when-clear-seed-5-released-…` and `…-smash-…`; `lift-timing-lift-when-near-seed-3-lifted-…` and `…-smash-…`.

- **Cause.** `paneCrossesVehicle(workers, …)` in `src/rules.js` takes the feet of the two men. `paneEnd` in `src/art.js` draws the glass at their hands. The line on the ground is drawn 5 px wide at 40% opacity. At 300 px a second the distance is 0.19 s for the low glass and 0.54 s for the raised one.
- **Why it passed.** R3. **A check that fails:** at each smash and each car that passes, the drawn glass and the drawn car touch within 10 px of where the rule says so.

### T-1. A car drives through glass that is too low to let it pass, and nothing breaks

In every round on a street of cars that was carried level. The drawn glass overlapped a car for 0.8 to 1.7 s a round while it was below the height at which the rule lets a car pass, by up to 5,049 px² of a glass of about 9,500. Examples of one round 2: seconds 9.52, 15.18, 27.13, 39.10. Frames: `lift-clip-strangers-round-2-second-15.30-low-pane-over-car-…`. Cause, reason and check as in F-1.

### T-2. The turned glass stands inside a truck or a car

- Round 3 at second 13.93: 0.2 s inside a truck before it breaks, 3,850 px². Frame `lift-clip-strangers-round-3-second-14.05-turned-pane-over-truck-…`.
- Round 2 at second 46.82: 1.0 s inside a car, 3,918 px², and the glass stays whole. Frame `lift-clip-turned-round-2-second-46.93-turned-pane-over-car-…`.
- **Cause.** For the rule the glass has no width. It is drawn 52 px wide (`PANE_LOOK`). R3. **A check that fails:** the area that the drawn glass shares with a truck is 0 in every step before a smash.

### T-3. The glass grows by 44% when it is turned

A level low pane is drawn 182 px long and a turned one 262 px. Raised it goes from 205 to 262. The rule keeps 260. Steps: hold W and ↓ in the closed lane of round 1. Frames `lift-turn-low-second-0.0` to `1.2`. **Cause:** the hands reach toward the partner, and that reach shrinks with the turn (`layOutCarrying` in `src/sign-figures.js`). R3. **A check that fails:** the drawn length stays within 5% over a whole turn.

### T-4. The man who stands farther away is painted in front of the glass

Both men and their arms always lie above the glass: depth 20 and 30 against 10 in `src/scenes/street-view.js`. Turned low glass is hidden to 56%, level glass to 16%. Same steps and frames as T-3. R8. **A check that fails:** with the glass turned, the glass lies above the man whose feet are higher in the picture.

### C-1. The title of Truck Street covers the signs of Truck Street

- **Steps and second.** Play to round 3. From second 0 to 3.
- **Seen.** "Trucks: too tall!" and "New: fast trucks! One walks up, one down: the glass turns" cover the upper two truck signs whole (78% and 22%), the upper car sign whole (28% and 72%), two lane arrows whole, 68% of a waiting car and a fifth of the shop and the van. After two lost rounds a third line comes. The signs say in pictures what the words say.
- **Frames.** `lift-round-3-truck-banner-mac-2x-1440x780.png`, `lift-strangers-round-3-second-00.0-…`. In rounds 1 and 2 the title lies on the fence and the lanes for 2 s.
- **Cause.** `TRUCK_BANNER` in `src/scenes/play-scene.js` was moved up to y 112 and 194 so that the paint on the road stays free; the signs stand there. R1. **A check that fails:** no text that stands longer than a second covers a fifth of a sign, a car or a person.

### C-6. The words of an event lie on the men

"1 of 2!" covers 35% of a man and "Truck too tall: turn the glass!" covers 40% to 48% of the man who was hit, for 1 to 1.5 s (12 of 440 moments). Frames `lift-strangers-round-3-second-16.9-…`, `lift-smash-strangers-round-3-second-14.10-tall-…` (the same moment, counted from the start of the clock). R1, check as in C-1.

## Game 14, Mind the Neighbours (`7aec4f6`)

The owner: "obvious bugs like the sum lighting and character uncoordination when moving. The feedback of action was also bad", and "nobody made it to the day3 and nearly all of four found it boring to continue even after the day1". **Reproduced: the movement and the feedback. The light: in part.** Scripts reached day 3 in both runs, so no fault of the program stops a player there. Two days last about 2 minutes and 10 seconds, so all four stopped before that. Why they were bored is theirs to say.

### M-1. The worker is on the other side from one picture to the next

He jumps 244 px in 1/60 s, 22 times on day 1 and 13 times on day 2 (first at second 0.53, then 5.63, 10.72, 12.78). No picture lies between. **Cause:** `this.worker.setX(FOOT.x + this.workerSide * WORKER_X)`; `workerSide` changes with the chip, with a falling wall and with each new wall. R4. **A check that fails:** no person who is seen before and after a step moves more than 40 px in it.

### M-2. He walks backwards, and his feet do not fit the street

- In 7 of 11 walks on day 1 and 4 of 8 on day 2 he faces away from where he is going. At the start of a walk his side is set by chance, and his face follows the side.
- The street passes him at up to 1,350 px a second. His feet move at most 176 px a second. The ground and the stripes of the sky stand still while the houses slide.
- Frames: `neighbours-walk-1-1-step-01` to `81`; `neighbours-first-walk-second-2.77` to `3.67-mac-2x`. R2, R7. **A check that fails:** during a walk he faces the way of the street, and the ground moves with the houses.

### T-5. Houses, walls and rubble slide through him

In each of the eight walks that were measured on two days. Example, day 1, second 2.47 to 3.97: the rubble (58% of him lies on it), then a house (100%), then the next house (100%). In four of the eight the new wall passes through him as well (100%). He stands in front of all of it at one place. R2, R7. **A check that fails:** outside the moment of a chip, he shares no pixel with a wall or a house.

### T-6. The street runs behind the large hammer

The hammer, its count, the slots and the key word stand in the world at x 1036 to 1250. In every walk a wall and two houses pass behind them: up to 14,043 px of the wall behind the hammer and 8,295 behind the slots, and a "−8" half gone. R2. The layout check has a list of areas to keep free, and it asks the texts alone. **A check that fails:** the walk is played without reduced motion, and no part of a wall lies behind the panel.

### F-2. For more than half of the day no key does anything

| Phase | Day 1 | Day 2 | Arrow or Space pressed |
|---|---|---|---|
| The wall stands, the chisel is free | 15.3 s | 8.9 s | answers |
| The wall stands, the chisel rests 0.5 s | 12.2 s | 8.1 s | a mark |
| The hammer swings | 5.5 s | 2.8 s | 0 pixels change |
| The wall falls | 0 s | 0.4 s | 0 pixels change |
| Dust | 11.0 s | 8.0 s | 0 pixels change |
| Walk | 16.7 s | 32.5 s | 0 pixels change |
| **No answer at all** | **33.2 s, 55%** | **43.7 s, 72%** | |

**Cause:** outside `stand`, `chip` and `swingHammer` in `src/rules.js` return an empty list, and sound and picture both hang on that list, so there is no sound either. The cold play had named it (F-6), and the answer was "Stays". R6. **A check that fails:** press each key in each phase; the picture or the sound answers within 0.1 s, and no phase without an answer lasts longer than half a second.

### F-3. The light flashes, and equal blows push unequally

- "the sum lighting" can mean several things, and the owner has to say which. Measured: after each broken roof the whole sky turns from yellow to white in one picture (white goes from 15% to 65% of the picture) and back, while the picture shakes by up to 23 px. In the morning one brick at the foot of the wall goes on and off 11 times in 4 seconds. The street lamps of day 2 give no light, pass behind the hammer and are gone. Frames `neighbours-roof-flash-step-00` to `28`, `neighbours-newcomer-round-2-…`.
- One chip pushes the wall with 2.4 to 13.6 degrees a second, by chance (`push: 8, spread: 0.7`), and the picture of the blow is the same each time. [source]
- **A check that fails:** no more than a quarter of the picture changes its light in one step; the size of the answer grows with the push.

### C-4. Numbers lie on numbers

"+8" on "−8" (22% to 59%), the count of the hammer on "+3" (20% to 29%), "Behind the eighth brick: a medal" on "+3" (76%): 13 of 741 moments. On the title the swaying wall stands under the line of the keys every few seconds (572 px). Frames `neighbours-title-second-04`, `neighbours-practised-round-3-second-17.3`. R1 and R2.

## Game 11, Open After Ten 0.4.0 (`359eb9a3`)

The owner: "creepy facial expression and movement", and "the timer before opening the store and the difficult to notice how to cut various fruits perfectly". **Reproduced: the movement, the timer and the cut by measurement. The faces are for the art director's eye.**

### M-3. The heads shake eight times a second

- **Steps.** Start a night and leave every guest alone. In the last quarter of a guest's light (2 to 3.5 s) the head jumps 8 px from side to side 8 times a second, with no picture between the two places.
- A calm guest has two places as well: the head jumps up by 4 px and down again once a breath, and stands still in between. Of the 60 steps of a second 4 to 12 hold a change in most guests, and the others hold none.
- Frames `ten-people-waiting-loud-slant-second-00.0` to `14.5`.
- **Cause.** `SHAKE = { distance: 4, stepSeconds: 0.125 }` and `BREATH_HEIGHT` in `src/people.js`; each pose is one of two values. The look record asked for it, and it left open "whether people seem alive or restless". R5. **A check that fails:** the head passes through at least three places between two ends. Whether that is still creepy, people have to say.

### F-4. A missed cut says "Missed" and no more

- A press counts within 0.15 s of the glow, once a second. Presses 0.2 and 0.3 s too early and 0.16 to 0.3 s too late all got the same word, "Missed", and the knife is stuck for 0.6 s. After a late press the next glow is already 130 to 160 px away on the other side, so the picture shows no reason.
- The line "cut when the glow is under the knife" leaves with the first sale, in the measured night at second 2.3, and does not return after a miss. No text says that one fruit takes one cut and the other three until the first sealed fruit lies on the board.
- There is no better and worse cut: a cut counts or it does not. "perfectly" in C's words asks for something that the game does not have.
- Frames `ten-cut-offset-…-before` and `-after`. R6. **A check that fails:** the answer to an early press differs from the answer to a late one; after two misses the lesson is back.

### F-5. The shop opens by itself after 25 seconds of reading

The mornings of nights 2 and 3 show 67 and 60 words in 16 texts, with two choices in them. At zero the door opens, and a tool that was marked is not bought (`open(null)` in `src/morning.js`). R8. **A check that fails:** nothing in a menu happens without a key.

In the 1,194 moments that were read in the three looks no text covered a fifth of another one. A price such as "+3" lay on up to 14% of a spoken line.

## Game 13, Now YOU Run! 0.2.0 (`c6e4a5e9`)

### C-3. Words lie on words and on the animals

- In 51 of 360 moments (14%) one text covered a fifth or more of another: "+1" on "RUN!" (up to 59%), "+3" on "CATCH!" (up to 76%), "+3" on "Now YOU run!" (37%). These are the words that say who hunts.
- In 19 of 360 moments a word covered a third or more of an animal: "CATCH!" on the mouse 74%.
- The star of the hunter covers up to 25% of the line of the goal. In the first two seconds "Who runs from whom?" covers a fifth of the elephant's picture on the floor.
- Frames `run-round-1-second-08.0`, `08.2`, `33.4`, `49.0`, `run-round-2-second-45.5`.
- The cold play had named it as F-11, "Open for the owner's eye". R1. **A check that fails:** C-1's check with the moving words in it.

## Game 15, Don't You Dare! (`a8c746c1`)

**C-5.** "LAST 10 SECONDS: EVERY BREAK COUNTS ×2!" covers up to 29% of the cat and up to 38% of the name over it. "×2" covers 28% of that name. A text lay on a fifth or more of another in 9 of 360 moments. "GO!" covers 70% of a cup. Frame `dare-round-1-second-49.2`. R1.

## Same Potato 0.2.0 (`f8097c2`)

No defect of the named kinds. The coin that flies to a purse covers a fifth or more of its number in 14% of the moments, which is its way.

## M-4, in three games: after an event the figures are somewhere else

| Game | What jumps | Distance in one step |
|---|---|---|
| Lift Your End! | both men, 2 s after a smash, to the new glass | 176 to 966 px |
| Now YOU Run! | both animals, after each catch | up to 915 px |
| Don't You Dare! | caught china, from the tray to the shelf | 269 to 308 px |

R4. Whether people read it as a fault is open: nobody named these three.

## "overlaying of title"

The owner named no game. Two titles are covered or cover something, and a third shows a weak trace.

| Place | At which windows | What |
|---|---|---|
| **C-2, Small Hours, first screen** | All 80 settings and the phone at 390 by 844 | "small hours" and "MEMORABLE MOMENTS" share 13 px of height on a laptop. Strokes of both lie on each other (97 device pixels at scale 2, 133 on the phone) |
| **C-1, Lift Your End!, round 3** | Every window | As above |
| C-7, The Thirteenth Bell, version Original, first screen | Every laptop window | The start panel lies over the page. The page behind it, title included, still shows through, weakly: at most 30 of 255 steps of brightness in the title. The version Contrast covers it whole |

**Cause of C-2.** The small line was placed for letters of 8 px (`.edition`, `bottom: -11px` in `style.css`). On 20 December (`96dad3d0`) the rule "every functional text has at least 14 px" raised it to 14 px and left its place. `tests/look-browser.mjs` of Small Hours asks for 14 px, for contrast and for the size of buttons, and never whether two texts touch: the check asked for the change that made the fault. **A check that fails:** no two lines of text share a pixel on the first screen.

**How the windows were measured.** Ten first screens, each at five laptop sizes, each also 120 px lower, at device scale 1 and 2 and at 90%, 100%, 110% and 125% zoom: 880 page loads, because the Bell was opened in both versions. Zoom was emulated by viewport and scale. The public pages were served from the checkout; the four `index.html` and the style of Small Hours are equal to the public bytes.

- **The six files.** The picture is always 1280 by 720 inside and is enlarged as a whole, so a window changes no overlap. I confirmed it at 1440 by 780, scale 2: the same pairs. No picture left the window in 480 settings. At device scale 2 it is enlarged 1.8 to 2.7 times; whether the edges look blurred is for an eye.
- **Overlaps in the files** were read from the game: each object was drawn alone, and the pixels that two objects share were counted, on the title for 12 s, every half second of 3 rounds, and on each result screen. No text covered another text on the six titles in English and Chinese, nor on the result screens of the rounds that were played in English.
- **Fonts.** The files ask for the system font. Here that is Inter, on a Mac it is another one. With a wider font two lines touch at the foot of the titles of games 12, 13 and 15 (114 to 564 px), and one line of game 13 leaves the picture by 7 px. With a narrower font none does.

## Text walls

The owner: "too many words to read", "a PPT presentation", "a note app", "no idea about what to play". Words were counted in the window, without scrolling. Briar at 1440 by 780, the others at 390 by 844 with emulated touch.

| No. | Game | Words on the screens before the first choice that changes what happens | Which tap or click is that choice | What else stands in the way |
|---|---|---|---|---|
| W-1 | Briar & Barter | 129, then 114; the second page holds **503** words on 2.6 windows | The 2nd click: the forest or the shop | In 4 of 9 laptop windows "Venture into the wilds" is cut or below the edge after "Open my shop", in 5 of 9 "Stay & open shop" is. "Stay & open shop" leads to a page of 533 words. Five clicks along the safe path show six pages with 796 words in view and no danger |
| W-2 | Small Hours | 74, 106, 95, 95, 79, 96, and two more screens | About the 8th tap: the place of the second object. I tapped five times; the rest is from the team's notes of 30 December | The names that people type change words alone. The button that goes on lies below the edge on both screens where an object is named |
| W-3 | Keeper's Frame | 82, 73, 66, 66, 79, and more | About the 7th tap: the direction of the signal. I tapped four times; the rest is from the same notes | On the first screen both story cards run past the window in 44 of 80 laptop settings |
| W-4 | The Thirteenth Bell | Original: 69 in the panel, 101, 83. Contrast: 126, 97, 161 | The 3rd tap: a plan | On the phone the page moves by itself to 1,026 or 1,666 px. In Original a forecast button that begins with "Bell Square" stands above the real one |

Tom's Notebook asks for the first act at once: 0 taps, 100 words in view, 172 on the page. The friends' trouble was "what an idea it wanted to deliver", and a count cannot show that.

**Why the checks passed.** No check of any game counts words or taps. **A check that fails:** at most 40 words in view and at most two taps before the first choice that changes something. Both limits are a proposal and a [guess].

## Repairs to the checks, in one table

| Check | It would have failed on |
|---|---|
| Play without reduced motion; draw each object alone; no text on a fifth of a text, a sign or a person for longer than a second | C-1 to C-6 |
| Compare what is drawn with what the rule uses at every contact | F-1, T-1, T-2, T-3 |
| No figure moves more than 40 px in one step while it is seen | M-1, M-4 |
| People share no pixel with walls, houses or cars outside an act | T-5, T-6 |
| Each key in each phase gets an answer within 0.1 s | F-2 |
| One person or the art director sees moving pictures of every phase, at full speed, before a file goes to a table | T-4, M-2, M-3, F-3 |
| Words and taps before the first choice | W-1 to W-4 |

## What I could not establish

- Which game the owner meant with "overlaying of title", and what "the sum lighting" is.
- The browser and the window of that evening. Everything ran in Chromium on Linux. Safari, the fonts of a Mac and a graphics card were not there.
- Whether the faces are creepy, whether the edges look blurred, and what was heard. Sound was read in the source alone.
- Real time. The files were moved on step by step, 1/60 s each, so that every frame is exact. Delays of a busy laptop are not in it.
- The whole route of Small Hours and Keeper's Frame, and the later screens of the phone games.
- Pause, mute, touch, 200% text and blocked storage were left out of this run.

## For the owner to try by hand

1. Lift Your End!, round 1: lower the glass when the car looks clear of it. Is that the trouble that A and B had?
2. Mind the Neighbours, day 1: watch the worker alone for twenty seconds. Is that the "uncoordination"? Then let one wall fall on a house: is that the light?
3. Small Hours: look at the two lines at the top left of the first screen. Is that the title?

## Where things lie

All under `/home/user/IndiaGames/.scratch/step-back-2/`.

- `frames/`: 1,561 PNG files. A name says the game, the round or the moment, the second and the window. Frames of a round come every 2 s in the first 30 s, every 6 s after that, and when a new text appears. `mac-2x` means a window of a Mac at device scale 2.
- `data/`: the numbers behind each statement. `tools/`: the scripts. `src/`: the source of each played commit, read only.

| For the art director first | Frames |
|---|---|
| Glass and cars | `lift-timing-*`, `lift-clip-*`, `lift-turn-*` |
| Titles | `lift-round-3-truck-banner-mac-2x-1440x780.png`, `small-hours-first-screen-mac-1440x900.png`, `small-hours-words-00-390x844.png`, `thirteenth-bell-start-panel-1440x900.png` |
| The worker and the street | `neighbours-walk-*`, `neighbours-first-walk-*`, `neighbours-roof-flash-*` |
| Faces | `ten-people-waiting-*`, `ten-*-first-screen-mac-*`, `ten-practised-house-lights-*`, `ten-practised-negative-*` |
| Words on words | `run-round-1-second-08*`, `dare-round-1-second-49.2-1280x720.png` |
| Text walls | `briar-morning-*`, `briar-words-*`, and the `words` frames of the four phone games |

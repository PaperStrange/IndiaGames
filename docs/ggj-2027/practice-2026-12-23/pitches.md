# Practice day, theme "Duality": three pitches for two players at one device

Written by the game designer on 23 December 2026. Evidence class of every number in the Q5 tables: agent model, 400 seeds per cell, sides exchanged on every second seed. Nobody has played any of the three. The answers to the product questions are hypotheses.

## The theme's meanings

| Kind | Meaning | Used by |
|---|---|---|
| Technical term (graphics) | Figure and ground: one outline makes a shape for one eye and the space around it for the other | Pitch A |
| Social meaning | The double life: an honest face by day, another one by night | Pitch B |
| Object | A pair that works only together: hands, scissors, cymbals | Pitch C |
| Technical term (physics) | One thing measured as a wave or as a particle | |
| Technical term (music) | A major key and its relative minor, made of the same notes | |
| Verb | To double, to mirror | |

## How the models play

Each script moves a round in steps of 1/30 second. A bot sees the rival 0.20 to 0.23 seconds late. The plans have the same meaning in all three pitches:

- **Act**: the plan named in the pitch.
- **Wait, never**: steers and never presses.
- **Wait, answer**: may press once after each press of the rival, and then only when the press pays by the rules of "Act". The model plays it in two positions, and the table shows the one that wins more against "Act".
- **Stay behind**: presses only while its score, with the gain of that press, stays below the rival's. In the last part of the round it plays "Act".
- **Press all the time**: 7.5 presses a second with the steering of "Act". It is an extra check for a key that is only hammered.

In the tables a cell is the share of rounds that the row wins against the column. A draw counts for neither.

---

## Pitch A: Get Off My Floor

**The sentence at the booth:** "My floor is your wall, so I shove the wall at you until you pop."

**Meaning of the theme:** figure and ground. The field holds two colours. The light one walks only on dark ground, the dark one walks only on light ground. One outline is the edge of both rooms, so each step of ground that one gains is a step that the other loses.

**The verb:** shove. The hands steer along the edge and shove it into the other room.

**The 30-second loop:** line up with the rival or with a large piece of their ground, wait until the shove has its full size, press. A block of the rival's room turns into yours with a thud, and a rival who stood there pops and comes back elsewhere. Your room is larger, your edge is longer, and the rival's outline is already sliding towards you.

**What a bystander sees in ten seconds:** a screen cut into a light and a dark half, a small figure in each. Blocks jump across the border, the border becomes a jagged coast, and a figure pops.

**Who plays:** two at one device, at the same time. W A S D and Space, arrow keys and Enter.

### The rule in numbers

| Item | Value |
|---|---|
| Field | 1280 x 720 world px as 32 x 18 squares of 40 px. Columns 1 to 16 belong to player 1, columns 17 to 32 to player 2. |
| Start | Player 1 at (220, 340) looking right, player 2 at (1060, 340) looking left. Both shoves start at size 1. |
| Walking | 300 px/s in four directions, on own ground only. The centre of the figure counts. The last direction steered is the direction looked at. Pressing against the edge turns the figure without moving it. |
| Size of a shove | By the seconds since the player's last press. Below 0.5 s: 1 row, 1 square deep. From 0.5 s: 3 rows, 1 deep. From 1.0 s: 3 rows, 3 deep. From 1.5 s: 3 rows, 6 deep. It grows no further. |
| Where it lands | In each of its rows the shove passes over own ground in the direction looked at, at any distance, until the first square of rival ground. From there it turns up to its depth of connected rival squares. It lands at once. |
| The outline | The squares that the next shove would turn are outlined on the field at all times, in the player's colour, for both players to see. |
| A pop | A rival whose square is turned pops. The 5 x 5 squares around that spot also turn to the presser's colour. The popped player is back at once on the own square that lies furthest from rival ground, and cannot be popped for 1 s. A protected player on a turned square is moved in the same way without the 5 x 5 block. |
| A press with no rival ground ahead | Nothing turns, the size is kept, and the refused sound and mark of the starter answer. |
| Points | The number of own squares: 288 each at the start, 576 together at every moment. |
| Round | 75 s. The larger room wins; equal rooms are a draw. A room of 0 squares ends the round at once. |

Highest and lowest value of a press (card G-6): the full shove turns 18 squares in 1.5 s, 12 a second, and up to 43 with a pop. Pressing as fast as a hand can, 7.5 times a second, turns 7.5 squares a second. A shove held longer than 1.5 s gains nothing more, so each further second costs 12 squares.

### The table questions

| | Answer |
|---|---|
| Q1 | Second 3: a light and a dark half, and each figure has bitten a block out of the other half. Second 6: the border is a jagged coast, and one figure pops in the ground that closed on it. Second 10: a corridor of one colour runs deep into the other, with a figure running out of it. |
| Q2 | Shoves the wall onto the spot where the other one stands. In the model the first pop of a player comes after 6.1 s on average. The shout: "Hey! I was standing there!" |
| Q3 | The border itself: whatever is floor for one is wall for the other. |
| Q4 | At most two for steering and one for the shove. A press is one tap, and no key is held for it. |
| Q5 | The full shove (6 deep). It exists from second 1.5 until the last second, about 73 of 75 s. |
| Q6 | "Act": 2.8 s, 4% of the round. Pressing all the time against "Act": 10.6 s, 14%. These are the seconds in which the figure looks at no rival ground; the key works again with the next turn of the figure. A pop takes 0 s from the key. |

**The plans of Q5.** *Act*: steer so that your outline covers the largest piece of rival ground and leave the rival's outline. Press when the shove has its full size and covers at least 10 squares, and press earlier when the rival stands inside your outline. *Wait*: never presses, or answers each press of the rival with one press under the same conditions; it stands at the edge or hides deep in its own room, and standing at the edge is the stronger one. *Stay behind*: keeps the smaller room by one shove until 15 s are left, then plays "Act".

| Rounds won by the row, in percent | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 47.3 | 88.5 | 60.8 |
| Wait | 11.5 | 0 | 27.5 |
| Stay behind | 38.0 | 71.8 | 51.0 |

The three conditions hold: 88.5 against 10.5 in the same rounds; two who wait win 0% together and two who act 99.3%; "Stay behind" wins 38.0% against "Act", below 47.3%. "Act" beats a player who never presses in 100% of rounds and one who presses all the time in 82.5%. A round of two who act holds about 18 pops.

Script: `.scratch/kickoff-duality/model-a-floor.mjs`, run `node model-a-floor.mjs 400`. Full output: `out-a.txt`.

### The three product questions (hypotheses)

- **Why play:** the first press moves the whole picture, and I expect the sight of a wall closing on a friend to be funny in every round.
- **Why this over the alternatives:** the rule needs no text. The score is the picture, readable from two metres.
- **Distinctive experience:** the space you hide in is made of what your rival lost, and you can feel the room getting smaller.

### The first playable on the starter

- **Replaced:** motes, shades, lives, combo and dash in `src/rules.js` and `src/scenes/play-scene.js` give way to a grid of 32 x 18 owners, the function that finds the squares of a shove, and the pop. `src/tuning.js` takes the table above. `src/bots.js` takes "Act" from the model. The ground of the look draws the grid. `tests/game.mjs` is rewritten.
- **Kept:** controls, the start for two, pause, result screen, lessons, events with sound and effects, volume, languages, session log. `OFFERED_MODES` is `['duo']`.
- **Smallest complete game:** grid, walk, shove with outline, pop, timer, result, restart. **Cut first:** the 3-row size at 0.5 s, then the particles of the turned squares.

### The riskiest assumption and its one-hour test

People look at the outline and act on it. Test: build the grid, the walk, the outline and the shove in plain shapes. The owner plays three rounds with both hands or with a second person. After the third round the owner says where the rival's next shove would land. A wrong answer means that the outline has to be drawn stronger before anything else is built.

---

## Pitch B: Lovely Neighbours

**The sentence at the booth:** "By day you hang out your washing like good neighbours; by night you steal each other's socks."

**Meaning of the theme:** the double life. The same figure wears an apron by day and a burglar's mask by night, in the same two gardens.

**The owner's rule trick:** Sandbox, "Build by day, hold by night: a clock splits the round into making and defending" (card G-13).

**The verb:** hang by day, snatch by night, with one key: the hand does what the hour calls for.

**The 30-second loop:** fetch socks from the cart, choose how far from the fence to hang them, and at dusk the fence opens. Run across, snatch, run home, hang the loot, or catch the thief in your own yard. At dawn each yard is counted aloud. What was stolen now earns points for the thief at every following dawn, so there is something to win back.

**What a bystander sees in ten seconds:** two busy people hang coloured socks. At second 8 the sky turns dark, both put on masks and run past each other into the wrong garden.

**Who plays:** two at one device, at the same time.

### The rule in numbers

| Item | Value |
|---|---|
| Field | 1280 x 720 world px, walking area y from 110 to 700. The fence stands at x = 640. Left yard: player 1. Right yard: player 2. |
| Round | 80 s: four times 8 s of day and 12 s of night, starting with day. |
| Start | Player 1 at (540, 400), player 2 at (740, 400), no socks. |
| Walking | 340 px/s, 10% slower for each sock carried. Arms hold 3 socks. |
| Day | The fence is closed. A cart with 16 socks, new each morning and shared by the two, stands at (640, 400). Within 60 px of it a player receives 1 sock every 0.3 s. |
| Night | The cart is gone and the fence is open. |
| The key, first case that fits | 1. Night, in the own yard, the rival within 80 px: **catch**. The thief is put back at the far end of their own yard (x = 60 or 1220), and the socks they carried go to the catcher; what the arms cannot hold hangs where the thief stood. 2. In the own yard, a sock in the arms, no other sock within 70 px: **hang** it on this spot. 3. Night, in the rival's yard, arms not full, a sock within 70 px: **snatch** the nearest one. 4. Otherwise: **lunge** in the direction steered. |
| Lunge | Lasts 0.12 s. Its length is 110 px times the seconds since the last lunge divided by 1.2, at most 110 px. A press during a lunge starts the next one. |
| Dawn | Whoever stands in the other yard is put back in their own yard at the x of their start position, at the same height, and the socks they carried hang where they stood, in the yard they were stolen from. Then every hanging sock earns points for its yard. Socks stay on the line for the next day. |
| Points per sock and dawn | By the distance from the fence: 1 below 200 px, 2 from 200 to 400 px, 3 beyond. The three strips of lawn show 1, 2 and 3. |
| Result | The sum of four dawns. The higher sum wins. |

The two modes (card G-13): the day makes, 8 s long, and the night takes and guards, 12 s long. The night uses the socks hung by day, at the places chosen. The night gives the next day its stock: what hangs at dawn keeps earning.

Highest and lowest value (card G-6): a sock hung on the first day in the far strip earns up to 12 points, near the fence 4, and on the last day 3 or 1. A snatched sock from the far strip, hung in the far strip at home, moves the difference of the two sums by 6 at each following dawn. Hanging everything near the fence loses 100% of rounds against "Act", hanging everything in the far strip loses 75.5%, and guarding the whole night loses 100% (200 seeds each).

### The table questions

| | Answer |
|---|---|
| Q1 | Second 3: two people in aprons pull socks out of one cart. Second 6: a line of coloured socks grows in each yard. Second 10: dark sky, masks on, each one runs into the other one's yard. |
| Q2 | From second 8 on, snatches a sock out of the other yard. In the model the first snatch of a round comes at second 12.0 on average. The shout: "Thief! Give me back my sock!" |
| Q3 | The figure itself: at dusk the same person takes off the apron and puts on the mask. |
| Q4 | At most two for steering and one for the hand. Each press is one tap. |
| Q5 | Hanging a sock by day: all 32 s of day, as long as the cart or the arms hold socks. Snatching and hanging the loot by night: from about 0.5 s after dusk until the walk home takes longer than the night, about 10 of each 12 s. Together about 72 of 80 s. |
| Q6 | 0 s: every press hangs, snatches, catches or lunges, also for a player who has just been caught. A lunge pressed straight after another one is short: at 7.5 presses a second it moves the figure 12 px. |

**The plans of Q5.** *Act*: by day fill the arms at the cart and hang each sock where points divided by walking time are highest. By night catch a thief who is within 230 px, otherwise snatch the most valuable socks far from the rival, turn home with full arms, with the rival near or with the time running out, and hang the loot. *Wait*: never presses, or answers each press of the rival with one press; by night it robs as "Act" does or stands guard at home, and robbing is the stronger one. *Stay behind*: keeps the smaller count for three days and nights, then plays "Act" for the last day and night, 20 s.

| Rounds won by the row, in percent | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 49.3 | 100 | 91.3 |
| Wait | 0 | 0 | 0.8 |
| Stay behind | 4.5 | 99.5 | 44.3 |

The three conditions hold: 100 against 0; two who wait win 0% together and two who act 98.1%; "Stay behind" wins 4.5% against "Act", below 49.3%. "Act" beats a player who presses all the time in 100% of rounds. In a round of two who act each one snatches about 14 socks and catches the other 3 to 4 times.

Script: `.scratch/kickoff-duality/model-b-laundry.mjs`, run `node model-b-laundry.mjs 400 act,wait,waitGuard,never,behind,mash`. Full output: `out-b.txt`, and `out-b-other-plans.txt` for the guard and the three strips.

### The three product questions (hypotheses)

- **Why play:** the sentence makes people smile before the first press, and each dusk is a small joke that both see coming.
- **Why this over the alternatives:** the making and the stealing use the same place, so you rob a yard whose plan you watched being made.
- **Distinctive experience:** eight seconds of politeness and twelve seconds of betrayal, four times over, with your own sock hanging in the wrong garden in between.

### The first playable on the starter

- **Replaced:** motes become the cart and the socks; shades, lives and combo go; the dash becomes the hand with its four cases, and its movement serves the lunge. `src/rules.js` takes the clock of day and night, the arms, the yards and the dawn count. `src/scenes/play-scene.js` takes the fence and the two skies. `src/bots.js` and `tests/game.mjs` are rewritten.
- **Kept:** steering with speed and world bounds, the start for two, HUD, pause, result screen, lessons, events, volume, languages, session log. `OFFERED_MODES` is `['duo']`.
- **Smallest complete game:** cart, hang, dusk, snatch, catch, dawn count, result, restart. **Cut first:** the slower walk with full arms, then the drawn figures of the dawn count.

### The riskiest assumption and its one-hour test

A stranger understands one key with four effects without reading. Test: build one day and one night in plain shapes, with a small picture above the figure that shows what the key would do now (hang, snatch, catch, lunge). The owner plays two rounds and names afterwards what the key did. If one of the four is not named, that case goes and the model runs again without it.

---

## Pitch C: Slow Clap

**The sentence at the booth:** "Your hands drift apart until you clap: catch the fireflies, and slap your friend's fingers."

**Meaning of the theme:** the pair that works only together. One player is a left hand and a right hand, mirror images of each other. Neither hand does anything alone; what lies between them when they meet is caught.

**The verb:** clap.

**The 30-second loop:** the hands drift apart, the lane between them grows, several fireflies fly into it. One more firefly makes the catch much more valuable, and wide hands are easy to slap. Clap: a loud clap, the numbers jump, the hands start again from closed.

**What a bystander sees in ten seconds:** four large hands over a night meadow. A clap swallows three lights at once, and the next clap lands on somebody's fingers.

**Who plays:** two at one device, at the same time.

### The rule in numbers

| Item | Value |
|---|---|
| Field | 1280 x 720 world px. The middle between the hands moves within x 30 to 1250 and y 90 to 700. |
| Start | The middle of player 1 at (320, 380), of player 2 at (960, 380). The hands are closed. |
| Steering | Moves the middle between the hands at 360 px/s in eight directions. The hands lie at the same height, left and right of the middle. |
| Gap between the hands | 40 px when closed. It opens by itself at 260 px/s up to 420 px, which takes 1.5 s. |
| Lane | The area between the hands, 90 px high, drawn as a pale band that both players see. |
| Fireflies | Always 16, moving at 80 px/s in straight lines and turning back at the borders of the field. A caught one is replaced at once at a random place. |
| Clap | A press catches everything in the lane at that moment and closes the hands to 40 px. The next press works at once, with the gap reached by then. |
| Points for one clap | 1, 3, 6, 10, 15, 21 for 1, 2, 3, 4, 5, 6 or more fireflies. |
| A slap | Each hand of the rival inside the lane moves up to 4 points from the rival to the presser, never below 0. The slapped hands close to 40 px and are safe for 0.6 s. |
| Safety | Hands that caught or slapped something glow and cannot be slapped for 0.6 s. |
| Round | 75 s, the higher score wins. |

Highest and lowest value of a press (card G-6): an average lane at full size holds 0.8 fireflies when placed at random and pays 3 to 6 when placed well; two hands slapped pay 8. A clap directly after another one reaches over 40 to 75 px and pays 0 or 1. Pressing 7.5 times a second earns 12 points in a round against "Act", which earns 169.

### The table questions

| | Answer |
|---|---|
| Q1 | Second 3: four hands stand wide open over floating lights. Second 6: a clap swallows several lights and a number jumps up. Second 10: one hand is slapped, shakes and closes, and its points fly across. |
| Q2 | Slaps the other one's fingers and takes points. In the model the first theft of a player comes after 4.9 s on average. The shout: "Ow! My fingers!" |
| Q3 | The two mirrored hands: each one moves as the mirror image of the other, and only together do they catch. |
| Q4 | At most two for steering and one for the clap. The hands open by themselves. |
| Q5 | The clap on two or more fireflies or on an open hand. It exists from about second 1 until the last second, because the field always holds 16 fireflies: about 74 of 75 s. |
| Q6 | 0 s by the rule: every press closes the hands. A press within 0.2 s of the last one closes them by at most 52 px, which people may not see. At the rhythm of "Act", 71 claps a round, 22 catch nothing and still close the hands. |

**The plans of Q5.** *Act*: move the middle to the place where the lane will hold the most fireflies or a rival's hand, and stay out of the rival's lane. Clap for 6 points or more; for 3 or more once the gap is above 200 px; for anything when the gap is full or the own hand lies in the rival's lane. *Wait*: never presses, or answers each clap of the rival with one clap under the same conditions, or claps only on fingers; the answer is the stronger one. *Stay behind*: keeps the smaller score until 15 s are left, then plays "Act".

| Rounds won by the row, in percent | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 47.5 | 97.0 | 83.0 |
| Wait | 2.3 | 0 | 19.0 |
| Stay behind | 16.0 | 77.5 | 44.5 |

The three conditions hold: 97.0 against 3.0 in the same rounds; two who wait win 0% together and two who act 99.8%; "Stay behind" wins 16.0% against "Act", below 47.5%. "Act" beats a player who presses all the time in 98.3% of rounds.

Script: `.scratch/kickoff-duality/model-c-clap.mjs`, run `node model-c-clap.mjs 400`. Full output: `out-c.txt`.

### The three product questions (hypotheses)

- **Why play:** the clap is loud, quick and known to every hand, and I expect the slap to be answered with a slap.
- **Why this over the alternatives:** greed is visible. The wider the hands, the bigger the catch and the easier the target.
- **Distinctive experience:** the player steers the space between two things.

### The first playable on the starter

- **Replaced:** the figure of each player becomes two hands and the band between them. The dash becomes the clap. Shades and lives go. The combo gives way to the points for several fireflies in one clap.
- **Kept:** motes with pickup sounds and score numbers as fireflies, now moving; steering, HUD, timer, the start for two, pause, result screen, lessons, events, volume, languages, session log. `OFFERED_MODES` is `['duo']`.
- **Smallest complete game:** hands, fireflies, clap, slap, timer, result, restart. **Cut first:** the glow of safe hands as an effect of its own (a still outline remains).

### The riskiest assumption and its one-hour test

A person can follow which hands are their own while four move at once. Test: hands and band in plain shapes on the starter, with circles for one player and triangles for the other. The owner plays two rounds with a second person and counts how often one of them says "Which one am I?". One such question in the second round means that the bands need stronger drawing before the wave starts.

---

## Recommendation

**Pitch A, Get Off My Floor.**

- The theme needs no sentence from the maker: the border on the screen is the rule.
- One verb, one rule, and a picture that is also the score. The rule is a grid with one pure function, which can be tested in Node, and it leaves most of the eight hours for sound, look and people.
- The first press changes the picture, and the first pop comes early enough for a shout within 15 s.

Its weak point is the width of the plan "Stay behind" against "Act" (38.0% against 47.3%): of the three tables this margin is the smallest. The game master's check should start there.

As the pitch ranked next I name Pitch C: it keeps the most of the starter and can still be built after a no at hour 3. Pitch B has the funniest sentence and the owner's own trick, and it carries the most rules.

**For the owner's hands:** in the first build of Pitch A, stand still for five seconds and watch the rival's outline slide towards you. Do you want to run?

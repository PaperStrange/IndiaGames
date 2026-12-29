# Study for the look of six small demos

Written by the art director on 29 December 2026.

**How to read the marks.** [O] is the owner's direction. [M] is an agent's measurement or arithmetic of this day. [R] is a source that an agent read in full, listed at the end. [H] is a hypothesis: nobody has tested it with people. A figure marked "team's figure" was chosen by the art director. A-numbers are cards of `docs/knowledge/art-direction.md`. No picture was opened for this study, of our games or of any other game. A script read the pixels and gave numbers. "I expect" stands before every sentence on how a picture feels. Files named without a folder of the repository lie in the lead's working folder, `.scratch/genre-demos/`, which git leaves out.

## What the measurements say

A script drew the owner's five picked samples and three looks of the starter in a real round of two bots, and counted pixels. [M]

| Picture | Different colours that fill 0.3% of the picture or more | Share of the largest colour | Plain share | Soft share | Decisive moment against a usual one |
|---|---|---|---|---|---|
| Pick 2, One unbroken line | 3.0 | 93% | 77% | 6% | 1.13 |
| Pick 3, Lamp behind glass | 22.6 | 38% | 16% | 21% | 0.78 |
| Pick 7, Slant, the sample | 4.0 | 52% | 46% | 1% | 1.20 |
| Pick 8, House lights, the sample | 5.0 | 88% | 33% | 3% | 1.85 |
| Pick 9, Cut house | 53.6 | 20% | 11% | 38% | 0.34 |
| `plain`, in a round | 1.7 | 98% | 88% | 0% | 0.53 |
| `slant`, in a round | 4.5 | 54% | 52% | 1% | 1.03 |
| `house-lights`, in a round | 4.8 | 88% | 23% | 10% | 1.25 |

- **Plain share**: the picture is cut into 32 × 18 cells. A cell is plain when 97% of its pixels have one colour.
- **Soft share**: beige, brown and cream of low strength, together with greys of middle lightness. This is the measure for warm harmony.
- **Decisive moment**: how much of the picture changes when the two players meet, divided by how much changes at a usual moment. The samples compare pictures 0.8 seconds apart. The rounds take the largest change within 0.2 seconds in the second of the meeting, over three meetings of one round (seed 1).

Three things follow.

1. **In no starter look does the decisive moment stand out.** The best value is 1.25. A watcher sees about as much change when nothing happens as when the players meet. This is the first thing to repair in all six demos.
2. **The look `plain` leaves 98% of the picture in one colour.** Better figures cannot repair this, because the figures fill about 2%. A look with an attitude gives each player a large area that belongs to them (A-30).
3. **Cut house is the pick most likely to end in warm harmony.** It has the most colours, the largest soft share and the weakest decisive moment of the five.

## Rules that hold for all six demos

Each rule has a number that a script can read. "Limit" is the team's figure unless a card stands beside it.

| Rule | How it is measured | Limit |
|---|---|---|
| L1. Few colours | Colours stated in the look file; colours that fill 0.3% of the picture or more | 5 stated; 10 counted, because edges add mixed colours |
| L2. One colour owns the ground | Share of the largest colour | 35% to 93%, the range of picks 2, 3, 7 and 8 |
| L3. Plain and busy parts both exist | Plain share | 15% to 80%, about the range of picks 2, 3, 7 and 8 |
| L4. Players stand out | Contrast of each player against the ground around it, in every state | 3 to 1 in a dark room, and 3 to 1 with 10% of stray light |
| L5. Players differ without colour | Shared area of the two outlines | 0.6 or less |
| L6. Words can be read | Contrast of each text pair | 4.5 to 1; for words that the room reads 7 to 1, and 4.5 to 1 with 10% of stray light (A-31) |
| L7. No warm harmony | Soft share | 12% or less |
| L8. Two delicate things at most | The look record names them. The script hides both and counts again: the cells that are neither plain nor touched by an area that a player owns | Few cells remain; the first demo sets the number |
| L9. The decisive act is seen | Largest change within 0.2 seconds, against a usual second | 2 times or more, and 15% of the picture or more |
| L10. The decisive picture stays | Time in which the new ground stands still | 0.5 seconds or more; the whole ground changes at most once in a second |

L1, L2, L3, L7 and L9 are read by the script of this study. L4, L5 and L6 are read by `npm run check:look`. L8 and L10 need a few lines more.

**The delicate things sit where the eyes already are.** One is the body or the tool of the player. The other is the thing that both want or fear. The ground, the counters, the title and the result screen stay plain. [H]

**One effect for all six: "decide".** It runs when a round is won or lost, or when the big hit reaches its target. The game holds still for 0.1 seconds, the whole ground takes the named second colour, and that picture stays for 0.5 seconds. With reduced motion the ground changes and nothing shakes. The effect stands once in `src/feel.js`, and each look file names its second colour. [H]

## The owner's five stances

### Slant (pick 7, a look file exists)

The game is a menu that hits back. [O for the pick]

| Question | What the look asks for |
|---|---|
| Colours | 4: `#ffd21a`, `#f8c60f`, `#0c0c0c`, `#ffffff` |
| Words | White on black, 19.56 to 1; 7.48 with 10% of stray light |
| Players on their ground | 11.63 and 6.24 to 1 at the lowest (`LOOK.md` in `docs/jam-readiness-2026-12-22/`) |
| Plain share | 52% in a round |
| Delicate things | The tips of the two slabs, and nothing else |
| Harmony is broken by | No slab, stripe or line of words is level |
| Decisive act | Today a white burst behind the players, 1.03. With "decide" the yellow turns white and the two slabs stop at full length |

- **Suits:** the duel with counters, because each player's reach is one long shape with a direction. A race on a slope. Any game with a choice between two or three words.
- **Fights:** building by day, because the slabs sweep over what was built. Cooperation, because the shapes attack each other. Any game whose field has more than about ten small things (team's figure), because a slab hides them.
- **Danger:** yellow and white are weak on a screen in a bright room (A-31).

### House lights (pick 8, a look file exists)

The board sits in the dark, and light shows only what you can reach next. [O for the pick]

| Question | What the look asks for |
|---|---|
| Colours | 5: `#101a3a`, `#ff7a59`, `#b9f5dc`, `#fff0c2`, `#424b72` |
| Words | Cream on navy, 15.03 to 1; 6.34 with 10% of stray light |
| Players on their ground | 15.03 and 7.35 to 1 at the lowest (`LOOK.md`) |
| Plain share | 23% in a round |
| Delicate things | The hand bell and the umbrella |
| Harmony is broken by | Every light goes on at once |
| Decisive act | 1.25 today, the best of the three. With "decide" the ground turns cream too, and the figures stand in it as navy shapes |

- **Suits:** bluff and simultaneous choice, because darkness is a reason not to know, and "all lights on" is the common reveal. Hiding and searching. Building by day and holding by night, because day and night are two states of the lights.
- **Fights:** a ball or a race, because light moves in steps of one cell of 80 units while the thing moves smoothly. Rhythm at a high tempo, because every light change competes with the beat.
- **Danger:** the unlit tiles are grey-blue, and they make up most of the soft share of 10%.

### One unbroken line (pick 2, a new file)

The whole picture is one line that never lifts, and both players are made of it. [O for the pick]

| Question | What the look asks for |
|---|---|
| Colours | 3: ground `#9c120b`, line `#fff1d6`, danger `#0a0202` |
| Words | Line on ground 7.51 to 1; 4.62 with 10% of stray light. The red of the sample, `#c42b1e`, gives 5.07 and 3.64, so the ground gets darker |
| Players on their ground | The same pair. The line is 10 units wide or more in the picture of 720, and 14 at the players |
| Plain share | 77% in the sample |
| Delicate things | The coil of player one and the fold of player two |
| Harmony is broken by | The danger is the only filled shape. It needs a cream edge, because black on this red reaches 2.45 |
| Decisive act | The line is cut. The two loose ends whip back, and the ground turns cream with a red line for half a second |

- **Suits:** a race or chase, because the line is the track and also the distance between the players. A game of pulling. Rhythm, because a wave runs along the line on the beat. Cooperation, because both hang on one string.
- **Fights:** bluff, because one line shows everything at once. Territory with many pieces, because lines compete with figures when the field is full (A-26). A circle of three counters, because three signs in one line look alike.
- **Danger:** it is the calmest of the five, at 93% in one colour. It lives from motion. A still picture of it is a weak poster. [H]

### Lamp behind glass (pick 3, a new file)

You are a lamp, and the window keeps your colour where you have been. [O for the pick; the words "keeps your colour" are new]

| Question | What the look asks for |
|---|---|
| Colours | 5: `#07070b`, `#f59a0c`, `#cff3ff`, `#fff1c4`, and an unlit glass `#0f5a44`. The sample had 8 |
| Words | Cream on black lead, 17.84 to 1; 6.78 with 10% of stray light |
| Players on their ground | 9.11 and 3.66 to 1 at the lowest in the trial below |
| Plain share | 20% in the trial, with panes about 128 units wide |
| Delicate things | The rose and the kite |
| Harmony is broken by | A meeting tears one hole of plain light into the window |
| Decisive act | 1.21 in the trial. With "decide" the window of the loser goes black, pane after pane, within 0.2 seconds |

- **Suits:** territory, because the score is the picture. Building by day and holding by night. Cooperation, where both fill one window against the clock.
- **Fights:** a fast ball or a duel with small signs, because black lead lines cross everything. Bluff, because the window records each step.
- **Danger:** The Thirteenth Bell already wears leaded glass. This look keeps clear of it when panes change owner all the time and no picture of a town or a person is made of glass (A-22).

### Cut house (pick 9, no file for this evening)

A house is cut open, and a room is lit while somebody is in it. [O for the pick]

| Question | What the look asks for |
|---|---|
| Colours | 4: `#050505`, `#9a8c74`, `#eadfc8`, `#ff3347`. The sample shows 54, because the light is a gradient |
| Words | Bone on black, 15.42 to 1 |
| Players on their ground | 5.67 and 4.91 to 1 in the sample; 2.06 in the model of the far view |
| Plain share | 11% in the sample |
| Delicate things | The two figures |
| Harmony is broken by | One red slit in a picture with no other colour |
| Decisive act | 0.34 in the sample, the weakest of the five |

- **Suits:** building by day and holding by night, hiding, bluff.
- **Fights:** a race, a ball and rhythm, because walls cut the field into rooms.
- **Why it waits:** it needs furnished rooms, which is the most drawing of the five. Its ground lies closest to the one of House lights (25 in CIELAB, a scale of colour distance; the closest pair of the six below has 46). The kernel of its idea, "a room is lit while you are in it", can be shown in House lights by making a group of cells one room.

## Which look for which genre

The nine genres are those of `DIRECTION.md` and `VALUE.md`. "Bite" and "Warning sign" are described below. The whole table is a hypothesis.

| Genre | First look | Second look | Keep away |
|---|---|---|---|
| Bluff and simultaneous choice | House lights | Warning sign | One unbroken line |
| Physics sport | Warning sign | Slant | House lights |
| Duel with counters | Slant | Warning sign | One unbroken line |
| Buff and one big hit | Bite | Slant | Lit window |
| Race or chase | One unbroken line | Slant | House lights |
| Cooperation against the clock | Lit window | Warning sign | Slant |
| Territory or puzzle versus | Lit window | House lights | One unbroken line |
| Day and night | Lit window | House lights | Slant |
| Rhythm or timing | One unbroken line | Bite | House lights |

`thats-my-chair` is a race in which the floor keeps the colour of each step, so the game master gave it Lit window (`BRIEFS.md`).

## Five ways in which code-drawn art slides back into warm harmony

**1. Every value sits in the middle.** An agent picks colours that go well together, and nothing is truly dark or truly loud. The lead artist of KILL KNIGHT names set value ranges for all parts of the art as the means that keeps a fast game readable [R1].
*Counter:* choose the ground first, and choose it loud or nearly black. Every other colour then has to reach 3 to 1 against it or leave the list. *Test:* L4 and a soft share of 12% or less.

**2. Glow, gradient and see-through layers arrive as decoration.** Each one is a line of code, and each one makes dozens of new colours. Cut house went from 4 stated colours to 54 that way. [M] Dotted shading looks like the easy way out, and the KILL KNIGHT team found that it "felt noisy and hard to read" in play [R1].
*Counter:* light has two or three flat steps with a sharp edge. No gradient, no blur, no additive blending, and no half-strength colour outside the 1.2 seconds after a hit. *Test:* 10 counted colours or fewer.

**3. Everything has round corners and the same line width.** Rounded rectangles and circles are the shortest commands in the library, so every shape turns into a friendly button. The starter's own shade is a rounded square. [M, read in `src/art.js`]
*Counter:* each look names one edge rule and applies it to figures, plates and particles alike: slanted cuts, square blocks, shards of glass, one line width, or sign shapes. *Test:* a search for `fillRoundedRect` and `shadowBlur` in the drawing files gives no hit.

**4. Every new thing gets a new colour.** By the third hour a demo has a colour for bonus, warning, shield and timer. The starter's `plain` states 12. [M]
*Counter:* a new thing takes one of the five colours and a new outline or a new motion. One colour is kept for one meaning. I See Red shows this at work: things that matter are red, and "a door that has a red outline and glow" goes grey once it has been used [R2]. *Test:* the look check stops at a sixth colour. The art check counts uses of the kept colour outside its meaning, and the count is 0.

**5. Everything moves a little all the time, and nothing happens.** Bobbing, pulsing and drifting are cheap, and they fill the picture with small changes. The decisive moment then has to shout over them. In all the rounds measured it reached 1.25 times a usual second at best. [M]
*Counter:* at rest, only what a player moves may move. The rest of the picture stands still until "decide" changes all of it. *Test:* L9, 2 times or more.

Bloodless gives a reason to accept such limits in a short job. It began as a jam game in black, white and red so that its artists could work quickly, and one of the most frequent answers from players was that the visuals were striking [R3].

## Six looks from two files and three new ones

| Look | Where it comes from | Ground | Marked as | Hours of an agent |
|---|---|---|---|---|
| 1. Slant | Existing file | Yellow `#ffd21a` | Owner's pick | 0.5, for the things of the game |
| 2. House lights | Existing file | Navy `#101a3a` | Owner's pick | 0.5, for the things of the game |
| 3. One unbroken line | New file 1 | Deep red `#9c120b` | Owner's pick | 1.5 |
| 4. Lit window (Lamp behind glass) | New file 2 | Green glass that turns amber or ice | Owner's pick | 0.75, because a trial file exists |
| 5. Warning sign | New file 3 | Blue `#0b4fb3` | **Team's find** | 1.5 |
| 6. Bite | Second set of values in the file of Slant | Violet `#742ff8` | Team's find, a child of a pick | 0.5, because a trial file exists |
| "Decide", once for all six | `src/feel.js` and one named colour per look | | | 0.5 |

The sum is 5.75 hours of agents' work, and no demo carries more than 1.5 of them. The grounds of the six lie 46 or more apart in CIELAB. The closest pairs are House lights and Warning sign (46) and House lights and Lit window (52). [M]

### Warning sign, the team's find

**You are the little man on the warning sign, and today the warnings come true.**

Nobody asked for it. The reason: safety signs are drawn "to overcome language barriers" [R4], which is the job of condition C1. The colours come with a meaning that people already know from the street: blue for "you must", red for "forbidden", yellow for "danger", green for "safe" [R4]. The owner missed the funny part in Tom's Notebook, and a man on a sign who slips with a straight face is a joke without words. [H]

- **Colours:** `#0b4fb3`, `#ffffff`, `#0b0f14`, `#c4122f`, `#0b7a43`.
- **Words:** white on black 19.22 to 1, white on blue 7.54, white on red 6.04, white on green 5.41. With 10% of stray light the four give 7.44, 4.81, 4.20 and 3.91, so words for the room sit on black or blue.
- **Type:** the system font, bold, upright, on a rectangular plate under the picture, as on a real sign.
- **Players:** both are sign people with a round head apart from the body. Player one is filled white with a helmet. Player two is black with a white edge of 6 units and carries a suitcase. The outlines have to measure 0.6 or less.
- **Detail budget:** the poses of the two tumbles, and the sign that bends.
- **Harmony is broken by:** arms and legs reach over the frame of the sign.
- **State and ground:** blue while the round runs. Red with "decide", for half a second. Green behind the winner on the result screen. Each state also has a shape of its own (a circle, a barred circle, a square), so it is told without colour.
- **Why one owner can hold it:** a person is a circle and five thick lines with round ends. A new act is a new list of joint angles.
- **Keep clear of:** real sign pictures. The figures are drawn new, and no picture from the ISO collection is copied.
- **Risk:** it can look like an office wall. It needs large figures, 160 units or more, and tumbles that go on for too long.

### Bite, the second set of values

**The two slabs hang from above and below, and the picture is a mouth that closes.**

Slant's file holds its colours, its angles and its widths in constants. The trial changed 12 lines of it: violet, lime `#c6ff1a` and black in place of yellow, white and black, slabs that stand upright, and a wide far end so that they become teeth. For the big hit both slabs shoot to the middle.

- **Words:** lime on black, 16.51 to 1; 6.42 with 10% of stray light.
- **Shared with Slant:** 18% of the coloured area, nearly all of it black. [M] The build of the shapes is the same, so I expect a person who sees both to notice the family. Slant and Bite are therefore never shown one after the other, and at most one of them goes into the final three.

### The trial

Both trial files were written and checked in a private copy of the starter, 12 minutes from the first line to the last build. [M] They stand in `starter-copy/src/looks/lit-window.js` (185 lines) and `bite.js`. The browser checks `check:look` and `check:layout` were run in en, ja and zh-Hans.

| Look | Counted colours | Largest colour | Plain share | Soft share | Decisive moment | Lowest text | Lowest player | Checks |
|---|---|---|---|---|---|---|---|---|
| Lit window | 9.0 | 40% | 20% | 4% | 1.21 | 9.11 | 3.66 | Both pass |
| Bite | 4.5 | 56% | 56% | 0% | 1.01 | 5.02 | 2.06 | Layout passes. Player two misses the limit of 3 in its usual figure; I expect the half-strength drawing after a hit to be the cause |

The trial of Lit window used `#40164a` as unlit glass. That colour lies 22 from the navy of House lights. `#0f5a44` lies 52 from it, reaches 3.71 to 1 with amber glass and has not been drawn yet.

### Where the hours come from

- The two trials show that a look with simple shapes stands fast. They hold no figures of a real game, no poses and no look record.
- Torn Sampler, the look of the practice game Out You Go!, was estimated at 35 minutes. Its first set of commits ran from 05:45 to 07:35 on 29 December, 110 minutes with other work in between, and the file has 560 lines. Poses and delicate parts took the time. The two new looks with poses or a moving line are therefore set at 1.5 hours. [M for the times; H for the hours]
- The first commit of Slant and House lights came 88 minutes after the one that made look files possible, and repairs of contrast went on into the evening. Contrast is checked from the first drawing on.

### How it fits into a demo of three hours

| Minute | Look work |
|---|---|
| 0 to 15 | The look record: one sentence, five colours, the two delicate things, the second colour for "decide", and which state of the rule the ground shows |
| 15 to 90 | The look file is drawn beside the rules, with the figure sizes agreed at minute 15. The rules run in `plain` |
| 90 | First playable in its own look |
| 90 to 130 | The two delicate things and "decide" |
| 130 to 160 | `check:look`, `check:layout`, and the picture script: L1, L2, L3, L7, L9 |

When time runs out, the delicate things go first and "decide" stays.

**An order for the evening** in which each ground lies 81 or more from the one before it [M]: Slant, Lit window, Warning sign, One unbroken line, House lights, Bite.

**When three demos are left,** they keep three different builds of the picture: one with large slanted or sweeping shapes (Slant, Bite or Warning sign), one with light on a field (House lights or Lit window), and One unbroken line or a second one from the first group. What the friends do decides which demos stay. The look only breaks a tie.

### A sound that belongs to each look

A proposal for the audio designer, from the owner's examples of 29 December (knife on fruit, rain, bells in the wind). [H] The sound of each demo stands in `BRIEFS.md`.

| Look | Sound of the main action |
|---|---|
| Slant | A knife through a firm fruit |
| House lights | A heavy light switch, then rain on a roof that stops when the lights go on |
| One unbroken line | A string drawn over wood, and a snap when it is cut |
| Lit window | Small glass bells in the wind, one per pane |
| Warning sign | Thin sheet metal that bends and springs back |
| Bite | Teeth through a crisp apple |

## What only people can settle

- Whether a look has an attitude or only follows its rules. The numbers catch a picture of warm harmony, and they cannot see a dull one. On the beat, a look that the owner left, had by far the strongest decisive moment of the twelve samples (7.88).
- Whether Warning sign is funny, and whether it looks like a game from two metres away.
- Whether the deeper red of One unbroken line still is the look the owner picked.
- Whether Slant and Bite feel like two looks.
- Whether 2 times is enough for the decisive moment. After each demo, ask a watcher: "When was it decided?"

## Sources and commands

- [R1] Unity, "How PlaySide Studios built KILL KNIGHT's visual identity", 28 October 2025, https://unity.com/blog/how-playside-studios-built-kill-knight-visual-identity
- [R2] Whiteboard Games, "Technical art behind the raging color of I See Red", Unity, 21 July 2023, https://unity.com/blog/games/technical-art-behind-the-look-of-i-see-red
- [R3] Antônio Rivero, "Deep Dive: Behind the starkly stylish art direction of Bloodless", Game Developer, 20 August 2024, https://www.gamedeveloper.com/art/deep-dive-behind-the-starkly-stylish-art-direction-of-bloodless
- [R4] Wikipedia, "ISO 3864", https://en.wikipedia.org/wiki/ISO_3864, read on 29 December 2026. The standard itself was not read.

The article texts of all four were read in full on 29 December 2026. R1 to R3 are makers' accounts of their own games, and none of the three is a game for two at one device. No measure of a trend was taken for them, so none of them counts as a trending find in the sense of A-21.

Run in `.scratch/genre-demos/`, with `TMPDIR` set as `CLAUDE.md` says:

- `node measure/samples.mjs samples/index.html` reads the twelve samples. The output is `measure/samples.txt`.
- `node measure/looks.mjs "$PWD/starter-copy" plain slant house-lights lit-window bite` reads whole rounds after `npm run build` in `starter-copy/`. The output is `measure/looks.txt`. A demo is read the same way: its folder and the id of its look.

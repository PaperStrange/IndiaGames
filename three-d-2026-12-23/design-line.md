# Raised Ink: a 3D direction for Tom's Notebook, from the angle "the line"

Written on 23 December 2026. A design on paper with one technical probe behind it. No person has seen it, and no game file was changed.

**Evidence classes.** [S] source read in full on 23 December 2026, with its path. [G] a ground sheet of this study, read in full; the finding named there carries its own class. [M] measurement of this project, files in `.scratch/three-d/line-run/`. [C] calculation, `line-run/line-maths.mjs`. [I] inference of this author. Everything about how the picture or the sound feels is "I expect".

## What the owner's reference teaches

The recorded page keeps its paper flat and gives thickness to the places where a hand works: the tape pressed over a picture, the corner that a finger lifts, the ribbon that marks a place (BRIEF, "What the owner's reference shows"; the reading is [I]). The principle this direction takes is **depth is the trace of a hand**. It goes further in what the hand can do. On that page, as far as the stills show, a hand brings a picture and moves between two pages. Here the speed of the hand decides how high the line stands, the eraser leaves raised lips along its cut, a thumb tips the page, and a fingertip plucks the finished line so that it bends and sounds. It stays an original design because it shows one bare sheet in five print inks that fills its frame: every raised thing on it was drawn or cut by this player, and it uses no book, cover, ribbon, curled corner, tape, dot grid, cream paper or handwriting face as its picture.

## 1. Name and stance

**Raised Ink.** Whatever your hand draws stands up from the paper, and everything else stays printed flat.

## 2. What is three-dimensional and what stays flat

| Three-dimensional | Flat |
|---|---|
| The player's line: a body with a crown, a dark side and a dotted shadow | The sheet, drop, blot, seed, shoots of page 2, ash, moth |
| The lips along each cut the eraser makes | The brambles and the round seed bank of page 3, now printed in ink `#1C1C1C`, because the player did not draw them |
| The sprigs that grow out of the player's line after a test succeeds | All words, buttons, result marks and the frame of the game |

**The two things drawn with delicate care:**

1. **The body of the line.** Its height follows the hand, its side is a clean dark edge, its shadow is made of dots, and its crown changes colour as the water passes.
2. **The sprigs that grow from the line.** They take the place that the opening seed has in the look record of 0.3.0. The seed becomes a plain flat sign.

Everything else is one flat shape in one ink, on purpose. This also gives one sign for authorship: raised means "yours".

**Height rules** [I], in units of the page (840 × 520):

- A slow hand leaves more ink. The height share `h` runs from 0.4 for a quick stroke to 1 for a slow one. A pen that reports pressure uses pressure instead.
- A line that no test has touched stands at `10 × h`. Where the test has touched it, it stands at `20 × h`. The limit of 20 comes from the view: at a tilt of 25° such a wall covers 9.3 units behind it, which is less than one cell of the rule [C].
- The number goes into the `pressure` field that every point already has. `engine.ts` stores it and reads it in no rule [S] `game/src/ink/engine.ts`, so the verdict, the save form and old saves stay as they are.

**How a flat stroke gains a body and keeps its precision:**

- While the pen is down the page is seen straight from above by a parallel camera. Height points at the eye, so the crown lies exactly on the stroke. In the probe the raised line and the 2D ink cover the same place in 30,485 of 30,706 page units, at two buffer pixels for each CSS pixel [M]; I expect the other 221 along the edge, and the check of section 7 reads where they are.
- The width stays 26 units, as the rule reads it. The body never makes the line look wider from above than it is. Only the dotted shadow lies outside, and dots cannot be taken for a line.
- When the page is tipped and a finger touches it to draw, the touched place is found by geometry and the page lies flat again in 160 ms, turning around that place. The place under the finger moves by 0 units in 5,000 trials [C]. The page then lies at most 24 units from its frame (18 CSS px on a desktop) until the finger lifts, and glides home [C].

## 3. Five moments of the first minute

| Moment | The player does | They see | They hear |
|---|---|---|---|
| **1. The line has weight** | Draws from the drop, quickly over the open paper and slowly round the blot | A pink line that stands low where the hand was quick and high where it was slow. Its shadow of dark dots grows longer beside the slow part | The nib of today; its grains come slower and lower as the hand slows down |
| **2. The page tips** | Presses "Release water" | The page tips back by 25° in 300 ms. The ink they drew has a dark side now, and it stands on the paper like a small wall | A short wooden knock, then the water's first note |
| **3. The blot drinks** | Watches the first line, which passed too near | A teal head runs along the crown. Behind it the line swells to full height and its crown turns dark blue. At the blot it stops, with a cross. The part beyond stays low and pink, so the place to repair can be seen | The run of the water, then the gulp of today |
| **4. The repair** | Puts the eraser on the tipped page and cuts, then draws a new way with small waves | The page lies flat under the finger. The cut goes through to bare paper, and ink stands up as two lips along it. The tried way stays as dashes | The rub of the eraser, a small tick as the line parts |
| **5. The line grows, and answers** | Tests again, then runs a fingertip along the finished line | The seed opens, flat. Then a sprig stands up at each sharp bend of their own line, twelve for a wavy line and one for a smooth arc. The line sways under the fingertip and settles | One plucked note for each stroke: long strokes low, short ones high |

Pages 2 and 3 use the same rule, **a line turns dark where the world has touched it**. Ash slides over the paper as flat ink dots and stops at the raised ring; the ring darkens where ash reached it. The moth flies through a cut in flat brambles, and the lips of the cut darken as it passes. On page 3 the player's hand is the eraser, so the lips are the raised thing.

**The garden screen** shows the three sheets as reliefs. One at a time lies in front, turned by a drag up to 55° back and 60° to each side, with its sprigs, ready to be plucked.

**The choice from outside the owner's request:** the finished line is an instrument. The owner asked for 3D art; nobody asked that the drawing can be played. It is here because it turns the raised line into something for a hand to do after the puzzle is solved, and because each player's line makes its own row of notes. The pitch comes from the length of the stroke, on five notes that sound well together, and the loudness from its height. With sound off the sway remains. By keyboard, arrows choose a stroke and Space plucks it.

## 4. What happens to Overprint

Overprint stays, and depth makes its idea easier to read. The five inks, the bare sheet, the fixed register offset of the teal plate, the dots and the type stay as recorded in `game/docs/LOOK-TN-29.md` [S].

| Part | In 0.3.0 | In Raised Ink |
|---|---|---|
| Pink | Line of the player and brambles | Crown of the player's line alone |
| Overprint `#002A5B` | A thin edge where water reached the line | The side of every raised line, and the whole crown where the test has touched it |
| Teal | Trail over the page | Head of the running water, leaves of the sprigs, and the flat plate with its fixed offset |
| Dots | End of the line while it is drawn | The same, and the shadow: dots of 5.2 units on a grid of 8 units, tied to the page |
| Ink `#1C1C1C` | Outlines, blot, moth, words | The same, and the brambles and the seed bank |

There is no lit material, so no sixth colour appears. In the probe **every pixel** of the flat, tipped, half-wet and cut views, at one and at two buffer pixels per CSS pixel, was one of the inks [M]. The dark side repairs a weakness of today: pink on paper has a contrast of 2.41, overprint beside pink 4.65, overprint on paper 11.24 [C]. Teal beside pink reaches only 1.42 [C], so the head of the water is told by its swelling and by the dark crown behind it, with teal as the extra sign.

The rule that breaks harmony on purpose: a fluorescent pink wall on a quiet grey sheet, with a shadow made of dots.

The look record needs one change that the owner decides: overprint marks the side of all raised ink as well as the places the test has touched.

## 5. The technique

three.js 0.186.1, the version Keeper's Frame already uses ([G] engines, finding 1).

**Parts used:** `WebGLRenderer`, `OrthographicCamera`, `InstancedBufferGeometry`, `InstancedMesh`, `ShaderMaterial`, `CanvasTexture`, `DataTexture`. No light, no shadow map, no loader, no pass over the finished picture.

| Shape | How code makes it |
|---|---|
| **Height map** | An unseen 2D canvas of 840 × 520. Every stroke is drawn into it in order with the present widths of 26 and 50 units: alpha says "ink", red holds the height, green marks the middle of the crown, blue marks flat print. The eraser first raises a rim of 6 units on ink beside its path, then clears the path |
| **Body of the line** | 16 thin sheets above each other, laid only on squares of 20 units that hold ink. The shader keeps the pixels below the height of the ink. The highest kept sheet is the crown; the others together are the side. Crossing strokes merge in the map, so they cannot flicker against each other |
| **Shadow** | One more sheet on the paper. For each dot the shader walks towards a fixed light in 16 steps and prints the dot if ink stands in the way. The shadow gets longer with height |
| **Water** | A small map of 84 × 52 values with the time at which each cell is reached. The shader compares it with a clock |
| **Sprigs** | The line is read every 10 units. Where it turns by 35° or more within 40 units a sprig stands, at least 50 units from the next, and one stands at the end. Trials gave 1 for a smooth arc, 5 for four loops and 12 for six small waves [C]. Each is a bent stem and two leaves, about 40 triangles, in one `InstancedMesh`; at most 60 on a sheet |
| **Flat things** | The SVG drawings of today, drawn once into the texture of the page. The labels on the page stay page text in the three languages, and the scene tells each label where its place lies when the page is tipped |
| **Sway** | The shader moves each sheet sideways by its height, near the plucked place, with a swing that ends within 0.7 s |

**The verdict stays with `evaluate()`.** For water in every branch and for ash, `search()` in `engine.ts` has to be exported. That changes no rule. The time map comes from the cells it reaches.

**The scene in the page.** The canvas lives outside `#app`, because `render()` replaces everything inside it ([G] notebook, finding 4). `#ink` stays on top at the same rectangle, unseen, and receives pointer and keys as before. While the page is flat the present conversion of the pointer stays correct; while it is tipped the scene supplies it. The page keeps the ratio 840:520 on telephones too, which ends the present stretching by 15 % ([G] notebook, finding 7).

**Tipping by hand.** After a test a handle of 44 × 44 CSS px appears in the lower left corner of the page, a place that no object of the three pages uses [S] `engine.ts`. It is a real range control, so touch, mouse, arrow keys and screen readers can use it. During play the page tips only back and forth. Turning sideways belongs to the garden: a turn of 8° would move the page by up to 76 units when it flattens under a finger [C].

**Aims:** at most 20,000 triangles and 5 draw calls on a play page (body and shadow of a long line with a loop took 6,496 triangles in 2 calls [M]); at most 30,000 and 6 in the garden. A page covered with ink, 1,092 squares, comes to about 37,000 triangles [C]; the limit in the check for that case is 40,000.

**Telephone:** two buffer pixels for each CSS pixel at most, no built-in edge smoothing, one page in view, frames drawn only while something changes. Nothing was measured on a real telephone.

**Reduced motion:** the page appears tipped at once, the line stands at its final height with its final colours, sprigs are there at once, and a pluck sounds without sway.

**Where 3D is missing:** the 2D layers of today remain the first picture and the reserve. The scene module loads after the page's `load` event, so the first stroke waits for nothing. A lost graphics context brings the 2D layers back with the drawing intact, the pattern of Keeper's Frame ([G] engines, finding 3).

## 6. The live sample page

One HTML file, `raised-ink.html`, at most 400 lines, with three.js 0.186.1 from cdnjs:

`https://cdnjs.cloudflare.com/ajax/libs/three.js/0.186.1/three.module.min.js`

This address and the second file it asks for, `three.core.js` beside it, both answered on 23 December 2026 [M]. `line-run/line.js`, 206 lines, already draws the body, the shadow, the water front and the cut.

**It holds** page 1 with drop, blot and seed, drawn flat; free drawing by mouse, finger and pen; the eraser; Undo; "Release water"; the handle; sprigs; plucking with sound made by the Web Audio parts of the browser; a switch "flat / raised" that shows the same drawing in the look of 0.3.0; a switch for reduced motion; and a small line of numbers (triangles, draw calls, milliseconds per frame), which also gives the first reading on the owner's own telephone. The verdict comes from the lines of `engine.ts` for page 1, copied unchanged with their source named.

**What the owner can do, and what to look for:**

1. Draw one quick and one slow line. *Is the height yours, or does it feel like chance?*
2. Draw through the blot and release the water. *Can you see where it went wrong before reading a word?*
3. Touch the tipped page and draw at once. *Is the line under your finger?*
4. Cut the line with the eraser. *Do the lips look like cut ink?*
5. Draw once smoothly and once with waves, and let both succeed. *Do you want to draw the third one differently?*
6. Pluck the line. *Is it a toy, or noise?*
7. Turn the switch to flat and back. *Would you miss the depth?*

The answer to the last question decides. If the owner would not miss it, the direction ends with the sample.

Labour for the page is one brief. Its checks run before the owner sees it.

## 7. How it is tested without a graphics card and without eyes

Everything runs in headless Chromium with its software renderer. The check moves the clock of the scene itself and waits on no real time.

| Question | Number read | Limit |
|---|---|---|
| Is the line where the hand was? | Pixels of the raised line against the 2D ink, seen from above | At most 1.5 % differ, all within one buffer pixel of the edge. The probe gave 0.7 % on the desktop page and 2.2 % on the telephone page [M]; there the limit is 3 % |
| Does the page stay under the finger? | Page place under the pointer before, during and after flattening, by mouse and by real touch | At most 0.5 CSS px |
| Is it still Overprint? | Colour of every buffer pixel in twelve fixed states | 0 pixels outside the five inks |
| Can the rule be read when tipped? | Cells of the route, drop, blot and goal, drawn alone and then in place | Every goal and stop mark in view; hidden strip behind a wall under 10 units |
| Does the state show? | Share of crown pixels in pink, teal and overprint at four times of the clock | Overprint only grows; after a failure pink remains beyond the stop |
| Does the hand's difference show? | Height in the map for a quick and a slow stroke; count of sprigs for four stored lines | Slow at least 1.5 times quick; 1, 1, 5 and 12 sprigs |
| Does it rest? | Frames drawn after the last change; a stated "at rest" with its time | 0 frames; at rest within 3 s, sooner than the 4 s of `touch-browser.mjs` |
| Reduced motion | Frames drawn for one test | 1 |
| Cost | `renderer.info` after the longest allowed drawings | The aims of section 5; geometries and textures steady after ten page turns |
| Reserve | Context taken away in the middle of a run | The page is solved to its end in 2D |
| Pluck | One sound event for each stroke crossed, by touch and by keys | None before the first gesture, none when muted |

The seven suites of the game stay. Four need a change named in [G] notebook, step 4: `touch-browser` and `feedback-browser` read the scene's own "movement started" and "at rest"; `sound-browser` waits for the new times; `look-browser` reads the scene's pixels as well as `#ink`. The export check gains one script file and one licence text.

**For people:** the same folio flat and raised, the order changed between players, and one count: did they start another drawing without being asked?

## 8. What it costs

**Work, in briefs of one agent each:**

1. `game-artist`: the sample page with its checks. The owner looks here, and the rest waits for a yes.
2. `gameplay-engineer`: the scene module (height map, body, shadow, water front), loading, reserve, export of `search()`.
3. `gameplay-engineer`: height from the hand, tipping, conversion of the pointer, keyboard ways.
4. `game-artist`: sprigs, pages 2 and 3, the garden, the change to the look record.
5. `audio-designer`: nib by speed, page knock, cut, plucks, and new times for the test sounds.
6. `writer-localizer`: labels for the handle and for plucking in three languages, short, for the owner to rewrite in the owner's own voice; the sentence beside the save button that [G] AI reaction, finding 8, marks as open to misreading; the promise about pen pressure, which becomes true.
7. `gameplay-engineer`: browser suites and export guard.
8. `playtester`, `independent-reviewer`, then `release-integrator` for version 0.4.0.

Briefs 3, 5 and 6 can run beside 2 once the names of the scene's calls are written down. Brief 4 follows 2, and brief 7 follows 4.

**Size:** a scene with eleven parts of three.js took 529,118 bytes, 129,848 after gzip ([G] engines, finding 6). The game's script is 268,779 bytes, about 75 kB after gzip. So the script part grows to about 0.8 MB, about 0.2 MB after gzip [I]. The two picture files that nothing requests, 649,194 bytes ([G] notebook, finding 10), can leave the next version, which would make the whole folder smaller than today: about 1.22 MB against 1.34 MB [I].

**Time for one frame on this machine without a graphics card** [M], `line-run/results.json`, medians of 40 frames:

| View | Water running | While drawing, with the map sent anew |
|---|---|---|
| Desktop page 630 × 390, one buffer pixel per CSS pixel | 27.7 ms | 35.1 ms |
| The same, two buffer pixels | 78.1 ms | 92.5 ms |
| Telephone page 354 × 219, two buffer pixels | 32.4 ms | 40.4 ms |
| Garden sheet 904 × 560, 24 sheets, one buffer pixel | 58.2 ms | |

The checks run at one buffer pixel. For comparison, a lit scene with a shadow map took 50 to 64 ms at 1280 × 720 with 2,000 triangles ([G] engines, finding 7). Sprigs, sway and the flat page texture are outside the probe. These times say nothing about a player's device.

## 9. The answer to the findings on games made with AI

- **What makes it read as made with care: the care is visible in how the game treats the player's own line.** Its height keeps their pace, its cut keeps their hand, and its sprigs stand where they bent it. The finding: reviewers forgave AI where they could name what was new ([G] AI reaction, findings 5 and 14, property 1). The sentence here is "the line you draw stands up, and it grows where you bent it". That players will read it as care is [I].
- **One rule and no foreign part.** Vapor World was attacked because its figure changed from shot to shot (finding 3), and finding 13 warns that a 3D scene beside flat screens can bring that fault back. Here depth has one meaning on every screen, the inks are counted pixel by pixel, and the same map draws play page and garden.
- **Depth that does work.** One reviewer found a 3D view a hindrance because it hid streets (finding 13). Here drawing stays flat and exact, and depth shows where a test stopped.
- **Few words.** Text and menus are what players read as AI in games like these (finding 4). This direction moves meaning from sentences into the line and adds two labels.
- **Nothing false.** The look claims ink plates made by code. It imitates no stitched, painted or scanned handwork, which this project cannot claim ([G] craft, finding 12). The honest film for a store page is the screen while a real person draws, with the statement that agents wrote the code.

This answers sloppiness and sameness. It cannot answer a player who rejects AI in every form; for that only the plain statement of finding 14 remains. No source shows that 3D raises engagement by itself ([G] craft, finding 2).

## 10. The jam starter and the other games

**The jam: no decision is needed before 31 December, and the starter stays in two dimensions.** Three.js would add about 0.13 MB after gzip and a second way of drawing to test in the days before the starter closes ([G] engines, findings 6 and 10). One piece of this direction needs no 3D library: a raised line seen from one fixed angle is the same drawn picture placed 8 to 16 times, each one a pixel higher, dark below and bright on top. Phaser can place such pictures [I]; it is untested. If the theme of January calls for a line, the artist can use it as a drawing method, without a new feature in the starter. The rule "raised means yours" also suits a game for two, each player with one bright crown colour and one common dark side.

**The other games** [I]: Small Hours could take the shadow whose length tells a value; The Thirteenth Bell could raise the leads that the player has changed; Keeper's Frame has three.js already and could take the check that counts inks in every pixel. Each waits until people have seen the sample of Tom's Notebook.

## 11. The three largest risks

1. **Seen from above, the height may be too quiet.** During drawing only the dotted shadow tells it, and at low height the shadow is a few units long. The player may discover depth only at the first test. The sample's first and seventh questions test this. If the owner sees no difference between the quick and the slow line, height by speed has failed.
2. **The tipping can feel like a delay between a test and the next stroke.** A person may test ten times on one page. The page tips in 300 ms, the result line and buttons are there at once, and a touch may interrupt at any time. Whether it is still a reward at the tenth test needs a person.
3. **A real telephone is unmeasured.** The height map of 840 × 520 is sent to the graphics card on each pen move, and the shadow reads it 16 times for each dot. The sample shows its frame time on the owner's telephone. Above 20 ms there, drawing sends only the square around the nib and the shadow walks 8 steps; both can be built before the sample goes out as a setting to compare.

## The probe behind the numbers

In `/home/user/IndiaGames/.scratch/three-d/line-run/`, with `TMPDIR` set to a folder inside it: `node line-maths.mjs` writes `maths.json`; `node measure.mjs` writes `results.json` (Chromium with SwiftShader, three.js 0.186.1 from `engines-run/node_modules`). No picture was looked at. The probe covers the body, the shadow, the water front and the cut on one line with one loop. Sprigs were counted and not drawn; sway, page texture, touch handling and sound are design only.

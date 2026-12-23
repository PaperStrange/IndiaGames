# Tom's Notebook (The Margin Garden) 0.3.0 as it is, for designers of a 3D direction

Written 23 December 2026. Game source: branch `toms_notebook` at `2c058a4`, folder `game/`. Paths below are relative to `game/` unless they start with `docs/`, which means `main` at `78ee434`.

Evidence classes used here:

- **[S]** source read in full, 23 December 2026, with its path.
- **[S, part]** named passages of a repository document were read, and the rest of it was not. Such a document supports only the passage it is cited for.
- **[M]** measurement of this project, with its command or file.
- **[I]** inference of this author.

Agents cannot judge whether the look, the sound or the motion pleases. No capture of the build was looked at.

## Twelve findings a designer must know

1. **The page is a flat plan of 840 × 520 units, and the rule reads a grid of 84 × 52 cells.** A stroke is a list of points in page units; `deposit()` stamps it onto cells of 10 units with a pen radius of 13 and an eraser radius of 25. A cell is ink or paper. There is no height, slope or amount anywhere in the rule. [S] `src/ink/engine.ts:2`, `:19-30`, `:37-41`
2. **Each test already returns what a 3D scene needs to play its consequence, and the game shows almost none of it in motion.** `evaluate()` returns the outcome, an ordered list of cells from start to end, and the damaged cells of the seed bank. On screen the full route appears at once as dashes that shift by 42 units for 3.6 seconds. The moth changes place from (80, 230) to (724, 188) in one step and does not follow its route. The ash dots never move. [S] `src/ink/engine.ts:59-81`, `src/main.ts:80`, `:74`, `:176`, `src/style.css:55`, `:95`. The largest room for 3D is this moment after the test button. [I]
3. **The garden screen, the reward at the end, holds only the player's lines.** Its three pictures draw the starting bramble marks, the player's strokes and the erased parts on plain paper. The seed, the shoots, the moth and the flower are absent. [S] `src/main.ts:110-115`. It takes no drawing input, so it is the place where a 3D scene meets the fewest constraints. [I]
4. **`render()` replaces everything inside `#app`, so a WebGL canvas placed in the page is destroyed at every test, tool change, Undo and page turn.** The probe confirms that `#ink` is a different element after "Release water". A 3D canvas has to live outside the replaced markup, or be put back by the code after each `render()`. [S] `src/main.ts:96-99`; [M] `notebook-run/probe/probe.mjs`
5. **Drawing works because the page is seen straight from above.** The pointer position is converted by a plain division through the canvas rectangle. A tilted page or a perspective camera needs its own conversion from the screen to the page, and it would make the same finger movement cover different distances near and far. [S] `src/main.ts:218`; the second half is [I]
6. **The drawing page is small, and the height below it is nearly used up.** It measures 630 × 390 CSS px at 1280 × 800 (24 % of the screen), 354 × 253 at 390 × 844 (27 %), 539 × 334 at 844 × 390, 515 × 319 at 820 × 1180. On the phone in English the test button ends at 835 of 844 px, and on the laptop at 780 of 800 px. A taller scene pushes the button off the first screen, and `first-minute-browser.mjs` then fails. [M] probe; `notebook-run/qa/first-minute/report.json`
7. **On phones the page is stretched.** Up to 720 px of width the page has the ratio 840:600 while the drawing stays 840 × 520 with `preserveAspectRatio="none"`, so everything on it is about 15 % taller than wide. Circles in a scene that shares the page's coordinates become ovals there. [S] `src/style.css:141`, `src/main.ts:86`, `:99`
8. **Overprint is five colours without gradient, glow, transparency or paper image, and a suite checks it.** Shaded light on a 3D surface produces colours outside the five. A 3D direction either lights in fixed steps of these inks or asks the owner to widen the record, because Overprint is the owner's own pick of 18 December. [S] `docs/LOOK-TN-29.md`, `tests/look-browser.mjs:54-79`; owner's pick: [S, part] `docs/knowledge/art-direction.md` card A-8; the conclusion is [I]
9. **The export refuses a second script file.** It accepts exactly one `assets/index-*.js` and one `.css` plus nine named files. Loading a 3D library only when needed creates another file, so `scripts/export.mjs` and the test that counts eleven files would have to change. [S] `scripts/export.mjs:35-42`, `tests/export.test.mjs:25`
10. **The game asks for little on first load, and almost half of its folder is never requested.** The first load takes the page, one script of 268,779 bytes (75.2 kB with gzip), one stylesheet of 9,297 bytes, the Caveat font of 403,648 bytes and the icon. The two paper and leather pictures, 649,194 of 1,338,122 bytes, are requested by nothing. [M] `npm run build`, probe
11. **Two sentences on the page promise something the game does not do.** Page text and `README.md` say that pen pressure changes the look of the nib; pressure is stored with every point and no drawing code reads it. The hints speak of a "glowing" and an "amber" trail, while every trail is teal; the drop is called blue and is printed teal. A 3D direction can make the pressure sentence true, since pressure is already in the saved data and is allowed to change appearance only. [S] `src/ink/content.ts:27-31`, `src/main.ts:42-43`, `:146`, `:176`, `src/style.css:55`; [M] search for `pressure` in `src/`
12. **No person is recorded as having played, looked at or listened to this game.** All evidence of play is "automated demo QA". Whether 3D raises engagement has no baseline to be compared with. [S] `docs/handover/toms-notebook.md`

## Step 2: how it works

### How the game draws

Page elements, SVG and one 2D canvas. There is no WebGL, no `requestAnimationFrame` and no game loop: the picture changes only when an input arrives. [S] `src/main.ts`, `src/style.css`

The page, from the lowest layer to the highest (`src/main.ts:86`, `:99`):

| Layer | Kind | Holds | Written by |
|---|---|---|---|
| `.illustration` | SVG | Rules of the sheet, blot, seed husk, moth, bank contents, labels in the chosen language | `scene()` `:60-83` |
| `.illustration.plate-teal` | SVG | Drop, leaves, sprout, moved 2 px right and down | `scene()` |
| `#water` | SVG | Trail of the last test | `paintResult()` `:171-183` |
| `#page-marks` | SVG | Dashed line of the route tried before | `paintResult()` |
| `#ink` | 2D canvas, always 840 × 520 pixels | The strokes; also receives pointer and key events | `paint()` `:168` |
| `#feedback` | SVG | Cross at a failed end, squares on damaged bank cells | `paintResult()` |
| `#cursor-layer` | SVG | Keyboard cursor | `paintCursor()` `:169` |

- Every pointer move clears the canvas and draws every stroke again (`:168`, `:220`).
- The canvas does not grow with the pixel density of the screen, so a line is enlarged on a dense display (`:99`; the result on the eye is [I]).
- The bramble walls and the round bank of page 3 are ordinary strokes laid down by `initialMarks()` and drawn in the player's pink (`src/ink/engine.ts:31-36`, `src/main.ts:168`).

### How the line is stored and becomes the level

[S] `src/ink/engine.ts`, `src/main.ts`

1. Pointer or key gives a `Point {x, y, pressure}` (`engine.ts:4`, `:15`). A pointer point is kept after more than 2 units of travel (`main.ts:220`). A key press moves 10 units, with Shift 50 (`main.ts:229`).
2. Points gather in `active`, a `Mark {tool: 'draw' | 'erase', points}`. On release `finishMark()` checks limits and appends it to `garden.folios[page].marks` (`main.ts:185-192`). Limits: 120 marks a page, 1,200 points a stroke, 30,000 points in all (`engine.ts:88-91`).
3. The test button calls `evaluate(page, marks)` (`main.ts:237`). `raster()` replays the starting marks and the player's marks in order onto the grid; draw writes 1, erase writes 0.
4. A search over four neighbours runs on that grid (`engine.ts:48-54`):

| Page | Search | Outcomes | Route returned |
|---|---|---|---|
| 1 Waterway | Through ink from the drop at (80, 260) | `spill` if any connected cell lies within 76 units of the blot at (420, 260); `watered` if the seed at (750, 260) is reached; `dry` | To the blot, to the seed, or to the last cell reached |
| 2 Shelter | Through paper from all four edges | `covered`, `exposed`, `sheltered` for shoots at (370, 270) and (470, 270) | From the edge to the exposed shoot; empty when sheltered or covered |
| 3 Invitation | Through paper from the moth at (80, 230) | `bank` if less than 85 % of the bank's cells remain, `closed`, `free` at (760, 230) | From the moth to the flower; empty when closed or bank |

The route is the shortest one in steps of ten units with right angles. On the test routes it held 96 cells for water that arrives, 27 for the spill, 25 for ash on an empty page and 69 for the moth. [M] probe. Anything that travels along it in a scene needs smoothing. [I]

### The look "Overprint"

[S] `docs/LOOK-TN-29.md`, `src/style.css`, `src/main.ts`

- **Colours:** paper `#E7E5DE`, pink `#FF4FA3` (line, chosen tool, main button), teal `#00878F` (water, leaves; carries no words), overprint `#002A5B` (headings, line edge touched by water), ink `#1C1C1C` (text, outlines, blot, moth). `main.ts:43`, `style.css:3`
- **Offset:** teal sits 2 px right and 2 px down on every shape and never moves. `style.css:52`
- **Textures:** none. The last 80 units of a line being drawn become pink dots on a grid of 7 units. `main.ts:119`, `:128-144`
- **Two places of delicate care:** the player's line (dots, dark edge where the trail passed, `main.ts:162-167`) and the seed as it opens (`main.ts:53-59`).
- **Type:** Caveat for the title, garden heading and labels on the page; Georgia with Noto Serif names for story text; system sans for controls. Only Caveat is shipped, and it serves Latin letters; Japanese and Chinese use fonts of the device. `style.css:1`, `:5`, `:54`; `ASSETS.md`
- **Motion:** `flow` 1.8 s twice; `sprout` 0.7 s when seed or shoots succeed; `bump` 0.6 s when the moth fails. The moth's success moves nothing except the trail. All stop with the system setting or the game's checkbox. `style.css:55-63`, `:100-101`; `main.ts:67-80`

### Sounds

Eighteen sounds, all made with Tone.js in code, no audio file, nothing that repeats. The audio system starts with the first gesture. [S] `src/sounds.ts:13-17`, `:71-150`

- Drawing: nib down, nib scratch (one grain for every 40 units), nib lift, ink settling; eraser down, eraser rub.
- Controls: undo, tool pick, page restore, page turn.
- Tests: water, ash, moth, each with pass and fail; page complete; garden reached.

Test sounds are timed from the button press (for example the water's three notes at 0, 0.08 and 0.16 s, and the completed page at 0.42 s). A longer 3D sequence needs new timings, and the owner's ear approves them. [S] for the times, [I] for the rest.

### State and screens

One HTML page. [S] `src/main.ts:10-27`, `:85`, `:99`

| State | Meaning |
|---|---|
| `garden` | Page, highest open page, strokes of three pages; the only game state that is saved |
| `active`, `tool`, `cursor`, `keyboardDown`, `keyboardVisible`, `pointerId` | Current input |
| `result`, `runs`, `freshResult` | Last test, last two routes of each page (memory only), one-time flag for motion |
| `gallery` | Garden screen in place of the workspace |
| `locale`, `reduceMotion`, `saveEnabled`, `protectedSave`, `notice` | Preferences and messages |

Screens: three drawing pages, each untouched, revised, failed or passed; the garden with three pictures, "Return to the page" and "Begin the three pages again". There is no title screen. Pages 2 and 3 open after the page before passes. All of this is module-level in `main.ts` and exported nowhere; `engine.ts` and `content.ts` can be imported without the page.

### Languages and the saved garden

- Three catalogs of 77 messages each; the build stops if a key is missing or empty. `?lang=` comes first, then the saved language, then the browser. All three are marked as drafts. [S] `src/ink/content.ts:83-89`, `src/main.ts:13`, `scripts/build.mjs:12-15`; [M] build output "77 messages each"
- Labels on the drawing page are SVG text in the chosen language, so a scene that takes over the picture has to keep them as page text or draw all three writing systems. [S] `src/main.ts:62`; the consequence is [I]
- Saving starts only with "Remember this garden on this browser". It writes the strokes under `toms-notebook.margin-garden.v2`, then language and sound under two further keys. An unreadable or newer save is protected. "Forget" removes all three. [S] `src/main.ts:37`, `:251`, `src/ink/engine.ts:98-106`
- The save holds strokes only, so a new way of showing them needs no change of the saved form. [I]

### Size of the build

11 files, 1,338,122 bytes. Script 268,779 (gzip 75.21 kB as Vite prints it), stylesheet 9,297 (2.77 kB), Caveat 403,648, leather 421,368, vellum 227,826, the rest 7,204. [M] `find dist -type f -exec wc -c {} +`

## Step 3: what ran

In `/home/user/IndiaGames/.scratch/three-d/notebook-run/game/`, Node 22.23.5, npm 10.9.9. The checkout stayed clean (`git status --short` empty). `package.json` asks for Node 24 or newer; the handover used 24.22.3. Everything below ran on 22.

| Command | Result |
|---|---|
| `npm ci` | Passed, 27 packages, with an `EBADENGINE` warning; npm reports one critical advisory in the installed packages, not examined |
| `npm test` | 7 of 7 passed |
| `npm run build` | Passed, 830 modules, 11 files |
| `npm run test:export` | 6 of 6 passed |
| `node tests/browser.mjs --out …` | Passed, 23 cases, 332 assertions |
| `node tests/look-browser.mjs --out …` | Passed, 668 assertions |
| `node tests/touch-browser.mjs --out …` | Passed, 116 assertions |
| `node tests/first-minute-browser.mjs --out …` | Passed, 53 assertions |
| `node tests/sound-browser.mjs --out …` | Passed, 30 assertions |
| `node tests/feedback-browser.mjs --out …` | Passed, 25 assertions |
| `node tests/words-browser.mjs --out …` | Passed, 9 assertions |
| `node ../probe/probe.mjs` | Ran; its figures are cited above |

The browser runs used `NOTEBOOK_PLAYWRIGHT_MODULE=/opt/node-tools/node_modules/playwright/index.mjs` and `NOTEBOOK_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. The build repeats the published one: same file names, same total size and the same source-inputs hash `be8f0379…` as in `docs/polish-sprint-2026-12-16/builds/toms-notebook-0.3.0.json`.

`npm run test:export` creates its working folder through `os.tmpdir()` (`tests/export.test.mjs:11`), so that one run wrote under `/tmp` and removed the folder at its end. This departs from the rule on `/tmp`. The later runs had `TMPDIR` set inside `notebook-run/`, and a repeat of the export test needs the same.

The suites wrote 122 captures; they were deleted without being looked at.

Speed of the rule on this machine: `raster()` with one stroke 0.17 ms, `evaluate()` 0.16 ms, `raster()` with 30,000 points 88 ms. [M] probe. A scene that follows the ink during drawing should therefore add only the new stroke to a kept grid. [I]

## Step 4: where a 3D layer could attach

### What a scene can read without changing a rule

| Read | From | Use |
|---|---|---|
| Strokes with order, tool and pressure | `garden.folios[n].marks`, `active` | Shape of the ink, exact and smooth |
| Ink cell by cell | `raster(page, marks)`, exported | A raised field, channels, walls |
| Outcome, route, damaged cells, share of the bank | `result` | What moves, from where to where, where it breaks |
| Route tried before | `runs` | A trace of the last attempt |
| Cell to page position | `center()`, exported | Placement |
| Nib position and tool | `cursor`, `tool`, `keyboardDown` | A nib or an eraser above the page |
| Motion setting | `reduceMotion` | Jump to the final state |

`search()` is private (`engine.ts:48`). A scene that shows water in every branch, or ash filling the page, needs the full set of reached cells; exporting that function changes no rule. [I]

`main.ts` keeps its state private, so the calls into a scene start there: `paint()` while drawing, `run()` at a test, `refreshCommittedState()` after a stroke, `render()` at every screen change, `galleryMarkup()` for the garden. [S] for the functions, [I] for the choice.

### Four places

All four are [I], built on the lines above.

| Place | What moves from the page into the scene | What stays | Main difficulty |
|---|---|---|---|
| **The garden screen** | The three thumbnails (`thumbnail()`), with the plants and the moth added | The three buttons, their text, restart | The scene must be redrawn from strokes and starting marks in order, erasures included |
| **The moment after a test** | `#water`, moth, ash, seed and shoots for a few seconds | Drawing page, result line, buttons | The result line, focus and "Turn the page" come at once today; the scene has to leave them available while it plays |
| **The world under the ink** | Both `.illustration` layers and `#water` | `#ink` on top for lines and input, labels, `#feedback`, cursor | Camera straight from above so page and scene agree; stretched page on phones; the scene must survive `render()` |
| **The ink itself and a tilted page** | `#ink` as picture, layers above it, conversion of the pointer | Rules, save, text | Drawing accuracy on a page 354 px wide, and a second input path for keyboard and touch to be proved |

For the third place an invisible `#ink` canvas that keeps receiving events at the same rectangle lets the suites draw as before.

Without WebGL, or after the browser takes the graphics context away, the game has to stay playable. The present 2D layers already are that version. [I]

### The seven browser suites

"Keeps" means the suite still works while `#ink`, `.result`, the `data-action` buttons and the counter stay. Suites read in full [S]; the column on needs is [I].

| Suite | Checks now | Loses with 3D | Needs |
|---|---|---|---|
| `browser.mjs` | Three pages with failures, repair, saving, languages, keyboard focus, no request to another host | Its strokes land wrongly if the page is tilted (`:31-48`); the damaged bank is counted as `#feedback rect` (`:89`) | Page points converted by the scene when the camera is tilted; an exposed count of damaged cells if they enter the scene |
| `look-browser.mjs` | Text of 14 px, targets of 44 px, contrast, the five colours in page elements, SVG and `#ink` pixels, dashed tried route | Fails if `#ink` becomes WebGL, because it asks for a 2D context (`:74`); a separate WebGL canvas passes unseen; labels drawn in the scene pass unseen | A colour reading of the scene's own pixels in a fixed state, and the palette rule stated for lit surfaces |
| `touch-browser.mjs` | Sizes on phones, page at least 351 px wide, trail comes to rest within 4 s | The `flow` animation is found by name through `getAnimations()` (`:74-75`); without it the check fails | A readable "scene at rest" state and the time it was reached |
| `first-minute-browser.mjs` | Page, result line and test button on the first screen after one stroke; restart from the garden | Fails if the scene makes the page taller or if loading delays the first stroke; restart must stay in view | The same limits, with a first stroke accepted before the scene is ready |
| `feedback-browser.mjs` | At least one CSS animation within 300 ms of ash success and moth failure, none with reduced motion; one announcement for each result | Listens to `animationstart` (`:21`); motion in a scene raises no such event | An event or counter from the scene for "movement started", and proof that reduced motion shows the final state at once |
| `words-browser.mjs` | Counter, garden text "1 mark · Revisit", language kept | Garden text must stay as page text (`:36`) | Nothing further |
| `sound-browser.mjs` | A source for each event within 700 ms, silence before the first gesture and when muted, bursts of input | A sound delayed to match a longer scene falls outside the wait (`:44-47`) | Waits matched to the new timing |

Headless Chromium here gives a WebGL 2 context through SwiftShader, a renderer on the processor. [M] probe. So a scene can be run and its pixels read in these checks; frame times there say nothing reliable about a telephone. [I]

The unit suite is untouched as long as `engine.ts` keeps its results. The export suite and `scripts/export.mjs` need the change of finding 9 for any added file, and a licence text for an added library, as Tone.js has. [S] `scripts/export.mjs:40-42`; the licence for the new library is [I]

## Step 5: the first minute, and who has played

The full handover gives the rules of the three pages and the suite's guarantee; the timed record is in `docs/polish-sprint-2026-12-16/AUDIT-first-minute-and-words.md`, section "Tom's Notebook" [S, part], an agent's scripted play of version **0.2.1**.

1. The player sees the title, a sentence of purpose, the story of one drop and a thirsty seed, the task, the tools and the page. On 0.2.1 the first English screen held 202 words, 110 of them in view on a desktop.
2. Input 1 is one stroke from the drop. The counter changes and the result line says "Your revision is on the page. Test what it changes."
3. Input 2 is "Release water".
4. A straight line meets the first obstacle, the blot that drinks the water. The answer is to erase or undo, and to draw around it.
5. When it arrives, the seed opens and "Turn the page" appears.

With known positions the whole game takes 9 inputs: a stroke, a test and a page turn on each of three pages. How long a person takes is unrecorded.

On 0.3.0 the page, the result line and the test button are all in the first view after the first stroke, at 1280 × 800 and 390 × 844 in three languages. [M] `first-minute-browser.mjs`

**Played by agents:** scripted known routes on emulated desktop, phone and tablet, up to 0.3.0. **Played by people:** nobody on record. The handover lists TN-17, the first human observations, as unbooked and leaves open the owner's eye on the look and motion, the owner's ear on the sounds, a fluent reader for Japanese and Chinese, a person with a screen reader and a physical phone. [S] `docs/handover/toms-notebook.md`. The nine rows for this game in `docs/next-iteration-2026-12-02/session-pack/coverage.csv` read "unbooked, not_observed". [S, part]

The handover also states that the owner wanted "meaningful original ink, clear motivation and differentiated play", and that the open question is "expressive drawing instead of prescribed tracing". [S] A 3D direction that rewards the shape of the player's own line serves that question; one that shows the same reward for every line leaves it where it is. [I]

## What stayed unknown

- What the owner's linked page shows, and so which kind of 3D the owner has in mind.
- Whether any person enjoys, understands or returns to the game, and whether 3D would change that.
- Whether the owner keeps the Overprint look as built in 0.3.0, and whether 3D may add colours to it.
- Frame times, heat and memory on physical telephones and tablets, for the present game and for a scene.
- What a 3D library adds to the script; none was added or measured in this task.
- How the browser on a real telephone behaves when it takes the graphics context away.
- Which installed package the one critical npm advisory concerns, and whether it reaches the build.
- Whether drawing on a tilted page is accurate enough for a finger.

# Map: the four looks the owner picked, and what a Phaser game can carry

Read, run and measured on 22 December 2026 (UTC). Evidence class of every number: agent reading of source, or automated demo QA in headless Chromium on emulated sizes. No person looked at a screen for this map and no vision feature was used.

Refs and their commits: `origin/main` d91dcb8 · `origin/memorable-moments-game` a41c0b1 (SH) · `origin/vivid-2.5d-photo-game` e23ca57 (KF) · `origin/the-thirteenth-bell` 9e87e12 (TB) · `origin/toms_notebook` 2c058a4, `game/` only (TN).

Short path names used below:

| Short name | Path |
|---|---|
| SH `x` | `memorable-moments-game/x` on SH |
| KF `x` | `vivid-2.5d-photo-game/play/x` on KF |
| TB `x` | `x` on TB |
| TN `x` | `game/x` on TN |
| ST `x` | `templates/game-starter/x` on `origin/main` |
| PH `x` | `node_modules/phaser/x`, Phaser 4.2.1, after `npm install` in a checkout of the starter |
| Probe | `.scratch/jam-readiness/looks-probe.js`, run by `looks-probe-run.mjs` and `looks-probe-two.mjs` beside it (see 2.2) |

## 0. What the owner's pick asks of each look

Source: `docs/polish-sprint-2026-12-16/LOOK.md`, section "The owner's pick", and cards SH-45, KF-50, TB-46, TN-29 in `CARDS.md` lines 113 to 116, both on `origin/main`.

| Look | What the build has to hold | Rule that breaks harmony on purpose | The two delicate things |
|---|---|---|---|
| Shadow Screen | Amber and shadow flat, with no gradient and no glow; an untried place has a mark of its own | Puppets darken each other where they meet | Pierced patterns; jointed visitor |
| Daymark | Text on red at 18 CSS px or more in bold | Red, yellow and blue meet at full strength; danger is always a triangle, safety always a square | Ringed lens; ferry with rigging and wake |
| Leaded Glass | One text pair; violet, green and red carry marks only; plan strip and crack checked at 390 CSS px | Leads as heavy as the figures | Thirteen-petal rose clock; hairline cracks |
| Overprint | Teal carries marks only; a tried route has its own mark; one fixed register offset | Pink against teal, out of register on purpose | Overprinted edge with halftone fade; the opening seed |

All four share the floors of card A-4 (`docs/knowledge/art-direction.md`): text 14 CSS px, targets 44 × 44 CSS px, text contrast 4.5 to 1. Card A-10 reads the four picks together as flat colour at full strength, held by heavy dark shapes. Card A-18 (hypothesis) adds two structures: one dark figure layer on a ground whose colour carries the state, and one home for words.

## 1. How each look was built

### 1.1 Shadow Screen (Small Hours, SH-45)

| Point | Facts and source |
|---|---|
| Files and functions | SH `play/style.css` lines 1772 to 1822, one layer at the end of the file that holds the element colours; SH `play/views.js` line 6 constants `AMBER`, `SHADOW`, `CREAM`, `TEAL`, `RED`; `visitor` (line 8), `piercing` (line 11), `art()` (line 12, the hero picture), `workshopStage()` (lines 15 to 40, scenery, rods, places); SH `play/state.js` line 5 `triedPlaces`, line 130 the keepsake SVG |
| Techniques | Inline SVG path data written by hand; HTML with CSS; `mix-blend-mode: multiply` on rods, on the visitor and on the two hero puppets; CSS `offset-path` for the visitor's walk. No canvas, no shader, no texture, no image file |
| Palette | Shadow `#1E120B`, amber `#F0B23E`, cream `#FFF1C9`, teal `#1F5F58` (player A), red `#A5281B` (player B). CSS variables at `style.css:1776` |
| Text pairs | shadow on amber 9.7; cream on shadow 16.2; cream on teal 6.5; cream on red 6.3 (SH `docs/LOOK-SH-45.md`) |
| Line weights | Rod 4 px wide, 260 px long, turned 16° for A and −16° for B (`style.css:1799` to `1801`); place outline 3 px; puppet outline 2 px; scenery strokes 10 to 16 units of a 600 × 420 view box |
| Shape language | A has square shoulders (radius 4 px), B has round shoulders (18 px); holes and a crescent let the ground through |
| State mark | Untried: dashed outline and an open ring. Tried: closed outline and a filled ring (`style.css:1806` to `1809`) |
| Motion | `invention-journey` 1.8 s, `reveal-turn` 0.5 s, `kept-settle` 0.45 s, `timer-done` 0.8 s (`style.css:49` to `58`). They came before the look |
| Reduced motion | `style.css:59` and `1618` switch animations and transitions off. The walk ends at its end point because `offset-distance` is 100% in the base rule |
| Contrast variant | None: no `prefers-contrast` and no `forced-colors` rule in the four games (search over the four checkouts). The look itself carries the floors |
| Type | Arial for the body, Georgia for display, CJK system lists per `html:lang()` (`style.css:1`, `1736`, `1737`) |
| Size | Look layer in `style.css`: 51 lines. `views.js`: about 25 lines of drawing. Commit range b14e386^ to e0966f5 under `play/`: 127 lines added, 207 removed |
| First record to last commit | 20:09 to 20:56 UTC on 20 December 2026, 8 commits (`git log`) |

Multiply on a coloured ground leaves the palette. The probe gives `#9b1c07` for red on amber, `#1c0d03` for shadow on amber and `#140f09` for red on teal (case `multiplyOnAmber`). The game keeps puppet bodies opaque on the workshop screen for this reason (`docs/LOOK-SH-45.md`, "Stance").

### 1.2 Daymark (Keeper's Frame, KF-50)

| Point | Facts and source |
|---|---|
| Files and functions | KF `styles.css` (1221 lines, variables at lines 3 to 11, stage at 1152 to 1184); KF `src/renderers/tableau.js` `silhouettes` (lines 1 to 15) and `silhouette()` (16 to 27); KF `src/renderers/world.js` `PALETTE`, `nearestPaletteColour()`, `flattenMaterials()`, `paletteInUse()` (lines 53 to 88), lamp colour switch (205 to 207); KF `src/stories/iona/stage.js`, `src/stories/mara/room.js`; four files in `public/art/*.svg` (68 lines) |
| Techniques | A silhouette is a list of SVG path strings on a 40 × 34 view box, one path optionally carrying a class that receives a second colour; `fill-rule: evenodd` cuts the lens rings. three.js: every model material becomes `MeshBasicMaterial` with the nearest palette colour, `toneMapped: false`, `NoToneMapping`; no shader code. CSS bands: `repeating-linear-gradient` with sharp stops at lines 230, 252, 469, 505, 1061, 1079 |
| Palette | Sea `#1746A2`, white `#F6F4EC`, red `#D7261E`, yellow `#F2C300`, black `#111111` |
| Text pairs | black on white 17.1; black on yellow 11.3; white on blue 7.8; white on red 4.5 at 18 px bold or more (KF `docs/LOOK-KF-50.md`) |
| Line weights | Rules 2 px black; focus 3 px; card band 6 px; bands 40 px wide on the shelf; routes 1.2, 2, 3 and 5 units of a 100 × 100 view box, dashed `2 2` and `3 2` |
| Shape language | Danger is a triangle (`M20 2 L38 32 H2 Z`), safety a square; a disabled button gets a dashed border |
| Motion | `RESPONSE_MS` 700 in `world.js`: turn of 0.16 rad, lamp changes between two flat colours; `MOVE_MS` 700 in `tableau.js` |
| Reduced motion | `styles.css:1005` media rule, class `.motion-off` at 1016, `setReducedMotion()` and `matchMedia` in `world.js` lines 134, 190 and 434 |
| Type | One system sans list named `--signage`, no display face |
| Size | b42f9b6 to 78b8c07 without tests and docs: 15 files, 449 lines added, 518 removed; most of it in `styles.css` |
| First record to last commit | 21:27 to 22:01 UTC, 3 commits |

### 1.3 Leaded Glass (The Thirteenth Bell, TB-46, Contrast mode only)

| Point | Facts and source |
|---|---|
| Files and functions | TB `css/main.css` lines 319 to 387 (all rules scoped to `body[data-mode="contrast"]`); TB `assets/images/town-map-nocturne.svg` (69 lines, the window); TB `index.html` lines 51 and 52 (rose clock and crack paths); TB `js/engine.js` line 147, one toggle: `.window-crack` gets `on` while its index is below `state.fracture` |
| Techniques | Panes are closed SVG polygons with one shared stroke `#0C0C10` 16 units wide and `stroke-linejoin="round"`: the stroke is the lead. The rose is one petal path placed thirteen times, 27.69° apart. Cracks are four polylines with `vector-effect: non-scaling-stroke`. CSS draws leads with `outline` 4 and 6 px and a jewel stripe with `border-left` 10 and 12 px. A `:where()` rule resets every colour, shadow and background first |
| Palette | Lead `#0C0C10`, amber `#E6A21A`, ruby `#B5122E`, emerald `#0E7C66`, violet `#5C2E91` |
| Text pair | One pair, both ways round: amber with lead, 8.8 (TB `docs/LOOK-TB-46.md`) |
| Line weights | Lead 16 units in a 1200-unit picture, 14 in the rose; crack 2 CSS px |
| State mark | One amber crack per point of Fracture; four square panes, ruby when lit (`main.css:361`) |
| Motion | `chimeWave` 0.8 s, `fractureBreak` 0.9 s, `momentumGain` 0.6 s, crossings 0.7 and 1.1 s. A crack appears at once, with no growth |
| Reduced motion | `main.css:105` and `294` switch all animation off |
| Size | d3d2f44 to 63b2b7b in `css`, `js`, `index.html` and `assets`: 137 lines added, 250 removed |
| First record to last commit | 20:09 to 20:36 UTC, 3 commits |

### 1.4 Overprint (Tom's Notebook, TN-29)

| Point | Facts and source |
|---|---|
| Files and functions | TN `src/main.ts`: `INK` (43), `plant()` (46), `moth()` (51), `seed()` (53), `scene()` (60), `plates()` (86), `tracePoints()` (123), `halftoneTail()` (128), `drawMark()` (145), `waterReach()` (156), `overprintEdge()` (162), `paintResult()` (171); TN `src/style.css` line 3 variables, lines 51 and 52 the shifted plate |
| Techniques | Two printing plates: each drawing function returns `{ dark, teal }`, and the teal plate is one SVG layer moved by `translate(2px, 2px)`. The player's line is canvas 2D. The overprint is painted: a tinted copy of the ink layer (`source-in`) goes under the line (`destination-over`) in eight directions, clipped to the cells the water reached. The halftone is a computed grid of dots |
| Palette | Paper `#E7E5DE`, pink `#FF4FA3`, teal `#00878F`, overprint `#002A5B`, ink `#1C1C1C` |
| Text pairs | ink on paper 13.5; overprint on paper 11.2; ink on pink 5.5 (TN `docs/LOOK-TN-29.md`) |
| Parameters | Register offset 2 px right and 2 px down, everywhere; line 26 units; halftone step 7 units, last 80 units of the line; overprint edge 3 units; water reach 18 units; tried route 2 px wide, dashes `6 4` |
| Motion | `flow` 1.8 s, twice, then still; `sprout` 0.7 s; `bump` 0.6 s |
| Reduced motion | `style.css:100` (switch in the page) and `101` (system setting) |
| Type | Georgia with Noto Serif for CJK; one bundled face, Caveat, for headings and drawn labels |
| Size | dd27d6a to e3fcd2a in `game/src`: 174 lines added, 82 removed |
| First record to last commit | 16:03 to 20:27 UTC with work on other cards between, 5 commits |

`#002A5B` is the exact multiply product of `#FF4FA3` and `#00878F` (255 × 0, 79 × 135, 163 × 143, each divided by 255 and rounded). The probe confirms it on a white ground in Phaser (2.2). The game never uses a multiply blend; it paints the third colour.

### 1.5 What the look suites measure

Each suite was run here from its own checkout by `.scratch/jam-readiness/looks-run-suites.sh`; the output is `looks-suites.txt`. All four exited with 0. The seconds were taken with the probe running at the same time. The Small Hours pages came from a server on port 8319 that another agent's checkout of the same commit, a41c0b1, was already running; the other three suites served their own files.

| Suite | Result of this run | Seconds | Measures on every screen, 3 languages × 3 sizes | Measures of its own look |
|---|---|---|---|---|
| SH `tests/look-browser.mjs` (119 lines) | 135 cases, 1000 checks, 0 failures; lowest contrast 6.40 | 30 | Text size, target size, contrast, text pair, horizontal overflow | `::before`, `::after` and `::backdrop` colours in the palette; no gradient, filter or shadow; dashed mark on untried places; two rods |
| TB `tests/look-browser.mjs` (238 lines) | 73 cases passed; lowest contrast 8.88 | 45 | The same five | Plan strip and crack inside 390 px; Original's computed colours equal those of df66f15 |
| TN `tests/look-browser.mjs` (128 lines) | 108 cases, 668 assertions, 0 failures | 41 | The same five | Every fill, stroke, border and canvas pixel is a palette colour, or lies on the line between two of them (antialiasing, tolerance 3 or 8 steps); tried route is `6 4`, 2 px |
| KF `test/look-browser.mjs` (209 lines) | 391 cases, 0 failures; lowest contrast 7.83 | 151 | The same five | Text on red 18 px bold; 3D colours read from `data-colours` on the canvas; colours of the four SVG files |

- Every suite runs with `reducedMotion: 'reduce'` (SH line 82, TB line 142, TN line 85, KF line 160). No suite measures the look while it moves.
- All suites follow the same order of work: look record, then a suite that fails on the present look, then the drawing (commit order in 1.1 to 1.4).
- The five shared measures are copied into four files. They read the DOM through `getComputedStyle`. A Phaser game has one canvas, so none of the four files can be used on it as it stands; `luminance()`, `contrast()` and TN's `exact`/`blend` pixel test (TN lines 57 to 59) can be reused as functions.

## 2. What a Phaser game made from the starter can carry

### 2.1 Where the starter keeps its look today

| Fact | Source |
|---|---|
| All colours, text styles and textures sit in one file, 135 lines | ST `src/art.js` |
| `PALETTE` has 12 keys named by role, `TEXT_COLORS` 5, `CHOICE_COLORS` 2 | ST `src/art.js:5` to `29` |
| Textures are drawn once at boot with `Graphics.generateTexture` | ST `src/art.js:42`, `src/scenes/boot-scene.js:10` |
| Colours outside `art.js`: the flash `239, 71, 111`, and three colours in the page | ST `src/scenes/play-scene.js:326`; ST `index.html:9`, `12`, `17` |
| The renderer is `Phaser.AUTO`, with no renderer check | ST `src/main.js`, `type: Phaser.AUTO` |
| Reduced motion exists: `player-dash`, `player-two-dash` and `burst` textures take the place of scaling and particles; shake and flash stay off | ST `src/scenes/play-scene.js:254`, `268`, `317`, `324` |
| Suite measures text size and target size; it has no contrast and no colour check | ST `tests/browser.mjs:215`, `279`; a search for "contrast" finds nothing |
| Contrast of the starter's text pairs, computed here: 16.87, 13.29, 13.29, 12.41, 7.36, 5.30. The blinking start line drops to 2.95 at alpha 0.35 | Arithmetic on ST `src/art.js:26` to `29`; ST `src/scenes/title-scene.js`, tween to `alpha: 0.35` |
| Frame colours today: title 2332 different colours, play 879; 99% of the play frame is the background colour | Probe two, last two lines |
| 1 world pixel is 0.54 CSS px at 844 × 390 | ST `src/art.js` comment above `SIZES`; 390 / 720 |

At 0.54 a register offset of 2 world px shows as 1.1 CSS px and a crack of 2 as 1.1 CSS px. Line weights copied from the four games have to be doubled in world pixels to keep their size on a phone (inferred from the scale).

### 2.2 Phaser features, checked in the installed source and measured

"Seen" gives the pixel result of the probe at 1280 × 720 in headless Chromium with software WebGL.

| Feature | Source (PH) | Seen |
|---|---|---|
| `Phaser.BlendModes.MULTIPLY` in WebGL | `src/renderer/webgl/WebGLRenderer.js:737` | On white: pink, teal, and `#002a5b` where they cross; 4 colours in the frame |
| The other CSS blend modes (OVERLAY, DARKEN, ...) in WebGL | Only NORMAL, ADD, MULTIPLY, SCREEN and ERASE get their own function, `WebGLRenderer.js:730` to `744`; others need the Blend filter | Read only |
| `addBlend(texture, blendMode, amount, color)` | `src/gameobjects/components/FilterList.js:245` | Gives `#002a5b` too. Where the blend texture is transparent the object vanishes, so the plate needs white in its open areas |
| Tint as one flat ink: `setTint(c).setTintMode(Phaser.TintModes.FILL)` | `src/gameobjects/components/Tint.js:260` | Two copies of one white texture, 2 px apart: exactly 3 colours. This is the register offset |
| `textures.createCanvas(key, w, h)` with `getContext()` and `refresh()` | `src/textures/TextureManager.js:652`, `src/textures/CanvasTexture.js:521`, `549` | `new Path2D('M0-34C20...')` draws the petal of TB `town-map-nocturne.svg` with `lineJoin = 'round'` and a 16 px lead. SVG path strings of all four looks can be used unchanged |
| `Graphics` | `src/gameobjects/graphics/Graphics.js` | Read only: no dash function, no line-join setting, no curve from a path string. A canvas texture carries those |
| `DynamicTexture.draw/erase/stamp/repeat/render` | `src/textures/DynamicTexture.js:718`, `793`, `669`, `1061`, `299` | Two drawn shapes with MULTIPLY give `#002a5b`; content is lost with the WebGL context (`docs/Phaser 4 Shader Guide`, "DynamicTexture and Lost Context") |
| `tileSprite` with a dot canvas texture | `src/gameobjects/tilesprite/TileSprite.js` | Halftone or stripe field, 7 colours because dot edges are smoothed |
| Own filter: `Phaser.Filters.Controller` plus `Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader`, registered with `renderer.renderNodes.addNodeConstructor` | `src/filters/Controller.js`, `src/renderer/webgl/renderNodes/filters/BaseFilterShader.js`, `docs/Phaser 4 Shader Guide`, section 3 | Works through the ES module build under Vite. Pass an array or nothing as `shaderAdditions`: the guide's example passes `{}`, and the constructor calls `.push` on it (inferred from reading `BaseFilterShader.js`) |
| Palette snap, an own filter of about 45 lines in the probe | Probe, `SNAP_FRAGMENT`, `FilterPaletteSnap`, `PaletteSnap` | The same frame with Latin, Japanese and Chinese text: 240 colours without it, 5 with it, all exact palette values. White can be turned into the paper colour in the same pass |
| Halftone, an own filter | Probe, `Halftone` | Grey ramp becomes dots of 2 exact colours |
| `addQuantize`, `addThreshold` | `FilterList.js:712`, `803` | They step each channel: red `#a5281b` becomes `#ff0000`. They cannot hold a chosen palette |
| `addGradientMap({ ramp: { colorStart, colorEnd } })` | `FilterList.js:469` | Lightness mapped between shadow and amber: works. A ramp of two flat `bands` gave a black frame in two tries; cause unknown |
| `addMask(object, invert, camera)` | `FilterList.js:575` | A crack or light stays inside a pane: 2 exact colours |
| `add.noise` | `src/gameobjects/noise/Noise.js` | 256 greys: paper grain is possible, and none of the four looks uses it |
| `add.stencil` | `src/gameobjects/stencil/Stencil.js`, since 4.2.0, needs `stencil: true` in the render config | Read only: sharp-edged cut-outs |
| Camera `flash`, `shake` | `src/cameras/2d/Camera.js:416`, `438` | Read only; the starter uses both |
| `load.font`, `BitmapText`, `DynamicBitmapText`, `setLetterSpacing` | `src/loader/filetypes/FontFile.js`; `types/phaser.d.ts:89203`, `13138`, `14675` | Read only. A bitmap font for ja and zh-Hans needs a glyph for every character used, so system fonts through `Text` stay the way for three languages (inferred) |
| `renderer.snapshot(callback)` | `src/renderer/webgl/WebGLRenderer.js:2140` | Reads every pixel of a frame with the default config. Chromium writes a console warning about ReadPixels; the starter suite stops on errors alone (ST `tests/browser.mjs:64`) |
| Written guides inside the package | `skills/filters-and-postfx/SKILL.md`, `skills/render-textures/SKILL.md`, `skills/v4-new-features/SKILL.md` and 25 more | An agent on the jam can read them with no network |

What happens with no WebGL: the Canvas renderer sets multiply to `source-over` (`src/renderer/canvas/utils/GetBlendModes.js:23` and `28`; the probe read the table as `source-over` although the browser supports the mode), ignores tint, returns `null` for `filters` after `enableFilters()` and crashes on own filters and on noise. Canvas textures and tile sprites look the same in both renderers. The probe page got WebGL from `Phaser.AUTO` here.

Mean frame time over 180 frames, 40 moving circles, 1280 × 720, software WebGL, machine under load from other work, so only the order counts:

| Case | ms per frame |
|---|---|
| No filter | 23 to 24 |
| 40 objects with MULTIPLY | 24 |
| Halftone filter on the camera | 35 |
| Quantize filter on the camera | 57 |
| Palette snap on the camera, 8 colours | 59 and 73 |

A physical GPU is unmeasured. A camera filter also slows the starter's own browser suite, which counts frames during a dash (inferred). A look drawn into textures at boot costs nothing per frame (inferred from the design; no filter runs).

### 2.3 Which parts of each look carry over

| Look | Palette | Shape language | Texture recipe | Post effect | Type | Motion | What cannot be carried |
|---|---|---|---|---|---|---|---|
| Shadow Screen | Yes, 5 values | Pierced silhouette on a rod; square shoulder for player 1, round for player 2 | `Path2D` with `evenodd`, or `destination-out` for the holes; rod is a rectangle texture | MULTIPLY on rods; crossing colours come out as `#1c0d03` and `#120200`, close to shadow and outside the palette | Cream on shadow band | Puppet turns around its rod; a tween on `angle` | The written words inside a puppet (DOM layout); `offset-path` becomes `Phaser.Curves.Path` with a follower |
| Daymark | Yes, 5 values | Triangle for danger, square for safety, bands | 40 × 34 path strings of `tableau.js` go straight into `Path2D`; bands by `fillRect` or tile sprite | None needed | System sans, bold on red | Two flat colours change place instead of fading | The three.js frame and `flattenMaterials()`; the idea returns as "every colour comes from the palette" |
| Leaded Glass | Yes, 5 values | Panes with one lead width; rose of thirteen petals | `Path2D` with a 16 px round-join stroke; crack polylines as own textures, switched on by state | Optional `addMask` to keep a crack inside a pane | One pair, amber and lead | Crack appears at once; growth would need a drawn-length tween | The 1200 × 900 town picture itself; a new game needs its own pane layout |
| Overprint | Yes, 5 values | Flat one-ink shapes on two plates | Each shape is one white texture shown twice: teal copy moved by the offset, pink copy above, both with tint FILL | MULTIPLY on a white ground gives the exact third ink; palette snap turns white into paper | Ink on paper; Caveat is a file with its own licence and stays with that game | None on the offset; trail ends in halftone | The clipped eight-way edge around a drawn line: canvas 2D code, reusable in a canvas texture only for a game about drawing |

Two players at one device: the inks each look offers for player 1 and player 2, contrast computed here and cut after one decimal.

| Look | Player 1 / player 2 | Against the ground | Between the two | Consequence |
|---|---|---|---|---|
| Shadow Screen | Teal / red on amber | 3.9 / 3.8 | 1.0 | Same lightness: shoulder shape and rod side have to tell them apart |
| Overprint | Pink / teal on paper | 2.4 / 3.4 | 1.4 | Shape is needed; pink needs an ink outline to reach 3 to 1 against paper. Where players meet, the third ink appears by itself |
| Daymark | Yellow / white on sea | 5.1 / 7.8 | 1.5 | Red on sea is 1.7: a red danger triangle needs a white or black band |
| Leaded Glass | Amber / emerald on lead | 8.8 / 3.8 | 2.3 | Ruby 2.8 and violet 2.0 on lead: a threat in ruby needs an amber edge |

The starter already gives circle and triangle to its two players (ST `src/art.js`, comment at line 4 and `PLAYER_LOOKS`). Daymark's rule uses the triangle for danger, so player 2 needs another shape there.

### 2.4 One setting

Shape of a switch that fits the present code (a proposal inferred from 2.1; nothing was built):

- A look is one object: `id`, `inks` (the palette list), `roles` (the 12 keys of `PALETTE`), `textPairs`, `words` (the colours of `TEXT_COLORS` and `CHOICE_COLORS`), `playerInks`, `draw(context, shapeName)`, `dressScene(scene)` and `motion`.
- `src/art.js` keeps its exports, and they read from the chosen look. Scenes keep their imports, so one constant such as `LOOK = 'overprint'` changes the game.
- The flash colour and the page colours of `index.html` come from the same object.
- `dressScene(scene)` runs in every scene's `create`, because each scene has a camera of its own and a camera filter belongs to one camera. The pause scene draws a half-transparent rectangle over the play scene (ST `src/scenes/pause-scene.js`, alpha 0.6): that mixes colours outside any palette, so a look has to provide a flat or striped pause ground.
- Texture sizes stay those of `TUNING`, so that a look changes no physics body.

## 3. Candidate look modules

Line counts are estimates. Basis: the palette snap took about 45 lines in the probe, the pane case 25, the starter's present texture code 93 lines (`art.js:42` to `135`), the text pairs come from section 1.

Part shared by all modules, about 180 lines: the switch and look object (50), `inkTexture(scene, key, size, paths)` over `createCanvas` and `Path2D` (30), palette snap filter (45), WebGL check that stops with a clear error (5), test helper that reads a frame and the text objects (50).

| Module | Idea in one sentence | Phaser features | Lines beside the shared part | What a browser test measures |
|---|---|---|---|---|
| `overprint` | Everything prints in two inks with one fixed offset, and the third ink appears wherever the two players or two states meet. | Canvas textures with `Path2D`; tint FILL; MULTIPLY on white; palette snap from white to paper; dot tile sprite | 90 | Frame holds the 5 inks and no other colour; pixels at (+4, +4) beyond a pink edge are teal; `#002a5b` count is 0 with the players apart and above 0 when one covers the other |
| `shadow-screen` | One amber screen in a dark room, where every movable thing is a pierced puppet on a rod that shows whose it is. | Canvas textures with `evenodd`; rod images with MULTIPLY; ground rectangle | 100 | Amber share of the frame above a set value; a hole inside a puppet shows the ground colour; two rods, one from each side; palette plus the three listed crossing colours |
| `daymark` | Flat sea-mark bands, where a triangle is always danger and a square is always safety. | Canvas textures from path strings; band tile sprite | 80 | 5 colours after snap, or palette share above a set value without it; every object of role danger uses the triangle texture and every safe one the square; text on red at 18 CSS px bold |
| `leaded-glass` | The field is one dark window of jewel panes with heavy leads, and each loss runs a crack through it. | Canvas textures with round-join strokes; crack images switched by state; optional mask filter | 120 | Lead width in pixels along a scan line; visible cracks equal lives lost; words use the one pair |
| `safelight` (outside the four picks; option `small-hours-a` of `LOOK.md`) | White cut-outs on black, and one red marks what is still to be done. | Canvas textures; no filter | 60 | 4 colours after snap; red pixels lie inside the bounds of open targets alone |
| `phosphor-plot` (outside the four picks; option `keepers-frame-b`; also answers card A-13, a line-built look) | Every shape is an outline on a dark tube, and what just moved leaves an afterglow. | `Graphics` strokes; `DynamicTexture` with a dark fill of low alpha each frame, or fading stamps | 110 | No filled area above a set size; afterglow pixels behind a moving object, and none with reduced motion; amber only on danger |

Measures that apply to every module, read from `window.game`:

| Measure | How it is read |
|---|---|
| The look is on | `game.registry` value and share of the frame in the look's inks (snapshot); the same test on another look fails |
| Palette | Every pixel is an ink, or lies between two inks (TN lines 57 to 59) |
| Text pairs | `Text.style.color` with `style.backgroundColor`, or the most frequent pixel colour inside the text bounds as ground; `alpha` counts, which today's blinking start line fails |
| Reduced motion | The same look with `reducedMotion: 'reduce'`: no tween, no particle, still textures in the look's inks |
| Two players | Lightness contrast of each player ink with the ground, and different textures for the two |
| Frame time | Mean over 180 frames with and without the look, in one run |

## 4. What was left unread or unmeasured

- No physical GPU, phone or tablet was measured. How a look feels is for the owner's eye.
- Whether `flash` is drawn before or after camera filters is unknown.
- The cause of the black frame with gradient-map `bands` is unknown.
- `Stencil`, `BitmapText`, `load.font` and `Rope` were read in the source and never run.

## What this means for the starter and the routines

1. Gap: the starter has one palette and no look switch; `src/art.js` is the one place to add it, plus two colour sites outside it (2.1, 2.4).
2. Asset: SVG path strings go straight into Phaser textures through `Path2D`, so silhouettes of the four games' style can be drawn in the same way (2.2).
3. Asset: pink times teal gives the overprint ink exactly, and a 45-line filter holds a whole frame to five inks (1.4, 2.2).
4. Asset for two players: Overprint turns "the players meet" into a visible third colour with no added rule (2.3, 3).
5. Gap: in Shadow Screen the two player inks have the same lightness; every look needs a shape per player as well as a colour (2.3).
6. Gap: multiply, tint and filters need WebGL; the starter takes `Phaser.AUTO` with no check (2.2).
7. Gap: a camera filter raised software-rendered frame time 1.5 to 3 times; looks drawn into textures at boot are the base, a filter is an extra (2.2).
8. Gap: the starter suite has no contrast or colour check, and the four DOM look suites cannot read a canvas; a snapshot helper fills both (1.5, 2.1, 3).
9. Gap: neither `/jam-kickoff` nor `PLAYBOOK.md` on `origin/main` has a step where a look is chosen; the look work waits for hour 8 (search over both files; schedule row "8–20").
10. Asset: the order record, failing suite, drawing took 27 to 47 minutes for three of the looks from first to last commit, each inside a finished game (1.1 to 1.3).

# What 3D the project can do today, and what it costs

Written on 23 December 2026 for the people who design the 3D direction. Paths of the form `play/...` are in the checkout of `vivid-2.5d-photo-game` at `e23ca57`, paths of the form `starter/...` are in `templates/game-starter/` of `main` at `78ee434`, and paths of the form `phaser/...` are in the package `phaser` 4.2.1 installed by `npm ci` in `.scratch/three-d/starter-run/`. All were read on 23 December 2026.

**Every frame time below comes from a machine without a graphics card** (4 processor cores, Chromium's software renderer SwiftShader). The numbers say what the project's own browser checks will feel, and which choice costs more than another there. They say nothing about the frame rate on a player's computer or telephone.

Evidence classes: **source** is a file read in full; **source, part** is a named range or a search result, and it supports only the narrow statement beside it; **measurement** is a measurement of this project; **inference** is the author's own.

## Findings

### 1. Keeper's Frame runs three.js 0.186.1, with a small set of its parts

`play/package.json` line 28 pins `three` 0.186.1. `play/src/renderers/world.js` is the whole 3D layer, 493 lines. It imports the core and one add-on, `GLTFLoader` (lines 1 and 2).

| Part | What it does | Lines in `world.js` |
|---|---|---|
| Renderer | `WebGLRenderer` with `alpha`, `antialias`, `low-power`; pixel ratio at most 1.5; tone mapping off | 109 to 116 |
| Camera | `OrthographicCamera`, fitted to the container; the scene turns at most 12 degrees | 16, 123 to 125, 169 to 184 |
| Geometry | Two loaded files, `frame.glb` and `workbench.glb`, plus flat planes made in code that carry SVG pictures as textures | 6 to 13, 90 to 96, 267 to 300 |
| Materials | Every loaded material is replaced by a `MeshBasicMaterial` in the nearest of five flat colours | 53 to 79 |
| Light | One `PointLight`. The materials ignore it; its strength only chooses between two colours of the lamp glass | 128 to 131, 205 to 207 |
| Shadows | None: the file contains no shadow setting | whole file |
| Drawing | A frame is drawn on request, and drawing stops when the view settles | 186 to 219 |

So the shipped look is flat colour on real geometry. The project has no lit or shadowed scene in a game today. Evidence: source (`play/package.json`, `play/src/renderers/world.js`, `play/docs/LOOK-KF-50.md`).

### 2. The two models were written as a script for Blender

`play/art/README.md`: Blender 4.3.2 runs `play/art/build_models.py` and exports the two GLB files with no compression. `play/public/art/model-metrics.json` records 6,888 triangles in 14 objects (386,964 bytes) and 5,876 triangles in 11 objects (307,144 bytes). The recorded check of 21 October 2026 read 6,514 and 5,880 drawn triangles with 13 draw calls in each scene (`play/art/verification-2026-10-21/renderer-verification.json`); it used an earlier `world.js` and the same two GLB files, whose SHA-256 values match the 0.4.0 manifest.

This is a proven route for models that code describes. Geometry made by three.js inside the page needs neither the GLB files nor `GLTFLoader`. Evidence: source for the two records and the README; inference for the last sentence.

### 3. The game stays complete when 3D is missing, and that is the pattern to repeat

`play/src/app.js` loads the 3D module with `import()` after the page's `load` event and again when a story opens. The illustrated view stays visible until the first 3D frame is ready. A missing file, a lost graphics context or a refused WebGL context returns the player to the illustrated view with the story intact (`startWorld`, `showFlat`; `world.js` lines 107 to 112, 160 to 167 and 441 to 444). All words and buttons are HTML outside the canvas; the canvas is `aria-hidden` and takes no pointer (`world.js` lines 118 and 119). `?flat=1` opens the game without 3D. Evidence: source.

### 4. Its tests cover the working of the 3D view, and the colours by declaration

All suites start Playwright Chromium; most give only `--no-sandbox` and get software WebGL that way, and `play/test/app-edge-browser.mjs` and `play/art/verify-renderer.mjs` ask for SwiftShader by name.

| Check | How | File |
|---|---|---|
| The view draws, and how long it moves | Wraps the four WebGL draw functions and records the time of each call; reduced motion must give one redraw | `play/test/feedback-browser.mjs` lines 18 to 30, 62 to 103 |
| Longest gap between frames | `requestAnimationFrame` times in the 2 seconds after a story opens | `play/test/touch-browser.mjs` lines 195 to 228 |
| Colours of the 3D scene | The renderer writes its material colours into `data-colours` on the canvas, and the check compares them with the palette | `play/test/look-browser.mjs` lines 175 to 184; `world.js` lines 80 to 88, 408 |
| Loss of the graphics context, missing model | The extension `WEBGL_lose_context`; a blocked `*.glb` request; the story is then played to its end | `play/test/iteration-browser.mjs` lines 410 to 446 |
| Triangles, draw calls, memory, disposal | `stats()` of the renderer, with a limit of 100,000 triangles | `play/art/verify-renderer.mjs`; `world.js` lines 453 to 469 |

No check reads pixels of the 3D canvas, so contrast, overlap and visibility inside the 3D picture are unmeasured. Evidence: source for every file in the table except `app-edge-browser.mjs`, which was read in part; the absence of pixel reading comes from a search for `readPixels`, `getImageData`, `toDataURL`, `pixelmatch` and `pngjs` in `play/test`, `play/art` and `play/scripts`.

### 5. KF-48: opening a 3D scene makes a pause, and its 50 ms target is still open

`docs/handover/keepers-frame.md` on `main`: with software WebGL, the longest gap after opening Iona went from 233 and 267 ms to between 50 and 150 ms. The check asserts 200 ms and no warning "GPU stall due to ReadPixels". The target of 50 ms waits for a physical graphics card.

The repair is in `world.js` and any new 3D scene will need the same steps: pictures are decoded to `ImageBitmap` before upload (lines 236 to 265), shaders are compiled before the scene is shown, a WebGL2 fence is polled instead of blocking (lines 227 to 234, 390 to 395), and one frame is drawn while the canvas is still hidden (lines 413 to 415). Evidence: source.

### 6. Three.js adds about 0.5 MB to a build, or 0.13 MB after gzip

| Build | Bytes | After `gzip -9` | Evidence |
|---|---|---|---|
| Keeper's Frame 0.4.0, whole export (16 files) | 1,714,372 | | source: handover and manifest |
| its 3D module `world-CA5a9eLC.js` (three.js, `GLTFLoader`, `world.js`) | 618,519 | 154,141 | measurement |
| its two GLB files | 694,108 | 172,937 | measurement |
| The scene measured here: eleven named imports from three 0.186.1, one light, one shadow map, geometry in code; Vite 8.4.1 | 529,118 | 129,848 | measurement |
| The starter's `dist/index.html`, one file with Phaser and Tone.js | 1,726,996 | 448,886 | measurement |

Inference: three.js inside the starter would bring its single file to about 2.26 MB, or about 0.58 MB after gzip.

### 7. In software, the picture's pixels, shadow and antialiasing cost more than triangles do

Scene: one folded sheet made in code (`PlaneGeometry` moved by a sine), `MeshLambertMaterial`, one `DirectionalLight`, one shadow map of 1024 by 1024, antialiasing on, 1280 by 720, the sheet turning in every frame so that the shadow is redrawn. Two runs of three rounds, each with 60 frames after 10 warm-up frames. A cell gives the lowest and the highest of the six medians.

- **Drawing** is the time of one `render()` until one pixel has been read back.
- **Gap between frames** is the interval of `requestAnimationFrame` while the scene animates; it includes the browser putting the page together and moves in steps of 16.7 ms.

| Triangles in the sheet | Triangles drawn, with the shadow pass | Drawing, ms | Gap between frames, ms |
|---|---|---|---|
| **2,000** | 4,000 | **50 to 64** | 67 |
| **20,000** | 40,000 | **80 to 88** | 83 to 100 |
| **200,000** | 400,000 | **196 to 218** | 200 to 217 |

Changes to the scene of 20,000 triangles:

| Change | Drawing, ms | Gap between frames, ms |
|---|---|---|
| No antialiasing | 52 to 58 | 50 to 67 |
| No shadow map | 31 to 43 | 33 to 50 |
| No shadow map, no antialiasing | 18 to 25 | 17 to 33 |
| The same with one flat colour (`MeshBasicMaterial`) | 15 to 19 | 17 |
| Canvas of 640 by 360, with shadow and antialiasing | 31 to 35 | 33 |
| 200 meshes in place of one (400 draw calls with the shadow pass) | 81 to 90 | 83 to 100 |

One hundred times more triangles cost about 3.5 times the drawing time. Taking away the shadow map halves the time or better. For comparison, one step of the starter's round (rules and drawing, one player) took a median of 3 ms, measured the same way in one run. Evidence: measurement.

What a design can take from it (inference): on this machine a lit and shadowed 3D scene at full size of 2,000 to 20,000 triangles runs at 10 to 15 frames per second, so a check must advance the game step by step, as the starter's checks already do, and must never wait on real time. An unlit scene with no antialiasing stays near 60.

### 8. The starter draws with WebGL 1 through Phaser, and Canvas is only the reserve

`starter/src/main.js` line 34 sets `type: Phaser.AUTO`; in headless Chromium the running game reports `WebGLRenderingContext` and renderer type 2, which is WebGL. Phaser asks for the context `webgl` (`phaser/src/renderer/webgl/WebGLRenderer.js` line 709) unless the game gives it a context (line 703). The starter reads a build of Phaser made from the package's sources, `starter/engine/phaser.esm.min.js`, 1,376,581 bytes. The same entry file and options as Phaser's own build are used there, so the parts in finding 9 are inside it. Evidence: measurement for the running context; source for `starter/src/main.js` and `starter/engine/webpack.config.cjs`; source, part for `WebGLRenderer.js`.

### 9. Phaser 4.2.1 offers depth for flat pictures, and has no 3D

| Offered | What it gives | Where |
|---|---|---|
| `setLighting(true)`, `lights.addLight`, `addConeLight` | Light per pixel with colour, radius, strength and height `z`; 10 lights by default; self-shadow computed from the brightness of the picture. No light throws a shadow from one object onto another. WebGL only | source: `phaser/src/gameobjects/components/Lighting.js`, `lights/LightsManager.js`, `renderer/webgl/shaders/src/DefineLights.glsl` |
| Normal maps | A second picture that holds the direction of each surface point. It can be drawn in code and attached with `texture.setDataSource(canvas)` | measurement, below |
| `Mesh2D` | Textured triangles with four numbers per vertex: `x, y, u, v`. Lighting works. No `z` and no depth order between triangles | source: `phaser/src/gameobjects/mesh2d/Mesh2DWebGLRenderer.js`, `shaders/src/Multi.vert`; source, part: `Mesh2D.js` |
| `IsoBox`, `IsoTriangle` | Box and pyramid drawn as flat faces, each with its own colour, seen at a set angle | source for `phaser/src/gameobjects/shape/isobox/IsoBox.js` and `IsoBoxWebGLRenderer.js`; source, part for `IsoTriangle.js` |
| Filters, among them `addTiltShift`, `addImageLight`, `addNormalTools`, `addShadow`, `addDisplacement`, `addBarrel` | Whole-picture effects on an object or a camera: a miniature look by blur, reflections of a surrounding picture, drop shadow, bending | source for `phaser/src/filters/ImageLight.js` and its shader; source, part for the list in `components/FilterList.js` |

Removed in version 4: the game objects `Mesh` and `Plane`, and the plugins `Camera3D` and `Layer3D`. Phaser's guide says "proper 3D support is planned for the future" (source: `phaser/changelog/v4/4.0/MIGRATION-GUIDE.md`, sections 17 and 18; type definitions: `phaser/types/phaser.d.ts` has `class Mesh2D` at line 34386 and no class `Mesh` or `Plane`).

Measured: a white square with a normal map drawn in code, left half facing left and right half facing right, under one light. With the light at x = 240 the left half read 255 and the right half 32; with the light at x = 1040 the values changed places. No picture file was needed.

**Possible inside Phaser alone:** relief that answers to a moving light on drawn pictures, boxes and pyramids at one fixed angle, layers that move at different speeds (parallax), a miniature look, and shapes whose corners the game projects itself and hands to `Mesh2D`. In that last case the game must sort the triangles from back to front, and a texture bends visibly on a face seen at a steep angle, because the vertex shader writes `w` as 1 for every vertex (inference from `Multi.vert`).

**Needs a second library:** a camera that travels around objects, solids that pass behind one another at any angle, a shadow that one object throws onto another, and loading models. Three.js is the library the project already knows.

### 10. Phaser and three.js can share one canvas

Three.js 0.186.1 refuses WebGL 1 (`three/src/renderers/WebGLRenderer.js` line 102; source, part), and Phaser asks for WebGL 1. The probe made a `webgl2` context itself, gave it to both, and drew three.js inside a Phaser `Extern` object, whose documentation describes this use. Result in the starter's own build of Phaser: a Phaser shape under the block, the lit three.js block, and a Phaser shape over the block all showed the expected colours, and `getError()` found nothing in 5 steps. Phaser words and buttons can therefore stand on a 3D scene in one canvas. A second canvas behind a transparent Phaser canvas is the other way; it was not tried. Evidence: measurement (`engines-run/probe.js`, `probe.mjs`).

The probe covers one still scene. Filters, a lost context, a change of size, real play and other browsers were not tried with the shared context.

### 11. The starter's look reader already reads a WebGL canvas, and its measures work on three.js

`starter/tests/look-browser.mjs` reads the game's WebGL canvas with `gl.readPixels` right after drawing it; a 2D canvas is read only for the outline of a player's picture (`readFigure`).

| Part of the checks | On a 3D canvas |
|---|---|
| `starter/tests/look-measures.mjs`: text contrast, figure contrast, marks, outline overlap, overlap of tilted boxes | **Carries over unchanged.** It takes only pixels and boxes. Tried on a lit three.js block, shown and hidden: contrast 6.88 to 1 against its ground |
| Time moved by the check, `starter/tests/page.mjs` (`takeOverTime`) | Carries over when the 3D scene is drawn from the game's step |
| Layout check for words and signs, `starter/tests/layout-browser.mjs` | Carries over for words and signs that stay Phaser objects. It would not see a word placed as a 3D object |
| Hiding one object and drawing again without moving time (`hide`, `show`, `readAreas`) | Needs a small adapter: `visible = false` on the three.js object, and drawing and reading in the same task |
| Outer box of an object (`getBounds`) | Needs an adapter: `Box3` of the object projected through the camera |
| Player outline from a texture (`readFigure`) | Does not carry over: a 3D figure has a different outline from each side. Read it from the drawn canvas at the views the game uses |
| One background per figure, with every other figure hidden | Carries over for contrast. It hides what matters newly in 3D: whether a figure disappears behind another |
| The check of tilted images, and the list of textures that must be measured | Belong to Phaser images. 3D needs its own list of object names |

New things a check could measure on a 3D scene (inference, except where a file is named): triangles and draw calls against a limit (`renderer.info`, used in `verify-renderer.mjs`); the share of a figure still visible behind other objects, by drawing it alone and then in place; whether a pointer at a place on the screen hits the intended object (`Raycaster`, tried in the probe: one hit on the block, none beside it); contrast at every camera position the game allows; and steady counts of geometries and textures after a scene is reopened.

### 12. What the three cost levels look like for a designer

| Level | Library | Added size | Test effort |
|---|---|---|---|
| Lit relief on flat pictures | Phaser alone | none; only the pictures drawn in code | The starter's look check runs as it is; run it at the light positions the game uses |
| Real 3D with flat colours, no shadow map, drawn only when something moves | three.js | about 0.13 MB after gzip | The way of Keeper's Frame, plus the pixel measures of finding 11 |
| Real 3D with light and shadow in every frame | three.js | the same | 80 to 88 ms per drawn frame in the checks at 20,000 triangles; checks must step time; the frame rate needs a person's device |

Evidence: inference from findings 6, 7, 9 and 11.

## Measurements and their commands

From `/home/user/IndiaGames/.scratch/three-d/engines-run/` with Node 22.23.5, `three` 0.186.1, Vite 8.4.1 and Playwright from `/opt/node-tools/node_modules/playwright`:

```sh
npm install three@0.186.1
npm install --save-dev vite@8.4.1
npx vite build --base ./                       # writes dist/: scene.js bundled with three
gzip -9c dist/assets/*.js | wc -c              # 129848
node measure.mjs results-1.json                # nine scenes, three rounds
node measure.mjs results-2.json                # the same again
npx vite build --config probe.config.js        # writes dist-probe/: probe.js with Phaser and three
node probe.mjs                                 # lights, shared context, contrast of a block, starter frame time
```

The starter, in `/home/user/IndiaGames/.scratch/three-d/starter-run/`: `npm ci`, `npm run build`, `gzip -9c dist/index.html | wc -c`. Renderer named by Chromium: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)". The load of the machine at each reading is stored in the two result files: 1.3 to 4.8 in the first run, 0.7 to 1.5 in the second. The medians of the two runs agree within 14 ms at 2,000 and 20,000 triangles with shadow, and within 22 ms at 200,000.

## What stayed unknown

- The frame rate of any of these scenes on a real graphics card, on a telephone or on a tablet. No physical device was used.
- Battery use, heat and memory on a telephone.
- How long three.js takes to load and compile its shaders on a telephone. KF-48 measured this only in software.
- Whether Phaser and three.js keep working in one context through play, filters, a lost context and a change of size, and in Safari and Firefox.
- The triangle and draw call counts of Keeper's Frame 0.4.0 itself; the recorded counts belong to an earlier `world.js` with the same models.
- The frame cost of Phaser's lit objects and of `Mesh2D` with many triangles.
- Whether any of it pleases, or keeps a player playing. That is for the owner's eye and for players.

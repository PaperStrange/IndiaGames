# Audit: touch, frames and motion — 16 December 2026

**Evidence class: automated demo QA by an agent on emulated devices; no person played and no physical device was used.** Every route below is the scripted, informed route from the handovers and the earlier audit scripts; the agent knew the solutions. Nothing here measures comfort, readability to a person, or fun.

## Session record

| Item | Value |
|---|---|
| Builds | `development/small-hours/0.3.1/`, `development/keepers-frame/0.3.1/`, `development/thirteenth-bell/0.4.0/` (`?mode=contrast`), `development/toms-notebook/0.2.1/`, read from a checkout of `main` at `c48e9a26079d960900331ad940a4b5107cd5f380` |
| Served as | `python3 -m http.server <port> --bind 127.0.0.1`, ports 8151 (Small Hours), 8152 (Keeper's Frame), 8153 (Bell), 8154 (Notebook) |
| Browser | Playwright 1.63.0, headless Chromium 158.0.8127.88 with software WebGL |
| Emulated devices | phone 390 × 844 and 844 × 390 (`isMobile`, `hasTouch`, device scale 3); tablet 820 × 1180 (`isMobile`, `hasTouch`, device scale 2); desktop 1280 × 800 with mouse for the motion and frame runs |
| Input | taps through `page.touchscreen.tap`; drags through CDP `Input.dispatchTouchEvent` (10 moves per segment, 16 ms apart); text through `keyboard.type` after a tap on the field; desktop runs use the mouse and the keys the handovers name |
| Locales | `en`, `ja`, `zh-Hans`, set through the browser locale and, for Keeper's Frame, Bell and Notebook, also `?lang=`; `document.documentElement.lang` matched the requested locale in every run |
| Runs | 9 route runs per game (en at 390 × 844 rotating to 844 × 390, en at 844 × 390 rotating to 390 × 844, en tablet, ja and zh-Hans at both phone sizes, desktop with `reducedMotion: 'no-preference'` and with `'reduce'`), 2 frame runs per game, 6 probes. 36 of 36 route runs reached the end of the route |
| Date | 2026-12-16 |
| Scripts and records | `.scratch/polish-audit-touch/`, a local folder that git ignores and that is not published with this audit: `lib.cjs`, `probe.js`, `run.cjs`, `route-<game-id>.cjs`, `frames.cjs` with `host/`, `probe-keepers-frame-drag.cjs`, `probe-keepers-frame-wedge.cjs`, `probe-misc.cjs`, `probe-bell-notebook.cjs`, `probe-delay.cjs`; per-step layout records in `runs/<game-id>-<variant>.json`; tables from `table.cjs` and `by-viewport.cjs` |

### How each measure was taken

- **Controls**: every visible `button`, link, form field, `summary`, element with a widget role or a non-negative `tabindex`, measured at every step of the route; the value is the smallest side of its bounding box in CSS px, taken at the step where it was smallest. A checkbox or radio inside a `label` is measured by the label.
- **Text**: every visible text node, measured by the computed `font-size` of its parent at every step. "Share under 14 px" is the share of all text-node observations on the route at that viewport.
- **Overflow**: `scrollWidth − clientWidth` of the document, text nodes whose box crosses the viewport edge, and leaf elements with `overflow: hidden` or `clip` whose text is wider than the box.
- **Drag**: page `scrollX`, `scrollY` and `visualViewport.scale` before, during and after the drag; `pointercancel` count; the `touch-action` chain from the element under the first touch.
- **Rotation**: `setViewportSize` swaps width and height in the middle of the route; the headings, live-region text, focused element and URL are compared, and the route continues on the new size.
- **Frames**: the game at `http://127.0.0.1:<port>/` inside an `<iframe>` on a host page at `http://localhost:<other port>/` (a different origin), plain and with `sandbox="allow-scripts allow-same-origin"`, at 1280 × 800. One mouse click lands on the first visible heading or paragraph of the game (a spot that is not a control), then ArrowDown and Escape are pressed and counted by a `keydown` listener inside the frame, then Tab is pressed until the game's first control has focus, then Enter.
- **Motion**: every `Animation` from `document.getAnimations()` sampled once per frame; at each step the number of elements with a computed `animation-name` other than `none` and with a `transition-duration` above 0; frame gaps from `requestAnimationFrame` across the whole route; for each animation over 1 second, the time from the input that starts it until the next control is visible, enabled and hit at its centre (`probe-delay.cjs`).

## Small Hours 0.3.1

| Measure | 390 × 844 | 844 × 390 | 820 × 1180 | 1280 × 800 |
|---|---|---|---|---|
| Route completed (en / ja / zh-Hans) | yes / yes / yes | yes / yes / yes | yes (en) | yes (en, both motion settings) |
| Controls measured on the route | 58 | 58 | 58 | 58 |
| Controls under 44 px | 1: `a.wordmark` "Small Hours home", 30 px | 1: same, 37 px | 1: same, 37 px | 1: same, 37 px |
| Smallest text | 6 px (`span.edition` "MEMORABLE MOMENTS" / "心に残るひととき" / "难忘时刻"; "NO ACCOUNT") | 8 px | 8 px | 8 px |
| Text-node observations under 14 px | 76 % (en, ja, zh-Hans) | 73–74 % | 74 % | 74 % |
| Distinct strings under 14 px | 47–48 | 46 | 46 | 47 |
| Horizontal overflow, text past the edge, clipped text | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 |
| Touch drag of B's piece to "beside" | placed (title "—" → "A pocket ferry"), page scroll 0 px, zoom none, `pointercancel` 0, `touch-action: none` on `#moving-object` | same | same | mouse: placed |
| Actions with no touch path | 0 (arrow keys on the piece have drag and tap-on-spot equivalents) | 0 | 0 | — |
| `:hover` rules without a focus or active partner | 4 (background or underline only; none shows content); `title` attributes 0 | | | |
| Rotation at step 10 (assembly screen) | headings, live text and focus (`h1`) kept; overflow after 0 px; the drag after rotation placed the piece | same in the reverse direction | — | — |
| Iframe, plain and sandboxed | — | — | — | one click on text → frame has focus, 2 of 2 keys reached; 1 Tab to "start"; Enter started; storage readable; no thrown storage, focus or fullscreen calls |
| Animations on the route (`no-preference` / `reduce`) | — | — | — | 7 (5 transitions, 2 runs of `invention-journey` 1800 ms) / 0 |
| Most elements animated / with a transition at one step (`no-preference` / `reduce`) | — | — | — | 1 / 12 and 0 / 0 |
| Animation over 1 s delaying an input | — | — | — | none: "agree and keep" usable 39 ms after "test" (37 ms with `reduce`) |
| Frame gaps over 22.6 s of route (`no-preference` / `reduce`) | — | — | — | median 16.7 ms, worst 33.4 ms, 0 gaps over 50 ms / same |

### Findings

1. **Most text on a 390 × 844 phone is under 14 px, down to 6 px.** 76 % of text-node observations on the route are under 14 px in all three languages. Text the player needs to act is among them: the three drop spots ("A homeward signal", "A pocket ferry", "A floating harbour") 12 px, the move help "B: drag your piece onto a dashed spot, or tap a spot" 12 px, "I'm B — let me add something" 12 px, "End & forget" 10 px, "How it works" 11 px, the character counters 12 px. The header labels are 6 px ("MEMORABLE MOMENTS", "NO ACCOUNT") and 7 px (the build label). At 844 × 390 the smallest is 8 px. Reproduce: `node run.cjs small-hours en-portrait ja-portrait zh-portrait`, then `VERBOSE=1 node by-viewport.cjs`; rows `small-hours | <locale> | 390x844`. Part: touch.
2. **The home wordmark link is 30 px tall at 390 × 844** (37 px at the other sizes); it is the only control under 44 px. Reproduce: as finding 1, `under44`. Part: touch.
3. **Reduced motion removes all CSS motion.** With `reduce`, 0 animations and 0 elements with a transition on the route; the game does not call `matchMedia` and relies on CSS. Reproduce: `node run.cjs small-hours motion-reduce`, `node table.cjs`. Part: motion.
4. **The browser console shows one 404 on every direct load.** The build declares no icon and has no `favicon.ico`; the 404 matches the browser's automatic icon request (the request URL is not exposed to page scripts). It does not appear when the game runs inside a frame. Reproduce: any `run.cjs small-hours` run, field `console`. Part: frames.

## Keeper's Frame (Vivid) 0.3.1

| Measure | 390 × 844 | 844 × 390 | 820 × 1180 | 1280 × 800 |
|---|---|---|---|---|
| Route completed (en / ja / zh-Hans), Iona to the end, Mara to the opened room | yes / yes / yes | yes / yes / yes | yes (en) | yes (en, both motion settings) |
| Controls measured on the route | 75 | 75 | 75 | 75 |
| Controls under 44 px | 4: `#motion` and `#flat` checkboxes in "Reading & motion" 24 px; `summary` "Read this visit's transcript" 30 px; `a#home-link` "Vivid story collection" 38 px | 3 (all but the home link) | 3 | 3 |
| Smallest text | 7 px (`small` "THE STORY COLLECTION" / "物語集" / "故事集") | 8 px | 8 px | 8 px |
| Text-node observations under 14 px | 70 % (en, ja, zh-Hans) | 70–71 % | 70 % | 69 % |
| Distinct strings under 14 px | 32 | 32 | 32 | 32 |
| Horizontal overflow, text past the edge, clipped text | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 |
| Sideways drag on the 3D view (`touch-action: pan-y`) | view changes during the drag (capture bytes differ; 48 game frames during the drag); page scroll 0 px | page scroll 0 px | page scroll 0 px | mouse: view changes |
| Touch drag of the align slider | value 0 → 3; page scroll 0 px | same | same | mouse: same |
| Touch drag of the wooden wedge onto the worn notch (hint: "You can also drag it across.") | accepted, next step shown; page scrolled 17 px after the drop | accepted; scroll 0 px | — | mouse: accepted |
| Drag of the worktable piece on Mara's plan | piece does not move; page scrolls 69–74 px; 3 `pointercancel` | same | piece does not move; scroll 0 px; 3 `pointercancel` | mouse: piece does not move |
| Actions with no touch path | 1: the build's script binds Escape to clearing a selected piece; tapping the selected worktable again leaves it pressed (`aria-pressed` true → true) | same | same | — |
| `:hover` rules without a focus or active partner | 3 (transform, shadow, background; none shows content); `title` attributes 0 | | | |
| Rotation at step 9 (Iona, after reading the marks) | headings, live text and focus kept; canvas 526 × 277 → 550 × 405 (CSS 351 × 185 → 367 × 270); `scrollY` 887 → 187; overflow after 0 px; one window `error` event "ResizeObserver loop completed with undelivered notifications." | same event in the reverse direction | — | — |
| Iframe, plain and sandboxed | — | — | — | one click on text → frame has focus (`main#main`), 2 of 2 keys reached; 2 Tabs to the first story card; Enter opened it; storage readable; no thrown storage, focus or fullscreen calls |
| Animations on the route (`no-preference` / `reduce`) | — | — | — | 94 CSS transitions, 0 CSS animations / 0 |
| WebGL frames requested by the game over the route (`no-preference` / `reduce`) | — | — | — | 169 / 40 |
| Built-in motion setting with `reduce` | `#motion` unchecked, hint "Gentle movement is off", 3D tilt transform empty (with `no-preference`: checked, "Drag gently to look around", `rotateY(6deg)`) | | | |
| Animation over 1 s delaying an input | — | — | — | none found |
| Frame gaps over 46.9 s of route (`no-preference` / `reduce`) | — | — | — | median 16.7 ms, worst 166.7 ms, 2 gaps over 50 ms / median 16.7 ms, worst 150 ms, 3 gaps over 50 ms |

### Findings

1. **Most text on a 390 × 844 phone is under 14 px, down to 7 px; every action button is 12 px.** 70 % of text-node observations are under 14 px in all three languages. Play text among them: action buttons ("Step closer to the frame", "Lean left", "Worn notch", the align label) 12 px, `#interaction-status` 11 px, `#scene-description` 10 px, speaker name 10 px, "Drag gently to look around" 10 px, the align hint "Registration notch 3 aligns the window edges…" 9 px, `#scene-caption` 8 px. Reproduce: `node run.cjs keepers-frame en-portrait ja-portrait zh-portrait`, then `VERBOSE=1 node by-viewport.cjs`. Part: touch.
2. **Dragging a piece on Mara's plan scrolls the page on a phone.** The plan pieces move only by tap-then-place (the plan's own text says so); a drag on the worktable leaves it in place on every input, and on both phone sizes the page scrolls 69–74 px during the drag with 3 `pointercancel` events. In Iona's story the wedge does accept a drag. Reproduce: `node run.cjs keepers-frame en-portrait`, drag step 34; `node probe-keepers-frame-drag.cjs`, "token drag". Part: touch.
3. **The two motion checkboxes are 24 px tall and the transcript toggle 30 px** at every size. Reproduce: `node run.cjs keepers-frame en-tablet`, steps 1 and 42, `under44`. Part: touch.
4. **A selected piece cannot be cleared by touch.** The build's script binds Escape to clearing the selection (read from the bundled script; the key was not pressed in a run). On a 390 × 844 touch phone a second tap on the selected worktable leaves `aria-pressed="true"` and the status empty. The worktable is already selected on arrival. Reproduce: `node probe-misc.cjs`, line "KF worktable aria-pressed". Part: touch.
5. **Rotation fires a ResizeObserver loop error.** Both rotation runs record one window `error` event "ResizeObserver loop completed with undelivered notifications." at the moment of rotation; the 7 runs without rotation record none. The story state, focus and URL survive and the route continues. Reproduce: `node run.cjs keepers-frame en-portrait en-landscape`, field `errors`. Part: touch.
6. **The page jumps 700 px on rotation.** At step 9, `scrollY` goes from 887 to 187 while the focused action button keeps focus. Reproduce: `node run.cjs keepers-frame en-portrait`, field `rotation`. Part: touch.
7. **Opening a story causes the longest frame gap of the four games.** A 150 ms gap begins 163 ms after the tap on the Iona card (desktop, both motion settings); the console shows WebGL "GPU stall due to ReadPixels" warnings in direct and framed runs. Software WebGL in headless Chromium; a phone GPU may differ. Reproduce: `node probe-misc.cjs`, line "KF desktop marks"; `node run.cjs keepers-frame motion-full`, field `frames`. Part: motion.
8. **Reduced motion is honoured twice.** With `reduce`, CSS transitions drop from 94 to 0, the game's own "Gentle movement" setting starts off, the 3D tilt is flat, and WebGL frame requests drop from 169 to 40. Reproduce: `node run.cjs keepers-frame motion-full motion-reduce`, `node table.cjs`; `node probe-misc.cjs`, lines "KF … motion checkbox". Part: motion.

## The Thirteenth Bell 0.4.0 (Contrast)

| Measure | 390 × 844 | 844 × 390 | 820 × 1180 | 1280 × 800 |
|---|---|---|---|---|
| Route completed (en / ja / zh-Hans), to Mina crossing at the second Dawn | yes / yes / yes | yes / yes / yes | yes (en) | yes (en, both motion settings) |
| Controls measured on the route | 60 | 60 | 60 | 60 |
| Controls under 44 px | 2: "How to play" 39.2 px; "I know how to play" 43.2 px | 4: the same two, plus "Original" and "Contrast" 29.2 px | 4 | 4 |
| Smallest text | 10.24 px (`#forecastLabel` "Prediction · optional before committing") | 10.24 px | 10.24 px | 10.24 px |
| Text-node observations under 14 px | 6 % (en, ja, zh-Hans) | 9 % | 9 % | 9 % |
| Distinct strings under 14 px | 8 | 10 | 10 | 10 |
| Horizontal overflow, text past the edge, clipped text | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 |
| Drags on the route | none (every action is a tap) | | | |
| Actions with no touch path | 0 (Escape closes "How to play"; the close button does the same) | 0 | 0 | — |
| `:hover` rules without a focus or active partner | 0 of 4; one hover-only text: the `title` "Language can be changed at the map between visits." on the language menu, shown nowhere else on the opening screen or the map | | | |
| Rotation at step 10 (Noon, after inspecting North Gate) | headings, live text and focus (`h2#eventTitle`) kept; `scrollY` 1531 → 1340; overflow after 0 px | same in the reverse direction | — | — |
| Iframe, plain and sandboxed | — | — | — | one click on text → frame has focus, 2 of 2 keys reached; 2 Tabs to "Begin"; Enter started; storage readable; no thrown storage, focus or fullscreen calls; console empty |
| Animations on the route (`no-preference` / `reduce`) | — | — | — | 25 (15 transitions, 10 CSS animations; longest `minaCrossing` 1100 ms, then `chimeWave` 800 ms) / 0 |
| Most elements animated / with a transition at one step (`no-preference` / `reduce`) | — | — | — | 2 / 9 and 0 / 0 |
| Animation over 1 s delaying an input | — | — | — | none: "continue" usable 39 ms after the commit that starts `minaCrossing` (38 ms with `reduce`) |
| Frame gaps over 31.7 s of route (`no-preference` / `reduce`) | — | — | — | median 16.7 ms, worst 50 ms, 0 gaps over 50 ms / same |

### Findings

1. **The mode switch is 29.2 px tall from 844 px wide upward.** "Original" and "Contrast" (ja "オリジナル" / "コントラスト", zh-Hans "原始" / "对照", the latter 43.7 × 29.2 px) are 29.2 px on a landscape phone, the tablet and desktop; on the 390 × 844 phone they meet 44 px. Reproduce: `node run.cjs thirteenth-bell ja-landscape zh-landscape en-tablet`, `VERBOSE=1 node by-viewport.cjs`. Part: touch.
2. **"How to play" is 39.2 px tall and "I know how to play" 43.2 px at every size.** In ja the "遊び方" button is 48.4 × 39.2 px. Reproduce: as finding 1. Part: touch.
3. **Ten strings are under 14 px, from 10.24 px.** The forecast label 10.24 px; "Choose elsewhere" 12 px; the bond choices ("Mina, redflower seller") 12 px; the borrow offer "You know the way here. Spend 1 Momentum…" 12.8 px; the toast "Prediction locked until the next bell" 12.8 px; the plan instruction 13.6 px. This is 6–9 % of text-node observations, the lowest share of the four games. Reproduce: as finding 1. Part: touch.
4. **One hint exists only as a hover tooltip.** The language menu's `title` "Language can be changed at the map between visits." has no visible copy on the opening screen or the map, so a touch player never sees it. Reproduce: `node probe-bell-notebook.cjs`, lines "Bell". Part: touch.
5. **Reduced motion removes all CSS motion** (25 animations to 0), and the game reads `(prefers-reduced-motion: reduce)` from script as well. Reproduce: `node run.cjs thirteenth-bell motion-full motion-reduce`, `node table.cjs`. Part: motion.

## Tom's Notebook / The Margin Garden 0.2.1

| Measure | 390 × 844 | 844 × 390 | 820 × 1180 | 1280 × 800 |
|---|---|---|---|---|
| Route completed (en / ja / zh-Hans), three folios with one failure each, to the garden | yes / yes / yes | yes / yes / yes | yes (en) | yes (en, both motion settings) |
| Controls measured on the route | 26 | 26 | 26 | 26 |
| Controls under 44 px | 2: `a.wordmark` 33.6 px; "Restore this page" 34.8 px | 1: wordmark 40.6 px | 1: wordmark 40.6 px | 1: wordmark 40.6 px |
| Drawing page (canvas 840 × 520) on screen | 340 × 242 CSS px (0.405 CSS px per page unit) | 541 × 334 CSS px (0.644) | — | — |
| Smallest text | 9 px (folio dots "1", "✓") | 11 px | 11 px | 11 px |
| Text-node observations under 14 px | 77 % (en, ja, zh-Hans) | 68 % | 68 % | 63 % |
| Distinct strings under 14 px | 21 | 20 | 20 | 17 |
| Horizontal overflow, text past the edge, clipped text | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 | 0 px, 0, 0 |
| Touch strokes on the page (5 per run, `touch-action: none` on `canvas#ink`) | all three folios solved; page scroll 0 px, zoom none, `pointercancel` 0 | same | same | mouse: same |
| Actions with no touch path | 0 (keys D, E and Enter have the "Ink", "Eraser" and test buttons) | 0 | 0 | — |
| `:hover` rules without a focus or active partner | 2 (background and transform; none shows content); `title` attributes 0 | | | |
| Rotation at step 4 (folio 1, after Undo) | headings, live text and focus (`canvas#ink`) kept; canvas CSS 340 × 242 → 541 × 334; `scrollY` 76 → 40; the next stroke solved the folio | same in the reverse direction | — | — |
| Iframe, plain and sandboxed | — | — | — | one click on text → frame has focus, 2 of 2 keys reached; 5 Tabs to the drawing page; arrow keys moved the nib (80 → 100); storage readable; no thrown storage, focus or fullscreen calls |
| Animations on the route (`no-preference` / `reduce`) | — | — | — | 24 (20 transitions, 4 runs of `flow` 1800 ms, infinite) / 0 |
| Most elements animated / with a transition at one step (`no-preference` / `reduce`) | — | — | — | 1 / 10 and 0 / 0 |
| Animation over 1 s delaying an input | — | — | — | none: "Turn the page" usable 59 ms after the successful release (57 ms with `reduce`) |
| Frame gaps over 23.8 s of route (`no-preference` / `reduce`) | — | — | — | median 16.7 ms, worst 33.4 ms, 0 gaps over 50 ms / median 16.7 ms, worst 33.3 ms, 0 |

### Findings

1. **On a 390 × 844 phone the drawing page is 340 × 242 CSS px and 77 % of text is under 14 px.** The 840 × 520 page is drawn at 0.405 CSS px per page unit. Text under 14 px includes the controls and instructions the player acts on: "Release water" 12 px, "Ink" 12 px, the task "Draw a continuous ink line from the blue drop to the seed" 13 px, the story line 12 px, the save status 12 px, the folio buttons ("01 / A way for water") 10 px, the nib position 10 px, the folio dots 9 px. At 844 × 390 the page is 541 × 334 CSS px and the smallest text 11 px. Reproduce: `node run.cjs toms-notebook en-portrait ja-portrait zh-portrait`, `VERBOSE=1 node by-viewport.cjs`; canvas sizes in field `notes`. Part: touch.
2. **"Restore this page" is 34.8 px tall and the wordmark link 33.6 px at 390 × 844.** Reproduce: as finding 1, `under44`. Part: touch.
3. **Touch drawing stays on the page.** Every touch stroke on both phone sizes and the tablet drew without scrolling or zooming the page, before and after rotation, and solved all three folios in all three languages. Reproduce: any touch run, field `drags`. Part: touch.
4. **The water flow loops until the page is turned.** After a successful release, `flow` (1800 ms, infinite) is still running 4 s later with `no-preference`; with `reduce` it does not start. Reproduce: `node probe-delay.cjs`, lines "toms-notebook". Part: motion.

## Across the four games

| Measure | Small Hours | Keeper's Frame | Bell | Notebook |
|---|---|---|---|---|
| Smallest text at 390 × 844 / 844 × 390 | 6 / 8 px | 7 / 8 px | 10.24 / 10.24 px | 9 / 11 px |
| Text-node observations under 14 px at 390 × 844 | 76 % | 70 % | 6 % | 77 % |
| Controls under 44 px at 390 × 844 / 844 × 390 | 1 / 1 | 4 / 3 | 2 / 4 | 2 / 1 |
| Smallest control | 30 px | 24 px | 29.2 px | 33.6 px |
| Horizontal overflow at any size or language | 0 px | 0 px | 0 px | 0 px |
| Page scroll during a drag the game accepts | 0 px | 0 px (17 px after one drop) | no drags | 0 px |
| State kept through rotation | yes | yes (one ResizeObserver error event) | yes | yes |
| Keys reach the game after one click in a frame (plain / sandboxed) | yes / yes | yes / yes | yes / yes | yes / yes |
| Errors thrown inside the sandboxed frame | 0 | 0 | 0 | 0 |
| CSS animations and transitions left running with `reduce` | 0 | 0 | 0 | 0 |
| Worst frame gap on the route (`no-preference`) | 33.4 ms | 166.7 ms | 50 ms | 33.4 ms |

No game requests fullscreen or creates an audio context, so neither can fail inside a frame; `document.fullscreenEnabled` is `false` in both frame kinds because the host gives no `allow="fullscreen"`. No game moves focus on load, so the host page keeps the keyboard until the player clicks inside the frame (a key pressed before the click reached no game).

## What this audit cannot judge

- Whether 12 px action labels or a 340 px drawing page are readable and comfortable to a person holding a real phone; the numbers are CSS px on an emulated screen at device scale 3.
- Touch feel on glass: finger occlusion, palm contact while drawing, real rotation with the browser's own address bar, and the on-screen keyboard covering Small Hours' text fields.
- Frame timing on a real phone GPU; Keeper's Frame ran on software WebGL here.
- Whether the remaining motion with `no-preference` (Small Hours' 1.8 s journey, Bell's 1.1 s crossing, Notebook's looping flow) is comfortable for people sensitive to motion.

For the owner to try by hand: play Small Hours' assembly step and Notebook's first folio on a real phone held upright; drag the worktable on Mara's plan with a finger on a phone; switch Bell's mode on a phone held sideways.

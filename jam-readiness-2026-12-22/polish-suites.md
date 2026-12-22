# Map: the browser suites of the polish sprint, 20 December 2026

Evidence class of everything measured here: automated demo QA by an agent in Chromium on emulated sizes, 22 December 2026, Node 22.23.5 (Notebook: Node 24), Playwright 1.63.0, 4 processor cores shared with other agents.

Sources. A reference such as `SH touch:19-31` means the file and lines at these refs:

| Short name | Ref and commit | Folder of the suites | Start of the file name |
|---|---|---|---|
| SH (Small Hours) | `origin/memorable-moments-game` `a41c0b1` | `memorable-moments-game/tests/` | `<topic>-browser.mjs` |
| KF (Keeper's Frame) | `origin/vivid-2.5d-photo-game` `e23ca57` | `vivid-2.5d-photo-game/play/test/` | `<topic>-browser.mjs` |
| TB (The Thirteenth Bell) | `origin/the-thirteenth-bell` `9e87e12` | `tests/` | `<topic>-browser.mjs` |
| TN (Tom's Notebook) | `origin/toms_notebook` `2c058a4` | `game/tests/` | `<topic>-browser.mjs` |
| ST (starter) | `origin/main` `d91dcb8` | `templates/game-starter/` | as written |

How the suites were found: `git log --since=2026-12-16 --diff-filter=A --name-only` on each branch. It names 23 browser suites and one unit test (`KF sound-events.test.js`). KF has no `words-browser` (its word card KF-49 is open, `docs/polish-sprint-2026-12-16/CARDS.md` on `origin/main`). The 23 suites hold 3,622 lines (`wc -l`). The same commits changed one to three lines in older suites (SH `locales-browser`; KF `stage-layout-browser`, `tableau-browser`; TB `browser_journey.cjs`, `localized-journey.cjs`; TN `browser.mjs`); those are outside this map.

---

## 1. Each suite, how it starts, and its checks

### 1.1 How they start, and the run of 22 December

I ran all 23 on the commits above with `.scratch/jam-readiness/polish-suites-run.mjs`; reports in `.scratch/jam-readiness/polish-suites-evidence-run1/`. **All 23 passed (exit code 0); one after the other they took 1,116 s.** `KF sound-events.test.js`: 3 of 3 passed.

| Game | Command, from the game folder | Variables | Serves the game | Behaviour on an existing evidence folder |
|---|---|---|---|---|
| SH | `node tests/<topic>-browser.mjs` (npm scripts `test:<topic>` for all but `look`) | `PLAYWRIGHT_PATH`, `CHROMIUM_PATH`, `PLAY_URL`, `EVIDENCE_DIR`; all required | The caller, for example `python3 -m http.server 8119` with `PLAY_URL=http://127.0.0.1:8119/play/` | Stops (`mkdir` without `recursive`) |
| KF | `npm run build`, then `node test/<topic>-browser.mjs` (npm scripts `test:browser:<topic>` for all but `feedback`) | `CHROMIUM_PATH`; `<TOPIC>_EVIDENCE` required; `<TOPIC>_BUILD` (default `dist`); `FIRST_MINUTE_PORT`, `FEEDBACK_PORT`, `SOUND_PORT` | Itself, from `dist` | Stops with a message |
| TB | `node tests/<topic>-browser.mjs` (no `package.json`) | `PLAYWRIGHT_MODULE`, `CHROME_BIN`, `BELL_<TOPIC>_EVIDENCE` (default `tests/.tmp/<topic>-browser`) | Itself, from the source | Writes over it |
| TN | `npm run build`, then `node tests/<topic>-browser.mjs --out <folder> [--mount <path>]` (no npm script) | `NOTEBOOK_PLAYWRIGHT_MODULE`, `NOTEBOOK_CHROMIUM_EXECUTABLE`; `sound` also takes `--port` | Itself, from `dist`, under the published sub-path | Writes over it |

| Topic | SH: count, seconds | KF | TB | TN |
|---|---|---|---|---|
| first-minute | 108 checks, 7 s | 6 cases / 27 checks, 7 s | 33 cases, 85 s | 53 assertions, 22 s |
| touch | 21 checks, 17 s | 20 cases / 70 checks, 85 s | 18 cases, 96 s | 116 assertions, 28 s |
| feedback | 60 checks, 31 s | 12 cases / 28 checks, 60 s | 17 cases, 67 s | 25 assertions, 10 s |
| words | 162 checks, 11 s | none | 12 cases, 11 s | 9 assertions, 11 s |
| sound | 51 checks, 48 s | 6 cases / 19 checks, 82 s | 3 cases, 99 s | 30 assertions, 104 s |
| look | 1,000 checks, 27 s | 391 cases / 2,236 checks, 142 s | 73 cases, 40 s | 668 assertions, 28 s |

SH and TN counts are printed by the suite. TB and KF print cases; the KF check counts are my count from the code (cases × named checks).

### 1.2 The checks

Column "Runs" is the number of times the check runs in one execution. Column "Class" is part 2 of the task: **G** general, **A** general with an adapter (named in the row), **S** specific to this game. "Page clean" = no page error, console error or failed request, as far as the suite listens.

#### SH first-minute (108)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| The browser language selects the locale (:41) | DOM `html[lang]` | equal | 6 | G |
| The button that moves on is on screen when the scene chooser opens (:58) | DOM `getBoundingClientRect().bottom` | ≤ viewport height | 6 | A: the forward control of each screen |
| Screens open at scroll 0 (:57, :64) | `scrollY` | 0 | 24 | G |
| The goal line names four things (:60) | DOM text | holds each word | 24 | A: the promised words per locale |
| Each promised thing is in the next screen's text (:61) | DOM text | holds each word | 24 | A: same list |
| B's piece, the placing sentence and the test button are on screen on arrival (:65) | DOM bottom | ≤ viewport height | 18 | A: the objects the first action needs |
| The arranging screen is reached (:50) | DOM count | 1 | 6 | S |
| Page clean, HTTP status under 400 (:22-27, :68) | page events | 0 | 1 | G |

#### SH touch (21)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| No console error on a direct load (:47) | console, `pageerror` | 0 | 1 | G |
| No failed request on a direct load (:48) | network events, status ≥ 400 | 0 | 1 | G |
| The page declares an icon (:49) | DOM `link[rel~=icon]` | ≥ 1 | 1 | G |
| Functional text is large enough on the 19 measured screens of the route (:87) | DOM text nodes, computed `font-size`, a list of decorative classes left out | ≥ 14 px | 6 | A: the visible texts with their CSS size, and which are decorative |
| Controls are large enough (:88) | DOM box, smaller side | ≥ 44 px | 6 | A: the active controls with their CSS size |
| No horizontal overflow (:89) | `scrollWidth - clientWidth` | 0 px | 6 | G |

#### SH feedback (60)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| A choice is named in visible words (:185) | `MutationObserver`, timed in the page from `pointerdown` | ≤ 300 ms | 18 | A: event, place of the sentence, expected text |
| A press on a greyed button writes the missing step (:189) | first text in a status region | equal to the catalog line | 12 | A: the blocked actions and their sentences |
| The same answer comes in time (:190) | timing from `pointerdown` | ≤ 300 ms | 12 | A: same |
| The arrow key starts the same motion as a drag (:133) | `transitionrun` event: name and duration | same name, 180 ms | 1 | A: the object that moves and its tween |
| Reveal, "Agree" and 0:00 each start an animation (:134) | `animationstart` within 400 ms | ≥ 1 | 3 | A: list of outcome events and running tweens |
| With `reduce` the same moments start nothing (:136) | `animationstart`, `transitionrun` | 0 | 4 | A: same |
| The result line is the same element and changes in place (:177) | DOM identity and text | same, changed | 4 | A: one live region for results |
| Focus never rests on `body` while the timer runs (:180) | `document.activeElement` on each timer change and `focusout` | 0 times | 1 | A: DOM controls |
| The timer element changes a state attribute at 0:00 (:181) | DOM attributes | differ | 1 | S |
| The drag moves B with a 180 ms transition (:132) | `transitionrun` | 180 ms | 1 | S |
| The timer reaches 0:00 (:129, :178) | DOM text, `page.clock.fastForward` | `0:00` | 3 | S |
| No page error (:192) | page event | 0 | 1 | G |

The largest delay in my run was 20 ms (`small-hours-feedback/report.json`).

#### SH words (162)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Every screen has one language control (:109) | DOM count | 1 | 39 | A: the language control of each scene |
| The footer shows one version, the version of the build (:114) | DOM text against folder name or README | equal | 39 | A: the version text |
| The meta `game-version` is the same version (:115) | DOM attribute | equal | 39 | A: a `game-version` meta |
| Step 03 and the start button have different names (:121) | DOM text | differ | 36 | S |
| The start button is there (:120) | DOM | present | 3 | S |
| `?lang=` opens that language in an English browser (:106) | `html[lang]` | equal | 2 | G |
| A language change during play keeps the screen and the entry (:107) | DOM before and after | equal | 2 | A: a state snapshot, a language switch during play |
| A language change keeps the remaining time (:102) | timer text | ± 1 s | 1 | A: `secondsLeft` |
| The timer goes on afterwards (:103) | timer text 2.2 s later | lower | 1 | A: `secondsLeft` |
| No page error (:124) | page event | 0 | 1 | G |

#### SH sound (51)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Nothing starts before the first trusted gesture (:101) | wrapped `start()` of audio sources, 1.5 s after load and by time stamp | 0 sources | 1 | G |
| The mute control is visible on every screen (:102, :105) | DOM visibility | visible | 21 | A: the mute control of each scene |
| Each of 20 events starts a source (:104) | sources started within 800 ms | ≥ 1 | 20 | A: the event list and how to cause each |
| The mute control is large enough (:124) | DOM box | ≥ 44 × 44 px | 1 | A: the control |
| Mute by key, unmute by click (:125, :128) | `aria-pressed` | `true`, `false` | 2 | A: `isMuted()` |
| The choice is kept across a reload (:126) | `aria-pressed`, `localStorage` | kept | 1 | A: `isMuted()` and a storage key |
| Muted, the whole route starts nothing (:127) | sources | 0 | 1 | A: how the game mutes (see 3.4) |
| 40 rounds of six sounds in one frame give no error (:148) | `pageerror`, sources | 0 errors, > 0 sources | 1 | A: `playSound` and the ids that share one noise instrument |
| `tickAt` at one time twice gives no error (:172) | same | same | 1 | S |
| The timer reaches 0:00 (:76) | DOM text | `0:00` | 2 | S |
| No page error (:174) | page event | 0 | 1 | G |

#### SH look (1,000)

15 screens × 3 languages × 3 viewports; every row below without a note runs on all 135.

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Text size (:99) | computed `font-size` of every element with own text | ≥ 14 px | 135 | A: visible texts |
| Target size (:100) | DOM box | ≥ 44 × 44 px | 135 | A: active controls |
| Text contrast (:101) | computed colour and nearest opaque ancestor background | ≥ 4.5 to 1 | 135 | A: colour and ground of each text |
| Text colours come from four declared pairs (:102) | same | member of the list | 135 | A: the pairs of the look |
| `::before`, `::after`, `::backdrop` colours come from the palette (:103) | computed style | member of the list | 135 | A: palette and the drawn colours |
| No gradient, filter, shadow or SVG effect (:104) | computed style, DOM count | 0 | 135 | S |
| No horizontal overflow (:105) | `scrollWidth` | ≤ viewport width | 135 | G |
| Tried and untried places carry their marks (:106-109) | class, `border-style` | as listed | 27 | S |
| Both puppets hang on a rod (:110) | DOM | 2 | 27 | S |
| No page error (:115) | page event | 0 | 1 | G |

#### KF first-minute (27 checks, 6 cases)

"In view" (:24-25) = the whole box lies inside the viewport on all four sides.

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| The sentence of each story is in view (:73-79) | DOM box | inside | 9 | A: the promise text |
| Phone: the start button is in view on arrival (:74) | DOM box | inside | 3 | A: forward control |
| Phone: scene and progress are in view in play (:75-76) | DOM box | inside | 6 | A: play area and progress |
| Desktop: the task line is in view on arrival and in play (:80-81) | DOM box | inside | 6 | A: the goal text |
| Desktop: the signal button is in view in play (:82) | DOM box | inside | 3 | A: the first action |
| Page clean (:48-49, :93) | page events | 0 | 1 | G |

#### KF touch (70 checks, 20 cases)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Text size on the route at 390 × 844, 844 × 390, 820 × 1180 (:91) | DOM text nodes, nothing decorative left out | ≥ 14 px | 9 | A: visible texts |
| Target size (:91) | DOM box, smaller side | ≥ 44 px | 9 | A: active controls |
| No horizontal overflow (:91) | `scrollWidth - innerWidth` | ≤ 0 | 9 | G |
| A finger drag puts the piece under the finger (:142) | CDP touch events in 20 steps, `style` of the piece | `left: 80%; top: 42%` | 6 | A: a movable object and a target place |
| The page does not scroll during the drag (:143) | `scrollY` before and after | 0 px | 6 | G |
| The browser does not take the drag away (:144) | count of `pointercancel` | 0 | 6 | G |
| A second tap puts the piece down (:145) | `aria-pressed` | `true` then `false` | 6 | S |
| The second tap answers in words (:146) | status text | present | 6 | S |
| Turning the phone and back raises no window error (:182) | window `error` event | 0 | 3 | G |
| The focused control stays the same (:183) | `activeElement` | equal | 3 | A: DOM controls |
| The focused control stays in view (:184) | DOM box | inside | 3 | A: DOM controls |
| Opening a story has no long frame gap (:219) | `requestAnimationFrame` time stamps over 2 s | ≤ 200 ms (card target 50 ms on a physical GPU) | 2 | G |
| No "GPU stall due to ReadPixels" warning (:219) | console text | 0 | 2 | G |
| No page error (:58, :229) | page event | 0 | 1 | G |

My run: longest gap 33.3 ms in both motion settings (`keepers-frame-touch.log`).

#### KF feedback (28 checks, 12 cases)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Every signal outcome is drawn in motion (:88) | wrapped WebGL draw calls, time of the last one | ≥ 500 ms | 2 | A: outcome events and running tweens (Phaser draws every frame, so draw calls say nothing there) |
| With `reduce` one redraw (:89) | groups of draw calls 8 ms apart | 1 | 1 | S |
| Each outcome changes the sentence (:88-89) | DOM text | changed | 2 | A: the outcome text |
| The plan names the place of each piece (:119) | DOM text | holds the name | 3 | S |
| Selecting answers in words (:120) | status text after 300 ms | present | 3 | A: selection event and status text |
| An action that changes nothing still answers, by button, mouse and touch (:121, :164) | status text after 300 ms | present and new | 9 | A: an action without effect |
| The dragged piece is where it was (:163) | `style` | `left: 30%` | 6 | S |
| Each of 6 finds changes exactly one live region (:213) | all live regions before and after | 1 | 1 | A: live regions |
| Each of 8 outcomes stands in exactly one live region (:214) | same | 1 | 1 | A: live regions |
| Page clean (:35-36, :223) | page events | 0 | 1 | G |

#### KF sound (19 checks, 6 cases) and `sound-events.test.js` (3 unit tests)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Nothing starts before the first gesture (:113) | wrapped `start()` | 0 | 1 | G |
| Each of the 37 named events of a 40-step route starts a source (:114) | sources within 900 ms | ≥ 1 | 1 | A: event list |
| The mute control is in the settings panel (:144) | DOM count | 1 | 1 | A: the control |
| Sound is on by default (:144) | checkbox | unchecked | 1 | A: `isMuted()` |
| Mute and unmute are each kept across a reload (:144-145) | checkbox | kept | 2 | A: `isMuted()`, storage |
| Muted: no source and no `AudioContext` on the whole route (:145) | wrapped constructors | 0, 0 | 1 | A: how the game mutes |
| The control has a text (:165) | DOM text | present | 3 | A: the label |
| The panel hint names the control (:166) | DOM text | holds the label | 3 | S |
| The former sentence is absent (:167) | DOM text | absent | 3 | S |
| Many clicks in one task give no error and still sound (:204) | `pageerror`, sources | 0; > 0 | 3 | A: the actions |
| Page clean (:212) | page events | 0 | 1 | G |
| Unit: every event of the route maps to its sound id; an unknown event throws | real reducer | exact list | 3 tests | A: a table from event to sound id |

#### KF look (2,236 checks, 391 cases)

41 screens × 3 languages × 3 viewports = 369.

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Text size, SVG text included (:125) | computed `font-size` | ≥ 14 px | 369 | A |
| Target size (:126) | DOM box, enabled controls | ≥ 44 × 44 px | 369 | A |
| Contrast, and own opacity 1 (:127) | computed colour, SVG `fill` | ≥ 4.5 to 1 | 369 | A |
| Declared text pairs (:128) | same | member | 369 | A |
| Text on red is large and bold (:129) | size, weight | ≥ 18 px, ≥ 700 | 369 | S |
| No horizontal overflow (:134) | `scrollWidth` | ≤ width | 369 | G |
| The 3D colours come from the palette (:181-183) | list the renderer writes on the canvas (`data-colours`) | member | 18 | A: the renderer lists its colours |
| The colours of four SVG files come from the palette (:193-196) | computed `fill`, `stroke`, `stop-color` | member | 4 | A: list of picture files |
| `?lang=` selects the language (:166) | `html[lang]` | equal | 9 | G |
| Page clean (:163-164, :201) | page events | 0 | 1 | G |

#### TB first-minute (33 cases)

"Uncovered" (:66-75) = the topmost element at the centre of the box belongs to the control.

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| The start button is in view and uncovered at the first scroll position (:89) | DOM box, `elementFromPoint` | inside, uncovered | 6 | A: forward control |
| After the first paid action the forward button is in view, uncovered, and the only enabled one (:115) | same, count of enabled controls | inside, 0 others | 12 | A: forward control, list of game controls |
| The places to visit are in view and uncovered (:137) | same | all inside | 9 | A: first destinations |
| The readable text of the opening names the goal and one place, and that place is in view (:175) | client rectangles of each text line, `elementFromPoint` | holds both | 6 | A: goal text, place names |
| The language follows the browser (:55) | `html[lang]` | equal | 33 | G |
| Mode button state, one paid action, forward moves the day (:56, :87, :108, :113) | DOM | equal | many | S |
| No page error, no failed request (:52-53) | page events | 0 | 33 | G |

#### TB touch (18 cases)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Four named controls on the route, four viewports (:106) | DOM box, smallest value on the route | ≥ 44 px smaller side | 12 | A: controls |
| Ten named texts on the route (:107) | computed `font-size` | ≥ 14 px | 12 | A: texts |
| Every name was seen, the route ends at the well (:103, :105) | DOM | all seen | 12 | S |
| The language hint is visible text on the opening and the map (:122, :126) | DOM text | present | 6 | S |
| No hint lives only in a `title` (:113-118) | every `[title]` against visible text | 0 | 6 | G |
| The language follows the browser (:68) | `html[lang]` | equal | 18 | G |
| No page error, no failed request (:65-66) | page events | 0 | 18 | G |

#### TB feedback (17 cases)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| The largest event has a motion that an ordinary event does not have (:93-94) | names from `animationstart` | ≥ 1 other name | 1 | A: outcome events with the names of their tweens |
| The event is announced in a status region (:92) | recorded status texts | holds the sentence | 2 | A: live regions |
| The announcement is the same with and without `reduce` (:249-254) | recorded texts | equal | 1 | A: live regions |
| A rising counter moves (:115) | `animationstart` on the counter, from the press | ≤ 300 ms (68 ms in my run) | 1 | A: counters and tweens |
| With `reduce` nothing moves and the number still changes (:94, :115) | same | 0 | 2 | A: same |
| Found and missing memories differ in text and accessible name (:161) | DOM text, `aria-label` | differ | 6 | A: a state told by more than colour |
| Missing memories are named in the ending (:160) | DOM text | holds each name | 6 | S |
| Options carry their pressed state (:209) | `aria-pressed` | exactly one `true` | 6 | A: chosen option |
| A choice is named in words (:195, :205) | visible text after 300 ms | one mention more | 6 | A: choice event, text |
| The greyed button says what is missing, and the sentence changes with it (:210) | status text | present, differs | 6 | A: blocked action |
| The greyed press moves nothing on (:199) | DOM | same screen | 6 | A: state snapshot |
| "Revise" clears the plan (:234) | DOM | cleared | 1 | S |
| No page error, no failed request (:44-45) | page events | 0 | 17 | G |

#### TB words (12 cases)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| The readable opening text is short (:127) | readable text; words in en, characters in ja and zh-Hans | ≤ 70 / 200 / 150 | 3 | A: opening text |
| It uses few game terms (:127) | list of ten terms per language | ≤ 4 | 3 | A: term list |
| One thing has one name on every screen (:127) | list of synonyms per language over seven texts | exactly 1 | 3 | A: synonym list, text of each scene |
| The word "receipt" is absent (:126) | text | absent | 3 | S |
| Mode switch and headings name what the mode changes (:155-157) | DOM text | hold the phrase | 3 | S |
| "I know how to play" names what it records (:176) | DOM text before, and after 300 ms | holds the phrase | 3 | S |
| Meta and label show the version (:187) | DOM | equal to `GAME_VERSION` in the suite | 3 | A: version text and meta |
| The language follows the browser (:63) | `html[lang]` | equal | 12 | G |
| No page error (:61) | page event | 0 | 12 | G |

#### TB sound (3 cases)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Nothing starts, no `AudioContext` before the first gesture (:128) | wrapped constructor and `start()` | 0 | 1 | G |
| All 18 sounds of the audit are requested on the route and are in the table (:125) | wrapped `TTB_SOUND.play`, keys of `SOUNDS` | none missing | 1 | A: `playSound` ids |
| Each step with a sound starts a source (:126) | sources within 2,500 ms | ≥ 1 | 1 | A: event list |
| A mute control in the start dialog and on the map (:164) | DOM count | 1, 1 | 1 | A: the control |
| Both are high enough (:164) | DOM box | ≥ 44 px high | 1 | A: the control |
| Click mutes, click on the map unmutes (:164) | `aria-pressed` | follows | 1 | A: `isMuted()` |
| Kept across a reload, on both controls (:164) | `aria-pressed` | kept | 1 | A: storage |
| Muted: no source, no `AudioContext` (:164) | wrapped | 0, 0 | 1 | A: how the game mutes |
| After unmuting an event sounds again (:161) | sources | ≥ 1 | 1 | A: event list |
| 40 rounds of six sounds in one frame (:187) | `pageerror`, sources | 0; > 0 (1,370 in my run) | 1 | A: `playSound` |
| No page error, no failed request | page events | 0 | 3 | G |

#### TB look (73 cases)

7 screens × 3 languages × 3 viewports = 63.

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Text size, target size, contrast with own opacity 1, one declared pair (:121-127); four checks | as KF look | 14 px, 44 × 44 px, 4.5 to 1, member | 63 each | A (four rows) |
| No horizontal overflow (:128) | `scrollWidth` | ≤ width | 63 | G |
| The plan strip lies in view at 390 px (:163-165) | DOM box after scrolling to it | inside | 3 | S |
| A crack shows after a paid action (:172-173) | DOM count | ≥ 1 | 9 | S |
| The crack lies in view at 390 px (:174-177) | DOM box | inside | 3 | S |
| The Original mode keeps every computed colour of commit `df66f15` (:221-229) | computed style of each element against the files of that commit | equal | 4 | S |
| The language follows the browser (:148) | `html[lang]` | equal | 9 | G |
| No page error, no failed request (:181) | page events | 0 | 9 | G |

#### TN first-minute (53)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| The first stroke leaves the scroll at 0 (:43) | `scrollY` | 0 | 6 | G |
| Page, result line and test button are in view (:44) | DOM bottom | ≤ viewport height | 18 | A: play area, result, first action |
| The end screen has a restart control, in view (:62, :71) | DOM box | 1, inside | 8 | A: restart control of the end scene |
| Restart takes at most two inputs, dialogs counted (:72) | count of inputs | ≤ 2 | 4 | A: same |
| Restart happens in the same document (:73) | a mark on `window` | kept | 4 | A: same |
| After the restart the state is a fresh one (:74) | DOM state | first page, 0 marks, others locked | 4 | A: state against a new state |
| The garden is reached (:59) | DOM | 1 | 4 | S |
| Storage follows the saving choice (:75-76) | `localStorage` | absent, or restarted | 4 | S |
| No page error (:79) | page event | 0 | 1 | G |

#### TN touch (116)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Text size on six screens (:59) | DOM text nodes, listed decorative classes left out | ≥ 14 px | 36 | A |
| Control size; a checkbox counts with its label (:60) | DOM box, smaller side | ≥ 44 px | 36 | A |
| No horizontal overflow (:61) | `scrollWidth - clientWidth` | 0 | 36 | G |
| Upright phone: the drawing page is wide (:63) | DOM box | ≥ 351 px (90 % of 390) | 3 | A: play area |
| Motion of an outcome comes to rest (:83) | `document.getAnimations()` 4 s later | 0 running | 1 | A: running tweens |
| With `reduce` it never starts (:82) | same | 0 | 1 | A: same |
| The water reached the seed (:81) | `data-result` | `watered` | 2 | S |
| No page error (:86) | page event | 0 | 1 | G |

#### TN feedback (25)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| A success and a failure each start a motion (:42) | `animationstart`, timed from the click | ≥ 1 in 300 ms | 2 | A: outcome events, tweens |
| With `reduce` none (:42) | same | 0 | 2 | A: same |
| Each result stands in exactly one live region (:65) | live regions that hold the sentence | 1 | 12 | A: live regions |
| After moving on, no earlier result stays in the status line (:66) | DOM text against earlier sentences | none | 6 | A: status text |
| The route gives the two results (:40) | `data-result` | equal | 2 | S |
| No page error (:69) | page event | 0 | 1 | G |

#### TN words (9)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| English counts "1 mark", "2 marks", also on the end screen (:41) | DOM text | equal | 2 | A: texts with a count |
| Japanese and Chinese counters stay as they are (:42) | DOM text | equal | 2 | S |
| An English browser opens in English (:58) | `html[lang]` | `en` | 2 | G |
| The chosen language is kept across a reload (:59) | `html[lang]` | `zh-Hans` | 1 | A: language control, storage |
| Without consent nothing is stored (:60) | `localStorage` keys | 0 | 1 | S |
| No page error (:63) | page event | 0 | 1 | G |

#### TN sound (30)

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Nothing starts before the first gesture (:140) | wrapped `start()` | 0 | 1 | G |
| Each of 18 events starts a source (:142) | sources within 700 ms | ≥ 1 | 18 | A: event list |
| 40 rounds of drawing, testing and undoing in one task (:145) | `pageerror`, sources | 0; > 0 (1,542 in my run) | 1 | A: the actions |
| The mute control is in the header (:148) | DOM count | 1 | 1 | A: the control |
| It is large enough (:149) | DOM box | ≥ 44 × 44 px | 1 | A: the control |
| It is reached by Tab, mutes by Enter and keeps the focus (:150) | Tab presses, `activeElement` | ≤ 10 | 1 | A: DOM control |
| Muted, nothing starts (:151) | sources | 0 | 1 | A: how the game mutes |
| Tap mutes, tap unmutes (:153) | `aria-pressed` | follows | 1 | A: `isMuted()` |
| Kept across a reload with consent (:157) | storage, `aria-pressed` | kept | 1 | A: storage |
| Without consent nothing is stored; "Forget" removes all (:156, :158) | `localStorage` keys | 0 | 2 | S (two rows) |
| The route reaches six named results (:141) | `data-result` | equal | 1 | S |
| No page error (:160) | page event | 0 | 1 | G |

#### TN look (668)

12 screens × 3 languages × 3 viewports = 108.

| Asserts | Measures | Threshold | Runs | Class |
|---|---|---|---|---|
| Text size (SVG text scaled to CSS px), target size, contrast, three declared pairs (:112-118); four checks | as KF look | 14 px, 44 × 44 px, 4.5 to 1, member | 108 each | A (four rows) |
| Every drawn colour comes from the palette, canvas pixels included (:118) | computed style and `getImageData` | palette ± 1, or on the line between two palette colours ± 3 (± 8 where translucent) | 108 | A: palette, readable canvas pixels |
| No horizontal overflow (:118) | `scrollWidth` | ≤ width | 108 | G |
| The tried route stays as a dashed line (:93) | computed SVG style | exact values | 18 | S |
| No page error (:124) | page event | 0 | 1 | G |

---

## 2. Classification, counted

One row of the tables above = one kind of check (a row that names two or four checks counts as that many; the unit test of KF is left out). My count, by hand from the tables; the class of each row is my judgement from reading the code.

| Suite set | Kinds | G | A | S |
|---|---|---|---|---|
| SH, six suites | 57 | 14 | 32 | 11 |
| KF, five suites | 51 | 14 | 29 | 8 |
| TB, six suites | 58 | 13 | 33 | 12 |
| TN, six suites | 50 | 11 | 29 | 10 |
| All 23 | **216** | **52** | **123** | **41** |

**What the word "general" is worth on the starter.** The four games draw their text and buttons as page elements; the starter draws them on a Phaser canvas. I read the starter's build with the element rules of the look suites (`.scratch/jam-readiness/polish-suites-probe-dom.mjs`, build of `d91dcb8`):

| Scene | Texts the page rules see | Controls the page rules see | Texts readable through `window.game` |
|---|---|---|---|
| title | 0 | 0 | 8 |
| play (two players) | 0 | 0 | 5 |
| over | 0 | 0 | 7 |

A copied look or touch suite would therefore pass on the starter with nothing measured, because each check asks "is the list of faults empty". Every size or colour check needs a scene reader and an assertion that the number of texts read is above 0 (the starter does that at `ST tests/browser.mjs:257-258`).

The smallest set of things a game has to expose so that the 123 "A" kinds can run:

| To expose | What it opens | Starter today |
|---|---|---|
| Texts per scene: string, CSS size, colour, own background, alpha, box | text size, contrast, pairs, readable opening text, words | `measureLayout` gives string, size, box (`ST tests/browser.mjs:204-244`); colour is on `object.style.color`, a button's own ground on `object.style.backgroundColor` |
| Controls per scene: name, box, enabled | target size, forward control in view | `measureLayout` gives name and box |
| A list of events, each with the way to cause it, its sound id, its motion and its sentence | sound per event, motion per outcome, answer in words | absent; `SOUNDS` is private to `ST src/sounds.js:59-84` |
| `playSound`, `isMuted` reachable from the page | burst, mute, persistence | absent; the test reads the texture of the mute control (`ST tests/browser.mjs:120-128`) |
| One live region that says outcomes | the announcement checks | the only region is the turn hint (`ST index.html`, `#turn-hint`) |
| A copy of the round state, and a fresh state to compare with | restart, language change during play, blocked action moves nothing | `scene.state` is readable (`ST tests/browser.mjs:79-98`) |
| The palette and the text pairs as data | colour checks | `PALETTE`, `TEXT_COLORS` in `ST src/art.js`, unused by any test |

---

## 3. Helper functions, and the best implementation of each

| Helper | Written in | Best implementation | Why, and what it lacks |
|---|---|---|---|
| 3.1 Frame gaps | KF touch only | `KF touch:203-215` | Records every `requestAnimationFrame` time from the first script on, then takes the longest gap in a window after the press. It gives one number; a median and a count of gaps over 50 ms would show repeated small stops. The starter has frame recorders for effects and none for time (`ST tests/browser.mjs:341-393`). |
| 3.2 Contrast | SH, KF, TB, TN look (four copies of the same formula) | formula `TB look:62-66`; reader `KF look:55-87` | KF and TB also ask for own opacity 1. All four take the nearest background that has any alpha above 0 as the ground, so a translucent panel counts as opaque, and a picture behind the text is not seen. On a canvas the ground is the text's own background or what is drawn below it: the starter's chosen mode button reads 1.00 to 1 against the page ground because its text is dark on a filled button. |
| 3.3 Text size and target size | the four touch and the four look suites, each with its own copy, plus ST | canvas: `ST tests/browser.mjs:204-273`; page elements: `TN look:31-50` | ST checks canvas inside viewport, number of controls, and every text and control inside the world. TN scales SVG text with `getScreenCTM` and counts a checkbox with its label. KF and TB use the browser's own `checkVisibility` (`KF look:73`). |
| 3.4 Audio activity | SH, KF, TB, TN sound (four copies) | `TB sound:44-66` | Wraps `AudioContext`, both `start` functions and media `play`, records the first trusted gesture, and also records the sound ids the game asks for. It counts started sources and cannot tell whether anything is loud enough. "0 sources while muted" suits games that skip `playSound` when muted; the starter mutes the destination and its music sequence keeps starting sources (measured, 3.11). |
| 3.5 Many sounds in one frame | SH, KF, TB, TN sound | `SH sound:133-149` | 40 rounds of six sounds that share one noise instrument, one frame apart, through the page's own module. A bundled build needs the function exposed on `window`. |
| 3.6 Answer within 300 ms | SH, KF, TB, TN feedback | `SH feedback:21-40` | Clock starts at `pointerdown` in the page and stops at the first change that holds the expected text. KF and TB wait 300 ms and look once, which gives no time. |
| 3.7 Motion started | SH, TB, TN feedback, TN touch | page elements: `SH feedback:89-102` (animations and transitions, target, duration); canvas: `ST tests/browser.mjs:341-393`, `:482-513` | The ST recorders read tweens, particles, camera shake and flash per frame, which covers what a Phaser game moves. |
| 3.8 Reduced motion | 6 suites compare both settings (SH, KF, TB, TN feedback; KF, TN touch); the look suites and several TN suites set it to hold the screen still | `ST tests/browser.mjs:465-478`, `:482-529` | Reads every frame of a whole round. The polish suites add one idea: the same words appear in both settings (`TB feedback:248-254`). |
| 3.9 Live regions | KF, TB, TN feedback | `KF feedback:177-178`, used at `:198-215` | Reads all regions before and after each step and asks for exactly one. |
| 3.10 Box in view and uncovered | SH, KF, TB, TN first-minute | `TB first-minute:67-75`; readable text of a panel `:142-162` | The only one that also asks what lies on top. For a canvas: box inside the world plus depth order. |
| 3.11 Mute kept, mute silent | SH, KF, TB, TN sound | `KF sound:124-152` | Tests both directions across a reload. |
| 3.12 Focus order | no new suite measures a whole order | `TB keyboard-journey.cjs:50-66` (older suite, same branch) | Tab until the control is reached, Enter, then assert that focus stays on a visible element. New partial forms: Tab count to one control `TN sound:111-113`; focus after a turn of the phone `KF touch:157-194`; focus samples while a timer runs `SH feedback:161-180`. |
| 3.13 Text overflow | no new suite measures text inside its own box | `TB square-journey.cjs:134` (older suite, same branch): every element with `scrollWidth > clientWidth + 1` | The new suites measure only the page: `scrollWidth` against the viewport, seven copies. The starter's counterpart is `insideWorld` (`ST tests/browser.mjs:247`). None of the suites, the starter included, asks whether two texts lie on top of each other (I searched the 23 files and `ST tests/`). |
| 3.14 Touch drag | KF touch and feedback, TN first-minute | `ST tests/browser.mjs:187-200` | The only one with several fingers and ids. `pointercancel` count and page scroll during the drag: `KF touch:120-133`. |
| 3.15 Colours inside the palette | SH, KF, TN look | `TN look:54-79` | Reads the pixels of a 2D canvas and accepts the mixed colours at drawn edges. A WebGL canvas (Phaser's usual choice) needs a snapshot from the renderer; I did not run this on the starter. |
| 3.16 Hints only in `title` | TB touch | `TB touch:113-118` | Page elements only. |
| 3.17 Same colours as an older commit | TB look | `TB look:42-59`, `:186-214` | Serves the older commit beside the present files and compares every computed colour. |
| 3.18 File server | 17 copies (KF 5, TB 6, TN 6) | `ST tests/browser.mjs:13-14` (`vite preview`) | TN serves the build under its published sub-path (`TN touch:16`), which finds absolute paths in a build. |
| 3.19 Page clean | all | `ST tests/browser.mjs:59-67` | Stops at the moment of the error and names the page. SH words, feedback, sound and look, and all TN suites listen only to `pageerror`. |
| 3.20 Report file | all 23, four shapes | `KF touch` cases with `checks` by name | ST writes lines to the console and no file. |

Sets of viewports:

| Suites | Sizes in CSS px |
|---|---|
| first-minute, all four games; TB and SH feedback | 1280 × 800; 390 × 844 |
| touch SH, TN | 390 × 844; 844 × 390 |
| touch KF | those two and 820 × 1180 |
| touch TB | those three and 1280 × 800 |
| look, all four | 390 × 844; 844 × 390; 1280 × 800 |
| sound, words, all | 1280 × 800 |
| ST | 844 × 390 and 1280 × 800 for the layout; 390 × 844 for the turn hint; 1280 × 720 for play; 1024 × 768 for touch inside a frame |

Layout, size, colour and word checks run in `en`, `ja` and `zh-Hans`. The sound routes, the motion checks, the live region checks, the restart check and the frame gaps run in English only.

No polish suite has two people acting at the same time. SH is for two people who take turns; its input is one pointer.

---

## 4. The general checks by topic

"Kinds" = rows of part 1 with class G or A (175). "Shared" = distinct checks left when the copies of the four games are merged.

| Topic | Kinds: G | Kinds: A | Shared | In the starter's `tests/browser.mjs` today |
|---|---|---|---|---|
| Page health | 27 | 0 | 4 | 2 |
| Sizes and layout | 7 | 17 | 4 | 3 |
| Colour | 0 | 12 | 3 | 0 |
| First view | 2 | 14 | 4 | 1 in part |
| Motion on outcomes | 0 | 6 | 3 | 1 in part |
| Reduced motion | 0 | 6 | 3 | 1 |
| Answer in words | 0 | 11 | 5 | 0 |
| Announcements | 0 | 6 | 3 | 0 |
| Focus and touch drag | 2 | 4 | 4 | 1 in part |
| Sound | 4 | 31 | 9 | 3 |
| Words and language | 9 | 12 | 11 | 1 |
| Restart | 0 | 4 | 2 | 1 |
| Frame time | 1 | 0 | 1 | 0 |
| All | **52** | **123** | **56** | 11 in full, 3 in part |

| Topic | Shared check | Threshold | Starter |
|---|---|---|---|
| Page health | Page clean on every route, status under 400 | 0 | has (:59-67) |
| | Turning the device raises no error | 0 | has (:1184-1229) |
| | The page declares an icon | ≥ 1 | declared in `index.html`, no check |
| | No GPU stall warning in the console | 0 | absent |
| Sizes and layout | Text size | 14 CSS px | has (:259-263) |
| | Target size | 44 × 44 CSS px | has (:266-270) |
| | Nothing wider than the viewport | 0 px | has, as canvas inside viewport (:253-256) |
| | Play area width on an upright phone | 90 % | absent; a turn hint covers the game |
| Colour | Contrast of every text | 4.5 to 1 | absent |
| | Every text uses a declared pair | member | absent |
| | Every drawn colour is in the palette | member | absent |
| First view | The control that moves on is in view and uncovered on each screen | inside | in part: every text and control inside the world |
| | What the first action needs is in view: play area, goal, control, result line | inside | absent as a named list |
| | What the title promises is in the next screen | words found | absent |
| | Screens open at scroll 0 | 0 | always true on a canvas page with `overflow: hidden` |
| Motion on outcomes | Each outcome, success and failure, starts a motion | 300 ms | in part: the dash (:620-625) |
| | The largest event has a motion of its own | other name | absent |
| | Two ways of input for one action give the same motion | equal | absent |
| Reduced motion | Nothing moves | 0 | has (:927-1010) |
| | The words are the same in both settings | equal | absent |
| | Motion after an outcome comes to rest | 4 s | absent |
| Answer in words | A choice is named | 300 ms | absent |
| | A blocked action says what is missing and changes nothing | 300 ms | absent |
| | An action without effect answers | 300 ms | absent |
| | A state is told by more than colour | text or shape differs | absent |
| | Each outcome has its sentence | changed | absent |
| Announcements | Each outcome stands in exactly one live region | 1 | absent |
| | The region stays the same element | same | absent |
| | An earlier result leaves when the player moves on | none left | absent |
| Focus and drag | Focus stays, in view, when the device turns | same | absent |
| | Focus is never lost during play | 0 | in part: keyboard focus inside a frame (:783-873) |
| | A dragged object is under the finger | place equal | absent; steering toward a finger is checked (:1062-1070) |
| | No page scroll and no `pointercancel` in a drag | 0, 0 | absent |
| Sound | Nothing starts before the first gesture | 0 | absent; measured 2 |
| | Each event starts a source | ≥ 1 | absent |
| | A mute control on every scene | visible | has |
| | Its size | 44 × 44 | has, as a target |
| | It works by key and by tap | follows | has (:572-587, :1043-1060) |
| | The choice is kept across a reload | kept | absent; measured: lost |
| | Muted is silent | see 3.4 | absent |
| | Unmuted sounds again | ≥ 1 | absent |
| | Many sounds in one frame | 0 errors | absent; measured: errors |
| Words and language | The browser language selects the locale | equal | absent in the browser |
| | `?lang=` selects it | equal | has, through the hint text (:319-320) |
| | A language control on every screen | 1 | absent; the control is on the title only |
| | A language change during play keeps the round and its time | ± 1 s | the starter has no such change |
| | The language is kept across a reload | kept | absent; `caches: []` in `ST src/i18n.js` |
| | The shown version is the version of the build | equal | shown on the title, no check |
| | The opening text is short | 70 words, 200 or 150 characters | absent |
| | Few game terms before the first input | ≤ 4 | absent |
| | One name for one thing | 1 | absent |
| | Singular and plural in counts | equal | absent |
| | No hint only in a `title` | 0 | always true on a canvas |
| Restart | A restart in view, at most two inputs, same document | ≤ 2 | has (:680-682) |
| | The new round equals a fresh state | equal | absent |
| Frame time | Longest gap in the 2 s after the round opens | 200 ms on this machine, 50 ms as target on a physical GPU | absent |

### 4.1 Four of these checks run on the starter

Real keys on the build of `origin/main` `d91dcb8`; scripts `.scratch/jam-readiness/polish-suites-probe-starter.mjs`, `polish-suites-probe-sources.mjs`, `polish-suites-probe-dom.mjs`.

| Check | Result |
|---|---|
| Both players dash in one game step (Space and Enter sent together, six times) | Three page errors in six tries: "Start time must be strictly greater than previous start time". Both dash counters still rise. Cause, read in the code: `dash` plays on one `Tone.NoiseSynth` at `Tone.now()` (`ST src/sounds.js:36-40`, `:70`, `:105-107`), `playSound('dash')` comes before the burst (`ST src/scenes/play-scene.js:256-257`), so the error leaves the second player without the burst (inferred from the order of the lines). The starter's suite presses the dash keys one after the other (`:451-462`). |
| The repair the four games carry | All four place a start at least 2 ms after the last one (KF `play/src/sounds.js:49-54`, TB `js/sounds.js:51-53`). SH and TN also read `currentTime` again after the trigger: `memorable-moments-game/play/sounds.js:55-64`, `game/src/sounds.ts:56-65`; commits `1b07d91`, `30ff5a6`. |
| Sources before the first gesture | 2, an `OscillatorNode` and a `ConstantSourceNode` in a suspended context, both from Tone.js. SH loads Tone.js at the first action (`SH play/sounds.js:1-11`); TN imports the single modules (`TN src/sounds.ts:1-8`). |
| Mute | After M the control shows sound off; 12 sources start in the next 2 s with the destination muted. After a reload the control shows sound on and `localStorage` is empty. |
| Contrast of the visible texts against the ground `#0d0f14` | Lowest 5.30 ("The dark caught you", `#ef476f`); the other texts 7.36 to 16.87. The chosen mode button has its own ground and was not computed. |
| Frame gaps in the 5 s after Space on the title | Longest 200, 50, 50, 33, 33 ms; median 16.7 ms; 264 frames. The load average of the machine was 12 on 4 cores at that time, so this number needs a second reading on a quiet machine. |

---

## What this means for the starter and the routines

1. Gap, a defect for a game with two players: two dashes in one game step raise a page error in half of the tries; the repair and its test exist in four games (4.1, 3.5).
2. Gap: a copied look or touch suite passes on a canvas with 0 texts read; the shared suite needs the scene reader `measureLayout` and a count above 0 (part 2, 3.3).
3. Asset: 56 distinct checks remain after merging; the starter holds 11 in full and 3 in part (part 4).
4. Gap: no test of contrast or palette in the starter; formula and reader are ready to reuse, colour and ground come from `object.style` (3.2, part 2).
5. Gap: sound. Mute is lost on reload, 2 silent sources start at load, no check that each event sounds (4.1, 1.2).
6. Gap: answers in words within 300 ms, blocked actions and one live region; the starter has none of the three, and all four games needed cards for them (part 4, `CARDS.md` section Feedback).
7. Asset: one list of events in the game (cause, sound id, motion, sentence) would open the sound, motion, words and announcement checks: 39 of the 123 adapter kinds (part 2, part 4; 10 of sound, 6 of motion, 6 of reduced motion, 11 of answers in words, 6 of announcements).
8. Gap: no suite covers two people acting at once beyond the starter's own movement and dash checks; the burst check should press the keys of both players together (3, sets of viewports; 4.1).
9. Gap: text on text and text outside its own box are unmeasured in the starter and in the 23 suites; `TB square-journey.cjs:134` has the page form of the second (3.13).
10. Cost: the 23 suites take 19 minutes one after the other and wait on fixed times; the starter's checks run inside `npm run check`, also at export (1.1, `scripts/export-development.sh`).

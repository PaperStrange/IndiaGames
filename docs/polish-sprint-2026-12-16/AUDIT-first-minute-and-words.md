# Audit — First minute and Words, 16 December 2026

**Evidence class for this whole file: automated demo QA by an agent on emulated viewports; no person played.** Every number below comes from a script that read the page (visible text and its position, DOM state, storage keys, console). No capture was opened. Whether a person understands a screen, enjoys it or reads the Japanese and Simplified Chinese text fluently stays open.

## Session record

| Item | Value |
|---|---|
| Date | 2026-12-16 |
| Builds | `development/small-hours/0.3.1/`, `development/keepers-frame/0.3.1/`, `development/thirteenth-bell/0.4.0/`, `development/toms-notebook/0.2.1/` from the checkout of `main` at `c48e9a26079d960900331ad940a4b5107cd5f380` |
| Executable source commits (from each handover) | Small Hours `9e8f4cabd04535ceaa0369ac15098ea852cc0123`; Keeper's Frame `22b203de7d708506ad8a94f3ecd3f99795076b99`; Bell `d6fb104a956d532084b74015e9b9e06316af1f7d`; Notebook `1e5bfc24a625e2ae71ae1c1a43c72f053577739c` |
| Addresses | `http://127.0.0.1:8131/` Small Hours, `:8132/` Keeper's Frame, `:8133/` Bell (plain address, and `?mode=contrast` as the dashboard links it), `:8134/` Notebook; each build folder served by `python3 -m http.server` |
| Browser | Playwright 1.63.0, headless Chromium 158.0.8127.88 |
| Viewports and input | Desktop 1280 × 800 with real mouse and keyboard events. Emulated phone 390 × 844, device pixel ratio 3, touch events (taps through Playwright, drawn strokes through browser-level touch events) |
| Languages | Browser languages `en-US`, `ja-JP`, `zh-CN`; each build's own language control and the `?lang=` address parameter were also tried |
| Help and prior knowledge | None before the cold play of each game. Element attributes were read from the DOM to address controls. For Notebook the positions of the drop, blot, seed and shoots were read from the page's SVG markup; a person sees them. The newest handover section of each game was read after its cold play; it showed that the dashboard opens Bell with `?mode=contrast`, so that entry was then played cold as well |
| Where each play stopped | Small Hours: keepsake screen. Keeper's Frame: last screen of both stories. Bell: the losing ending in both modes; the winning ending was not reached. Notebook: garden screen after three pages |
| Scripts | `.scratch/polish-audit-first-minute/`, a local folder that git ignores and that is not published with this audit: `serve-builds.sh`, then `audit-small-hours.cjs`, `audit-keepers-frame.cjs`, `audit-thirteenth-bell.cjs`, `audit-toms-notebook.cjs` (shared code in `audit-lib.cjs`, `audit-actions.cjs`, `notebook-input.cjs`) |
| Results | Each script writes `out-<game-id>/steps.json`; a step name below is the `step` field in that file. `out-<game-id>/captures/` holds one image per step for the owner |

## How the numbers were taken

- **Words.** English: tokens between spaces. Japanese and Simplified Chinese: characters that are not spaces. Every rendered text node counts, including header and footer; closed `<details>`, hidden nodes and `<option>` labels are left out.
- **In view.** Inside the viewport at the scroll position the screen had when it appeared, and not covered by another element. "Covered" is text inside the viewport behind a dialog.
- **Inputs.** `keydown` and `pointerdown` events counted in the page. A drawn stroke is one input.
- **Response.** Milliseconds from the input event to the first change in the DOM. Page load is the browser's load event from a local server. The seconds a person needs to read and decide were not measured.
- **Positions.** `y=` values are CSS pixels from the top of the viewport before any scrolling on that screen.
- **Overflow.** For every element with its own text: content wider or taller than a clipping box, text with an ellipsis, a box past the left or right edge of the viewport, a page that scrolls sideways.
- **Untranslated text.** On Japanese and Chinese screens, every text piece made only of Latin letters.

## Small Hours 0.3.1

### Measures

| Measure | Desktop 1280 × 800 | Emulated phone 390 × 844 |
|---|---|---|
| Page load | 49 ms | 59 ms |
| First action that changes game state | "Make a moment" opens the scene chooser | same |
| Inputs to that action | 1 (keyboard only: 4 Tab presses, then Enter) | 1 |
| Response after that input | 6.0 ms | 9.8 ms |
| Goal on screen before the first action | "You bring a teaspoon. They bring a ribbon." "Together, make a bridge for someone very small." (in view) | same (in view) |
| Stake on screen before the first action | None. The screen says "No perfect answers." and "Just a little time together." | The same two lines stand below the viewport |
| Words on the first screen, en | 134, of them 88 in view | 130, of them 69 in view |
| Characters on the first screen, ja | 340, of them 226 in view | 328, of them 178 in view |
| Characters on the first screen, zh-Hans | 250, of them 170 in view | 242, of them 135 in view |
| Start button position | y=634 to 689 | y=516 to 571 |
| Controls named on screen | Every control is a labelled button. The placing step names its three ways of input in one sentence: "B: drag your piece onto a dashed spot, or tap a spot. Keyboard: focus B’s piece and use arrow keys. Then test your invention together." | same sentence |
| First block a new player meets | Screen 3 (after 2 inputs): "Leave my piece for B" is disabled while the object field has no text. The button has no title and no description. The paragraph above it says "Name a small object nearby, or imagine one."; the button beside it, "Use an imagined object", fills the field with 1 input | same |
| Inputs to the ending | 15 over 13 screens (both objects imagined, both details left blank) | 15 |
| Way back to a new start | "End & forget", then "End & forget" in the dialog "End this little moment?": 2 inputs to the first screen. At the ending, "Make another moment": 1 input to the scene chooser. A reload shows the first screen with the session cleared | same |
| Language | Follows the browser language. A language control (`#language`) stands on the first screen and on no later screen. The choice is stored as `small-hours.locale.v1` and survives a reload. `?lang=ja` changes nothing | same |
| Text overflowing or cut | 0 cases on 13 screens × 3 languages | 0 cases |
| Text left in Latin letters in ja and zh-Hans | "small hours" (wordmark), "SMALL HOURS" on the keepsake card | same |
| Smallest text | 8 px ("MEMORABLE MOMENTS") | 6 px (same line) |
| Console and network | No error, no failed request | same |

### Words per screen

Each cell: all text / in view on desktop / in view on the phone.

| Screen | en words | ja characters | zh-Hans characters |
|---|---|---|---|
| 01 opening | 134 / 88 / 69 | 340 / 226 / 178 | 250 / 170 / 135 |
| 02 scene chooser | 126 / 98 / 92 | 322 / 246 / 228 | 246 / 194 / 183 |
| 03 person A object | 119 / 106 / 102 | 286 / 250 / 232 | 227 / 201 / 193 |
| 04 pass to B | 86 / 86 / 82 | 202 / 166 / 190 | 149 / 149 / 141 |
| 05 person B object | 123 / 110 / 102 | 302 / 249 / 244 | 238 / 212 / 204 |
| 06 arrange | 184 / 110 / 103 | 444 / 216 / 249 | 346 / 207 / 190 |
| 07 arrange, tested | 188 / 146 / 112 | 448 / 345 / 272 | 354 / 270 / 218 |
| 08 act it out | 184 / 146 / 126 | 470 / 357 / 299 | 372 / 296 / 275 |
| 09 curtain A | 102 / 89 / 98 | 268 / 232 / 239 | 185 / 159 / 177 |
| 10 detail A | 109 / 96 / 92 | 279 / 243 / 231 | 210 / 184 / 188 |
| 11 curtain B | 100 / 87 / 96 | 268 / 232 / 239 | 181 / 155 / 173 |
| 12 detail B | 109 / 96 / 92 | 284 / 248 / 236 | 214 / 188 / 192 |
| 13 keepsake | 172 / 99 / 93 | 455 / 217 / 217 | 338 / 196 / 179 |

### Findings

- **SH-F1 · Words.** The build served from `small-hours/0.3.1/` prints version 0.3.0 at the foot of every screen: "DEVELOPMENT 0.3.0 · HUMAN REVIEW PENDING", "開発版 0.3.0 · 人による確認待ち", "开发版 0.3.0 · 待人工评测". Reproduce: `audit-small-hours.cjs`, step `route-desktop-en-01-opening`, field `textOutOfView`; the same field in the `ja` and `zh-Hans` steps.
- **SH-F2 · First minute.** On the scene chooser the button that moves on, "Let’s play", stands at y=752 to 807 at 1280 × 800 (7 px past the bottom edge) and at y=933 at 390 × 844 (89 px below the viewport). One scene, "The pocket museum", is already selected (`aria-pressed="true"`). The first view on the phone shows the three scene cards, the third cut by the bottom edge, and no button to continue. Reproduce: `audit-small-hours.cjs`, steps `route-desktop-en-02-scene-chooser` and `route-phone-en-02-scene-chooser`, fields `buttonsBelowViewport` and `leaveControlsThatNeededScroll`.
- **SH-F3 · First minute.** On the arrange screen the sentence that says how to place the piece, and both buttons that move on, stand outside the first view on both viewports. Desktop: instruction at y=977, "Test our invention" at y=888, "We agree — keep this invention" at y=1016, viewport height 800. Phone: instruction at y=813 to 871 (cut by the viewport bottom at 844), "Test our invention" at y=1201, "We agree — keep this invention" at y=1318. Both buttons are disabled until a position is chosen. Reproduce: `audit-small-hours.cjs`, steps `dead-ends-and-restart-desktop` and `dead-ends-and-restart-phone`, field `arrange`; captures `out-small-hours/captures/*-dead-end-arrange-*.png`.
- **SH-F4 · First minute.** The first screen promises "Together, make a bridge for someone very small." The next screen offers three scenes whose text names no bridge, teaspoon or ribbon: "The pocket museum — Two ordinary objects. One extraordinary exhibit.", "An impossible postcard — Visit a place that only the two of you can invent.", "Weather for two — Make up a forecast for this exact little moment." The bridge returns after 7 inputs as one of three positions, "An impossible bridge". Reproduce: `audit-small-hours.cjs`, steps `route-desktop-en-01-opening`, `route-desktop-en-02-scene-chooser`, `route-desktop-en-06-arrange`, field `text`.
- **SH-F5 · Words.** The language control exists on the first screen only ("Choose before starting. During a moment, use End & forget to return here and change language."); during play the page holds 0 language controls. The address parameter `?lang=ja`, which the other three builds follow, leaves this build in the browser's language. Reproduce: `audit-small-hours.cjs`, step `language-paths`, fields `query-lang-ja-with-english-browser` and `language-control-count-during-play`.
- **SH-F6 · Words.** One label names two things: "Make a moment" is the start button on the first screen and also step 03 of the progress strip on every later screen ("ひとときを作る" and "创造一个时刻" repeat in the same two places). Reproduce: `audit-small-hours.cjs`, steps `route-desktop-en-01-opening` and `route-desktop-en-02-scene-chooser`, field `text`.

## Vivid / Keeper's Frame 0.3.1

### Measures

| Measure | Desktop 1280 × 800 | Emulated phone 390 × 844 |
|---|---|---|
| Page load | 41 ms | 69 ms |
| First response of the game | Input 1, the story card "A Place for the Promise", opens the story's first screen after 1.4 ms | after 3.3 ms |
| First action that changes game state | Input 2, "Step closer to the frame": the save key `vivid:save:iona:remembered` appears, the counter "0/2 harbour marks found" and 10 action buttons appear; response 4.6 ms | response 6.6 ms |
| Keyboard only | 5 Tab presses bring focus to the first story card | — |
| Goal on screen before the first action | In view: "Look a little closer. Lend a hand. Leave a small world different from how you found it." and the two titles. The sentence that states the first story's goal, "Help a keeper bring a ferry home. Learn what steadies a light, and choose where a promise belongs.", stands at y=799 to 843 | The same sentence stands at y=804 to 870, cut by the viewport bottom at 844 |
| Stake on screen before the first action | None on the anthology; "No rush. No score. A place to return to." stands below the viewport. The story's first screen says "The last ferry is somewhere in the fog." | same |
| Words on the first screen, en | 160, of them 79 in view | 156, of them 82 in view |
| Characters on the first screen, ja | 359, of them 172 in view | 348, of them 197 in view |
| Characters on the first screen, zh-Hans | 310, of them 153 in view | 300, of them 158 in view |
| Controls named on screen | "Lean left", "Look straight ahead", "Lean right"; "Drag gently to look around" on the scene; "Select wooden wedge, then its place. You can also drag it across."; "USE THE SLIDER OR STEP BUTTONS; DRAGGING IS OPTIONAL." beside buttons "−" and "+" (their accessible names: "Decrease align the architectural sketches", "Increase align the architectural sketches"). A mouse drag of 300 px and one of 450 px across the scene changed no state that the page exposes | The line "Drag gently to look around" is absent |
| First block a new player meets | Iona, input 3: "Send the signal" before any mark is read gives "Find both harbour marks first. A good signal begins with evidence." "Lean left" then shows "Read the tucked page"; "Lean right" shows "Read the brass plate". A wrong signal gives "The ferry turns towards the western shoals, then anchors safely. Aim east to show the open channel; try again." Mara: "Read the completed picture" is disabled and its own label says "Examine all three objects and align the sketches at notch 3." | same |
| Inputs to the ending | Iona 18, Mara 14 | Iona 18, Mara 14 |
| Way back to a new start | "Forget this story", then "Confirm: forget this story": 2 inputs to the story's first screen. "← All stories": 1 input to the anthology. A reload in the middle of a story shows the same story with the same progress | same |
| Language | Follows the browser language; `?lang=ja` is followed. A language control stands on the anthology and is not visible inside a story ("Change language here between visits."). The choice is stored as `vivid:locale` and survives a reload | same |
| Text overflowing or cut | 0 cases on 21 screens × 3 languages | 0 cases |
| Text left in Latin letters in ja and zh-Hans | "VIVID" (wordmark); "Iona" as the speaker label; "Iona" and "Mara" inside sentences | same |
| Smallest text on the first three screens | 8 px ("THE STORY COLLECTION") | 7 px (same line) |
| Console and network | No error from the game, no failed request | same |

### Words per screen

Each cell: all text / in view on desktop / in view on the phone. The closed transcript is left out.

| Screen | en words | ja characters | zh-Hans characters |
|---|---|---|---|
| Anthology | 160 / 79 / 82 | 359 / 172 / 197 | 310 / 153 / 158 |
| Iona 02 story intro | 166 / 124 / 81 | 363 / 258 / 169 | 271 / 198 / 141 |
| Iona 03 harbour controls | 207 / 144 / 91 | 448 / 290 / 213 | 338 / 229 / 147 |
| Iona 04 first mark read | 217 / 137 / 105 | 449 / 255 / 232 | 350 / 222 / 167 |
| Iona 05 second mark read | 240 / 152 / 120 | 495 / 296 / 243 | 382 / 242 / 170 |
| Iona 06 ferry home | 154 / 121 / 94 | 328 / 273 / 233 | 263 / 213 / 173 |
| Iona 07 earlier watch | 164 / 128 / 107 | 381 / 309 / 241 | 278 / 220 / 167 |
| Iona 08 wedge | 158 / 122 / 101 | 374 / 305 / 237 | 275 / 217 / 164 |
| Iona 09 wedge placed | 148 / 112 / 91 | 317 / 249 / 214 | 252 / 193 / 162 |
| Iona 10 letter choice | 213 / 180 / 135 | 477 / 418 / 328 | 375 / 322 / 244 |
| Iona 11 promise | 165 / 135 / 107 | 390 / 327 / 267 | 287 / 235 / 176 |
| Iona 12 another evening | 169 / 137 / 96 | 411 / 347 / 281 | 301 / 248 / 187 |
| Iona 13 ending | 170 / 140 / 99 | 387 / 325 / 287 | 300 / 245 / 206 |
| Mara 02 story intro | 121 / 100 / 86 | 279 / 229 / 195 | 218 / 182 / 152 |
| Mara 03 workbench | 148 / 127 / 99 | 355 / 305 / 239 | 270 / 234 / 176 |
| Mara 04 lightbox | 245 / 184 / 152 | 590 / 409 / 328 | 422 / 307 / 248 |
| Mara 05 lightbox at notch 3 | 241 / 181 / 138 | 579 / 447 / 350 | 420 / 310 / 279 |
| Mara 06 arrange room | 229 / 193 / 113 | 514 / 444 / 267 | 388 / 327 / 201 |
| Mara 07 rehearsal | 201 / 154 / 114 | 418 / 320 / 241 | 318 / 235 / 175 |
| Mara 08 ending | 194 / 143 / 106 | 421 / 313 / 240 | 321 / 235 / 179 |

### Findings

- **KF-F1 · First minute.** At 1280 × 800 the sentence that tells what each story asks of the player starts at y=799, one pixel above the bottom edge, so the first view shows the titles "A Place for the Promise" and "The Unfinished Postcard" with no goal. The two sentences are "Help a keeper bring a ferry home. Learn what steadies a light, and choose where a promise belongs." and "A closed station. Three things left on a workbench. Find the picture its sign painter was still making." On the phone the first sentence is cut by the viewport bottom (y=804 to 870) and the second stands at y=1266. Reproduce: `audit-keepers-frame.cjs`, steps `first-action-desktop` and `first-action-phone`, field `storyCardPromises`.
- **KF-F2 · First minute.** On the phone the story's first screen places its start button, "Step closer to the frame", at y=1178, 334 px below the viewport, and Iona's opening lines at y=1042 to 1158. After the tap the page stays at that scroll position: the 3D scene is at y=−433 to −248 and the counter "0/2 harbour marks found" is above the viewport; the view holds the task line, Iona's next line and the first action buttons. Reproduce: `audit-keepers-frame.cjs`, step `first-action-phone`, fields `startButton`, `introParagraphs`, `canvas`, `playInView`; capture `out-keepers-frame/captures/*-second-input-harbour-controls-phone.png`.
- **KF-F3 · First minute.** At 1280 × 800 the line that states the task in full, "The ferry is waiting outside the harbour. Read the two harbour marks, aim the lamp, then signal.", stands at y=863 to 935 on the story's first screen and during play, below the viewport. The button that ends the task, "Send the signal", stands at y=856. In view are Iona's lines "Two harbour marks will tell you how to call it home." and, after the start, "The marks are tucked around the frame. Lean a little; you will find them." Reproduce: `audit-keepers-frame.cjs`, step `first-action-desktop`, fields `introParagraphs`, `playParagraphs`, `playButtons`.
- **KF-F4 · Words.** In Japanese and Simplified Chinese the character names stay in Latin letters, as the speaker label "Iona" and inside sentences: "手紙はIonaのものです", "看板描きのMaraは", "信属于Iona", "招牌画师Mara仍在工作台前". Whether names take kana or Chinese characters is a question for the fluent reviewer. Reproduce: `audit-keepers-frame.cjs`, steps `route-iona-desktop-ja-10-letter-choice`, `route-mara-desktop-ja-02-story-intro` and the matching `zh-Hans` steps, fields `text` and `latinOnly`.

## The Thirteenth Bell 0.4.0

The plain address opens the mode "Original". The dashboard links the build with `?mode=contrast`, which opens the mode "Contrast". Both entries were measured.

### Measures

| Measure | Original (plain address) | Contrast (`?mode=contrast`) |
|---|---|---|
| Page load, desktop / phone | 60 ms / 62 ms | 61 ms / 74 ms |
| First screen | A dialog over the map | A dialog over the map |
| First response of the game | Input 1, "Begin Original run", closes the dialog and moves focus to the objective line; 3.9 ms desktop, 5.5 ms phone | Input 1, "Begin Contrast run"; 3.1 ms desktop, 6.4 ms phone |
| First action that changes game state | Input 3: a place ("Bell Square"), then the first scene action. Visits 0 → 1, "Fracture 1/4.", the satchel gains "redflower"; 5.2 ms desktop, 6.0 ms phone | Input 4: "Visit Bell Square", a plan (input 3 reports "Nothing spent."), then "Commit · ring Noon". "Fracture 1/4", the satchel gains "redflower"; 9.3 ms desktop, 13.0 ms phone |
| Keyboard only | 2 Tab presses bring focus to the start button | 2 Tab presses |
| Goal on screen before the first action | "Walk a day that refuses to repeat." and "Predict scheduled events to gain Momentum, then carry one bond and one object through midnight." The objective line "Find what the tower is pulling from the town." is covered by the dialog until input 1 | "Mina is trying to keep her redflowers out of the procession. Visit Bell Square before Noon. What you witness today can let you change her next morning." After input 1 the objective reads "Help Mina find a different morning." beside a button "Visit Bell Square" |
| Stake on screen before the first action | "You have three visits before the thirteenth bell—unless Fracture reaches 4 and catastrophe arrives early." "Scars never reset." | None in the dialog. The dialog says "Selecting a plan spends nothing." |
| Cost of an action shown before it is paid | Each action label carries "+1 Fracture" or "+2 Fracture" | The same labels, and a plan panel: "Clock Dawn → Noon", "Fracture 0 → 1/4", "Momentum cost 0" |
| Words in the dialog, en, in view (desktop / phone) | 135 / 128, with 207 / 129 more words covered behind it | 130 / 127, with 114 / 92 more words covered behind it |
| Characters in the dialog, ja, in view (desktop / phone) | 395 / 370 | 331 / 322 |
| Characters in the dialog, zh-Hans, in view (desktop / phone) | 293 / 280 | 257 / 257 |
| Start button position, desktop | y=619 to 666 | y=634 to 682 |
| Start button position, phone | y=872 to 919; the dialog holds 962 px of content in a 791 px scrolling box | y=875 to 923; 911 px of content in a 791 px box |
| Controls named on screen | Every control is a labelled button | same |
| First block a new player meets | After input 3 every place, prediction and action is disabled. Three buttons stay enabled: "How to play", "Continue the day", "I know how to play". "Continue the day" stands at y=815 (desktop) and y=859 (phone) | After input 4 a dialog reports the bell; its button "Enter Noon" stands at y=834 (desktop) and y=968 (phone) |
| A natural wrong turn | The first listed action at Bell Square, North Gate and Glassworks costs 1 + 1 + 2: "Fracture 4/4. Catastrophe advances. The town reaches midnight early…", then "Face the early catastrophe" leads to the Anchor Board and play goes on in loop 2 | The same rule is in force: "Fracture reaches four. The day ends before its next scheduled event." (`explore-bell-auto.cjs`, loop 2) |
| Inputs to an ending | 34 to the losing ending, "The loop closes without you.", on a route that takes the cheapest action at three places per loop | 43 to the same losing ending on a route that takes the last listed action (`explore-bell-auto.cjs desktop en "?mode=contrast" p-square,p-gate,p-glass last 60`); Mina's crossing succeeds at input 19 |
| Way back to a new start | "Begin a different path" on the ending: 1 input to "Original · Loop 1 · Dawn" with 0 visits and no dialog. A reload at any moment shows the start dialog again ("Your run stays in this tab; reloading starts over.") | same |
| Language | Follows the browser language; `?lang=ja` is followed. A language control stands in the start dialog and on the map; it is disabled inside a scene. The choice is stored as `thirteenth-bell.locale` and survives a reload | same |
| Text overflowing or cut | 0 cases on 9 screens × 3 languages × 2 viewports | 0 cases on 10 screens × 3 languages × 2 viewports |
| Text left in Latin letters in ja and zh-Hans | None | None |
| Smallest text on the first four screens, desktop / phone | 8.96 px (captions under place names) / 10.08 px | 11.84 px / 12 px |
| Console and network | No error, no failed request | same |

### Words per screen

Each cell: all text / in view and uncovered on desktop / in view and uncovered on the phone.

| Screen | en words | ja characters | zh-Hans characters |
|---|---|---|---|
| Original 01 start dialog | 379 / 135 / 128 | 1037 / 395 / 370 | 779 / 293 / 280 |
| Original 02 map, dawn | 244 / 207 / 129 | 642 / 547 / 336 | 486 / 407 / 258 |
| Original 03 scene | 303 / 173 / 96 | 791 / 441 / 245 | 599 / 339 / 194 |
| Original 04 result | 332 / 197 / 97 | 867 / 502 / 247 | 662 / 392 / 193 |
| Original 05 map, noon | 260 / 194 / 83 | 679 / 506 / 207 | 526 / 401 / 179 |
| Original 06 last result | 402 / 228 / 101 | 1012 / 573 / 266 | 804 / 477 / 221 |
| Original 07 Anchor Board | 353 / 69 / 69 | 909 / 180 / 180 | 719 / 144 / 144 |
| Original 08 Anchor Board, chosen | 351 / 67 / 67 | 912 / 183 / 183 | 716 / 141 / 141 |
| Original 09 map, loop 2 | 320 / 234 / 126 | 788 / 571 / 334 | 652 / 476 / 275 |
| Contrast 01 start dialog | 291 / 130 / 127 | 739 / 331 / 322 | 568 / 257 / 257 |
| Contrast 02 map, dawn | 161 / 114 / 92 | 408 / 293 / 247 | 311 / 221 / 182 |
| Contrast 03 scene | 320 / 171 / 162 | 779 / 398 / 398 | 588 / 301 / 301 |
| Contrast 04 plan | 372 / 203 / 74 | 898 / 469 / 164 | 682 / 355 / 132 |
| Contrast 05 bell dialog | 311 / 139 / 126 | 756 / 321 / 321 | 598 / 259 / 259 |
| Contrast 06 map, noon | 170 / 61 / 81 | 429 / 147 / 210 | 335 / 121 / 161 |
| Contrast 07 Anchor Board | 240 / 69 / 69 | 617 / 180 / 180 | 482 / 144 / 144 |
| Contrast 08 map, loop 2 | 157 / 110 / 88 | 394 / 279 / 231 | 307 / 217 / 177 |
| Contrast 09 scene, loop 2 | 351 / 197 / 169 | 901 / 514 / 436 | 685 / 402 / 384 |
| Contrast 10 bell dialog, Mina crosses | 322 / 128 / 128 | 794 / 301 / 331 | 610 / 251 / 255 |

### Findings

- **TB-F1 · First minute.** The two addresses of one version open two different first minutes. The plain address opens Original, whose dialog names no person and no place to go; its objective line, "Find what the tower is pulling from the town.", is covered until the first input, and the first paid action comes at input 3. The dashboard's address opens Contrast, whose dialog names Mina, Bell Square and Noon, shows a button "Visit Bell Square" after the first input, and reaches the first paid action at input 4. Reproduce: `audit-thirteenth-bell.cjs`, steps `first-inputs-original-desktop` and `first-inputs-contrast-desktop`, fields `openingInView`, `openingCovered`, `inputs`.
- **TB-F2 · First minute.** On the phone the only button that starts the game stands below the viewport in both modes and all three languages: "Begin Original run" at y=872, "Begin Contrast run" at y=875, viewport height 844. The dialog scrolls inside itself (962 px and 911 px of content in a 791 px box). Reproduce: `audit-thirteenth-bell.cjs`, steps `first-inputs-original-phone` and `first-inputs-contrast-phone`, fields `startButton` and `startDialogInnerScroll`; steps `route-original-phone-ja-01-start-dialog` and `route-original-phone-zh-Hans-01-start-dialog`, field `leaveControlsThatNeededScroll`.
- **TB-F3 · First minute.** After the first paid action the one button that moves the game on stands outside the viewport on both viewports. Original: "Continue the day" at y=815 (desktop, viewport 800) and y=859 (phone, viewport 844), while every place, prediction and action is disabled. Contrast: "Enter Noon" at y=834 (desktop) and y=968 (phone). Reproduce: `audit-thirteenth-bell.cjs`, steps `first-inputs-original-desktop`, `first-inputs-original-phone`, `first-inputs-contrast-desktop`, `first-inputs-contrast-phone`, fields `forwardButtonAfterLastInput` and `enabledButtonsAfterLastInput`; captures `out-thirteenth-bell/captures/*-original-input-3-*.png` and `*-contrast-input-4-*.png`.
- **TB-F4 · First minute.** In Original the places a player must press stand partly or fully below the first view of the map. Desktop: "Saint Orra's Hospice" at y=806, "Flooded Archive" at y=933, "Underbell" at y=927, viewport 800. Phone: all six places are below the viewport; "Bell Square" stands at y=865. In Contrast on desktop the place "Bell Square" stands at y=920 and the button "Visit Bell Square" at y=352. Reproduce: `audit-thirteenth-bell.cjs`, step `first-inputs-original-phone`, field `inputs[1].controlBoxBeforePress`; `explore-bell.cjs desktop en - "#startBtn"` and `explore-bell.cjs desktop en "?mode=contrast" "#startBtn"` print the positions on desktop.
- **TB-F5 · Words.** The Original dialog puts 135 English words and these game terms in front of the first input: Fracture, catastrophe, Momentum, bond, object, Scars, Forecasts, visit, receipt, Anchor. The sentence "A scene action records a visit; resolve its receipt to continue." uses "receipt", a word that stands on no later screen of the measured route; the Japanese and Chinese versions say "result" ("その結果を確認して次へ進みましょう", "确认该行动的结果后继续"). One thing carries two English names: the dialog says "Forecasts are optional." and "1 · Predict", the map says "Prediction · before the next bell", the journal says "Prediction left blank", and Contrast says "Optional forecast · Undeclared". Reproduce: `audit-thirteenth-bell.cjs`, steps `route-original-desktop-en-01-start-dialog` to `route-original-desktop-en-09-map-loop-2` and the matching `ja`, `zh-Hans` steps, field `text`.
- **TB-F6 · Words.** The side-panel button "I know how to play" ("遊び方はわかりました", "我明白玩法了") becomes "Clarity marked at 0:00" and turns disabled when pressed; nothing else on the screen changes, and no text says what the button records. Reproduce: `audit-thirteenth-bell.cjs`, step `dead-ends-original-desktop`, fields `understandBefore` and `understandAfter`.
- **TB-F7 · Words.** The mode names tell nothing about what differs: the header switch reads "Original" and "Contrast", the Original dialog offers "Try GameJam / Contrast", and the dialogs open with "Original version · 4–8 minute solo adventure" and "Contrast version · 4–8 minute solo adventure". Reproduce: `audit-thirteenth-bell.cjs`, steps `first-inputs-original-desktop` and `first-inputs-contrast-desktop`, field `openingInView`.
- **TB-F8 · First minute.** The losing ending names no missing item. After three loops the dialog reads "The loop closes without you. Bellweather freezes between midnight and morning. You reached the final day without anchoring a complete path to the bell." At that moment the side panel lists three memories with identical text for found and missing ones ("Ⅰ Hidden route", "Ⅱ Bell's true song", "Ⅲ Ember lens"); the first two carry the CSS class `found`, the third does not, and no word or accessible label marks the difference. Reproduce: `check-bell-ending-memories.cjs`; `audit-thirteenth-bell.cjs`, step `losing-ending-and-restart`, field `endingText`; capture `out-thirteenth-bell/captures/*-losing-ending-desktop.png`.

## Tom's Notebook / Margin Garden 0.2.1

### Measures

| Measure | Desktop 1280 × 800 | Emulated phone 390 × 844 |
|---|---|---|
| Page load | 53 ms | 76 ms |
| First action that changes game state | One stroke on the page: the counter goes from "0 marks" to "1 marks" and the result line becomes "Your revision is on the page. Test what it changes." | same, with a touch stroke; the page does not scroll during the stroke |
| Inputs to that action | 1 | 1 |
| Response after that input | 0.9 ms | 0.6 ms |
| Second input | "Release water": "✦ Water reaches the seed along YOUR line. The margin grows its first green leaf." after 8.8 ms | after 10.9 ms |
| Keyboard only | 7 Tab presses bring focus to the page (3 px focus outline). Page 1 takes 33 key presses in all: Space, arrows with and without Shift, Space, Enter | — |
| Goal on screen before the first action | "A garden is fading in the margins. Give it water, shelter its new shoots, then open a way for its first visitor. Your marks become the world." and "Draw a continuous ink line from the blue drop to the seed. Go around the dark blot, then release the water." (both in view) | same (both in view) |
| Stake on screen before the first action | "One drop remains. The thirsty seed waits on the other side of an ink blot." (in view) | same (in view) |
| Words on the first screen, en | 202, of them 110 in view | 199, of them 115 in view |
| Characters on the first screen, ja | 476, of them 239 in view | 472, of them 256 in view |
| Characters on the first screen, zh-Hans | 364, of them 186 in view | 360, of them 196 in view |
| Position of the drawing page | y=348 to 871 | y=597 to 839 |
| Position of the result line | y=872 | y=840 |
| Position of "Release water" | y=949 | y=923 |
| Position of the keyboard line | y=1009 | y=983 |
| Controls named on screen | "Ink", "Eraser", "Undo last mark", "Restore this page", "Release water"; "Keyboard: focus the page. Arrows move; Space lowers/lifts the nib; D draws; E erases; Enter tests. Shift + arrow moves farther." | same |
| First block a new player meets | "Release water" with no mark: "The water stops here. Connect the blue drop all the way to the seed; join any gaps in your ink." A straight line through the blot: "The blot drinks the water. Erase the connection to it, then draw a route around it." "Undo last mark" clears the line with 1 input | same |
| Inputs to the ending | 9: a stroke, the test button and "Turn the page" on each of three pages. Page 3 opens with "Eraser" already selected | 9 |
| Way back to a new start | A reload, when "Remember this garden on this browser" is not ticked: page 1, "0 marks", pages 2 and 3 locked. "Restore this page" asks in a browser box "Restore this page to its starting state? Your other pages stay as they are." and clears that page. "Forget this game’s saved garden" asks "Remove only this game’s saved garden from this browser?" and leaves the marks | same |
| Saving | Ticking "Remember this garden on this browser" (y=1161) writes `toms-notebook.margin-garden.v2` and shows "Garden saved locally."; a reload then shows page 1 solved with its mark | same; the checkbox stands at y=1136 |
| Language | Follows the browser language; `?lang=ja` is followed. A language control stands in the header of every screen; a change in the middle of a page keeps the marks ("1 笔"). After a reload the page is back in the browser's language | same |
| Text overflowing or cut | 0 cases on 7 screens × 3 languages | 0 cases |
| Text left in Latin letters in ja and zh-Hans | None | None |
| Smallest text | 11 px ("Nib position: 80, 260 · up") | 10 px ("Ink experiment · 0.2.1") |
| Console and network | No error, no failed request | same |

### Words per screen

Each cell: all text / in view on desktop / in view on the phone. The closed panel "How the ink works" is left out.

| Screen | en words | ja characters | zh-Hans characters |
|---|---|---|---|
| 01 page 1 | 202 / 110 / 115 | 476 / 239 / 256 | 364 / 186 / 196 |
| 02 page 1 solved | 219 / 138 / 95 | 516 / 355 / 259 | 392 / 233 / 222 |
| 03 page 2 | 212 / 127 / 86 | 508 / 338 / 247 | 402 / 261 / 189 |
| 04 page 2 solved | 218 / 103 / 92 | 525 / 256 / 264 | 416 / 204 / 203 |
| 05 page 3 | 214 / 99 / 84 | 520 / 251 / 244 | 395 / 183 / 186 |
| 06 page 3 solved | 234 / 113 / 104 | 563 / 282 / 287 | 436 / 212 / 227 |
| 07 garden | 186 / 106 / 32 | 417 / 241 / 103 | 325 / 186 / 83 |

### Findings

- **TN-F1 · First minute.** At 1280 × 800 the drawing page ends at y=871, 71 px below the viewport, and everything that answers a stroke stands below the viewport: the result line at y=872, "Release water" at y=949, the keyboard line at y=1009. On the phone the page fits (y=597 to 839), the result line starts at y=840 and "Release water" stands at y=923, viewport height 844. The first view on both viewports shows the task and the tools and no button that tests the drawing. Reproduce: `audit-toms-notebook.cjs`, steps `first-action-desktop` and `first-action-phone`, field `layout`; captures `out-toms-notebook/captures/*-input-1-stroke-*.png`.
- **TN-F2 · Words.** A language chosen with the page's own control lasts until the next reload. With an English browser, choosing "简体中文" turns the page to zh-Hans; after a reload the page is English again, with and without "Remember this garden on this browser" ticked (the save key is written, the language is not kept). The other three builds keep the choice. Reproduce: `audit-toms-notebook.cjs`, step `language-paths`, fields `after-select-zh-Hans-mid-page`, `after-reload`, `with-save-ticked-after-reload`.
- **TN-F3 · Words.** The English counter reads "1 marks" after one stroke, and the garden screen reads "1 marks · Revisit" three times. Reproduce: `audit-toms-notebook.cjs`, steps `route-desktop-en-02-page-1-solved` and `route-desktop-en-07-garden`, field `marks`.
- **TN-F4 · First minute.** No control on any screen begins the three pages again. On the garden screen the buttons are three "Revisit", "Return to the page" and, below the viewport at y=813, "Forget this game’s saved garden"; pressing that one and accepting the browser box leaves all three pages solved and reports "This game’s saved garden was removed. Current marks remain until you restore a page." "Restore this page" clears one page and keeps the next page unlocked. A fresh start therefore takes a reload when nothing is saved, and "Forget this game’s saved garden" plus a reload when something is saved. Reproduce: `audit-toms-notebook.cjs`, steps `garden-and-restart` (fields `gardenButtons`, `forgetDialogs`, `afterForget`) and `dead-ends-and-restart-desktop` (fields `afterRestorePage`, `afterReloadWithoutSave`, `saveStatusAfterForget`).

## Left for a person

An agent reads text and positions. Three things to try by hand on a real screen:

- Keeper's Frame, Iona's story on a desktop: drag across the picture as "Drag gently to look around" asks, and see whether the view moves. The scripts found no change in any state the page exposes.
- Bell on a phone, both addresses: see whether the start dialog shows that it scrolls, and whether "Continue the day" and "Enter Noon" are found without help after the first action.
- Notebook on a phone and on a laptop: draw the first line and see whether the eye finds "Release water" below the page.

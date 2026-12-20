# Audit: feedback and sound on four published builds

**Evidence class: automated demo QA by an agent in an emulated desktop browser; no person played or listened.** Every number below comes from scripted play on a known route. Nothing here measures whether a response is noticed, understood or liked, and no claim is made about how anything sounds.

Topics from `PLAN.md`: **Feedback** (does every action show its consequence) and **Sound** (do the games make any sound, which moments need one).

## Session record

| Item | Value |
|---|---|
| Date | 16 December 2026 |
| Builds | `development/small-hours/0.3.1/`, `development/keepers-frame/0.3.1/`, `development/thirteenth-bell/0.4.0/` (`?mode=contrast`), `development/toms-notebook/0.2.1/`, read from a checkout of `main` at `c48e9a26079d960900331ad940a4b5107cd5f380` |
| Serving | `python3 -m http.server <port> --bind 127.0.0.1` on ports 8141 (Small Hours), 8142 (Keeper's Frame), 8143 (Bell), 8144 (Notebook); each server stopped by its script |
| Browser | Chromium 158.0.8127.88, headless, through Playwright 1.63.0 on Node 22.23.5 |
| Viewport and input | 1280 × 800 CSS px, device scale 1, locale `en-US`, `prefers-reduced-motion: no-preference`; real mouse and keyboard events. One probe also used emulated touch events (Chrome DevTools Protocol) for the Small Hours drag |
| Prior knowledge | Informed route: the newest handover of each game and the build source were read before play. This is no cold play |
| Scripts | `.scratch/polish-audit-feedback/`, a local folder that git ignores and that is not published with this audit: `instrument.js` (injected before page load), `harness.cjs`, one script per game (`small-hours.cjs`, `keepers-frame.cjs`, `thirteenth-bell.cjs`, `toms-notebook.cjs`), probes (`small-hours-drag-probe.cjs`, `keepers-frame-mara-probe.cjs`, `thirteenth-bell-probe.cjs`, `toms-notebook-status-probe.cjs`), `summarize.cjs` |
| Results | `.scratch/polish-audit-feedback/runs/<game-id>-<time>/results.json`, with one capture per step (`NN.png`) saved for the owner and left unopened by the agent. Runs used here: `small-hours-2026-12-16T06-35-02-862Z`, `keepers-frame-2026-12-16T06-27-32-676Z`, `thirteenth-bell-2026-12-16T06-33-56-487Z`, `toms-notebook-2026-12-16T06-32-25-769Z` |
| Where play stopped | Small Hours: home screen after "End & forget". Keeper's Frame: Iona ending reached, Mara room opened, "Forget this story" pressed once (its confirmation left unpressed). Bell: loop 2, Noon, after Mina reached the well. Notebook: the garden screen after all three folios |

## How each row was measured

- **Visual response within 300 ms**: DOM mutations (`MutationObserver`), class changes, animations found through `document.getAnimations()` sampled every frame and on `animationstart` / `transitionrun`, canvas draw calls (wrapped `CanvasRenderingContext2D` and WebGL draw methods), and the visible text lines (`document.body.innerText`) before the input and 300 ms after it. The time of the first change is counted from the start of the Playwright input call, so it includes about 30–45 ms of automation dispatch for a click and about 7 ms for a key press.
- **Duration**: the length of any animation started (from its timing), or "until the next screen" for text and state that stay.
- **Non-visual equivalent**: text written into an element with `aria-live`, `role="status"`, `role="alert"` or `role="log"`. "In place" means the same element changed its text; "re-inserted" means the element was removed and a new one inserted with its text already inside. Where keyboard focus moved, the new focus target is named. Whether a screen reader announces any of these was not tested.
- **Sound calls**: counts from wrappers installed before page load on `AudioContext` / `webkitAudioContext` construction, `AudioContext.prototype.resume`, `AudioScheduledSourceNode.prototype.start` (oscillators and buffer sources), `HTMLMediaElement.prototype.play`, `speechSynthesis.speak` and `navigator.vibrate`.
- **"Press a disabled control"** uses Playwright's forced click at the control's position, which delivers the same events a tap on a greyed button would.

## Sound: the same result in all four builds

| Measure | Small Hours 0.3.1 | Keeper's Frame 0.3.1 | Bell 0.4.0 | Notebook 0.2.1 |
|---|---|---|---|---|
| Source scan of every build file for `AudioContext`, `webkitAudioContext`, `new Audio`, `<audio`, `Tone.`, `.play()`, `createOscillator`, `speechSynthesis`, `vibrate` | 0 matches | 0 matches | 0 matches | 0 matches |
| `AudioContext` constructed during the route | 0 | 0 | 0 | 0 |
| Sources started, media `play()`, speech, vibration | 0 | 0 | 0 | 0 |
| `<audio>` / `<video>` elements in the DOM at the end | 0 | 0 | 0 | 0 |
| Mute or volume control | none | none | none | none |
| Sound only after a user gesture | does not apply: nothing plays | does not apply | does not apply | does not apply |
| Text about sound shown to the player | none | Settings panel "Reading & motion": "No sound is needed. Every action works with a tap or keyboard. Progress stays in this browser." | none | none |

The word matches that look related are unrelated to audio: Bell's `--muted` is a CSS colour variable, Small Hours' "Sounds good" is the label of the button that closes "How it works".

## Small Hours 0.3.1

Script: `small-hours.cjs` (pair mode, scene 2 "An impossible postcard", the optional private choice included, the 45 s timer run to its end). Load to the start button: 100 ms.

| Step | Action or consequence | Visual response within 300 ms | Duration | Non-visual equivalent | Sound calls |
|---|---|---|---|---|---|
| 1 | Open "How it works" | Dialog with 9 lines of text | until closed | focus moves to the dialog's close button | 0 |
| 2 | Close it | Dialog closes | — | focus returns to "How it works" | 0 |
| 3 | Start pair play | Whole screen replaced at 39 ms: scene list, step tracker "01 Choose a scene … 04 Keep a detail" | until the next screen | focus to the new `h1` | 0 |
| 4 | Choose a scene card | Card gains class `selected`; no text changes; no animation | until another card is chosen | `aria-pressed` on the card; focus stays on it | 0 |
| 5 | Start the scene | New screen (object field for A) | until the next screen | focus to `h1` | 0 |
| 6 | Press the disabled "Add" with a blank name | **No change**: no mutation within 1.8 s, no message | — | none | 0 |
| 7 | Type A's object (12 keys) | Counter "12 / 40" updates per key; "Add" becomes enabled | until the next screen | counter is plain text, outside any status region | 0 |
| 8 | Add object A | Hand-over screen "pass to B" | until the next screen | focus to `h1` | 0 |
| 9 | B is ready | B's object screen | until the next screen | focus to `h1` | 0 |
| 10 | Use the example object | Field filled, counter updated; 180 ms button colour transition | — | focus to the field | 0 |
| 11 | Add object B | Workshop screen; result line "Choose a position for B. The same two objects can do three different jobs." B's token sits at 856 px, below the 800 px viewport | until the next screen | `#invention-result` (`role="status"`, `aria-live="polite"`) re-inserted with that text; focus to `h1` | 0 |
| 12 | Drag B onto "beside" (mouse) | Token moves to the spot with a 180 ms `transform` transition; arrangement title becomes "A pocket ferry"; result line "New arrangement. Test it to see what changes before agreeing." | 180 ms motion, text until changed | `#invention-result` re-inserted; focus on the token, whose class names the position (`at-beside`) | 0 |
| 13 | Move B with ArrowDown | Change at 7 ms: token jumps to "under" with no animation; title "A floating harbour" | text until changed | `#invention-result` re-inserted; focus stays on the token | 0 |
| 14 | **Consequence: test the invention** | Result sentence ("a red ribbon holds a paper kite like a harbour. The traveler has a safe place to land."); button relabelled "Test it again"; `invention-journey` animation on the stage traveller | 1800 ms motion; text until the arrangement changes | `#invention-result` re-inserted with the result sentence; focus stays on the test button | 0 |
| 15 | **Consequence: move B after a test (test invalidated)** | Title changes; result line returns to "New arrangement…"; button back to "Test our invention"; no animation | until the next test | `#invention-result` re-inserted | 0 |
| 16 | Test again | As step 14 | 1800 ms | as step 14 | 0 |
| 17 | Agree and keep the invention | Action screen; step tracker shows "✓ Invent together"; summary of the shared decision | until the next screen | focus to `h1` | 0 |
| 18–19, 23–24 | Start the private choice; hand-over screens; A seals; B seals | Screen replaced each time | until the next screen | focus to `h1` | 0 |
| 20 | Press the disabled "Seal" with nothing chosen | **No change**, no message | — | none | 0 |
| 21–22, 25–26 | Choose an option; guess the other's option | Option gains class `selected`; no text changes; no animation | until changed | `aria-pressed`; focus stays on the option | 0 |
| 28 | **Consequence: reveal together** | Reveal screen: "Well, look at that.", both choices and both guesses; no animation | until the next screen | focus to `h1` | 0 |
| 29 | Continue to the shared action | Action screen | until the next screen | focus to `h1` | 0 |
| 30 | Start the 45 s timer | Button disabled and relabelled "Your moment is yours"; countdown text changes every second from about 1 s | 45 s | keyboard focus moves to `body` (the focused button was disabled); the countdown sits outside any status region | 0 |
| 31 | **Consequence: timer reaches 0:00** | Timer shows 0:00; one sentence changes: "A little time has passed. Keep going as long as you like."; no animation | until the next screen | `#timer-status` (`role="status"`) changed in place | 0 |
| 32–36 | Writing: hand-over screens, typing (counter per key), seal line A | Screens replaced; counter updates | until the next screen | focus to `h1`; counter outside any status region | 0 |
| 37 | **Consequence: seal line B, keepsake made** | Keepsake screen (25 new lines); `invention-journey` plays again on the keepsake stage | 1800 ms motion | focus to `h1` | 0 |
| 38 | Download the keepsake | Download starts; line "Your keepsake download has started. Open the SVG image in a browser, or print it." | until the next screen | `#download-status` (`role="status"`) changed in place | 0 |
| 39 | Play again | Next scene's screen | until the next screen | focus to `h1` | 0 |
| 40–41 | "End & forget", confirm | Confirmation dialog, then the home screen | — | focus to "Cancel", then to `h1` | 0 |

Findings:

1. **Feedback. Pressing a disabled control gives no response.** "Add" with a blank name (step 6) and "Seal" before choosing (step 20) produce no DOM change, no message and no status text; the greyed button is the only cue. Reproduce: `small-hours.cjs` steps 6 and 20.
2. **Feedback. Choices change style only.** A scene card, an option or a guess (steps 4, 21, 22, 25, 26) gains the class `selected` and `aria-pressed`; no visible text names what was chosen until the next screen. Reproduce: `small-hours.cjs` steps 4 and 21.
3. **Feedback. Motion is tied to the test and the keepsake only.** The 1.8 s `invention-journey` runs on "Test" (steps 14, 16) and on the keepsake (step 37). Moving B by keyboard has no animation (steps 13, 15); moving by drag has a 180 ms transition (step 12). The reveal (step 28), the kept invention (step 17) and the timer's end (step 31) start no animation. Under `prefers-reduced-motion: reduce` the stylesheet sets `animation: none` on the traveller (`style.css` line 58); that mode was not run.
4. **Feedback. The workshop opens with the moving piece and the test button below the fold.** At 1280 × 800 on arrival, B's token starts at 856 px and "Test our invention" at 888 px; the stage starts at 519 px. The first arrangement needs a scroll. Reproduce: `small-hours-drag-probe.cjs` (layout printout) and the note in the `small-hours.cjs` results.
5. **Feedback. The result status is rebuilt on every change.** Each action re-renders `#app` through `innerHTML`, so `#invention-result` is removed and inserted with its sentence already inside (steps 11–16). Only `#timer-status` and `#download-status` change in place (steps 31, 38). Reproduce: `small-hours.cjs`, field `liveIn300` of steps 11–16.
6. **Feedback. The timer drops keyboard focus and ends with one sentence.** Starting the timer disables the focused button and focus moves to `body` (step 30). At 0:00 one sentence changes, with no animation (step 31). Reproduce: `small-hours.cjs` steps 30–31.
7. **Sound. No sound at all** (table above). Events on this route that currently make no sound: start of play, an object added, B's piece moved, an invention tested (each of three arrangements), a test invalidated, the invention kept, a choice or guess sealed, the reveal, the timer started and its end, a memory line sealed, the keepsake made, the download started, a new round, the end of a session.

Observed working on the route: every transition replaced the screen and moved focus to the new heading within about 40 ms of the click; every test showed its result as a sentence in a status region; the timer's end and the download each changed a status region in place.

## Keeper's Frame 0.3.1

Script: `keepers-frame.cjs` (from the collection page: Iona to its ending with two failed signals, then Mara to the opened room with one blocked rehearsal). Load to the first story card: 106 ms. The 3D view renders on demand: no draw calls while idle (baseline steps 1 and 3), 13–15 WebGL draw calls for one redraw.

| Step | Action or consequence | Visual response within 300 ms | Duration | Non-visual equivalent | Sound calls |
|---|---|---|---|---|---|
| 2 | Open the Iona card | Story view; 3D view drawn; 250 ms card transition | until "All stories" | `#narration` (`aria-live="polite"`) in place; `#storage-status` in place; focus to the story title | 0 |
| 4 | Step closer to the frame | Narration; "0/2 harbour marks found"; one 3D redraw | until the next action | `#narration` in place; focus to "Lean left" | 0 |
| 5 | **Consequence: send the signal before reading the marks** | Narration "Find both harbour marks first. A good signal begins with evidence."; one 3D redraw | until the next action | `#narration` in place | 0 |
| 6 | Read the route mark (diagram button) | Inspection panel; "1/2 harbour marks found"; "Bearing · EAST"; 3D redraws for 518 ms | about 0.5 s of redraws; text stays | `#narration` in place | 0 |
| 7 | Read the signal plate (diagram button) | Inspection "A WORN BRASS PLATE"; "2/2 harbour marks found"; "Rhythm · SHORT / LONG / SHORT"; 3D redraws for 567 ms | about 0.5 s; text stays | no status text changes (`p.tableau-status` re-inserted with its previous sentence); focus stays on the button | 0 |
| 8 | Lean left | Button "Read the tucked page" appears; 3D redraws for 560 ms | about 0.5 s | none | 0 |
| 9–10 | Aim west; choose short-short-short | Button gains `selected`; one 3D redraw; no text changes | until changed | `aria-pressed`; focus stays on the button | 0 |
| 11 | **Consequence: send west, the ferry turns to the shoals** | Sentence "The ferry turns towards the western shoals, then anchors safely. Aim east to show the open channel; try again."; one 3D redraw (last draw at 50 ms); no animation | text until the next action | same sentence in `#narration` (in place) and `p.tableau-status` (re-inserted) | 0 |
| 12 | Aim east (diagram landmark) | Landmark gains `selected`; one 3D redraw | until changed | focus stays on the landmark | 0 |
| 13 | **Consequence: send east with the wrong rhythm, the ferry holds at the buoy** | Sentence "The ferry sees the eastern channel but cannot recognise your call. It holds at the buoy. Try a different rhythm."; one 3D redraw (last at 48 ms); no animation | until the next action | same sentence in two status regions | 0 |
| 14 | Choose short-long-short | `selected`; one 3D redraw | until changed | `aria-pressed` | 0 |
| 15 | **Consequence: send the correct signal, the ferry comes home** | "The ferry is safely home"; sentence "The ferry follows your eastern beam into the quay…"; 3D redraws for 513 ms (208 draw calls in 300 ms) | about 0.5 s; text stays | sentence in two status regions; focus to "Remember an earlier watch" | 0 |
| 16 | Remember an earlier watch | "AN EARLIER WATCH · A RECOLLECTION"; one 3D redraw | until the next action | `#narration` in place; focus to "Brace the lamp shade" | 0 |
| 17 | Brace the lamp shade | Sentence "The catch holds the shade…"; one 3D redraw | until the next action | two status regions | 0 |
| 18 | Select the wooden wedge | `selected`; line "Wooden wedge selected. Choose worn notch." | until placed | `#interaction-status` (`role="status"`) in place | 0 |
| 19 | **Consequence: wedge placed in the notch** | "A memory · the light steadies"; sentence "The wedge holds the beam steady…"; one 3D redraw | until the next action | two status regions; focus to "Return to the present" | 0 |
| 20 | Return to the present | "Choose what may be shared"; letter choices; one 3D redraw | until the next action | `#narration` in place | 0 |
| 21 | Read the letter, with permission | Inspection panel with the letter text; one 3D redraw | until the next action | no status text changes | 0 |
| 22 | **Consequence: keep the letter between us** | "A promise made"; narration; one 3D redraw | until the next action | `#narration` in place; focus to "Visit the frame again" | 0 |
| 23 | Visit the frame again | "ANOTHER EVENING"; narration | until the next action | `#narration` in place | 0 |
| 24 | Select the folded letter | `selected`; "Folded letter selected. Choose sheltered recess." | until placed | `#interaction-status` in place | 0 |
| 25 | **Consequence: letter placed in the recess (Iona ending)** | "The frame remembers its arrangement"; closing narration; one 3D redraw | ending screen | `#narration` in place; focus to "← All stories" | 0 |
| 26–27 | Open the transcript; back to all stories | Transcript lines; collection page | — | focus to the summary, then the page heading | 0 |
| 28–29 | Open the Mara card; look at the workbench | Story view; "0/3 objects examined · registration notch 0" | until the next action | `#narration` in place | 0 |
| 30 | Press the disabled "Read the completed picture" | **No change**; the button's own text states the requirement ("Examine all three objects and align the sketches") | — | none | 0 |
| 31–32 | Examine the timetable; the postcard | Inspection panel; "1/3", "2/3 objects examined"; one 3D redraw | until the next action | no status text changes; focus stays on the button | 0 |
| 33 | Examine the sketches | "3/3 objects examined"; alignment control appears; narration | until the next action | `#narration` in place | 0 |
| 34–35 | Align +1, +1 | "registration notch 1", "2"; one 3D redraw | until changed | no status text changes | 0 |
| 36 | **Consequence: alignment reaches notch 3** | Sentence "The window edges meet…"; "Read the completed picture" enabled | until the next action | `#narration` in place | 0 |
| 37 | Read the completed picture | Workshop plan; "Arrange → rehearse → open"; worktable already selected | until the next action | `#narration` in place | 0 |
| 38 | Select the worktable (already selected) | **No visible change** beyond a 150 ms button colour transition | — | none (`#interaction-status` stays blank) | 0 |
| 39 | Move it "In the entrance" (where it already stands) | **No change**: one mutation (button class), no text, no 3D redraw | — | none | 0 |
| 40 | **Consequence: rehearse with the doorway blocked** | "Neighbour"; sentence "A neighbour arrives with a broken chair, but the entrance is blocked. Move the piece in the doorway, then invite them again."; one 3D redraw; no animation | until the next action | same sentence in two status regions | 0 |
| 41 | Press the disabled "Open the room on Saturday" | **No change** | — | none | 0 |
| 42 | Select the worktable again | No visible change beyond the button transition | — | none | 0 |
| 43 | **Consequence: move it by the window (plan changed)** | Line "Your plan changed. Rehearse the new route before opening."; one 3D redraw | until rehearsed | `p.tableau-status` re-inserted with that line | 0 |
| 44 | **Consequence: rehearse the viable room** | "Repairing a chair"; sentence "The entrance is clear. At the window, a neighbour can see the loose chair joint…"; one 3D redraw | until the next action | two status regions | 0 |
| 45 | **Consequence: open the room** | "The room is open · your layout is remembered"; "Rearrange the room"; one 3D redraw; no animation | ending screen | two status regions; focus to "Rearrange the room" | 0 |
| 46 | Open "Reading & motion" | Panel with two checkboxes and the sentence "No sound is needed…" | until closed | focus stays on the toggle | 0 |
| 47 | Forget this story (first press) | Button relabelled "Confirm: forget this story" | until pressed again | focus stays on the button | 0 |

Findings:

1. **Feedback. In Mara, a piece's current place has no text, and a move to that place gives no response.** The worktable starts in the entrance; the diagram buttons and the action list name the places and the pieces, and neither says which piece stands where (printout of `keepers-frame-mara-probe.cjs`). Moving the worktable to the entrance changes nothing (step 39); the reducer returns the same state when `layout[piece] === zone`. The blocked doorway first appears in text after "Invite a rehearsal" (step 40). Reproduce: `keepers-frame.cjs` steps 37–40.
2. **Feedback. Selecting a piece in Mara writes no status line.** Steps 38 and 42 leave `#interaction-status` blank. In Iona the same region reports "Wooden wedge selected. Choose worn notch." (step 18) and "Folded letter selected. Choose sheltered recess." (step 24). Reproduce: `keepers-frame.cjs` steps 18 and 38.
3. **Feedback. Several results appear in the inspection panel and nowhere in a status region.** Reading the signal plate (step 7), examining the timetable and the postcard (steps 31–32), each alignment step before notch 3 (steps 34–35) and reading the letter (step 21) change visible text, including the progress counts "2/2 harbour marks found" and "2/3 objects examined", while `#narration` keeps its sentence and focus stays on the pressed button. Reproduce: `keepers-frame.cjs`, field `liveIn300` of those steps.
4. **Feedback. The two failed signals draw one frame; the successful one draws for half a second.** Shoals (step 11) and buoy (step 13): one 3D redraw, last draw call at 48–50 ms, no CSS animation. Ferry home (step 15): redraws for 513 ms. Reading the marks and leaning (steps 6–8) also redraw for about 0.5 s. The build exposes no scene state, so which object moved was not read. Reproduce: `keepers-frame.cjs`, fields `drawsIn300` and `lastDrawMs`.
5. **Feedback. Outcome sentences are written into two status regions.** For each signal, rehearsal and placement outcome, the same sentence is set in `#narration` (in place) and in `p.tableau-status` (re-inserted) (steps 11, 13, 15, 17, 19, 40, 44, 45). Reproduce: `keepers-frame.cjs`, field `liveIn300`.
6. **Sound. No sound at all**, and the settings panel tells the player "No sound is needed" (step 46). Events on this route that currently make no sound: marks found (each), a view change, a signal sent with each of its three outcomes (shoals, buoy, home), the recollection begun, the shade braced, the wedge placed, the return to the present, the letter decision, the letter placed (Iona ending); in Mara each object examined, the alignment reached, the picture revealed, a piece selected and moved, a rehearsal blocked, the plan changed, a rehearsal succeeding, the room opened.

Observed working on the route: every action that the rules accept changed visible text within about 40 ms; the decisive outcomes (signals, rehearsals, placements, endings) each wrote a full sentence into `#narration`, which is updated in place; disabled buttons carry their requirement in their own label.

## The Thirteenth Bell 0.4.0 (Contrast)

Script: `thirteenth-bell.cjs` (one forecast declared, three visits in loop 1 ending in a Fracture-4 midnight, the anchor board, then the side passage in loop 2). Load to the start button: 129 ms. Background: `strong#timer` rewrites its text every 250 ms while the map is shown (`thirteenth-bell-probe.cjs`); it is the only change in the idle baseline and is left out of the rows. No canvas.

| Step | Action or consequence | Visual response within 300 ms | Duration | Non-visual equivalent | Sound calls |
|---|---|---|---|---|---|
| 2 | Begin Contrast run | Start panel closes, town shown; objective "Help Mina find a different morning." | until the next screen | focus to the objective title | 0 |
| 4 | Open the optional forecast | "What changes by noon?"; "A correct forecast earns 1 Momentum. You can act without one." | until closed | focus stays on the summary | 0 |
| 5 | **Consequence: forecast declared** | Toast "Prediction locked until the next bell" (200 ms in, 200 ms out); forecast summary "Locked · Bell Square draws a masked crowd" | toast 1.3 s; lock text until the bell | toast `role="status"` in place; focus to the forecast state | 0 |
| 6 | Visit Bell Square | Encounter panel with `revealEncounter` animation; choices with their cost ("+1 Fracture") | 280 ms motion; panel until left | focus to the encounter title | 0 |
| 7 | Draft a plan: read Brann's marks | Plan panel "Clock Dawn → Noon · Fracture 0 → 1/4 · Momentum cost 0"; "Commit · ring Noon" and "Revise this plan" appear | until revised or committed | `#visitPlan` (`aria-live="polite"`) in place; focus to the plan title | 0 |
| 8 | Revise this plan | **No visible change**: plan panel, commit button and choice states stay as they were; focus moves to the drafted choice | — | focus only | 0 |
| 9 | Draft a plan: help Mina sort the crate | Plan title changes | until committed | `#visitPlan` in place | 0 |
| 10 | **Consequence: commit, the bell rings Noon** | Receipt dialog: "The bell answers all at once", Mina's crossing "witnessed at Noon", "Fracture 1/4", "Foresight fulfilled · Momentum +1"; `chimeWave` on the map clock; `crowdArrives` on the receipt's square; a fracture dot lit | 800 ms and 700 ms motion; receipt until "Enter Noon" | `#squareStatus` (`aria-live="polite"`) in place; focus to the receipt label; the Momentum gain is text only | 0 |
| 11 | Enter Noon | Town at Noon; hour hand turns | 700 ms motion | focus to the visited place | 0 |
| 12 | Inspect North Gate | Encounter panel | 280 ms motion | focus to the encounter title | 0 |
| 13 | Draft a plan: wait beside the traveler | Plan panel "Noon → Dusk · Fracture 1 → 2/4" | until committed | `#visitPlan` in place | 0 |
| 14 | **Consequence: commit, Dusk, memory anchored** | Receipt; toast "Memory anchored: Bell's true song"; `chimeWave`; fracture dot lit | toast 1.3 s; 800 ms motion | toast in place; focus to the receipt label | 0 |
| 15 | Enter Dusk | Town at Dusk; both clock hands turn | 700 ms motion | focus to the visited place | 0 |
| 16 | Inspect Glassworks | Encounter panel | 280 ms motion | focus to the encounter title | 0 |
| 17 | Draft a plan: release the ember moth | Plan panel "Fracture 2 → 4/4 · Fracture reaches 4. Midnight interrupts the schedule; a borrowed minute cannot prevent it." | until committed | `#visitPlan` in place | 0 |
| 18 | **Consequence: Fracture reaches 4, midnight interrupts** | Receipt "CATASTROPHE · THE SCHEDULED BELL IS INTERRUPTED", "Fracture 4/4", "Forecast interrupted · no Momentum earned"; `chimeWave` on the map clock; fracture dots lit | 800 ms motion; receipt until pressed | no status region changes; focus to the receipt label, which reads "Catastrophe · the scheduled bell is interrupted" | 0 |
| 19 | Face the thirteenth bell | Anchor board ("The streets return. The story does not."); clock hands turn | 700 ms motion | focus to the first bond option | 0 |
| 20 | Press the disabled wake button | **No change**; the button's label states "Choose a bond and an object" | — | none | 0 |
| 21 | Choose a bond: Mina | Option gains class `selected` (border and inset bar); no text changes | until changed | **none**: no `aria-pressed`, no status text (attributes after selection: `type=button class=anchor-option selected data-value=square`) | 0 |
| 22 | Choose an object: redflower | Option gains `selected`; wake button relabelled "Anchor these into tomorrow" | until pressed | the button label change only | 0 |
| 23 | **Consequence: wake into the next Dawn** | "Contrast · Loop 2 · Dawn"; "You remember the blocked alley. A new action is ready in Bell Square before Noon."; hour hand turns; fracture dots cleared | 700 ms motion | `#squareStatus` in place; focus to the objective title | 0 |
| 24 | Visit Bell Square at the second Dawn | Encounter "A route remembered" with the new choice | 280 ms motion | focus to the encounter title | 0 |
| 25 | Draft a plan: prepare the side passage | Plan panel | until committed | `#visitPlan` in place | 0 |
| 26 | **Consequence: commit (Enter key), Mina reaches the well** | Receipt: "Mina and her crate reach the sheltered market well through the side passage you prepared"; `chimeWave`; `minaCrossing` on the receipt's square | 800 ms and 1100 ms motion | `#squareStatus` in place; focus to the receipt label | 0 |
| 27 | Enter Noon | New objective "Follow the people displaced by your first return." | until the next screen | focus to the visited place | 0 |
| 28–29 | Open and close "How to play" | Rules panel | until closed | focus to "Back to the map", then back to "How to play" | 0 |

Findings:

1. **Feedback. The anchor board's selection has no non-visual state.** A chosen bond or object changes only its class (`border-color` and an inset bar in the stylesheet); there is no `aria-pressed` and no text until both are chosen (steps 21–22). Reproduce: `thirteenth-bell.cjs` steps 21–22 and the attribute note in its results.
2. **Feedback. "Revise this plan" only moves focus.** After it, the plan panel, "Commit · ring Noon" and the pressed choice stay unchanged; focus moves to the drafted choice (step 8; printout of `thirteenth-bell-probe.cjs`). Reproduce: `thirteenth-bell.cjs` steps 7–8.
3. **Feedback. The catastrophe uses the same motion as an ordinary bell.** Fracture reaching 4 (step 18) starts the 800 ms `chimeWave` on the map clock that every bell starts (steps 10, 14, 26); the difference is carried by the receipt's heading and "Fracture 4/4". No status region changes at the catastrophe. Reproduce: `thirteenth-bell.cjs` steps 10 and 18.
4. **Feedback. Momentum gained at the bell is text only.** "Foresight fulfilled · Momentum +1" appears inside the receipt and the counter reads 1 after "Enter Noon"; no animation starts on the counter (step 10). Reproduce: `thirteenth-bell.cjs` step 10 and the note "momentum after first Noon".
5. **Feedback. Pressing the disabled wake button gives no response** beyond its existing label (step 20). Reproduce: `thirteenth-bell.cjs` step 20.
6. **Sound. No sound at all**, in a game whose controls and receipts name bells ("Commit · ring Noon", "The bell answers all at once", "Face the thirteenth bell") and whose clock plays a `chimeWave` animation at each bell. Events on this route that currently make no sound: the run begun, a forecast locked, an encounter opened, a plan drafted, a commitment, each bell (Noon, Dusk) with its receipt, a forecast fulfilled or interrupted, Momentum gained, a memory anchored, a fracture dot lit, Fracture reaching 4 and the interrupted bell, the thirteenth bell faced, an anchor chosen, the wake into a new loop, Mina's crossing to the well, a new objective.

Observed working on the route: each choice showed its cost before commitment ("+1 Fracture", the plan panel with clock, fracture and Momentum cost); each commitment opened a receipt that names the action, the witnessed result and the forecast outcome; the two crossings of Mina (blocked in loop 1, reaching the well in loop 2) have their own animations (`crowdArrives` 700 ms, `minaCrossing` 1100 ms) on the receipt; the plan panel and the square status are updated in place.

## Tom's Notebook 0.2.1

Script: `toms-notebook.cjs` (all three folios, each with one failed test before success; one keyboard stroke on folio 1). Load to the canvas: 129 ms. The page is a 2D canvas redrawn on input; no draw calls while idle.

| Step | Action or consequence | Visual response within 300 ms | Duration | Non-visual equivalent | Sound calls |
|---|---|---|---|---|---|
| 2 | Open "How the ink works" | Three lines of rules | until closed | focus stays on the summary | 0 |
| 3 | Keyboard: Space lowers the nib, five ArrowRight, Space lifts | Change at 7 ms; 41 canvas draw calls; "Nib position: 130, 260 · up"; "1 marks"; line "Your revision is on the page. Test what it changes." | text until the next test | two status regions (`div.result` with `aria-live="polite"`, `p#save-status`) re-inserted with that line; focus stays on the canvas | 0 |
| 4 | Draw a line through the blot (mouse) | Ink drawn under the pointer (225 draw calls in the first 300 ms); "2 marks"; nib position | while drawing | nib position text (outside status regions) | 0 |
| 5 | **Consequence: release water, the blot drinks it** | Sentence "The blot drinks the water. Erase the connection to it, then draw a route around it."; canvas redraw; `flow` dash animation on the path | `flow` 1.8 s per cycle, repeating until the next action | same sentence in two status regions (re-inserted); focus stays on the button | 0 |
| 6 | Undo last mark | "1 marks"; line "Your revision is on the page…"; canvas redraw | until the next action | two status regions | 0 |
| 7 | Draw a route around the blot | Ink under the pointer; "2 marks" | while drawing | nib position text | 0 |
| 8 | **Consequence: release water, the seed drinks** | "✓" on the folio tab; "✦ Water reaches the seed along YOUR line. The margin grows its first green leaf."; canvas redraw (88 calls); `flow` animation | repeating until the next action | two status regions | 0 |
| 9 | Turn the page | Folio 2 with its story and task | until the next page | `div.result` reads "The page is waiting for your mark."; `p#save-status` keeps folio 1's result sentence; focus to the canvas | 0 |
| 10 | Draw a shelter with a gap | Ink under the pointer; "1 marks" | while drawing | two status regions in place | 0 |
| 11 | **Consequence: send the ash, it leaks through the gap** | "Ash slips through this opening. Close the shelter around both shoots, then try again."; canvas redraw; `flow` animation | repeating until the next action | two status regions | 0 |
| 12 | Close the gap | Ink under the pointer; "2 marks" | while drawing | two status regions in place | 0 |
| 13 | **Consequence: send the ash, both shoots sheltered** | "✓"; "✦ The ash stays outside. Both shoots grow inside the shelter you made."; canvas redraw (123 calls); **no animation** | text until the next action | two status regions | 0 |
| 14 | Turn the page | Folio 3; tool switches to the eraser | until the next page | `p#save-status` keeps folio 2's result | 0 |
| 15 | **Consequence: let it fly before erasing** | "The moth cannot cross the brambles yet. Make an opening through each tall wall."; canvas redraw (70 calls); **no animation** | until the next action | two status regions | 0 |
| 16 | Erase a passage across both walls | Paper cleared under the pointer (1136 draw calls in 300 ms); "1 marks" | while erasing | two status regions in place | 0 |
| 17 | **Consequence: let it fly, the moth crosses** | "✓"; "✦ The moth follows the opening you made. The garden has its first visitor — and seeds for tomorrow."; canvas redraw; `flow` animation | repeating until the next action | two status regions | 0 |
| 18 | See your garden (ending) | Gallery "A garden in your own hand" with the three folios and their mark counts | ending screen | focus to the gallery title; `p#save-status` keeps folio 3's result | 0 |

Findings:

1. **Feedback. Each test result is written into two status regions.** After every test (steps 5, 8, 11, 13, 15, 17) the same sentence is set in `div.result` (`role="status"`, `aria-live="polite"`) and in `p#save-status` (`role="status"`), both re-inserted. Reproduce: `toms-notebook.cjs`, field `liveIn300`.
2. **Feedback. The lower status line keeps the previous folio's result.** After "Turn the page" and on the garden screen, `p#save-status` (visible, 12 px) still reads the last folio's success sentence while `div.result` reads "The page is waiting for your mark." (steps 9, 14, 18; printout of `toms-notebook-status-probe.cjs`). Reproduce: `toms-notebook-status-probe.cjs`.
3. **Feedback. Two test outcomes start no motion.** The water failure and success, the ash failure and the moth success start the repeating 1.8 s `flow` animation; the ash success (step 13) and the moth failure (step 15) start none and show a single canvas redraw and a sentence. Reproduce: `toms-notebook.cjs`, field `animations` of steps 13 and 15.
4. **Feedback. The result line starts below the fold.** At 1280 × 800 on load, `div.result` begins at 872 px. After the click on "Release water" it sits at 301 px; Playwright scrolls a control into view before clicking, so whether the page itself scrolls was not separated. Reproduce: `toms-notebook-status-probe.cjs` ("on load").
5. **Sound. No sound at all.** Events on this route that currently make no sound: the nib lowered and lifted, a stroke drawn or erased, Undo, each test (water, ash, moth) with its failure and success, a folio completed (✓), a page turned, the garden reached.

Observed working on the route: ink and erasure follow the pointer and the keyboard nib within one frame; the mark count and the nib position update as text; every test names its outcome in a sentence that also says what to change next.

## What an agent cannot judge

Whether any response is noticed at the speed a person plays, whether the motion reads as the consequence it is tied to, and anything about sound once a layer exists. Three checks for the owner by hand:

1. Small Hours, on a laptop at 1280 × 800: start a pair round and see whether the moving piece and "Test our invention" are found without help on the workshop screen.
2. Keeper's Frame, Mara: after "Read the completed picture", say aloud where the worktable stands before pressing anything, then invite a rehearsal.
3. The Thirteenth Bell: play to the first midnight with Fracture 4 and say whether the catastrophe felt different from an ordinary bell.

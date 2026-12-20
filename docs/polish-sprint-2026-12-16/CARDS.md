# Cards — polish sprint, 16 December 2026

**Status: kept by the owner on 20 December 2026.** The owner's words: "Merge pr 46 and 48, keep all the cards". 50 cards are done on their game branches, KF-48 is repaired in part and KF-49 is open; the table [State of each card](#state-of-each-card) gives each card's state, the game branch commits that hold its repair and the development version that carries it.

Each card enters the game's `docs/games/<game>/tasks.json` and `TODO.md` in the pull request that publishes its repair (step 5 of [`PLAN.md`](PLAN.md)).

**Evidence class of what the cards rest on: automated demo QA by an agent on emulated devices; no person played, listened or looked.** The findings come from [`AUDIT-first-minute-and-words.md`](AUDIT-first-minute-and-words.md), [`AUDIT-feedback-and-sound.md`](AUDIT-feedback-and-sound.md) and [`AUDIT-touch-frames-and-motion.md`](AUDIT-touch-frames-and-motion.md); the look cards rest on [`LOOK.md`](LOOK.md).

- Finding ids: the first audit names its findings (`SH-F1`, `KF-F2`, …). The other two audits number the findings inside each game's section; a card cites them as the file name, the game and the number, for example `AUDIT-touch-frames-and-motion.md` Keeper's Frame 2. "Bell" is the section on The Thirteenth Bell and "Notebook" the section on Tom's Notebook.
- Card ids continue each game's list in `tasks.json`: Small Hours from SH-32, Keeper's Frame from KF-39, The Thirteenth Bell from TB-31, Tom's Notebook from TN-20.
- Each card is polish inside the game's existing rules. The invariants named in each game's handover stay: saves, semantic ids, privacy promises, Original modes.
- Each check is read by a script on the repaired build. "Three languages" means en, ja and zh-Hans; "functional text" is text the player reads to act (labels, instructions, status lines, counters).

## First minute

Owning role: `game-designer` with `writer-localizer`.

| Card | Game | What the player gets | Findings it repairs | Check that proves the repair | Owner | What a person must still judge |
|---|---|---|---|---|---|---|
| TB-31 | The Thirteenth Bell | On a phone the button that starts the run is on screen when the game opens. | `AUDIT-first-minute-and-words.md` TB-F2 | At 390 × 844, both addresses (plain and `?mode=contrast`), three languages: the bottom of "Begin … run" is at or above 844 px with the dialog at its first scroll position | `game-designer` with `writer-localizer` | Physical phone with the browser's own address bar |
| TN-20 | Tom's Notebook | After the first stroke the button that tests it and the line that answers it are on screen. | `AUDIT-first-minute-and-words.md` TN-F1; `AUDIT-feedback-and-sound.md` Notebook 4 | At 1280 × 800 and 390 × 844, three languages, at scroll 0 on page 1: the drawing page, the result line and "Release water" each have their bottom at or above the viewport height | `game-designer` with `writer-localizer` | Whether the eye finds "Release water" on a laptop and on a physical phone |
| SH-32 | Small Hours | On the scene chooser the button that moves on is on screen beside the scenes. | `AUDIT-first-minute-and-words.md` SH-F2 | At 1280 × 800 and 390 × 844, three languages, on arrival at the scene chooser: the bottom of "Let’s play" is at or above the viewport height | `game-designer` with `writer-localizer` | Physical phone |
| KF-39 | Keeper's Frame | The story's first screen shows its start button, and after the start the scene, the task and the "Send the signal" button are on screen together. | `AUDIT-first-minute-and-words.md` KF-F2, KF-F3 | At 390 × 844: "Step closer to the frame" has its bottom at or above 844 px on arrival; after the tap the 3D scene and "0/2 harbour marks found" lie inside the viewport. At 1280 × 800: the task line "The ferry is waiting outside the harbour…" and "Send the signal" have their bottoms at or above 800 px on the first screen and during play. Three languages | `game-designer` with `writer-localizer` | Physical phone |
| TB-32 | The Thirteenth Bell | After the first paid action the one button that moves the day on is on screen. | `AUDIT-first-minute-and-words.md` TB-F3 | At 1280 × 800 and 390 × 844, both modes, three languages: when "Continue the day" (Original) or "Enter Noon" (Contrast) is the only enabled forward control, its box lies inside the viewport | `game-designer` with `writer-localizer` | Whether a person on a physical phone finds it without help (the audit's own question) |
| TB-33 | The Thirteenth Bell | In Original the places to visit are on screen when the map opens. | `AUDIT-first-minute-and-words.md` TB-F4 | Original at 1280 × 800: all six places lie inside the viewport after input 1. Original at 390 × 844: "Bell Square" lies inside the viewport after input 1. Contrast at 1280 × 800: "Visit Bell Square" stays inside the viewport. Three languages | `game-designer` with `writer-localizer` | Physical phone |
| SH-33 | Small Hours | The workshop opens with B's piece, the sentence that says how to place it and the test button on screen. | `AUDIT-first-minute-and-words.md` SH-F3; `AUDIT-feedback-and-sound.md` Small Hours 4 | At 1280 × 800 and 390 × 844, three languages, on arrival at the arrange screen: B's token, the placing sentence and "Test our invention" each have their bottom at or above the viewport height | `game-designer` with `writer-localizer` | Whether a pair finds the piece and the test button without help (the owner's laptop check in the feedback audit); physical phone |
| KF-40 | Keeper's Frame | The story collection says what each story asks of the player in the first view. | `AUDIT-first-minute-and-words.md` KF-F1 | At 1280 × 800: both story sentences ("Help a keeper bring a ferry home…", "A closed station…") have their bottom at or above 800 px. At 390 × 844: the first story's sentence has its bottom at or above 844 px. Three languages | `game-designer` with `writer-localizer` | Physical phone |
| TB-34 | The Thirteenth Bell | The Original run tells a newcomer whom to help and where to go first, as the Contrast run does. | `AUDIT-first-minute-and-words.md` TB-F1 | Original, before input 1, at 1280 × 800 and 390 × 844, three languages: the dialog's uncovered text holds the objective and the name of one place on the map; after input 1 a control for that place lies inside the viewport. The plain address still opens Original and the rules of both modes are unchanged (the game's unit suite passes) | `game-designer` with `writer-localizer` | Fluent reader for the new ja and zh-Hans lines |
| SH-34 | Small Hours | The promise on the first screen names what the next screen offers. | `AUDIT-first-minute-and-words.md` SH-F4 | Three languages: each thing that the goal line of screen 01 names is found in the text of screen 02 | `game-designer` with `writer-localizer` | Fluent reader for the new ja and zh-Hans lines |
| TN-21 | Tom's Notebook | The garden screen offers a way to begin the three pages again. | `AUDIT-first-minute-and-words.md` TN-F4 | At 1280 × 800 and 390 × 844, with "Remember this garden on this browser" ticked and unticked: a control on the garden screen lies inside the viewport, and at most 2 inputs on it show page 1 open, "0 marks", pages 2 and 3 locked, with no reload | `game-designer` with `writer-localizer` | Fluent reader for the new label |

Order: the input at which a first-time player meets the problem, earliest first, with a hidden only way forward placed before a missing or mismatched sentence.

## Feedback

Owning role: `game-artist` with `gameplay-engineer`.

| Card | Game | What the player gets | Findings it repairs | Check that proves the repair | Owner | What a person must still judge |
|---|---|---|---|---|---|---|
| SH-35 | Small Hours | Pressing a greyed button says what is still missing. | `AUDIT-feedback-and-sound.md` Small Hours 1 | At 1280 × 800 and 390 × 844, three languages: a forced press on "Add" with a blank name and on "Seal" with nothing chosen writes a sentence naming the missing step into a status region within 300 ms | `game-artist` with `gameplay-engineer` | Fluent reader for the new lines |
| KF-41 | Keeper's Frame | A wrong signal shows the ferry turning to the shoals or holding at the buoy. | `AUDIT-feedback-and-sound.md` Keeper's Frame 4 | At 1280 × 800 with `no-preference`: the shoals and buoy outcomes each draw 3D frames for at least 500 ms, as the ferry-home outcome does; with `reduce`: one redraw and the sentence | `game-artist` with `gameplay-engineer` | The owner's eye: whether the motion reads as the outcome |
| TB-35 | The Thirteenth Bell | The catastrophe at Fracture 4 looks different from an ordinary bell and is announced. | `AUDIT-feedback-and-sound.md` Bell 3 | At 1280 × 800, Contrast: at Fracture 4 an animation starts whose name differs from `chimeWave`, and a status region changes its text; with `reduce`: 0 animations and the same status text | `game-artist` with `gameplay-engineer` | The owner's eye on the first midnight with Fracture 4 (the feedback audit's check 3) |
| TB-36 | The Thirteenth Bell | The losing ending names the memories still missing, and the side panel marks found and missing ones in words. | `AUDIT-first-minute-and-words.md` TB-F8 | At 1280 × 800 and 390 × 844, three languages, on the losing ending: the ending text holds the name of each memory without the class `found`; each memory item's visible text and accessible name differ between found and missing | `game-artist` with `gameplay-engineer` | Fluent reader for the new lines |
| KF-42 | Keeper's Frame | In Mara's room the plan says where each piece stands, and selecting or moving a piece always answers. | `AUDIT-feedback-and-sound.md` Keeper's Frame 1, Keeper's Frame 2 | At 1280 × 800, three languages: on arrival at the plan the visible text names the place of every piece; after selecting the worktable `#interaction-status` holds a sentence; after moving a piece to the place where it stands a sentence says so within 300 ms | `game-artist` with `gameplay-engineer` | Fluent reader for the new lines; the owner's Mara check in the feedback audit |
| TN-22 | Tom's Notebook | Every test of a drawing, passed or failed, moves on the page. | `AUDIT-feedback-and-sound.md` Notebook 3 | At 1280 × 800 with `no-preference`: the ash success (folio 2) and the moth failure (folio 3) each start at least one animation within 300 ms; with `reduce`: 0 | `game-artist` with `gameplay-engineer` | The owner's eye |
| SH-36 | Small Hours | Moving B's piece by keyboard, the reveal, the kept invention and the timer's end each move on screen. | `AUDIT-feedback-and-sound.md` Small Hours 3 | At 1280 × 800 with `no-preference`: ArrowDown on B's token starts the same transition as a drag (180 ms); the reveal, "Agree and keep" and 0:00 each start at least one animation; with `reduce`: 0 | `game-artist` with `gameplay-engineer` | The owner's eye |
| SH-37 | Small Hours | A chosen scene, option or guess is named in words at once. | `AUDIT-feedback-and-sound.md` Small Hours 2 | At 1280 × 800 and 390 × 844, three languages: after choosing a scene card, an option or a guess, visible text naming the choice appears within 300 ms | `game-artist` with `gameplay-engineer` | Fluent reader for the new lines |
| TB-37 | The Thirteenth Bell | Momentum won at the bell shows on its counter. | `AUDIT-feedback-and-sound.md` Bell 4 | At 1280 × 800, Contrast: when Momentum rises, an animation starts on the Momentum counter within 300 ms; with `reduce`: 0 animations and the number still changes | `game-artist` with `gameplay-engineer` | The owner's eye |
| TB-38 | The Thirteenth Bell | On the Anchor Board a chosen bond and object are named, and the greyed wake button says what is missing. | `AUDIT-feedback-and-sound.md` Bell 1, Bell 5 | At 1280 × 800 and 390 × 844, three languages: each anchor option carries `aria-pressed` with its state; a choice writes visible text naming it within 300 ms; a forced press on the disabled wake button writes the missing choice into a status region | `game-artist` with `gameplay-engineer` | Fluent reader for the new lines |
| TB-39 | The Thirteenth Bell | "Revise this plan" visibly clears the drafted plan. | `AUDIT-feedback-and-sound.md` Bell 2 | At 1280 × 800, Contrast: after "Revise this plan" the plan panel shows no drafted action, "Commit · ring Noon" is absent or disabled, and no choice is pressed | `game-artist` with `gameplay-engineer` | Nothing |
| SH-38 | Small Hours | A player with a screen reader or a keyboard hears each result once and keeps their place when the timer starts. | `AUDIT-feedback-and-sound.md` Small Hours 5, Small Hours 6 | At 1280 × 800: `#invention-result` is the same element before and after each move and test, with its text changed in place; from the timer's start to 0:00 focus never rests on `body`; at 0:00 the timer element changes a state attribute that a script reads | `game-artist` with `gameplay-engineer` | A person with a screen reader |
| KF-43 | Keeper's Frame | A player with a screen reader hears each found mark and examined object, and hears each outcome once. | `AUDIT-feedback-and-sound.md` Keeper's Frame 3, Keeper's Frame 5 | At 1280 × 800: steps 7, 21, 31, 32, 34 and 35 of `keepers-frame.cjs` each change the text of one live region; each outcome sentence of steps 11, 13, 15, 17, 19, 40, 44 and 45 stands in exactly one live region | `game-artist` with `gameplay-engineer` | A person with a screen reader |
| TN-23 | Tom's Notebook | Each test result is announced once, and the lower line never shows an old page's result. | `AUDIT-feedback-and-sound.md` Notebook 1, Notebook 2 | At 1280 × 800: after each test the result sentence stands in exactly one live region; after "Turn the page" and on the garden screen `p#save-status` holds no result sentence of an earlier folio | `game-artist` with `gameplay-engineer` | A person with a screen reader |

Order: an action whose consequence a sighted newcomer cannot see, earliest on the route first; then missing motion on an outcome; then the status regions and focus that reach players with a screen reader or a keyboard.

## Sound

Owning role: `audio-designer`.

| Card | Game | What the player gets | Findings it repairs | Check that proves the repair | Owner | What a person must still judge |
|---|---|---|---|---|---|---|
| TB-40 | The Thirteenth Bell | The bells ring: each commitment, bell, catastrophe and wake has its sound, with a mute control. | `AUDIT-feedback-and-sound.md` Bell 6 | At 1280 × 800 on the audit's route: 0 sources started before the first user gesture; every event in the Bell list of finding 6 starts at least one source; a mute control on the map and the start dialog, its choice kept across a reload; with mute on, 0 sources started | `audio-designer` | The owner's ear |
| TN-24 | Tom's Notebook | The nib, the ink, the eraser and each test of water, ash and moth make their own sound, with a mute control. | `AUDIT-feedback-and-sound.md` Notebook 5 | At 1280 × 800 on the audit's route: 0 sources started before the first user gesture; every event in the Notebook list of finding 5 starts at least one source; a mute control in the header, its choice kept as the game keeps its other settings; with mute on, 0 sources started | `audio-designer` | The owner's ear |
| KF-44 | Keeper's Frame | Marks found, signals sent and their outcomes, placements and the room opening each make a sound, with a mute control in "Reading & motion". | `AUDIT-feedback-and-sound.md` Keeper's Frame 6 | At 1280 × 800 on the audit's route: 0 sources started before the first user gesture; every event in the Keeper's Frame list of finding 6 starts at least one source; a mute control in "Reading & motion" kept across a reload; with mute on, 0 sources started; the panel's text names the mute control and no longer says that no sound is needed | `audio-designer` | The owner's ear; fluent reader for the panel's new line |
| SH-39 | Small Hours | Adding an object, testing an invention, the reveal and the keepsake each make a quiet sound for both players, with a mute control. | `AUDIT-feedback-and-sound.md` Small Hours 7 | At 1280 × 800 on the audit's route: 0 sources started before the first user gesture; every event in the Small Hours list of finding 7 starts at least one source; a mute control on every screen, its choice kept across a reload; with mute on, 0 sources started | `audio-designer` | The owner's ear |

Order: how strongly the game's own screens already name or picture a sound (Bell rings bells and plays `chimeWave`), then how often the opening loop asks for an answer (Notebook answers every stroke), then the game whose text tells the player that no sound is needed, then the game played by two people talking beside each other.

## Touch, frames and motion

Owning role: `gameplay-engineer`.

| Card | Game | What the player gets | Findings it repairs | Check that proves the repair | Owner | What a person must still judge |
|---|---|---|---|---|---|---|
| TN-25 | Tom's Notebook | On a phone the drawing page is larger and every label and button is readable and easy to press. | `AUDIT-touch-frames-and-motion.md` Notebook 1, Notebook 2 | At 390 × 844 and 844 × 390, three languages, on the audit's route: functional text at 14 CSS px or more; every control at 44 CSS px or more on its smaller side; at 390 × 844 the drawing page at least 351 CSS px wide (90 % of the viewport); 0 px of horizontal overflow | `gameplay-engineer` | Physical phone held upright: drawing with a finger |
| SH-40 | Small Hours | On a phone every label, drop spot and button is readable and easy to press. | `AUDIT-touch-frames-and-motion.md` Small Hours 1, Small Hours 2 | At 390 × 844 and 844 × 390, three languages, on the audit's route: functional text at 14 CSS px or more; every control, the wordmark link included, at 44 CSS px or more on its smaller side; 0 px of horizontal overflow | `gameplay-engineer` | Physical phone; the on-screen keyboard over the object fields |
| KF-45 | Keeper's Frame | On a phone the action buttons, the status lines and the reading settings are readable and easy to press. | `AUDIT-touch-frames-and-motion.md` Keeper's Frame 1, Keeper's Frame 3 | At 390 × 844, 844 × 390 and 820 × 1180, three languages, on the audit's route: functional text at 14 CSS px or more; every control, the `#motion` and `#flat` checkboxes, the transcript toggle and the home link included, at 44 CSS px or more on its smaller side; 0 px of horizontal overflow | `gameplay-engineer` | Physical phone |
| KF-46 | Keeper's Frame | On a phone a piece on Mara's plan can be dragged or tapped without the page sliding away, and a second tap puts it down. | `AUDIT-touch-frames-and-motion.md` Keeper's Frame 2, Keeper's Frame 4 | At 390 × 844 and 844 × 390: a touch drag on the worktable moves it to the place under the finger, with page scroll 0 px and 0 `pointercancel`; a second tap on the selected worktable sets `aria-pressed="false"` and writes a sentence into `#interaction-status` | `gameplay-engineer` | Dragging the worktable with a finger on a physical phone |
| TB-41 | The Thirteenth Bell | On a sideways phone, a tablet and a desktop the mode switch and the help buttons are easy to press, and the small hints are readable. | `AUDIT-touch-frames-and-motion.md` Bell 1, Bell 2, Bell 3 | At 390 × 844, 844 × 390, 820 × 1180 and 1280 × 800, three languages, on the audit's route: "Original", "Contrast", "How to play" and "I know how to play" at 44 CSS px or more on their smaller side; the ten strings of finding 3 at 14 CSS px or more | `gameplay-engineer` | Switching the mode on a physical phone held sideways |
| KF-47 | Keeper's Frame | Turning the phone keeps the player's place on the page with no error. | `AUDIT-touch-frames-and-motion.md` Keeper's Frame 5, Keeper's Frame 6 | Rotation 390 × 844 to 844 × 390 and back at step 9 of the route: 0 window `error` events; the focused action button lies inside the viewport after the rotation | `gameplay-engineer` | Real rotation on a physical phone |
| TB-42 | The Thirteenth Bell | A touch player sees when the language can be changed. | `AUDIT-touch-frames-and-motion.md` Bell 4 | At 390 × 844, three languages: the sentence of the language menu's `title` stands in the visible text of the opening screen and the map; 0 hints exist only in a `title` | `gameplay-engineer` | Fluent reader, if the sentence is reworded |
| TN-26 | Tom's Notebook | The water flows along the line and comes to rest. | `AUDIT-touch-frames-and-motion.md` Notebook 4 | At 1280 × 800 with `no-preference`: 4 s after a successful release, 0 animations of `flow` are running; with `reduce`: none starts | `gameplay-engineer` | A person sensitive to motion |
| KF-48 | Keeper's Frame | Opening a story plays smoothly. | `AUDIT-touch-frames-and-motion.md` Keeper's Frame 7 | At 1280 × 800, both motion settings: the longest frame gap in the 2 s after the tap on the Iona card is 50 ms or less; 0 console warnings "GPU stall due to ReadPixels" | `gameplay-engineer` | Frame timing on a physical phone's GPU |
| SH-41 | Small Hours | The page loads with no error in the console. | `AUDIT-touch-frames-and-motion.md` Small Hours 4 | At 1280 × 800, direct load: 0 console errors and 0 failed requests; the page declares an icon | `gameplay-engineer` | Nothing |

Order: the share of play text and controls under the floors on a phone and whether the game's main verb happens on the part that is too small (drawing, placing a piece, pressing an action), first; then the drag and rotation faults that interrupt play; then the hints, motion, frame timing and console.

## Words

Owning role: `writer-localizer`.

| Card | Game | What the player gets | Findings it repairs | Check that proves the repair | Owner | What a person must still judge |
|---|---|---|---|---|---|---|
| TB-43 | The Thirteenth Bell | The Original start dialog is short, uses the words the screens use, and calls the forecast by one name. | `AUDIT-first-minute-and-words.md` TB-F5 | Original start dialog at 1280 × 800, in view: at most 70 en words, 200 ja characters, 150 zh-Hans characters; at most 4 of the ten game terms of finding TB-F5; "receipt" absent; across the dialog, the map, the journal and Contrast, one name for the forecast in each language | `writer-localizer` | Fluent reader; whether a newcomer understands the dialog (a human session) |
| TB-44 | The Thirteenth Bell | The mode names say what is different about each run. | `AUDIT-first-minute-and-words.md` TB-F7 | Three languages: the header switch and both dialog headings each hold a phrase that names what the mode changes; the text "Try GameJam" is absent; the address `?mode=contrast` and the mode ids stay | `writer-localizer` | Fluent reader |
| TB-45 | The Thirteenth Bell | "I know how to play" says what it records. | `AUDIT-first-minute-and-words.md` TB-F6 | At 1280 × 800, three languages: the label before the press, or a visible sentence within 300 ms after it, names what the press records | `writer-localizer` | Fluent reader |
| SH-42 | Small Hours | The start button and the step it starts have different names. | `AUDIT-first-minute-and-words.md` SH-F6 | Three languages, on all 13 screens: the label of the start button and the label of step 03 of the progress strip differ | `writer-localizer` | Fluent reader |
| TN-27 | Tom's Notebook | The counter reads "1 mark". | `AUDIT-first-minute-and-words.md` TN-F3 | en: after one stroke the counter reads "1 mark", after two "2 marks"; the garden screen reads "1 mark · Revisit" for a page with one mark; ja and zh-Hans counters unchanged | `writer-localizer` | Nothing |
| SH-43 | Small Hours | The language can be chosen from the address and changed during a moment. | `AUDIT-first-minute-and-words.md` SH-F5 | `?lang=ja` and `?lang=zh-Hans` with an English browser open the build in that language; on every screen of the route the page holds 1 language control; a change during a moment keeps the moment's screen and its entries | `writer-localizer` | Fluent reader for the control's new help line |
| TN-28 | Tom's Notebook | A player who saves the garden also keeps the chosen language after a reload. | `AUDIT-first-minute-and-words.md` TN-F2 | With an English browser: "简体中文" chosen and "Remember this garden on this browser" ticked, a reload shows zh-Hans; unticked, a reload leaves no storage key written by the game | `writer-localizer` | Nothing |
| KF-49 | Keeper's Frame | Iona and Mara are written in the script a Japanese or Chinese reader expects. | `AUDIT-first-minute-and-words.md` KF-F4 | Conditional on the fluent reviewer's choice of each name's form. ja and zh-Hans routes: the audit's `latinOnly` field lists "Iona" and "Mara" 0 times, or the reviewer's record names Latin letters as the choice | `writer-localizer` | Fluent reader: the form of each name |
| SH-44 | Small Hours | The foot of each screen shows the version the player is running. | `AUDIT-first-minute-and-words.md` SH-F1 | Three languages, on all 13 screens: the version in the footer equals the version of the build's folder and manifest | `writer-localizer` | Nothing |

Order: the words standing between a newcomer and the first action, first; then labels that mislead during play; then the language choice; then text outside play.

## Look

Owning role: `game-artist`, from the owner's pick of 18 December 2026 in [`LOOK.md`](LOOK.md): `small-hours-c`, `keepers-frame-a`, `thirteenth-bell-b`, `toms-notebook-b`. Each card builds its game's picked option and holds what the section "The owner's pick" of `LOOK.md` names for it.

| Card | Game | What the player gets | Findings it repairs | Check that proves the repair | Owner | What a person must still judge |
|---|---|---|---|---|---|---|
| SH-45 | Small Hours | The game wears the look `small-hours-c` Shadow Screen. | None: rests on `LOOK.md` and the owner's direction in `PLAN.md` | The measures of card A-4 of `docs/knowledge/art-direction.md` on every screen of the route, at 390 × 844, 844 × 390 and 1280 × 800, three languages: functional text at 14 CSS px or more, touch targets at 44 × 44 CSS px or more, text contrast at 4.5 to 1 or more | `game-artist` | The owner's eye |
| KF-50 | Keeper's Frame | The game wears the look `keepers-frame-a` Daymark. | None: rests on `LOOK.md` and the owner's direction in `PLAN.md` | The measures of card A-4, as for SH-45 | `game-artist` | The owner's eye |
| TB-46 | The Thirteenth Bell | Contrast wears the look `thirteenth-bell-b` Leaded Glass; Original keeps its present look. | None: rests on `LOOK.md` and the owner's direction in `PLAN.md` | The measures of card A-4, as for SH-45, on the Contrast route | `game-artist` | The owner's eye |
| TN-29 | Tom's Notebook | The game wears the look `toms-notebook-b` Overprint. | None: rests on `LOOK.md` and the owner's direction in `PLAN.md` | The measures of card A-4, as for SH-45 | `game-artist` | The owner's eye |

Order: the order of the games in `PLAN.md`; no measurement ranks one look above another.

## State of each card

State on 20 December 2026. Evidence class of every state: automated demo QA in Chromium on emulated sizes; what a person must still judge stays as each card's row above says. Each development version is built from the head of its game branch, which holds every commit named for that game:

| Game | Game branch | Development version | Source commit |
|---|---|---|---|
| Small Hours | `memorable-moments-game` | 0.4.0 | `d62ba5d834881a25d65288211c339718b98559ab` |
| Keeper's Frame | `vivid-2.5d-photo-game` | 0.4.0 | `3cf08c73df2678de3935505f13e9a33b477fc931` |
| The Thirteenth Bell | `the-thirteenth-bell` | 0.5.0 | `0c14ba487a6d3156713216a7fb8f54ec6a4f7a9b` |
| Tom's Notebook | `toms_notebook` | 0.3.0 | `66217f87e9e91392f721a591acef9d8b53e21f72` |

| Card | Game | State | Game branch commits that hold the repair |
|---|---|---|---|
| SH-32 | Small Hours | Done | `e84a8cb` |
| SH-33 | Small Hours | Done | `b311fac` |
| SH-34 | Small Hours | Done | `8df3109` |
| SH-35 | Small Hours | Done | `136e0ab` |
| SH-36 | Small Hours | Done | `bec5aa0` |
| SH-37 | Small Hours | Done | `81054df` |
| SH-38 | Small Hours | Done | `3faeb77` |
| SH-39 | Small Hours | Done | `3bfd631`, `1b07d91` |
| SH-40 | Small Hours | Done | `6e3dd3e` |
| SH-41 | Small Hours | Done | `05160fa` |
| SH-42 | Small Hours | Done | `8aab618` |
| SH-43 | Small Hours | Done | `c0215fa`, `3461ec1` |
| SH-44 | Small Hours | Done | `d62ba5d` |
| SH-45 | Small Hours | Done | `b14e386`, `96dad3d`, `e0966f5` |
| KF-39 | Keeper's Frame | Done | `052ddc8` |
| KF-40 | Keeper's Frame | Done | `1e02bf1` |
| KF-41 | Keeper's Frame | Done | `df980bc` |
| KF-42 | Keeper's Frame | Done | `0255a47`, `1bf52bd` |
| KF-43 | Keeper's Frame | Done | `fd6321f` |
| KF-44 | Keeper's Frame | Done | `8982cfb` |
| KF-45 | Keeper's Frame | Done | `5a5c526` |
| KF-46 | Keeper's Frame | Done | `7ec1fa3` |
| KF-47 | Keeper's Frame | Done | `b11c32c` |
| KF-48 | Keeper's Frame | Repaired in part: in headless Chromium with software WebGL the longest frame gap after opening Iona went from 233 and 267 ms to between 50 and 150 ms; the check asserts 200 ms and no "GPU stall" warning. The 50 ms target stays open for a physical GPU | `a8db95f` |
| KF-49 | Keeper's Frame | Open: waits on a fluent reader's choice of the form of the names Iona and Mara | None |
| KF-50 | Keeper's Frame | Done | `b42f9b6`, `eb2ad33`, `78b8c07` |
| TB-31 | The Thirteenth Bell | Done | `e98e883` |
| TB-32 | The Thirteenth Bell | Done | `d81bc36` |
| TB-33 | The Thirteenth Bell | Done | `fab273e` |
| TB-34 | The Thirteenth Bell | Done | `d2a064e` |
| TB-35 | The Thirteenth Bell | Done | `4d3a6a4` |
| TB-36 | The Thirteenth Bell | Done | `dbe84a6` |
| TB-37 | The Thirteenth Bell | Done | `069e060` |
| TB-38 | The Thirteenth Bell | Done | `de4c0c0` |
| TB-39 | The Thirteenth Bell | Done | `11b73d3` |
| TB-40 | The Thirteenth Bell | Done | `659da57`, `df66f15`, `9eb9afb` |
| TB-41 | The Thirteenth Bell | Done | `49176b0` |
| TB-42 | The Thirteenth Bell | Done | `e684723` |
| TB-43 | The Thirteenth Bell | Done | `ef458a9` |
| TB-44 | The Thirteenth Bell | Done | `6c0b2fa` |
| TB-45 | The Thirteenth Bell | Done | `74b1a76` |
| TB-46 | The Thirteenth Bell | Done | `1b8ba07`, `d3d2f44`, `63b2b7b` |
| TN-20 | Tom's Notebook | Done | `64671da` |
| TN-21 | Tom's Notebook | Done | `9103a13` |
| TN-22 | Tom's Notebook | Done | `5ad41ac` |
| TN-23 | Tom's Notebook | Done | `a9dd8e3` |
| TN-24 | Tom's Notebook | Done | `27a5c3f`, `30ff5a6` |
| TN-25 | Tom's Notebook | Done | `e650ccc` |
| TN-26 | Tom's Notebook | Done | `8459b2c` |
| TN-27 | Tom's Notebook | Done | `e2a596a` |
| TN-28 | Tom's Notebook | Done | `cf91c79` |
| TN-29 | Tom's Notebook | Done | `dd27d6a`, `eda432a`, `e3fcd2a` |

## Findings without a card

| Finding | Reason |
|---|---|
| `AUDIT-touch-frames-and-motion.md` Small Hours 3 | It records that reduced motion already removes all CSS motion. |
| `AUDIT-touch-frames-and-motion.md` Keeper's Frame 8 | It records that reduced motion is already honoured by CSS and by the game's own setting. |
| `AUDIT-touch-frames-and-motion.md` Bell 5 | It records that reduced motion already removes all CSS motion and is read from script. |
| `AUDIT-touch-frames-and-motion.md` Notebook 3 | It records that touch drawing already stays on the page on every size and language. |

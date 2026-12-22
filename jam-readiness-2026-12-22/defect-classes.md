# Defect classes of the polish sprint and what the game starter does about each

Read on 22 December 2026 at `origin/main` = `d91dcb8c643caf3ea6a00a4cc2e07d9cb2c74bca`. Evidence class of every measurement here: automated demo QA by an agent in headless Chromium (Playwright 1.63.0). No person played, listened or looked.

## Sources and short names

| Short name | Source at `origin/main` |
|---|---|
| `SH-F2`, `TB-F8` … | `docs/polish-sprint-2026-12-16/AUDIT-first-minute-and-words.md`, 22 findings |
| `FB SH 1`, `FB TN 4` … | `docs/polish-sprint-2026-12-16/AUDIT-feedback-and-sound.md`, 24 findings (game, number) |
| `TM KF 2`, `TM TB 4` … | `docs/polish-sprint-2026-12-16/AUDIT-touch-frames-and-motion.md`, 21 findings (game, number) |
| Card ids | `docs/polish-sprint-2026-12-16/CARDS.md`; commits from its table "State of each card" (lines 131 to 184), their messages read with `git log -1 <commit>` |
| `starter:` | `templates/game-starter/` |
| Suites of the games | `<topic>-browser.mjs` in `memorable-moments-game/tests/`, `vivid-2.5d-photo-game/play/test/`, `tests/` of `the-thirteenth-bell`, `game/tests/` of `toms_notebook`; topics `first-minute`, `feedback`, `sound`, `touch`, `words`, `look` exist on all four branches (`git ls-tree`) |

What was run on a checkout of `origin/main` in `templates/game-starter/`:

| Id | Command | Record |
|---|---|---|
| R1 | `npm test` | 21 pass, 0 fail |
| R2 | `npm run test:browser` | 48 lines "ok", 2 min 53 s; `.scratch/jam-readiness/defect-classes-starter-suite.txt` |
| R3 | `node defect-classes-probe.mjs <starter> starter` | `.scratch/jam-readiness/defect-classes-probe-starter.txt` |
| R4 | `node defect-classes-probe-second.mjs <starter>` | `.scratch/jam-readiness/defect-classes-probe-second.txt` |
| R5 | `node defect-classes-contrast.mjs <starter>` | arithmetic on the colour values of `starter:src/art.js`, values quoted in part 3 |
| R6 | the probe of R3 on `origin/with-interest` (`c86d37a`), the one game built from the starter so far | `.scratch/jam-readiness/defect-classes-probe-with-interest.txt` |

## 1. The classes

Count check: 22 + 24 + 21 = 67 findings. Each finding stands in one class: 63 in the sixteen classes, 4 record something that works (`TM SH 3`, `TM KF 8`, `TM TB 5`, `TM TN 3`; `CARDS.md` lines 186 to 193). The grouping is my own judgment. Where a finding also touches a second class, the table says so.

| Class | What the player meets | Games | Findings | Members |
|---|---|---|---|---|
| D1 | The button or thing to press next is outside the screen | 4 | 10 | `SH-F2` `SH-F3` `KF-F2` `KF-F3` `TB-F2` `TB-F3` `TB-F4` `TN-F1` `FB SH 4` `FB TN 4` |
| D2 | The text and the buttons are too small for a phone | 4 | 9 | `TM SH 1` `TM SH 2` `TM KF 1` `TM KF 3` `TM TB 1` `TM TB 2` `TM TB 3` `TM TN 1` `TM TN 2` |
| D3 | Something important happens and the picture barely moves, or a disaster looks like an ordinary event | 4 | 5 | `FB SH 3` `FB KF 4` `FB TB 3` `FB TB 4` `FB TN 3` |
| D4 | The game is silent | 4 | 4 | `FB SH 7` `FB KF 6` `FB TB 6` `FB TN 5` |
| D5 | A player who listens or uses only the keyboard hears a result twice, hears nothing, hears an old one, or loses the place | 3 (4 with `FB TB 1` and `FB TB 3` as second class) | 6 | `FB SH 5` `FB SH 6` `FB KF 3` `FB KF 5` `FB TN 1` `FB TN 2` (`FB TN 2` is also visible to everyone) |
| D6 | A press gets no answer: a greyed button, a refused move, a button that only shifts focus | 3 | 4 | `FB SH 1` `FB KF 1` `FB TB 2` `FB TB 5` |
| D7 | What the player chose, or what is still missing, shows as a colour or border and never in words | 3 | 4 | `FB SH 2` `FB KF 2` `FB TB 1` `TB-F8` |
| D8 | The opening does not say whom to help, what to do or what is offered | 3 | 3 | `SH-F4` `KF-F1` `TB-F1` |
| D9 | The words on screen are wrong or unfinished: an old version number, "1 marks", names in Latin letters | 3 | 3 | `SH-F1` `KF-F4` `TN-F3` |
| D10 | One word for two things, two words for one thing, a label that says nothing about its effect | 2 | 4 | `SH-F6` `TB-F5` `TB-F6` `TB-F7` |
| D11 | A finger cannot do or read what a mouse or a key can | 2 | 3 | `TM KF 2` `TM KF 4` `TM TB 4` |
| D12 | The language can be chosen on one screen only, or is forgotten after a reload | 2 | 2 | `SH-F5` `TN-F2` |
| D13 | The game stalls when it opens, or logs an error on load | 2 | 2 | `TM KF 7` `TM SH 4` |
| D14 | Turning the phone throws an error or loses the place | 1 | 2 | `TM KF 5` `TM KF 6` |
| D15 | There is no way back to a fresh start | 1 | 1 | `TN-F4` |
| D16 | A movement repeats without end after the result | 1 | 1 | `TM TN 4` |

## 2. Per class: examples, check, repair pattern

| Class | Two examples | The check that catches it | Repair pattern of the cards |
|---|---|---|---|
| D1 | `TB-F2`: "Begin Original run" at y=872 on an 844 px phone. `TN-F1`: "Release water" at y=949 on an 800 px desktop. | `first-minute-browser.mjs`: after real taps, the bottom of the next control is at or above the viewport height, at 390 × 844 and 1280 × 800, three languages | The forward button sticks to the bottom of the visible area (TB-31 `e98e883`, TB-32 `d81bc36`, SH-32 `e84a8cb`); the order of the screen changes so that scene, instruction and button stand together (SH-33 `b311fac`, KF-39 `052ddc8`); less height for headings (TN-20 `64671da`) |
| D2 | `TM SH 1`: 76 % of text under 14 px, smallest 6 px. `TM KF 3`: motion checkboxes 24 px. | `touch-browser.mjs`: on every screen of the route, functional text at 14 CSS px or more, controls at 44 or more, overflow 0 | Size floors on phone widths for functional text; decorative labels keep their size (SH-40 `6e3dd3e`, KF-45 `5a5c526`, TB-41 `49176b0`, TN-25 `e650ccc`) |
| D3 | `FB TB 3`: Fracture 4 plays the same 800 ms `chimeWave` as any bell. `FB KF 4`: failed signals draw one frame, success draws for 513 ms. | `feedback-browser.mjs`: each named outcome starts an animation within 300 ms, the disaster's animation has a different name, and with `reduce` 0 animations and the same text | One motion of its own per outcome, 180 to 800 ms, with a sentence for reduced motion (TB-35 `4d3a6a4`, KF-41 `df980bc`, SH-36 `bec5aa0`, TB-37 `069e060`, TN-22 `5ad41ac`) |
| D4 | `FB TB 6`: 0 audio contexts in a game about bells. `FB TN 5`: no sound for stroke, test or page. | `sound-browser.mjs`: counts started audio sources per event of a written event list; 0 before a gesture; 0 while muted; the mute choice survives a reload; same-frame bursts raise no page error | A table event → sound in one file on Tone.js 15.1.22, loaded at the first gesture, a mute control kept in storage (TB-40 `659da57`, TN-24 `27a5c3f`, KF-44 `8982cfb`, SH-39 `3bfd631`); a noise source starts strictly after its last start (SH-39 `1b07d91`, TN-24 `30ff5a6`) |
| D5 | `FB SH 5`: the result line is rebuilt on each move. `FB TN 1`: each result stands in two live regions. | `feedback-browser.mjs`: the live region is the same element before and after, its text changes, the sentence stands in exactly one region, focus never rests on `body` | One live region that stays in the page and changes its text (SH-38 `3faeb77`, KF-43 `fd6321f`, TN-23 `a9dd8e3`) |
| D6 | `FB SH 1`: "Add" with a blank name gives no change in 1.8 s. `FB TB 2`: "Revise this plan" changes nothing visible. | `feedback-browser.mjs`: a forced press on each refused control writes a sentence into a status region within 300 ms | The control stays pressable (`aria-disabled`) and the press names the missing step (SH-35 `136e0ab`, TB-38 `de4c0c0`); a move to the same place answers too (KF-42 `0255a47`); the button does what its label says (TB-39 `11b73d3`) |
| D7 | `FB TB 1`: a chosen bond changes only a CSS class. `TB-F8`: the losing ending names no missing memory. | `feedback-browser.mjs`: within 300 ms visible text names the choice; the ending names each missing item | A line "Chosen: …" (SH-37 `81054df`, TB-38 `de4c0c0`, KF-42 `0255a47`); "Anchored" or "Still missing" as text (TB-36 `dbe84a6`) |
| D8 | `SH-F4`: the opening promises a bridge, and the next screen offers none. `TB-F1`: the Original dialog names no person and no place. | `first-minute-browser.mjs`: the opening's uncovered text holds the objective and one place; each thing it names is found on the next screen | One sentence with whom, what and where first, built from the names the next screen shows (TB-34 `d2a064e`, SH-34 `8df3109`, KF-40 `1e02bf1`) |
| D9 | `SH-F1`: build 0.3.1 prints 0.3.0. `TN-F3`: "1 marks". | `words-browser.mjs`: the shown version equals the build's version on every screen; counters at 1 and 2; the audit's list `latinOnly` for ja and zh-Hans | The version comes from one constant (SH-44 `d62ba5d`); singular and plural forms (TN-27 `e2a596a`); names wait for a fluent reader (KF-49, open) |
| D10 | `TB-F5`: "forecast", "predict" and "prediction" for one thing, 135 words and ten game terms in the first dialog. `SH-F6`: the start button and step 03 share one label. | `words-browser.mjs`: word limit for the opening (70 en words, 200 ja, 150 zh-Hans characters, card TB-43), at most 4 game terms, one name per thing, no shared label | Short dialog, one name per thing, the label states the effect (TB-43 `ef458a9`, TB-44 `6c0b2fa`, TB-45 `74b1a76`, SH-42 `8aab618`) |
| D11 | `TM KF 2`: dragging a piece scrolls the page 69 to 74 px. `TM TB 4`: a hint exists only in a `title` attribute. | `touch-browser.mjs`: a drag moves the piece with page scroll 0 and 0 `pointercancel`; every `title` text also stands in visible text | The piece takes the touch itself, a second tap puts it down (KF-46 `7ec1fa3`); the hint becomes visible text (TB-42 `e684723`) |
| D12 | `SH-F5`: no language control during play. `TN-F2`: the choice is gone after a reload. | `words-browser.mjs`: `?lang=` works, one control on every screen, a change keeps the state, a reload keeps the language | One control in the header of every screen, the same state drawn again (SH-43 `c0215fa`, `3461ec1`); stored with the player's consent (TN-28 `cf91c79`) |
| D13 | `TM KF 7`: a 150 ms gap after the tap on a story. `TM SH 4`: 404 for `favicon.ico`. | `touch-browser.mjs`: longest frame gap in the 2 s after the tap (asserted at 200 ms, target 50 ms open for a physical GPU), 0 console errors | Prepare images and shaders before the scene is shown (KF-48 `a8db95f`, repaired in part); declare an icon (SH-41 `05160fa`) |
| D14 | `TM KF 5`: ResizeObserver error at rotation. `TM KF 6`: the page jumps 700 px. | `touch-browser.mjs`: rotate both ways, 0 `error` events, the focused control is in the viewport | Bring the focused control back into view after a resize (KF-47 `b11c32c`) |
| D15 | `TN-F4`: a fresh start takes a reload, and with a saved garden also "Forget". One finding in the class. | `first-minute-browser.mjs`: from the last screen at most 2 inputs to the opening state, no reload | A restart control on the last screen (TN-21 `9103a13`) |
| D16 | `TM TN 4`: `flow` repeats until the page turns. One finding in the class. | `touch-browser.mjs`: 4 s after the result 0 animations run | Two passes, then rest (TN-26 `8459b2c`) |

## 3. The starter's sample game against each class

"Guarded" means that a test of the starter stops when the defect enters. Line numbers are those of the files at `origin/main`.

| Class | Verdict | What decides it |
|---|---|---|
| D1 | **Free by construction, guarded for four screens.** | `src/main.js:33` `scale: { mode: Phaser.Scale.FIT … }` shows the whole world, and `tests/browser.mjs:251-273` `assertLayout` stops when the canvas leaves the viewport or a text or target leaves the world. R2: passes on title, play, pause and result in three languages and both modes. Two holes: `checkLayout` (`tests/browser.mjs:288-335`) walks these four scenes by name, so a new scene enters only by hand; `measureLayout` (`:209`, `:222`) reads `scene.children.list`, so text inside a Phaser `Container` is skipped (read in the code, no run). |
| D2 | **Free at 844 × 390, guarded at that one phone size; below the floors on a lower one.** | `SMALLEST_TEXT_CSS_PIXELS = 14`, `SMALLEST_TARGET_CSS_PIXELS = 44` (`tests/browser.mjs:19-20`). R3, smallest text / target in CSS px: 844 × 390 15.2 / 47.7; 740 × 360 14 / 44; **844 × 340 13.2 / 41.6; 568 × 320 12.4 / 39**. Inference: a phone browser's own bars take the height down to such values. Upright phones get the turn hint (`:1184-1229`). |
| D2, contrast | **Static text is above the floor of card A-4; no test reads contrast.** | R5: `main` 16.8, `accent` 13.2, `dim` 7.3, `danger` 5.2, mode buttons 13.2 and 12.4 to 1. Below 4.5: the blinking start prompt at its lowest point 2.9; the HUD of a player who is out 2.9; the hint while a shade passes under it 1.5; a score number over a mote 1.0. The hint (`play-scene.js:98-101`) and the score numbers (`:338`) have no ground of their own, against cards A-12 and A-18. |
| D3 | **Partly has it.** | Each pickup, dash and smash has a burst; pickup and smash add a number. The loss of the last life uses the same shake, flash and `playSound('hurt')` as any hit; the line that differs is `if (outcome === 'out') { … disableBody(true, true) }` (`play-scene.js:322-333`). Time up and caught share one ending: `playSound('over')` (`:383`). With default motion the suite asserts the dash alone (`tests/browser.mjs:620-625`); smash, hit, out and the end have no such check. |
| D4 | **Sample is free of it; a silent new event passes all checks.** | `sounds.js:59-84` holds seven sounds; the mute control stands on all four screens and is tested. No test counts audio sources (`git grep AudioScheduled` in `templates/game-starter`: 0). R3: 2 sources (an oscillator and a constant source) start on load ahead of any gesture; 2 sources start in 1 s while muted, because mute sits on the destination (`sounds.js:114-118`). The sound suites of the four games ask for 0 in both cases, so they need a change here. R3: the mute choice is lost after a reload. |
| D4, same-frame defect | **Has it, in two-player mode.** | `whoosh` is a `Tone.NoiseSynth` (`sounds.js:36-40`), against the file's own comment on `PolySynth` (`:5`). Both players dashing at once raises the page error "Start time must be strictly greater than previous start time". R4: **30 page errors in 48 simultaneous presses of Space and Enter by real key events**. The round goes on (R3). `play-scene.js:256-257` calls the sound ahead of `this.burst`, so that player's burst and whoosh are lost (read in the code). `assertOwnDashKeys` (`tests/browser.mjs:451-462`) presses the two keys in turn, so R2 stays green. Two sprint repairs already hold the pattern (`1b07d91`, `30ff5a6`). |
| D5 | **Has it by construction.** | All play text is drawn on the canvas. R3: `ariaSnapshot()` during play returns an empty string, 0 focusable elements, one live region (`#turn-hint`, `index.html:25`). The controls text in `aria-label` of `<div id="game">` (`index.html:24`) is English in every language. Keyboard play is complete and tested. |
| D6 | **Has it.** | `if (next === null) return;` (`play-scene.js:246`): a dash during the 0.7 s cooldown gives no sound, text or picture, and the cooldown is shown nowhere. R3: second press, dash count, hint and object count unchanged. With Interest added its own answer (`refusedNoShade`, `refusedOnLoan` in its `src/locales.js:17-18`, sound `refuse`). |
| D7 | **Mostly free; left to each game.** | Roles differ by shape (`art.js:4`), the ending names the winner, a tie, the reason and the mode (tested, `tests/browser.mjs:761-775`). The chosen mode button differs by colour alone (`title-scene.js:86-91`); the controls text below changes with it. A player who is out gets a dimmed HUD and no word (`play-scene.js:368`). |
| D8 | **Partly has it; left to each game.** | R3, en title: "Gather the light. Dash through the dark." and the controls. Neither the 30 seconds, the three lives nor, for two players, whether they play against each other is stated. The hint "Dash THROUGH a shade to break it" appears only after a move; R3: a player who dashes first never sees it (`play-scene.js:249` hides the hint). One hint serves both players, so one player's action changes or removes it for the other (`:219-222`, `:249`). No test reads the opening for goal or stake. |
| D9 | **Free by construction for version and missing text; the rest is left to each game.** | `v${__GAME_VERSION__}` comes from `package.json` (`vite.config.js:7`, `title-scene.js:44`); `t()` throws on a missing key (`i18n.js:30-35`); `locales.test.mjs` compares keys and placeholders. Counters are written as label and value, so no plural arises. No test looks for Latin text in ja and zh-Hans ("SPARK" stands in all three). |
| D10 | **Left to each game.** | R3, title words: en 39 and 53 (one and two players), ja 102 and 128, zh-Hans 82 and 106 characters: inside the limits of TB-43. The sample names one thing twice: "the light" in `tagline`, "motes" in `hintMove` and `result` (`locales.js:11,21,31`). No test counts words or compares names. |
| D11 | **Free by construction, guarded.** | `body { touch-action: none; … }` (`index.html:10`), pause and mute controls for touch, 0 `title` attributes (R3), touch play of a full round for one player and the two-player gestures (R2). Known and open: a tap inside a frame gives no keyboard focus (`README.md:87`). |
| D12 | **Has it.** | `caches: []` (`i18n.js:22`) and the control on the title screen only. R3: ja chosen, reload, en again; L during play, pause and result changes nothing. `?lang=` works. |
| D13 | **Console and network guarded; frame gaps unmeasured.** | `watch` stops on page error, console error, failed request and status 400 or more (`tests/browser.mjs:59-67`); `<link rel="icon" href="data:,">` (`index.html:7`). R4: longest gap after the start press 192 ms, and 213 ms with the instruments already created, so the sound setup is not its cause (headless software rendering; cause unknown). |
| D14 | **Free by construction, guarded during play.** | `followOrientation` (`main.js:48-60`) pauses and resumes; tested in three languages (`tests/browser.mjs:1196-1226`). Rotation on the title, pause and result screens has no check. |
| D15 | **Has it.** | The next round takes 1 input, and no path leads back to the title: `scene.start('title')` occurs once, in `boot-scene.js:11`. R3: L, Escape, Backspace and P on the result screen leave it as it is. The next visitor who wants two players or another language needs a reload. |
| D16 | **Has a small form of it.** | The prompt "Press Space …" blinks without end on the title and result screens (`title-scene.js:32`, `over-scene.js:43`, `repeat: -1`). In play nothing repeats. |
| Reduced motion (the 4 records of what works) | **Free, guarded.** | `prefersReducedMotion()` in one place, asserted frame by frame (`tests/browser.mjs:927-1010`). |

What the one game built from the starter shows (R6): With Interest was scaffolded on an earlier starter (`935114f`). At 844 × 390 its smallest title text is 9.7 CSS px and its pause control 10.8 CSS px; it has no mute control on screen and no turn hint. It shares D5, D12 and D15 with the starter. A repair of the starter does not reach a game that has already been scaffolded.

## 4. What the starter does not guard against today, by number of games

| Order | Class | Games | What is missing in the starter |
|---|---|---|---|
| 1 | D4 | 4 | A check that each event of the game starts a sound, and that two events in one frame raise no error (the sample fails the second one) |
| 2 | D3 | 4 | A check that each outcome moves on screen, and that the loss of a player and the end differ from an ordinary hit |
| 3 | D1, in part | 4 | New scenes and text inside containers are outside the layout check |
| 4 | D2, in part | 4 | Contrast; phone heights under 360 px |
| 5 | D6 | 3 | An answer to a refused press, and its check |
| 6 | D7 | 3 | Words for a choice and for being out, and their check |
| 7 | D8 | 3 | Goal, stake and end condition on the opening screen; a hint per player |
| 8 | D5 | 3 | Any text outside the canvas during play |
| 9 | D9, in part | 3 | Latin text and plurals in the three languages |
| 10 | D10 | 2 | Word limit and one name per thing |
| 11 | D12 | 2 | The language and the mute choice after a reload; a control outside the title |
| 12 | D13, in part | 2 | Frame gaps |
| 13 | D15 | 1 | A way from the result back to the title |
| 14 | D16 | 1 | Rest after the result with default motion |

Guarded today: D11, D14 during play, the console part of D13, reduced motion, and the parts of D1, D2 and D9 named in part 3. Inside one count of games the order follows how early the player meets the defect, by my judgment.

## What this means for the starter and the routines

1. Gap, a defect to repair: two players dashing together raise a page error, 30 times in 48 presses; it would also stop the browser suite at random moments (part 3, D4 same-frame).
2. Asset: two-player mode, turn hint and touch halves are already in `origin/main` (`c8115e0`; `CLAUDE.md:110` there says so) and pass (R2). The checkout of `with-interest` still carries the older `CLAUDE.md` text that calls them future work.
3. Gap: no way back to the title and no stored language or mute, which a booth with changing visitors meets every round (D15, D12).
4. Gap: a refused press is silent and the cooldown unseen; With Interest had to build its own answer (D6).
5. Gap: the sample hides its teaching line from a player who dashes first, and two players share one hint (D8).
6. Gap: the engineer's rule "every player action produces a sound, a visible response" (`.claude/agents/gameplay-engineer.md:33`) has no check; an event list in the game that the suite walks would cover D3, D4 and D6 together.
7. Asset: each game's `sound-browser`, `feedback-browser` and `words-browser` suites hold working checks for these classes; the source counts need a change, since the starter's Tone.js starts sources on load and while muted (D4).
8. Gap: contrast and lower phone heights are unread by any test; 844 × 340 is under both size floors (D2).
9. Gap: `/playtest` and `playtester` carry no list of these classes; part 1 can serve as that list for a new game's cold play and final check.
10. Low return for a jam entry, by my judgment: D5 needs a text layer beside the canvas; the owner may decide it stays open.

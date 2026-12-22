# Map of the game starter

Ref: `origin/main` at `d91dcb8`, folder `templates/game-starter/` (called `S/` below). Paths such as `play-scene.js:148` mean `S/src/scenes/play-scene.js` line 148 at that commit. "Ran" marks a command run on 22 December 2026 in a detached checkout, Node 22.23.5, npm 10.9.9, 4 processor cores, headless Chromium of Playwright 1.63.0. Other agents used the same machine during the runs; the load average is given where it matters. "Inferred" marks a conclusion from reading alone. All play is automated demo QA.

Probe scripts and logs: `.scratch/jam-readiness/starter-probes/`. Commands named `probe <part>` are `node starter-probe.mjs <part>` run inside the starter folder.

## 1. Files and scripts

25 files, 4052 lines (`find . -type f | xargs wc -l`).

| File | Lines | Role |
|---|---|---|
| `package.json` | 24 | Pinned versions: phaser 4.2.1, tone 15.1.22, i18next 27.2.10, i18next-browser-languagedetector 8.3.1; dev: vite 8.4.1, playwright 1.63.0 |
| `package-lock.json` | 975 | Lock file; carries the name `game-starter` on lines 2 and 8 until the next `npm install` |
| `vite.config.js` | 9 | `base: './'`, `__GAME_VERSION__` from `package.json` |
| `index.html` | 29 | Page, CSS, `#game` with its aria-label, `#turn-hint`, `noscript` |
| `README.md` / `DESIGN.md` | 87 / 46 | Starter manual / design record to fill in |
| `src/main.js` | 64 | Phaser config, URL switches `lang`, `seed`, `debug`, turn hint, `window.game` |
| `src/modes.js` | 9 | `MODE_PLAYER_COUNTS`, `OFFERED_MODES`, `MODE_LABEL_KEYS` |
| `src/controls.js` | 92 | `onKeyPress`, `onCodePress`, `trackHeldCodes`, `DUO_KEYS`, `makeTouchTarget`, `addMuteControl` |
| `src/rules.js` | 174 | Pure round rules, a new round object per change |
| `src/tuning.js` | 29 | Every number |
| `src/art.js` | 135 | Palette, `PLAYER_LOOKS`, `SIZES`, `textStyle`, all textures drawn with Phaser Graphics |
| `src/sounds.js` | 118 | Tone.js instruments, sounds by name, music, mute |
| `src/i18n.js` / `src/locales.js` | 50 / 101 | Language setup and `t()` / 27 text keys in en, ja, zh-Hans |
| `src/motion.js` | 4 | `prefersReducedMotion()` |
| `src/scenes/boot-scene.js` | 13 | Textures, then title |
| `src/scenes/title-scene.js` | 110 | Title, mode choice, language, start |
| `src/scenes/play-scene.js` | 387 | The round: input, HUD, effects, sample game |
| `src/scenes/pause-scene.js` | 37 | Pause overlay |
| `src/scenes/over-scene.js` | 62 | Result and restart |
| `tests/rules.test.mjs` | 193 | 15 unit tests |
| `tests/i18n.test.mjs` / `tests/locales.test.mjs` | 46 / 23 | 4 / 2 unit tests |
| `tests/browser.mjs` | 1235 | Browser suite, one program |

| Script | Runs |
|---|---|
| `dev` | `vite --host 127.0.0.1 --port 8200` |
| `build` / `preview` | `vite build` / `vite preview --host 127.0.0.1 --port 8201` |
| `test` / `test:browser` | `node --test tests/*.test.mjs` / `node tests/browser.mjs` |
| `check` | `npm test && npm run build && npm run test:browser` |

`dev` and `preview` bind to 127.0.0.1, so a phone or tablet on the same network cannot open them (inferred from the flags).

## 2. Install, check, build, network

| Step | Seconds | Result | Source |
|---|---|---|---|
| `npm install` | 3.9 | 28 packages, `node_modules` 230 MB, 0 vulnerabilities; package cache state unknown | ran |
| `npm test` | 0.18 | 21 tests pass | ran |
| `npm run build` | 0.8 | 954 modules | ran |
| `npm run check`, run A, both modes | 159.5 | **Failed** after 27 browser checks: `page.waitForFunction: Timeout 50000ms exceeded`, `playTieRound` (`tests/browser.mjs:918`) | ran, load average about 11 |
| Same checks inside `export-development.sh`, run B | 164.2 with export | 48 browser checks pass | ran, load average 9 to 12 |
| `node tests/browser.mjs`, runs C and D | 133 and 138 | 48 and 48 pass | ran, load average 3 to 8 |
| `npm run check` with `OFFERED_MODES = ['duo']` | 158.7 | 43 browser checks pass | ran in a private clone, load average 4 to 7 |

- One of four runs with both modes failed, at the step that opens nine pages at once (`tests/browser.mjs:1021-1024`: eight layout pages and the tie round). The clock of a round is Phaser's smoothed frame time (`play-scene.js:211`), so a round lasts longer in real time when frames are late. The link between the machine load and this failure is inferred. `docs/knowledge/team-craft.md:14` (T-6) already says that bots in real time run one round at a time.
- The suite has no filter: every change is checked by the whole run of more than two minutes.

`dist/`: `index.html` 1,126 bytes; `assets/index-DyyTKyvk.js` 1,705,887 bytes (443,093 with gzip). Two files, 1,707,013 bytes.

Network (`probe network`): three requests from load to title: the page, the one script, and a `blob:` worker made by the page itself. After load the browser context was set offline: language switch, a two-player round and the result screen worked, with 0 further requests and 0 errors.

- **From another host: none.** No font, script or asset. The other hosts named in the bundle are texts: two w3.org namespaces, phaser.io (console banner), a github.com link in a Tone.js message (`grep -oE 'https?://…' dist/assets/*.js`). Fonts are the machine's own (`art.js:35`, `index.html:16`).
- **Opened by double click the game does not start.** `probe file`: on `file://…/dist/index.html` the script is refused ("blocked by CORS policy", module script from origin `null`); `window.game` is the `<div id="game">`. A zip handed to a judge needs a web server or a build in another form.

## 3. Inputs

### Keyboard

| Screen | Codes | Action | Quote |
|---|---|---|---|
| Title | Digit1, Digit2 | Choose mode | `const MODE_KEYS = ['ONE', 'TWO'];` (`title-scene.js:12`) |
| Title | Space, Enter | Start | `onKeyPress(this, 'SPACE', () => this.startRound());` (67-68) |
| Title | KeyL | Next language | line 66 |
| Every screen | KeyM | Mute | `controls.js:90` |
| Play / Pause | KeyP | Pause / resume | `play-scene.js:144`, `pause-scene.js:26` |
| Play, 1 player | Arrows and W A S D; Space | Steer; dash | `createCursorKeys()`, `addKeys('W,A,S,D')`, `onKeyPress(this, 'SPACE', …)` (136-139) |
| Play, 2 players | see below | | `controls.js:36-39` |
| Result | Space, Enter (after 0.6 s) | Next round | `over-scene.js:54-55` |

```js
export const DUO_KEYS = [
  { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', dash: 'Space' },
  { up: 'ArrowUp', left: 'ArrowLeft', down: 'ArrowDown', right: 'ArrowRight', dash: 'Enter' },
];
```

Only the two-player steering and dash keys use `KeyboardEvent.code`. Every other key goes through Phaser's `keydown-<NAME>` events, which use `keyCode`, the character. Escape does nothing on any screen (grep; `probe idle` on the result screen). Playing with full keyboards of real hardware, up to six keys at once, is unmeasured; the suite asserts two keys held at once.

### Pointer and touch

`activePointers: 4` and `preventDefaultDown: false` (`main.js:39`). One player: the whole screen. Two players: `pointer.worldX < TUNING.view.width / 2 ? 0 : 1` (`play-scene.js:159`). The player's first pointer steers toward its position; a second pointer dashes; a tap of at most 250 ms and 24 px dashes toward its position (`play-scene.js:157-177`, `tuning.js:28`). With one mouse, only one player can steer.

### Gamepad

| Screen | Read | Quote |
|---|---|---|
| Title | Any button of any pad starts | `this.input.gamepad.on('down', () => this.startRound());` (`title-scene.js:73`) |
| Play | Left stick, dead zone 0.25 | `const pad = this.input.gamepad.getPad(index);` … `move.add(pad.leftStick)` (`play-scene.js:182-183`) |
| Play | Button 0 dashes | `const index = this.state.players.length === 1 ? 0 : pad.index;` / `if (button.index === 0 && index < this.state.players.length) this.dash(index);` (150-151) |
| Result | Any button of any pad starts the next round | `over-scene.js:60` |
| Pause | Nothing | grep `gamepad` in `src/` |

What a pad cannot do: use the D-pad, choose the mode, change the language, mute, pause, resume. With the default `OFFERED_MODES` two people with pads get a one-player round unless somebody uses the keyboard, mouse or a finger first. A pad belongs to a player by its browser index, so when one pad has index 1 or higher its owner is player 2, or nobody in one-player steering (inferred from `getPad`). One pad together with one keyboard user works, with the pad as player 1 and the arrow keys as player 2 (inferred). No text on any screen names a gamepad (grep in `locales.js`, `index.html`). No test touches a gamepad.

### Two defects of the two-player input, reproduced

1. **Both players dash at the same moment.** `playSound('dash')` uses one `Tone.NoiseSynth` (`sounds.js:36`, `:70`), which accepts one start per time value. Tone.js throws "Start time must be strictly greater than previous start time" (`tone/build/esm/source/Source.js:133`).
   - Space and Enter pressed together by real key events (`starter-probe-dash.mjs`, three runs of 8 presses): 6, 6 and 7 page errors. The game continues; the second player's particles are missing because `burst` comes after `playSound` (`play-scene.js:256-257`).
   - The same two `dash(index)` calls inside a game step, which is where Phaser sends a gamepad's `down` (`starter-probe-freeze.mjs`): **the game freezes for good** at the second and at the third press (0 frames per second afterwards, P has no effect). Phaser asks for the next frame after its callback returns (`phaser/src/dom/RequestAnimationFrame.js`, `step`), so any error inside a step ends the loop. That two physical pads reach this state is inferred; no pad exists here.
   - `sounds.js:5` already states the rule that sounds which can occur several times in one frame use `PolySynth`.
2. **A start without a key press, click or tap can lock the title.** `startRound` sets `this.starting = true` and waits for `startAudio()` (`title-scene.js:103-108`). `probe audio` called `startRound()` with no user gesture: the title stayed; a later K, Space and mouse click did not start the game within 8 seconds, because `if (this.starting) return`. A gamepad button runs the same call. Whether the browser counts a pad button as a user gesture was not measured; it decides whether a booth with pads meets this after each reload.

## 4. Features

| Feature | In the starter | Where, and how a new game inherits it |
|---|---|---|
| Full screen | **No** | No `fullscreen` in `src/` (grep). The browser's own F11 is the way. The canvas scales to the window: `Phaser.Scale.FIT` (`main.js:33`) |
| Return to the title after idle time | **No** | Ran: 60 s untouched on the title stays on the title, 60 s untouched on the result stays there. **There is no way back to the title at all**: `scene.start('title')` occurs only in `boot-scene.js:11`. Mode and language are fixed after the first start until the page is reloaded |
| Demo that plays by itself | **No** | No scripted player in `src/` |
| Pause | Yes | `pause-scene.js`, `pauseRound()` (`play-scene.js:372`), P or the on-screen control; automatic on an upright touch device (`main.js:48-61`). Inherited by keeping the scene and `this.state.mode`. Resume shows no countdown. A window that loses focus keeps playing: the clock went 29.96 → 28.94 in 1 s (`probe hidden`). A hidden tab stops Phaser's loop (`phaser/src/core/Game.js` `onHidden`); music then continues (inferred) |
| Mute | Yes | `addMuteControl(scene)` (`controls.js:78`), one line per scene |
| Volume | **No** | Fixed dB values per instrument (`sounds.js:21-54`); no master level and no player control |
| Reduced motion | Yes | `prefersReducedMotion()`; still `burst`, `player-dash` textures, still numbers, no shake or flash. Each new effect has to ask for it itself |
| Choice of language | Title only | L or the text at the lower left; starts from `?lang=` or the browser language; not stored (`caches: []`, `i18n.js:22`) |
| Text fitting | **No helper** | `textStyle(size, color)` gives the font list and 8 px padding; no wrap, no shrink, no width limit. Fitting is by hand and caught by `assertLayout` (inside the world, 14 CSS px, 44 px targets). Widest line: en 1091, ja 1163, zh-Hans 920 of 1280 (ran). I found no overlap of texts and controls on the title in both modes and on the two-player HUD with scores of 9990, in three languages (`probe layout`); the suite does not check overlap |
| Reading from two metres | Partly | Sizes are in world px of a 720 px high world: HUD 30, hints and controls 28 (`play-scene.js:91,112,125`; `art.js:33`). There is no booth scale. Calculated: on a 15.6-inch laptop in full screen (picture 194 mm high) 28 world px is 7.5 mm, 13 arc minutes at 2 m; on a 27-inch screen 13 mm, 22 arc minutes. The canvas is always drawn at 1280×720: at 1920×1080 the browser enlarges it 1.5 times, on a 1440×900 screen with device scale 2 it is enlarged 2.25 times per side (`probe canvas`), so text loses sharpness |
| Teaching in the opening seconds | Partly | Title: controls of the chosen mode. Round: one line at the lower edge, 28 px in the dim colour: `hintMove`, after the first move `hintDash`, gone after the first dash. The state is shared: `moved` and the hidden hint follow whichever player acts first (`play-scene.js:219-222, 249`), so player 1's dash removes player 2's lesson. `hintDash` names no key. Two-player rounds start at once; shades arrive after 2 s; an untouched one-player round ended after 11.4 s (ran) |
| Restart without explanation | Yes, with a defect | Result → Space, Enter, click, tap, pad button → new round in the same mode; "Press Space or tap to play again". Keys of the round are the restart keys, held off for 0.6 s (`tuning.js:28`). Ran with both dash keys pressed every 0.3 s: **the result screen was visible for 0.8 s**. Two excited players skip who won |
| Shake, flash | Inline | `this.cameras.main.shake(120, 0.006)`, `flash(120, 239, 71, 111)` (`play-scene.js:317, 325-326`); no helper, numbers outside `tuning.js` |
| Short freeze on impact | **No** | |
| Particles, tweens | Methods of the sample scene | `burst(x, y, count)` (267), `showFloatingText(x, y, content)` (338), both with a still form. A new game keeps them only while it keeps `play-scene.js` |
| Sound helpers | Yes | `playSound(name, detail)`; `SOUNDS` with 7 names; blip, thump, buzz as `PolySynth`, whoosh and hat as `NoiseSynth`, bass as `MonoSynth`; an unknown name throws |
| Music loop | Yes | Two `Tone.Sequence`s, 16 steps, 112 bpm (`sounds.js:6-10, 98-102`). It starts with the first start or mode choice and never stops or changes: same loop on title, play, pause and result |
| Audio after the first gesture | Yes | `startAudio()`, created once |
| `window.game` | Yes | The Phaser game instance (`main.js:64`). Tests read `scene.isActive`, `play.state`, `play.playerSprites`, `play.motes`, `play.shades`, `play.sparks`, `play.pauseControl`, `*.muteControl`, `title.mode`, `title.modeButtons`, `title.languageText`, `title.starting`, `over.result`. The state of a round is `scene.getScene('play').state` |
| Bots | Only in the test | Two loops inside `tests/browser.mjs:645-661` and `:718-749` (chase motes, dash at a shade nearer than 170 px, flee during cooldown). They export nothing and give no statistics over many rounds |
| Frame time measurement | **No** | Measured by me (`probe frames`, load average 8): two-player round of 10 s: median 16.7 ms, 99% below 16.8 ms, longest 50 ms; 328 ms from the start key to the round |
| Best score, saves | **No** | No storage use in `src/` (grep) |

Repeatability: `?seed=7` seeds Phaser's random numbers. The mode has no URL switch.

## 5. What the browser suite checks

A page error, console error, failed request or a status of 400 or more on any page stops the run (`browser.mjs:59-67`).

| # | Check |
|---|---|
| 1-5 | Boots to the title; L cycles three languages; M toggles once when another key follows; M mutes on the title; Digit1 and Digit2 choose the mode |
| 6-9 | Space starts; M works in play; the right key moves player 1 by more than 40 px; the prompt blinks, a dash has particles and a larger player |
| 10-13 | P pauses with the clock still and resumes; a bot plays a full round to the result with a score; M on the result; Space starts the next round |
| 14-16 | Two players: D with ArrowLeft and W with ArrowDown move both in the same frames; Space and Enter dash their own player, **one after the other**; a two-bot round with one player out, correct total, leader and texts |
| 17-22 | In a plain and a sandboxed frame: focus after one click, key travel, Space dashes, held mouse steers, no text selected, click dashes; the same frames with two players |
| 23-24 | Tablet frames by touch: tap starts, finger steers; keyboard focus reported, without an assertion |
| 25-27 | Reduced motion: title, dash, pickup, lost lives and result stand still; player 2's dash texture |
| 28-35 | Layout of title, play, play after a move, pause and result at 844×390 in 3 languages × 2 modes, and at 1280×800 in en × 2 modes |
| 36 | A round with no input gives a tie |
| 37-43 | Phone touch: tap starts, mute control, held finger, second finger, tap, pause control, result screen |
| 44-46 | Two-player touch: mode buttons, two fingers steer both, dashes by half of the screen |
| 47-48 | Portrait canvas size reported; turn hint in three languages pauses and continues the round |

Met by a player, covered by no test: any gamepad use; both players acting at the same instant; two dashes in one frame; sound actually being heard, or the context running (only the icon is read); the result staying long enough while keys are pressed; loss of focus or a hidden tab during a round; text over text; a window larger than 1280×800; frame rate; Enter on the title and result; starting on the title by click outside a frame test; the `caught` reason with two players both out by play; what the hints say to player 2; restart many times in a row; browsers other than Chromium.

A new game rewrites the parts that name `motes`, `shades`, `dashes`, `collected`, `lives`, `sparks`, `burst` and the result keys (`browser.mjs:79-117, 341-391, 482-513, 645-777, 937-1010, 1130-1169`). Reusable as they stand: `watch`, `waitForScene`, the mute, focus, language, layout and turn-hint checks.

## 6. The two scripts

`scripts/new-game.sh <slug>`: accepts a kebab-case slug, refuses an existing folder and any branch whose name differs from the slug (`:12-30`), copies the whole starter, removes `node_modules` and `dist`. Ran in a private clone: 25 files in 0.03 s. It edits nothing. It lists `package.json` name, `index.html` title and aria-label, `locales.js` title, `DESIGN.md`, `README.md`, then the install and check command. Left out of its list: the name in `package-lock.json` (corrected by the `npm install` it asks for, ran), the version, `OFFERED_MODES` for a game with a fixed player count. The copied README carries the starter's own test evidence until somebody rewrites it.

`scripts/export-development.sh <game-folder> <game-id> <output-root>`: refuses uncommitted changes (ran) and an existing version; takes HEAD with `git archive` into `.scratch/<id>-<version>-<commit>/`; `npm ci`; the whole `npm run check`; copies `dist/` to `<output-root>/development/<id>/<version>/`; writes `<output-root>/<id>-<version>.json` with commit, sha256 of each file, byte count and public path. Ran: 164.2 s, 2 files, 1,707,013 bytes. When a browser check fails, no export is written (`set -e`), so the failure of run A in part 2 would stop an export in the final hours. It makes no zip, no source archive, no captures and no local start file; `/jam-ship` step 5 asks an agent for the first three by hand.

## 7. Claims the code does not back

| Claim | Found |
|---|---|
| `README.md:69` "every action has a sound, a particle burst and a number" | A dash has no number (`play-scene.js:244-258`). A lost life has sound, shake and flash, with no burst and no number (322-328). Two dashes at once give one sound and one burst (part 3) |
| `README.md:60` "Sound starts on the first key press or tap of the title screen" | It starts on a mode choice or a start (`title-scene.js:81, 106`). L, M, and taps on the language or mute control leave it off |
| `README.md:73` "48 browser checks pass" | Three of my four runs; one stopped after 27 (part 2) |
| `README.md:44-45` gamepad 1 and 2 | The code is there; no test runs it. `README.md:85` lists a physical pad as open. The list of start inputs in `README.md:40` leaves out that any pad button starts |
| `README.md:69` "last thirty seconds" | Thirty is the limit; an untouched round ended after 11.4 s |

`README.md:52`: 48 checks with both modes and 43 with `['duo']` confirmed; 33 with `['solo']` was not run by me. `README.md:22-36` names no owner for `index.html` and `package.json`. In `DESIGN.md` I found no claim without code behind it. `docs/ggj-2027/README.md:63` calls the second gamepad "covered by its browser suite"; the suite has no gamepad check.

Open change to the same folder: `origin/plan/swarm-layer-2026-12-17` adds `S/WAVES.md` (45 lines) and a gates table in `S/DESIGN.md`; its code is identical to `origin/main`.

## What this means for the starter and the routines

1. Defect: two dashes at once throw, and inside a game step freeze the game for good (part 3). Any error in a step does the same at a booth.
2. Gap: no way back to the title, by key, by pause menu or by idle time; mode and language stay until a reload (part 4).
3. Defect: the result of a two-player round vanishes after 0.8 s when players keep pressing their dash keys (part 4).
4. Gap: a pad starts a round and dashes, and cannot choose two players, pause or resume; a pad-first start can lock the title (part 3).
5. Gap: no full screen, no demo that plays by itself, no volume control (part 4).
6. Gap: teaching is one dim shared line; player 1 can remove player 2's lesson, and no hint names the key (part 4).
7. Gap: the picture is 1280×720 enlarged, with text of 28 to 30 world px, 13 arc minutes at two metres on a laptop (part 4).
8. Gap: shake, flash, burst and floating numbers live inside the sample scene; a freeze on impact and frame time measurement do not exist (part 4).
9. Routine: the check takes 133 to 160 s, has no short form, failed once in four runs on a loaded machine and blocks the export (parts 2 and 6); the zip does not start by double click (part 2).
10. Asset: no outside requests, plays offline, 1.7 MB, install to first build in 5 s, two-player keys and touch by screen half proven in frames and three languages, `['duo']` passes with one line changed (parts 2, 3, 5).

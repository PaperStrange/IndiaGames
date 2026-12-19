# Game starter

A playable browser game to start a new game from: Phaser for scenes, physics, input, particles and scaling, Tone.js for synthesized sound and music, i18next for English, Japanese and Simplified Chinese, and Vite for the build. Versions are pinned in `package.json`. The project holds no image or audio files. It is the runnable companion to the design prompts in `templates/game-demo/`.

Start a game on a branch named after it with `scripts/new-game.sh <slug>`, then replace the sample game. `scripts/export-development.sh` turns the result into a versioned `development/<game-id>/<version>/` export with a build manifest.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests: rules, locales and language setup
npm run build          # writes dist/
npm run test:browser   # plays the build in Chromium with real key, mouse and touch events
npm run check          # all of the above, in that order
```

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable random sequence, `?debug` to draw the physics bodies.

## Files and their owners

Each file has one owning role, so several agents can work at the same time.

| File | Holds | Owner |
|---|---|---|
| `src/tuning.js` | Every tuning number | game-designer |
| `src/rules.js` | Pure rule functions, tested in Node | gameplay-engineer |
| `src/scenes/*.js` | Scenes: boot, title, play, pause, over | gameplay-engineer |
| `src/controls.js` | One action per key press, touch targets, the mute control | gameplay-engineer |
| `src/motion.js` | The player's reduced-motion setting, read in this one place | gameplay-engineer |
| `src/main.js`, `src/i18n.js`, `vite.config.js`, `tests/` | Game setup, language setup, build, tests | gameplay-engineer |
| `src/art.js` | Palette, text styles, smallest sizes, every texture | game-artist |
| `src/sounds.js` | Instruments, sound effects, music, the mute state | audio-designer |
| `src/locales.js` | All player-facing text in three languages | writer-localizer |
| `DESIGN.md` | The design record | game-designer |
| `WAVES.md` | The clock, the usage readings, the wave cards, the night list and the cut proposals | producer |

## How the pieces work

- **Scenes** are Phaser scenes. `play-scene.js` keeps the whole state of a round in `this.state`, which is rebuilt each time the scene starts.
- **Input**: arrow keys or WASD, a gamepad stick, or a held finger or mouse button steer; Space, a quick tap or click, a second finger or gamepad button A dash; P or the on-screen pause control pauses a round, and P or a tap resumes it; M or the on-screen mute control mutes on the title screen, during play, while paused and on the result screen, and the control shows the current state; L or the on-screen language control changes language on the title screen. `onKeyPress` in `src/controls.js` runs an action once for each press of a key.
- **Sound** starts on the first key press or tap of the title screen, which is when browsers allow audio. The mute state can be set before that.
- **Focus**: inside another page's frame, such as an itch.io game page, the player's first mouse click gives the game keyboard focus (`input.mouse.preventDefaultDown: false` in `src/main.js`). The game itself never calls `window.focus()` (`autoFocus: false`).
- **Reduced motion**: when the player's system asks for reduced motion (`prefers-reduced-motion`, read in `src/motion.js`), the blinking prompts stand still, a still burst image takes the place of the particles, a score number appears at rest above its event, a dash shows the `player-dash` texture at the player's usual size, and the camera shake and flash are off.
- **Sizes**: the world is 1280 x 720 world px and scales to fit the window. `SIZES` in `src/art.js` gives the smallest text (28 world px) and the smallest touch target (88 world px). On an 844 x 390 landscape phone these are 15.2 and 47.7 CSS px.
- **Languages**: each language uses only its own text (`fallbackLng: false`), and `t()` in `src/i18n.js` throws when a key is missing in the active language.
- **Tests** read the running game through `window.game`, the Phaser game instance. `tests/browser.mjs` drives the build with real keyboard, mouse and touch events: a full round by keyboard, the game inside a plain and a sandboxed frame, reduced motion, sizes on a landscape phone in three languages, and touch play from the first tap to the next round.

## The sample game

Spark: gather motes, dash through shades, last thirty seconds. It shows the intended level of feedback, where every action has a sound, a particle burst and a number.

## What has been checked

By an agent on 2026-12-15, as automated demo QA in headless Chromium: 12 unit tests pass, the build succeeds, and 31 browser checks pass with no page error, console error or failed request.

- **Keyboard**: the language switch, a full round to the result screen, the next round, pause and resume. One press of M followed at once by another key toggles the sound once. M mutes and unmutes on the title screen, during play, while paused and on the result screen.
- **Frames**: in a plain frame and in a frame with `sandbox="allow-scripts allow-same-origin"`, the game has no focus before the player acts and has keyboard focus after one mouse click. Holding the right arrow key for 0.4 seconds then moves the player 135 to 142 world px, and Space dashes. A held mouse button steers, a drag selects no text in the game or in the host page, and a quick click dashes.
- **Reduced motion** (`reducedMotion: 'reduce'`): the title screen and the result screen run no tween. Over about 50 recorded frames a dash and a pickup show a still burst and a still score number, with no particle, no tween and the player at its usual size. Over about 720 frames in which the player loses three lives, the camera does no shake and no flash. In a run with the default setting the same recorder sees the blinking prompt, the particles and the larger player.
- **Landscape phone, 844 x 390, by touch**: on the title, play, pause and result screens the smallest text is 15.2 CSS px and the smallest touch target 47.7 x 47.7 CSS px in each language. The widest line is 1091 world px in en, 1163 in ja and 920 in zh-Hans, of 1280, and every line and touch target lies inside the world. These widths come from the fonts installed on the test machine. A tap starts a round, a held finger steers, a second finger and a quick tap dash, the pause control pauses, the mute control works on all four screens, and a tap on the result screen starts the next round.

## Still open

- Play by a person, listening to the sound, fluent review of the Japanese and Simplified Chinese text, physical phones and tablets with their own fonts, a physical gamepad, browsers other than Chromium.
- **Portrait phones**: at 390 x 844 the canvas is 390 x 219 CSS px, the smallest text 8.5 CSS px and the smallest touch target 26.8 x 26.8 CSS px. A game meant for portrait phones needs its own layout.
- **Touch inside a frame**: a touch tap inside a frame starts the round, and a held finger steers. The tap gives the frame no keyboard focus: in a plain and in a sandboxed frame the frame's `document.hasFocus()` is false after the tap, and a held arrow key moves the player 0 world px.

# Game starter

A playable browser game to start a new game from: Phaser for scenes, physics, input, particles and scaling, Tone.js for synthesized sound and music, i18next for English, Japanese and Simplified Chinese, and Vite for the build. Versions are pinned in `package.json`. The project holds no image or audio files. It is the runnable companion to the design prompts in `templates/game-demo/`.

Start a game on a branch named after it with `scripts/new-game.sh <slug>`, then replace the sample game. `scripts/export-development.sh` turns the result into a versioned `development/<game-id>/<version>/` export with a build manifest.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests: rules and locales
npm run build          # writes dist/
npm run test:browser   # plays the build in Chromium with real key and touch events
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
| `src/main.js`, `src/i18n.js`, `vite.config.js`, `tests/` | Game setup, language setup, build, tests | gameplay-engineer |
| `src/art.js` | Palette, text styles, every texture | game-artist |
| `src/sounds.js` | Instruments, sound effects, music | audio-designer |
| `src/locales.js` | All player-facing text in three languages | writer-localizer |
| `DESIGN.md` | The design record | game-designer |

## How the pieces work

- **Scenes** are Phaser scenes. `play-scene.js` keeps the whole state of a round in `this.state`, which is rebuilt each time the scene starts.
- **Input**: arrow keys or WASD, a gamepad stick, or a held finger or mouse button steer; Space, a quick tap, a second finger or gamepad button A dash; P or the on-screen button pauses; M mutes; L changes language on the title screen.
- **Sound** starts on the first key press or tap of the title screen, which is when browsers allow audio.
- **Focus**: inside another page's frame, such as an itch.io game page, the player's first click gives the game keyboard focus. The game itself never calls `window.focus()`.
- **Tests** read the running game through `window.game`, the Phaser game instance. `tests/browser.mjs` drives the build with real keyboard and touch events for a full round.

## The sample game

Spark: gather motes, dash through shades, last thirty seconds. It shows the intended level of feedback, where every action has a sound, a particle burst and a number.

## What has been checked

By an agent on 2026-12-14, as automated demo QA: 8 unit tests pass, the build succeeds, and the browser checks pass in headless Chromium (keyboard round to the result screen, language switch, pause, touch steering, tap and two-finger dash, portrait fit). Inside a sandboxed frame the build started and logged no console error on load and after one click; WebGL was unavailable in that check.

Still open: play by a person, listening to the sound, fluent review of the Japanese and Simplified Chinese text, physical phones and tablets, a physical gamepad, browsers other than Chromium.

# Bless You!

A duel for two people at one device, 75 seconds a round. Both figures have a cold. Hold the key to breathe in, let go to sneeze, and blow your germs onto the other one. The player with fewer germs at the end wins.

The game runs in the browser: Phaser for scenes, input, particles and scaling, Tone.js for synthesized sound and music, i18next for English, Japanese and Simplified Chinese, and Vite for the build. Versions are pinned in `package.json`. The code draws the pictures and plays the sounds: the game holds no third-party pictures, sounds or fonts.

## The rule

| Part | Rule |
|---|---|
| Germs | Each player starts with 10, and each grows 1 more every 5 seconds. They show as green dots on the body |
| Breath | Holding the key swells the head and turns the face purple. After 2.5 seconds the breath is full, and the head shows it. A full breath can be held 1.5 seconds more, then it bursts out by itself |
| Sneeze | Letting go sneezes in the walking direction. A full sneeze that hits hands over 5 germs, an early one 1. The longer the breath, the farther the sneeze |
| Hit | The other player flies away, tumbles for 0.8 seconds, and takes no further hit for 1.2 seconds. A ring shows this protection |
| Rest | After a sneeze the key rests 0.8 seconds. A press in that time is refused with a mark and a sound |
| Pause or lost focus | A running breath ends without a sneeze and without a rest. A key, finger or button still held starts nothing; a new press starts a new breath |
| Winner | Fewer germs. With equal germs, the player who landed the last hit; otherwise a draw |

Every number of the rule stands in `src/tuning.js`, and the rule itself in `src/rules.js`.

## Controls

The title screen shows each player's keys on that player's side. The round starts when both players have pressed, in either order. The result stays for two seconds; after that a new press of either player starts the next round.

| Action | Player 1 (Red) | Player 2 (Yellow) |
|---|---|---|
| Walk, keys | W A S D | Arrow keys |
| Walk, touch or mouse | Hold a finger or the mouse button in the left half; the figure walks toward it | The same in the right half |
| Breathe in and sneeze, keys | Hold Space, let go | Hold Enter, let go |
| Breathe in and sneeze, touch | While the first finger walks, hold a second finger in the left half and lift it | The same in the right half |
| Small sneeze, touch or mouse | A quick tap in the left half | A quick tap in the right half |
| Gamepad | Gamepad 1: left stick, and hold button A, let go | Gamepad 2: the same |

| For both | Control |
|---|---|
| Pause, resume | P or the pause control; P or a new tap resumes |
| Mute | M or the mute control, on every screen |
| Volume | The two keys to the right of 0 in the row of digits, on every screen |
| Language | L or the language control, on the title screen |

Two people on one touch device use up to four fingers, two in each half. They hold it in landscape; an upright touch device shows a hint to turn it, and the round pauses. Keys are read by their physical position, so they stay where they are on AZERTY and JIS keyboards.

URL switches: `?lang=en|ja|zh-Hans`, `?look=<id>` for a look of `src/looks/`, `?seed=7` for a repeatable random sequence of the engine.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests in Node
npm run build          # writes dist/index.html, the whole game in one file
npm run build:session  # writes dist-session/index.html, the file for a session with people
npm run check:quick    # unit tests, build and one round by two bots in stepped time; after every change
npm run check:layout   # build, then lists every text or sign that overlaps another or leaves the screen
npm run check:look -- <look id>    # build, then measures a look on every screen; with --short before the id in English alone
npm run test:browser   # all browser suites on the builds, with real key, mouse and touch events
npm run check          # unit tests, both builds and all browser suites
npm run read:session -- <session-*.json>   # prints the measures of a saved session
node tests/browser.mjs                     # after a build: the play suite alone, about four minutes
node tests/bot-duels.mjs [rounds]          # the three plans of the bots against each other, in Node
npm run build:engine   # writes engine/phaser.esm.min.js; only after a change of the version of Phaser
```

The browser checks use Chromium, which `npx playwright install chromium` downloads. When the variable `TMPDIR` is set, it names an existing folder by its absolute path, without `..` in it.

**One file**: `dist/index.html` opens by double click, without a server. The licence texts of the code inside it lie beside it, so the folder is passed on as a whole.

**A session with people**: `dist-session/index.html` leaves the explaining sentence out of the title screen and keeps a log of screens, inputs, page errors and frame gaps in memory. The key 0 saves the log as `session-<time>.json`; nothing is sent anywhere. Closing or reloading the page clears it.

**The engine**: `import 'phaser'` reads `engine/phaser.esm.min.js`, built from the npm package without its video polyfill. The tools of that build have their own `package.json` in `engine/`.

## Files and their owners

| File | Holds | Owner |
|---|---|---|
| `src/tuning.js` | Every tuning number | game-designer |
| `src/rules.js` | The rule as pure functions, tested in Node | gameplay-engineer |
| `src/scenes/*.js` | Scenes: boot, title, play, pause, over | gameplay-engineer |
| `src/controls.js` | Keys, held breaths (`trackSneezeHolds`), touch targets, the mute control, the volume keys | gameplay-engineer |
| `src/events.js`, `src/feel.js` | Each event with its sound and effects, and how each effect looks in motion and at rest | gameplay-engineer |
| `src/lessons.js`, `src/modes.js`, `src/motion.js` | The lessons of each player, the player counts, the reduced-motion setting | gameplay-engineer |
| `src/bots.js` | The three plans of the bots: `act`, `walkIn`, `wait` | gameplay-engineer |
| `src/look.js`, `src/main.js`, `src/i18n.js`, `src/session-log.js`, `vite.config.js`, `engine/`, `public/` | What a look has to give, game setup, language setup, the session log, build, engine, licence texts | gameplay-engineer |
| `tests/` | All checks. `tests/game.mjs` holds what the browser suites know of this game | gameplay-engineer |
| `src/looks/*.js`, `src/art.js`, `src/figure.js` | Colours and grounds, textures and text styles, the figure of a player with its germs | game-artist |
| `src/sounds.js` | Instruments, sound effects, music, the volume and the mute state | audio-designer |
| `src/locales.js` | All player-facing text in three languages | writer-localizer |

## How the pieces work

- **A round** is one object, `this.state` in `play-scene.js`, made by `createRoundState` and rebuilt each time the scene starts. `advanceRound` returns the next round and the events of the step. The scene turns each event into sound and picture through `happen(scene, id, details)`.
- **A held breath**: `trackSneezeHolds` counts keys, fingers and gamepad buttons as sources of one hold per player. A pause and a lost focus clear every source and set `interrupted` for the next step, and the rule then drops the breath.
- **Flying germs**: a hit sends one dot from the body of the sneezer to the other player for each germ that moves. With reduced motion the number of germs and a still burst show the hit.
- **Reduced motion**: with `prefers-reduced-motion` the prompts stand still, a tumbling figure lies at 90 degrees, and particles, camera shake, flash and flying germs are off.
- **Focus**: inside another page's frame the first mouse click gives the game keyboard focus. The game never calls `window.focus()`.
- **Stepped time**: `takeOverTime` in `tests/page.mjs` moves the game forward 1/60 second at a time, so results stay the same on a busy machine. A tween follows the clock on the wall, so a rule never waits for a tween.

## Still open

- Everything that needs people: two people at one keyboard or tablet, the sound by ear, fluent review of the Japanese and Simplified Chinese text, physical phones, tablets and gamepads, browsers other than Chromium.
- **Gamepad**: the checks call the functions behind the gamepad button. The browser's own gamepad events are unchecked.
- **Touch inside a frame**: a tap starts the round and a held finger walks, and the frame gets no keyboard focus from the tap.
- **Portrait phones**: the turn hint covers the canvas, whose text is too small there.

## Licence

Copyright (c) 2026 PaperStrange. All rights reserved.

You may play this game. Every other use needs the permission of the copyright holder.

The open-source libraries inside the game keep their own licences, which stand in the files beside it.

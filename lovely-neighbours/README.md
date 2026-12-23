# Lovely Neighbours

A browser game for two players at one device. By day both hang out washing in their own yard; by night they take socks from each other. Each dawn every hanging sock earns points for its yard. A round lasts 80 seconds. `DESIGN.md` holds the rules in numbers and the design record.

The game is made from `templates/game-starter/`: Phaser for scenes, input, particles and scaling, Tone.js for synthesized sound and music, i18next for English, Japanese and Simplified Chinese, and Vite for the build. Versions are pinned in `package.json`. The project holds no image or audio files.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/
npm run build          # dist/index.html, one file that also opens by a double click
npm run build:session  # dist-session/, the build for sessions with people: no tagline, and the key 0 saves a log
npm test               # rules, bots, texts, looks and events in Node
npm run check:quick    # unit tests, build, and one round of two bots with real keys
npm run check          # everything: unit tests, both builds and the four browser suites
npm run bots           # rounds won by one plan of play against another, 200 seeds, a few seconds
node tests/look-browser.mjs plain slant house-lights   # contrast and outlines of every look
```

`node ../scripts/capture-play.mjs play . <submission-folder> --player tests/turns.mjs` takes pictures of a round in which two bots hang, snatch and catch.

The rules hold no chance: the same presses give the same round. URL parameters: `?lang=en|ja|zh-Hans` chooses the language, `?look=plain|slant|house-lights` chooses the look.

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Walk | W A S D; a finger or mouse button held in the left half; gamepad 1 stick | Arrow keys; a finger held in the right half; gamepad 2 stick |
| The key: hang, snatch, catch or lunge | Space; a quick tap or a second finger in the left half; gamepad 1 button A | Enter; a quick tap or a second finger in the right half; gamepad 2 button A |

A small picture near each figure shows what the key does now. Both players press their key to start. P pauses, M mutes, the two keys to the right of 0 change the volume, L changes the language on the title screen.

## Files and their owners

| File | Holds | Owner |
|---|---|---|
| `src/tuning.js` | Every number of the rules | game-designer |
| `src/rules.js` | The rules as pure functions over one round: `createRoundState`, `keyEffect`, `pressKey`, `advanceRound`, `roundResult` | gameplay-engineer |
| `src/bots.js` | The plan Act and four plans to measure it against, as pure functions; the game file leaves them out | gameplay-engineer |
| `src/scenes/*.js`, `src/controls.js`, `src/lessons.js`, `src/modes.js`, `src/main.js` | Scenes, input, the line that teaches each player, game setup | gameplay-engineer |
| `src/events.js`, `src/feel.js` | What happens in the game, each event with its sound and its effects | gameplay-engineer |
| `tests/` | `game.mjs` names what every browser check knows about this game; `simulate.mjs` plays a round of two plans in Node | gameplay-engineer |
| `src/looks/*.js`, `src/art.js` | Colours, figures and grounds of each look; yards, socks, cart and pictures of the key | game-artist |
| `src/sounds.js` | Sounds, music and volume | audio-designer |
| `src/locales.js` | All text in three languages | writer-localizer |
| `DESIGN.md` | The design record | game-designer |
| `WAVES.md` | The clock and the wave cards | producer |

## How a round runs

`play-scene.js` keeps the round in `this.state`. Each frame it reads the input, replaces the state with what `advanceRound` returns, and draws the field from it. A press goes through `pressKey`. Both return events, and `happen` in `src/feel.js` plays the sound and shows the effect of each one. The points of a dawn are in the state at once; the screen counts them sock by sock while both players walk on.

With reduced motion a still image takes the place of particles, the figures keep their size, and the screen neither shakes nor flashes.

## Still open

- Play by people, listening to the sounds, a fluent reader for the Japanese and Chinese drafts, physical phones, tablets and gamepads, browsers other than Chromium.
- The plan Act turns home when the rival is near or the night runs out; no unit test covers these two cases.

# Get Off My Lawn

Two gardeners share one lawn, half of it red and half of it blue. A press rips a hole in front of the gardener. The hole throws out whoever stands in it, and after 1.8 seconds it closes, all of it in the colour that has more lawn around the hole. A rim in that colour shows ahead of time what will come. After 75 seconds the bigger lawn wins.

The game is for two players at one device, in English, Japanese and Simplified Chinese. It is built with Phaser, Tone.js, i18next and Vite, and it holds no image or audio files. `DESIGN.md` holds the design and the measured numbers. The rule comes from "Pitch C" in `docs/ggj-2027/practice-7-2026-12-27/pitch-step/pitches.md`.

## Controls

| | Player 1 | Player 2 |
|---|---|---|
| Walk | W A S D | Arrow keys |
| Rip | Space | Enter |
| Touch | Left half: hold a finger to walk, tap to rip towards the tap, or tap with a second finger | Right half, the same |
| Gamepad | Pad 1: stick, button A | Pad 2: stick, button A |

P pauses, M mutes, L changes the language on the title screen, and the two keys to the right of 0 change the volume. Both players press to start a round, and one press starts the next one.

URL switches: `?lang=en|ja|zh-Hans`, and `?look=plain|slant|house-lights`.

## Commands

```sh
npm install
npm run dev                        # http://127.0.0.1:8200/ with live reload
npm run build                      # writes dist/index.html, the whole game in one file
npm run build:session              # writes dist-session/index.html: no sentence that explains the game, and the key 0 saves a log
npm run check:quick                # unit tests, build and one round by two bots; after every change
npm run check:layout               # texts and signs that overlap or leave the screen
npm run check:look -- <look ids>   # contrast and outlines; with --short before the ids in English alone
npm run check                      # everything; the lead runs it
node tests/measure-rounds.mjs      # 1000 rounds of two bots, without a browser
```

## Files of this game

| File | Holds |
|---|---|
| `src/tuning.js`, `src/rules.js` | The numbers and the rule: the lawn, the holes, the throw, the end. The rule has no chance in it, so the same presses give the same round |
| `src/bots.js` | "Act", the way of playing that the pitch describes. It sees everything of the other player 0.3 seconds late |
| `src/scenes/play-scene.js`, `src/lawn.js` | A round on the screen, and the lawn with its holes, rims and owner signs |
| `src/lessons.js` | One line for each player: stop near the other lawn, and rip as soon as a hole there would win three cells. After a hole that won nothing it says why for three seconds. It leaves with that player's first hole that wins |
| `src/events.js`, `src/feel.js`, `src/sounds.js` | What happens, how it looks in motion and with reduced motion, and how it sounds for each player |
| `src/looks/` | The three looks. `gardener.js` draws the two gardeners, one tall and one wide, and `lawn-cells.js` the two patterns of the lawn |
| `tests/game.mjs` | What every browser check knows about this game |
| `tests/result-browser.mjs` | The check that the result screen shows the lawn and both gardeners as the round ended, apart from every text |
| `tests/clip-turns.mjs` | The keys of both players for a clip by `scripts/capture-play.mjs` |

The other files come from `templates/game-starter`, and its `README.md` explains them.

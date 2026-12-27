# No Bread, Sorry

Two people at one keyboard whistle the same twelve pigeons onto their hats before the camera takes its photo. Each whistle without bread makes four birds stop believing it; bread wins them all back. The rules, their values and the wave plan stand in `DESIGN.md`, `src/tuning.js` and `WAVES.md`. The game is built on `templates/game-starter/`, whose README describes the build, the engine, the looks, the session file and each check in detail.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests
npm run check:quick    # unit tests, build and one round by two bots in stepped time; after every change
npm run check:layout   # after a change to a text or its place
npm run check:look     # after a change to a look
npm run build          # writes dist/index.html, the whole game in one file
npm run build:session  # writes dist-session/index.html, the file for a session with people
npm run check          # unit tests, both builds and the six browser suites side by side
```

The clip of the verb comes from `tests/turns.mjs`. From the root of the repository: `node scripts/capture-play.mjs clip no-bread-sorry no-bread-sorry/dist <clip.mp4> --player no-bread-sorry/tests/turns.mjs`.

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable random sequence, `?look=plain` for a look of `src/looks/` by its id.

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Move | W A S D by position; a held finger or mouse button in the left half; left stick of gamepad 1 | Arrow keys; a held finger in the right half; left stick of gamepad 2 |
| Whistle | Space; a quick tap or a second finger in the left half; button A of gamepad 1 | Enter; a quick tap or a second finger in the right half; button A of gamepad 2 |

Pause: P. Mute: M. Volume: the two keys to the right of 0. Language on the title screen: L.

## How a round works

- `src/rules.js` holds every rule as a pure function. `createRoundState` makes the whole round, `stepRound` moves it one step and returns the new round with what happened in it: `lamp`, `resting`, `whistle`, `bread`, `photo`.
- `src/scenes/play-scene.js` turns the input into one `stepRound` per step and draws the round. `src/events.js` says what a player hears and sees for each thing that happens.
- The whistle key has no effect in the first 0.7 seconds of a round and in the 0.3 seconds after a whistle. The press is answered with a mark over the player and a sound.
- The number at a whistle, for example "8/12", is how many birds believe it. A bird that refuses turns toward the player who whistled and shows a cross for 0.7 seconds.
- The two bots of `src/bots.js` play the two plans of `DESIGN.md`: `playAct` whistles when at least eight birds believe, `playCareful` waits for twelve.

## Still open

- Play by two people at one keyboard, the sound by ear, fluent review of the Japanese and Simplified Chinese drafts, physical phones, tablets and gamepads, browsers other than Chromium.
- Touch inside a frame: a tap starts the round and a held finger steers, and the frame gets no keyboard focus from it.

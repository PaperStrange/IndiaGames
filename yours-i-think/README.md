# Yours, I Think

Two people at one keyboard slap one shadow back and forth. A clock of six seconds runs on it, and the player who stands under it when the clock ends loses an egg. The rule and its measurements stand in `DESIGN.md`, the values in `src/tuning.js` and the wave plan in `WAVES.md`. The game is built on `templates/game-starter/`, whose README describes the build, the engine, the looks, the session file and each check in detail.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests: rules, bots, steps, lessons, events, looks, locales, language setup, the session log and the engine's version
npm run build          # writes dist/index.html, the whole game in one file
npm run build:session  # writes dist-session/index.html, the file for a session with people
npm run check:quick    # unit tests, build and one round by two bots in stepped time; run it after every change
npm run check:layout   # build, then every text or sign that overlaps another or leaves the screen, in every look and language
npm run check:look -- slant house-lights plain   # build, then the contrasts of each named look
npm run check          # unit tests, both builds, then the seven browser suites side by side
node tests/browser.mjs # the full game suite, after npm run build
node tests/field-browser.mjs # the field in every step of a round, after npm run build
```

Every command that starts a browser needs the variable `TMPDIR` to name an existing folder.

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable random sequence, `?look=slant|house-lights|plain`.

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Move | W A S D; a finger held in the left half; gamepad 1 stick | Arrow keys; a finger held in the right half; gamepad 2 stick |
| Slap | Space; a quick tap or a second finger in the left half; gamepad 1 button A | Enter; a quick tap or a second finger in the right half; gamepad 2 button A |
| Pause, resume | P or the pause control; P or a new tap resumes | the same |
| Mute, volume | M; the two keys to the right of 0 | the same |
| Language | L on the title screen | the same |

A round starts when both players have pressed their slap key on the title screen. After the result has stood for two seconds, one press of either player starts the next round.

## How the game works in code

- **Rules** (`src/rules.js`): `stepRound(round, seconds, inputs, tuning)` is pure. It returns the next round and the list of what happened in this step (`swing`, `pass`, `rock` and so on). `tests/rules.test.mjs` holds one test for each row of the table "The rule in numbers".
- **Play scene** (`src/scenes/play-scene.js`): reads the input of both players, calls `stepRound` once per step, draws the round and hands every happening to `happen` (`src/feel.js`). `src/events.js` gives each happening its sound and its effects.
- **The shadow**: the outer edge of the disc is the 120 world px within which a rock also takes an egg from the other player. The ring on it closes during the six seconds and is the clock. In the last two seconds both are white.
- **The rock** hangs below the goal line over the player with the shadow, with the number of eggs it takes. It turns white with the shadow and drops in the last 0.6 seconds. While it hangs, both players are drawn over it.
- **The field** of the figures reaches from y 166 to y 590 (`field` in `src/tuning.js`), so the HUD above and the lessons below stay clear. The goal line and the lessons are drawn above the craters, the shadow and its ring, and under every other figure. The volume line is drawn under every figure.
- **Figures**: `src/looks/figures.js` holds the outlines of both players for the looks `plain` and `slant`; `house-lights` has its own in pixels. A screen names the players by number alone.
- **Bots** (`src/bots.js`): `playAct` is the policy "Act" of the pitch, and both bots of the checks play it. `playChase` keeps both players close together for the recorded clip (`tests/turns.mjs`).
- **What the checks know** of this game stands in `tests/game.mjs`.

## Still open

Play by two people, listening to the sounds, fluent review of the Japanese and Simplified Chinese texts, physical phones, tablets and gamepads, browsers other than Chromium.

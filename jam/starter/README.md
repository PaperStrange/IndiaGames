# Jam starter

A playable game on minute one: plain JavaScript modules and a `<canvas>`, no build step, no dependencies, no asset files. Copy it with `jam/new-game.sh <slug> "Title"` and replace the sample game.

```sh
python3 -m http.server 8200     # then open http://127.0.0.1:8200/?debug
npm test                        # unit checks, no browser
npm run smoke                   # boots the game in Chromium and plays a full round with a bot
npm run smoke:shots             # same, and saves screenshots to tests/out/
```

It must be served over HTTP (ES modules do not load from `file://`). `npm run smoke` needs Playwright (`npm install` once; already present in Claude cloud sessions).

URL switches: `?debug` overlay, `?seed=123` repeatable run, `?mute`, `?lang=en|ja|zh-Hans`, `?scene=play` skip the title.

## What is here

| File | What it is | Who owns it in a jam |
|---|---|---|
| `src/game/config.js` | Every tuning number | game-designer |
| `src/game/play.js`, `title.js`, `over.js` | Rules and scenes | gameplay-engineer |
| `src/game/art.js` | Palette and every draw function | game-artist |
| `src/game/sounds.js` | Sound effects and music patterns | audio-designer |
| `src/game/strings.js` | All player-facing text, three languages | writer-localizer |
| `src/main.js` | Wiring, pause, debug overlay, `window.__jam` | gameplay-engineer |
| `src/engine/` | Loop, screen, input, audio, effects, scenes, helpers | gameplay-engineer |
| `tests/` | Unit checks and the browser smoke test | gameplay-engineer |

One owner per file is what lets several agents work at once without overwriting each other. Rules never draw; art never changes rules.

## What the engine gives you

- **Loop** (`loop.js`): fixed 60 Hz update, `hitstop(seconds)`, `advance(frames)` for deterministic tests.
- **Screen** (`screen.js`): 640×360 logical units, letterboxed and sharp on any display; `text()` helper with CJK-capable fonts.
- **Input** (`input.js`): actions (`left right up down a b pause mute restart`) from keyboard, mouse, touch (drag = stick, tap = `a`) and gamepad; `pressed/held/released`, `axis()`, `pointer`.
- **Audio** (`audio.js`): layered procedural sounds, a 16-step music sequencer, mute that persists.
- **Effects** (`fx.js`): `shake`, `flash`, `burst` particles, `tween`; respects reduced-motion.
- **Scenes** (`scenes.js`): `go(name, data)` with a short fade.
- **Helpers** (`util.js`): seeded RNG, collisions, easing, safe storage.

## The contract to keep

`window.__jam` (`scene()`, `state()`, `advance(n)`, `press/release(action)`, `sounds()`, `errors`) is how the smoke test, bots and the playtester agent see the game. When you replace the sample, keep each scene's `snapshot()` returning the facts a test needs, and update the bot in `tests/smoke.mjs` so it still finishes a round. A game the bot cannot finish is a game nobody has verified end to end.

The sample game (collect motes, dash through shades, 45 seconds) exists to prove the kit and to show the feel bar: every action has a sound, a particle and a number. Delete it without regret.

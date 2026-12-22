# With Interest

A small real-time arcade game for one player in the browser, built for Global Game Jam 2027 rehearsal 1 on the theme "Borrowed". The player steers a dot, gathers motes and borrows the speed of the nearest chasing shade for a few seconds; the shade then wakes faster and wears a mark for each loan. It plays with keyboard, touch or gamepad in English, Japanese and Simplified Chinese.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests: rules and locales
npm run build          # writes dist/
npm run test:browser   # plays the build in Chromium with real key and touch events
npm run bots           # builds, then plays scripted always-borrow and never-borrow rounds on three seeds
npm run check          # unit tests, build and browser checks, in that order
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

- **Steering**: arrow keys or WASD, a gamepad stick, or a held finger or mouse button move the player. The player's position decides who lends, because the nearest shade that is not already lending is the one borrowed from.
- **Borrow**: Space, a quick tap, a second finger or gamepad button A takes a loan from the nearest shade. That shade stops, is drawn as an outline and cannot hurt. One loan runs at a time, and a press during a loan gets a visible and audible refusal.
- **Loan time**: a loan lasts 2 seconds. During it the player is faster and each mote scores one and a half times as much, and a timer at the player shows how much is left.
- **Interest and marks**: when a loan ends, the lender wakes faster for the rest of the round (its speed rises by 105 per loan, up to a maximum of 530) and wears one more mark.
- **A shade that takes a life stays**: touching a shade that is not lending costs one of three lives, and that shade remains on the field. The round ends after 45 seconds or with the third lost life.
- **Focus**: inside another page's frame, the player's first click gives the game keyboard focus. The game itself never calls `window.focus()`.
- **Sound** starts on the first key press or tap, which is when browsers allow audio.
- **Pause and language**: P or the on-screen button pauses, M mutes, and L changes language on the title screen.
- **Tests** read the running game through `window.game`, the Phaser game instance. `tests/browser.mjs` drives the build with real keyboard and touch events.

## What has been checked

By an agent, as automated demo QA. Engineering evidence only; it shows that the build runs and that scripted routes complete.

- `npm run check` passed on 22 December 2026 on commit 467526e: 12 unit tests passed and 0 failed, the Vite build succeeded, and 24 browser checks passed with no page errors, console errors or failed requests.
- Scripted bots (`npm run bots`) on 15 December 2026 on commit 462179f, three seeds each, 45 seconds per round:

| Bot | Average score | Average motes | Average loans | Average lives left | Survived |
|---|---|---|---|---|---|
| always-borrow | 1000.0 | 37.0 | 17.0 | 2.3 | 45.0 s |
| never-borrow | 603.3 | 35.0 | 0.0 | 3.0 | 45.0 s |

- Always borrowing wins outright (score 1000.0 against 603.3). Never-borrow reached second 45 on 3 of 3 seeds, and always-borrow took 16 to 18 loans per round.
- Four runs on the same rules and seeds keep that order. The ratio of the two average scores moved between 1.18 and 1.78, so three seeds show the direction and leave the size open. `DESIGN.md` lists the four runs.
- The clock check passed: a difference of -0.18 to 0.05 s and 59 to 60 fps. The full table with the lives-taken columns is in `DESIGN.md`.
- Tuning in force: loan time 2 s; mote score during a loan (`moteScoreMultiplier`) × 1.5; interest step (`interestSpeedPerLoan`) 105; lender speed maximum (`shade.maxSpeed`) 530; the first shade at 2 s, then a gap of 2.4 s that shortens by 0.05 s with each second of the round, down to 0.9 s; shade base speed 110.

## Still open

- Play by a person.
- Listening to the sound.
- Fluent review of the Japanese and Simplified Chinese text, which are agent drafts.
- Physical phones, tablets and gamepads.
- Browsers other than Chromium.
- Starter repairs this copy does not carry: an on-screen mute control, reduced motion beyond shake and flash, larger text and targets on a landscape phone, and text keys that throw when missing.

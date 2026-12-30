# Mind the Neighbours

A game of balance and demolition for one player in the browser: chip at the foot of a crooked wall and bring it down before it comes down on the house next door. `DESIGN.md` holds the design, `MODEL.md` the model's figures, `CHECKPOINT.md` the state of the work, `WAVES.md` the clock and the wave cards.

Made from `templates/game-starter/` of this repository. The starter's README explains the parts that the game keeps as they are: the fixed steps, the looks, the session log, the engine and the build.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # rules, ledger, week, bots, events, looks, texts, measures
npm run check:quick    # npm test, the build, and a day with a second one after it by real keys
npm run check          # npm test, both builds and every browser suite side by side
npm run check:layout   # the place and the size of every text on every screen
npm run check:look     # the contrast of every text and figure
npm run build          # dist/index.html, the whole game in one file
npm run build:session  # dist-session/index.html, the file for a session with people: key 0 saves the log
npm run read:session -- <session-*.json>    # what a saved log says
node tests/measure-week.mjs 150 60 build    # the tables of MODEL.md
```

Every call that starts a browser needs `TMPDIR` as `CLAUDE.md` describes it. A suite of `tests/` that reads a build stops when a file of the source is newer.

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable week.

## Controls

| Action | Keys | Finger or mouse | Gamepad |
|---|---|---|---|
| Chip a side: the wall goes that way | Left, Right, or A, D | Tap left or right of the wall | Stick or D-pad |
| Swing the hammer | Space | Tap the hammer | A |
| Start, go on | Space or Enter | Tap | A |
| Pause | P | The control at the top | Menu or Options; A goes on |
| Mute, volume | M, the two keys right of 0 | The control at the top mutes | |
| Language, on the title screen | L | The language control | |

## Files

| File | Holds |
|---|---|
| `src/tuning.js` | Every number, and `SECOND_VERSION` |
| `src/days.js` | The seven days and what each one changes |
| `src/rules.js` | One day: chips, tilt, hammer, fall, walk, wind and clock. Pure functions that return `{ round, happenings }` |
| `src/ledger.js` | The week: wages, one line for each day, finds, the best house |
| `src/bots.js` | The practised and the newcomer's hand, and the plans |
| `src/figures.js` | Every drawing: walls, houses, Tobit and the cat, worker, hammer, slots, finds, the new house |
| `src/scenes/` | Title, play, pause, and `over-scene.js`, the page of the ledger |
| `src/events.js`, `src/feel.js` | What the player hears and sees for each event |
| `src/looks/slant.js` | The colours, the plates of the texts and the grounds |
| `src/sounds.js`, `src/sound-plans.js` | Every sound as code, and the parts of a chip and a fall |
| `src/locales.js` | All text in English, Japanese and Simplified Chinese |
| `tests/week-model.mjs`, `tests/measure-week.mjs` | Bots that play days and weeks for the tests and the tables |
| `tests/game.mjs`, `tests/play.mjs`, `tests/page.mjs` | What the browser suites know about the game, how they play and how they read a page |

The ledger and the lessons already learned live in Phaser's `game.registry`, for as long as the page is open.

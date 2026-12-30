# Open After Ten

A shop game for one player in the browser: cut glowing fruit for neighbours whose machine parts run out of light, and pay the rent at the end of each of seven nights. `DESIGN.md` holds the design and the model's figures, `CHECKPOINT.md` the state of the work, `WAVES.md` the clock and the wave cards.

Made from `templates/game-starter/` of this repository. The starter's README explains the parts that the game keeps as they are: the fixed steps, the looks, the session log, the engine and the build.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # rules, week, stories, model conditions, bots, events, looks, texts
npm run check:quick    # npm test, the build, and a night with a morning after it by real keys
npm run check          # npm test, both builds, every browser suite side by side, and then the time of a frame
npm run frame-time     # the time of a frame with three people for each look, after npm run build; run it alone
npm run check:layout   # the place and the size of every text on every screen
npm run check:look -- loud-slant      # the contrast of every text, sign and figure; without an id for all three looks, with --short in English alone
npm run build          # dist/index.html, the whole game in one file
npm run build:session  # dist-session/index.html, the file for a session with people: key 0 saves the log
node tests/light-browser.mjs          # the rules of LOOK.md for C1 to C9, read from the built game; names such as C4 C7 choose some
node tests/switch-browser.mjs         # the key C at four moments of seed 1: the nights stay the same, the picture changes
npm run browser:people                # the pictures of the eight people in each look
npm run browser:looks                 # what tells the looks apart
npm run browser:motion                # what moves while nobody presses a key
node tests/week-browser.mjs           # seven nights by real keys, with both stories and two tools
node tests/measure-week.mjs 200 100   # the tables of DESIGN.md
node tests/measure-second.mjs         # the three numbers of a second version
```

Every call that starts a browser needs `TMPDIR` as `CLAUDE.md` describes it. A suite of `tests/` that reads a build stops when a file of the source is newer.

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable week, `?look=loud-slant|negative|house-lights` for the look at the start; without it the game opens in Loud Slant.

## Controls

| Action | Keys | Finger or mouse | Gamepad |
|---|---|---|---|
| Cut, open the shop, go on | Space | Tap the fruit, or the words | A |
| Turn to a person or the shelf | Left, Right | Tap the person | Stick or D-pad |
| Answer a neighbour | Up, Down | Tap a sign | Stick or D-pad |
| Morning: the sign, the tool | Left and Right, Up and Down | Tap it | Stick or D-pad |
| Pause | P | The control at the top | Menu or Options; A goes on |
| Mute, volume | M, the two keys right of 0 | The control at the top mutes | |
| Language, on the title screen | L | The language control | |
| Look: Loud Slant, Negative, House lights; on the title, in the morning and in a night | C | The words with the name of the look | |

## Files

| File | Holds |
|---|---|
| `src/tuning.js` | Every number, and `SECOND_VERSION` |
| `src/rules.js` | One night: people, light, cuts, shelf, box, meter and search. Pure functions that return `{ round, happenings }` |
| `src/nights.js` | The seven nights, and the rules of one night from sign, tools and gifts |
| `src/week.js` | The ledger: rent, tools, the next night, the best week |
| `src/stories.js` | Two stories with three beats, their calendar and gifts |
| `src/neighbours.js` | Who can stand at the counter |
| `src/bots.js` | The practised and the newcomer's hand |
| `src/morning.js` | The news, the sign on the door and the tools |
| `src/scenes/` | Title, play, pause, and `over-scene.js`, the page of the ledger |
| `src/events.js`, `src/feel.js` | What the player hears and sees for each event |
| `src/art.js` | Every texture and plate, and the look that they follow |
| `src/looks/street.js`, one file for each look beside it | The street with its light, and the colours and shapes of each look |
| `src/people.js` | The eight people of the street, and Wenna and Osric when they come near |
| `src/sounds.js`, `src/sound-plans.js` | Every sound as code, and the parts of a cut |
| `src/locales.js` | All text in English, Japanese and Simplified Chinese |
| `tests/week-model.mjs` | Bots that play whole weeks for the tests and the tables |
| `tests/game.mjs`, `tests/play.mjs`, `tests/page.mjs` | What the browser suites know about the game, how they play and how they read a page |
| `REPORT-COLD-PLAY.md` | The cold plays of agents, one for each version |

The ledger, the lessons already learned and the best week live in Phaser's `game.registry`, for as long as the page is open.

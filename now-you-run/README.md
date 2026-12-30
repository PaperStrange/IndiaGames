# Now YOU Run!

A chase for two people at one keyboard, in one HTML file. The elephant fears the mouse, the mouse fears the cat and the cat fears the elephant. Step on a picture to become that animal, and catch the one who fears you. A catch gives 3 points, a piece of cheese gives 1 to the one who runs, and a round lasts at most 60 seconds.

`DESIGN.md` holds the design, `BALANCE.md` the tables of the model, `PLAYTEST.md` the cold play by an agent with a decision on each finding, `CHECKPOINT.md` the state of the work.

## Play

Player 1 runs with W, A, S, D and pounces with Space. Player 2 runs with the arrows and pounces with Enter. P pauses, M mutes, L changes the language, and the two keys right of 0 change the volume. A tap starts, pauses and starts again.

Address switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable random sequence, `?change=tired-paws|slow-hunter|cheese-heap` for one of the changes that `SECOND_VERSIONS` in `src/tuning.js` lists.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm run build          # dist/index.html, the whole game in one file
npm run build:session  # dist-session/index.html, the file for a session with people; key 0 saves its log
npm run check:quick    # unit tests, build and one round by two bots
npm run check          # unit tests, both builds and the browser suites
npm run balance        # the table of plans for every round and every change, 600 rounds a cell
npm run balance:animals   # how often each animal is caught and catches, and how long a chase after it lasts
npm run read:session -- <session-*.json>   # the measures of a saved session
```

The browser suites, the engine file and the session log come from the game starter of this repository and are described in `templates/game-starter/README.md` on `main`.

## Files

| File | Holds |
|---|---|
| `src/tuning.js` | Every number, the named rounds and the changes for an evening with guests |
| `src/rules.js` | The whole game without a picture: `createRoundState` and `step`, both pure |
| `src/bots.js` | The plans that play the game in the model and in the browser checks |
| `src/scenes/` | The screens: they draw the state of the round and hand each event to `happen` |
| `src/events.js`, `src/feel.js`, `src/sounds.js` | What every event looks and sounds like |
| `src/animals.js`, `src/art.js`, `src/looks/slant.js` | The animals, the other figures, and the look |
| `src/locales.js` | Every text in English, Japanese and Simplified Chinese; the last two are drafts by agents |
| `tests/duel.mjs`, `tests/balance.mjs`, `tests/animals.mjs` | A round between two plans in Node, the table of plans, and the table of the three animals |

All pictures and sounds are drawn and computed by the code of this folder. The project holds no image and no audio file.

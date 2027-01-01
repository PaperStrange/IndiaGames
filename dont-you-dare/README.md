# Don't You Dare!

A browser game for two people at one keyboard. The cat pushes china off a shelf, the butler saves it. The two change roles after every round. One person plays against the computer in either role.

- Every break fills one of 12 marks. The cat wins when all are full. The butler wins when the clock runs out first.
- In the last 10 seconds every break fills two marks.
- Every third round is "Soft Landing": a cushion lies under the last place, nothing breaks there, and the cat needs 10.

## Keys

| | Run | Act |
|---|---|---|
| Player 1 | A, D | Space |
| Player 2 | Left, Right | Enter |

Hold the action: the cat pushes the china at her paw, the butler steadies the rocking china above him. The tray catches without a key. P pauses, M mutes, the two keys to the right of 0 change the volume, L changes the language, T goes back to the title (from the result and from the pause), N starts the count again. A tap starts, pauses, goes on and restarts. In the session build the key 0 saves the log of the sitting as a file, and a "✓" answers it for a second. The screens name no key that serves the team: N and 0 stand here alone.

`?change=goal11`, `?change=goal13` or `?change=falling1` after the address puts on one of three numbers for a second version (`src/tuning.js`).

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Installs the pinned versions |
| `npm run dev` | Serves the game at `127.0.0.1:8200` while you work |
| `npm run check:quick` | Unit tests, build, and one round with real keys |
| `npm run check` | Everything: unit tests, both builds and all browser suites |
| `npm run balance` | Prints the tables of `model/TABLES.md` from the rules of the game, played by bots |
| `npm run build:session` | Writes `dist-session/index.html`, one file that opens without a network |
| `npm run browser:guest-view` | Checks the session build as a guest meets it: no text on a face, nothing on a fifth of a figure for longer than a second, at most 12 words beside the name, the cat as the largest figure of the title, no note for the team |
| `npm run browser:moments` | Plays the session build with the rhythm of a person's keys: no mark and no sign on an event sign, a clean end on the clock, a way on for a person alone at the title, and a clear way on from the result |
| `npm run route -- <file>` | Plays one built file to its end in real time, with real keys and the network off: two rounds for two, and one round in each role against the computer |

## Where things are

| Path | Holds |
|---|---|
| `DESIGN.md` | The brief, the numbers and what the model measured |
| `src/rules.js`, `src/tuning.js`, `src/bots.js` | The rules, every number, the players of the computer |
| `src/scenes/`, `src/events.js`, `src/feel.js` | The screens, and what each event sounds and looks like |
| `src/looks/bite.js`, `src/figures.js`, `src/art.js` | The look and the drawings, all made in code |
| `src/sounds.js`, `src/china.js` | The sounds and the music, all made in code |
| `src/locales.js` | The texts in English, Japanese and Simplified Chinese. The last two are drafts by an agent |
| `model/` | The settings and the tables of the model |
| `tests/` | Unit tests and browser suites. `tests/game.mjs` tells the suites about this game |
| `CHECKPOINT.md`, `WAVES.md` | The note of the day and the card of the wave |

No picture and no sound comes from a third party. The notices of the libraries stand in `dist/third-party-notices.txt` and `public/phaser-parts-licenses.txt`.

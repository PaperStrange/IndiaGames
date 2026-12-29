# Lift Your End!

Two people at one keyboard carry one pane of glass over a busy street. Each walks with an own end and lifts an own end. When both lift together, a car drives under the glass. Trucks are too tall for that, so the pane has to turn along the lane. A round lasts 60 seconds: bring over the wanted number of whole panes, and you two beat the street. `DESIGN.md` holds the design and its numbers.

The streets come in this order: Plain Street, Rush Hour, Trucks: too tall!, and then the second and the third in turn. The game counts the rounds that the street has won and the rounds that you two have won.

## Keys

| Key | What it does |
|---|---|
| W A S D, hold Space | player 1 walks, lifts |
| Arrows, hold Enter | player 2 walks, lifts |
| Space and Enter | on the title each readies one player; on the result screen each starts the next round |
| C (or the sign) | on the title: the computer plays player 2, and again: a second person does |
| N (or the count) | on the title: a new sitting, counts and streets from the start |
| T (or its text) | on the result screen: back to the title, the count stays |
| 7, 8, 9 | on the title and the result screen: the second version, see below |
| P, M, the two keys right of 0 | pause, mute, volume |
| L | on the title: English, Japanese, Simplified Chinese |
| 0 | in the session build: save the record of this sitting as a file |

A tap on an own half of the title readies that player, and taps start the next round, pause and mute. Carrying the pane needs a keyboard.

**The partner played by the computer.** Player 1 starts alone and leads. The partner walks over a lane when player 1 walks forward, and lifts with player 1 or when a car comes. It sees what is on the screen 0.3 seconds late, as a practised person does. These rounds have a count of their own, and the session record marks them with `partner: computer`.

**The second version.** 7 asks for one pane more, 8 makes the glass heavier (people start and stop more slowly), 9 gives quicker shoes. Each is a switch that holds from the next round on. The numbers stand in `SECOND_VERSION` in `src/tuning.js`.

## Commands

Run `npm install` in this folder once.

| Command | What it does |
|---|---|
| `npm run dev` | the game at `http://127.0.0.1:8200` while you change it |
| `npm run build` | the game as one file, `dist/index.html`, which opens without a server |
| `npm run build:session` | the same with the session record, in `dist-session/` |
| `npm run check:quick` | unit tests, build, and all three streets played with real keys |
| `npm run check:layout` | every text of every screen in three languages: inside the screen, apart from the others, readable on a phone |
| `node tests/sitting-browser.mjs` | the count of rounds and the computer partner, with real keys, after a build |
| `npm run check` | every check, run while nothing else runs |
| `npm run read:session -- <file>` | the measures of a saved session |

The address takes `?lang=en`, `ja` or `zh-Hans` and `?seed=7`: the same seed and the same keys give the same round.

## Where things stand

| Place | What it holds |
|---|---|
| `src/rules.js`, `src/tuning.js` | the rules as a pure function, and every number of the game |
| `src/bots.js`, `src/partner.js` | the programs that play in the model and the checks, and the computer partner |
| `src/scenes/`, `src/events.js`, `src/lessons.js`, `src/sitting.js` | the screens, what each event sounds and looks like, the lessons, the count of rounds |
| `src/art.js`, `src/looks/`, `src/sounds.js`, `src/locales.js` | pictures, sound and music as code, the texts |
| `model/` | the model: programs play hundreds of rounds in Node with the rules of the game. `TABLES.md` holds the results and the command for each table |
| `tests/README-NAMES.md` | the names that the checks use |

The model is agents' work and its people are assumed: it shows which ways over a street work, and people show whether it is fun. The Japanese and Chinese texts are drafts until a fluent person has read them.

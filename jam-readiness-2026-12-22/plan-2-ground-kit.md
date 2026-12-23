# The kit on 23 December 2026: demo day and 48 hours

State read: `main` at commit `295eed7`, in `/home/user/IndiaGames/.scratch/looks-build/`. Practice game: Same Potato at `6742fce`, in `/home/user/IndiaGames/.scratch/same-potato-build/`. Paths below are relative to `looks-build/`; `S/` stands for `templates/game-starter/`.

Evidence labels: **source** = source read in full, with its path. **measured** = measurement of this project, taken today, with its command in the section "Measurements". **recorded** = a figure that stands in a file of the repository and was not repeated today. **inference** = this author's own conclusion. All runs are automated demo QA by an agent. No person has played, seen or heard anything described here.

## Findings a planner must know

1. **A started game never comes back to its title.** After 65 seconds with no input, the title, the pause and the result each stand unchanged, in the sample and in Same Potato (measured, `idle-return.mjs`). Escape, Backspace, Home, T, Q and R do nothing on pause and result (measured, `title-press.mjs`). The way back is a reload with F5 or Command + R, which `docs/ggj-2027/sheets/booth-setup.md` gives as the step between two visitors (source).
2. **A half-started title waits for the next visitor.** One player's "Ready" still stands after 65 seconds (measured). The next person who presses the other key starts a round alone against an empty seat (inference from `S/src/scenes/title-scene.js`, `pressStart`).
3. **On the sample's title, one press starts a round for one player.** Space, Enter or a click starts the one-player round at once; a round for two needs the key 2 or a click on "2 players" beforehand (measured). A gamepad has no way to choose two players (source, `title-scene.js`). A game that offers two players alone (`OFFERED_MODES = ['duo']` in `S/src/modes.js`) waits for both, as Same Potato does (measured).
4. **The smallest text is 42 px of 1080, 3.9% of the screen height, on every screen of the sample; its capital letters are 31.5 px, 2.9%.** The same holds for the title and the result of Same Potato; its play screen starts at 56 px, 5.2% (measured, `text-sizes.mjs`, `potato-play-sizes.mjs`). The size is one constant, `SIZES.smallestText = 28` in `S/src/art.js`, chosen for a telephone (source). There is no size setting for a large screen. Whether this reads from the back of a room is unknown until a person reads it.
5. **The game draws 1280 × 720 pixels and the browser stretches them to the screen.** At 1920 × 1080 the canvas still holds 1280 × 720 (measured, `first-frame.mjs`), a stretch of 1.5; a 3840 × 2160 screen would stretch by 3 (inference). The submission pictures of `scripts/capture-play.mjs` are 1920 × 1080 files of the same 1280 × 720 drawing (source). Whether it looks blurred is for the owner's eye.
6. **Gamepads are read, with two holes in the starter.** Stick and button A play, any button starts and restarts (source, `S/src/scenes/`). The starter's pause can neither be opened nor closed by gamepad, and pad 1 and pad 2 are the only seats. Same Potato closes the pause with button A (source, its `pause-scene.js`), and that repair is not in the starter. A comment in `S/src/scenes/title-scene.js` states that a browser may refuse to count a gamepad button as the gesture that allows sound, so a demo started by gamepads alone can stay silent until a key or a click (source for the comment; the behaviour is not measured). No physical gamepad has been tried on any build (recorded, `S/README.md`, "Still open").
7. **Opening is fast, and the name is on the result.** From opening the file to the drawn title: 0.37 to 0.49 s for the sample, 0.36 to 0.39 s for Same Potato, five runs each (measured). The game's name stands at the top of both result screens at 60 px, 5.6% of the height (measured); that is about a third of its height on the title.
8. **The routines lag behind the starter and the scripts.** No file in `.claude/` names `check:quick`, `check:look`, the session build, `src/looks/`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js`, `scripts/package-submission.sh` or `scripts/capture-play.mjs` (measured with a search). An agent that follows `/jam-wave` as written runs the full check for every step, which took 7 min 24 s to 8 min 59 s on the busy machine of 22 December (recorded, `docs/ggj-2027/REHEARSAL-2.md`). `/jam-ship` names a booth and no demo before an audience. P9 of the plan of 22 December covers a part of this; the two submission scripts and the demo are outside its text.
9. **The last quarter of the jam has never been run on a new game.** Measured so far are the pick to the one file, by agents, on 22 December (recorded, `REHEARSAL-2.md`). Without a figure: the draw with three pitches, a night, the export with its package, the play link from freeze to readback, the upload, the booth, the demo. The first dates that would give them are the practice day of today and 10 January (inference).
10. **Three gates rest on people and none has been tried.** The kit holds complete sheets for gates 1 to 6 (source, `docs/ggj-2027/sheets/`). The unknowns that decide a demo are the size of the text at the owner's distance, the sound in a room, and whether two volunteers start alone.

## Capabilities

### The list "After rehearsal 2" of `docs/jam-readiness-2026-12-22/PLAN.md`

| Item | State | What shows it |
|---|---|---|
| At most four repairs, each named by a reading, with a check that fails on the pair's commit | exists in part | The readings M1 to M14 are written in `docs/ggj-2027/REHEARSAL-2.md`, and `npm run read:session` prints M1 to M6, M11, M12 (source, `S/README.md`). The repairs need the session of 2 January. |
| A way to the title from the result | missing | Measured: finding 1. `S/src/scenes/over-scene.js` starts only `play`. |
| A way to the title from the pause | missing | Measured: finding 1. `S/src/scenes/pause-scene.js` only resumes. |
| One idle time per game, taken from the log | missing | Measured: 65 s without a change on title, pause, result. The session log holds the times from which it could be taken (source, `S/src/session-log.js`). |
| Full screen | missing in the game | No call for full screen in `S/src/` (measured with a search); the key F changes nothing (measured). The browser's own key F11 is a line of `sheets/booth-setup.md` (source). |
| Menus by gamepad | exists in part | Start and restart: yes. Choice of players, language, pause, resume, mute, volume: no (source, `S/src/scenes/`, `S/src/controls.js`). |
| Text at the size of the owner's reading at two metres | missing | One fixed size (finding 4). The owner's reading is step 4 of `sheets/laptop-check.md` and has not arrived. |
| The game's name on the result screen | exists | Measured: `SPARK` and `SAME POTATO`, 60 px. |
| The demo on the title, played by the bot policies | missing | The policies are pure functions in `S/src/bots.js`, and only the tests import them (source). The title stands still except for one blinking line. |
| Impact in three strengths | missing | `S/src/feel.js` has shake, flash, burst and words with free numbers for each event, and no named strengths and no brief halt of the game on a hit (source). |
| A walk through every event in the browser | missing | `S/tests/events.test.mjs` checks the list of events in Node; the sound check renders every sound (source). No command shows each event on the screen. |
| A bot table as a command | exists in part | `npm run check:quick -- 1 2 3` prints the scores for each seed (source, `S/tests/quick.mjs`). A table of plan against plan, as question Q5 of `sheets/pitch-table-questions.md` asks, is missing. |
| The submission package | exists; no run on a jam game is recorded | `scripts/package-submission.sh`, `scripts/capture-play.mjs`, `sheets/submission.md` (source). Its box "The two scripts have run once on the game" in `REHEARSAL-3.md` is open. |
| The sheet for gates 5 and 6 | exists | `docs/ggj-2027/sheets/gates-5-and-6.md`, with a demo page (source). |
| One night run with one long run | missing | `/jam-night` exists as a routine. `docs/ggj-2027/SWARM.md` states that no routine of that file has run in a session; the practice run of 22 December covered hours 0 to 7. Same Potato has no record of a night. |
| The owner's voice and pen in the game | missing | `S/src/` loads no sound file and no picture, and all sound is synthesized (source). A path for a recorded sound inside the one file does not exist. |
| The minute on stage, on one card | exists in part | The form is in `sheets/gates-5-and-6.md`. The words belong to the owner and are open. |
| The play link | exists in part | `scripts/export-development.sh` and `/jam-ship` prepare it; Pages serves other games' previews from `development/`. No game made from the starter has been published there (source: `development/` holds four older games). |
| Rehearsal 3 | exists as an outline | `docs/ggj-2027/REHEARSAL-3.md`. Its hours wait for the owner's hour of the demo. |

### Needs of a demo on a large screen

| Capability | State | What shows it |
|---|---|---|
| Opens by double click, without a network | exists | Measured from the `file://` address, both games. |
| Opens within a second | exists | Measured: finding 7. On this machine; the owner's laptop is unmeasured. |
| Two volunteers start together, each from their own side | exists with two players as the only mode | Measured: finding 3. |
| Each player is taught by one line on that player's own side | exists | `S/src/lessons.js` (source). Whether strangers learn from it is unknown. |
| The keys fit two people who stand | exists in part | W A S D with Space and the arrows with Enter share one keyboard; gamepads are read. No light-touch or homemade controller has a described path. |
| Alternative controllers | exists in part | A device that acts as a keyboard with the keys of `DUO_KEYS` in `S/src/controls.js` would play (inference). There is no table for other keys and no trial. |
| A picture that moves while nobody plays | missing | See "The demo on the title". |
| Text sized for the back of a room | missing | Finding 4. |
| A sharp picture on a large screen | missing | Finding 5. |
| Mouse pointer out of the picture | missing | The canvas keeps the ordinary pointer, `cursor: auto` (measured, `first-frame.mjs`). |
| Sound louder than the room, with a guard against overload | exists in part | Volume keys, limiter, levels measured on rendered sounds (recorded, `S/README.md`). It starts at level 8 of 10. Sound in a room is unheard. |
| A round short enough for the stage | exists | 30 s in the sample (`S/src/tuning.js`), 75 s in Same Potato (its `src/tuning.js`) (source). |
| A result that names the winner and stays | exists | The result holds for 2 s (source, `S/src/tuning.js`), then stands until a new press (measured, `idle-return.mjs`, `title-press.mjs`). Any press of Space or Enter afterwards wipes it, also while the owner still speaks (inference). |
| A look that carries on a projector | exists in part | Three looks and a reader for contrast and outlines, `npm run check:look` (source). Two of the owner's five picks are files. The reader makes no claim about a projector (`S/README.md`). |
| A substitute when the game stops on stage | exists in part | The standby rule of `REHEARSAL-2.md` for the pair (source). The demo page has no such line. |
| A film of the demo as a spare | exists in part | `capture-play.mjs clip` writes a silent MP4 of ten seconds or another length (source). A full round with sound is missing. |

### Needs of a 48-hour jam

| Capability | State | What shows it |
|---|---|---|
| Theme to three pitches, with a check | exists | `/jam-kickoff`, `sheets/pitch-table-questions.md`. The routine does not name that sheet (measured with a search). |
| A scaffold that runs from the opening minute | exists | `scripts/new-game.sh` (source); used on 22 December, pick to a checked round in 43 minutes (recorded). |
| A check of seconds for each change | exists | `npm run check:quick`, 8 s alone (recorded, `S/README.md`). |
| Several agents at once, one writer for each file | exists in part | `/jam-wave`. The wave card in `S/WAVES.md` and the roles name `src/art.js` for the artist and leave out `src/looks/`, `src/events.js`, `src/feel.js`, `src/lessons.js` (source). |
| Two players and one player at one device | exists | `S/src/modes.js`; measured rounds for two. |
| More than two players | missing | `MODE_PLAYER_COUNTS` holds 1 and 2; keys, screen halves and seats are made for two (source). |
| Three languages | exists | `S/src/locales.js`. ja and zh-Hans are unreviewed drafts (source). |
| Two different halves of a round, such as day and night | missing | One play scene and one round state (source, `S/src/rules.js`, `S/src/scenes/play-scene.js`). A phase would be written on the day (inference). |
| A round with progression or purchases across rounds | missing | Nothing passes from one round to the next except mode and input (source, `over-scene.js`). |
| Work while the owner is away | exists as a routine, unproven | `/jam-night`. |
| Usage budget for each wave | exists | `docs/ggj-2027/SWARM.md`; nine briefs took 27 points of a 5-hour window, with other sessions in it (recorded, `REHEARSAL-2.md`). |
| The site's hours, 11:00 to 23:00, in the schedule | missing | `docs/ggj-2027/PLAYBOOK.md` counts 48 hours from the theme with development up to hour 45, and says that the site's schedule replaces the last three rows. `BRIEF.md` states the hours, uploads from 14:00, demos at 15:00 and awards at 17:00. Which 48 hours count is open. |
| Independent review before the link | exists | `/pr-review`, `independent-reviewer`. The minutes it takes in a jam are unknown. |
| Credits, AI statement, licence line | exists in part | `sheets/ai-statement.md`, `sheets/submission.md`, licence texts beside the build. The scaffold has no `LICENSE` file, and `package-submission.sh` does not check for one (source). |

## Measurements

Machine of this session, headless Chromium through Playwright, viewport 1920 × 1080, address `?lang=en&seed=7`, real key and mouse events, no change to the games. Load average before the timing run: 0.1. Scripts and their full output stand in `/home/user/IndiaGames/.scratch/plan-2/ground-kit/`. Command form, run in that folder: `TMPDIR=$PWD/tmp node <script>`, where `tmp` is a folder inside it.

| Build | File | SHA-256, opening characters |
|---|---|---|
| Sample | `S/dist/index.html` | `c14247f66922` |
| Same Potato | `/home/user/IndiaGames/.scratch/same-potato-build/same-potato/dist/index.html` | `2af0b5cbdf7f` |

| Question | Sample | Same Potato | Script |
|---|---|---|---|
| Opening the file to the drawn title, s, five runs | 0.49, 0.40, 0.42, 0.37, 0.38 | 0.36, 0.37, 0.36, 0.39, 0.36 | `first-frame.mjs` |
| The same with the start of the browser, s | 1.13, 0.76, 0.69, 0.67, 0.70 | 0.77, 0.81, 0.79, 0.82, 0.81 | `first-frame.mjs` |
| Pixels drawn, pixels shown | 1280 × 720, 1920 × 1080 | 1280 × 720, 1920 × 1080 | `first-frame.mjs` |
| Title: Space | Starts a round for one | Player 1 ready, title stays | `title-press.mjs` |
| Title: Enter | Starts a round for one | Player 2 ready, title stays | `title-press.mjs` |
| Title: click on the left half | Starts a round for one | Player 1 ready, title stays | `title-press.mjs` |
| Title: 2, then Space | Two players chosen, player 1 ready, title stays | 2 does nothing | `title-press.mjs` |
| Title: L | Next language | Next language | `title-press.mjs` |
| Title: A, arrow up, Escape, F, P | Nothing | Nothing | `title-press.mjs` |
| Pause and result: Escape, Backspace, Home, T, Q, R | Nothing | Nothing | `title-press.mjs` |
| Result after its hold: Space | Next round | Next round | `title-press.mjs` |
| Title after 65 s with no input | Title | Title | `idle-return.mjs` |
| Title with player 1 ready, after 65 s | Player 1 still ready | Player 1 still ready | `idle-return.mjs` |
| Pause after 65 s | Pause | Pause | `idle-return.mjs` |
| Result after 65 s | Result | Result | `idle-return.mjs` |
| The game's name on the result | "SPARK", 60 px, 5.6% | "SAME POTATO", 60 px, 5.6% | `text-sizes.mjs` |

**Smallest text**, in screen pixels at 1080 px of height. The font size is read from the game's own text objects with their scale; the capital height is the measured height of the letter H in the same object.

| Screen | Sample | Same Potato |
|---|---|---|
| Title | 42 px, 3.9% (capital 31.5 px, 2.9%): the controls of each player, the shared keys, language, version | 42 px, 3.9% (31.5 px, 2.9%): the same lines |
| Title, the line that says how to start | 48 px, 4.4%, for two; 54 px, 5.0%, for one | 48 px, 4.4% |
| Play | 42 px, 3.9% (31.5 px, 2.9%): the numbers for a gain and a lost life. Clock and scores 45 px, 4.2%. Lessons 51 px, 4.7% | 56.3 px, 5.2%: the price on the smallest potato, at rest. Clock and purses 72 px, 6.7% |
| Result | 42 px, 3.9% (31.5 px, 2.9%): "2 players". Scores 45 px, 4.2%. Winner 54 px, 5.0% | 42 px, 3.9% (31.5 px, 2.9%): "2 players". Scores 48 px, 4.4%. Winner 72 px, 6.7% |

- The sample was measured in play and on the result with two players, in the look `plain`, in English. The combo text did not appear in that round; its size in `S/src/scenes/play-scene.js` is the same 28 world px (source).
- `text-sizes.mjs` prints 0 px for one line of Same Potato, because a new potato grows from nothing with its price on it. `potato-play-sizes.mjs` reads the price at rest, and that figure stands in the table.
- Arithmetic for a room (inference): a capital letter of 2.9% of the screen height covers about 33 minutes of arc at three screen heights of distance, 20 at five and 12 at eight.

**Gamepad** (source, no measurement): the starter reads gamepads in `title-scene.js`, `play-scene.js` and `over-scene.js`, switched on by `input.gamepad` in `S/src/main.js`. `pause-scene.js` has none. Same Potato reads them on all four screens through `onPadPress` in its `src/controls.js` and `src/pads.js`, button A alone.

**Not measured**

| Measurement | Reason |
|---|---|
| A gamepad in the running game | Headless Chromium has no gamepad, and the project's rules forbid a stand-in. |
| Sound at the start by gamepad alone | The same. |
| Frame rate on the demo machine | This machine draws without a graphics card; the figure would say nothing about the laptop. |
| Time for the submission package and the play link | The packaging installs and writes outside the folder allowed for this task. |
| Pause text sizes in pixels | Outside the task's three screens; the smallest is the same 28 world px in the source. |
| Behaviour in the looks `slant` and `house-lights` | The sizes come from the scenes and `S/src/art.js`, which all looks share (source). |

## Unknown

- Whether anybody can read the smallest text from two metres or from the back of the room.
- Whether the picture looks blurred on a projector or an LED wall, and that screen's own pixel count.
- How the sound carries in the room, and whether a start by gamepad brings it.
- Whether two volunteers start, learn and restart with no help.
- The minutes from freeze to a play link that has been read back.
- What a night run yields.
- Which 48 hours count at the owner's site, who decides its awards and by what, and whether the owner's own laptop drives the large screen.

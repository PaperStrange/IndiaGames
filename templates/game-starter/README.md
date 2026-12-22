# Game starter

A playable browser game to start a new game from: Phaser for scenes, physics, input, particles and scaling, Tone.js for synthesized sound and music, i18next for English, Japanese and Simplified Chinese, and Vite for the build. Versions are pinned in `package.json`. The project holds no image or audio files. It is the runnable companion to the design prompts in `templates/game-demo/`.

Start a game on a branch named after it with `scripts/new-game.sh <slug>`, then replace the sample game. `scripts/export-development.sh` turns the result into a versioned `development/<game-id>/<version>/` export with a build manifest.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests: rules, bots, lessons, events, looks, locales and language setup
npm run build          # writes dist/index.html, the whole game in one file
npm run build:session  # writes dist-session/index.html, the file for a session with people
npm run test:browser   # plays both builds in Chromium with real key, mouse and touch events, and measures the look of the game
npm run check          # unit tests, both builds and the browser suites, in that order
npm run check:quick    # unit tests, build and one round by two bots in stepped time
npm run check:look -- <look ids>   # build, then measures each named look on every screen
npm run read:session -- <session-*.json>   # prints the measures of a saved session
```

**One file**: `dist/index.html` holds the whole game. It opens by double click, without a server, and the same file goes to itch.io or a jam site. The licence texts of the code inside it lie beside it: `third-party-notices.txt`, written by the build, and the two files of `public/` for Vite and for eventemitter3, which Phaser carries inside its own file. Pass the folder on as a whole.

**A session with people**: `dist-session/index.html` is the same game with two changes. Its title screen leaves out every sentence that explains the game (the text inside the `__SESSION_BUILD__` condition of `title-scene.js`), so the players say themselves what they see. It also keeps a log in memory: which screen shows, every key, finger and gamepad press, page errors, and gaps between two frames above 50 ms. The key 0 saves the log as `session-<time>.json` in the browser's download folder, on any screen and as often as wanted, and also after an error has stopped the game. The name of the file shows at the lower left for four seconds. Closing or reloading the page clears the log, so press 0 before that. `npm run read:session` prints the measures M1 to M6, M11 and M12 of `docs/ggj-2027/REHEARSAL-2.md` and the page errors: the seconds to the first round, to each player's first steering and first action, the actions per round, the first full round, the time on the result screen and the input that ended it, the restarts, the frame gaps and the most keys held at once.

`npm run check:quick` is the check to run after every change. Two bots (`src/bots.js`) play a whole round with real keys while the check moves the game forward 1/60 second at a time, so a round takes seconds and its scores stay the same however busy the machine is. It stops when a round cannot start, pause, resume, end or start again, when a player's keys do nothing while the other player holds theirs, when both action keys at the same moment raise an error, and on any page error. `npm run check:quick -- 1 2 3` plays the seeds 1, 2 and 3 and prints their scores; a change that leaves the rules alone leaves the scores alone. Several checkouts can run it at once; one folder holds one build at a time. On four processor cores it takes 8 seconds alone and 13 seconds with five checkouts at once.

`npm run check:look -- plain` is the check to run after every change to a look; without an id it measures the look of the game, and so does `npm run check`. It reads the pixels of the canvas while the game runs: every text on every screen in each language needs a contrast of 4.5 to 1 against its ground, each player needs 3 to 1 against the ground in each of its figures (usual, cooling down, dashing at rest) at every moment that is measured, and the outlines of the two players may share at most 0.6 of their joint area. The first two limits are those of WCAG 2.2 (1.4.3 and 1.4.11); the third is the team's own. The check prints every measure and lists all problems at the end. Whether a look is good, and whether it reads on a projector, is for people to say.

The game's own clock moves in these steps: `delta` in `update`, and `this.time` for a delayed call. A tween follows the clock on the wall, so a rule never waits for a tween.

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable random sequence, `?look=plain` for a look of `src/looks/` by its id, `?debug` to draw the physics bodies.

## Files and their owners

Each file has one owning role, so several agents can work at the same time.

| File | Holds | Owner |
|---|---|---|
| `src/tuning.js` | Every tuning number | game-designer |
| `src/rules.js` | Pure rule functions, tested in Node | gameplay-engineer |
| `src/scenes/*.js` | Scenes: boot, title, play, pause, over | gameplay-engineer |
| `src/modes.js` | The player counts, and which modes the title screen offers | gameplay-engineer |
| `src/controls.js` | One action per key press, the two players' keys by physical position, touch targets, the mute control | gameplay-engineer |
| `src/motion.js` | The player's reduced-motion setting, read in this one place | gameplay-engineer |
| `src/bots.js` | The rules by which a bot plays a player, tested in Node | gameplay-engineer |
| `tests/game.mjs` | What every browser check knows about this game: the keys of each player, the names of the action and of the thing to gather, the textures of each player, how to read a round and its effects, the bot of each player. A new game rewrites it | gameplay-engineer |
| `src/lessons.js` | What each player is taught during a round, in which order, and the line of text on that player's side | gameplay-engineer |
| `src/events.js` | What happens in the game, each event with its sound and its effects | gameplay-engineer |
| `src/feel.js` | `happen(scene, id, details)`, and how each effect looks, in motion and at rest | gameplay-engineer |
| `src/look.js` | What a look has to give, checked at the start, and which look the game uses | gameplay-engineer |
| `src/session-log.js`, `tests/session-measures.mjs` | The log of a session with people, and how its measures are calculated. A new game keeps both as they are | gameplay-engineer |
| `tests/look-browser.mjs`, `tests/look-measures.mjs` | How a look is read from the canvas, and the limits it has to keep. A new game keeps both as they are | gameplay-engineer |
| `src/main.js`, `src/i18n.js`, `vite.config.js`, `public/`, the rest of `tests/` | Game setup, language setup, build, licence texts, tests | gameplay-engineer |
| `src/looks/*.js` | One file per look: every colour, the text styles, the two players, the ground of each screen. `index.js` lists them and names the look of the game | game-artist |
| `src/art.js` | Texts, buttons and marks in the colours of the look, smallest sizes, every other texture | game-artist |
| `src/sounds.js` | Instruments, sound effects, music, the mute state | audio-designer |
| `src/locales.js` | All player-facing text in three languages | writer-localizer |
| `DESIGN.md` | The design record | game-designer |
| `WAVES.md` | The clock, the usage readings, the wave cards, the night list and the cut proposals | producer |

## Controls

The title screen offers "1 player" (the default) and "2 players", by the keys 1 and 2 or by the two buttons. With one player, Space, Enter, a gamepad button, or a click or tap elsewhere starts the round. With two players the title screen shows each player's keys on that player's side, and the round starts when both have pressed, in either order: player 1 presses Space, a button of gamepad 1, or taps the left half; player 2 presses Enter, a button of gamepad 2, or taps the right half. The side of the player who pressed first reads "Ready". The next round keeps the mode. The result stays for two seconds (`input.resultHoldSeconds` in `src/tuning.js`); after that one press of either player, begun after the hold, starts the next round.

| Action | 1 player | 2 players: player 1 | 2 players: player 2 |
|---|---|---|---|
| Steer | Arrow keys or W A S D; a held finger or mouse button anywhere; gamepad 1 stick | W A S D; a finger held in the left half of the screen; gamepad 1 stick | Arrow keys; a finger held in the right half; gamepad 2 stick |
| Dash | Space; a quick tap or click; a second finger; gamepad button A | Space; a quick tap or a second finger in the left half; gamepad 1 button A | Enter; a quick tap or a second finger in the right half; gamepad 2 button A |
| Pause, resume | P or the pause control; P or a tap resumes | the same | the same |
| Mute | M or the mute control, on every screen | the same | the same |
| Language | L or the language control, on the title screen | the same | the same |

In two-player mode the keys are read by their physical position (`KeyboardEvent.code`), so the two clusters stay where they are on AZERTY and JIS keyboards. The two sets share no key, and neither uses a modifier key or a key the browser keeps for itself. Two people at one device hold it in landscape, one at each short edge.

**Fixing the mode for a jam game**: `OFFERED_MODES` in `src/modes.js` lists the modes the title screen offers, the first one being the default. Set it to `['solo']` or `['duo']` and the title screen shows no choice, the keys 1 and 2 do nothing, and every round uses that mode. That one line is the whole change: `tests/browser.mjs` reads `OFFERED_MODES` too. With one mode offered it skips the checks of the mode choice, counts the title screen's touch targets without mode buttons, runs the two-player checks only when `duo` is offered, and runs every other check in the offered mode with player 1 (the arrow keys in one-player mode, W A S D in two-player mode, Space for the dash in both, and the pointer in player 1's part of the screen). On 2026-12-22 `npm run check` passed with both modes offered (66 browser checks), with `['solo']` (41) and with `['duo']` (61).

## How the pieces work

- **Scenes** are Phaser scenes. `play-scene.js` keeps the whole state of a round in `this.state`, which is rebuilt each time the scene starts. Its shape comes from `createRoundState` in `src/rules.js`: `mode` and `players`, a list with one entry per player (score, lives, combo, safe seconds, dash state). The rule functions in `src/rules.js` return a new round each time.
- **Two players**: a mote counts for the player who touches it, and a shade's touch costs that player a life. A player without lives is out and leaves the field while the other plays on; from that moment until the round ends, that player's side of the HUD is dim and shows no hearts, and that player's dash key makes no sound and shows no mark. Each shade chases the nearest player who is still in. The round ends when the time is up or every player is out, and the result screen gives each score, the total and the leader, or names a tie. Player 1 is a yellow circle and player 2 a green triangle; each player's mark, score, lives and combo stand on that player's side of the HUD.
- **Events**: a scene says what happened, for example `happen(this, 'pickup', { x, y, words, combo })`, and `src/events.js` says what the player hears and sees: `pickup: { sound: 'pickup', effects: { burst: { count: 8 }, words: { role: 'gain' } } }`. A new kind of event is one line there and one call in a scene. The unit tests stop on an event without a sound, on an event without an effect that a player with reduced motion sees, and on a scene that plays a sound or shakes the camera by itself.
- **Lessons**: during a round each player reads one line at the lower edge of that player's side, with that player's own control in it: "W A S D: gather the motes", then "Space: dash THROUGH a shade". A line ends when its player has done what it says, and the other player's line stays. After the last lesson, and for a player who is out, the line is gone. `LESSONS` in `src/lessons.js` lists the lessons, the scene calls `this.lessons.learn(index, id)` when a player has done one, and the names of the controls follow what the player pressed to start: keys, touch or gamepad.
- **Looks**: a look is one file in `src/looks/`. It names its colours and gives a colour to each role, a style to each kind of text (colour, plate, weight, angle), three drawings to each player (usual, cooling down, dashing at rest) and a ground to each screen. `src/look.js` describes every part. A look with a missing part, or with a colour that has no name in its list, stops the game at the start and names the part. The touch circle of a player keeps its radius from `src/tuning.js`, whatever the size of the drawing.
- **Input**: `onKeyPress` in `src/controls.js` runs an action once for each press of a key, and `onCodePress` does the same for a physical key position; `trackHeldCodes` keeps the set of held positions for the two-player keys in `DUO_KEYS`.
- **Dash**: while the dash cools down the player is drawn as an outline. A dash press during that time is refused with a short sound (`refuse` in `src/sounds.js`) and a ring with a bar on the player for 300 ms. Each player's dash has its own noise voice, so two dashes at the same moment both sound.
- **Result screen**: the name of the game stands above the result, so that a photo of the screen names it. During the hold three dots light up one after the other. When the hold ends, the prompt for the next round takes their place, and from then on a new press counts. A key or finger held through the hold starts nothing.
- **Upright touch devices**: when a touch device's viewport is taller than wide, a page-text hint (20 CSS px, `#turn-hint` in `index.html`) asks the player to turn the device, and a running round pauses. Turning the device back removes the hint and continues the round; a round the player paused stays paused.
- **Sound** starts on the first key press, click or tap, on any screen and whatever that input does in the game, which is when browsers allow audio. A round can start before the sound does, and the sound joins it. The mute state can be set before that.
- **Focus**: inside another page's frame, such as an itch.io game page, the player's first mouse click gives the game keyboard focus (`input.mouse.preventDefaultDown: false` in `src/main.js`). The game itself never calls `window.focus()` (`autoFocus: false`).
- **Reduced motion**: when the player's system asks for reduced motion (`prefers-reduced-motion`, read in `src/motion.js`), the blinking prompts stand still, a still burst image takes the place of the particles, a score number and the "-1" of a lost life appear at rest above their event, a dash shows the `player-dash` texture at the player's usual size, the camera shake and flash are off, and the three dots of the result screen stand still. The outline of the cooldown, the mark of a refused dash and the dim side of a player who is out are still forms in every setting.
- **Sizes**: the world is 1280 x 720 world px and scales to fit the window. `SIZES` in `src/art.js` gives the smallest text (28 world px) and the smallest touch target (88 world px). On an 844 x 390 landscape phone these are 15.2 and 47.7 CSS px.
- **Languages**: each language uses only its own text (`fallbackLng: false`), and `t()` in `src/i18n.js` throws when a key is missing in the active language.
- **Tests** read the running game through `window.game`, the Phaser game instance. `tests/quick.mjs` and `tests/session-browser.mjs` open the built files from their `file://` address; `tests/browser.mjs` drives the build from a local server with real keyboard, mouse and touch events: a full round by keyboard in each mode, the game inside a plain and a sandboxed frame in each mode, reduced motion for both players, sizes on a landscape phone in three languages and two modes, touch play from the first tap to the next round, two simultaneous touches, and the turn hint. Its waits follow the game, so that they hold on a busy machine. The first round by keyboard is played in real time. Every other wait for the end of a round moves the game forward in steps of 1/60 second (`takeOverTime` in `tests/page.mjs`), and the answer to an input may take 600 game frames (`FRAME_LIMIT`). The last check plays seed 1 twice, once with every step drawn and once with none drawn, and asks for the same result. The keys, names and textures of this game stand in `tests/game.mjs`, which all browser suites share.

## The sample game

Spark: gather motes, dash through shades, last thirty seconds, alone or with a second player at the same device. It shows the intended level of feedback: every dash press of a player who is in the round gets an answer in sound and on the screen, a refused press included, and every gain or loss shows its number.

## What has been checked

By an agent on 2026-12-22, as automated demo QA in headless Chromium: 52 unit tests pass, both builds succeed, and 66 browser checks, 7 session checks and the 4 measures of the look `plain` pass with no page error, console error or failed request beyond the one error that a session check raises on purpose.

- **One file and the session log**: both builds open from their `file://` address. The public one plays a round for two from start to restart with sound, and the key 0 does nothing there. The session build shows no tagline in en, ja and zh-Hans. Its log agrees with the presses of the check: the actions of each player, how the round ended, the key that started the next round, and seven keys held at once. A round started by two fingers is in the log with the place of each finger. After an error inside a game step has stopped the game, the key 0 still saves the log, and the log names the error.
- **Dashes at the same moment**: Space and Enter pressed together eight times, and two dashes inside one game step three times; the round goes on each time with no sound error.
- **Refused dash**: a dash pressed during the cooldown shows the outline and the mark on the player who pressed, and that player looks as usual again after the cooldown, for player 1 and player 2 and with reduced motion. Each refused press in a quick row creates the two oscillators of its sound.
- **Start and sound**: a round starts without a user gesture, and the first key press after that starts the audio.
- **Result screen**: the name of the game shows for one and for two players in each language. The prompt shows after two seconds of the game clock. Until then three dots light up one after the other, and with reduced motion they stand still. While both players keep pressing their dash keys the result stays for the whole hold, and a new press after the prompt starts the next round. A held Space key and a held finger start nothing.
- **A player who is out**: the side of that player stays dim and without hearts in every recorded frame until the result screen, also with reduced motion. That player's dash key starts no dash and no sound.
- **Start for two**: two presses of Space alone, and a tap on the right half alone, leave the title screen in place and show that player as ready. The press of the other player then starts the round, also after a change of language in between.
- **Lessons**: in every recorded change of a round, by keys and by touch, in each language and each mode, each player's line follows that player's own motes, shades and lives and lies on that player's side. With real keys, player 1's first mote turns player 1's line into the next one and leaves player 2's line in place.
- **Two players**: the keys 1 and 2 and a tap on either button choose the mode; a tap on a button does not start the round. Over five runs of 0.4 seconds each, with D and the left arrow held together, player 1 moved right and player 2 left in the same frame in 29 to 30 of 31 to 32 recorded frames, and with W and the down arrow, player 1 moved up and player 2 down in 27 of 28 frames; the check asks for such movement in at least half of the recorded frames, a share that holds at any frame rate. Space dashes only player 1 and Enter only player 2. In a plain and in a sandboxed frame, one click on the "2 players" button gives keyboard focus, after which both key sets move both players in the same frames. Two touch points at once steer both players about 220 world px each; a second finger in the right half dashes only player 2, a quick tap in the left half only player 1. In a round where player 1 walks into shades, player 1 is out with 22 to 23 seconds left while player 2 plays on, and the result screen gives both scores, their total and player 2 as the leader. A round in which neither player moves ends 0 to 0 and the result screen names a tie. With reduced motion, player 2's dash shows the `player-two-dash` texture at the usual size with no particle.
- **Turn hint**: on a touch phone at 390 x 844 the hint shows as page text of 20 CSS px in en, ja and zh-Hans, and the round pauses with its clock still; at 844 x 390 the hint is gone and the round continues.
- **Screens inside the viewport**: at 844 x 390 (three languages) and at 1280 x 800 (en), in each mode, the canvas lies inside the viewport on the title, play, pause and result screens, and every text and touch target lies inside the world.
- **Keyboard**: the language switch, a full round to the result screen, the next round, pause and resume. One press of M followed at once by another key toggles the sound once. M mutes and unmutes on the title screen, during play, while paused and on the result screen.
- **Frames**: in a plain frame and in a frame with `sandbox="allow-scripts allow-same-origin"`, the game has no focus before the player acts and has keyboard focus after one mouse click. Holding the right arrow key for 0.4 seconds then moves the player 128 to 142 world px, and Space dashes. A held mouse button steers, a drag selects no text in the game or in the host page, and a quick click dashes.
- **Reduced motion** (`reducedMotion: 'reduce'`): the title screen and the result screen run no tween. Over 43 to 48 recorded frames a dash and a pickup show a still burst and a still score number, with no particle, no tween and the player at its usual size. Over about 660 steps of the game in which the player loses three lives, each loss shows "-1" and a still burst, and the camera does no shake and no flash. In a run with the default setting the same recorder sees the blinking prompt, the particles and the larger player.
- **Landscape phone, 844 x 390, by touch**: on the title, play, pause and result screens the smallest text is 15.2 CSS px and the smallest touch target 47.7 x 47.7 CSS px in each language and each mode. The widest line is 1091 world px in en, 1163 in ja and 920 in zh-Hans, of 1280, and every line and touch target lies inside the world. These widths come from the fonts installed on the test machine. A tap starts a round, a held finger steers, a second finger and a quick tap dash, the pause control pauses, the mute control works on all four screens, and a new tap on the result screen after its hold starts the next round.

## Still open

- Play by a person, two people sharing one keyboard or one tablet, listening to the sound, fluent review of the Japanese and Simplified Chinese text, physical phones and tablets with their own fonts, physical AZERTY and JIS keyboards, a physical gamepad, browsers other than Chromium.
- **Portrait phones**: at 390 x 844 the canvas is 390 x 219 CSS px, the smallest text 8.5 CSS px and the smallest touch target 26.8 x 26.8 CSS px; on a touch device the turn hint covers it. A game meant for portrait phones needs its own layout.
- **Touch inside a frame**: a touch tap inside a frame starts the round, and a held finger steers. The tap gives the frame no keyboard focus: in a plain and in a sandboxed frame the frame's `document.hasFocus()` is false after the tap, and a held arrow key moves the player 0 world px.

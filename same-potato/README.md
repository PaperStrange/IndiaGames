# Same Potato

Sell each other the same potato, for more money each time, until it bursts on somebody. Two people play at one device with one key each.

Phaser runs the scenes, the input, the particles and the scaling, Tone.js makes the sound and the music, i18next holds English, Japanese and Simplified Chinese, and Vite builds one file. Versions are pinned in `package.json`. The project holds no image or audio files.

## The rules

- There is one potato, and its price is written on it. The price starts at 10, grows by 32 percent each second and jumps by 8 percent with each sale.
- A press of either player moves the potato to the other hand. The taker pays the price that is written on it, and whoever pressed gives up a tenth of that price to the neighbour: a seller receives a tenth less, a buyer who grabs pays a tenth more. Coins move between the two purses and never appear or disappear. For one second the amount stands beside both purses, with a minus for the payer and a plus for the receiver.
- The potato flies for 0.35 seconds. A press in the first 0.7 seconds of a round, during the flight, or between two potatoes, changes nothing in the round and gets a small answer: the hand moves, a mark shows on it, and a short sound plays.
- Each potato has a hidden limit between 20 and 200, drawn evenly on a logarithmic scale. When the price passes it, the potato bursts in the hand that holds it. A potato that passes its limit in flight bursts when it reaches its buyer. Nothing on the screen or in the sound depends on the limit before the burst.
- A burst moves no coin, because its holder paid when the potato arrived. A crossed coin beside the burst potato shows what this holder paid for it, and 0 for a potato that appeared in that hand.
- After 1.5 seconds a new potato appears in the loser's hand, free of charge. The round clock runs on.
- The round lasts 75 seconds. The bell bursts the last potato, and the richer player wins; equal purses are a tie. A buyer who cannot pay the written price pays every coin that is left, and a player without coins ends the round at once.
- The first holder and every limit come from Phaser's seeded random source, so `?seed=7` repeats a round for the same presses at the same moments.

Every number stands in `src/tuning.js`. This version is called "Small Potatoes": [`BALANCE.md`](BALANCE.md) compares its best plan with that of version 0.1.0.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm test               # unit tests: rules, bots, events, looks, locales, language setup and the session log
npm run build          # writes dist/index.html, the whole game in one file
npm run build:session  # writes dist-session/index.html, the file for a session with people
npm run test:browser   # plays both builds in Chromium with real key, mouse and touch events, and measures the look and the sounds
npm run check          # unit tests, both builds and the browser suites, in that order
npm run check:quick    # unit tests, build and one round by two bots in stepped time
npm run check:look -- <look ids>   # build, then measures each named look on every screen
npm run balance        # the tables of BALANCE.md: plans against each other, 600 rounds a cell
npm run read:session -- <session-*.json>   # prints the measures of a saved session
```

**One file**: `dist/index.html` holds the whole game. It opens by double click, without a server. The licence texts of the code inside it lie beside it: `third-party-notices.txt`, written by the build, and the two files of `public/` for Vite and for eventemitter3, which Phaser carries inside its own file. Pass the folder on as a whole.

**A session with people**: `dist-session/index.html` is the same game with two changes. Its title screen leaves out the sentence that explains the game (the text inside the `__SESSION_BUILD__` condition of `title-scene.js`). It also keeps a log in memory: which screen shows, every key, finger and gamepad press, page errors, and gaps between two frames above 50 ms. The key 0 saves the log as `session-<time>.json` in the browser's download folder, on any screen and also after an error has stopped the game. Closing or reloading the page clears the log. `npm run read:session` prints the measures M1 to M6, M11 and M12 of `docs/ggj-2027/REHEARSAL-2.md` and the page errors.

**The quick check** is the one to run after every change. Two bots (`src/bots.js`) play a whole round with real keys while the check moves the game forward 1/60 second at a time, so the coins at the end stay the same however busy the machine is. `npm run check:quick -- 1 2 3` plays the seeds 1, 2 and 3. A change that leaves the rules alone leaves the coins alone.

**After a change of a number in `src/tuning.js`**: run `npm run check`. The checks read the numbers from that file. `LOSING_SEED` in `tests/game.mjs` names a seed with which player 1 runs out of coins, and another set of numbers can ask for another seed.

The game's own clock is `delta` in `update` and `this.time` for a delayed call. A tween follows the clock on the wall, so a rule never waits for a tween.

URL switches: `?lang=en|ja|zh-Hans`, `?seed=7` for a repeatable random sequence, `?look=plain` for a look of `src/looks/` by its id.

## Files and their owners

| File | Holds | Owner |
|---|---|---|
| `src/tuning.js` | Every tuning number | game-designer |
| `src/rules.js` | Pure rule functions, tested in Node | gameplay-engineer |
| `src/scenes/*.js` | Scenes: boot, title, play, pause, over | gameplay-engineer |
| `src/modes.js` | The player count of the game | gameplay-engineer |
| `src/controls.js` | One action per key press, the key of each player, touch targets, the mute control, the volume keys | gameplay-engineer |
| `src/pads.js` | Which player a gamepad's button belongs to, tested in Node | gameplay-engineer |
| `src/motion.js` | The player's reduced-motion setting, read in this one place | gameplay-engineer |
| `src/bots.js` | The rules by which a bot plays a player, tested in Node | gameplay-engineer |
| `src/events.js` | What happens in the game, each event with its sound and its effects | gameplay-engineer |
| `src/feel.js` | `happen(scene, id, details)`, and how each effect looks, in motion and at rest | gameplay-engineer |
| `src/look.js` | What a look has to give, checked at the start, and which look the game uses | gameplay-engineer |
| `src/session-log.js`, `tests/session-measures.mjs` | The log of a session with people, and how its measures are calculated | gameplay-engineer |
| `tests/game.mjs` | What every browser check knows about this game: keys, textures, sounds, how to read a round and its effects, the bot of each player | gameplay-engineer |
| `tests/clip-turns.mjs` | Two players who trade like people, for the clip command of `scripts/capture-play.mjs` | gameplay-engineer |
| `src/main.js`, `src/i18n.js`, `vite.config.js`, `public/`, the rest of `tests/` | Game setup, language setup, build, licence texts, tests | gameplay-engineer |
| `src/looks/*.js` | One file per look: every colour, the text styles, the two hands, the ground of each screen. `index.js` lists them and names the look of the game | game-artist |
| `src/art.js` | Texts, buttons and marks in the colours of the look, smallest sizes, every other texture | game-artist |
| `src/sounds.js` | Instruments, each player's own sound, sound effects, music, the volume and the mute state | audio-designer |
| `src/locales.js` | All player-facing text in three languages | writer-localizer |
| `DESIGN.md` | The design record | game-designer |
| `WAVES.md` | The clock, the usage readings, the wave cards, the night list and the cut proposals | producer |

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Sell or buy | Space; a finger or the mouse button on the left half of the screen; button A of gamepad 1 | Enter; a finger or the mouse button on the right half; button A of gamepad 2 |
| Pause, resume | P or the pause control; P, a tap or button A of either player's gamepad resumes | the same |
| Mute | M or the mute control, on every screen | the same |
| Volume | The two keys to the right of 0 in the row of digits: the left one down, the right one up, on every screen | the same |
| Language | L or the language control, on the title screen | the same |

A press counts at the moment the key or the finger goes down, once for as long as it stays down. The round starts when both players have pressed on the title screen, in either order. The result stays for two seconds (`input.resultHoldSeconds`); after that one press of either player, begun after the hold, starts the next round.

## How the pieces work

- **The round** is one object, `this.state` of `play-scene.js`, rebuilt each time the scene starts. Its shape comes from `createRoundState` in `src/rules.js`. `advanceRound` moves the time and lists what happened; `pressKey` answers a press. Both return a new round.
- **Events**: a scene says what happened, for example `happen(this, 'burst', details)`, and `src/events.js` says what the players hear and see. A new kind of event is one line there. The unit tests stop on an event without a sound, on an event without an effect that a player with reduced motion sees, and on a scene that plays a sound or shakes the camera by itself.
- **The price** shows in four ways that all follow it alone: the number, the size of the black shape, the colour of the ground (green, amber from 30, red from 100) and the pitch of the squeak at each step of 12 percent.
- **The texts of the round** are four numbers: the price, the two purses and the clock.
- **The drawn keys**: each hand shows its own key, or a finger or a gamepad button when its player started that way, until that player's third press (`press.hintPresses`).
- **Looks**: the game uses `price-ground`: a flat ground in green, amber or red, and one large black potato with the price in cream on it. `plain` draws the same round in plain shapes. `src/look.js` describes every part of a look. A look with a missing part, or with a colour that has no name in its list, stops the game at the start and names the part.
- **Which player is that**: player 1 is the cream hand with round fingers on the left and sounds low, player 2 the black pointed hand with a cream edge on the right and sounds high.
- **Result screen**: the name of the game stands above the result. During the hold three dots light up one after the other, then the prompt takes their place.
- **Upright touch devices**: a page-text hint (`#turn-hint` in `index.html`) asks the players to turn the device, and a running round pauses until they do.
- **Sound** starts on the first key press, click or tap, which is when browsers allow audio. Every sound passes a limiter and a ceiling of -1 dBFS.
- **Focus**: inside another page's frame the first mouse click gives the game keyboard focus. The game itself never calls `window.focus()`.
- **Reduced motion**: the prompts and the drawn keys stand still, the potato takes its new size at once, coins stand in a row under the purse that receives them for 0.6 seconds, and a burst changes the figure with no shreds, no shake and no flash.
- **Sizes**: the world is 1280 x 720 world px and scales to fit the window. `SIZES` in `src/art.js` gives the smallest text (28 world px) and the smallest touch target (88 world px).
- **Languages**: each language uses only its own text, and `t()` in `src/i18n.js` throws when a key is missing in the active language.
- **Tests** read the running game through `window.game`. `canTradeUntil` in `tests/game.mjs` is the only reader of the hidden limit: the checks use it to choose a moment for a press, and the bots never see it.

## Still open

- Play by two people: no person has played this game. Whether it is fun, whether the rule is understood without the tagline, and whether two hands fit one keyboard or one tablet are open.
- Listening to the sound by ear, a fluent review of the Japanese and Simplified Chinese text, physical phones and tablets, a physical gamepad, browsers other than Chromium.
- **Touch inside a frame**: a tap gives the frame no keyboard focus, so a key pressed after a tap reaches the page around it.
- **Portrait phones**: the turn hint covers the game there.

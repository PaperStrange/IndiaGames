# Report of gameplay-engineer: the first playable of Get Off My Lawn

27 December 2026, 12:21 to 13:20 UTC. Every result here is automated demo QA: bots and scripts with real key and touch events in headless Chromium. Nobody has played the game, looked at it or listened to it.

## What two players can do

Both press on the title, and a round of 75 seconds starts. Each walks over the lawn and rips holes 80 ahead of the figure; a ring shows where the next hole will be while the key is ready. An open hole has a rim in the colour it will take and a sign of the player who ripped it. It throws out the other player ("OFF!"), and it closes after 1.8 seconds: won cells flash with "+8" and a full sound, and a hole that changes nothing shows an equals sign with a dull, quiet sound. The counters show the shares of the lawn, a star and a plate mark the leader, and "Most lawn wins!" stands under the clock and on the result. One press starts the next round. Keys, touch and gamepad are built; the checks press keys and touch. Three languages; the Japanese and Chinese texts are drafts.

Each player reads one lesson on that player's side: walk to where the colours meet, and "RIP a hole now!" only while a press would win eight cells or more. That player's own first such hole ends it.

## Numbers

1000 rounds each, "Act" against "Act", 32 seconds a set. Seeds from 5000, 20000 and 40000.

| Number | Limit | Model at 1.8 s | Build |
|---|---|---|---|
| N2, 8 cells by second 15 | 90% | 92.2% | 93.2%, 91.3%, 92.4% |
| Such holes in a round | | 12.8 | 12.7, 12.8, 13.0 |
| E2, of 1000 rounds | 100 | 108, 139 | 130, 108, 135 |
| Closings that change nothing | | 45% | 44.1%, 44.1%, 43.8% |
| Middle gap | | 74 cells | 76, 82, 82 |
| One colour gone | | 3.5% | 4.7%, 5.1%, 4.5% |

With holes of 1.4 seconds, rules and bots gave the same course as the game master's model in 100 of 100 rounds.

## Checks

| Check | Result |
|---|---|
| `npm run check:quick` | passed: 57 unit tests, the build, a round from start to restart (seed 1: 211 to 69) |
| `npm run check:layout` | passed for plain, slant and house-lights |
| `npm run check:look -- plain` | passed in three languages: lowest text contrast 6.40, lowest figure contrast 3.87 (the burst) |
| `npm run check:look -- slant` | passed: 13.39 and 4.68 |
| `npm run check:look -- house-lights` | passed: 7.45 and 3.63 |
| Outlines of the two gardeners | 0.46 to 0.56 of the joint area shared on slant and house-lights; limit 0.6 |
| `node tests/browser.mjs` | passed |
| `node tests/sound-browser.mjs` | passed: throw, closing and end stand 13 dB or more above the music |
| `node tests/frames-browser.mjs` | passed: the same round at 15, 30, 60, 75 and 120 frames a second |
| `npm run build:session` and `node tests/session-browser.mjs` | passed |
| A clip with `tests/clip-turns.mjs` | four clips written |

`npm run check` belongs to the lead and was not run.

## The clip

`node scripts/capture-play.mjs clip get-off-my-lawn get-off-my-lawn/dist <clip.mp4> --from 3 --seconds 10 --player get-off-my-lawn/tests/clip-turns.mjs`. With these keys both players end their lessons early: in two of two clips from second 1 no lesson stood on the screen at any moment of the clip, and so in both clips from second 6. The lists of texts hold "OFF!" and wins of eight cells or more. The bots play in real time, so every clip is another round: check the list of texts of the clip that is used.

## House lights, 13:48 to 14:25 UTC

The owner picked House lights. Its texts are bold, and a line that is wider than its side of the screen gets a smaller size. Four changes, one commit each:

| Commit | Change | Measured |
|---|---|---|
| `11a4c12` | The English lesson reads "go where colours meet" | The smallest text at 844 x 390 is 15.2 CSS pixels in each language; limit 14 |
| `48aa1ab` | The result screen shows the lawn as it ended, half as large, with both gardeners where they stood: the winner with raised arms, the other one tumbled. The other texts of the result moved closer together, "Time!" has 42 pixels and the name of the game 36 | `tests/result-browser.mjs`: the cells equal those of the round, and no text touches the lawn or a gardener, in three looks and three languages |
| `05a9d14` | The rim of an even hole is broken into dashes of 20 pixels | `tests/lawn.test.mjs`: 50% of an even rim is drawn, 100% with a colour ahead |
| `2b9c692` | The marks of the lawn are navy in House lights; `ember` and `moss` are gone | 3.20 and 3.60 to 1 on their cells, by the art director's calculation |

Passed on `2b9c692`: `check:quick` (63 unit tests), `check:layout`, `check:look` in full form for plain, slant and house-lights, `result-browser`, `browser`, `frames-browser`, `build:session` with `session-browser`. `browser:result` is part of `npm run check` from now on.

No check of a look measures the size of a text. `check:look` measures contrast, `check:layout` measures overlaps and the edges of the screen, and `tests/browser.mjs` measures the size, in the look of the game alone. A size limit of 14 CSS pixels at 844 x 390 in `check:layout`, which reads every look and language, would show such a line before the owner picks a look. This belongs in the starter.

## Choices where the rule leaves room

- The key works while a player stumbles, as the pitch says; the figure then shows the stumble.
- The mark of the next hole and the sign of a hole stay on the lawn when the middle of the hole lies outside it.
- The bot ignores one own hole that was ripped exactly 0.3 seconds ago, as the model does (`believed()`), so that the numbers stay comparable.
- The browser checks cannot play a round by chance: the rule has none, and `?seed` changes nothing in it.

## Entries for other owners

- **game-designer**: `DESIGN.md` says that each gardener can walk about on the title. This build waits for both presses there, as the brief of the lead says. The music does not go down while a dangerous hole is open. The line "No check has run on a build yet" under "Evidence" is out of date.
- **audio-designer**: all sounds are placeholders, `src/sounds.js`.
- **game-artist**: `src/looks/gardener.js` and `src/looks/lawn-cells.js` draw plain shapes. The outlines of the gardeners share up to 0.56 of their area, close to the limit.
- **writer-localizer**: `src/locales.js`. `tests/locales.test.mjs` stops on the word of the theme, on words with the same meaning and on "grows back". The sentence "Rip a hole in the other one's lawn, and it closes in the colour of its edge." shows on the public title and stays out of the session build.

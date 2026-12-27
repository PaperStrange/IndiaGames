# Report of gameplay-engineer: the first playable of Half of Your Teapot

27 December 2026, 11:05 to 11:50 UTC. Every result here is automated demo QA: bots and scripts with real key and touch events in headless Chromium. Nobody has played the game or listened to it.

## What two players can do

Both press on the title, and a round of 75 seconds starts. Each pot gathers honey (0 to 3 drops, seen inside it), the third drop makes its lid rattle for 1.7 seconds with spikes around the pot and a sound of its own, then the pot glows. A bump throws the other pot back, and up to eight pieces fly over and stay in the colour of their first owner with a golden line around them. The counters show the pieces, a star marks the one who leads. The result shows both pots as they ended, the counts, and the winner or a draw; one press starts the next round. Keys, touch and gamepad work. Three languages; the Japanese and Chinese texts are drafts.

## Numbers

1000 rounds each, "Act" against "Act", `node tests/measure-rounds.mjs`, about 50 seconds.

| Number | Limit | Model | Build |
|---|---|---|---|
| N2, eight pieces by second 15 | 90% | 91.4% | 91.7% |
| N2, bumps for eight pieces in a round | | 6.7 | 6.4 (8.7 bumps of three drops hit) |
| E2, rounds of 1000 turned by a press in the last ten seconds | 100 | 196 | 211 |

Rules and bot were compared with the game master's model at a rattle of 1.5 seconds: with the rounding of floating-point numbers made equal on both sides, 0 of 200 rounds differed. At 1.7 seconds and without that change, 39 of 200 rounds differed, each from some moment on: one threshold of "Act" (0.35 s before the glow) lies exactly on a step there, and rounding decides it.

## Checks

| Check | Result |
|---|---|
| `npm run check:quick` | passed: 61 unit tests, the build, a round from start to restart |
| `npm run check:layout` | passed for plain, slant and house-lights, 1170 layouts each |
| `npm run check:look -- --short slant` | passed: lowest text contrast 13.49, lowest figure contrast 3.34 (a red piece in flight) |
| `npm run check:look -- --short house-lights` | passed: lowest text contrast 7.45, lowest figure contrast 6.65 |
| `node tests/browser.mjs` | passed |
| `node tests/sound-browser.mjs` | passed |
| `node tests/frames-browser.mjs` | passed: the same round at 15, 30, 60, 75 and 120 frames a second |
| `npm run build:session` and `node tests/session-browser.mjs` | passed |
| The clip with `tests/clip-turns.mjs`, from second 3, 10 seconds | written; its list of texts shows "3/3", then "+8" and "-8", and no title, sentence or theme |

`npm run check` belongs to the lead and was not run.

## Choices where the rule leaves room

- A pot that is hit gives the pieces of its own colour first, and the foreign ones after them.
- A bump that hits nothing shows the drops that are left, so a bump without honey shows "0/3".
- The outlines of the two pots share 0.57 to 0.59 of their area; the limit is 0.6. A change of the drawing of either pot can cross it.

## Entries for other owners

- **game-designer**: `DESIGN.md` says that the first person steers and bumps freely before the round. The title of this build waits for both presses, as in the starter. This needs a decision. The line "No check has run on a build yet" under "Evidence" is out of date. With "Act" for both seats 88 of 500 rounds end 24 to 0, and the middle gap at the end is 16 pieces (20 to 4), so one pot is often almost bare.
- **audio-designer**: all sounds are placeholders. The music does not go down while a lid rattles, which `DESIGN.md` asks for. The rattle stands about 2 dB above the music; whether it is heard in a room needs a person's ear.
- **game-artist**: `src/looks/pot.js` draws both pots in plain shapes for every look; the size of the seams on a large screen is open.
- **writer-localizer**: `src/locales.js`, all three languages. `tests/locales.test.mjs` stops on the word of the theme and words with the same meaning. The sentence "Your teapot is falling apart" shows on the public title and stays out of the session build.

## A finding on the starter

A scene that counts its steps by calls of `update` advances when the look check draws a picture with a time of zero (`game.step(time, 0)`), and every contrast then reads 1.00. The scene has to leave the round alone when `delta` is 0. The README of the starter does not say so.

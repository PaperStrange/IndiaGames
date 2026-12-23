# Looks on a large screen: restart note, 23 December 2026, 16:46 UTC

The package Q13 of `docs/jam-readiness-2026-12-23/PLAN.md` is delivered as the draft pull request #80, head `3d3ef32`, with the verdict "ready" as its first comment. The lead merges it after rehearsal 2. No session works on 1 January. One agent at a time, a commit and a push after every step. This branch is never merged; the package lives on `design/looks-large-screen-2026-12-23`.

The three-dimensional sample for Tom's Notebook belongs to the notebook studio (`session_01AqxdFi52fmsnNAgLbWSJ1J`). It may ask this session to read the sample's colours against the look Overprint; the answer goes to it directly.

## Done

Branch `design/looks-large-screen-2026-12-23`, pull request #80:

- `d28429b`: the grey of House lights is `#424b72`.
- `117ce9b`: the hearts and the loss texts of Slant are white on black, and the loss text tilts the other way than the gain text.
- `747e148`: card A-31 on colour on a projector and on an LED wall, from four sources read in full.
- `dad7a4d`: House lights keeps every tile dark behind a text without a plate, wherever a layout puts it.
- `2a47ab8`, `82ec3d7` and `3d3ef32`: the values of the three looks in `docs/jam-readiness-2026-12-22/LOOK.md`, "The looks on a large screen".

Run on the package branch, with the starter of `main`: the full `npm run check` with House lights and with Slant as `GAME_LOOK_ID` (57 unit tests, layout, browser, session, look and sound checks), whole rounds with the seeds 1, 2 and 3, and the two checks of `main`. `GAME_LOOK_ID` is `plain` in the branch.

The measurements stand on the checkout `.scratch/looks-stage/` (never pushed): the starter of `plan/starter-demo-build-2026-12-23` at `59a14ef` with the two look files of `dad7a4d`, and `tests/look-browser.mjs` changed there to read `large` in three languages. `values/` holds the outputs:

- `look-*.out`: the three looks in the usual size and three languages, and in `large` in English;
- `after-*.out`: Slant and House lights in both sizes and three languages, exit 0 at 0, 5% and 10%;
- `grid-*.out`: both players at full and at 70% opacity, on 273 places in the usual size and on 77 in `large`;
- `texts-in-the-dark.out`: no lit tile behind any text in both sizes and three languages, with every light on;
- `rounds.out`: whole rounds with the seeds 1, 2 and 3, the same scores in every look;
- `large-three-languages-*.out`: `large` in three languages with the look files of `117ce9b`, where lit tiles of House lights still stood behind the lesson line;
- `main-looks-*.out`: the look files of `main` on the same build, by the reviewer;
- `over-volume.out`: both players of House lights on the plate of the volume line.

The gains by source, on the same build: this package raises all texts of House lights (6.27, 4.94, 4.14 to 7.45, 5.60, 4.57), and the texts for the room and the hearts of Slant (13.49, 7.47, 5.36 to 19.56, 10.61, 7.48). The gains of player two and of the dangers belong to the workshop's build.

Values before, with the looks, the reader and the starter of `295eed7` (dark room, 5%, 10%):

| Look | Texts | Player one | Player two | Things to collect | Dangers | Mark of a refused dash | Signs |
|---|---|---|---|---|---|---|---|
| plain | 4.99, 3.09, 2.41 | 13.29, 7.43, 5.35 | 3.16, 2.13, 1.76 | 12.49, 7.01, 5.07 | 4.65, 2.91, 2.29 | 16.87, 9.30, 6.62 | 5.30, 3.25, 2.52 |
| Slant | 13.39, 7.44, 5.35 | 12.13, 6.79, 4.91 | 3.37, 2.92, 2.62 | 12.18, 6.79, 4.91 | 5.37, 3.26, 2.96 | 5.29, 3.94, 3.21 | 12.18, 6.79, 4.91 |
| House lights | 6.27, 4.94, 4.14 | 15.03, 8.74, 6.34 | 4.37, 2.86, 2.28 | 15.03, 8.74, 6.34 | 15.03, 8.74, 6.34 | 13.94, 8.14, 5.93 | 13.94, 8.14, 5.93 |

The two players against each other, by the mean luminance of each figure (`between-players.mjs`):

| Look | Usual figure | Cooling figure | Dash figure |
|---|---|---|---|
| plain | 1.38, 1.35, 1.33 | 1.03, 1.02, 1.02 | 1.07, 1.07, 1.06 |
| Slant | 1.17, 1.15, 1.14 | 1.55, 1.48, 1.43 | 1.56, 1.50, 1.46 |
| House lights | 1.50, 1.46, 1.43 | 1.52, 1.47, 1.42 | 1.10, 1.10, 1.09 |

## With the starter workshop

Session `session_01AqxdFhfDChhjxgaXW73K81`. Its build has the option `--stray-light`, the median ground rule of `measureFigure` and 70% opacity after a hit, as agreed. Told on 23 December, 15:51 UTC: the lesson line of `large` stands inside the field, figures pass under it in every look, and `plateWithGround` in its `src/lessons.js` would cover that; its check reads `large` in English alone.

## Next steps

1. Until the merge: this session is subscribed to pull request #80 and repairs a finding inside its own files. A check-in is scheduled for 23 December, 17:34 UTC.
2. The merge order: pull request #80 before the stage build, or together with it. With the `house-lights.js` of `main` the look check of the stage build stops at a text for the room with 6.27 to 1 (limit 7). The workshop reports that its layout check and its look check pass at `840171a` with these two look files. After the merges of 3 January: `npm run check:look -- --stray-light 0.1` with Slant and House lights on `main`, where the workshop's build and these look files stand together for the first time.
3. After the watcher's reading in rehearsal 3 (10 January): a repair of the inks or the roles, if the reading asks for one, before 20 January.
4. Looks 2, 3 and 9 stay unbuilt until the owner has seen Slant and House lights in the game. Looks 3 and 9 could use Phaser's lit normal maps, with a reading of the lit states added to the check; Slant and House lights state five inks or fewer with no colour between them. Nothing of it is built before 3 January.

## Files here

Each script takes `STARTER=<absolute path of a built templates/game-starter>`: `pairs.mjs`, `between-players.mjs`, `plates.mjs`, `after-hit-field.mjs`, `texts-in-the-dark.mjs`, `whole-rounds.mjs`, `over-volume.mjs`. `large-in-three-languages.diff` is the change of the workshop's look check for this reading. `reader-trial.diff` holds the trial of the reader and of the opacity against `295eed7`.

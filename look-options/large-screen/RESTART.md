# Looks on a large screen: restart note, 23 December 2026, 15:45 UTC

The package runs since 23 December, 15:35 UTC: the owner lifted the weekly limit ("As for the weekly limit, ignore it and continue to push forward with well recorded in jam board"). It ends on 7 January 2027 at the latest and is merged after rehearsal 2. No session works on 1 January. One agent at a time, a commit and a push after every step. When a call is refused for the week, a wake-up is scheduled for 26 December, 09:10 UTC. This branch is never merged; the package itself lives on `design/looks-large-screen-2026-12-23`.

Running now: the measurement of the three looks on `59a14ef` joined with `117ce9b`, in the checkout `.scratch/looks-stage/` (never pushed), at 0, 5% and 10% of stray light.

The next package comes from the lead: a private page with a first three-dimensional sample for Tom's Notebook (one HTML file, three.js from cdnjs at a pinned version, every shape made in code). The handover and `game/` on `toms_notebook` are read.

## What the lead asked for

1. A measure for a projected picture in a lit room: the light of the room, 5% and 10% of the picture's white, is added to both luminances of a pair. The option of the look reader is agreed with the starter workshop, whose file it is.
2. The values of `plain`, Slant and House lights under both amounts in `docs/jam-readiness-2026-12-22/LOOK.md`: every text the room must read, each player against its ground, the two players against each other.
3. Slant and House lights hold 4.5 to 1 for those texts and 3 to 1 for each figure at 10%, and 7 to 1 for those texts in a dark room, or the text that cannot is named. The stance of each look stays.
4. One card in `docs/knowledge/art-direction.md` on colour on a projector and on an LED wall, from sources read in full.
5. `/pr-review` (one pass, a further one only for a finding that blocks), a draft pull request, its number and the lowest values before and after to the lead.

Added on 23 December, 01:50 UTC: the looks are measured at the sizes of the workshop's stage build (no text under 32; clock, score and winner at 48; merged on 3 January) once they stand on its branch, in three languages, at 10%: each player 3 to 1, and clock, score and winner 4.5 to 1. The result screen stays the workshop's, and the changes stay inside `src/looks/`. A watcher's reading on 10 January, in rehearsal 3, is the evidence for the model of stray light, and a repair after that day has to fit before 20 January.

## Done

Branch `design/looks-large-screen-2026-12-23`, head `117ce9b`, pushed, no pull request:

- `d28429b`: the grey of House lights is `#424b72`.
- `117ce9b`: the hearts and the loss texts of Slant are white on black, and the loss text tilts the other way than the gain text.

Run on that head: 54 unit tests, `npm run check:quick` and `npm run check:look -- slant house-lights` pass. The full `npm run check` has not run.

## Values

Agent measurement, 23 December 2026, headless Chromium, one round in English with the seed 1, texts and signs in three languages. Each cell gives the dark room, 5% and 10%.

With the looks, the reader and the starter of `295eed7`, and the light added:

| Look | Texts | Player one | Player two | Things to collect | Dangers | Mark of a refused dash | Signs |
|---|---|---|---|---|---|---|---|
| plain | 4.99, 3.09, 2.41 | 13.29, 7.43, 5.35 | 3.16, 2.13, 1.76 | 12.49, 7.01, 5.07 | 4.65, 2.91, 2.29 | 16.87, 9.30, 6.62 | 5.30, 3.25, 2.52 |
| Slant | 13.39, 7.44, 5.35 | 12.13, 6.79, 4.91 | 3.37, 2.92, 2.62 | 12.18, 6.79, 4.91 | 5.37, 3.26, 2.96 | 5.29, 3.94, 3.21 | 12.18, 6.79, 4.91 |
| House lights | 6.27, 4.94, 4.14 | 15.03, 8.74, 6.34 | 4.37, 2.86, 2.28 | 15.03, 8.74, 6.34 | 15.03, 8.74, 6.34 | 13.94, 8.14, 5.93 | 13.94, 8.14, 5.93 |

With the looks of `117ce9b` and the trial in `reader-trial.diff` (the ground of a figure taken as the median of the contrasts, and a player at 70% opacity after a hit):

| Look | Texts | Player one | Player two | Things to collect | Dangers | Mark of a refused dash | Signs |
|---|---|---|---|---|---|---|---|
| plain | 4.99, 3.09, 2.41 | 13.29, 7.43, 5.35 | 5.12, 3.16, 2.46 | 12.49, 7.01, 5.07 | 4.65, 2.91, 2.29 | 16.87, 9.30, 6.62 | 5.30, 3.25, 2.52 |
| Slant | 13.39, 7.44, 5.35 | 12.13, 7.06, 5.16 | 6.24, 4.66, 3.82 | 12.18, 6.79, 4.91 | 12.18, 6.79, 4.91 | 5.29, 3.94, 3.21 | 12.18, 6.79, 4.91 |
| House lights | 7.45, 5.60, 4.57 | 15.03, 8.74, 6.34 | 7.35, 4.50, 3.42 | 15.03, 8.74, 6.34 | 15.03, 8.74, 6.34 | 13.94, 8.14, 5.93 | 13.94, 8.14, 5.93 |

The lowest value of player two is the moment after a hit in every row. At 50% opacity white on black itself reaches 2.53 at 10%, so no ink repairs that moment.

The two players against each other, by the mean luminance of each figure (`between-players.mjs`):

| Look | Usual figure | Cooling figure | Dash figure |
|---|---|---|---|
| plain | 1.38, 1.35, 1.33 | 1.03, 1.02, 1.02 | 1.07, 1.07, 1.06 |
| Slant | 1.17, 1.15, 1.14 | 1.55, 1.48, 1.43 | 1.56, 1.50, 1.46 |
| House lights | 1.50, 1.46, 1.43 | 1.52, 1.47, 1.42 | 1.10, 1.10, 1.09 |

The outline tells the two players apart (overlap 0.46 in Slant, 0.47 in House lights), together with the slab or the lit cells. Their light differs by 1.56 to 1 at most.

## Agreed with the starter workshop

The workshop (session `session_01AqxdFhfDChhjxgaXW73K81`) said yes to all three points on 23 December, 03:40 UTC: the option `--stray-light` with the default 0, the median of the contrasts as the ground rule of `measureFigure`, and 70% opacity after a hit. Whether a person still notices the safe time at 70% is open for people. The three stand on `plan/starter-demo-build-2026-12-23` at `62a9673`, merged on 3 January.

The workshop's report of 23 December, 05:27 UTC, automated demo QA by an agent, headless Chromium, with the looks of `117ce9b` on `62a9673`; the look studio has still to measure it again:

- Both looks pass every limit, 603 texts each. Slant: lowest text 13.41 to 1 in the dark room and 5.35 at 10%, the texts for the room 19.56 and 7.48. House lights: 7.45 and 4.57, for the room as well.
- Sizes in `large`: 32 world pixels or more for any text, 56 for the texts of the room, 36 for the lessons, which stand in the top half.
- A player of House lights who crosses the plate of the volume line, worked out from the colours: coral 3.30, mint 6.92 and cream 7.45 in the dark room; 2.27, 4.28 and 4.57 at 10%. The bell of player one carries cream parts.
- `plain` belongs to the workshop's build: `loss` has the new ink `paleRed` `#ff7d93`, the texts of the room read 7.86 or more, the quiet texts 6.66, the dangers 4.65, the hearts 5.30. At 10% it is below the limits (3.00 on quiet texts); the workshop keeps it as the look of a dark room.
- `gain` and `loss` need a plate in every look, and `src/look.js` stops the game without one. Slant and House lights have both. A score starts above the player's figure. This part is in review for `main` on `fix/starter-day-repairs-2026-12-22`.

The workshop's message of 23 December, 09:22 UTC, on the head `b74a3ab` of the same branch:

- The function that `grounds.play` returns also receives `phase`: `opening` (the first 0.7 seconds, while the dash waits), `playing`, and `ending` (the last ten seconds). Each comes once, in this order. `src/look.js` describes it. No look file needs a change for it.
- With the look files of that branch, House lights gives the lessons and the key names 6.27 to 1 in `large`, and the texts of the room need 7. The darker grey of `d28429b` gives 7.45. The workshop runs the check with the package branch and reports a value that is still below 7.
- `npm run check:look -- --short <look id>` is the quick form of the check.

A stricter ground rule was measured as well: with the lowest quarter of the ring in place of the median, a player who crosses another object reads below 3 in all three looks (2.55, 1.99 and 2.26 in a dark room).

## Sources read in full on 23 December

- Dataton, "Choosing the right contrast ratio for your installation" (31 January 2018), https://newsandviews.dataton.com/choosing-the-right-contrast-ratio-for-your-installation: the ANSI standard for projected pictures names 7 to 1 for passive viewing, where a viewer can "distinguish text readily from the background", and 15 to 1 for basic decisions. The room's light is part of the ratio. In the formula of the reader, which counts 5% of stray light by itself, white against black gives 21 to 1 in the dark room, 11 to 1 at 5% and 7.67 to 1 at 10%; 7 to 1 is reached at 11.7%. So the 10% of the lead stands close to the lowest class of the standard, and the value 7 to 1 of the far view in `LOOK.md` has a source.
- University of Washington, DO-IT (14 February 2025), https://doit.uw.edu/knowledge-base/what-are-some-guidelines-for-creating-overhead-visuals-that-are-easier-for-students-to-see: "Colors such as yellow and some greens and pinks do not show up well on overheads." Light letters on a dark ground read better than dark letters on white.
- Daktronics, "Best Practices Breakdown: Color Contrast" (26 October 2017), https://www.daktronics.com/blog/best-practices-breakdown-color-contrast, for an LED wall: a dark background, rich colours, no white background and few pastel colours, because emitted white light "can repel the customer's eye"; a picture in greys shows whether a pair holds.
- Sharp, "Content Best Practices for Direct View LED Displays" (15 August 2024, updated 24 June 2026), https://business.sharpusa.com/simply-smarter-blog/content-best-practices-for-direct-view-led-displays: "Keep the content dark yet colorful", and no picture that is all white.
- The pages of colorlightoutput.com (run by the projector maker Epson) name the standard IDMS 15.4 for colour light output and give no ratio.

Daktronics and Sharp sell LED walls. Their advice favours the dark stage of House lights over the yellow ground and the white burst of Slant.

## Next steps

1. Read the state of `plan/starter-demo-build-2026-12-23` (`b74a3ab` or later) and of `main` (`0d7fd88` or later).
2. One `web-fetch` agent reads a source with a number for how much darker a projector with a white segment shows yellow than white: the patent US 6453067 "Brightness gain using white segment with hue and gain correction", or a review by Sound & Vision, whose pages answered with 403 to `curl`. A search result names a claim of up to 66% less colour light, made by the makers of the competing kind of projector; no agent has read its page in full. The comment on yellow at the top of `slant.js` rests on this source: when none is found, reword the comment. At one third of its light, yellow against black gives about 2.4 at 10%, by arithmetic.
3. Merge `origin/main` into the package branch, measure the three looks at the stage sizes on a checkout that joins the package branch and the workshop's build, and repair Slant and House lights inside `src/looks/`. `plain.js` stays with the workshop.
4. Write the values into `LOOK.md`. The row of look 8 in "What each pick has to hold when it is built" takes the new grey: cream on `#424b72` 7.45, `#424b72` on `#101a3a` 2.02. The table of "The two look files" and the grid after a hit are measured again.
5. Write the card, run the full check with each look, `/pr-review`, open the draft pull request, report to the lead.

## Files here

- `pairs.mjs` works out every pair of inks; it stands in `.scratch/veil/` of a checkout of the package branch.
- `between-players.mjs` stands beside a built copy of the starter named `reader/` in the same folder.
- `reader-trial.diff` holds the trial of the reader and of the opacity against `295eed7`.

# Object measurement on the twelve samples, 22 December 2026

Evidence for the method of `objects.mjs`: draw one moment twice, with and without one object, and count the pixels that change by 3 to 1 or more.

Agent measurement, headless Chromium with software rendering, viewport 1280 × 800, each canvas 573 × 322 pixels. The script reads the seconds 1, 2.2 and 4.6 and prints the lowest count of the three. It prints units² of the 640 × 360 picture; one unit² is 0.80 canvas pixel. The runs were read from the output of the look studio's session. The page was committed after the last run, so only the last column can be measured again, with `node objects.mjs index.html` at this commit.

`measure.mjs` checks text contrast, text size, overflow, page errors, outside requests and frame time. It reported 0 failures at 07:45 UTC and at 07:57 UTC.

| Sample | Object | Run at 07:46 UTC | Run at 07:57 UTC | On the committed page |
|---|---|---|---|---|
| 4 Two lamps in a cellar | Player one | 0 | 4,252 | 4,840 |
| 4 Two lamps in a cellar | Player two | 0 | 6,230 | 6,230 |
| 4 Two lamps in a cellar | Prize | 0 | 12 | 932 |
| 4 Two lamps in a cellar | Danger | 0 | 369 | 369 |
| 8 House lights | Danger | 0 | 684 | 684 |
| 9 Cut house | Danger | 0 | 464 | 464 |

- Three of the twelve samples had an object with a count of 0.
- Sample 4: the camera was turned away from the players, and one sign in the shader turned it back. At 07:57 UTC the prize was 12 units² at its least clear moment, and raising it brought 932.
- Sample 8: the danger was drawn in the grey ink, 2.40 to 1 on its ground, for half of its blink. Both halves are now cream, in two shapes.
- Sample 9: the danger received a brighter red and a taller shape.

The script states no count from which an object is visible. An agent read the counts and repaired the objects at 0 and at 12. On the committed page the lowest count of a player is 573 (player one in sample 8, 0.25% of the picture), and the lowest count of any object is 126 (the prize in sample 12, 0.05% of the picture).

# The sample "Print and Furrow" of Tom's Notebook

One page for the owner's eye and hand, made on 23 December 2026 before any 3D work in the game. It shows pages 1 and 3 of the game in two views of the same line: "Print", the look of version 0.3.1, and "Furrow", a groove with raised paper rims under a light that answers to the pad's tilt. The question on the page: in which of the two views would you draw a second line?

The page is `furrow-sample.html`. It loads three.js 0.186.1 from cdnjs and holds everything else itself. AI agents wrote it.

## Checks

Automated demo QA by agents, in headless Chromium. Run them in this folder with Node 22.18 or later and `TMPDIR` set to a folder under `.scratch/`.

| Command | What it measures | Result |
|---|---|---|
| `NOTEBOOK_ENGINE=<path>/game/src/ink/engine.ts node sample-check.mjs` | Rule, joins and gaps, water, colours, pen, page turning, growth, reduced motion, cost, page, no WebGL, keys | 47 of 47 pass, `sample-check.txt` |
| `node light-check.mjs . furrow-sample.html` | The view stays, the light alone turns from 0 to 25 degrees | Lit rim −0.357, shaded rim +0.063 of the paper value; pass, `light-check.txt` |
| `node rim-check.mjs` | Width of the shaded rim at 3 to 1, at 19 places | Table below, `rim-check.txt` |
| `node frame-check.mjs` | The whole play inside a frame like that of claude.ai, by pointer and keys | Pass at 1280 × 800 and 390 × 844, no error; the only outside requests are the two files of three.js |

`light-check-on-probe.txt` holds the same light check on the study's earlier probe: 0.000 on both rims, a failure.

## Width of the narrowest rim, in CSS px

| Groove | Page width | Pad flat | Tipped by 22° | Tipped by 25° |
|---|---|---|---|---|
| 14 units | 630 px | 2.63 | 1.50 | 0.75 |
| 14 units | 354 px | 1.37 | 0.88 | 0.34 |
| 18 units | 630 px | 2.44 | 1.31 | 0.56 |
| 18 units | 354 px | 1.21 | 0.77 | 0.55 |

The aim is 1 CSS px. The pad lies flat while a person draws, and there every direction passes. On the tipped pad, lines at 45° and 60° miss the aim where the table shows less than 1.

In Furrow the groove is narrower than the ink of the rule. The water check therefore reads the groove nearest to each place of the route.

## Open

The owner's answer, a real phone and graphics card, and how the page looks to a person.

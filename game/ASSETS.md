# Game asset provenance

The font and its license come from notebook source commit `4754462065184a308cb836717cc9f0dc91d6dc50`, byte for byte; build/export inventories record the SHA256 value of every file.

| Game copy | Existing authoritative source | Use |
|---|---|---|
| `public/fonts/caveat.ttf` and `OFL.txt` | Parent `public/fonts/` | Latin display lettering; original font license retained |
| `public/favicon.svg` | Newly authored geometric book icon | Game tab icon |
| `public/tone-LICENSE.md` | `LICENSE.md` of the npm package `tone@15.1.22` (https://github.com/Tonejs/Tone.js), byte for byte | MIT licence of Tone.js, copyright 2014-2020 Yotam Mann, which the runtime bundle includes; `scripts/export.mjs` rejects a build whose copy differs from `node_modules/tone/LICENSE.md` |

From 0.3.1 the build holds no picture made by an image generator. The published versions 0.1.0 to 0.3.0 keep two, `materials/vellum-alpha-02.webp` and `materials/leather-alpha-02.webp`; `docs/ui-art-2026-12-03/catalog.json` on `main` records their origin. No film still, supplied reference video, companion portrait or third-party game asset is redistributed by this game build. Japanese and Chinese use declared system serif fallbacks; actual operating-system font and readability approval remains a physical-device/fluent-review task.

Margin Garden plants, moth, blot, water, bank and feedback paths are original geometric SVG/canvas drawings authored in `src/main.ts`; no external illustration or competitor asset is included. Under the Overprint look (TN-29, `docs/LOOK-TN-29.md`) they print in five flat inks only: paper `#E7E5DE`, pink `#FF4FA3`, teal `#00878F`, overprint `#002A5B` and ink `#1C1C1C`; `tests/look-browser.mjs` checks every drawn colour against that list.

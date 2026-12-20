# Game asset provenance

Both game editions reuse these original project assets from notebook source commit `4754462065184a308cb836717cc9f0dc91d6dc50`. Copies remain byte-identical; build/export inventories record their SHA256 values.

| Game copy | Existing authoritative source | Use |
|---|---|---|
| `public/materials/vellum-alpha-02.webp` | `public/materials/vellum-alpha-02.webp` in the parent notebook | Retained in the allowlisted bundle; unused by the page since the Overprint look (TN-29), which prints on flat `#E7E5DE` paper |
| `public/materials/leather-alpha-02.webp` | `public/materials/leather-alpha-02.webp` in the parent notebook | Historical cover asset retained in the allowlisted bundle; unused by 0.2.0 |
| `public/fonts/caveat.ttf` and `OFL.txt` | Parent `public/fonts/` | Latin display lettering; original font license retained |
| `public/favicon.svg` | Newly authored geometric book icon | Game tab icon |
| `public/tone-LICENSE.md` | `LICENSE.md` of the npm package `tone@15.1.22` (https://github.com/Tonejs/Tone.js), byte for byte | MIT licence of Tone.js, copyright 2014-2020 Yotam Mann, which the runtime bundle includes; `scripts/export.mjs` rejects a build whose copy differs from `node_modules/tone/LICENSE.md` |

The material generation briefs and historical provenance remain in the parent's `docs/art-design/materials/`. No film still, supplied reference video, companion portrait or third-party game asset is redistributed by this game build. Japanese and Chinese use declared system serif fallbacks; actual operating-system font and readability approval remains a physical-device/fluent-review task.

Margin Garden plants, moth, blot, water, bank and feedback paths are original geometric SVG/canvas drawings authored in `src/main.ts`; no external illustration or competitor asset is included. Under the Overprint look (TN-29, `docs/LOOK-TN-29.md`) they print in five flat inks only: paper `#E7E5DE`, pink `#FF4FA3`, teal `#00878F`, overprint `#002A5B` and ink `#1C1C1C`; `tests/look-browser.mjs` checks every drawn colour against that list.

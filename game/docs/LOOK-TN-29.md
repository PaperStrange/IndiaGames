# Look record: TN-29, Overprint (`toms-notebook-b`)

Card TN-29: the game wears the look `toms-notebook-b` Overprint, the owner's pick of 18 December 2026 (card A-8 of `docs/knowledge/art-direction.md` on `main`). Agent-written record, written before the owner looks at the build.

## Stance

Two inks on one sheet, as a risograph prints them. The player's line prints in fluorescent pink `#FF4FA3`. Water prints in teal `#00878F`. Where water has reached the line the two inks overprint to the dark third colour `#002A5B`, so the player reads at a glance how far the water has run. Paper is `#E7E5DE`; text and heavy outlines are `#1C1C1C`. Colour is flat and at full strength, held by heavy dark shapes (card A-10). There is no gradient, no glow and no paper texture image.

## Detail budget

Two things carry fine detail; everything else stays a flat one-ink shape.

1. The player's line: where water runs through it, a channel 12 page units wide prints in overprint with teal dashes running on it, between two pink edges; its outer edge overprints where it meets water, and its end fades out as a halftone of pink dots while it is being drawn.
2. The seed as it opens: the opened seed prints in both inks with the overprint where they cross.

Drop, blot, page marks and buttons are flat shapes in one ink each.

## Text pairs

Only these pairs carry words. Contrast ratios follow the WCAG relative-luminance formula, cut after one decimal (`LOOK.md`, "Measured values").

| Text | Ground | Ratio | Use |
|---|---|---|---|
| `#1C1C1C` | `#E7E5DE` | 13.5 | All body text, labels, counters |
| `#002A5B` | `#E7E5DE` | 11.2 | Headings and the result line |
| `#1C1C1C` | `#FF4FA3` | 5.5 | Text on the primary button |

`#00878F` on `#E7E5DE` comes to 3.4 to 1 and carries marks only: water, never a word (card A-12).

## Mark for a tried route

A route the player has already run stays on the page as a dashed `#1C1C1C` line, 2 CSS px wide, with dashes 6 px long and gaps 4 px long, under the current line. The dashes give it a shape of its own, so it differs from the current pink line in shape as well as colour.

## Register offset

The loose register of the overprint is one fixed offset, repeated on every printed shape: the teal ink sits 2 CSS px right and 2 CSS px down from the pink and dark inks. It never moves, never animates and never varies by shape, so it reads as meant.

## Floors (card A-4)

On every screen of the route, at 390 × 844, 844 × 390 and 1280 × 800 CSS px, in `en`, `ja` and `zh-Hans`: functional text at 14 CSS px or more, touch targets at 44 × 44 CSS px or more, text contrast at 4.5 to 1 or more, and every text colour on its ground belongs to the text pairs above. `tests/look-browser.mjs` measures these. Viewport emulation is emulation; a physical device has not shown the build.

## Expected reaction of the owner

Expected: the owner keeps the look. The team's reason: the owner picked Overprint from one specimen, and the build keeps the specimen's two inks, its overprint and its flat dark shapes; the fixed register offset answers the owner's pick note that the loose register must read as meant. The risk the team sees is the fluorescent pink across a whole folio, which the specimen showed only on one line.

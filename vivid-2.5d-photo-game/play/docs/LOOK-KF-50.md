# Look record: KF-50, Daymark (`keepers-frame-a`)

Card KF-50: the game wears the look `keepers-frame-a` Daymark, the owner's pick of 18 December 2026 (card A-8 of `docs/knowledge/art-direction.md` on `main`). Both stories, Iona and Mara, wear it. Agent-written record, written before the owner looks at the build.

## Stance

The harbour is painted the way sea marks are painted: flat bands of red, white, yellow and black, made to be read from far away. Red `#D7261E`, yellow `#F2C300` and blue `#1746A2` meet at full strength with no shading (the rule that breaks harmony on purpose). Colour is flat: no gradient, no glow, no blur, no shadow, no paper grain.

| Colour | Hex | Use |
|---|---|---|
| Sea blue | `#1746A2` | The sea, the stage boards, headings bands, the beam's ground |
| Daymark white | `#F6F4EC` | The page, cards, panels |
| Signal red | `#D7261E` | Danger marks, the shoals, the blocked doorway, warning bands |
| Signal yellow | `#F2C300` | The beam, the chosen control, the current choice |
| Mark black | `#111111` | Text, outlines, the heavy bands between colours |

## Detail budget

Two things carry careful drawing (card A-2):

1. The lamp's ringed lens: the lamp silhouette on the harbour board, drawn with its rings.
2. The ferry with its rigging and wake.

Everything else stays plain: the sea, the beam, the shoals, the channel mark, the dock and the rhythm plate are flat fields and bands. In Mara's workshop the zones, the furniture and the visitor stay flat silhouettes.

## Text pairs

Every word sits on one of these pairs. Ratios follow the WCAG relative-luminance formula, cut after one decimal (`LOOK.md`, "Measured values").

| Text | Ground | Ratio | Use |
|---|---|---|---|
| `#111111` | `#F6F4EC` | 17.1 | Body text, labels, panels, the story cards |
| `#111111` | `#F2C300` | 11.3 | The chosen control, the current choice, a button under the pointer |
| `#F6F4EC` | `#1746A2` | 7.8 | Primary buttons, stage titles, captions on the sea |
| `#F6F4EC` | `#D7261E` | 4.5 | Warnings only, at 18 CSS px or more in bold |

The rule for red: `#F6F4EC` on `#D7261E` sits at the floor of card A-4. Text on red stays at 18 CSS px or more in bold, and functional text prefers the other three pairs.

## Triangle and square

Danger is always a triangle and safety always a square, so that shape carries the meaning before colour does:

- Iona: the western shoals are a red triangle; the eastern channel mark and the dock, where the safe route ends, are blue squares.
- Mara: a blocked visitor is a red triangle at the doorway, and the blocked route is a red line; a viable route is a blue line to the activity it brings.

## What stays plain

- Sea, beam, shoals, channel mark, dock and rhythm plate as flat fields and bands.
- Buttons as flat rectangles with a 2 CSS px black outline; focus as a 3 CSS px black outline with a yellow band.
- Panels and cards as flat white with black rules; no rounded shadowed cards.
- The 3D frame and workbench take flat palette colours with no tone mapping and no coloured lights.

## Floors (card A-4)

On every screen of the route of both stories, at 390 × 844, 844 × 390 and 1280 × 800 CSS px, in `en`, `ja` and `zh-Hans`: functional text at 14 CSS px or more, touch targets at 44 × 44 CSS px or more, text contrast at 4.5 to 1 or more, every text colour on one of the text pairs above, and text on `#D7261E` at 18 CSS px or more in bold. Every colour the 3D scene draws and every colour in `public/art/*.svg` belongs to the palette. `test/look-browser.mjs` measures all of this. Viewport emulation is emulation; a physical device has not shown the build.

## Expected reaction of the owner

Expected: the owner keeps the look. The team's reason: the build keeps the specimen's flat bands of red, yellow, blue, white and black at full strength, its two careful things (the ringed lens, the ferry with rigging and wake) and its triangle and square marks, and it reads from far away on a phone. The risk the team sees is Mara's workshop: the specimen showed only Iona's harbour, and sea-mark colours on a painter's workshop may read as borrowed from the other story.

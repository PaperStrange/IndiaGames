# Look record: TB-46, Leaded Glass (`thirteenth-bell-b`)

Card TB-46: Contrast wears the look `thirteenth-bell-b` Leaded Glass, the owner's pick of 18 December 2026 (card A-8 of `docs/knowledge/art-direction.md` on `main`). Original keeps its present look. Agent-written record, written before the owner looks at the build.

## Stance

The town is one dark window of jewel-coloured panes held by heavy black leads, and each Fracture is a crack that runs through the glass. Ruby `#B5122E`, emerald `#0E7C66` and violet `#5C2E91` sit side by side at full strength, and the black leads `#0C0C10` are as heavy as the figures (the rule that breaks harmony on purpose). Colour is flat: no gradient, no glow, no blur, no shadow.

## Detail budget

Two things carry fine drawing (card A-2):

1. The rose-window clock with thirteen petals: the tower's rose in the town window, and the same rose behind the hands of the clock beside the map heading.
2. The hairline cracks of a Fracture: one thin amber crack across the window for each point of Fracture, from one to four.

Everything else stays plain: district panes, people, the planned pane and the meters are single flat panes with thick black leads.

## The one text pair

Every word on a Contrast screen sits on one pair (card A-12). Ratios follow the WCAG relative-luminance formula, cut after one decimal (`LOOK.md`, "Measured values").

| Text | Ground | Ratio | Use |
|---|---|---|---|
| `#E6A21A` | `#0C0C10` | 8.8 | All text: body, labels, headings, district names, meters |
| `#0C0C10` | `#E6A21A` | 8.8 | The same pair turned over: primary buttons, the current district, the active phase, the chosen action |

Violet, green and red panes carry marks and shapes only, never a word: violet marks the planned pane, green a known district, red a Fracture warning and the cost of a choice.

## What stays plain

- District panes: a black pane with a 4 CSS px black lead and an amber outline, and a jewel stripe as its mark.
- The planned pane: the plan strip is a black pane with a violet lead band on its edge.
- Meters: the Fracture track is four flat square panes, red when lit.
- People in the Bell Square receipt: flat silhouettes in flat panes.

## Floors (card A-4)

On every screen of the Contrast route, at 390 × 844, 844 × 390 and 1280 × 800 CSS px, in `en`, `ja` and `zh-Hans`: functional text at 14 CSS px or more, touch targets at 44 × 44 CSS px or more, text contrast at 4.5 to 1 or more, and every text colour on its ground belongs to the text pair above. At 390 CSS px width the plan strip and a Fracture crack lie inside the viewport. Original's computed colours stay those of commit `df66f15`. `tests/look-browser.mjs` measures all of this. Viewport emulation is emulation; a physical device has not shown the build.

## Expected reaction of the owner

Expected: the owner keeps the look. The team's reason: the build keeps the specimen's three jewel colours at full strength, its heavy leads and its two delicate things, and gives every word to the amber pair the owner saw on the specimen. The risk the team sees is that a whole screen of amber words on black reads heavier than the one moment of the specimen, and that the jewel colours appear only as stripes and panes beside the words.

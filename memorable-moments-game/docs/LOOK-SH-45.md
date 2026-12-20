# Look record: SH-45, Shadow Screen (`small-hours-c`)

Card SH-45: the game wears the look `small-hours-c` Shadow Screen, the owner's pick of 18 December 2026 (card A-8 of `docs/knowledge/art-direction.md` on `main`). Agent-written record, written before the owner looks at the build. The record sits beside the game folder, outside `play/`, so the shipped export keeps its file list.

## Stance

One lamp-lit screen in a dark room. The page is the room, flat shadow `#1E120B`; the workshop stage is the screen, flat amber `#F0B23E`. Each player's object is a puppet held on a rod from below the screen, so the screen shows who holds what: A's puppet is tinted teal `#1F5F58` and its rod comes up from the left, B's puppet is tinted red `#A5281B` and its rod comes up from the right. Cream `#FFF1C9` is the cloth and the words. Amber and shadow stay flat: no gradient, no glow, no blur and no drop shadow anywhere, which keeps the look apart from the closed direction "layered warm light" (card A-3).

The rule that breaks harmony on purpose: puppets overlap and darken each other wherever they meet. Each rod is a 4 CSS px shadow bar drawn over the other puppet where it crosses it, and the rods and the visitor use `mix-blend-mode: multiply`, so a crossing reads as a darker shape, never a lighter one. In the hero picture the two puppets themselves multiply, and their overlap prints near-black. On the workshop screen the puppet bodies stay opaque, because the words they carry must stay on their text pairs.

## Detail budget

Two things carry fine detail (card A-2); everything else stays a flat shape in one colour.

1. The pierced patterns inside the two object puppets: a row of small holes and a cut crescent in each, through which the amber screen shows.
2. The jointed visitor puppet: head, body and two limbs joined at round pins, on its own thin rod.

Screen, arch, ledges, floor, open places, buttons, cards and the hero picture are flat amber, flat shadow, flat cream and the two tints, with straight or simply curved edges.

## Text pairs

Only these pairs carry words (card A-12). Contrast ratios follow the WCAG relative-luminance formula, cut after one decimal (`LOOK.md`, "Measured values").

| Text | Ground | Ratio | Use |
|---|---|---|---|
| `#1E120B` | `#F0B23E` | 9.7 | Words on the screen: open places, primary buttons, stage notes |
| `#FFF1C9` | `#1E120B` | 16.2 | All page text: headings, body, labels, counters, footer |
| `#FFF1C9` | `#1F5F58` | 6.5 | A's puppet, A's badges, the workshop goal |
| `#FFF1C9` | `#A5281B` | 6.3 | B's puppet, B's badges, the selected state |

Every word on screen sits on one of these four pairs. Form fields are shadow with cream text and a cream outline.

## Mark for an untried place

A place on the screen where B's puppet has not been tested is drawn as an open window: a shadow dashed outline, 3 CSS px wide, on the amber screen, with a small open ring before its label. Once the pair has tested the puppet there, the ring is filled and the outline turns solid. The ring and the dashes give the untried place a shape of its own, because this palette has no warning red to spare for it (red belongs to B). The game's state keeps the places tested for the current pair of objects (`triedPlaces`), so a tested place keeps its filled ring and solid outline after the puppet moves away; replacing either object with a different one starts a new invention and every place is untried again.

## What stays plain

Header, footer, step bar, scene cards, choice options, reveal cards, the timer, curtains and the keepsake card are flat panels: shadow with a cream outline, or amber with shadow text. Corners are square or a single small radius. Icons are single-stroke line drawings in the text colour.

## Keepsake

The downloaded SVG keeps the same pairs: a shadow sheet with cream text, an amber screen panel with the two tinted puppets on their rods in the chosen relation, labelled A and B in cream.

## Floors (card A-4)

On every screen of the route, at 390 × 844, 844 × 390 and 1280 × 800 CSS px, in `en`, `ja` and `zh-Hans`: functional text at 14 CSS px or more, touch targets at 44 × 44 CSS px or more, text contrast at 4.5 to 1 or more, and every text colour on its ground belongs to the text pairs above. Every colour drawn by a `::before`, an `::after` or the dialog's `::backdrop` is one of the five colours, opaque. No gradient in `background-image` and no glow in `filter`, `box-shadow` or `text-shadow` on the play surface. The untried-place mark is present on the arranging screen. `tests/look-browser.mjs` measures these. Viewport emulation is emulation; a physical device has not shown the build.

## Expected reaction of the owner

Expected: the owner keeps the look. The team's reason: the owner picked Shadow Screen from one specimen, and the build keeps the specimen's flat amber screen, its dark room and the two tinted puppets on rods; the rods answer "whose object is this" on every arranging screen. The risk the team sees is the dark page around the screen on the text-heavy screens (writing, reveal, keepsake), which the specimen never showed.

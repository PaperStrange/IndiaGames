# Look options — 16 December 2026

**Status: The owner picked on 18 December 2026.** The owner's words: "For my choice, I would like to pick 3122 for each game." In the order of this file the four numbers name `small-hours-c` (Shadow Screen), `keepers-frame-a` (Daymark), `thirteenth-bell-b` (Leaded Glass) and `toms-notebook-b` (Overprint). The section "The owner's pick" below gives what each pick has to hold when it is built.

Three look options per game, prepared by `art-director` for the topic "Look" of [`PLAN.md`](PLAN.md). The owner answered with one option per game, and each chosen option is the direction for that game's look card.

The options reached the owner as one self-contained private page outside this repository, with twelve drawn specimens, handed over by the lead. The specimens are drawings made in code by an agent. The owner looked at them and picked; no other person's view is recorded. An agent works from numbers; how a picture feels is for the owner's eye.

Each option follows the two rules of the owner's direction: one clear stance held everywhere, and a detail budget of two delicately drawn things with everything else plain. In each game one option is the team's own find (card A-7 of `docs/knowledge/art-direction.md`): a look from outside the taste the owner described, with the team's reason. The four directions of the rejected studies (card A-3) are absent.

## Small Hours

The moment drawn in all three specimens: player B has set their object beside player A's and the pair pressed Test. The stranded visitor walks across the two objects towards the high shelf. The places above and below A stay open.

Source branch `memorable-moments-game`, paths under `memorable-moments-game/play/`.

| Option id | Name | Idea | Tradition | Palette | The two delicate things | What stays plain | Source files the look would change |
|---|---|---|---|---|---|---|---|
| `small-hours-a` | Safelight | The two objects are white ghosts left on black photographic paper, and one red safelight marks whatever the pair has yet to try. | Photograms, the cameraless darkroom prints of the 1920s avant-garde | `#0B0B0C` `#F4F1EA` `#8C8A86` `#E0261B` | The blurred light edge of the two objects; the visitor's light trail | Arch, ledges, open places, buttons and type as flat square-cornered blocks | `style.css`; `views.js` (`art()`, `workshopStage()`); `icons.js`; `state.js` (the keepsake SVG) |
| `small-hours-b` | Night Service | The screen is a late-night broadcast text page: every object is a block of raw colour on black, and only the visitor moves as a smooth white line. | Teletext and videotex pages of 1970s and 1980s broadcasting | `#000000` `#FFFFFF` `#00FFFF` `#FFFF00` `#FF00FF` | The tiny visitor; the route it travels | Arch, ledges, both objects, open places and buttons as mosaic cells in pure colours | `style.css`; `views.js` (`art()`, `workshopStage()`); `icons.js`; `state.js` (the keepsake SVG) |
| `small-hours-c` (team's find) | Shadow Screen | One lamp-lit screen; each player's object is a pierced puppet on a rod, so the screen shows who holds what. | Shadow puppet theatre, with its pierced and tinted figures against a lit cloth | `#F0B23E` `#FFF1C9` `#1E120B` `#A5281B` `#1F5F58` | The pierced patterns inside the two object puppets; the jointed visitor puppet | Screen, arch, ledges, floor and buttons as flat amber and flat shadow | `style.css`; `views.js` (`art()`, `workshopStage()`, with a rod per object token); `icons.js`; `state.js` (the keepsake SVG) |

The team's reason for `small-hours-c`: it is warm and harmonious, which the owner did not ask for. Two people share one screen late at night, and shadow theatre is an old form of exactly that; the rods give "whose object is this" a shape.

## Keeper's Frame

The moment drawn in all three specimens: Iona's harbour. The lamp is aimed east at the channel with the rhythm short, long, short set. The ferry waits offshore, the shoals lie to the west, and the dashed line is the safe way to the dock.

Source branch `vivid-2.5d-photo-game`, paths under `vivid-2.5d-photo-game/play/`.

| Option id | Name | Idea | Tradition | Palette | The two delicate things | What stays plain | Source files the look would change |
|---|---|---|---|---|---|---|---|
| `keepers-frame-a` | Daymark | The harbour is painted the way sea marks are painted: flat bands of red, white, yellow and black, made to be read from far away. | Buoyage, lighthouse daymarks and maritime signal flags | `#1746A2` `#F6F4EC` `#D7261E` `#F2C300` `#111111` | The lamp's ringed lens; the ferry with its rigging and wake | Sea, beam, shoals, channel mark, dock and rhythm plate as flat fields and bands | `styles.css`; `src/renderers/tableau.js`; `src/renderers/world.js`; `src/stories/iona/stage.js`; `src/stories/mara/room.js`; `public/art/*.svg` |
| `keepers-frame-b` | Phosphor Plot | The harbour is a plotting scope: glowing line work on a dark tube, where the beam and the ferry leave an afterglow that shows what just happened. | Vector displays and radar plotting scopes of early computer graphics | `#030A07` `#37F58A` `#C9FFE2` `#0F4A31` `#FFB000` | The beam as a fan of fading lines that carries the rhythm; the ferry's afterglow track | Coast, marks, dock, rhythm plate and labels as one-weight outlines without fills | `styles.css`; `src/renderers/tableau.js` (routes and silhouettes as strokes, an afterglow for the last signal); `src/renderers/world.js`; `src/stories/iona/stage.js`; `src/stories/mara/room.js`; `public/art/*.svg` |
| `keepers-frame-c` (team's find) | Sounding Chart | The harbour is a sea chart: pale paper, tinted shallows, and one magenta bearing line from the lamp. | Hydrographic chart engraving of the nineteenth century | `#FBF7EA` `#E7D7A3` `#BFDCEB` `#1D2B36` `#B81D74` | The compass rose around the lamp; the fathom lines and stipple around the shoals | Land, ferry, dock, route and rhythm plate as flat tints and plain ink marks | `styles.css`; `src/renderers/tableau.js`; `src/renderers/world.js`; `src/stories/iona/stage.js` (shoal and channel outlines for the fathom lines); `src/stories/mara/room.js`; `public/art/*.svg` |

The team's reason for `keepers-frame-c`: it is quiet, pale and orderly, which the owner did not ask for. The game asks the player to read marks and bearings, and a chart is the real instrument for that reading; where the ferry sits among the fathom lines tells its state.

## The Thirteenth Bell

The moment drawn in all three specimens: Dawn in Bell Square. Mina's crossing with her crate of redflowers is blocked. The player has drafted the side passage to the sheltered well, and the plan shows its cost of one Fracture before the commit.

Source branch `the-thirteenth-bell`, paths from the repository root. Original mode keeps its present look.

| Option id | Name | Idea | Tradition | Palette | The two delicate things | What stays plain | Source files the look would change |
|---|---|---|---|---|---|---|---|
| `thirteenth-bell-a` | Line 13 | The town is a transit diagram: districts are stations, a plan is a hollow dashed line, a commitment is a filled line, and the thirteenth hour is the one line that ignores the grid. | Schematic transit diagrams and station wayfinding signs of the twentieth century | `#F1F1EC` `#151515` `#D10024` `#F5A800` `#6E6E6A` | The tower clock with its thirteen ticks; Mina's crate of redflowers | Districts, routes, the plan, meters and buttons as equal-weight lines, discs and squares | `css/main.css`; `assets/images/town-map-nocturne.svg` (redrawn as the diagram); `js/engine.js` (markup of the town, the plan and the receipts); `index.html` |
| `thirteenth-bell-b` | Leaded Glass | The town is one dark window of jewel-coloured panes held by heavy black leads, and each Fracture is a crack that runs through the glass. | Stained and leaded glass | `#0C0C10` `#B5122E` `#0E7C66` `#E6A21A` `#5C2E91` | The rose-window clock with thirteen petals; the hairline cracks of a Fracture | District panes, people, the planned pane and meters as single flat panes with thick leads | `css/main.css`; `assets/images/town-map-nocturne.svg` (redrawn as the window); `js/engine.js` (markup of the town, the plan, the receipts and the Fracture cracks); `index.html` |
| `thirteenth-bell-c` (team's find) | Broadside | The town is a printed notice: type does the work of pictures, and what was seen, what is planned and what it costs each speak in their own voice of type. | Letterpress broadsides set in wood type, with a single chapbook woodcut | `#EDE3C8` `#18130E` `#B0241C` `#8C8168` | The single woodcut of the bell tower; the redflower printer's ornament | Everything else as type, rules and squares | `css/main.css` (the voices of type from system fonts); `assets/images/town-map-nocturne.svg` (replaced by the one woodcut); `js/engine.js` (markup of the notice); `index.html` |

The team's reason for `thirteenth-bell-c`: it is a look made of words, a third way beside the delicate and the pixel-like that the owner named, and it is warm. The game's rule separates what was seen, what was reported, what is planned and what is committed; type gives each its own voice with very little drawing to keep consistent.

## Tom's Notebook

The moment drawn in all three specimens: folio one, Waterway. The player's ink line carries water from the drop, around the thirsty blot, towards the seed. The line is still being drawn and water has run partway along it.

Source branch `toms_notebook`, paths under `game/` only. The private notebook product on that branch stays untouched.

| Option id | Name | Idea | Tradition | Palette | The two delicate things | What stays plain | Source files the look would change |
|---|---|---|---|---|---|---|---|
| `toms-notebook-a` | Stitch and Mend | The page is indigo cloth and the player's line is a row of white running stitches on the weave; a route that failed is unpicked and its needle holes stay. | Sashiko stitching and boro mending of Japanese work cloth | `#12203F` `#F3EFE0` `#D8342B` `#8DBBE0` `#0A1226` | The player's stitched line with its needle and loose thread; the water soaking along it | Drop, seed, the blot's patch and the weave as squares on the game's 10-pixel grid | `game/src/style.css`; `game/src/main.ts` (`scene()`, `drawMark()`, `paint()`, `paintResult()`); `game/public/materials/*.webp` (no longer used) |
| `toms-notebook-b` | Overprint | Two inks only: the player's line prints in fluorescent pink, water prints in teal, and where water has reached the line the two inks overprint to a dark third colour. | Risograph and two-colour stencil printing, with its grain and loose register | `#E7E5DE` `#FF4FA3` `#00878F` `#002A5B` (the overprint of the two inks) `#1C1C1C` | The overprinted edge and halftone fade of the player's line; the seed as it opens | Drop, blot, page marks and buttons as flat one-ink shapes | `game/src/style.css`; `game/src/main.ts` (`scene()`, `drawMark()`, `paint()`, `paintResult()`); `game/public/materials/*.webp` (no longer used) |
| `toms-notebook-c` (team's find) | Marbled Endpaper | The page is plain until water moves: wherever water runs, the line swells into marbling, and the thirsty blot is a marbled stone of rings. | Paper marbling for bookbinding endpapers | `#6E1A20` `#D7A11E` `#1E6A72` `#F0E4C4` `#141414` | The marbled water inside the player's line; the ringed blot | Page, drop, seed, nib and binding as flat squares on the game's 10-pixel grid | `game/src/style.css`; `game/src/main.ts` (`scene()`, `drawMark()`, `paint()`, `paintResult()` with a marbled fill for watered ink); `game/public/materials/*.webp` (no longer used) |

The team's reason for `toms-notebook-c`: its pattern comes from flow and chance, a third quality beside the delicate and the pixel-like that the owner named. Marbling is the notebook's own craft, and it is ink floating on water, which is this folio's rule.

## The rule in each option that breaks harmony on purpose

| Option id | Rule |
|---|---|
| `small-hours-a` | Pure red sits on pure black with nothing between them, and nothing on screen is outlined. |
| `small-hours-b` | Magenta, yellow and cyan touch at full strength, with no tint, no shade and no rounded corner. |
| `small-hours-c` | Puppets overlap and darken each other wherever they meet. |
| `keepers-frame-a` | Red, yellow and blue meet at full strength with no shading; danger is always a triangle, safety always a square. |
| `keepers-frame-b` | One amber on a screen of green, used for danger only; no surface is filled. |
| `keepers-frame-c` | A single magenta, which the paper and sea tints do nothing to prepare, kept for the lamp's light. |
| `thirteenth-bell-a` | Every line runs level, upright or at 45 degrees, and the thirteenth hour cuts across all of them at 17 degrees. |
| `thirteenth-bell-b` | Ruby, emerald and violet sit side by side at full strength, and the black leads are as heavy as the figures. |
| `thirteenth-bell-c` | Letters are stretched and squeezed to fill their line, and a planned action is printed as an outline with no ink inside. |
| `toms-notebook-a` | One red patch on a field of blue and white, cut square and stitched on crooked. |
| `toms-notebook-b` | Fluorescent pink against teal, printed out of register on purpose. |
| `toms-notebook-c` | Oxblood, mustard and teal swirl together inside a page that is otherwise flat and square. |

## Measured values

Evidence class: agent model, arithmetic on the colour values of each palette. Contrast ratios follow the WCAG relative-luminance formula and are cut after one decimal. A pair at 4.5 to 1 or more may carry text (card A-4); a pair below it is for marks and shapes only.

| Option id | Pairs that may carry text | Pairs for marks only |
|---|---|---|
| `small-hours-a` | `#F4F1EA` on `#0B0B0C` 17.4; `#0B0B0C` on `#8C8A86` 5.7 | `#E0261B` on `#0B0B0C` 4.1 |
| `small-hours-b` | `#FFFFFF` on `#000000` 21.0; `#000000` on `#FFFF00` 19.5; `#000000` on `#00FFFF` 16.7; `#000000` on `#FF00FF` 6.6 | |
| `small-hours-c` | `#1E120B` on `#F0B23E` 9.7; `#FFF1C9` on `#1E120B` 16.2; `#FFF1C9` on `#1F5F58` 6.5; `#FFF1C9` on `#A5281B` 6.3 | |
| `keepers-frame-a` | `#111111` on `#F6F4EC` 17.1; `#111111` on `#F2C300` 11.3; `#F6F4EC` on `#1746A2` 7.8; `#F6F4EC` on `#D7261E` 4.5 | |
| `keepers-frame-b` | `#C9FFE2` on `#030A07` 17.9; `#37F58A` on `#030A07` 13.8; `#FFB000` on `#030A07` 10.9 | `#0F4A31` on `#030A07` 1.9 |
| `keepers-frame-c` | `#1D2B36` on `#FBF7EA` 13.5; `#1D2B36` on `#E7D7A3` 10.0; `#1D2B36` on `#BFDCEB` 10.0; `#B81D74` on `#FBF7EA` 5.6 | |
| `thirteenth-bell-a` | `#151515` on `#F1F1EC` 16.1; `#151515` on `#F5A800` 9.1; `#D10024` on `#F1F1EC` 4.9; `#6E6E6A` on `#F1F1EC` 4.5 | |
| `thirteenth-bell-b` | `#E6A21A` on `#0C0C10` 8.8; `#0C0C10` on `#E6A21A` 8.8 | `#E6A21A` on `#5C2E91` 4.2; `#0C0C10` on `#0E7C66` 3.8; `#E6A21A` on `#B5122E` 3.0 |
| `thirteenth-bell-c` | `#18130E` on `#EDE3C8` 14.4; `#B0241C` on `#EDE3C8` 5.2 | `#8C8168` on `#EDE3C8` 3.0 |
| `toms-notebook-a` | `#F3EFE0` on `#0A1226` 16.1; `#F3EFE0` on `#12203F` 13.9; `#8DBBE0` on `#12203F` 7.9 | `#F3EFE0` on `#D8342B` 4.1 |
| `toms-notebook-b` | `#1C1C1C` on `#E7E5DE` 13.5; `#002A5B` on `#E7E5DE` 11.2; `#1C1C1C` on `#FF4FA3` 5.5 | `#00878F` on `#E7E5DE` 3.4 |
| `toms-notebook-c` | `#141414` on `#F0E4C4` 14.5; `#F0E4C4` on `#6E1A20` 9.0; `#141414` on `#D7A11E` 7.9; `#F0E4C4` on `#1E6A72` 4.9 | |

Measurement by an agent on the pick page, read through a browser at emulated viewports of 390 × 844 and 1280 × 800 CSS px: 12 specimens at 16:9, each 364.0 × 204.8 px on the phone viewport and 390.0 × 219.4 px on the desktop viewport, each as wide as its column; smallest text 14.00 CSS px, with the letters inside the specimens at 18.2 CSS px or more on the phone viewport; no horizontal overflow; no console error; no network request besides the file. Every colour drawn in a specimen belongs to the palette of its option. Viewport emulation is emulation; a physical phone has not shown the page.

## The owner's pick

Evidence class: owner's direction for the picks, 18 December 2026. The third column is the team's reading of the table "Measured values" and of card A-3. One of the four picks is the option marked "Team's find" (`small-hours-c`).

| Game | Pick | What the build has to hold |
|---|---|---|
| Small Hours | `small-hours-c` Shadow Screen | The look stands near the closed direction "layered warm light" (card A-3): amber and shadow stay flat, with no gradient and no glow. A place that has not been tried needs a mark of its own, because this palette has no red for it. |
| Keeper's Frame | `keepers-frame-a` Daymark | `#F6F4EC` on `#D7261E` comes to 4.5 to 1, at the floor of card A-4. Text on red stays at 18 CSS px or more in bold, and every other text pair of the option is preferred for functional text. |
| The Thirteenth Bell | `thirteenth-bell-b` Leaded Glass | `#E6A21A` with `#0C0C10` is the one pair that carries text. Violet, green and red panes carry marks and shapes only. The plan strip and the hairline crack are checked at 390 CSS px width. |
| Tom's Notebook | `toms-notebook-b` Overprint | `#00878F` on `#E7E5DE` comes to 3.4 to 1 and carries marks only. Routes that were tried need a mark of their own in this look. The loose register of the overprint is drawn as a fixed, repeated offset, so that it reads as meant. |

The team's reading of the four picks together, a hypothesis for the next set of options: flat colour at full strength, held by heavy dark shapes; warmth is welcome where the stance is clear.

## What stays for the owner and for people

- Whether a look holds once it meets a whole game: the specimens show one moment each.
- Every palette pair marked "marks only" stays away from text when the chosen look is built.
- A chosen look enters a game through that game's look cards, on the game's branch, with the game's checks and a new version.

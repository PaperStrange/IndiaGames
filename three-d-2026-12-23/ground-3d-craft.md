# Ground study: 3D craft with code-made geometry

Read and written on 23 December 2026 for the people who design a 3D direction for Tom's Notebook.

Evidence classes in this file:

- **Source read in full**: address in the source list, numbered S1 to S20. Reference lists of papers, reader comments and site navigation were skipped.
- **Maker's statement**: what a maker says about their own game, inside a source read in full. It shows what the maker intended or believes.
- **Study result**: a measured result of a study read in full, with its number of participants.
- **Picture looked at**: two store screenshots per game, 600 × 338 pixels, looked at on 23 December 2026 under the owner's permission of 22 December and deleted straight after. They were small, so details below that size are unseen.
- **Project file**: a file of this repository.
- **Calculation**: arithmetic of this study, script `.scratch/three-d/craft-src/numbers.py`.
- **Inference**: the author's own.

## Findings in order of weight

### 1. The direction that carries the game's idea is the player's own line standing up from the page

"The line you draw becomes the level" is a statement about geometry. A 3D view fits when the same marks that decide the rule also make the body on the page: ink gains height, water runs along it, a closed ring becomes a wall that keeps ash out, and an erased gap becomes an opening for the moth. The three rules already read one grid of 84 × 52 cells written from the player's marks. (Inference, from project file `game/src/ink/engine.ts` on `toms_notebook`.)

The closest working example is a three.js drafting table: rectangles are drawn on a flat sheet, the sheet tilts, and each rectangle stands up as a volume. Its author keeps the flat plan accurate to the pixel with one camera whose view angle goes from 2° to 31° while the distance compensates, draws the grid in the material so that lines stay one pixel wide at any angle, bakes the shadows of a fixed sun into a texture of the sheet, and draws a frame only while something moves. (Source read in full, S1.)

The structure is what this project can learn. A plan that tilts is in public use already, so the look, the ink and the event have to be this game's own. (Inference.)

### 2. No source read here shows that 3D by itself keeps players

One game was given to 234 people as a flat version, a stereoscopic version seen with 3D glasses and a headset version. Liking of the game was equal in all three (5.08, 5.24 and 5.16 of 7; no significant difference). The feeling of being absorbed rose in the headset only; flat against stereoscopic was not significant. Placed brands were recognised less often in the stereoscopic version. (Study result, S2.)

Limits: students, seven to ten minutes, one play, and glasses. It says nothing about ordinary perspective on a flat screen, about returning on another day, or about what makes a person press Play on a store page. A measured answer to the owner's word "engagement" has to come from people who play two versions of this game. (Inference.)

### 3. What a study does support: a large response belongs to a success that the player caused

In a pre-registered experiment with 1,699 people and a purpose-made action game, curiosity was the strongest predictor of enjoyment and the only predictor of how long people went on playing by choice. Strong effects tied to a success raised curiosity, competence and the feeling of having an effect. Strong effects on every action lowered competence and the feeling of having an effect, and the authors' explanation is that the effect covered the sign of what the action had done. Effects chosen at random did not raise curiosity. (Study result, S3. The explanation is the authors' own and was not tested.)

For this game: the large 3D event sits on Test and on what the water does. Drawing gets a small, exact response. The water's path stays visible all the way, because whether it arrives is the question the player is curious about. (Inference.)

### 4. Overprint can be carried into 3D exactly, because its third colour is the product of the two inks

Pink `#FF4FA3` multiplied by teal `#00878F`, channel by channel, gives 0, 42, 91, which is `#002A5B`, the overprint colour of the look. (Calculation; colours from project file `game/docs/LOOK-TN-29.md`.) Two ink layers over white therefore make the third ink with no table and no new colour. The product has to be taken on the display values of the colours, and the paper has to be put under the inks separately: pink multiplied by the paper gives 231, 71, 142, which is outside the palette. (Calculation and inference.)

What keeps it a print in 3D (inference):

- Flat, unlit materials. A lit material makes dozens of tints and ends the two-ink stance.
- Three values only: pink top, overprint side, ink for the darkest shape. Pink on paper has a contrast of 2.41, overprint on paper 11.24, pink on overprint 4.65. A raised line with an overprint side therefore gains a readable dark edge that the flat pink line lacks. (Calculation.)
- The loose register stays one fixed offset of the teal plate on the screen, as the look record demands.
- Tone comes from dots whose size follows the shade.

### 5. Dots and grain look good in a still picture and break in motion

- The lead artist of KILL KNIGHT: dithering "looked great in static concept art but didn't translate well into 3D gameplay. Once implemented, it felt noisy and hard to read". (Maker's statement, S4.)
- Lucas Pope on Return of the Obra Dinn: some testers felt ill with the pattern at full screen, and a pattern that shifts with the camera took a long time to find. (Maker's statement, S5.) Video compression also spoiled the picture. (Maker's statement, S6.)
- Two dot grids laid over each other make interference bands; each ink needs its own angle. Larger search areas for dots that overlap cost speed. (Source read in full, S7.)

For this game: a fixed camera, dots tied to the page for things on the page, no full-screen grain, and a trailer checked after video compression. (Inference.)

### 6. A look reads as authored through one rule held everywhere, and code can hold a rule

- SCHiM uses four colours per level, kept as global values, so one change recolours the level and fewer materials are needed. Its shadows are the places where the player can be. (Maker's statements, S8 and S9.) The two screenshots show an orthographic view from above, thin dark lines, flat fields and one deep shadow colour; the shadow is the largest dark shape in the picture. (Picture looked at.)
- The art director of At Fate's End: a style that cannot be reproduced consistently "is not a good style". (Maker's statement, S10, shortened.)
- The makers of Tiny Glade call their procedural art "very intimate because I create every single rule that goes into the system", and separate it from pressing a button. (Maker's statement, S11.)
- Tearaway showed its folds and faults on purpose: "It looks more personal, since you can see all the imperfections." (Maker's statement, S12.)

These are beliefs of makers about their own work. No source measured them on players. The rule for this game that no other game can copy is that every raised shape on the page was drawn by this player, with their own wobble kept. (Inference.)

### 7. A tilted view must not cost the player any readability of the rule

- Jonathan Blow's brief for Order of the Sinking Star: "it's easy to tell where you can go, what is interactive and what is not". The team separates the play area by light, colour, value and scale, and uses fog to hold back the background. (Maker's statements, S13.) The two screenshots show a steep, almost vertical view of a flat grid with scenery only around it. (Picture looked at.)
- A wall 20 page units high, seen from 25° off the vertical, covers 9.3 units behind it, which is under one 10-unit cell, and the page keeps 90.6% of its height. At 35° it covers 14.0 units, at 45° 20.0 units. (Calculation.)

For this game: 25° or less while drawing and testing, walls of 20 units or less, an orthographic or very narrow camera, and the view straight from above while the pen is down, so that the finger and the line stay together. Where the ground behind a wall matters, the water also shows on top of the line. (Inference.)

### 8. On a telephone the pixels and the full-screen passes cost more than this game's triangles

- Guides agree on a few draw calls, a limited pixel ratio, at most one shadow caster, and baked shadows where the light is fixed. PlayCanvas gives 100 to 200 draw calls as a rough target for weak telephones; one three.js maker on the forum gives under 1,000 draw calls and under 2 million triangles. (Sources read in full, S14, S15 and S16. These are rules of thumb without measurements; S16 says itself that its tips are partly untested.)
- Built-in edge smoothing is cheap on telephones and is lost once the picture goes through a WebGL 1 post-processing chain. (Source read in full, S16; one maker's tests, older versions of the library.)
- Outlines found from depth and surface direction draw the scene again for each of those pictures, plus one pass that reads each neighbour of every pixel. (Source read in full, S17.)
- This game's line is small in geometry: eight triangles for each part of a raised ribbon gives at most 9,592 triangles for the longest mark of 1,200 points and about 240,000 for the game's total limit of 30,000 points. One raised block for each of the 4,368 cells, without its underside, comes to 43,680 triangles in one instanced draw call. (Calculation from the limits in `game/src/ink/engine.ts`.)
- three.js also costs a download. In the published Keeper's Frame 0.4.0 the script that holds the 3D world is 618,519 bytes, 154,810 after gzip; the whole script of Tom's Notebook 0.3.0 is 268,779 bytes, 73,732 after gzip. (Measured on `development/keepers-frame/0.4.0/assets/` and `development/toms-notebook/0.3.0/assets/`.)

No frame time on a real telephone was found or measured in this study.

### 9. Dark edges can be built as geometry, which is cheaper and steadier than searching the picture for edges

An edge search on the finished picture misses edges where depth and direction hardly change, and it needs a second set of materials for anything that a shader moves. (Source read in full, S17.) SCHiM began with an enlarged dark copy of each mesh and moved to a search on the picture because the copy could not show detail inside an object. (Maker's statements, S8 and S9.) This game's shapes are plain by the owner's rule of balance, so an overprint side wall or an enlarged dark copy is enough. (Inference.) three.js also has a line material with a width in screen pixels or in world units and with dashes, which can draw the tried route in space. (Source read in full, S18.)

### 10. State shown by filling in is the strongest engagement structure seen in the pictures

One Woodo screenshot shows a finished part of the diorama in full colour and everything still to do as one pale, uncoloured relief. A viewer reads the progress without a word. (Picture looked at; the game's makers were not read.) Tiny Glade's makers name a related pleasure: "It's just tangibly pleasant to watch something being built up in front of your eyes", and the feeling "that the game pays attention to you". (Maker's statement, S11.)

For this game: the page starts as bare paper with blind embossed marks, and ink and height arrive only where the player's line and its water have been. The finished folio is the player's own relief print, turned slowly by hand in the gallery. (Inference.)

### 11. Paper dioramas are the crowded direction, and one part of them is closed here

Paper Cut Mansion, Hirogami, Origament, The Plucky Squire and Castlebound all use paper, folds or cut-outs in real depth. In the screenshots looked at, their paper quality comes from drawn or scanned textures, many small lit objects and blur in the distance. (Picture looked at. For Paper Cut Mansion also maker's statement, S19: pencil drawings on paper, scanned, cut and folded in a modelling program.) The craft that people see there is a hand on paper, which code without scans can only imitate. The direction "saturated cut paper on white" is closed for this project (card A-3 in `docs/knowledge/art-direction.md`).

The Plucky Squire also owns the picture of a flat book lying on a realistic desk. (Picture looked at.) A desk with props around this game's page would invite that comparison and would spend the detail budget on objects the rule never uses. (Inference.)

### 12. Players do reward visible handwork, and this project cannot claim it

Scarlet Deer Inn stitched its figures in real thread; a news article of July 2026 reports 87% positive reviews and quotes people who react to exactly that work. (Source read in full, S20; three quoted people and one journalist.) A stitched, scanned or painted surface that code imitates would claim handwork that never happened. A look that shows its rule openly, such as ink plates, register offset and dot screen made by code from the player's line, claims nothing false. (Inference.)

### 13. Imitating touch is asserted far more often than it is shown

Tearaway's lead believes that adding small things of one's own makes them feel owned ("they made the squirrel - it's theirs now"). (Maker's statement, S12: an assertion.) The press reports of the well-known touch-screen study on ownership could not be opened, and search extracts report that later studies disagree about the effect, so it carries no weight here. The part of Tearaway's claim that this game already has is authorship: the player's marks stay editable and are kept in a gallery (project file `docs/handover/toms-notebook.md`).

### 14. The owner's answers point to ink line, depth by light, and strong edges

For a new game the owner picked ink line and dark realistic 3D and left blocks, low-poly 3D, shadow silhouette and two-ink print (card A-20). Overprint stays the owner's pick for this game (cards A-8 and A-22). In all five looks picked on 22 December each player changes an area larger than their own figure, with a sharp edge (card A-30, whose reading is the team's hypothesis). A raised ink line that shades, floods and encloses the page has that trait; a low-poly garden or a world of cubes stands in families the owner left. (Inference from `docs/knowledge/art-direction.md`.)

## The directions side by side

The columns on building and running are inference from the sources named above. "Low", "middle" and "high" compare the directions with each other.

| Direction | What makes it read as authored | Build in three.js | Run on a telephone | Where it goes wrong | For "the line you draw becomes the level" |
|---|---|---|---|---|---|
| Line and ink raised from the page | The player's own stroke is the only thing with a body | Low to middle: a ribbon mesh along the marks, a page plane, a fixed camera | Low: few draw calls, no pass over the whole picture | Self-crossing ribbons flicker; high walls hide the page; the finger and a tilted line drift apart | **Fits.** The mark is the level |
| Print look in depth (overprint, risograph) | Two inks, one product colour, one fixed offset, no other tint | Low with flat materials and one multiplied layer; middle with dots per ink | Low as materials, middle as a full-screen pass | Lit materials break the palette; dots crawl under a moving camera | **Fits.** It is the game's present look, and overprint already means "water has reached the line" |
| Light and shadow over a flat game | The shadow is a rule, as in SCHiM | Low with a baked or worked-out shadow, middle with a shadow map | Low when baked, middle to high when live | A shadow with no rule is decoration; a dark shadow can be read as ink | **Fits in part.** It shows height, and it fits Shelter if the line's shade is the shelter. That would be a new rule to design |
| Fixed camera and miniature view | One composed picture; the whole page is an object | Low | Low; blur in the distance is a costly full-screen pass | Blur softens the marks the player has to read; props turn the page into a desk scene | **Fits as the frame** of the first two: a fixed, narrow camera without blur |
| Toon outlines | Line weight with a rule; edges where the drawing needs them | Low with a dark copy of the mesh, middle to high with an edge search | Low as geometry, middle to high as extra passes | One even outline round every object; missing and flickering edges | **Fits as a tool** for the edge of the raised line |
| Paper and pop-up diorama | Folds, thickness and faults that show how it is built | High: many designed parts and hinges | Middle: many small lit parts | Crowded field; saturated cut paper is closed here; paper without scans looks like plain plastic | **Decorates**, unless the player's own closed line is what is cut and lifted |
| Flat-shaded low polygon counts | A strict palette and strong silhouettes | Low | Low | Close to ready-made asset packs, a family the owner left | **Decorates.** The garden would be scenery beside the line |
| Voxels | One grid size held everywhere (source read in full, S21) | Low with instanced cubes | Low | Throws away the curve of the hand; blocks are a family the owner left | **Works against it.** The rule's 10-unit grid would become visible and the player's line would turn into steps |

## How recent looks are built, in words

Dates are those of the Steam store data read on 23 December 2026. Everything here is "picture looked at".

| Game | Date | Built from |
|---|---|---|
| SCHiM | July 2024 | Orthographic view, four flat colours, thin outlines, one deep shadow colour with ragged edges |
| Tiny Glade | September 2024 | Close view of a small place, warm side light, stones and tiles laid by rules along what the player drags, dark surroundings |
| The Plucky Squire | September 2024 | Flat, thick-lined page with a few loud colours, lying in a realistic, softly blurred room |
| Hirogami | September 2025 | Creased, matte planes in muted greys and greens, one loud magenta for what can be used, haze behind |
| Origament | April 2026 | One pale folded figure in a detailed, realistic world |
| Woodo | September 2026 | Rounded wooden toys, shallow focus, finished parts coloured and unfinished parts pale |
| Order of the Sinking Star | October 2026 | Steep view, clear tiles, dark rim or clouds around the play area |

Two structures return in several of them: one loud colour or one light value for what can be used, and a small lit place inside a calm surrounding. (Inference from two pictures per game.)

## What a live sample would have to answer

Inference, for the designers:

1. Draw from straight above. On Test the page tilts by at most 25°, the line stands up to its height, and the water runs along it. A failed test leaves the relief standing where the water stopped, so the repair starts from a visible place.
2. Reduced motion: the tilted view appears at once and the water's path is shown complete.
3. The flat view stays as the usable form where WebGL is missing and as the readable form for the browser checks. Keeper's Frame follows that pattern (`src/renderers/world.js`, whose comment and error text keep the flat stage playable).
4. Measured before the owner looks: colours counted against the five inks; contrast of the line's edge on paper, at least 3 to 1; cells hidden by walls, zero that the player needs; triangles, draw calls and frame time; position of the pen tip against the drawn line, in CSS pixels.
5. For people: the same folio flat and raised, order changed between players, with one question on record, which is whether they start another folio without being asked.

## Sources

All read on 23 December 2026.

| Id | Source |
|---|---|
| S1 | three.js forum, "An interactive drafting table: draw a plan, tilt the sheet, and sculpt it in perspective", 13 September 2026, https://discourse.threejs.org/t/an-interactive-drafting-table-draw-a-plan-tilt-the-sheet-and-sculpt-it-in-perspective/94304 (the post; the demo and the code were left unopened) |
| S2 | Roettl and Terlutter, "The same video game in 2D, 3D or virtual reality", PLoS ONE, 2018, https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0200724 |
| S3 | Kao, Ballou, Gerling, Breitsohl and Deterding, "How does Juicy Game Feedback Motivate?", CHI 2024, https://publikationen.bibliothek.kit.edu/1000171104/152952099 |
| S4 | Unity, "How PlaySide Studios built KILL KNIGHT's visual identity", 28 October 2025, https://unity.com/blog/how-playside-studios-built-kill-knight-visual-identity |
| S5 | PC Gamer, "Lucas Pope on the challenge of creating Obra Dinn's 1-bit aesthetic", https://www.pcgamer.com/lucas-pope-on-the-challenge-of-creating-obra-dinns-1-bit-aesthetic |
| S6 | Game Developer, "Lucas Pope and the rise of the 1-bit 'dither-punk' aesthetic", 30 November 2015, https://www.gamedeveloper.com/design/lucas-pope-and-the-rise-of-the-1-bit-dither-punk-aesthetic |
| S7 | Maxime Heckel, "Shades of Halftone", 10 February 2026, https://blog.maximeheckel.com/posts/shades-of-halftone/ |
| S8 | 80.lv, "The Creative and Technical Aspects of Developing SCHiM", 14 April 2023, https://80.lv/articles/the-creative-and-technical-aspects-of-developing-schim |
| S9 | Game Developer, "The fantastical use of light and shadow in spirited platformer Schim", 21 October 2021, https://www.gamedeveloper.com/art/considering-light-and-shadow-in-spirited-platformer-schim |
| S10 | Creative Bloq, "How At Fate's End uses 3D camera tricks to make its 2D art feel alive", https://www.creativebloq.com/3d/video-game-design/how-at-fates-end-uses-3d-camera-tricks-to-make-its-2d-art-feel-alive |
| S11 | 80.lv, interview with the makers of Tiny Glade, 30 May 2024, https://80.lv/articles/exclusive-tiny-glade-developers-discuss-bevy-proceduralism-publishers-cozy-games |
| S12 | Game Developer, "How Tearaway's emphasis on imperfection made the game more personal", 9 July 2014, https://gamedeveloper.com/design/how-i-tearaway-i-s-emphasis-on-imperfection-made-the-game-more-personal |
| S13 | Creative Bloq, "How Jonathan Blow's team made a thousand-puzzle game that's gorgeous and still readable", 2026, https://creativebloq.com/features/how-jonathan-blows-team-made-a-thousand-puzzle-game-thats-gorgeous-and-readable |
| S14 | three.js forum, "What are your best practices for keeping Three.js scenes performant on mobile devices", October and November 2026, https://discourse.threejs.org/t/what-are-your-best-practices-for-keeping-three-js-scenes-performant-on-mobile-devices/95775 |
| S15 | PlayCanvas manual, "Optimization guidelines", https://developer.playcanvas.com/user-manual/optimization/guidelines/ |
| S16 | Discover three.js, "The Big List of three.js Tips and Tricks", https://discoverthreejs.com/tips-and-tricks/ |
| S17 | Maxime Heckel, "Moebius-style post-processing and other stylized shaders", 26 March 2024, https://blog.maximeheckel.com/posts/moebius-style-post-processing |
| S18 | three.js documentation, `LineMaterial`, https://threejs.org/docs/pages/LineMaterial.html ; `InstancedMesh`, https://threejs.org/docs/pages/InstancedMesh.html |
| S19 | Game Developer, "How to achieve the cozy papercraft style of Paper Cut Mansion", 1 December 2022, https://gamedeveloper.com/art/deep-dive-how-paper-cut-mansion-was-made |
| S20 | GamesRadar, on Scarlet Deer Inn, 2026, https://www.gamesradar.com/games/in-the-history-of-video-games-i-dont-think-anyone-else-has-ever-pulled-off-the-artistic-feat-of-the-coolest-new-game-on-steam/ |
| S21 | Game Developer, Zach Soares, "Voxelart Styles in Video Games", 15 February 2019, https://gamedeveloper.com/art/voxelart-styles-in-video-games |

Pictures looked at: the first two screenshots of the store pages 1519710 (SCHiM), 1627570 (The Plucky Squire), 2198150 (Tiny Glade), 1004370 (Paper Cut Mansion), 1553260 (Scarlet Deer Inn), 3135840 (Hirogami), 3448430 (Origament), 2572040 (Woodo), 3767490 (Castlebound demo) and 499170 (Order of the Sinking Star) on store.steampowered.com.

Project files read in full: `docs/knowledge/art-direction.md`, `docs/knowledge/play-notes.md`, `docs/polish-sprint-2026-12-16/LOOK.md`, `docs/jam-readiness-2026-12-22/LOOK.md`, `docs/handover/toms-notebook.md` on `main`; `game/docs/LOOK-TN-29.md` and `game/src/ink/engine.ts` on `toms_notebook`. `game/src/main.ts` was read with its longest lines cut.

## What stayed unknown

- What the owner's linked page shows. The pick of a direction waits for the owner's description.
- Whether ordinary perspective 3D on a flat screen keeps players longer than the same game drawn flat. No study with that comparison was read in full. The abstract of Gerling and others (2013, 48 people) says that casual games can hold people with simple graphics; the paper itself could not be opened, so it carries no weight here.
- Whether 3D helps a page visitor to press Play. No source with numbers was found.
- Frame time, heat and battery use of any of these directions on a real telephone.
- How the raised line looks to a person, and whether the tilt on Test feels like a reward or a delay.
- Whether a wall made from a self-crossing stroke can be built without flicker from the marks alone, or needs the outline of the merged shape.
- How the makers of Woodo and Hirogami built their looks: the texts found could not be opened or were left unread.

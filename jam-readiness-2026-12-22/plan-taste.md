# Jam readiness, planned from the owner's taste and the one strength

Written on 22 December 2026 for the lead. Evidence classes are named where a number stands. No person played, looked or listened for this plan.

## The thought behind it

1. Gate 5 asks visitors to name what stood out, and the name has to be the strength the owner chose (`gates.md`, part 1, gate 5).
2. A look that stands out has to show the rule of that one game: which state the player is in is read from the picture alone (card A-5). So the look is chosen on the owner's own game while it is played, at hour 6 of the jam.
3. At hour 6 the game is plain shapes today, and the looks reach the owner as drawings made beside it (`/jam-kickoff` step 3). Three of the four looks of 20 December took 27 to 47 minutes each inside finished games (`looks.md`, point 10). A jam game has to put on three looks in minutes.
4. That is possible when a game's figures are written once as path strings, and a look is a file that knows how to draw any path string. The same figure then appears in pixels, ink, glass or chart lines by one setting. A probe for this plan did it (table "Measured for this plan").
5. The owner's answers name two kinds of thing. The five families say how a shape is drawn: these become **materials**. Patapon and the menus of Persona 5 say how the screen is arranged and how it moves: these become **stages**. A look is one material on one stage. Seven materials and two stages give fourteen looks from nine files.
6. A set of ready looks makes every game wear the same coat. Three places therefore stay unfilled in the kit and are made anew in each game: the shape sheet, the two delicately drawn things (card A-2), and the rule that breaks harmony on purpose (card A-1). The check of a scaffolded game fails while the sample's own shapes are still there.
7. A game that is fun for the owner starts from the owner's three rule tricks. They are playable before rehearsal 2, so the pitches of that day build on a trick the owner's hands have already judged.

## What a Phaser game can carry of the owner's picks

| Pick | Carried by Phaser | Basis |
|---|---|---|
| 1 pixel art | Yes, as a material | Probe: figure on a 24 × 24 grid, one exact ink, 1.5 to 3.0 ms per figure |
| 6 ink line | Yes, as a material | Probe: `roughjs` 4.6.6 (MIT) takes the same path string and a fixed seed, 1.7 to 5.8 ms per figure |
| 10 stained glass | Yes, as a material | Probe: panes cut by `d3-delaunay` 6.0.6 (ISC) with one lead width, 3.2 to 4.5 ms; `looks.md` 2.2 for leads and cracks |
| 14 chart and diagram | Yes, as a material | Probe: hatch, outline and nodes, 1.2 to 3.0 ms |
| 12 dark realistic 3D | **No.** Phaser has no modelled bodies, no camera with perspective, no cast shadows and no surface materials. It carries the darkness, one lamp per player and a lit relief on flat figures. | Probe: a cone light on a drawn figure with a computed normal map gives a mean lightness of 255 on the lit side and 11 on the other (scale 0 to 255) |
| Patapon | Yes, as a stage: its structures of card A-16, with figures of the team's own | Card A-16 |
| Menus of Persona 5 | Yes, as a stage: its structures of card A-17, with one hue and angles of the team's own | Card A-17 |

What carries family 12: three.js 0.186.1, which Keeper's Frame already uses, with glTF models and surface scans that each have a recorded licence. The rules, sounds, texts and controls of the starter can stay. For this jam the family appears as the material `lamp`, named on every page as "one lamp in the dark, flat figures".

### Measured for this plan

Agent measurement, 22 December 2026, headless Chromium with software WebGL, Phaser 4.2.1, folder `.scratch/jam-readiness/plans/taste-probe/` (`npm install`, then `node run.mjs`).

| What | Result |
|---|---|
| Two player figures from the same path strings in four materials, 192 × 192 px each | 1.2 to 5.8 ms per figure, drawn once at the start |
| Overlap of the two players' outlines (shared area divided by joint area) | ink 0.18, chart 0.39, pixel 0.49, glass 0.55 |
| Display faces cut to all texts of the starter | en Anton 7.0 KB; ja Dela Gothic One 13.1 KB, DotGothic16 7.3 KB; zh-Hans ZCOOL QingKe HuangYou 25.0 KB, ZCOOL KuaiLe 10.9 KB. All five are OFL-1.1. Whether every sign is present was not checked |
| Lists that show interest in indie games and that this environment can open | Steam "Popular New Releases" with the tag Indie, SteamSpy "top100in2weeks", Steam store pages with their pictures, the pages of the Independent Games Festival 2026: HTTP 200. itch.io lists: HTTP 403 and 429 |

## Interfaces fixed by this plan

These let the packages run at the same time on their own files.

| Object | Fields |
|---|---|
| `src/shapes.js` | One path string per role on a 100 × 100 box: `playerOne`, `playerTwo`, `goal`, `threat`, `pickup`. `delicate`: the names of exactly two shapes. `harmonyBreak`: one sentence |
| Material, `src/looks/<id>.js` | `id`, `family`, `inks` (at most five), `roles` (the 12 keys of today's `PALETTE`), `textPairs`, `players` (ink per player), `draw(context, path, role, size)`, `stateGround(state)` |
| Stage, `src/stages/<id>.js` | `id`, `hud(scene, state)`, `banner(scene, words, kind)`, `menu(scene, items, level)`, `onBeat(scene, sprites, beat)`, `wordHome` |
| Sound palette, `src/sound-palettes/<id>.js` | `id`, `bpm`, `scale`, `createInstruments()`, `events`, `layers` (`calm`, `danger`) |
| `src/events.js` | One row per event: `id`, `sound`, `motion`, `words`. The nine ids are the seven sound names of today's `src/sounds.js` (`start`, `choose`, `pickup`, `dash`, `smash`, `hurt`, `over`) with `refuse` and `out` |
| Setting | `LOOK = { material, stage, sound }` in `src/looks/index.js`; with `?debug` also `?material=`, `?stage=`, `?sound=` |

Everything is drawn into canvas textures at the start of the game. No filter runs on the camera, because a camera filter raised the frame time 1.5 to 3 times (`looks.md` 2.2). Sizes of figures stay those of `TUNING`.

## The nine look files

| Id | From | Stance in one sentence | The picture shows the state by | Rule that breaks harmony |
|---|---|---|---|---|
| `pixel` | Family 1 | Every figure is 24 squares wide, and what happens to it adds or removes squares. | Squares lost or gained | One smooth curve on a screen of squares |
| `ink` | Family 6 | A white hand-drawn line on one deep colour, clear of the closed direction "a white sheet with black ink" (A-3). | The line shakes more the nearer its owner is to losing | One filled shape on a page of lines |
| `glass` | Family 10 | The window is dark until play lights it, pane by pane, a stance beside the cracks of The Thirteenth Bell (A-22). | Lit panes per player | One pane of plain white light among jewel colours |
| `chart` | Family 14 | The match draws its own diagram, and every move leaves its curve. | One curve across the ground shows who leads | One line leaves the frame of the chart |
| `lamp` | Family 12, the part named above | Each player owns one lamp in a dark room, and what no lamp reaches stays unknown. | The width of each lamp | A light in a colour that belongs to neither player |
| `find-one`, `find-two` | Package T3 | Written in T3 | Written in T3 | Written in T3 |
| `band` (stage) | Structures of A-16 | One low ground line, and one part of every figure moves with the beat. | One banner, and one music layer per state | The threat alone carries the second hue |
| `slant` (stage) | Structures of A-17 | One hue with black and white, and each level down has its own angle. | The brightest area is what matters now | No edge of the menu is level |

## The packages

"Starter" is `templates/game-starter/`. All browser measuring runs one suite at a time, because suites of several agents disturb each other on four cores (`rehearsal-1.md`, part 3).

### T1. One setting changes the look

| | |
|---|---|
| Goal | The owner opens the same round with another ending in the address and sees it in another look. An artist changes the look of a game in one file. |
| Gate and evidence | Gate 5. `looks.md` 2.1 and 2.4: one palette, no switch, colours in three places outside `art.js`; points 1 and 6. |
| Files and writer | `gameplay-engineer`: starter `src/shapes.js`, `src/looks/index.js`, `src/looks/plain.js` (today's look), `src/art.js`, `src/main.js`, `src/scenes/*.js`, `index.html`, `tests/looks.test.mjs`, `package.json` (the scripts `sound` and `feel`; the packages `roughjs`, `d3-delaunay`, `subset-font` and the five faces of T5). `src/main.js` stops with a clear error when a look that needs WebGL gets the Canvas renderer. |
| Exit test | `npm run check` passes. `tests/looks.test.mjs` stops when a look lacks a field or `delicate` holds other than two names. A search for `0x` and `rgb` in `src/` finds colours in `src/looks/` only. In a folder scaffolded with `scripts/new-game.sh`, the check fails until the sample's shapes are replaced. |
| Size, waits for | 1 brief. Waits for the repair of the two-player defects, which writes the same scenes. |
| From the owner | The merge of pull request A. |
| Merged | 25 December. Rehearsal 2 needs it. |

### T2. A reader that measures a look on the canvas

| | |
|---|---|
| Goal | An agent that cannot see says in numbers whether a look can be read, and the owner receives looks that have passed. |
| Gate and evidence | Gates 5 and 6. `polish-suites.md` part 2: the suites of the four games read 0 texts on the starter and pass with nothing measured. `defect-classes.md` D2: no test reads contrast. |
| Files and writer | `gameplay-engineer`: starter `tests/frame-reader.mjs`, `tests/look.mjs`, the script `look` in `package.json`. |
| Exit test | `npm run look -- --material <id> --stage <id>` ends within 60 s and prints: number of texts read (above 0), lowest text contrast (4.5 to 1 or more), share of pixels that are an ink or lie between two inks, contrast of each player with the ground (3 to 1 or more), overlap of the two players' outlines (0.6 or less), change between frames with reduced motion (none), mean frame time beside `plain`. It fails on `plain` at the blinking start line, whose contrast drops to 2.95 (`looks.md` 2.1), and passes after T1 gives that line a steady form. |
| Size, waits for | 1 brief. Starts today and reads the present look; the two switches take effect with T1. |
| From the owner | Nothing. |
| Merged | 25 December, pull request A. Rehearsal 2 needs it. |

### T3. Looks from indie games that people are playing now

| | |
|---|---|
| Goal | The owner sees looks from outside their own taste, each with a link to the real game and one sentence on what is unique in it. |
| Gate and evidence | Gate 5. The owner: "give more options in trending indie games"; card A-21 and study item 13 on `research/owner-answers-2026-12-22`. |
| Files and writer | `art-director`: `docs/jam-readiness-2026-12-22/LOOK-FINDS.md`; the cards in `docs/knowledge/art-direction.md` after the branch with the owner's answers is merged. |
| How | Candidates come from the four lists of "Measured for this plan". For six games the record names the game, the date and place in the list, one source on the making of its look read in full, its family, and the numbers a script reads from the store's pictures (count of main colours, share of near black, density of edges). The pictures stay outside the repository. `find-one` and `find-two` are the two of the six that can be drawn from path strings and whose numbers lie farthest from the five families. For both, the record holds the full row of the table "The nine look files", with figures of the team's own. |
| Exit test | Six rows with every column filled, each address answering HTTP 200 on the day; two rows marked as built. |
| Size, waits for | 1 brief. Starts today. |
| From the owner | Nothing. The six links stand on the look sheet of T10. |
| Merged | 25 December, pull request A. Rehearsal 2 needs the two finds through T4. |

### T4. Seven materials and two stages

| | |
|---|---|
| Goal | A jam game stands in a strong look within minutes, and the owner chooses among looks from their own picks and from the team's finds. |
| Gate and evidence | Gate 5. The owner's picks 1, 6, 10, 12, 14 and "OK for 3 and 4"; `looks.md` part 3; cards A-19 to A-21. |
| Files and writer | Nine briefs of `game-artist`, one file each: starter `src/looks/pixel.js`, `ink.js`, `glass.js`, `chart.js`, `lamp.js`, `find-one.js`, `find-two.js`, `src/stages/band.js`, `src/stages/slant.js`. The lead adds each finished file to `src/looks/index.js`. |
| Exit test | `npm run look` passes for all fourteen pairs. For each file one measure of its own: `pixel` figures lie on the 24-square grid; the edge of `ink` moves more at one life than at three; lit panes of `glass` equal the score steps; the curve of `chart` lies on the leader's side; the lit area of `lamp` follows its number; every sprite on `band` moves within 50 ms of the beat; the chosen item on `slant` is the brightest area and each level has its own angle. `ink` and `glass` have the same count of screens, states and delicate things (test T5 in `play-notes.md`). |
| Size, waits for | 9 briefs. Waits for T1; the two finds also wait for T3. |
| From the owner | Nothing until T10. |
| Merged | 28 December, pull request B. Rehearsal 2 needs it. |

### T5. Titles and banners in a face of their own, in three languages

| | |
|---|---|
| Goal | The title, the countdown and the winner's banner look like this game in English, Japanese and Simplified Chinese. |
| Gate and evidence | Gates 5 and 6. Every text of the starter uses the machine's own system face (`starter.md` part 2); the structures of A-17 begin with "the key font". |
| Files and writer | `gameplay-engineer`: starter `src/type.js`, `scripts/subset-type.mjs`, `vite.config.js`, the credits lines in `DESIGN.md`, one import in `src/art.js`. |
| How | Faces come from `@fontsource` packages with OFL-1.1. The build cuts them with `subset-font` 2.10.0 to the signs in `src/locales.js` and places the licence texts beside them. The repository holds no face file. The two square faces (DotGothic16, with ZCOOL QingKe HuangYou for zh-Hans) serve `pixel`; Anton, Dela Gothic One and ZCOOL QingKe HuangYou serve the others. Hints and controls keep the system face. |
| Exit test | `npm run build` stops when a sign of a title or banner is missing in its face. The faces take 120 KB or less together. The page asks no other host for anything, measured as in `starter.md` part 2. |
| Size, waits for | 1 brief. Waits for T1. |
| From the owner | Nothing. A fluent reader's view of the ja and zh-Hans faces stays open. |
| Merged | 25 December, pull request A. Rehearsal 2 needs it. |

### T6. Six sound palettes and one beat

| | |
|---|---|
| Goal | A visitor hears which game it is with closed eyes, hears danger before seeing it, and the picture moves with the music. |
| Gate and evidence | Gate 5: audio is a category of its own at NYU and Saskatoon (`RESEARCH.md`). Card G-7: four of the five games were silent when the team took over. The starter has one music loop that is the same on every screen (`starter.md` part 4). Card A-16: one tempo, layers that answer the state. |
| Files and writer | `audio-designer`: starter `src/sound-palettes/drum.js`, `brass.js`, `bells.js`, `pencil.js`, `chip.js`, `pulse.js`, then `src/sounds.js`, `src/beat.js`, `tests/sound.mjs`. |
| How | `drum` is made for `band`, `brass` for `slant`, `bells` for `glass`, `pencil` for `ink`, `chip` for `pixel`, `pulse` for `chart` and `lamp`. Each holds nine event sounds, a calm loop, a danger layer that joins it, and an ending of its own. `src/beat.js` gives scenes the position in the bar from the Tone.js transport. |
| Exit test | `npm run sound` passes for each palette: each of the nine event ids starts a source; 40 rounds of all sounds in one frame raise no error; the danger layer joins and leaves at a bar line; rendered with `Tone.Offline`, the peak stays under −1 dBFS and no event is more than 6 dB louder than its class (rare, frequent, interface). |
| Size, waits for | 3 briefs in this order: `drum`, `brass` and `bells`, which start today; `src/sounds.js` with `src/beat.js`, which waits for the repair of the two-player sound error in the same file; `pencil`, `chip` and `pulse`. |
| From the owner | The ear, in T10: `S1` to `S6`, two picks and any "no". Agents claim nothing about how a palette sounds. |
| Merged | 25 December, pull request A. Rehearsal 2 needs it. |

### T7. Every event answers in picture, sound and words

| | |
|---|---|
| Goal | The biggest moment of a round feels bigger than the others, a refused press gets an answer, and an engineer adds a new event in one row. |
| Gate and evidence | Gates 3 and 5. `defect-classes.md` D3, D4 and D6: a silent new event passes all checks, the last life looks like any hit, a refused dash answers with nothing. `starter.md` point 8: shake, flash, burst and numbers sit inside the sample scene, and no freeze on impact exists. `polish-suites.md` point 7: one event list opens 39 kinds of checks. |
| Files and writer | `gameplay-engineer`: starter `src/events.js`, `src/feel.js`, `src/scenes/*.js`, `tests/feel.mjs`, the numbers in `src/tuning.js`. The scenes pass the beat of `src/beat.js` to the stage. |
| How | `happen(scene, eventId, place, detail)` plays the row. `feel.js` holds freeze on impact, shake, flash, burst, trail, squash, floating words and banner. Each draws with the inks of the look and has a still form for reduced motion. |
| Exit test | `npm run feel` causes every event by real keys, one player at a time and both together: a source starts and something moves or is written within 300 ms; the sound of every row exists in every palette; `out` and `over` have a motion that no other event has; with reduced motion nothing moves and the words are the same. |
| Size, waits for | 1 brief. Waits for T1 and for `src/beat.js` of T6. |
| From the owner | Nothing. |
| Merged | 25 December, pull request A. Rehearsal 2 needs it. |

### T8. The three rule tricks as duels of about one minute

| | |
|---|---|
| Goal | The owner plays each trick for two minutes and says which one makes the hands start again. The pitches of rehearsal 2 build on that. |
| Gate and evidence | Gates 1 and 2 through the pitch, and gate 3. The owner's words of 22 December; cards G-13 to G-15; test T3 in `play-notes.md`. In at least 7 of the 10 awarded games at one screen people play against each other (`gates.md`, gate 3), and "powers that beat each other in a circle" was an awarded reading of a theme (`RESEARCH.md`). None of the nine pitches of the drill of 22 December builds on a trick of the owner, because none was on record then. |
| Files and writer | Branch `rule-sketches`, folder `rule-sketches/` made with `scripts/new-game.sh`. `game-designer`: `DESIGN.md` with the three number tables and, written before any run, what each result will mean. `game-master`: `models/*.mjs` and the check. Three briefs of `gameplay-engineer`, one per sketch: `src/sketches/<id>-rules.js`, `src/sketches/<id>-scene.js`, `tests/<id>.test.mjs`; the writer of `day-and-night` also writes the title screen with the three choices. |
| Sketch `day-and-night` | Two stalls side by side, three days, 60 s. Day, 10 s: each player fills a shelf from five kinds of goods. Night, 10 s: one queue passes both stalls, each customer goes where the wanted shape stands, and the player serves with one key. A customer served late walks to the rival. The takings set how many goods the next day allows. |
| Sketch `counter-circle` | One road between two gates, 60 s. Three keys per player (A, S, D and the left, down and right arrows) send three kinds of unit, each beats one and loses to one. The rival sees the outline of the next unit 1.5 s before it walks. Energy pays for every unit, and the first player to break five stones of the other gate wins. |
| Sketch `prepare-and-strike` | Three bouts in about 75 s, one key per player. A tap prepares and multiplies the next strike by 1.5, a held key strikes after a visible sign of 0.6 s, and a tap by the rival inside that sign breaks one step of the preparation. The winner's coins buy one of two growth steps between bouts. |
| Exit test | `npm run check` passes on the branch. In the Node models, over 1,000 rounds each, no fixed habit wins more than 60% against every other habit, and doing nothing loses. The second seat can be taken by a simple program with the key B, so the owner can play alone. |
| Size, waits for | 5 briefs. Rules and models start today; the scenes wait for T1. |
| From the owner | 8 minutes in T10, answered with `K1`, `K2` or `K3` and `again` where a second round began without being asked. The answer is the owner's human session and goes into "Play notes". |
| Merged | The branch is pushed on 27 December, and it stays apart from `main`. Rehearsal 2 needs the owner's answer. The jam game takes the numbers and the cards; its rules are written inside the 48 hours. |

### T9. The owner's own hand and voice as material

| | |
|---|---|
| Goal | The owner draws figures with a pen and shouts into a phone, and within minutes those figures and shouts are the game's figures and sounds. No other team can have that look or sound. |
| Gate and evidence | Gate 5. The awarded C.L.O.N.I. is "fully voiced" and took Best Music & SFX at its site, and Merlin's Bubble Trouble is "hand-illustrated" and took Best Art (`RESEARCH.md`). The study also records public criticism of AI tools at the jam and one jammer's advice "core art by hand". Card A-2: the owner is the only artist. |
| Files and writer | `gameplay-engineer`: starter `scripts/trace-drawing.mjs` (a photo of separate figures → path strings for `src/shapes.js`, with `imagetracerjs` 1.2.6, Unlicense), `scripts/cut-voice.mjs` (one recording → one clip per shout, cut at the silences with the installed `ffmpeg`), `tests/hand-and-voice.test.mjs`, a clip player in `src/sound-palettes/voice.js` with its import in `src/sounds.js`, and the package line in `package.json`. |
| Exit test | A round trip with a known answer: figures of the sample drawn onto a paper-coloured picture with noise and traced again overlap the originals by 0.95 or more; a recording made of six tones with known pauses comes back as six clips with cut points within 20 ms. |
| Size, waits for | 1 brief. Waits for T1 and T6. |
| From the owner | On a jam day, 10 minutes: one sheet of paper, one photo, one recording of six shouts. The credits name the owner, and the clips stay on the game's branch. |
| Merged | 31 December, pull request C. Rehearsal 2 runs without it, and it is tried there when the owner sends a photo or a recording that day. |

### T10. One sheet from which the owner picks

| | |
|---|---|
| Goal | In 25 minutes the owner has picked looks, sounds and a rule trick with one line of codes. In the jam the same command shows the owner's own half-built game in three looks at hour 6. |
| Gate and evidence | Gate 5. The owner answered twelve looks on 18 December with "3122". Tests T1, T4 and T5 in `play-notes.md` are scored at the next set of looks. `rehearsal-1.md` part 6: With Interest has waited for the owner's play since 15 December. |
| Files and writer | `gameplay-engineer`: starter `scripts/look-sheet.mjs` and the script `sheet` in `package.json`. `art-director`: `docs/jam-readiness-2026-12-22/LOOK-SHEET.md` with the stance of every look, the three floors of card A-4 as measured, the family of each find and the line "Expected pick" with its reason, committed before the owner receives the page. |
| How | One page, one picture at the top: the same second of the same round for two players, seven materials across and two stages down, each with its code. Below: every picture opens the live round; six buttons play the same 20 seconds of events in the six palettes; the three sketches and With Interest open in place. |
| Exit test | `npm run sheet` writes the page from the built game. At 390 × 844 and 1280 × 800 CSS px it has no error, no overflow, texts at 14 CSS px or more, and all fourteen pictures come from builds that passed `npm run look`. The commit of the expected pick is older than the message to the owner. |
| Size, waits for | 2 briefs. Waits for T4, T6 and the scenes of T8. |
| From the owner | One line, for example `M3 M6 G2 S1 S4 K2 again W0`: two materials, one stage, two sound palettes, the trick, and for With Interest `W1` (the borrow verb is worth building on) or `W0`. |
| Merged | 28 December, pull request B; the page reaches the owner the same day, and the answer is needed by 30 December. Rehearsal 2 needs it. |

### T11. The strength is chosen, fed and asked for

| | |
|---|---|
| Goal | The owner names one strength at hour 6, the team spends its hours on it, and the first question to a visitor finds out whether it arrived. A stranger's answer to the one sentence is known before code is written. |
| Gate and evidence | Gates 1, 2 and 5. `gates.md`: no form for the answer in gate 1, no wording of the question in gate 2, no question sheet and no category "experiment" in gate 5, though NYU gives an award for it and five awarded games rest on it. `looks.md` point 9: no routine has a step where a look is chosen on the game. |
| Files and writer | The lead: `.claude/skills/jam-kickoff/SKILL.md`, `docs/ggj-2027/PLAYBOOK.md` (rows 0–1, 2–6, 6–8, 20–24), `.claude/agents/art-director.md`, `game-artist.md`, `audio-designer.md`, `game-designer.md`. `playtester`: `docs/ggj-2027/GATE-SHEETS.md`. |
| What the texts say | **Pitch:** every pitch adds three lines to its four answers: which of the owner's tricks it uses, what the picture shows of the state of the rule, and which strength it proposes. One of three pitches uses a trick. **Gate 1 at hour 1:** the owner sends the sentence of the chosen pitch to one person as a message and copies the words that come back. **Hour 2:** `game-artist` writes the shape sheet. **Hour 6:** `npm run sheet` shows the game in three looks, and the owner picks one and names the strength: look, sound, design, use of the theme, or an unusual way to play. The site's categories are read beforehand. **Hours 8 to 36:** half of the rows of each wave serve the strength, and everything else stays plain. **Artist:** faces come from recorded packages (T5), and the text on the four closed directions leaves the definition. **Gate sheet, one page:** the pair plays with no word from the owner; the question "What stood out?" comes before any other; then "What do you think the theme was?"; then the sentence goes to the third person, who says it back. Every line has room for the exact words, for help given and for the times. Filming needs a yes before play, and the film stays outside the repository. |
| Exit test | A dry run on 31 December: `scripts/new-game.sh` from `main`, a new shape sheet for one sentence and one theme of the pitch drill, `npm run sheet`. Three looks of that game stand on one page within 20 minutes from the start of the shape sheet, measured by the clock. A second agent reads the gate sheet alone and writes back the order of the questions without a gap. |
| Size, waits for | 2 briefs and the lead's own writing. Waits for the merge of pull request 47 and for T10. |
| From the owner | The merge of pull request C. |
| Merged | 31 December. Rehearsal 2 needs it. |

### T12. Gate 5 with three visitors at rehearsal 3

| | |
|---|---|
| Goal | The owner knows, from three people who have never seen the game, whether the chosen strength is what they remember. |
| Gate and evidence | Gate 5, which nobody has tested for any build (`gates.md` part 4). |
| Files and writer | The owner: the row of gate 5 in the game's `DESIGN.md` and the words in "Play notes". `art-director` and `game-master`: the cards in `docs/knowledge/`. `gameplay-engineer` and `game-artist`: the starter files that the lessons name, each with the case from the rehearsal as its test. |
| What happens between 3 and 17 January | 3 to 8 January: whatever the rehearsal 2 game had to write again becomes a repair of the kit, with that case as the test; materials, stages and palettes the owner answered with "no" leave the starter. Rehearsal 3: three visitors, one at a time or a pair and one, on the booth laptop with sound. "What stood out?" is asked before any other question. 10 to 16 January: repairs. 17 January: the last merge before the freeze. |
| Exit test | Two of three visitors name the strength in their own words. With one or none, the look, sound or rule that carries it is changed in the days up to 16 January and one more person is asked. |
| Size, waits for | 4 briefs. Waits for the lessons of rehearsal 2. |
| From the owner | Three people who were absent from rehearsal 2, and their words copied exactly. |
| Merged | 17 January. |

## The waves

Agents of one wave work in checkouts of their own on the files named above. At seven percentage points of a 5-hour window per brief, the higher reading of `SWARM.md`, a wave of five takes 35 points (agent model). A review by `/pr-review` stands before each pull request is offered for the merge. The owner's part up to 1 January comes to about 35 minutes of play, picks and one test with coins, beside three merges (estimate of this plan).

| When (UTC dates) | Briefs | The owner |
|---|---|---|
| Wave 1, 22 December | T2 · T3 · T8 rules · T6 `drum`, `brass`, `bells` | Answers the questions below |
| Wave 2, 23 December, after the starter repairs are merged | T1 · T6 `src/sounds.js` and `src/beat.js` · T8 models and check | Opens the one-line page of assumption 2, 1 minute; plays the coin test of assumption 3, 5 minutes |
| Wave 3, 24 December | T5 · T7 · T6 `pencil`, `chip`, `pulse` · T4 `pixel` · T4 `ink` | |
| Wave 4, 25 December | T4 `glass`, `chart`, `lamp`, `band`, `slant`; review and pull request A (T1, T2, T3, T5, T6, T7) | Merges A |
| Wave 5, 26 December, after the weekly reset at 09:00 UTC | T4 `find-one`, `find-two` · T8 three scenes | |
| Wave 6, 27 December | T10 command and page · T10 record with the expected pick | |
| 28 December | Review and pull request B (T4, T10); the page goes to the owner | Merges B; picks, listens and plays, 25 minutes, answer by 30 December |
| Wave 7, 29 December | T9 · T11 gate sheet, with the lead's texts | |
| 30 December | The picks become cards the same day: `art-director`, `game-master` | Sends the line of codes |
| 31 December | T11 dry run; review and pull request C (T9, T11); readback of the public page | Merges C |
| 1 January | No change to the starter. The lead prepares the draw among the seven practice themes, and the draw itself happens on the morning of rehearsal 2 | Confirms the pair and the third person |

## Left out on purpose

| Left out | Reason |
|---|---|
| A 3D carrier for the jam | An agent that cannot see has no measure for "realistic", models and scans need sources with licences, and Keeper's Frame needed 151 s for its look suite against 30 to 45 s for the drawn games (`looks.md` 1.5). After the jam it is one study with three.js, beside the question of Godot and Unity. |
| Full screen, return to the title, idle return, demo play, gamepad menus, a build that opens by double click, text sizes for two metres | They serve gate 6 and belong to the booth. The materials and stages take their text sizes from `SIZES`, so a booth size set there reaches every look. |
| Filters on the camera | They raise the frame time 1.5 to 3 times and slow every browser suite. |
| Pictures or music from a generating service | The site's rule on AI is unread, and figures drawn in code or by the owner carry a clear origin. |
| New looks for the four dashboard games and for With Interest | The four have the owner's picks of 18 December, and With Interest waits for the owner's `W1` or `W0`. |
| A text layer for screen readers | It serves none of the six gates on a canvas game; it stays an open point for the year (`defect-classes.md` point 10). |

## The three assumptions most likely wrong

| Assumption | Why it may be wrong | The cheapest test before 2 January |
|---|---|---|
| 1. A look put together from a material and a stage is remembered as this game's own. | Fourteen looks come from one method and could read as one game in fourteen coats. | On 28 December the owner shows the picture of the look sheet to one person for ten seconds, takes it away and asks "Which one do you remember, and what was in it?" Code `R` with the number, or `R0`. With `R0`, or with fewer than two materials picked by the owner, rehearsal 2 names the rule or the sound as its strength, and its figures come from the owner's pen (T9). |
| 2. The owner's machine shows and plays what the agents measured. | Every number comes from software drawing without a graphics card. In the viewer of private pages, WebGL was unavailable to the agent's check (`rehearsal-1.md` part 6). `lamp` and the flat tint need WebGL. | On 23 December a page with one line: renderer, frame time over ten seconds, delay of the sound. The owner opens it on the jam laptop and copies the code it shows, for example `W1 F17 A40`. With `W0` in the viewer, the owner plays all builds from a folder on that laptop. |
| 3. Tricks from sandbox, strategy and role-playing games keep their pleasure in a duel of one minute. | Those genres reward planning over many minutes, and a duel may leave only quick hands. | On 23 December the models of T8 show whether planning beats the quickest habit. The same day the owner plays `prepare-and-strike` with ten coins and one other person for five minutes and answers `K3 again` or `K3 no`. After a `no`, the pitches of rehearsal 2 build on the other two tricks. |

## Questions for the owner

The plan is complete with the answer in bold. Any other answer changes only what the third column names.

| Question | Codes | What another answer changes |
|---|---|---|
| 1. When is rehearsal 3? | **`A` Saturday 9 January**, `B` Sunday 10 January, `C` Saturday 16 January | The dates inside T12 |
| 2. Dark realistic 3D cannot be made with Phaser. Does it wait until after the jam, with "one lamp in the dark" in its place? | **`D1` yes**, `D0` no | `D0` moves the jam game to three.js. Rehearsal 2 still runs on Phaser with the looks of T4, and rehearsal 3 is the trial of three.js |
| 3. May agents look at pictures? | **`V0` no, scripts measure them**, `V1` store pictures of the six indie games, `V2` also captures of our own builds | T3 and the check of T4 gain a description beside the numbers |
| 4. Would you put your own pen or voice into the game? | **`H1` both**, `H2` pen, `H3` voice, `H0` neither | What the owner sends on a jam day |
| 5. Where does the jam site stand? | `P1` chosen, and its rules allow AI and code prepared beforehand; `P2` chosen, rules unread; **`P0` open** | With `P1` the lead reads the site's award categories into T11 |

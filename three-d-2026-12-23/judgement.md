# Judgement: which 3D direction for Tom's Notebook, and what the team builds first

Written on 23 December 2026, after reading the brief, the four ground sheets, the three directions, the plan of 23 December, the AI statement and the game's handover in full. Nobody has seen any of the three directions.

Evidence classes: **[S]** source read in full on 23 December 2026, with its path; **[S, part]** named passages read; **[M]** measurement of this project, with its file; **[R]** measurement or program run again for this judgement; **[I]** inference of this author. Paths that start with `docs/` or `development/` are on `main` at `78ee434`; paths that start with `game/` are on `toms_notebook` at `2c058a4`.

## 1. The ranking

| Rank | Direction | Serves the game's own idea | Reads as made with care | Can be built, tested and held |
|---|---|---|---|---|
| 1 | **The Furrow** | Strongest. One cross-section, a groove between two rims, explains all three rules: water runs in it, ash stops at it, the eraser flattens it | Strong. A few small physical facts that hold everywhere: the groove is a ridge on the back, a join breaks open where the rule joins | Provable without a graphics card. The highest cost per pixel of the three, and unmeasured on a telephone |
| 2 | **Raised Ink** | Middle. The line gains a body, while water runs along the top of a wall. Its sprigs answer the game's open question best | Strong. Overprint stays exact to the pixel | The most complete probe, and about half the frame time of The Furrow at telephone size |
| 3 | **Low Lamp** | Strong on pages 2 and 3, weak on page 1. Its lamp can show light where the rule sees a closed wall | Good. One function draws every shade | The cheapest and safest: no library, no WebGL, the export stays as it is |

All three columns are [I], built on what follows.

### Why The Furrow leads

- **It explains the rule by its shape.** A player knows that water follows a groove. In the other two directions water runs along the top of a raised line, which the player has to accept as a convention. [I]
- **Its depth is visible while the hand draws.** In its probe, seen from straight above at laptop size, 4,776 pixels of shaded paper stand beside 6,656 pink ones. [M, `object-run/results-1.json`] In the probe of Raised Ink the same view shows 0.07 % overprint, so depth waits for the first test. [M, `line-run/results.json`] Its author names this as the largest risk.
- **It stands closest to what moved the owner**, a notebook as a thing for the hand (`BRIEF.md` [S]), and it borrows no part of that page. A pad with one leaf keeps the whole page on a telephone.
- **It closes a gap between picture and rule.** The rule joins two strokes whose ends lie up to 24 units apart in every tested case. [R, `object-run/check.mjs`] Today such a pair can look separate and count as one. The Furrow draws the join.

What it costs: the pink part of the line shrinks from 26 units to 14, Overprint needs one new sentence that only the owner can approve, and at telephone size a tipped frame took 64 to 67 ms in software against 32 ms for Raised Ink on a page 34 px lower. [M] None of these times speaks for a telephone.

### What moves over from the other two

1. **From Raised Ink: growth where the player bent the line.** The handover names the open question "expressive drawing instead of prescribed tracing" (`docs/handover/toms-notebook.md` [S]). The Furrow as written gives every successful line the same reward. After a success, flat teal leaves stand up from the rims at each bend; the counting rule exists and gives 1, 1, 5 and 12 for four stored lines. [M, `line-run/maths.json`] It obeys The Furrow's own rule, "upright is alive", and the leaves stay plain, so the two delicate things remain the furrow and the leaf of paper.
2. **From Low Lamp: the water has to be seen.** See section 2.

### Claims that need another name than fact

| Claim | Finding |
|---|---|
| The Furrow: tipping the pad lets the owner "see the light travel" | **Unbuilt.** The light calculation in `object-run/scene.js` uses the bend of the leaf and leaves out the tilt, so tipping changes no light in the probe. [S] |
| The Furrow: the rim reaches 3.82 to 1 from every side | **Holds.** The shader also paints a fixed dark band beside the groove. With that line removed the light alone still gave 3.82 on both sides in 12 directions, 2 angles and 3 sizes. [R, `judge-light/results-light-alone.json`] It was read on single straight strokes. The number is the darkest point; the width of the shaded rim has no limit yet. Pink on paper itself stays at 2.41. |
| The Furrow: "join" keeps picture and rule equal | **Design only, and half of it.** The other half is a gap or an erased edge that looks closed. The same comparison has to run in both directions. [I] |
| Raised Ink and The Furrow: every pixel belongs to the inks (or to lit paper) | **True for the probes** [M], which held no page drawings, words or leaves from the present game. |
| Raised Ink: players will read its height as "theirs" | **Inference**, and marked so by its author. |
| Low Lamp: three.js asks for `three.core.min.js` | **Untrue.** The file on cdnjs asks for `./three.core.js`, the large one; an import map has to redirect it, as The Furrow says. Both small files together come to 191,661 bytes after `gzip -9`. [R, 23 December 2026] |
| Low Lamp: 100 % of the water trail of page 1 lies under opaque ink in 0.3.0 | **Holds.** [R, `light-run/game-probe.mjs`] The dashes that `ground-notebook.md` finding 2 describes are visible on pages 2 and 3, where the trail crosses paper. |
| Any direction raises engagement | **No source shows it**, and no person on record has played this game. (`ground-3d-craft.md` 2, `ground-ai-reaction.md` 13, `ground-notebook.md` 12 [S]) |

## 2. Three facts about version 0.3.0 that come before any 3D

1. **The moment the player waits for is hidden.** On page 1 the running water cannot be seen on the line (above).
2. **The public build carries two pictures made by an image generator.** `development/toms-notebook/0.3.0/materials/` holds `vellum-alpha-02.webp` and `leather-alpha-02.webp`. `docs/ui-art-2026-12-03/catalog.json` records their origin as "Project image-generation brief dated 2026-09-08; WebP encodes generated PNG without content edits" [S, part]. In 0.3.0 no page file names them; the stylesheets of 0.1.0, 0.2.0 and 0.2.1 name the vellum one. [R, search] So "no image generator was used", in the draft of `ground-ai-reaction.md` finding 14, is untrue for this game today.
3. **A sentence beside the save button can be read as a denial:** "Optional. No account, upload or AI." in `game/src/ink/content.ts` [S]. The Japanese and Chinese lines say the same.

They are repaired as version 0.3.1, whatever the owner says about 3D.

## 3. The one live sample

**`furrow-sample.html`**, a private page: The Furrow on page 1, with leaves that rise at the bends after a success. English, with few words. Original geometry in code, three.js 0.186.1 from cdnjs with an import map. The page says at its foot that AI agents wrote it.

**What the owner can do, on the telephone and on the laptop:**

1. Draw from the drop to the seed, cross the line, erase and undo.
2. Release the water with the blot in the way, then repair the line and try again.
3. Draw once smoothly and once with waves, and compare what grows.
4. Pull the leaf slowly by its lower edge, hold it half turned, push it back or let it go over.
5. Tip the pad between 0 and 25 degrees and see the light change.
6. Switch between "Furrow" and "Print" with the same line on the page. "Print" shows today's look **with the water on top of the line**, so the comparison is a fair one.

**The question that decides:** in which of the two views would you draw a second line?

| The owner's answer | What follows |
|---|---|
| Furrow | Packages T4 to T8 begin |
| Furrow, with more pink | The groove widens to 18 units with narrower rims, the sample is shown again, then T4 begins |
| The ink itself should stand up | Raised Ink becomes the next sample; T4 waits |
| Print | The game keeps the look of 0.3.1, and 3D for this game ends here |

**Expected answer, by card A-11:** Furrow, with more pink. Reason: the reference is an object under gentle light, and the owner's look picks share strong flat colour (card A-10, a hypothesis).

### Exit test that agents run

In headless Chromium, by real mouse, touch and keys, with one frame for each stated pose and no wait on real time:

| | Passes at |
|---|---|
| Rule | The verdict equals `evaluate()` of `engine.ts` for 20 stored drawings: success, blot, gap, crossing, erased and repaired |
| Picture against rule | Two strokes at 14 to 40 units, and erased gaps of 4 to 30 units: groove joined or open exactly where the cells are joined or open. No difference in either direction |
| Water | It ends at the last reached cell; no overprint beyond it. In both views at least 95 % of the route shows its colour on top |
| Colour | 0 pixels outside the five inks and paper times one value, with the printed drawings present |
| Edge of the line | Shaded rim at 3 to 1 or more and at least 1 CSS px wide on both sides, for 12 directions, a crossing and a curve, at 354 and 630 px page width |
| Light | At one place on a rim the shade differs between a tilt of 0 and of 25 degrees |
| Pen | Pointer and middle of the groove at most 1 CSS px apart at five places, flat and after touching the tipped pad |
| Leaf | Removing the line changes the back; the leaf can be held, pushed back and completed by mouse, touch and keyboard |
| Growth | 1, 1, 5 and 12 places for the four stored lines |
| Reduced motion | One frame for a test, one for a page turn |
| Rest and cost | 0 frames after everything has settled; at most 2,000 triangles and 12 draw calls; steady counts after ten turns |
| Page | Text 14 px or more, targets 44 px or more, words 4.5 to 1 or more; no page error; requests only to cdnjs, for the two small files; page and buttons on the first screen at 390 × 844 and 1280 × 800 |
| No WebGL | The page says so in one sentence and shows "Print", which plays to its end |

The page also shows its own frame time, so the owner's telephone gives the first reading on a device. Above 33 ms there, it draws at pixel ratio 1 while something moves; both settings are in the sample from the beginning.

**What stays for the owner's eye and hand:** whether the line feels cut into paper, whether the pink is loud enough, whether the leaf is a pleasure or a delay, whether the back is recognised as the owner's own line, and the answer to the deciding question.

## 4. The packages

They run in a new session, the **Notebook studio**, opened from `main` on 24 December. It owns `game/` on `toms_notebook` and nothing of the jam. The names T1 to T8 keep them apart from Q1 to Q20. The session rests on 1, 2 and 3 January and from 9 to 12 January, and starts nothing from 18 January until the jam week is over. The lead's part is the merge and one message to the owner. When usage is short, the Notebook studio stops before any Q package does.

The plan stops all sessions at 80 % of the week; the owner's words of 23 December are "As for the weekly limit, ignore it and continue to push forward". The newer word decides for the days up to the reset of 26 December. The 5-hour limit, and the low readings before 2 January and before the first hour of the jam, stay as planned. [I]

| Id | What | Who | First day | Last day | Exit test |
|---|---|---|---|---|---|
| T1 | The live sample | Notebook studio: `game-artist`, then `gameplay-engineer` for the checks | 24 December | 26 December | The table of section 3 passes, and the published page opens in the real viewer with the same results |
| T2 | Version 0.3.1: water visible on the line of page 1; the two generated pictures leave `game/public/`, the export list and its test; new words beside the save button; the sentences on pressure, "glowing" and "amber" say what the game does | Notebook studio: `gameplay-engineer`, `writer-localizer`, then `independent-reviewer` and `release-integrator` | 24 December | 29 December | At least 95 % of the route visible; the export holds nine files; a search finds no picture from a generator and no "AI" beside the save button in three languages; all seven browser suites pass; earlier versions unchanged by a byte; the public page serves the merged bytes |
| T3 | The record of origin and the AI statement: one table for all games (who built it, with which tools, which files were generated), the texts of section 6, and a proposed line for the public demo site | Notebook studio: `writer-localizer`. The rehearsal desk leaves `docs/ggj-2027/sheets/ai-statement.md` alone on these days | 29 December | 31 December | A reviewer with a fresh context checks each sentence against a file and finds none untrue or missing. The owner approves the wording on 4 January, with the choice of the licence |
| | The owner looks at the sample, about ten minutes, in a message of its own | Owner | 26 December | 29 December | One answer from the table of section 3, recorded as a card in the owner's words |
| T4 | The scene module: height canvas, light, joins in both directions, order of the water, leaf, loss of the graphics context. `search()` is exported; no rule changes | Notebook studio: `gameplay-engineer` | 29 December, after the owner's yes | 31 December | The scene checks pass on all three pages; the seven unit tests pass; after a lost context the game is played to its end in 2D |
| T5 | The connection to the game: drawing, test, page turn by drag and by button, loading after the first picture, keyboard, labels as page text, export with the second script and the licence of three.js, seven suites changed where they look for a CSS animation | Notebook studio: `gameplay-engineer` | 4 January | 8 January | The full route in three languages at desktop, telephone and tablet sizes, by mouse, touch and keys; the first stroke is accepted before the scene is ready; the test button stays on the first screen |
| T6 | Pages 2 and 3, the garden, the growth at the bends, the changed look record; the walls of page 3 print in dark ink, since the player did not draw them | Notebook studio: `game-artist`, on files of its own | 4 January | 8 January | The colour, edge and visibility checks pass on every page and in the garden |
| T7 | Sounds: the join, paper under the hand, the leaf going over, water notes that follow the front | Notebook studio: `audio-designer` | 5 January | 8 January | Each event has one sound within its time, none before the first gesture, none when muted. The owner's ear answers after 12 January |
| T8 | Version 0.4.0: first-time play by an agent, review, publication, readback, handover | Notebook studio: `playtester`, `independent-reviewer`, `release-integrator` | 13 January | 16 January | "ready" on the exact commit; served bytes equal the merged commit. If this is missed, 0.4.0 waits until after the jam week |

After the jam, on a day the owner sets, two to five people play both views in changing order with one question on record: does the player start another page without being asked? That is the first evidence on engagement. The rehearsals carry no part of it, because their questions serve the jam game.

## 5. 3D in the jam starter: no

No 3D library and no 3D option enters the starter before 31 December, and the decision needs nothing from the owner.

- The theme is unknown, and no evidence ties 3D to an award or to longer play. The plan names the idea as the weakest part on record.
- The starter workshop has Q2, Q7, Q8 and Q9 up to 3 January, and all of them serve the large screen or the people who play.
- Phaser asks for WebGL 1 and three.js needs WebGL 2. They shared one canvas in one still scene; play, filters, a lost context, a changed size and other browsers were not tried. (`ground-engines.md` 10 [S])
- It adds about 0.13 MB after gzip to the one file and a second way of drawing to every check of the 48 hours. (`ground-engines.md` 6 [S])

What is already there without a new feature: Phaser lights flat pictures through a normal map drawn in code, measured in finding 9 of the same sheet. A pitch that needs relief can use it. A line for the pitch sheet, free for the rehearsal desk to take by 26 December: "Name the tool in the player's hand and the trace it leaves. Can the trace be the level?" [I]

## 6. What the findings on games made with AI change

### In the plan

- **The words move up.** The complaint that players repeat about games close to ours concerns text and menus (`ground-ai-reaction.md` 4 [S]). 3D answers none of it. The owner reads the title, the lesson and the result lines of the jam game aloud once and changes what the owner would never say; the lead places these minutes on 10 January, beside the look at the demo. For Tom's Notebook the same reading belongs to T8.
- **One finished game speaks better than five.** 3D goes into Tom's Notebook alone. Small Hours, The Thirteenth Bell and Keeper's Frame start nothing in 3D until people have answered for this one.
- **Signs of a person.** Every sample and version keeps two or three decisions of the owner with their reasons, in the owner's words. The first change made after a player's remark is told with that remark.
- **A jam after January is chosen by its AI rule**, since most large online jams on record now ban it (`ground-ai-reaction.md` 10 [S]).

### In `docs/ggj-2027/sheets/ai-statement.md`

| Change | Reason |
|---|---|
| Add: "Nothing is generated by AI while you play." | A reader can confuse code that draws at run time with generation |
| The short form opens with "Made with AI agents (Claude)." where it now says "AI-assisted." | A word that sounds partial was attacked in a game that had declared its use |
| Name the translations beside the texts | Steam's question names localization |
| Name every tool that wrote a game. For the older games that is Codex and Claude: a Codex team built them from 5 October to 3 December 2026 (`CLAUDE.md` [S]) | The draft in `ground-ai-reaction.md` 14 names Claude alone |
| A new line to tick: every picture and sound file in the upload has been checked against the record of origin | Section 2, fact 2 |
| A new line to tick: the cover and the pictures for the page come from the game itself | The disclosure covers marketing too |
| Words that stay out: "hand-drawn", "handcrafted", "no AI art", "some AI help" | Each invites a true contradiction |

The bracket "no picture or music generator was used" stays, for the jam game alone and only after the new check. The spoken answer opens with yes and stays as it is. For Tom's Notebook from 0.3.1 a true form is:

> One person directed this game, and AI agents (Codex, later Claude) wrote the program code, the texts and the translations. That code draws the pictures and plays the sounds. Nothing is generated by AI while you play. Versions up to 0.3.0 also contain two material pictures from an image generator; this version contains none.

It is a draft. The owner approves it, and "directed" stays only if the owner calls it true.

### In the games

- A 3D part covers every page or none. A check counts colours on each of them, because a foreign part is what gives a careless game away.
- No desk, no imitation of paper fibre, thread or brush: each would claim handwork that never happened.
- No text explains the depth. The groove has to be understood without a sentence, and T8 tests whether an agent's first-time play needs one; whether a person does stays open.
- The public demo site carries no statement on AI use today (search of `index.html`, `app.js` and `README.md` for the word "AI", no match [R]). T3 proposes one line, and the owner decides whether it appears.

None of this reaches a player who refuses AI in every form. For that player only the plain statement remains.

## 7. What the lead checks itself

1. The origin of the two pictures: the catalog names a generation brief in the private part of `toms_notebook`, which this judgement left unread. The owner can confirm it in one word. Ask also whether any other older file came from a generator.
2. Who directed the games before 4 December, and whether "directed" and "played each build" are true in the owner's own view.
3. The sample in the real viewer, on a telephone and on a laptop: the import map and the two files from cdnjs load there, touch on the pad draws and does not scroll the page, and the frame time is written down.
4. That "Print" in the sample shows the water on top of the line before the owner compares.
5. The owner's word on the one new sentence of the look record: paper takes light, ink stays flat. Without it T4 does not begin.
6. The date of the owner's look: a message of its own, apart from the sitting at the laptop by 28 December and outside 30 December to 3 January.
7. That the Notebook studio is idle on 1 to 3 and 9 to 12 January, and that no pull request of it waits for a merge on those days.
8. The usage readings on the evenings of 31 December, 8 January and 22 January, since the Notebook studio draws on the same windows.
9. That pull requests of T2 and T3 leave every published version unchanged, and that the rehearsal desk knows who writes in `ai-statement.md` from 29 to 31 December.
10. The number of files and suites that T5 changes against `ground-notebook.md` finding 9 and step 4: the export guard, its test, and the suites that read a CSS animation, a fixed waiting time or the pixels of `#ink`.

## What stays unknown

Whether any of this pleases; whether 3D keeps a player longer or changes the reaction to AI; the frame rate, heat and battery use on a telephone; how accurately a finger draws on a pad that has just been tipped; how players judge pictures drawn by code that an AI wrote, which no source in the ground sheets separates.

## Runs made for this judgement

From `/home/user/IndiaGames/.scratch/three-d/`: `node light-run/game-probe.mjs`, `node light-run/gap-rule.mjs`, `node object-run/check.mjs`, all with the figures their authors reported; `node judge-light/measure.mjs results-light-alone.json`, a copy of The Furrow's probe without its fixed dark band. No picture was looked at, and nothing in the checkouts changed.

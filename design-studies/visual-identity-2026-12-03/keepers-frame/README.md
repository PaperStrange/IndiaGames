# Vivid — a place changed by your care

## Plan before authoring

December 3, 2026. Implement one **spacious atmospheric illustration** hypothesis from the settled [portfolio plan](https://github.com/PaperStrange/IndiaGames/blob/196d3dc/docs/distinct-worlds-2026-12-03/PLAN.md). Baseline study: `04980b79d400add08ba74c718bf700bbe46f39c9`; actual game remains development **0.3.1**, runtime `22b203de7d708506ad8a94f3ecd3f99795076b99`.

Iona's blue/lilac dusk harbor and Mara's luminous plaster workshop have distinct light, depth, props and human gestures. Editable SVG planes create photographic atmosphere through framing and light. They are original illustrations, **not photographs, generated photos or recorded gameplay**. The viewer retains the same six authored states per story and three draft locales. It implements no actual signal, arrangement, simulation or save.

The question is whether a spacious inhabited scene makes a character's need and the consequence easier to perceive. This is an iteration hypothesis, not a validated selection. Reject it if scenery obscures the real state, implies an extra action, makes a forecast look completed or makes labels harder to read. A successful layout check is not a player-preference finding.

Preserve aiming versus sending; re-aiming leaves the last sent ferry result unchanged. Preserve selected, arranged, rehearsed and opened workshop states; a changed layout requires a new rehearsal. Story and language controls retain native keyboard behavior; disabled navigation boundaries restore visible heading focus. Full factual labels remain HTML. New art, provenance and bounded browser evidence will be documented below after implementation.

All changes are confined to this new directory. Earlier studies, source game, published exports, and release requirements remain unchanged.

## Implemented composition

The page presents one hypothesis, with no A/B selector. A quiet blue-white interface and flowing captions surround a 1200 × 720 original layered SVG scene. Iona's horizon, haze, offshore ferry, shoals, quay and foreground lamp gesture separate depth planes. Mara's pale plaster, recessed doorway, window light and floor plane frame the arrangement; the opened state shows a neighbor's hands repairing a chair. Neither story uses the earlier parchment ledger layout. Meaningful labels remain selectable HTML below the art and reflow on narrow screens; nothing essential is text baked into the drawing.

| State | Iona / actual fact | Mara / actual fact |
| --- | --- | --- |
| 0 · Need | Ferry offshore, lamp not sent | Table blocks the door; tea along the wall |
| 1 · Intention | West aim is a draft; ferry stays offshore | Table selected, still at the door |
| 2 · Test | Sent west signal; ferry safely anchors at shoals | Rehearsal finds the blocked doorway |
| 3 · Outcome | Same shoals result, now recognized as the mismatch | Same obstruction, now identified as the table |
| 4 · Revision | Lamp aims east; ferry stays at shoals until another send | Table at window, clear doorway, new rehearsal required |
| 5 · Keep | Corrected signal brings ferry to the home quay | Rehearsed room opens; neighbor repairs a chair by the window |

The static rehearsal figure/route is an authored illustration of the prior test, not a new arriving visitor or a running simulation. The first four Mara states retain the closed, blocked workshop; the revised state clears the doorway but does not open it. The last state visibly opens the doorway. Iona's decorative sky does not add a time advance. All six-state narrative sequences in English, Japanese and Simplified Chinese remain text-identical to the earlier study. State 2 and state 3 intentionally share physical facts: recognition changes, not the world.

The study begins after relevant prior inspection. It does not simulate Iona's full clue/privacy/recollection flow or Mara's initial portrait/layer alignment. Numbered navigation may revisit an illustration; it does not rewind a real game or create a save. The updated renderer here is a study renderer only; it makes no claim of implementing a new extensible game engine.

## Inspect and compare

Serve this directory through a local static HTTP server; there are no install/build dependencies. For example, from this directory use `python3 -m http.server 4301 --bind 127.0.0.1` on an available non-system port.

Use `?story=mara&step=4&lang=en`. Valid stories are `iona`/`mara`; steps are integers 0–5; locales are `en`, `ja`, `zh-Hans`. Invalid values safely use Iona / 0 / English. Legacy `direction=a` and `direction=b` both normalize to `direction=a`, the sole new hypothesis, preserving other valid values. Locale changes preserve the state and native selector focus. Story changes reset to its first state. At the first/last navigation boundaries, focus moves visibly to the state heading instead of falling to the document body.

- [Earlier A/B study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/keepers-frame/?story=mara&step=4&lang=en): immutable comparison, with different presentation.
- [Actual playable 0.3.1](https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.1/): game decisions and rules, separate from this viewer.
- [Source narrative/renderer at the prior study head](https://github.com/PaperStrange/IndiaGames/blob/04980b79d400add08ba74c718bf700bbe46f39c9/docs/gamejam/ui-art-boards-2026-12-03/board.js): exact source of the unchanged authored state copy.
- [ASSETS.json](ASSETS.json): editable masters, derivation, file hashes, bytes and rights boundaries.

All study-relative links stay inside this directory when copied to main. No external image, font, script, telemetry or storage dependency is used; the favicon is an inline original vector. System typefaces depend on platform availability, not bundled licensed font files.

## Author verification and unresolved questions

Initial author checks at `7a3aefd` passed **60 representative views and 25 assertions** in local headless Chromium: both stories' six states in English at 390/1200 CSS pixels; first/revised/final states in Japanese and Simplified Chinese at 320/768px; those CJK states at 320px with every computed HTML font size and numeric line height doubled. No page overflow, measured text overflow, undersized native controls, page errors or failed/HTTP-error requests were found in those views. Both navigation boundaries restored visible heading focus in doubled CJK text. Locale/story focus, legacy/invalid queries, reload, native keyboard activation, reduced-motion static rendering and exact narrative-copy parity also passed. Initial local browser launch was blocked by socket permissions; the successful run used the permitted local network capability. This was infrastructure recovery, not a game failure.

Actual desktop and phone-width scene captures for Iona/Mara revision and final states were inspected. The art/captions are captured together without crop editing or retouching. Source-critical HTML/CSS/JS total **48,494 bytes** before compression, below the 256KiB working art budget. That byte count is not measured device performance. Raw drivers/reports/captures remain outside Git at `/workspace/visual-identity-bell-2026-12-03/vivid/qa/`; this private path is not a promised public artifact. Independent review and coordinator publication remain separate.

These checks use viewport emulation and computed text doubling, **not physical desktop/phone/tablet observations, actual browser zoom, fluent language review, assistive-technology certification or enjoyment evidence**. All translated wording is draft. The scene intentionally supports a static reduced-motion experience; no new animation or photo asset is delivered.

Ask a fresh player whom the action helps, what is only planned, and what actually changed. Record unaided prediction, mistaken targets, reading burden and continue/stop preference separately. Seeing these explanatory states primes gameplay; do not call a subsequent session unaided first use. Aesthetic distinction and causal comprehension both remain human questions. Official release still needs the existing three-language, physical-device and human-approval gates.

Independent integration then found **16px horizontal overflow at 320px in doubled English text**, outside the initial author's doubled-CJK subset. The intro grid's automatic minimum width expanded around the enlarged headline. Setting `min-width: 0` on its children permits normal wrapping, without clipping or shrinking text. A narrow follow-up using the integration driver's exact computed-font/line-height doubling method passed **24 views** (both stories, all three locales, states 0/1/4/5 at 320px), plus **12 native boundary-focus checks**. Document width stayed 320px; focused headings were fully visible and outlined; no page/request errors occurred. The before/after reports remain private under `vivid/text-before/` and `vivid/text-after/` in the same diagnostic workspace. This one-line CSS repair does not change scene art, state copy or game behavior; earlier source-bound capture identities remain historical until coordinator recapture.

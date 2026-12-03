# Notebook visual state boards — December 3, 2026

## Plan before implementation

Build two browsable concept directions for the same six-state water-folio sequence. **A, Living field sheet:** one generous botanical work surface, where the mark, water response and failure contact stay in the same place. **B, Conservation sheet:** a specimen workbench that separates the previous test from the current sheet, making a local revision inspectable. This is a composition comparison, not a palette swap or selection of a new mechanic.

Hypothesis A: clear material marks and a visible contact point may make repair legible without teaching one mandatory path. Reject if surface decoration hides the failed contact or implies a different collision shape. Hypothesis B: an explicit prior/current comparison may make a small repair easier to understand. Reject if it adds bookkeeping, suggests that the example is the only solution or interrupts the desire to draw.

Use the same authored example in both: need → first mark → tested flow → failed contact → local revision → successful result. Current water-folio rules, not invented physics, bound the illustrations. The boards are scripted design concepts, not game builds or gameplay evidence. There is no freehand input, save, real simulation or player result in this study. English, Japanese and Simplified Chinese are draft translations; human and physical-device review remain pending.

Source baseline: `a7382336eb6f749268a71b065e4cf30f0190dbe0`, game runtime `1e5bfc24a625e2ae71ae1c1a43c72f053577739c`, development 0.2.1. Game source and all existing exports are preserved. Current playable version: https://paperstrange.github.io/IndiaGames/development/toms-notebook/0.2.1/.

Implementation, source mappings, asset records and actual local verification are added below after completion. No public availability is claimed until coordinator publication/readback.

## Implemented study

Open `index.html` through a static HTTP server. The direction buttons change composition while preserving the state and locale. The six state buttons and Previous/Next change only the authored illustration. The language selector preserves the current state. Query values are shareable: `?direction=a&step=4&lang=en`; valid directions are `a`/`b`, states `0`–`5`, and locales `en`/`ja`/`zh-Hans`. Invalid values normalize to `a`, `0`, `en`. No browser storage, analytics, third-party network calls, fonts, textures or downloads are used.

```sh
python3 -m http.server 8769 --bind 127.0.0.1 --directory docs/gamejam/ui-art-boards-2026-12-03
```

Use an available unreserved port if 8769 is occupied. Open `http://127.0.0.1:8769/`. This is a local design viewer; publication belongs to the coordinator.

| State | Same authored information in both directions | Presentation to inspect |
| --- | --- | --- |
| 0 · Need | Water at `(80,260)`, seed at `(750,260)`, blot centered `(420,260)` with rule radius 76; no mark | The seed is the reason to act; blank space permits different routes |
| 1 · First mark | A straight untested mark from water to seed crosses the blot | Dark material and untested state are distinct from a successful outcome |
| 2 · Test | A static blue response follows connected ink into the blot; seed stays dry | Material and response are visually different; this is not a water simulation |
| 3 · Contact | The failed contact is ringed/crossed; no life or water counter is introduced | The local cause is visible without relying on color alone |
| 4 · Repair | The middle connection is erased and an upper bypass joins the useful ends; no fresh response yet | A keeps a correctly positioned rust reference segment; B shows the previous failed sheet separately. Neither calls the revision a success |
| 5 · Result | The authored tested bypass reaches the seed; a sprout appears | The route remains recognizable and revisable; no actual progress is saved by this viewer |

The concept route uses `(80,260) → (280,260) → (280,120) → (560,120) → (560,260) → (750,260)`. The static trace is a simplified diagram of the authored route, not a recorded grid-search animation. Direction B shows the unmarked state-0 reference at study steps 0–3; at steps 4–5 it shows the previous failed state-3 test. The current sheet always shows the selected study step. Reference labels remain valid when the two sheets stack on phones.

## Source and provenance

- [Current water-grid semantics](https://github.com/PaperStrange/IndiaGames/blob/a7382336eb6f749268a71b065e4cf30f0190dbe0/game/src/ink/engine.ts): `SCENARIOS[0]`, `deposit()`, `raster()`, `evaluate()`. Any reachable blot contact takes precedence over reaching the seed. Erase then draw is ordered material editing; there is more than one successful route.
- [Current rendering and save behavior](https://github.com/PaperStrange/IndiaGames/blob/a7382336eb6f749268a71b065e4cf30f0190dbe0/game/src/main.ts): source/seed/blot identities, tested feedback and opt-in save. The study does not import the game renderer or storage.
- [Reviewed concept brief](https://github.com/PaperStrange/IndiaGames/blob/90fe179418e7d9eab248636f3b18cb556b3741af/docs/ui-art-2026-12-03/toms-notebook.md) and [working asset convention](https://github.com/PaperStrange/IndiaGames/blob/90fe179418e7d9eab248636f3b18cb556b3741af/templates/game-demo/ART-ASSET-RECORD.json).
- [ASSETS.json](ASSETS.json) records newly agent-authored geometric SVG, CSS paper/workbench treatments, inline favicon and system-font usage. No external media was acquired or copied. Project-use provenance does not grant a new external artwork license.

## Verification and limits

The private geometry check calls the unchanged baseline `evaluate()` on explicit example marks: the straight mark gives `spill`; removing the middle gives `dry`; the upper repaired bypass gives `watered`; a distinct lower route also gives `watered`. This checks the conceptual example against the real rules; it is not a browser gameplay session, a new engine test suite or a player result.

Local Chromium checks cover all six states in both directions and all three locales at 320, 390, 768 and 1440 CSS pixels: **24 combinations / 144 state views**, plus four representative states per combination at a 32px root font (200% of the default 16px). Checks include overflow, active control sizes, direction/state/locale preservation, boundary disabling, invalid queries, reload, keyboard activation, focus fallback at the last state, reduced-motion mode and page/console errors. Initial doubled-text overflow was repaired by wrapping/stacking controls; the final report records the checked files. Independent review also corrected an offset reference-contact mark to match the actual depicted contact at `(345,260)`.

A later independent check found that boundary focus could move to an offscreen state heading on phones because scrolling was suppressed. The study now permits native focus scrolling only when the activating Previous/Next control becomes disabled. The focused heading must be visible after both boundaries; ordinary state, direction and locale controls keep their own focus behavior. The bounded follow-up passed all 48 combinations of both boundaries at 320/390px, both directions, all three locales and 16/32px root fonts, plus non-boundary focus preservation; no page or console errors occurred. This repair changes only the concept viewer, not the game.

A further narrow check found that a fixed negative skip-link offset could expose wrapped Japanese text after all computed HTML font sizes and numeric line heights were doubled. The unfocused link now uses a clipped one-pixel box, restoring its normal visible box only on focus. All 24 combinations of 320/390px, A/B, three locales and normal/doubled computed text passed: the unfocused link does not intercept the header, keyboard focus shows the complete link within the viewport, Enter skips to the study, and the next Tab starts within the study. The scene, input rules and game runtime are unchanged.

Raw drivers, reports and captures are retained outside Git in the coordinator workspace, under `/workspace/ui-art-boards-2026-12-03/notebook/`. They are engineering evidence for a **scripted concept viewer**, not physical-device, fluent-language, appeal, human-gameplay or release qualification. The source game, old previews and original notebook product are unchanged. The designs still need neutral player observations, comparison order recorded, and a retain/revise/reject decision before a larger runtime direction is selected.

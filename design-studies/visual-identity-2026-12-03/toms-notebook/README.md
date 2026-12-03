# Notebook — black ink, open paper

## Settled direction before implementation

This new visual study follows the [distinct-worlds execution plan](https://github.com/PaperStrange/IndiaGames/blob/196d3dcdc1cb4c19e07b185b4de33828bb4ea9b4/docs/distinct-worlds-2026-12-03/PLAN.md). It preserves the earlier A/B study and game runtime. One nearly white working sheet replaces the earlier green/beige cards: heavy sans typography, a large expressive black mark, sparse cobalt tested-water feedback, and carmine failure/reference marks. The player's material action should dominate the composition.

Keep the same six truthful scripted water-folio states and all three draft locales. Retain the failed contact at its actual depicted coordinate. Preserve keyboard boundary-focus and skip-link repairs. This is a new authored presentation hypothesis, not a player-selected final direction or a new playable game version.

Reject the direction if the expressive stroke obscures connectivity/contact, if the black blot and current ink cannot be distinguished, or if the page feels like a prescribed tracing exercise. Existing human observations and physical-device/fluent-language requirements remain open.

## What this study contains

Open [the local study](./index.html?step=4&lang=en). This is one composition, not another A/B selector: an open sheet beside short margin notes, a curved black example mark, monochrome seed/sprout and a linear state strip. Cobalt marks tested water; the carmine cross and dotted reference remain recognizable without color. No textures, photographs, downloaded fonts or generated images are included.

The viewer selects scripted illustrations only. It has no drawing input, live simulation, player save or analytics. Draw and test in the [existing Notebook 0.2.1 game](https://paperstrange.github.io/IndiaGames/development/toms-notebook/0.2.1/). The [earlier A/B study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/toms-notebook/) remains a separate reference. No new playable version, release approval or human preference result is claimed.

| Step | Visible state | What remains truthful |
| --- | --- | --- |
| 0 · Need | Water, seed and absorbing blot on an unmarked sheet | A need is visible before an example route. |
| 1 · First mark | A straight black line joins water to seed through the blot | Drawing alone does not establish success. |
| 2 · Test | Cobalt response reaches the first contact | The marked route is being tested; it has not watered the seed. |
| 3 · Contact | Carmine cross identifies the failed test | Reachable blot contact fails before reaching the seed can succeed. |
| 4 · Repair | Useful ends retained, connected upper bypass added | Revised ink is explicitly **not tested**; old contact is a dotted reference. |
| 5 · Result | Cobalt follows the bypass; a black ink sprout appears | This is a scripted successful retest, not proof of player understanding. |

The baseline world is 840×520 with water `(80,260)`, seed `(750,260)` and a blot at `(420,260)` with rule radius 76. The scene crops unused vertical space to an SVG viewBox of 840×430 without moving these world coordinates. The retained failed-test segment is `(280,260)`→`(345,260)` and its cross stays at `(345,260)` in repair/result. It is not current ink. The three cubic segments of the revised route bend around the upper side of the blot. A white contour separates the black seed from the black stroke in every dry/repaired state; this display treatment does not change the seed coordinate or the rules. The blue trace illustrates connectivity; it is not a recorded grid-search animation.

Other connected routes can work. The example is not a tracing target, an invented ink-physics rule or a choice-map replacement for freehand authorship. A local geometry check against the unchanged engine returned spill for the straight mark, dry after erasure, watered after the curved repair, and watered for a separate lower route. That check supports the depicted rules, not usability or fun.

## Inspecting and testing

Serve this folder with any static HTTP server, for example `python3 -m http.server 8000 --directory docs/gamejam/visual-identity-2026-12-03`, then open `http://localhost:8000/?step=4&lang=en`.

- URL: `step=0` through `5`; `lang=en`, `ja` or `zh-Hans`. Invalid values normalize to step 0/English. Locale selection retains the step and reload retains both. There is no direction parameter.
- Stable hooks: `#scene`, `#language`, `#state-title`, `#state-description`, `#previous-state`, `#next-state`, `[data-step="0"]` through `[data-step="5"]`. Current state has `aria-current="step"`.
- Native navigation buttons have visible focus. When boundary navigation disables the activating button, focus moves to the state heading and scrolls it into view. Other controls retain focus. The skip link stays clipped while unfocused and becomes visible on focus.
- English, Japanese and Simplified Chinese are draft translations. Their presence is not fluent-review approval.

Author checks on 2026-12-03 used local headless Chromium and emulated viewports. The representative step 4 layouts passed at 1200px/English, 390px/English, 768px/Japanese, 320px/Japanese and 320px/Simplified Chinese, with no horizontal overflow and enabled button/select targets at least 44×44 CSS pixels. A desktop walk covered all six states. Invalid queries and locale/reload retention passed.

At 320px and 390px, every computed HTML font size and numeric line-height was doubled in Japanese. Both endpoint focus/viewport checks, the unfocused skip-link regression, focused skip visibility, activation and subsequent Tab navigation passed. Representative checks used reduced-motion preference; this study has no animation. No page or console errors were observed in the five representative layout pages. This is bounded author QA, not an exhaustive browser/device matrix or accessibility conformance audit.

Unretouched desktop and phone scene/full-page captures were visually inspected. A later seed-silhouette check covered dry/repaired steps 0–4 at 320px and 390px plus step 4 at 1200px: 11 checks passed, with seed coordinates and the new white contour verified. Step 1/step 4 phone illustrations and the desktop repair were visually inspected; no page errors were observed. The initial gallery capture used `#scene`; the updated gallery illustration uses `#scene svg`, step 4/English at a 1200×900 viewport. The surrounding publication caption must explain that this is a scripted revision awaiting retest. Exact local URL, dimensions, source hashes and image hashes are recorded in the private capture receipt; public publication remains coordinator-owned. QA drivers, logs and screenshots are outside this source folder so the published study stays self-contained.

## Source and asset custody

The new folder alone is authored in this iteration. State copy/navigation derive from the [prior study at 1eb5c6a](https://github.com/PaperStrange/IndiaGames/tree/1eb5c6a7e2fd9a7973983b8addd1bcea4682c961/docs/gamejam/ui-art-boards-2026-12-03). Rule evidence uses the [Notebook engine baseline](https://github.com/PaperStrange/IndiaGames/blob/a7382336eb6f749268a71b065e4cf30f0190dbe0/game/src/ink/engine.ts); the existing game release baseline is `1e5bfc24a625e2ae71ae1c1a43c72f053577739c` (0.2.1). Old study files and game runtime are unchanged.

[ASSETS.json](./ASSETS.json) records exact HTML/CSS/JS hashes, byte totals, original CSS/SVG provenance, system-font status and editable masters. These are project-authored study assets, not a grant of a new external reuse license. A long-term art custodian is still to be assigned. No competitor artwork or player records are redistributed.

Next human observation should ask whether the mark feels expressive, whether water/ink/blot and the old failure can be distinguished, and whether revision invites another authored route. Fluent language review, physical desktop/phone/tablet tests and player evidence remain pending. A clear screenshot does not establish enjoyment or select the final direction.

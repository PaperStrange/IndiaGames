# Bell 0.3.1 development — restore Original keyboard continuity

## Observed defect and authorized scope

Baseline research/source tip: `868bcfbd939a24740b2817e6da46138bcfc6884f`; runtime is unchanged from `35a44619be7c0bc3df304bdf08de9d2c1788c74f` (0.3.0). A December 2 automated Chromium 151 journey used native Tab/Enter, with no direct focus or game-state manipulation, in English, Japanese and Simplified Chinese.

In Original, activating the first Bell Square choice disabled the focused control and left `document.activeElement` on `BODY`. Activating Continue then hid its encounter while retaining focus on the hidden `#continueBtn`. Contrast already kept visible focus and returned to the visited district. [Baseline observations](evidence/keyboard-before.json) preserve both modes and all three locales. Separate touch checks at 320, 375 and 768 CSS pixels completed Contrast's first crossing without overflow or page errors; they did not identify a phone defect or establish physical-device usability.

The coordinator approved this bounded repair before implementation. Focus the readable Original result after a choice or mastered-scene skip, and restore the just-visited map button after a normal phase transition. Existing midnight and ending targets remain. Preserve gameplay rules, costs, story, all language meanings, and Contrast behavior. Publish changed bytes under a new 0.3.1 development version; preserve 0.3.0 and older frozen references.

## Acceptance checks

- A native keyboard journey has a visible, meaningful focus target after Original choices, mastered-scene skip, ordinary phase return, midnight, anchoring, terminal restart and Contrast's equivalent transitions.
- Selecting/committing still charges once; skipping consumes exactly one earned Momentum and one visit; both modes retain their current boundaries.
- English, Japanese and Simplified Chinese pass the same keyboard scenarios. Browser/device dimensions are emulated; no fluent review, screen-reader certification or human enjoyment claim is made.
- Existing Node rules, Python inventory/static/reproducible-build checks, Square journeys and localized ending/restart routes pass for frozen final bytes.
- Independent review admits the exact code and artifact identities before publication. Human comprehension issue #30 stays open; issues #29/#31 receive current-version applicability notes rather than silently treating 0.2.0 as repaired.

## Scope and deferred work

Runtime scope: `js/engine.js`, version metadata in `index.html` and matching locale catalog labels. Add a meaningful native-keyboard browser regression and regenerate the portable build/catalog. This repair does not select the substantial new gameplay mechanic. Fresh current-build human observation, fluent language review, actual desktop/phone/tablet observations and official release approval remain pending.

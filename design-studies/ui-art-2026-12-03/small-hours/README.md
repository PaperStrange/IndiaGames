# Small Hours — visual state boards

**Plan first, December 3, 2026.** This is a scripted design study of two presentation alternatives, not a game build, new playtest or selected redesign. The executable 0.3.1 game remains unchanged. Current source baseline: `86be3df4f1a1f436329dd0b07c22aa7e2707eb8a`; runtime `9e8f4cabd04535ceaa0369ac15098ea852cc0123`.

## Hypothesis and alternatives

- **A — paired paper construction:** a shared work surface shows differently edged A/B pieces, their join and a trace of the visitor's route. Hypothesis: each person can recognize their contribution through a transformation. Reject if decoration implies extra functions or one participant's work appears dominant.
- **B — miniature cabinet:** the same state appears as a small exhibit, with a visitor vignette, an outcome plaque and two signed contribution tabs. Hypothesis: a visible beneficiary makes testing and keeping the result feel purposeful. Reject if framing delays the first shared action or makes the outcome feel prescribed.

The alternatives hold the scenario, names, route, status and text constant; material, framing, typography and composition differ. No arbitrary name-to-image generation occurs. Synthetic example names are text on contribution tokens, not drawings generated from player words. No private player memories are used.

## Same six beats in both directions

| Beat | Actual baseline semantic mapping | What the board communicates |
|---|---|---|
| 0 · Need | Museum goal in `messages.js`, before contribution | A visitor is stranded; two people will give ordinary objects an impossible job |
| 1 · A contributes | `build-a` → contribution | A names the synthetic example “Blue umbrella”; B's place remains open |
| 2 · B contributes / draft | `build-b` → assemble, arrangement `over`, not tested | “Red kite” above the first object proposes a guiding lantern; it has not happened yet |
| 3 · First test | Tested `museum.over` | The light guides the visitor through the dark exhibit. This is a successful authored result, not a fabricated failure |
| 4 · Revise | Arrangement becomes `beside`; previous `tested` status is invalidated | A bridge is proposed; the previous lantern result does not qualify the revised arrangement |
| 5 · Test, agree, retain | Tested `museum.beside`, then seal; later keepsake | The visitor crosses the gap. The shared keepsake retains both names and the chosen relation |

The final board compresses test/agreement and the later keepsake into one design beat. The full game's optional activity/writing/privacy transitions are not simulated here. The study has no save, download, player-text input, physics, drag or networked partner. Its buttons navigate authored states; they do not make gameplay decisions. Editing B from above to beside is a different valid outcome, not a repair of an invented failure.

Evidence paths at the baseline: `memorable-moments-game/play/state.js` (arrange/test/seal), `messages.js` (`workshop.museum.*`), `views.js` (`workshopStage`, keepsake). [Current playable game](https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.1/) is separate.

## Serve and inspect

From this directory, use a local static HTTP server on an available non-system port, for example `python3 -m http.server 4301 --bind 127.0.0.1`. Open its `index.html`. There are no build dependencies or external resources.

`?direction=a&step=0&lang=en` selects an initial board. Directions are `a`/`b`; steps are integers 0–5; languages are `en`, `ja`, `zh-Hans`. Invalid values fall back to A / 0 / English. Direction and locale changes preserve the chosen beat; native buttons provide keyboard navigation. English, Japanese and Simplified Chinese copy is draft; fluent review remains pending. CSS/SVG are editable source, not screenshots or generated image assets. System fonts vary by platform. No motion or sound carries essential information.

Asset provenance, hashes and scope are in `ASSETS.json`. Production direction selection, new runtime artwork, physical-device comfort, actual pair experience and official release approval remain pending. Do not relabel these concept boards as gameplay captures or infer enjoyment from a successful scripted layout check.

[Local technical verification](QA.md) records the implemented checks and their limitations. The tested design study uses 38,372 critical-path bytes before compression; no physical-device or public-browser performance result is inferred.

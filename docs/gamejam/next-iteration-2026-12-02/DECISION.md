# One next experiment; gameplay selection stays open

## What 0.3.0 already does

Runtime pinned at `02f78b80c6760922a7738530fd309aecfc03238b`. Inspected [state rules](../../../memorable-moments-game/play/state.js), [visible controls](../../../memorable-moments-game/play/game.js), [rendering](../../../memorable-moments-game/play/views.js) and [existing evidence](../redesign-2026-12-02/README.md). The source links are to this branch's current files; runtime identity above remains authoritative.

| Existing feature | Actual scope | Remaining uncertainty |
|---|---|---|
| A contributes, B contributes | Both names are real authored input, each capped at 40 graphemes. | Is choosing a name enough for both people to feel ownership? |
| B moves above/beside/below A | Three authored consequences per scene, visibly tested before agreement. | Can a fresh pair explain what relation caused the consequence? |
| Edit either object; change relation | Edits invalidate the old test; both objects remain required. | Do people initiate revision or simply follow the route? |
| Agreement and keepsake revision | Current arrangement/result enters SVG; both optional memory lines survive revision. | Does either person object, negotiate or want to retain it? |
| No semantic noun simulation | Names enter labels/prose; scene and relation choose behavior. | Do players expect material behavior from their names, or enjoy imaginary reinterpretation? |
| Solo rehearsal and optional privacy | Full solo card is labelled; optional prediction curtains remain separate. | One operator's completion cannot validate or invalidate a pair's experience. |

## Competing alternatives

All implementation choices and next version are **TBD**. These are alternatives, not a combined feature backlog.

| Alternative | Exact delta from 0.3.0 | Evidence that would favor it | Contrary result / cost |
|---|---|---|---|
| **A — Preserve and observe** | No runtime change. Observe fresh pairs using the published build and existing export. | Both people explain their contribution, initiate a meaningful revision and value the consequence; older complaints may be resolved. | Persistent coached-only progress or interchangeable names weakens this option. It should not become indefinite delay. |
| **B — Refine the keepsake's evidence** | Keep existing assembly/revision, add only a compact before→after record of the pair's chosen revision to the optional artifact. Current SVG records the final relation/result, not revision history. | Pairs understand and enjoy the workshop but say the card loses the specific change they negotiated. | No interest in retaining the current result, or desire for privacy over history; more output may add clutter without a stronger game. Export history is not a new core loop. |
| **C — Explicit material affordance** | Beyond current free-text names, let one contribution deliberately declare a small authored property; let the other's relation change how that property behaves. Avoid pretending to infer arbitrary noun physics. | Pairs expect their chosen object to affect behavior and repeated rename-only changes disappoint them, while spatial placement already makes sense. | Pairs prefer absurd free interpretation, or extra properties feel like selecting the designer's solution. Added combination/localization load. |
| **D — Editable shared geometry** | Allow B to reshape or connect actual geometry left by A, with reversible edits and a non-drawing equivalent. This is beyond current three-position placement. | People spontaneously want to alter the other's form and can negotiate the edit; the limitation is spatial expressiveness rather than noun semantics. | Dominant-player takeover, unwanted destruction, drawing confidence or access becomes the obstacle. Silk alone cannot establish pair ownership or justify this choice. |

## Recommended next experiment: A, with a later counterfactual probe

**Start with the first available independent pair on unchanged 0.3.0.** Prepare 3–5 fresh formative pair sessions as a qualitative planning range, not a booking, minimum gate, statistical claim or wait for thirty recruits. Use [the neutral observation sheet](PAIR-OBSERVATION.md). Record the unassisted route first; participant recruitment and dates remain unassigned.

After the natural stop/keep decision, offer a clearly separate, optional diagnostic: “Would you be willing to change one object name while keeping its position, and tell us what you expect before testing?” Then, if they consent, offer a position change with the names held constant. Record every word of assistance and do not count either prompted action as spontaneous revision or voluntary replay. Participants may decline; a completed task is not a positive preference.

This contrasts current **name-level authorship** with current **relation-level consequence** without a speculative new prototype. A pair can care about a name even when it does not alter the simulation; the observer must not score that as inferior. Do not tell them the engine's rule before eliciting their prediction.

**Hypothesis under test:** the current contribution/relation distinction is understandable and provides both people a meaningful decision. **Falsifying evidence:** repeated explanation/action mismatches survive a readable test result; a person's input can be replaced with no perceived loss; or one person cannot identify any decision of their own. A single counterexample can justify investigating the issue; no invented success percentage determines release.

**What would disconfirm the need for C/D:** pairs articulate and value different contributions under the existing rules, use revision deliberately, and prefer the open imaginary names to prescribed properties/geometry. Preserve A or investigate a narrower B only if the artifact itself is the demonstrated problem. If evidence favors C, prepare one bounded scene comparison with explicit properties and unchanged access/privacy, review that plan, then implement a new immutable development version. Do not implement all alternatives together.

No result from this research selects a core change. No human observation, fluent approval, actual phone/tablet result, retention outcome or new release deadline is supplied here.

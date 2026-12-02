# Vivid 0.3.1 — workshop controls stay reachable

An activity label could cover part of Mara’s destination or furniture control. At 320px, a touch inside **Along the wall** hit the visitor label and did nothing; a center tap on the same button moved the table correctly. The same narrower board problem appeared at the 768px two-column layout. This directly reproduced engineering defect justified a bounded fix before recruitment. It does not settle the next gameplay redesign or establish human comprehension.

[Plan committed before implementation](PLAN.md) · [Exact export inventory](export-inventory.json) · [Reproduced baseline touch](evidence/baseline-touch.json)

| Before · 0.3.0 · English 320px | After · 0.3.1 · English 320px |
| --- | --- |
| ![Activity label obscures the right edge of the wall destination](evidence/before-workshop-320.png) | ![Activity icon stays in position, with its full label below the room](evidence/after-workshop-320.png) |

## Change and identity

The activity icon keeps its exact authored room position. Its full localized label now flows below the diagram, and the decorative icon cannot intercept input. A generic layout pass provides more vertical space when translated or enlarged labels would otherwise overlap. The pass observes actual element dimensions and disconnects the previous observer when replacing the stage. The story pack owns coordinates, captions and outcomes; the renderer does not know character names or choose results.

The optional `annotation: true` contract only permits noninteractive, readable markers. A unit check rejects an annotation carrying an action or missing its label. The complete action list, spatial controls, authored routes, story reducers, save schemas, cast replacement, privacy truth and original recollection/revision behavior remain unchanged. No new mechanic or content was selected.

- Runtime source: **`22b203de7d708506ad8a94f3ecd3f99795076b99`**.
- Development version: **0.3.1**; intended publication route `development/keepers-frame/0.3.1/`.
- Export: **16 files / 1,473,475 bytes**; inventory SHA256 **`7629e49e0bdfe7f80ad6395233bf487d2d4fa6ac0608dc9bb556d9e5a2e36c14`**.
- Comparison 0.3.0 remains immutable, inventory **`7e9455efc12fbf5e8da04a54e5cefe4bb67a7e0ce3d8823e83ef9a7b3f61b7a6`**. The original blocked touch was repeated against this exact preserved main export and gave the same hit target and unchanged table coordinates.
- Main owns publication and actual live verification. This branch record proves local checks; it does not independently claim the new route is already deployed.

## Actual validation

| Check | Observed result | Limits |
| --- | --- | --- |
| Unit/schema/locales | **74 passed**; six story packs, 87 representative views and 18 local asset references validated | Code/state checks, not human understanding |
| Actual build/version guard | Build passed; **7 fixture cases passed**; visible badge/package/lock agree on 0.3.1 | Version agreement alone does not identify all bytes; use the inventory |
| Existing broad journeys | **16 observations passed**, no browser errors | Known routes include keyboard completion, save protection, temporary storage, privacy/recollection, return, flat and WebGL failure |
| Existing direct-stage touch journeys | **3 passed**, one per locale | Phone emulation, not physical phones |
| Existing locale/device/storage matrix | **13 passed** after correcting a stale test expectation | Chromium desktop/phone/tablet viewport/input forms; no fluent review or hardware qualification |
| New stage regression | **18 groups / 396 measured states passed**, zero page, console or request errors | Three locales × 320/390/768 widths × normal/doubled computed diagram text; actual browser zoom is not simulated |

The new [stage report](evidence/stage-layout.json) checks all twelve distinct table/bench layouts in every group, no intersecting node rectangles or text overflow, at least 44×44px controls, and five actual hit-test points per button. It then taps the previously obstructed destination edge, verifies the furniture moves, opens/reloads/revises, checks keyboard activation/focus and resizes the live stage across the column breakpoint. Iona’s harbour, shoals, holding position and rescued state are also measured, including re-aiming without retroactive movement and reload. Every final report inventory matches the exact export; build bytes stayed unchanged during the checks.

[Three direct-stage journeys](evidence/tableau.json) · [Locale/device/storage results](evidence/locales.json) · [Evidence hashes](evidence/checksums.json) · [Japanese enlarged-text capture](evidence/after-japanese-enlarged.png)

These screenshots and geometry checks establish separation and reachability in the measured cases. Long labels wrap, and enlarged text increases vertical scrolling. They do not establish comfortable reading, screen-reader usability, font coverage on physical devices or human preference. Same-height nodes still require nonoverlapping horizontal authoring; vertical expansion is not a general solution for arbitrary future pack geometry.

## Retained failures and corrections

1. Baseline 0.3.0 reproduced the marker collision and missed edge touch. An exploratory 24px-label stress run also showed additional vertical collisions; that run is separate from the final exact 2×computed-text matrix.
2. The first version-guard fixture run failed because the restricted shell denied a Node subprocess (`EPERM`). The production build guard itself passed. The unchanged seven-fixture suite passed with the environment’s scoped subprocess/network execution capability; TLS was not bypassed.
3. The first locale run rejected the correct 0.3.1 badge because the harness hardcoded 0.3.0. It still passed four other cases. The harness now reads the expected version from the package, and all thirteen cases passed in a new output directory. The failed report remains private alongside the corrected one.

Private drivers, raw logs and all diagnostic attempts remain in the sprint workspace. Public evidence above is authored/provenance material and selected captures/reports; local paths in reports are diagnostic provenance, not promised links in a fresh clone.

## Next handoff

Publish only the independently reviewed exact export under a new version, retain 0.3.0 for comparison and update the main dashboard/build registry/handover. Observe whether actual current-build players understand the intention and consequence of each story; keep baseline observations, fresh human sessions and known-route agent checks separate. The next substantial mechanic remains TBD.

Fluent English/Japanese/Simplified Chinese review and actual desktop/phone/tablet observations remain outstanding. Human release criteria, master staging and independent official approval are unchanged; no official release or replacement launch date is claimed.

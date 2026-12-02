# Vivid 0.3.1 — keep workshop controls reachable

Scope approved by coordinator December 2, 2026 after direct agent reproduction on the unchanged 0.3.0 build (source `8eb9aa5622f9c0cbd7bbcb18d68546e0ace77b2c`, research HEAD `223e1da1eb087946f0a53bf8583027bb2312e916`). This is an engineering repair within the current sprint; selection of a substantial gameplay improvement remains pending fresh human observations.

## Reproduction and impact

At 320 × 844 CSS pixels, English, flat/reduced-motion presentation: open Mara, inspect the three objects, align the sketches, reveal the workshop, move the table to the window and rehearse. The visitor/activity label overlays the right edge of the **Along the wall** destination. A direct touch at `(115.043, 275.578)` inside that destination's bounding rectangle hits the visitor instead: the table remains at `left:80%; top:42%`. A center tap on the same destination succeeds and changes the table to `left:20%; top:42%`. The visitor also overlaps a furniture control in the blocked rehearsal. Similar narrower overlap occurs at 768px because the two-column layout constrains the stage.

The private baseline report includes 54 state observations across English, Japanese and Simplified Chinese at 320/390/768 widths. This is known-route Chromium geometry/touch simulation, not a human or physical-device result. Screenshots were visually inspected. The previous 390px direct-stage checks did not cover this narrower board.

## Bounded repair

Keep the visitor's causal location and visible activity, while preventing its annotation from obscuring or intercepting destination/furniture controls. Preserve the authored spatial relationships, semantic actions, complete action list, story/cast extensibility, save format, outcomes and existing return/revision behavior. Avoid new mechanics or inference of human comprehension. Use a new immutable development version **0.3.1**; keep 0.3.0 unchanged for comparison.

## Acceptance

- Reproduce the blocked hit on 0.3.0; show an equivalent visible-target touch reaches the destination on 0.3.1.
- At English/Japanese/Simplified Chinese, 320/390/768 widths and enlarged text, all workshop controls and visitor labels remain legible, separated and reachable. Exercise blocked, repair, meeting, larger-repair and no-table outcomes and revision/reload.
- Confirm Iona's spatial and action controls, signal consequences and save/reload remain equivalent.
- Preserve flat/reduced-motion/keyboard paths; distinguish enlarged computed text from actual browser zoom and emulated size from actual hardware.
- Run unit/schema/locale/version checks and applicable built-artifact browser suites. File actual failures, corrections and exact export identity.
- Independent review before push/publication; official human, language and physical-device release gates remain unchanged.

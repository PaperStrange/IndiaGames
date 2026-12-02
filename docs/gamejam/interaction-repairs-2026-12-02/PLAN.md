# Notebook 0.2.1 — keep keyboard navigation in the current task

## Reproduction before code

On exact `0.2.0` runtime bytes (source `28768ca864b07967871ad5a78a3633e92778e5d9`, input fingerprint `3cf4fb7dd5b9da0d8a96a454208c8d7d2813216b7586b7f9413ff1aa9b39f5c0`), Tab from entry to Eraser and press Enter. Eraser selects correctly, but focus becomes BODY and the following Tab returns to the brand link. Save and Reduce motion toggles also drop focus to BODY. Reproduced in all 9 English/Japanese/Simplified Chinese × desktop/phone/tablet viewport keyboard cases, with no page errors. This is agent-operated browser evidence, not physical-device or human accessibility certification.

`render()` replaces the focused control through `app.innerHTML`; most handlers do not restore its successor. The existing language/Test and canvas shortcut handlers do restore focus, so ordinary toolbar navigation behaves inconsistently.

## Settled scope

Preserve focus on a surviving equivalent control after rendering. If that control disappears or becomes disabled, move to a predictable local target: the active ink canvas, or the gallery heading while the gallery is open. Keep Tab order, selected tool and save semantics intact. Avoid unexpected scrolling for ordinary local control changes. Cover page and gallery transitions explicitly.

Implement in `game/src/main.ts`, add native-keyboard browser regressions, update version/export/CI references for a new immutable development `0.2.1`. Do not alter geometry, story content, save keys, the original notebook product or previous public versions. No dependency changes. A code fix is justified by the reproduced defect; the next substantial gameplay choice remains TBD pending current-build human findings.

## Acceptance and delivery

1. Tab → Eraser → Enter preserves focus and the next Tab remains in the toolbar, in all three locales.
2. Space toggles on Save and Reduce motion retain checkbox focus and state.
3. Last-mark Undo, Next, gallery entry/revisit and return never strand focus on BODY or a disabled/removed control.
4. Existing geometry/persistence/catalog, export and pointer/touch/keyboard journeys pass with unchanged rules.
5. Record failures and exact tested/exported identities, then seek independent review. A prepared local export is not a published link or official release.

Source branch was clean and equal to remote `18b4ab092988029582044e79473eeeac724a78e2` before this plan. Baseline raw diagnostics are retained privately under `/workspace/indiagames-sprint-2026-12-02/notebook/`; a portable summary will accompany the implementation.

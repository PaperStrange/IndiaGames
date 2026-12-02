# Independent main integration review — accepted

Reviewed immutable commit: **`2fcdcd50270fbbddaf22e787433c11fa42634650`** on `codex/redesign-previews-2026-12-02`, relative to `f7bf48fdb2737e685c895190b52b5ab421672753`. Worktree was clean. Reviewer: Vivid implementation agent, reviewing shared integration/provenance separately from the independent gameplay QA agent. No main files were edited by this reviewer.

**Result: no remaining blocking defect found in the integration.** This acceptance covers dashboard code, source/artifact bindings, preserved history, handovers and the recorded local integration evidence. It does not claim public deployment, human enjoyment, fluent translation approval, physical-device qualification or official release approval. Merge remains subject to the coordinator's required CI and publication workflow.

## Reproduced issues and fixes

- Dotted version screenshot filenames failed the dashboard's existing strict image validator and prevented rendering. Root renamed assets/metadata with hyphens. The actual validator now accepts the immutable on-disk metadata.
- New preview cards originally linked older frozen-version study packets. Root added a separate validated current development feedback packet and “Give feedback” link; old candidate packets remain preserved.
- Root's visual check caught a CSS specificity conflict that made white Play text appear on the old pale first-link background. Reviewed fix uses `a.play-link`; the final browser suite measures computed foreground/background contrast of at least4.5 and target height of at least44px.

## Independent checks on the immutable commit

- All40 playable files match complete per-game inventories, SHA256, counts and bytes: Small Hours12, Vivid16, Bell2, Notebook10. Source branch inventory records were checked; Bell's portable HTML→`index.html` rename retains the exact bytes. Notebook's emitted source-input fingerprint matches its preserved development manifest.
- Four reviewed source heads match fetched canonical branch refs. Runtime and evidence identities remain separate, including Small Hours' reviewed driver-only followup.
- All four displayed images match their pinned source Git blobs, SHA256, byte counts and source URLs.
- The archived Notebook0.1.0 tree, release-candidates tree, official registry, release policy, scripts and workflows remain unchanged from the base. Human participant rows remain zero and all official-release flags remain false.
- The98 historical tasks are retained; only TN-12 progress summary/evidence changed. Four new delivery cards bring the total to102 and remain active pending actual publication proof. Original84 contracts are preserved.
- The actual dashboard validator accepted current metadata and rejected28 fresh malformed external/script/traversal/encoded/query/type paths; the earlier partial review also rejected40 malformed preview cases. Preview paths remain bound to their game/version, and Bell alone permits the exact Contrast query.
- `docs/redesign-2026-12-02/evidence/dashboard-local.json` reports **four viewport groups and seven extra scenarios passed, zero errors**. Every recorded input fingerprint matches the immutable reviewed files, including the contrast/target assertions. This reviewer checked the report and fingerprints rather than claiming another independent browser rerun.
- New handover and redesign Markdown relative links resolve locally. Notebook source-relative evidence paths named by its prompt exist at its pinned source head. Prompts distinguish prepared previews from hosted proof and preserve source/staging/release responsibilities.
- Authored main changes pass whitespace checking. Exact exported vendor shader/font-license bytes contain pre-existing whitespace diagnostics; they were preserved to maintain tested artifact identity and are not a runtime defect.

Public HTTPS asset parity and meaningful deployed gameplay remain the next delivery step. Final publication records should retain the original failed attempts/fixes and avoid transferring local browser evidence into human qualification. If code, assets or source bindings change after this commit, review and verify that delta.

# Current sprint: repair reproducible barriers before fresh playtests

December 2, 2026. The owner asked to continue the ongoing sprint. Remote `main` is `d2d8ce7d9b24eb281456d6014e1c8e237b843387`; all four canonical branches match the published checkpoint. The [settled next-iteration plan](../next-iteration-2026-12-02/PLAN.md) explicitly permits bounded fixes for directly reproduced defects before recruitment. Fresh observations and larger gameplay selections remain pending.

## Sequence and ownership

1. Four game agents inspect the current immutable development builds for directly reproducible input, focus, language, recovery and layout failures. Reproduction must distinguish browser emulation from actual devices and scripted operation from human understanding. Each lane may conclude no change.
2. The hub agent checks open dashboard issues, prioritizing duplicate Perspective filters (#32). Historical observations remain dated; a current build does not retroactively fix an older one.
3. Before editing a game's runtime, record its reproduction, impact, bounded change and acceptance checks. Preserve gameplay rules, original comparison builds, translations and flexible content packs. Do not invent evidence to select the substantial gameplay alternatives.
4. Implement approved defect scopes on their owning game branches. Run relevant regression checks, independently review the patch, and export a new immutable patch version only for changed games. Never overwrite existing 0.3.0 / Notebook 0.2.0 previews or staging candidates.
5. Update main's dashboard, per-game standalone handovers and precise build registry. Keep the old session packet's build identity intact; issue a separately identified current-build addendum if preview versions change. Verify actual publication, then record issue dispositions with evidence.
6. Synchronize without force-pushing, preserve a backup and save exact restart steps. Do not wait for thirty recruits; the first available fresh human record can start the next design decision.

## Acceptance and limits

- Every runtime change has a demonstrated baseline failure and a check that distinguishes the corrected behavior, plus relevant existing regression checks.
- Independent review covers the exact source/export identities. The dashboard still links all four games and all older development versions remain intact.
- Current en/ja/zh-Hans content and desktop/phone/tablet browser checks are engineering evidence only. Fluent language review, physical devices, human enjoyment and official release approval remain separate.
- Main/master protection issue #2 and draft governance PR #17 are not adopted or waived by this sprint. No official game release is being promoted.
- Current browser TLS failures will be recorded if encountered. No disabling certificate verification or persistent trust changes.
- Remaining Codex allowance is unavailable. If the owner reports it below 5%, stop new work at a safe boundary, checkpoint and wait.

## Pending scope decisions

| Lane | Initial investigation | Change selection |
| --- | --- | --- |
| Small Hours | Contribution, revision, keepsake and input recovery | Repair invalid XML characters in downloaded SVG; synthetic clipboard edge, no common-user incidence claim. Patch 0.3.1. |
| Vivid | Both story flows, language changes and input/state continuity | Prevent Mara's visitor marker obscuring/intercepting arrangement controls at narrow board widths. Patch 0.3.1. |
| Bell | Action/cost/phase affordances and current applicability of #29–31 | Repair native keyboard focus after Original actions and ordinary advances. Patch 0.3.1. |
| Notebook | Drawing, repair, Undo and keyboard focus continuity | Preserve meaningful keyboard focus through toolbar, preference and page rerenders. Patch 0.2.1. |
| Dashboard | Perspective aliases (#32), current entry/images versus historical issues | Group the explicit UX/accessibility spelling aliases without changing raw task records. |

Human-observation cards SH-29, KF-36, TB-28 and TN-17 remain pending; this engineering pass does not complete them.

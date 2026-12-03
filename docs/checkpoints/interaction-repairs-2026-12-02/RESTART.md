# Owner-requested pause: interaction-repair sprint

The owner asked to stop because of token limits, save unfinished work remotely and create a **new PR**. This checkpoint supersedes the working draft PR38. **Do not merge or publish while paused.** Remaining allowance is not visible; no percentage is assumed.

## Completed and saved

- Four bounded patches: Small Hours 0.3.1 XML-safe keepsakes; Vivid 0.3.1 reachable workshop controls; Bell 0.3.1 Original keyboard continuity; Notebook 0.2.1 focus through tools, Undo and navigation. Each owning branch was pushed normally and independently reviewed. Exact source/build identities are in [STATE.json](STATE.json).
- Main integration contains all 40 new exported files, the dashboard accessibility-filter fix, four updated standalone handovers, a version-specific human-testing addendum and four engineering cards. All 110 prior task objects are unchanged; the board is 74/114.
- All previous previews and the original human packet remain byte-identical. Main/master, candidate packets, governance and official release registry were not changed remotely. New patch URLs are **not published yet**; the existing main dashboard still serves the preceding versions.
- Independent final integration review passed exact head `ab7f3f48db8e53d022da5c26368d7710caf23ea3`. [Review](MAIN-INDEPENDENT-REVIEW.md), [machine-readable receipt](main-review.json) and [final hub report](hub-reviewed.json) are included in this checkpoint.
- Final hub checks: 4 viewport/mount groups, 8 additional scenarios, 7 static checks, zero unexpected errors. All 12 tested inputs match the reviewed head. The prior integration also passed 35 release-gate tests and 346 local/pinned document references. Game CI passed on the three configured branches; Small Hours has no branch workflow.
- The reviewer caught an old Notebook input fingerprint, stale milestone/tree/readme metadata and premature publication wording. Corrections were committed before the final review; existing exported game bytes did not change. Earlier text-budget failures (740/682/652 words), observer corrections and environment failures remain retained. Do not reuse the earlier b368298 report as the final metadata check; use the report here.

## Exact restart steps — only after the owner resumes

1. Read this file and STATE.json. Inspect `git status`, `git worktree list` and each game's canonical checkout; preserve any newer work. Fetch origin, compare remote tips, and do not reset or force-push.
2. Resume the new checkpoint PR, not superseded PR38. The checkpoint branch contains all unfinished integration commits above main `d2d8ce7d9b24eb281456d6014e1c8e237b843387`; no cherry-picking of game runtime into main is needed. Main receives the already reviewed immutable exports.
3. Confirm current-head CI and inspect the checkpoint-only documentation/evidence delta above reviewed head ab7f3f4. No new game edits are requested by this checkpoint. If inputs changed since the review, rerun only affected checks; otherwise retain the exact existing evidence.
4. Before publication, reconcile the staged `docs/interaction-repairs-2026-12-02/VERIFICATION.md`: its b368298 record is historical; append/link the final ab7f3f4 review and included report rather than claiming those earlier hashes cover later metadata. Update the resumed PR's description and review record around the final state.
5. When authorized work resumes and final review/CI pass, merge the development integration into main under the existing dashboard publication authorization. This is not an official game release and does not waive human gates. Wait for Pages on the exact merge; check actual responses and all old/new preview inventories. Keep main/master release policy and draft PR17 unchanged.
6. Current ordinary Chromium navigation fails `ERR_CERT_AUTHORITY_INVALID` ([record](browser-access.json)). Do not disable TLS or alter persistent trust settings. Local browser gameplay and normal-TLS public byte verification must be labelled separately. If live-browser verification remains blocked, state that exact limitation.
7. Only after verified publication, close #32 (filter) and #23 (current cards now have playable links) with evidence. Keep #28's literal older-version request open; preserve Bell #29–31 human-comprehension questions and the historical image/Notebook issues. No issue closures were performed by this checkpoint.
8. Sync final source/main refs, verify backups, and record actual publication. Fresh current-build human observations, fluent English/Japanese/Simplified Chinese review, actual desktop/phone/tablet evidence and independent official release approval remain pending. Larger gameplay decisions stay TBD; one available human record can start that decision without waiting for thirty recruits.

## Local workspace and recovery

- Main integration checkout: `/workspace/IndiaGames` on `checkpoint/interaction-repairs-2026-12-02`.
- Game checkouts: `/workspace/indiagames-worktrees/{small-hours,vivid,bell,notebook}`. They are clean and synchronized at the pinned QA heads in STATE.json.
- Private diagnostics/drivers/exports: `/workspace/indiagames-sprint-2026-12-02/`. Do not publish browser profiles or raw participant data. No new human data was collected here.
- Earlier verified backups: `/workspace/indiagames-backups/evidence-iteration-2026-12-02.bundle` and its diagnostic archive. The checkpoint backup receipt is `/workspace/indiagames-backups/interaction-repairs-checkpoint-2026-12-02.json`; it records the new bundle/archive hashes and verification.
- Portable reproduction commands and export guards are in each game's pinned `docs/gamejam/interaction-repairs-2026-12-02/README.md`, linked from the updated main handovers. Sources and authored evidence are backed up remotely on the canonical branches; main integration and this restart record are backed up in the new draft PR.

Local final hub command, only if inputs change:

```sh
PLAYWRIGHT_MODULE=/workspace/indiagames-env/toms-notebook-deps/node_modules/playwright \
HUB_EVIDENCE_DIR=/tmp/new-unique-hub-run node tests/hub/browser.mjs
```

The private publication verifier is `python3 /workspace/indiagames-sprint-2026-12-02/verify-public.py /tmp/new-unique-public-run`. It checks all tracked old/new development files, main handovers, current repair docs and the original ZIP against actual public HTTPS bytes. Run only after deployment; it is not a live-browser playthrough.

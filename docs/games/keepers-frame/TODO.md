# Vivid — implemented stories and remaining release work

## The game rests · January 1

Since 1 January 2027 no work goes into this game, at the owner's decision, and the public site gives no link to play it. Every card below keeps its status until the owner takes the game up again ([handover](../../handover/keepers-frame.md)).

## Polish sprint · December 20

**KF-39 to KF-47 and KF-50: done in development 0.4.0. KF-48: repaired in part. KF-49: open.** The twelve cards the owner kept on 20 December 2026 from the [polish sprint](../../polish-sprint-2026-12-16/CARDS.md) are on `vivid-2.5d-photo-game`, and ten of them are done in the export `development/keepers-frame/0.4.0/`. KF-48: in headless Chromium with software WebGL the longest frame gap after opening Iona went from 233 and 267 ms to between 50 and 150 ms; its check asserts 200 ms and no "GPU stall" warning, and the 50 ms target stays open for a physical GPU. KF-49 waits on a fluent reader's choice of the form of the names Iona and Mara in ja and zh-Hans. Evidence class: automated demo QA in Chromium on emulated sizes; no person played, listened or looked. What each card leaves for a person stays open: the owner's ear on the sounds (the listening list is `SOUNDS` in `play/src/sounds.js`), the owner's eye on the Daymark look (the look record is `play/docs/LOOK-KF-50.md`) and the motion, a fluent reader for the new ja and zh-Hans lines, a person with a screen reader, and a physical phone. KF-38 stays active. [Handover](../../handover/keepers-frame.md).

## Distinct worlds follow-up · December 3

**KF-38: active.** **[Revised visual study](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/keepers-frame/):** atmospheric layered light, with separate Iona and Mara scenes. Six scripted states with draft en/ja/zh-Hans; Vivid includes both stories. This is a study, not a new game version: the playable0.3.1 runtime is unchanged. The earlier two-direction gallery remains immutable. [Current handoff](../../handover/keepers-frame.md) · [verification](../../distinct-worlds-2026-12-03/VERIFICATION.md).

Next: Review this distinct material/composition hypothesis, then settle a bounded runtime adoption, revision or rejection with the owner. Keep genuine first-use game observations separate from study navigation and preference. Do not claim runtime integration, physical-device comfort or human approval from the concept checks.

## Visual composition delivered · December 3

**KF-38: active; runtime selection still pending.** Two directions are available in the [scripted state study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/keepers-frame/). [Pinned source](https://github.com/PaperStrange/IndiaGames/blob/04980b79d400add08ba74c718bf700bbe46f39c9/docs/gamejam/ui-art-boards-2026-12-03/README.md) · [catalog](../../ui-art-boards-2026-12-03/catalog.json) · [review guide](../../ui-art-boards-2026-12-03/REVIEW-GUIDE.md). These concepts do not replace the current playable game or fresh human observations. Earlier planning entries below retain their dated scope.

## Earlier UI/art audit plan · December 3

**At this earlier checkpoint, KF-38 was proposed; the audit was delivered and boards were pending.** The current composition entry above supersedes that planning status. [Per-game brief](../../ui-art-2026-12-03/keepers-frame.md) compares **inhabited dioramas or character-specific working surfaces**. Keep stage labels readable and distinguish aim/send, arrange/rehearse/open and each character’s consequence. Prepare two state boards and collect traceable assets now; select a larger direction against fresh evidence before runtime implementation. [Sequence and checks](../../ui-art-2026-12-03/PLAN.md) · [Asset catalog and governance](../../ui-art-2026-12-03/ASSETS.md). Existing human card KF-36 and official release gates remain open; no new launch date or completed art production is claimed.

## Next iteration / TBD · December 2

**KF-35: preparation complete. KF-36: fresh human observations unbooked.** The [authorized plan](../../next-iteration-2026-12-02/PLAN.md) now focuses on different story actions and visible consequences. Prepare 3–5 formative sessions, start with the first available record, and keep official cohorts separate. [Pinned findings](https://github.com/PaperStrange/IndiaGames/blob/223e1da1eb087946f0a53bf8583027bb2312e916/docs/gamejam/next-iteration-2026-12-02/README.md) and [alternatives](https://github.com/PaperStrange/IndiaGames/blob/223e1da1eb087946f0a53bf8583027bb2312e916/docs/gamejam/next-iteration-2026-12-02/DESIGN-OPTIONS.md) are reviewed. The next gameplay change, accepted human owners/dates and a revised launch date remain TBD. See the [standalone handover](../../handover/keepers-frame.md) for the complete sequence. The development delivery below remains completed; its current version is preserved for comparison.


## Current iteration · December 2

**KF-34 is complete:** Signal a visible harbour consequence and arrange a workshop with recoverable blocked paths and retained outcomes. [The settled four-game plan](../../redesign-2026-12-02/PLAN.md) records the owner’s implementation authorization and [PR34’s review](../../redesign-2026-12-02/PR34-REVIEW.md) separates useful observations from unsupported conclusions. The development preview is live: 9 public UI cases and complete file verification passed. [Publication evidence](../../redesign-2026-12-02/PUBLICATION.md) and the [standalone handover](../../handover/keepers-frame.md) are on default main. Historical completed cards retain their original scope; they do not verify this changed build.

The source integrator owns rules, narrative and accessible interaction; independent QA owns complete exported-build journeys and recovery; the dashboard integrator owns pinned inventories and public links. Human players/reviewers assess motivation, understandable consequences, language quality and actual devices. [The new handoff](../../redesign-2026-12-02/HUMAN-HANDOFF.md) separates formative feedback from official qualification.


**Current milestone · KF-31/32 completed:** Three-language development and browser verification are complete. [Current evidence and weekend handoff](../../multilingual-engineering-2026-11-06/README.md). Fluent review, physical devices and human release qualification remain pending.

**Previous engineering milestone · November 6:** **KF-30 completed.** Branch CI passed; 0.1.4 unchanged. [Acceptance and evidence](../../technical-freeze-2026-11-06/README.md) bind the actual workflow to reviewed source. Candidate freeze and human/design/release gates remain separate.

## Historical November 5 preparation plan · KF-27

The owner selected facilitator-machine sessions and needed more recruitment time. The planned technical preparation is now complete, with results below; human dates remain unbooked. [Dated iteration](../../iteration-2026-11-05/README.md) · [Owner unblock checklist](../../iteration-2026-11-05/OWNER-TODO.md) · [Authoritative task status](tasks.json).

**Verify recovery/fallback gaps and prepare both story sessions.** Check save migration/recovery and forced WebGL failure on the exact staged 0.1.3 artifact; record actual failure behavior and retained retries without changing story rules or save contracts. Prepare Iona and Mara on the same frozen build with explicit story/profile isolation and local HTTP setup. Keep neutral comparison optional and separate from the two required cohorts.

The completion record below closes this preparation task with actual results and immutable evidence links. No human/device pass or release approval is supplied by agent QA. November 11 freeze and November 16 go/no-go remain conditional cut lines; historical results below retain their original dates.

**KF-28 · completed November 6:** the stale badge documented in immutable 0.1.3 is corrected in separately versioned 0.1.4. Its badge derives from the package version; [PR #11](https://github.com/PaperStrange/IndiaGames/pull/11) staged the verified export. Earlier candidate bytes remain immutable. Use the [current 0.1.4 handoff](https://github.com/PaperStrange/IndiaGames/blob/3d64c918f070f65fc7aa0d9d5ca444ca7928bb2c/docs/gamejam/maintenance-2026-11-06/HUMAN-HANDOFF.md) for new sessions; no human result is inferred.

## Historical readiness handoff · 4 November 2026

4 November: 20 distinct semantic cases functionally passed across retained attempts, with disclosed harness corrections and one aborted asset request followed by an error-free targeted retry; 8 layout cases and 51 unit tests passed, and two clean builds matched. Canonical Iona return placement and Mara interpretation were exercised. Neutral profile, migration/recovery, forced WebGL failure, physical devices and humans were not retested in this pass. The exact verified 0.1.3 artifact is staged on master; human validation remains pending.

[November 4 game handoff](https://github.com/PaperStrange/IndiaGames/blob/7ba944adac4f122d1a290f7a98a6fab2baf278d5/docs/gamejam/readiness-2026-11-04/README.md) · [Technical report](https://github.com/PaperStrange/IndiaGames/blob/23d19663c78935e70307dca33acc8f1ce07bcf48/docs/gamejam/readiness-2026-11-04/TECHNICAL-QA.md) · [Blank human handoff](https://github.com/PaperStrange/IndiaGames/blob/7ba944adac4f122d1a290f7a98a6fab2baf278d5/docs/gamejam/readiness-2026-11-04/HUMAN-HANDOFF.md) · [Current task status](tasks.json) · [Issue dispositions](../../iteration-2026-11-04/issues.md)

Required human studies, physical devices and independent approval remain pending. Historical completed IDs and evidence are preserved; dated follow-ups do not erase prior verification.

### KF-24 · Verify Vivid's supported HTTP journeys and hand off human testing

**Status:** `done` · **Owner:** QA/tooling lead and game integrator · **Priority:** P0

Dated supported-HTTP evidence and an exact-artifact human-study handoff for issue #5.

- Document a co-located HTTP browser route and exact browser/version, source/build inventory and root/project-style nested mounts; preserve the original managed-browser/LNA limitation from issue #5.
- Complete Iona private and public histories through rescue, explicit brace and wedge placement, choice, return placement and reload using visible controls; complete Mara through interpretation, not just reveal.
- Verify the reproduced Mara helper layout correction at desktop, narrow width and enlarged text with working keyboard alignment; record before/after geometry, screenshots and errors.
- Preserve frozen 0.1.2; any changed game bytes use a new immutable candidate version. Publish evidence and blank human handoffs; do not convert agent completion into either six-person story cohort or physical-device approval.

4 November: 20 distinct semantic cases functionally passed across retained attempts, with disclosed harness corrections and one aborted asset request followed by an error-free targeted retry; 8 layout cases and 51 unit tests passed, and two clean builds matched. Canonical Iona return placement and Mara interpretation were exercised. Neutral profile, migration/recovery, forced WebGL failure, physical devices and humans were not retested in this pass. The exact verified 0.1.3 artifact is staged on master; human validation remains pending. This closes technical handoff only; required human studies, devices and release approval remain pending.

**Evidence:** [record 1](https://github.com/PaperStrange/IndiaGames/blob/7ba944adac4f122d1a290f7a98a6fab2baf278d5/docs/gamejam/readiness-2026-11-04/README.md) · [record 2](https://github.com/PaperStrange/IndiaGames/blob/23d19663c78935e70307dca33acc8f1ce07bcf48/docs/gamejam/readiness-2026-11-04/TECHNICAL-QA.md) · [record 3](https://github.com/PaperStrange/IndiaGames/blob/23d19663c78935e70307dca33acc8f1ce07bcf48/docs/gamejam/readiness-2026-11-04/technical-qa.json)

### KF-25 · Give the alignment helper a full row and export an immutable candidate

**Status:** `done` · **Owner:** Shared-control integrator + QA + release integrator · **Priority:** P0

The verified shared-grid correction, regression evidence and reproducible immutable 0.1.3 export; staging is tracked separately by KF-26.

- Reproduce the narrow shared alignment-helper column; make the helper span the complete grid without changing Mara guidance, Iona consent history, story reducers or save schemas.
- Verify label association, aria-describedby, keyboard and +/- alignment, enlarged text, supported narrow layouts and full canonical story endpoints. Preserve the frozen 0.1.2 artifact.
- Run existing unit/build checks plus relevant browser regression, record exact source and inventory, export the new unused version with blank human reports, and hand it to a separately reviewed master staging PR. Actual staging is KF-26.
- Keep six Iona plus six distinct Mara humans, physical-device checks and independent approval pending; no official release follows from this technical patch.

Shared helper CSS correction verified: 8 layout cases, 51 unit tests and 20 distinct semantic cases across disclosed attempts. Two clean builds match inventory 7498c636fee9b42298e4c9cde5ada0c8f688ef7835237e1e4761e269b68d3e00. Export complete; PR #6 master staging is complete; see KF-26. No Iona consent/state-copy change.

**Evidence:** [record 1](https://github.com/PaperStrange/IndiaGames/commit/813f264400bfc01d7e3e5f668de29bb835f5a70d) · [record 2](https://github.com/PaperStrange/IndiaGames/blob/23d19663c78935e70307dca33acc8f1ce07bcf48/docs/gamejam/readiness-2026-11-04/TECHNICAL-QA.md) · [record 3](https://github.com/PaperStrange/IndiaGames/blob/23d19663c78935e70307dca33acc8f1ce07bcf48/docs/gamejam/readiness-2026-11-04/CANDIDATE-EXPORT.md) · [record 4](https://github.com/PaperStrange/IndiaGames/pull/6)

### KF-26 · Stage the verified 0.1.3 export through the reviewed master PR

**Status:** `done` · **Owner:** Release integrator + independent code reviewer · **Priority:** P0

An immutable keepers-frame/0.1.3 candidate on master, with blank human reports and actual merge identity.

- Review PR #6 at its actual head, verify required staging/release-gate checks and merge through the normal master workflow only when eligible.
- Preserve existing 0.1.2 and verify all 15 files plus inventory 7498c636fee9b42298e4c9cde5ada0c8f688ef7835237e1e4761e269b68d3e00 on the merged master commit.
- Record the actual master SHA and candidate manifest link before changing dashboard staging status. Human reports remain blank, approval false and official registry empty.

PR #6 merged to master 2be5f3648fed5422eb4459486661385df73c91be. The merged packet matches the reviewed 15-file export and inventory 7498c636fee9b42298e4c9cde5ada0c8f688ef7835237e1e4761e269b68d3e00. Both human cohorts remain empty and approval remains false; no official release.

**Evidence:** [merged PR #6](https://github.com/PaperStrange/IndiaGames/pull/6) · [candidate manifest](https://github.com/PaperStrange/IndiaGames/blob/2be5f3648fed5422eb4459486661385df73c91be/release-candidates/keepers-frame/0.1.3/candidate.json) · [story catalog](https://github.com/PaperStrange/IndiaGames/blob/2be5f3648fed5422eb4459486661385df73c91be/release-candidates/keepers-frame/0.1.3/build/story-catalog.json) · [empty human report](https://github.com/PaperStrange/IndiaGames/blob/2be5f3648fed5422eb4459486661385df73c91be/release-candidates/keepers-frame/0.1.3/human-playtest.json)

<details>
<summary>Archived October 28 coordination note</summary>

## Next iteration · launch target 20 November 2026

Use the [game-specific human test list, blank records and iteration plan](https://github.com/PaperStrange/IndiaGames/blob/a63834557de0a8132ce5355c0d50858e200a3914/docs/gamejam/launch-2026-11-20/README.md), alongside the [cross-game launch calendar](../../launch/2026-11-20/README.md). Candidate freeze: **11 November**; go/no-go: **16 November**. Human roles and results remain pending. This schedule adds no completed gameplay or human-validation claims; existing task status and evidence below remain authoritative.

## Historical milestone · 27 October 2026

Prepare separate Iona and Mara sessions against the exact existing 0.1.2 candidate. Its runtime and historical QA are unchanged. The operational packet supplements the canonical October 21 protocol; physical-device observations, both human cohorts and separate policy review remain pending.

[October 27 playtest packet](https://github.com/PaperStrange/IndiaGames/blob/545a867fe0d6b1fe2555526e2b48278b96372f9a/docs/gamejam/milestone-2026-10-27/README.md) · [Team milestone](../../milestones/2026-10-27.md) · [Current task status](tasks.json)

The current packet reconciles the October 22 research uploads with edition, substitution and partial-journey limits. Underlying play dates remain explicit. The detailed baseline below is retained for design rationale and acceptance criteria; its historical coverage/status statements do not replace the current packet, task JSON or source manifest. No human facilitator or independent reviewer is assigned.


</details>

## Preserved design rationale and acceptance criteria

Updated **21 October 2026**. Vivid now contains two playable stories on `vivid-2.5d-photo-game`: **A Place for the Promise** and **The Unfinished Postcard**. The technical release ID remains `keepers-frame`; this is one of the same three game projects. **Candidate 0.1.2 is staged on master. There is no official release and there are zero human participant results.**

The user approved a multi-day iteration with a tactile 3D frame, painted art, narrative methods informed by developer accounts of *What Remains of Edith Finch*, replaceable protagonists and a second story with a different structure. This supersedes the earlier return-only restrictions. The [accepted decision](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/docs/gamejam/vivid-iteration-2026-10-21/DECISION.md), [implementation](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/vivid-2.5d-photo-game/play/README.md) and [authoring contract](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/vivid-2.5d-photo-game/play/src/stories/README.md) are pinned. The [20 October review](https://github.com/PaperStrange/IndiaGames/blob/e0a3b13bcc8eb212a0f9b61a0f2d909a34fadaee/docs/gamejam/iteration-2026-10-20/vivid-next.md) remains historical evidence.

## What a player can now do

| Story | Implemented journey | Meaning to test with people |
|---|---|---|
| **A Place for the Promise** | Lean around Iona's frame, collect both harbour marks, safely retry a signal and bring the ferry home. In **The Worn Notch**, brace a lamp shade and fit a wedge during an explicitly earlier watch. Return to the present, keep the letter private or approve a dedication, then place the corresponding object on a later visit. | Does performing a specific act of care change what the player understands about the worn frame? Can they explain why the earlier choice changes the return action? |
| **The Unfinished Postcard** | Inspect Mara's cancelled timetable, paint-marked postcard and drawings in any order. Align the sheets on a lightbox to reveal a community workshop in the closed station; choose an interpretation without a correct-answer score. | Does arranging evidence let the player discover a hopeful intention through their own action? Can they explain the visible consequence? |

Iona's privacy and public-recognition routes receive equal warmth. A premature peek remains acknowledged. New public sharing authorizes a dedication; a legacy `keepers-frame:v1` archive save truthfully remembers that the old ending published the letter. Completed saves go to the return, not another compulsory rescue. The neutral study condition uses the same first rescue/recollection, followed by a routine cloth placement with no reference to the earlier choice.

Both stories have keyboard and click/tap equivalents for dragging. Camera movement previews a bounded view; it never awards success. OS/manual reduced motion and complete flat illustration mode preserve the same rules. Progress is local to each story/profile, with explicit recovery and forgetting. No accounts, unrestricted AI dialogue, voice service or player-photo upload are implemented. Displayed durations are authored estimates, not measured human times.

## Three product answers remain hypotheses

| Question | Current design answer | What could refute it? |
|---|---|---|
| **Why play?** | A brief, quiet visit makes curiosity useful: steady a frightened keeper's lamp or recognize an unfinished invitation in an empty station. | Players feel that the inputs add nothing to the prose, cannot explain a consequence or leave before finding a meaningful action. |
| **Why choose it on a browser-game platform?** | Immediate local-asset entry, no account and a short anthology whose stories use different physical actions may reduce commitment while retaining specificity. | Established browser stories or making games deliver the same payoff with clearer controls or less friction. Browser access and parallax alone do not differentiate it. |
| **What distinctive experience could it offer?** | A place visibly remembers the consequence of care: privacy and public recognition leave different objects in Iona's world. Mara demonstrates a separate form of discovery through arranging a future place. | People remember only the picture, cannot connect action and change, or find the neutral return equally meaningful. No global uniqueness claim follows from this prototype. |

## Work by perspective

The [machine-readable cards](tasks.json) carry detailed acceptance criteria, dependencies, coding-agent assignments and immutable source links. **Done means a deliverable is implemented or prepared; it never means the game is human-approved.** Human facilitator/reviewer roles remain unstaffed.

| IDs | Perspective | Current state and next responsibility |
|---|---|---|
| **KF-01, 03** | Product and systems | Approved direction and Iona state/journey contract implemented. Keep product hypotheses falsifiable. |
| **KF-02** | Competitor research | Active follow-ups: six core-play records and qualified synthesis are reconciled. Finish Six Cats, WBWWB and ADOFAI endpoints; preserve the partials. |
| **KF-04, 08** | Narrative and Iona implementation | Authored recollection, consent, both histories and persistent return implemented. Human meaning/comprehension remains open. |
| **KF-05, 09** | Art and frontend | Original Blender props, painted layers, 3D/flat views, gallery and shared controls implemented. Keep presentation subordinate to semantic state. |
| **KF-06, 07** | Accessibility and saves | Equivalent controls, cancellation, profile isolation, migration and explicit recovery implemented; real-device checks remain separate. |
| **KF-10** | Automated QA | Done: 51 unit tests and 16 browser scenarios on 0.1.2 passed. Earlier 10 input/lifecycle and 9 art checks remain supporting evidence; dates and scopes are preserved. |
| **KF-11, 14** | Study preparation and team production | Recruitment/protocol sheets and disjoint agent ownership are prepared. Preparation recruited nobody and generated no participant results. |
| **KF-12, 13** | Human research | Blocked: run separate story cohorts; optional predeclared 48–72-hour prompted recall is not retention. |
| **KF-15, 17** | Packaging and staging | Done: 0.1.2 includes dependency notices and pack-owned scene labels, with verified build hash/master SHA. 0.1.0 and 0.1.1 are preserved unchanged. |
| **KF-16** | Product decision | Conditional: advance, revise or stop only after actual observations; one story cannot compensate for another failing the shipping gate. |
| **KF-18, 19** | Human review and release | Human approval pending; official promotion remains conditional. Main's official registry is empty. |
| **KF-20, 21** | Flexible architecture and second story | Pack contract, validation, recast fixture, story-owned captions/accessible labels and Mara's independent investigation/alignment structure implemented. |
| **KF-22** | Release policy | Done: [PR #1](https://github.com/PaperStrange/IndiaGames/pull/1) merged on November 4 after the dated agent-review authorization. Policy integration is separate from pending human game approval. |
| **KF-23** | Physical performance and accessibility | Blocked: measure real phones and human screen-reader use; headless emulation is not physical-device evidence. |

The [team contract](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/docs/gamejam/vivid-iteration-2026-10-21/TEAM-CONTRACT.md) records separate story, runtime, art, UI, research and release ownership. One coordinator integrates cross-cutting changes. Source checkpoints stay on the Vivid branch; master receives versioned build packets; policy changes are reviewed independently from game promotion.

## Research roster and preserved gaps

The approved browser roster changes the inaccessible-native plan without pretending those original studies occurred. **Six titles have core gameplay across five families; three declared units completed and three remain partial.** Read the [journey ledger](https://github.com/PaperStrange/IndiaGames/blob/931118f19f22cee53d82a0248e0e073aa1551252/docs/gamejam/vivid-iteration-2026-10-21/research/README.md), [counts](https://github.com/PaperStrange/IndiaGames/blob/931118f19f22cee53d82a0248e0e073aa1551252/docs/gamejam/vivid-iteration-2026-10-21/research/coverage.json) and [answers to the three product questions](https://github.com/PaperStrange/IndiaGames/blob/931118f19f22cee53d82a0248e0e073aa1551252/docs/gamejam/vivid-iteration-2026-10-21/research/SYNTHESIS.md). Sort the Court's two-day loop, Anxiety's one full path and Townscaper's composition/re-entry task reached their declared endpoints; Six Cats' rescue, WBWWB's full cycle and ADOFAI's tutorial remain open. These are different observation units, not six completed games. Keep historical partials and their dates; count neither a title screen nor a critic article as firsthand core play.

| Browser comparator | Family and comparison question |
|---|---|
| **Sort the Court! — updated Poki edition** | Decision/management: request, later consequence, resolved milestone and re-entry. Older itch sessions remain separate. |
| **Six Cats Under — original HTML5** | Indirect puzzle: purposeful helping, recovery, rescue/ending and restart. |
| **Adventures With Anxiety — browser edition** | Interactive narrative: viewpoint, dialogue choices, completion and re-entry. |
| **We Become What We Behold — browser edition** | Interactive narrative: framing, system feedback, a complete cycle and another framing attempt. |
| **Townscaper — browser demo** | Creative construction: intended composition, revision, chosen stopping point and re-entry. This is not the full native edition. |
| **A Dance of Fire and Ice — browser demo** | Rhythm action: calibration, natural errors, recovery and a completed track if actually reached. Do not claim heard audio without listening. |

This selection spans five broad families, including management, construction and rhythm outside narrative/deduction. **Event[0], TOEM, full native Townscaper and Rhythm Doctor remain unplayed native gaps.** Sources and criticism contextualize observations; they do not supply missing play. The Little Prince reference received a bounded access/interaction check, and Edith Finch informed methodology through developer sources rather than a claimed playthrough.

## Human criteria and delivery boundary

Use the [prepared protocol](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/docs/gamejam/vivid-iteration-2026-10-21/human-study/protocol.md), [recruitment plan](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/docs/gamejam/vivid-iteration-2026-10-21/human-study/recruitment.md) and [empty observation sheets](https://github.com/PaperStrange/IndiaGames/blob/0c72da97994d9f2d315e6aba1afba5219936b78b/docs/gamejam/vivid-iteration-2026-10-21/human-study/observation-sheet.md). Target 18 fresh people: six Iona remembered, six Iona neutral and six Mara. Release needs at least the two separate six-person shipping cohorts; no neutral cohort means no comparative claim.

- **Iona:** at least 4/6 people each both complete unassisted and explain choice-to-return causality; at most 1/6 expects unrestricted AI interaction.
- **Mara:** at least 4/6 people each both complete unassisted and explain an action-to-visible-consequence connection. Emotional interpretation is not graded.
- **Both:** include all predeclared attempts, distinct cohorts, the same exact build hash, zero open critical bugs and an independent real human reviewer who also plays the candidate. Automation cannot authenticate participants or approve their experiences.
- **Devices:** target ≤8 MiB cold load, ≤100,000 active triangles, DPR ≤1.5 and 30 FPS on physical phones. The 0.1.2 build contains 1,401,263 bytes across 15 files (about 1.336 MiB), and each scene has fewer than 7,000 triangles. Physical-phone FPS, reading comfort and actual screen-reader operation remain unknown.

Historical candidate **0.1.2** is pinned at [master `f9488e50`](https://github.com/PaperStrange/IndiaGames/tree/f9488e5079d1d193caef560d1fe72936add6cba3/release-candidates/keepers-frame/0.1.2). Its [16-scenario browser recheck](https://github.com/PaperStrange/IndiaGames/blob/76eb93eacb001808a0fc66c9bdb25f740d76c441/vivid-2.5d-photo-game/play/evidence/iteration-2026-10-21T08-12-07-932Z/browser-observations.json) and [15-file served-artifact verification](https://github.com/PaperStrange/IndiaGames/blob/76eb93eacb001808a0fc66c9bdb25f740d76c441/vivid-2.5d-photo-game/play/evidence/iteration-2026-10-21T08-12-07-932Z/artifact-verification.json) passed. Build hash: `e768b0fc12e34d1c4bdfc0cc5bdb194a39f10d07324e2951a6318373573572a4`. The 0.1.0 packet and 0.1.1 license-notice revision remain unchanged. Version 0.1.2 moves setting-specific captions and accessible labels into packs, preserving existing text, saves and choices. All three packets pass staging integrity checks; none has human approval.

Serve the exact selected master artifact locally or on an agreed trusted LAN for manual testing. Do not assume a master Pages deployment. If either story fails or evidence remains incomplete, the anthology stays staged. After separate policy review and human approval, promote only that packet to main and verify the version tag, release notes and deployed URL. **No official game release, human pass or physical-device pass is claimed.** The project dashboard is now live from main/root following the owner’s manual Pages switch; see [current publication status](../../PUBLISHING.md). The earlier October 21 publication limits above retain their historical date.

### November 5 completed preparation · KF-27

5 November: 26 distinct migration, storage and graphics-fault conditions passed across retained attempts (16 initial passes, 10 harness failures, then 10 targeted passes; 36 executions total). Eight expected injected-fault diagnostics in the retry, zero unexpected errors. All 15 frozen 0.1.3 files unchanged. The visible 0.1.2 badge is a documented metadata limitation; neutral study, physical devices and humans remain pending.

[Technical evidence](https://github.com/PaperStrange/IndiaGames/blob/2070902d7b5ea0da59ab07d35d218f9a66f7791f/docs/gamejam/readiness-2026-11-05/TECHNICAL-QA.md) · [Facilitator setup and blank-form links](https://github.com/PaperStrange/IndiaGames/blob/2070902d7b5ea0da59ab07d35d218f9a66f7791f/docs/gamejam/readiness-2026-11-05/FACILITATOR-SETUP.md). The new preparation card is done; existing human and release cards keep their prior gates.

### November 6 completed engineering · KF-28 / KF-29

6 November: 51 unit tests, eight final canonical story conditions and fresh development badge checks passed. Two clean builds from committed source matched; four exact-export root/nested journeys passed with zero unexpected errors. Only built index.html differs from 0.1.3 (version badge and inline favicon). Earlier failed attempts remain disclosed; human/device evidence remains pending.

[Committed maintenance record](https://github.com/PaperStrange/IndiaGames/blob/3d64c918f070f65fc7aa0d9d5ca444ca7928bb2c/docs/gamejam/maintenance-2026-11-06/README.md) · [Verification](https://github.com/PaperStrange/IndiaGames/blob/3d64c918f070f65fc7aa0d9d5ca444ca7928bb2c/docs/gamejam/maintenance-2026-11-06/VERIFICATION.md). This completes the engineering card while preserving the separately pending human release cards.

### November 6 completed export/CI engineering · KF-30

6 November engineering checks: 51 unit tests, seven version-guard fixtures, story validation and emitted-version build passed locally and in actual branch CI. The local build comparison found all 15 output files equal staged 0.1.4. A local cache-permission retry and the successful actions’ platform runtime warning are retained. This run adds no browser, human or physical-device result.

[Committed record](https://github.com/PaperStrange/IndiaGames/blob/2130e5523dbf9ba27af268f0ba8cccb86aef56e2/docs/gamejam/technical-freeze-2026-11-06/README.md) · [Actual workflow](https://github.com/PaperStrange/IndiaGames/actions/runs/42175237179). Human evidence and independent human release approval remain pending.

## Multilingual and device preparation · November 6

The owner selected English (`en`), Japanese (`ja`) and Simplified Chinese (`zh-Hans`) across desktop web, phones and tablets. The [shared plan](../../release-preparation-2026-11-06/README.md) records the planning audit; the owner has since authorized the [technical implementation](../../multilingual-engineering-2026-11-06/README.md). Engineering and human qualification have separate statuses in tasks.json. Existing task criteria and source/candidate evidence above remain unchanged. Current English artifacts do not inherit these support claims.

| New card | Proposed work | Owner |
|---|---|---|
| **KF-31** | Localize both story packs without forking semantic identities | Vivid engine owner + story authors + localization editor |
| **KF-32** | Verify localized stories across engines and input modes | Vivid QA + renderer/persistence integrator |
| **KF-33** | Qualify Iona and Mara in each declared locale/device scope | Fluent story reviewers + physical-device QA + facilitator |

Each card retains exact acceptance details in [tasks.json](tasks.json). Shared evidence-contract settlement precedes implementation; native review and physical-device observations remain human work. New translations/fonts/layout bytes require new immutable artifacts and exact-build evidence.

## Human-feedback reconciliation · November 6

Use the human feedback to examine action ownership, permission and the full endpoints: Iona choice → return → actual placement; Mara actual interpretation. The failed vivid15 technical replay does not prove auto-placement, nor negate human completion elsewhere. KF-31–33 should preserve story/save/cast IDs and distinct care/interpretation mechanisms across locales and devices. Keep six Iona and six different Mara people, not six pairs.

[Reconciled findings and source references](../../research-reconciliation-2026-11-06/README.md). The owner corrects the supplied records' actor attribution to human gameplay; original labels stay intact. Five documents per game are not five participants. Release-cohort eligibility needs separate assessment; existing task objects and thresholds are unchanged.

## Multilingual engineering verified · November 6

Vivid 0.2.0 development covers both stories in en/ja/zh-Hans with stable saves and replaceable casts. 69 unit tests, seven version guards, 39 localized Chromium/Firefox/WebKit cases and ten app-edge cases passed. Nonempty active controls were measured at 44×44 or larger; the repeated 16-file build matches the tested inventory. Recast grammar and a vacuous geometry assertion were corrected during independent review. Existing staged 0.1.4 remains unchanged; fluent, physical-device and human release qualification are pending.

[KF-31, KF-32 verification](https://github.com/PaperStrange/IndiaGames/blob/83c76dc2a2744e38298f38aa5b3ec0a734f4ed1f/docs/gamejam/localization-2026-11-06/README.md) · [Exact evidence](https://github.com/PaperStrange/IndiaGames/blob/83c76dc2a2744e38298f38aa5b3ec0a734f4ed1f/docs/gamejam/localization-2026-11-06/verification.json). Japanese and Chinese remain agent drafts pending fluent review. Actual desktop/phone/tablet qualification, the reviewed supplemental protocol, existing game cohorts and independent approval remain pending. [Weekend handoff](../../multilingual-engineering-2026-11-06/WEEKEND-HANDOFF.md).

## December 2 interaction repair · KF-37

Mara’s visitor marker could obscure and intercept a placement button at narrow widths. Its labelled annotation and stage layout now leave controls reachable. [Source and checks](https://github.com/PaperStrange/IndiaGames/blob/dc39de8fa3ba175acc067a4c4e09820eee2f2d03/docs/gamejam/interaction-repairs-2026-12-02/README.md). Version 0.3.1 is a development patch; [sprint and publication record](../../interaction-repairs-2026-12-02/README.md). Fresh observation and substantial gameplay selection remain open.

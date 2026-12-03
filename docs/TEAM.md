# Team workflow

## Next iteration · December 2

The owner authorized the [evidence-led plan](next-iteration-2026-12-02/PLAN.md) after all four public previews and standalone handovers were delivered. Agents investigate targeted competitor journeys and prepare neutral formative sessions in parallel; human sessions, next-change selection and a revised launch date remain TBD. Source research stays on one branch per game, with one integrator per branch. Main carries the updated handovers, shared packet and honest dashboard status. Preserve playable versions and all official release gates. A reproducible defect can support a bounded fix; agent gameplay does not establish human enjoyment or replace consented sessions.


## Current iteration · December 2

The owner authorized four gameplay redesigns and persistent public development previews after closing PR34 without merging. Follow the [settled plan](redesign-2026-12-02/PLAN.md). Four integrators own separate canonical game worktrees; independent QA tests exact exports; the dashboard integrator publishes pinned development builds after review and checks. The earlier “pilot before Small Hours implementation” and research-first sequencing below describe historical plans; the current instruction authorizes bounded engineering trials while those human/research questions stay open. No official release gate is waived.


## Current engineering milestone · November 6

The selected export and branch-CI engineering milestone is complete; the owner instructed the team to finish it without waiting for recruitment. [The current milestone](technical-freeze-2026-11-06/README.md) separates engineering acceptance, candidate freeze and human release gates; the [completed cleanup](iteration-2026-11-06/README.md) remains historical evidence. One integrator owns each game’s changes; independent review and appropriate actual checks precede integration. Frozen study artifacts and historical evidence remain preserved.

For this dashboard delivery, the owner will review the whole dashboard after publication. Publish after independent agent review and passing CI, then verify the actual deployed revision. This records the November 6 instruction; it does not claim counted robot approval, change standing protection settings or waive independent human game-release approval. The [owner checklist](iteration-2026-11-06/OWNER-TODO.md) is release-focused, not a stop condition for all coding.

## Proposed language and device preparation

The owner confirmed English, Japanese and Simplified Chinese across desktop web, phones and tablets. The [new plan](release-preparation-2026-11-06/README.md) adds nine proposed cards and a blank evidence matrix; implementation is not settled. Agents own agreed catalog/tooling/technical work, people own fluent judgment and real-device/gameplay evidence, and administrators own protection. One integrator per game prevents conflicting schema/runtime edits. [Owner coordination](release-preparation-2026-11-06/OWNER-TODO.md) keeps unassigned roles visible. The owner requires all three languages per November 20 release; incomplete games are deferred. Existing 75 task contracts and release criteria remain unchanged.

## Launch coordination · target 20 November 2026

Use the [dated launch plan](launch/2026-11-20/README.md) and each game’s linked human-test packet. Role names remain assignment slots until a real person accepts them. The November 4 milestone is a [technical readiness handoff](iteration-2026-11-04/README.md); human studies will be arranged later. Name a facilitator, device QA owner, release integrator, repository administrator and independent human reviewer before sessions, then reforecast the affected launch target. Keep the historical task cards and dated follow-ups and their completion evidence authoritative. The new schedule does not mark human work complete.

**November 5 owner decision:** prepare all three lanes in parallel on facilitator machines; recruitment needs more time. No human dates or accepted role assignments are inferred. Follow the [current iteration](iteration-2026-11-05/README.md) and [owner unblock checklist](iteration-2026-11-05/OWNER-TODO.md).

## Ownership and status

`main` owns the project overview, current per-game to-do lists, reusable templates and approved official game versions. `master` owns pre-commit candidate packages and their pending or completed human evidence. Each game branch owns its implementation, game-specific research and test evidence. The retired coordination branch is preserved by [`archive/gamejam-next-iteration-2026-10-20`](https://github.com/PaperStrange/IndiaGames/tree/archive/gamejam-next-iteration-2026-10-20) at immutable commit `e0a3b13bcc8eb212a0f9b61a0f2d909a34fadaee`; it is not an active work lane. See the [28 October cleanup record](maintenance/2026-10-28.md) for retained branches, backups and recovery. Do not merge entire game branches into main to update a plan; copy only the intended documentation/data or link to a pinned source.

Each task has a role owner, a deliverable, dependencies and acceptance criteria. The current [readiness handoff](iteration-2026-11-04/README.md) separates technical agents from unstaffed human roles; the [October 27 milestone](milestones/2026-10-27.md) remains historical. Human facilitator and reviewer roles remain unstaffed. `proposed` means not started; `conditional` means a preceding observation must justify selecting it; `blocked_human` means real participants are required. An implemented card is not an official release or human approval. No progress percentage is inferred from the number of cards.

## Parallel work that stays compatible

| Role | Owns | Handoff |
|---|---|---|
| Research/design lead | Evidence ledger, player promise, experiment and decision | Exact source/edition, observed endpoint, alternative explanation, falsifying observation |
| Systems engineer | State transitions and invariants | Named states/actions, data schema, failure/recovery rules, focused checks |
| Narrative/content designer | Authored scenes and response variants | Stable content IDs, state requirements, branch consequences and copy limits |
| Artist/interaction designer | Visual states, composition, feedback and accessible equivalents | Before/after state board, asset IDs, dimensions, interaction/focus requirements |
| Integrator | Shared renderer and state/content interface | One owner for overlapping files; merge contract before polishing |
| QA/playtest lead | Functional verification and human-session protocol | Source SHA, commands, actual results, assistance, stopping and limitations |

Systems and art can proceed together once their state/content contract is settled. Do not let two agents independently change the same schema or compressed renderer. In this managed environment, all agents share `/workspace/IndiaGames`; use separate task environments or serialize source edits. Read-only reviewers may use source archives. Follow the environment’s rule against creating worktrees without an explicit request.

## Decision order

1. Read the relevant game’s TODO, latest source manifest and new evidence. Record what changed rather than reclassifying old partial journeys as completed.
2. Settle the bounded experiment before new gameplay implementation. Small Hours first needs an unchanged-build real-pair pilot; its proposed feature changes remain conditional.
3. Preserve the six-competitor/four-family research requirement before final comparative conclusions. A bounded prototype can still be discussed while the shortfall is explicitly recorded; it is not a finished market verdict.
4. Implement only selected cards. Record a skipped conditional card as an explicit decision, so dependents can proceed without a fabricated implementation.
5. Verify the exact source and observe actual people where the task requires them. Automated completion does not establish fun, comprehension or retention.
6. Choose advance, revise or stop, citing contradictory observations as well as successes.

## Update and backup rhythm

- Before editing, inspect branch/status and applicable instructions. Preserve local user work and stop any server whose files will change when switching branches.
- At a contract milestone, commit the agreed state/content boundary and notify dependent agents in this task.
- At a playable milestone, commit implementation with its evidence, push the owning game branch and verify the remote SHA. No force pushes or automatic history resets.
- Update `docs/games/<game>/TODO.md` and its `tasks.json` together. Run `scripts/sync-dashboard.py`; commit the combined dashboard to main separately. Links to completed evidence should pin an immutable revision.
- Back up records and small selected artifacts to Git. Local bundles are useful recovery copies, but do not replace remote SHA verification. Never commit browser profiles, credentials, caches or dependency trees.

## Evidence language

Use explicit categories: source/critic-only, access/menu/lobby-only, partial gameplay, completed declared unit, completion reported with missing provenance, automated demo QA, and human session. A song, route, match, loop or run is not automatically a full-game completion. Record the exact edition, URL/build, actor type, date, assistance, stopping condition and screenshot/reshoot provenance. Audio claims require actual listening. Emotional agent prose is not participant testimony.

## Release handoff

Follow [RELEASE-POLICY.md](RELEASE-POLICY.md). A release integrator packages a source-branch revision on `master`; a facilitator observes six predeclared human sessions on that exact artifact; an independent human reviewer assesses the raw records and thresholds. Failed or incomplete candidates stay on master. Publish a correction as a new version, preserving the previous evidence.

Vivid's two-story extension was merged in [PR #1](https://github.com/PaperStrange/IndiaGames/pull/1) on November 4 after independent agent review under the user-authorized exception for this batch. Its candidate requires separate six-person cohorts for Iona and Mara on the same build, with an optional additional neutral Iona cohort. Policy integration is not real human game approval; do not promote Vivid before that approval; no facilitator or participants are staffed by these agent assignments.

A maintainer promotes only an approved `game/version` into main through a reviewed PR. The gate checks source provenance, hashes, human criteria and prior-version immutability. After merge, the workflow publishes the GitHub release and the dashboard provides the official build, version and notes. Agent-written check results cannot replace human playtest or approval. Main documentation and hub maintenance may proceed with an empty release registry; this does not certify any game.

## Allowance and restart checkpoint

Remaining Codex allowance is not visible to the agent. If the user reports it below 5%, stop new work at a safe boundary, save completed work, unfinished checks and exact restart steps, then wait. Include branch/commit and working-tree state, artifact hashes, active-agent ownership, remote verification and recovery-bundle location; do not infer a percentage or claim automatic monitoring.

## Dated code-review exception · 4 November 2026

For this readiness and existing-PR batch, the user authorized independent agent code review. The batch record must identify each reviewed head, checks, reviewer findings and actual merge result. This is a dated execution exception, not a standing relaxation of branch protection, code-owner enforcement or the human playtest/release gate. Physical-device evidence and independent human game approval remain required. See [current readiness](iteration-2026-11-04/README.md) and [issue dispositions](iteration-2026-11-04/issues.md).

## Current interaction-repair checkpoint · December 2

Four owning game agents repaired reproduced barriers; independent reviewers checked the exact source/export identities. The coordinator publishes immutable patch previews, four handovers and a version-specific human addendum together. [Sprint record](interaction-repairs-2026-12-02/README.md). Human-observation and substantial-design decisions stay open; no new recruitment or release approval is implied.

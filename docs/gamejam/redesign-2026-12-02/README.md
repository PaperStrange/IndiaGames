# Small Hours 0.3.0 — two objects, one shared invention

Development experiment on `memorable-moments-game`, based on `f6dd30f636dec50c80bbc405a5b820a49693c297`. This is an iteration for the four-game preview milestone, not an official November 20 release. The previous deadline has passed; no replacement launch date or human approval is inferred.

## What changed and why

| Perspective | Prior weakness / evidence limit | Implemented experiment | Human question still open |
|---|---|---|---|
| Player | The goal and reason to participate came after a mandatory private choice/guess queue. | Each scene names a small beneficiary and an immediate job. A contributes an object; B adds another and changes the arrangement before any guessing. | Can a fresh pair explain what they want to make happen without coaching? |
| Systems designer | Two optional text lines made an artifact, but the session did not visibly transform one person's contribution through another's action. | Two objects, three spatial arrangements, test/revise/agreement. Moving either relationship or revising either object invalidates the old test. | Does each person initiate, veto or change something? Does the result feel jointly authored? |
| Narrative / art | Most action happened in offscreen instructions; reading dominated the browser loop. | Nine authored consequences across the existing museum, postcard and weather scenes. Routes, bridge/ferry/shelter/lift geometry and a small traveler/seed visibly respond to the arrangement. | Do players understand the causal change rather than crediting incidental decoration? |
| Operator / accessibility | Only the old local route was available for this game. | Flat, immutable, versioned 12-file export; pointer drag, tap targets and keyboard placement; labelled complete solo rehearsal; no account/network runtime. | Do real desktop/phone/tablet inputs, file opening and each language work on declared hardware? |
| Research | PR #34 inferred missing dependence from one operator completing both roles, and proposed daily return without observed return evidence. | Reject that inference. One operator can perform two actual contributions; the limitation is absence of a real pair. No punitive incomplete solo card, daily streak or retention claim was added. | A real pair, not operator count or code coverage, must settle whether this experience is worth sharing or keeping. |

This uses the [November 25 synthesis](https://github.com/PaperStrange/IndiaGames/blob/main/docs/competitor-learning-2026-11-25/SYNTHESIS.md) and the Small Hours proposal reviewed in [PR #34](https://github.com/PaperStrange/IndiaGames/pull/34), which was closed without merge. Counterfoil/Jigsaw Together observations describe shared structures; their one-operator runs do not validate pair intimacy. Gartic's album does not make an exported artifact alone a unique market position. No additional competitor session is claimed in this implementation record.

**Why might someone play?** To turn another person's ordinary object into a surprising shared invention, then retain the decision and its story. **Browser differentiation to test:** an immediate, local pass-and-play construction with almost no setup, reversible decisions and a private optional artifact. **Distinctive experience to test:** the second contribution changes what the first can do, and the pair can point at that change in their keepsake. These are hypotheses; this build does not establish enjoyment, demand or exclusivity.

## Actual user journey

```mermaid
flowchart LR
  A[Choose scene and purpose] --> B[A brings an object]
  B --> C[Pass screen to B]
  C --> D[B adds an object]
  D --> E[Move B: above, beside or below A]
  E --> F[Test a visible consequence]
  F --> E
  F --> G[Both agree]
  G --> H[Act it out together]
  H -. optional .-> I[Private choices and surprise]
  I --> H
  H --> J[Two optional memory details]
  J --> K[Shared decision and keepsake]
  K --> E
```

The revision route from a finished card preserves both memory details. Objects and arrangements are shared; the optional prediction and memory turns retain their courtesy curtains. All session data remains in memory; storage contains only the language preference. A and B are participation roles, not authenticated identities. The game does not measure whether two distinct people were physically present.

## Engineering evidence and honest status

The runtime commit and exact export inventory are recorded in `evidence/verification-summary.json` after committed-byte verification. Evidence captures will be added in a documentation-only follow-up commit; the runtime identity will remain separate from the reviewed/evidence HEAD.

| Check | Initial observation | Status at implementation checkpoint |
|---|---|---|
| Existing 21 tests + 6 assembly state tests | Existing exporter tests initially failed with `spawnSync git EPERM` in the restricted command capability, despite Git returning its SHA. | All 27 passed with the environment's normal additional network capability; no exporter contract weakened. |
| New workshop journeys | First 390px journey overflowed at the stage; after that fix the extended card also overflowed. | Both fixed (zero-width grid minimums and no rotation for the taller card); subsequent 9 scene/locale journeys passed 333 assertions. Failed screenshots and reports retained externally. |
| Visual inspection | Some final traveler/seed positions fell behind object labels. | Endpoints moved into visible space before the final committed verification. |
| Existing optional privacy/timer flow | Optional choice/reveal browser regression completed 33 checks during implementation. | Exact immutable rerun pending at this checkpoint. |
| EN/JA/zh-Hans + native SVG delivery | Initial locale journey caught the same narrow keepsake overflow. | Exact immutable rerun pending at this checkpoint. |
| Root/nested exports, timer, independent QA | Must use the final immutable committed tree. | Pending at this checkpoint; not counted as passed yet. |
| Human pairs, fluent reviewers, physical devices, release approval | None obtained by this implementation. | Open. Automated/synthetic checks cannot close these requirements. |

The frozen ZIP remains unchanged: `docs/gamejam/milestone-2026-10-27/small-hours-baseline.zip`, SHA-256 `64ebb3bdfd69b4a643a06817cc023754e94fc114c5a812fae6fb111af1ad2fd2`. Historical studies and readiness files are unchanged. The new preview must not be labelled as that frozen baseline.

## Human handoff for this exact build

Use the published **development 0.3.0** URL once the dashboard marks its actual HTTPS route checked. Keep source commit/build identity, locale, date, actual device/OS/browser, participant roles, assistance and stopping point. Preserve original notes with consent; use pseudonyms rather than personal details.

| Stage | Observe first | Ask afterward | Useful contrary result |
|---|---|---|---|
| First object | Time to first purposeful action; use of imagined example | What are you trying to help or make? | Knows where to type, cannot explain why. |
| B transformation | Who initiates placement; whether A reacts or vetoes | What changed because of the other person's piece? | One person controls both turns; objects feel like labels only. |
| Test/revise | Can they try another result without help? | What would you change next, and why? | Repeating the same arrangement without a new intention. |
| Card | Do they point to their agreed invention and their own contribution? | Is any part worth keeping? It is fine to say no. | Saving only because the facilitator asked. |
| Stop | Offer a genuine stop | Stop here or try another scene? | Continuation is compliance, not curiosity. |
| Language/device | Real IME, touch/keyboard, orientation, reading and opening the saved SVG | Is any instruction unclear, clipped or unnatural? | Synthetic browser checks passed but real input/meaning fails. |

Return a session record for the exact build, unedited observations, optional consented captures, issues with reproduction steps and severity, and a separate fluent-review verdict for English, Japanese and Simplified Chinese. State clearly whether a session used two people or one person rehearsing both roles. Do not silently reinterpret agent-labelled historical records; preserve their provenance and the owner's clarification separately.

A small formative pair observation can guide the next design choice now. It does not replace the existing official release protocol/denominator. All three languages, declared physical desktop/phone/tablet configurations and human approval remain mandatory; incomplete games defer. The `master` staging → human review → official `main` release process remains unchanged.

## Restart checkpoint

1. Verify this worktree is clean and compare `memorable-moments-game` with `origin/memorable-moments-game`; never force-push or overwrite a remote advance.
2. Read `evidence/verification-summary.json` and the latest documentation-only review before repeating any checks.
3. If committed verification is incomplete: from `memorable-moments-game/`, run `PLAYWRIGHT_PATH=/workspace/indiagames-env/toms-notebook-deps/node_modules/playwright npm run verify:development -- --repo /workspace/indiagames-worktrees/small-hours --commit FULL_RUNTIME_SHA --output NEW_EXTERNAL_EVIDENCE_DIRECTORY` with browser/network capability. Preserve partial failures and rerun only after explaining the cause.
4. Export that same runtime SHA using `export:development` into the new external directory `/workspace/indiagames-redesign-2026-12-02/exports/small-hours` (fail closed if it already exists). Do not publish dirty working files.
5. Hand the source SHA, file inventory, evidence HEAD and selected PNG to the independent preview QA agent. Root owns `main`/dashboard integration and actual HTTPS qualification.
6. Do not claim physical-device, fluent-language or human-pair clearance. No new official release, date or threshold is authorized by this document.

The remaining Codex allowance is not visible here; no percentage is inferred. If a visible allowance later drops below 5%, stop at a safe boundary and extend this checkpoint with completed work, unfinished checks and exact restart commands.

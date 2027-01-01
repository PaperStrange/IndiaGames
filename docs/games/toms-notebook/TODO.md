# Tom’s Notebook — ink redesign and preserved baseline

## The game rests · January 1

Since 1 January 2027 no work goes into this game, at the owner's decision, and the public site gives no link to play it. Every card below keeps its status until the owner takes the game up again ([handover](../../handover/toms-notebook.md)).

## The build tool of the next version · December 28

**TN-33: proposed.** `npm audit` in `game/` names one package, the build tool `vite` 8.0.13, with the severity critical: its development server can be attacked when it is open to a network. The scripts of the game open that server on `127.0.0.1` only, and the built game does not contain it. The next version of the game is built with vite 8.4.6 or later. Its number also goes into lines 35 and 36 of `.github/workflows/notebook-game.yml` on `toms_notebook`, for which the owner gives the word.

## Two drawing journeys · December 26

**TN-12: active; the journeys on Line Rider and Draw a Stickman are recorded.** [What makes a player draw a second line](../../competitor-learning-2026-12-24/README.md) compares both games with version 0.3.1. After a failure the game keeps every line and tests again at once, and pages 1 and 2 mark most failures at their place; on page 3 no mark shows a wall that is still closed. After a success nothing on the page asks for another line. Evidence class: sources, page reports and page code read by agents; no person played. Still open in TN-12: a return on another day for Universal Paperclips, matched conditions for Sandspiel, and the audio of A Dance of Fire and Ice. [Handover](../../handover/toms-notebook.md).

## Version 0.3.1 · December 23

**TN-30 to TN-32: done in development 0.3.1.** The water shows on top of the line on page 1, the build holds no picture from an image generator, and the sentences in the game say what it does. [Build manifest](builds/toms-notebook-0.3.1.json) · [Handover](../../handover/toms-notebook.md). Evidence class: automated demo QA in Chromium on emulated sizes. Open for people: the owner's eye on the water, a fluent reader for the new ja and zh-Hans sentences, and TN-17's first human observations, which can now use this version.

## Polish sprint · December 20

**TN-20 to TN-29: done in development 0.3.0.** The ten cards the owner kept on 20 December 2026 from the [polish sprint](../../polish-sprint-2026-12-16/CARDS.md) are on `toms_notebook` under `game/` and in the export `development/toms-notebook/0.3.0/`. Evidence class: automated demo QA in Chromium on emulated sizes; no person played, listened or looked. What each card leaves for a person stays open: the owner's ear on the sounds (the listening list is `game/src/sounds.ts`), the owner's eye on the Overprint look and the motion, a fluent reader for the new ja and zh-Hans label, a person with a screen reader, and a physical phone. [Handover](../../handover/toms-notebook.md).

## Distinct worlds follow-up · December 3

**TN-19: active.** **[Revised visual study](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/toms-notebook/):** an open white working sheet dominated by expressive black ink. Six scripted states with draft en/ja/zh-Hans; Vivid includes both stories. This is a study, not a new game version: the playable0.2.1 runtime is unchanged. The earlier two-direction gallery remains immutable. [Current handoff](../../handover/toms-notebook.md) · [verification](../../distinct-worlds-2026-12-03/VERIFICATION.md).

Next: Review this distinct material/composition hypothesis, then settle a bounded runtime adoption, revision or rejection with the owner. Keep genuine first-use game observations separate from study navigation and preference. Do not claim runtime integration, physical-device comfort or human approval from the concept checks.

## Visual composition delivered · December 3

**TN-19: active; runtime selection still pending.** Two directions are available in the [scripted state study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/toms-notebook/). [Pinned source](https://github.com/PaperStrange/IndiaGames/blob/1eb5c6a7e2fd9a7973983b8addd1bcea4682c961/docs/gamejam/ui-art-boards-2026-12-03/README.md) · [catalog](../../ui-art-boards-2026-12-03/catalog.json) · [review guide](../../ui-art-boards-2026-12-03/REVIEW-GUIDE.md). These concepts do not replace the current playable game or fresh human observations. Earlier planning entries below retain their dated scope.

## Earlier UI/art audit plan · December 3

**At this earlier checkpoint, TN-19 was proposed; the audit was delivered and boards were pending.** The current composition entry above supersedes that planning status. [Per-game brief](../../ui-art-2026-12-03/toms-notebook.md) compares **living field sheet or conservation sheet**. Keep ink, failure contact and local repair legible; separate the game from the original notebook product. Prepare two state boards and collect traceable assets now; select a larger direction against fresh evidence before runtime implementation. [Sequence and checks](../../ui-art-2026-12-03/PLAN.md) · [Asset catalog and governance](../../ui-art-2026-12-03/ASSETS.md). Existing human card TN-17 and official release gates remain open; no new launch date or completed art production is claimed.

## Next iteration / TBD · December 2

**TN-16: preparation complete. TN-17: fresh human observations unbooked.** The [authorized plan](../../next-iteration-2026-12-02/PLAN.md) now focuses on expressive drawing, multiple solutions and repair. Prepare 3–5 formative sessions, start with the first available record, and keep official cohorts separate. [Pinned findings](https://github.com/PaperStrange/IndiaGames/blob/18b4ab092988029582044e79473eeeac724a78e2/docs/gamejam/next-iteration-2026-12-02/README.md) and [alternatives](https://github.com/PaperStrange/IndiaGames/blob/18b4ab092988029582044e79473eeeac724a78e2/docs/gamejam/next-iteration-2026-12-02/CANDIDATES.md) are reviewed. The next gameplay change, accepted human owners/dates and a revised launch date remain TBD. See the [standalone handover](../../handover/toms-notebook.md) for the complete sequence. The development delivery below remains completed; its current version is preserved for comparison.


## Current iteration · December 2

**TN-15 is complete:** Use freehand geometry to route water, protect a sprout and erase a moth passage; preserve recovery and original private product. [The settled four-game plan](../../redesign-2026-12-02/PLAN.md) records the owner’s implementation authorization and [PR34’s review](../../redesign-2026-12-02/PR34-REVIEW.md) separates useful observations from unsupported conclusions. The development preview is live: 12 public UI cases and complete file verification passed. [Publication evidence](../../redesign-2026-12-02/PUBLICATION.md) and the [standalone handover](../../handover/toms-notebook.md) are on default main. Historical completed cards retain their original scope; they do not verify this changed build.

The source integrator owns rules, narrative and accessible interaction; independent QA owns complete exported-build journeys and recovery; the dashboard integrator owns pinned inventories and public links. Human players/reviewers assess motivation, understandable consequences, language quality and actual devices. [The new handoff](../../redesign-2026-12-02/HUMAN-HANDOFF.md) separates formative feedback from official qualification.

TN-15 is an explicitly authorized exploratory build. It does not complete TN-12 research, TN-13 controlled comparison or TN-14 core selection. The eight-family matrix and missing comparisons remain open; the three folios are hypotheses to test.


## Current direction · updated November 25

Keep the original product’s freehand writing, pressure-aware strokes, erasing, fading and recoverable originals. Build gameplay around consequences of the player’s marks. The existing phrase-selection game remains **0.1.0, a comparison baseline**; it is not the selected future design. The private product remains separate.

[Source review and full plan](https://github.com/PaperStrange/IndiaGames/blob/b395ca7a4c332c43a48e47ff9cb61b0f10ce45c3/docs/gamejam/ink-redesign-2026-11-15/README.md) · [Seven-game roster](https://github.com/PaperStrange/IndiaGames/blob/b395ca7a4c332c43a48e47ff9cb61b0f10ce45c3/docs/gamejam/ink-redesign-2026-11-15/MARKET-PLAN.md) · [Observation template](https://github.com/PaperStrange/IndiaGames/blob/b395ca7a4c332c43a48e47ff9cb61b0f10ce45c3/docs/gamejam/ink-redesign-2026-11-15/OBSERVATION-TEMPLATE.md) · [Decision matrix](https://github.com/PaperStrange/IndiaGames/blob/b395ca7a4c332c43a48e47ff9cb61b0f10ce45c3/docs/gamejam/ink-redesign-2026-11-15/DECISION-MATRIX.md)

| Stage | Status | Cards / next result |
|---|---|---|
| Original ink review and research plan | Prepared; source review complete | TN-11: retain real product behavior and distinguish proposed systems |
| Seven new market journeys | Active; 4/7 titles attempted, incomplete scopes | TN-12: observe complete attempted journeys and critique across roles |
| Three different ink experiments | Conditional; none built | TN-13: select experiments from evidence across eight alternatives |
| Core decision and revised study | Conditional; no favorite selected | TN-14: select/reject, scope the next milestone and review fitting human criteria |

The eight families are material experimentation, construction, living-page ecology, graphic programming, performance, restoration, a learning companion, and an ink workshop/economy. These are alternatives to test, not a combined feature backlog. A persistent evolving page is allowed; one page per authored scene is not a constraint. Narrative and replaceable characters should support the chosen interaction.

The new seven titles are Line Rider, Sandspiel, Townscaper, shapez, Universal Paperclips, A Dance of Fire and Ice and Draw a Stickman. [November 25 records and synthesis](../../competitor-learning-2026-11-25/README.md) document Sandspiel, Townscaper, shapez and ADOFAI attempts. Line Rider, Universal Paperclips with next-day return, and Draw a Stickman remain; Sandspiel lacks a matched comparison and ADOFAI lacks tutorial/track/audio evidence. TN-12 is active, not complete. Keep their evidence distinct from TN-01’s six earlier narrative-game studies. The original local handwriting model targets English; do not assume Japanese or Chinese handwriting recognition, stylus ownership or recognition errors as game difficulty.

The November 16 checkpoint and November 20 launch target have passed without an official release recorded. No replacement date is assigned. The redesigned edition requires its own exact-build verification, fitting reviewed human protocol, all three languages and actual declared desktop/phone/tablet evidence. The 0.1.0 draft consequence metric does not automatically qualify a changed core.

## Historical 0.1.0 baseline · November 14

The owner selected an authored, unsettling psychological diary adventure on November 14. This is the fourth game in the November 20 programme. The independent game version is **0.1.0**; the existing Enchanted Notebook product remains **0.4.0-alpha.0**, with its original application, private hosting and 35 MC cards unchanged.

### Baseline experience and questions

| Question | Hypothesis to test | Contrary evidence to preserve |
|---|---|---|
| Why play? | An object that answers, then remembers differently, may create curiosity and tension. | Players stop because the reply feels arbitrary, the setup is unclear or the interaction is tedious. |
| Why choose this over competitors? | Players can mark real phrases, recover their own words and challenge the book’s account. | Choices appear cosmetic, recovery feels like an administrative panel, or players expect unrestricted AI chat. |
| What distinctive experience? | The same notebook holds the player’s account and a conflicting answer; earlier corrections change the last page. | The final page does not reveal a comprehensible consequence of the player’s action. |

These are hypotheses, not measured demand, enjoyment or uniqueness. [Six browser competitor observations](https://github.com/PaperStrange/IndiaGames/blob/9330f88fd9960ce30f9de1490ccf4870e10cac1e/docs/gamejam/competitor-plays-2026-11-14/README.md) informed the authored interactions: A Dark Room, Seedship, Birdland, The Uncle Who Works for Nintendo, Sort the Court! and We Become What We Behold. Only one Seedship mission reached its ending; the other journeys are partial and WBWWB's successful hat capture used disclosed pixel targeting assistance. Agent observations remain labelled agent; human qualification is separate.

### Baseline game edition

One chapter, three exchanges and two endings. Ten–fifteen minutes is a design target, not an observed duration. The player marks authored phrases, explicitly submits, observes a reply, compares the original, corrects or accepts, and reaches an ending reflecting those decisions. Circle/strike/select targets have equivalent keyboard, pointer and touch controls. There is no handwriting recognition, free-form AI, timed failure or jump scare.

Stable story, cast, action and message identities support later narrative replacement. Keeper and Correspondent are original replaceable roles. Preserve original-language source snapshots when changing locale. Restore, cancellation, reload and repeated input must not spend duplicate choices. Optional saves and transcript export are local; denied storage must not prevent a complete journey or claim durable saving.

The separate static TypeScript/Vite export includes only allowed game assets. It retains the original notebook’s material direction without shipping its backend, provider settings, large OCR payload or supplied reference films. English, Japanese and Simplified Chinese ship together; all three Notebook drafts require fluent review. Desktop, phone and tablet viewport checks do not establish physical-device support.

### Baseline team work

| Cards | Perspective | Required result |
|---|---|---|
| TN-01 | Player / design / art / operations | Six real attempted competitor journeys, critique and selected implications |
| TN-02–03 | Narrative / interaction / engineering | Complete authored chapter, consequential marking and recoverable original words |
| TN-04–05 | Localization / accessibility / QA | Three-language complete routes, meaningful regression checks and reproducible exact-byte export |
| TN-06–07 | Governance / research | Separate reviewed draft protocol and readable four-game human-result forms |
| TN-08 | Dashboard / publication | Genuine capture, development preview, truthful fourth lane and verified publication |
| TN-09–10 | Human qualification / release | Actual language/device/product evidence, independent approval or deferral |

[Task contracts](tasks.json) are the status authority. Existing 84 dashboard tasks are preserved. The new game does not close notebook-product MC cards.

**November 14 checkpoint:** TN-01–08 are complete with source-bound research, content, runtime, technical verification, export, draft policy preparation, handoff and actual Pages publication evidence. [The engineering report](https://github.com/PaperStrange/IndiaGames/blob/9330f88fd9960ce30f9de1490ccf4870e10cac1e/docs/gamejam/notebook-game-2026-11-14/README.md) records 54 authored browser cases / 2,166 assertions, 26 independent cases / 147 assertions, 16 unit tests including 192 complete semantic paths and six exporter tests. The [0.1.0 development preview](https://paperstrange.github.io/IndiaGames/development/toms-notebook/0.1.0/) contains ten exact files from source `5ef5ab4`, inventory `b91bc1f841ac6e9910a8be0ca8c6663e0253d7d41c0aab4a09088e3f7bd2dc9a`.

TN-08 completed after [independent review, CI and actual Pages verification](https://github.com/PaperStrange/IndiaGames/pull/19#issuecomment-6875593290). TN-09–10 remain blocked on human qualification and approval. At that checkpoint the board had 61 completed cards out of 94. New redesign cards add separate work without rewriting that historical completion; task counts are engineering progress, not release readiness.

### Baseline human-study proposal and release boundary

The owner selected six additional fresh solo players. The proposed product protocol uses the first six preregistered attempts and requires at least four of those same players both to finish unaided and correctly explain an edit-to-reply/ending consequence. It also records original recovery, authored-versus-AI expectations, trust and voluntary continuation without inventing a numerical “fun” pass.

This proposal still needs responsible human review before qualifying observations. The [pinned Notebook protocol](https://github.com/PaperStrange/IndiaGames/blob/f2a90c242350ea1a3d9d9ffdd9cccf9d777a286c/docs/governance/locale-device-evidence-2026-11-06/NOTEBOOK-PROTOCOL.md) in [draft PR #17](https://github.com/PaperStrange/IndiaGames/pull/17) contains the governed extension; it is not adopted by publishing this page. Supplemental language comprehension needs separate reviewed sampling and criteria. Do not split six mixed-language sessions into three validated language cohorts.

Use the [four-game handoff](../../four-game-release-2026-11-14/HUMAN-HANDOFF.md). Official release additionally requires declared physical-device coverage, fluent review of every locale, zero unresolved human-classified critical bugs, effective repository protection and independent exact-build approval. Notebook may remain a labelled development preview while incomplete; it must not delay another qualified game or bypass master staging.

## December 2 interaction repair · TN-18

Rerendering after toolbar and preference actions dropped keyboard focus. Semantic restoration and visible navigation targets preserve continuity through Undo, folios and the gallery. [Source and checks](https://github.com/PaperStrange/IndiaGames/blob/a7382336eb6f749268a71b065e4cf30f0190dbe0/docs/gamejam/interaction-repairs-2026-12-02/README.md). Version 0.2.1 is a development patch; [sprint and publication record](../../interaction-repairs-2026-12-02/README.md). Fresh observation and substantial gameplay selection remain open.

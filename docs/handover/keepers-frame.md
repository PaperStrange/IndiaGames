# Vivid — standalone next-agent handover prompt

## The game rests · January 1, 2027

At the owner's decision of January 1, 2027 no work goes into this game. The owner on the four older games: "yes, apart from that, remove all four from the public link and update the related documents". The dashboard marks the game as resting since that day and gives no link to play it. Version 0.4.0 is the last one. Its files keep their bytes under `development/keepers-frame/0.4.0/`, the source stays on `vivid-2.5d-photo-game`, and no task card changes its status.

**When the owner takes the game up again:** begin with what four people did with 0.4.0, in the section below, and answer the owner's three questions in card G-67 ([`game-design.md`](../knowledge/game-design.md)) before anything is built. Links to play in the older sections describe the site of their own day.

## Four friends of the owner play version 0.4.0 · December 30, 2026

The game is unchanged: development 0.4.0 is current. Four friends of the owner opened it on a phone on the evening of December 30, 2026, among eleven games. The owner wrote: "the same with small hour, too flat to keep going on reading or playing. It promised as a 3D style while n actually not." Asked what they gave up on, two of the four named "The last four games on the phone", of which this is one, one "Nearly most of games" and one "None of them", to which the owner adds "maybe just to be polite".

Evidence class: human session, told by the owner. One session, written down a day later from the friends' messages and from memory, not recorded and not watched by the team. It is the first observation on record of this version by people other than the owner.

**What the notes do not tell:** which of the two stories they opened, how far each came and where they stopped, where they read the promise of 3D, whether the drawn scene or the flat illustration was on, the language, the phone, and how late in the evening it was. The notes name no version; 0.4.0 is the one that the public site offered as current on that day. The words of the game on this point are the label `world3d` in `vivid-2.5d-photo-game/play/src/i18n/ui.js`, "A little world in 3D", above a story once its scene is drawn.

The log stands in [`play-notes.md`](../knowledge/play-notes.md#the-evening-of-30-december-2026), the lessons in cards A-50 ([`art-direction.md`](../knowledge/art-direction.md)), G-61 ([`game-design.md`](../knowledge/game-design.md)) and M-13 ([`market.md`](../knowledge/market.md)).

**Next:** the observation that the next gameplay change waited for has come, and the choice is the owner's. None is made, and no 3D work starts before the jam ("Park 3D until after the jam", the owner, December 28, 2026). Card KF-36 stays `blocked_human`: it also asks for the first action, the language, the device and the reason to stop, which these notes do not hold in full.

## Polish sprint version 0.4.0 · December 20, 2026

Development 0.4.0 holds the polish sprint cards KF-39 to KF-47 and KF-50 (`docs/polish-sprint-2026-12-16/CARDS.md`), KF-48 repaired in part, the Daymark look `keepers-frame-a` for both stories and a Tone.js sound for marks, signals and their outcomes, placements and the room opening, with a mute control in "Reading & motion". KF-48: in headless Chromium with software WebGL the longest frame gap after opening Iona went from 233 and 267 ms to between 50 and 150 ms; `touch-browser` asserts 200 ms and no "GPU stall due to ReadPixels" warning, and the 50 ms target stays open for a physical GPU. KF-49 is open: it waits on a fluent reader's choice of the form of the names Iona and Mara in ja and zh-Hans. Not an official release. KF-38 stays active.

| Item | Identity |
|---|---|
| Source commit | `e23ca570cabd45db3df5ae13aaa86516026b19d3` on `vivid-2.5d-photo-game` |
| Export | `development/keepers-frame/0.4.0/`: 16 files, 1714372 bytes |
| Inventory SHA-256 | `ac4bcb17be5a8c610d17fbd106db9e9236c39f5fa08b6d5c8cb949fee8214d7d` |
| Build manifest | [`docs/polish-sprint-2026-12-16/builds/keepers-frame-0.4.0.json`](../polish-sprint-2026-12-16/builds/keepers-frame-0.4.0.json) |
| Version | `version` in `play/package.json` and both version fields of `play/package-lock.json`; Vite writes it into the badge "Work in progress · 0.4.0", and `scripts/check-build-version.mjs` checks the badge against the package |
| Listening list | `SOUNDS` in `play/src/sounds.js`: for each sound id, the event and what to listen for; `MASTER_DB` (-10) in the same file sets the master volume |
| Look record | `play/docs/LOOK-KF-50.md` |
| New string ids | `ui.room.putDown`, `ui.room.pickFirst`, `ui.room.selected`, `ui.room.already` (Mara catalogs in `play/src/stories/mara/catalogs.js`) and `mute` (`play/src/i18n/ui.js`); `settingsHint` is reworded to name the sounds and the mute control. Every ja and zh-Hans line is an agent draft awaiting a fluent reader |
| Local storage | the mute choice under `vivid:sound` |
| Third-party notices | `third-party-notices.txt` names three 0.186.1, vite 8.3.4 and tone 15.1.22, each with its MIT licence text; the Tone.js text is the `LICENSE.md` of `tone@15.1.22`, byte for byte, and `scripts/check-build-version.mjs` fails a build whose notices lack the licence of the installed `tone` package |

Commands as run, from `vivid-2.5d-photo-game/play` of a checkout of the source commit with Node 22, `CHROMIUM_PATH` set to the Playwright Chromium (`node -e "console.log(require('/opt/node-tools/node_modules/playwright').chromium.executablePath())"`) and `TMPDIR` set to a new folder under `.scratch/`:

```sh
npm ci
npm test
npm run build
node --test scripts/check-build-version.test.mjs
npx vite preview --host 127.0.0.1 --port 8112 --strictPort    # for the first three suites
GAME_URL=http://127.0.0.1:8112/ EVIDENCE_DIR=<new folder> node test/iteration-browser.mjs
GAME_URL=http://127.0.0.1:8112/ EVIDENCE_DIR=<new folder> node test/tableau-browser.mjs
BASE_URL=http://127.0.0.1:8112/ EDGE_EVIDENCE_DIR=<new folder> node test/app-edge-browser.mjs
<EVIDENCE_VARIABLE>=<new folder> node test/<suite>
cp -R dist/. <main checkout>/development/keepers-frame/0.4.0/
python3 scripts/write-build-manifest.py --build development/keepers-frame/0.4.0 --game keepers-frame --version 0.4.0 --source-commit e23ca570cabd45db3df5ae13aaa86516026b19d3 --output docs/polish-sprint-2026-12-16/builds/keepers-frame-0.4.0.json
STAGE_BUILD=<main checkout>/development/keepers-frame/0.4.0 STAGE_EVIDENCE=<new folder> node test/stage-layout-browser.mjs
```

`<suite>` and its variable are `feedback-browser.mjs` (`FEEDBACK_EVIDENCE`), `first-minute-browser.mjs` (`FIRST_MINUTE_EVIDENCE`), `locale-browser.mjs` (`VIVID_QA_ROOT`), `mara-layout-browser.mjs` (`MARA_EVIDENCE`), `stage-layout-browser.mjs` (`STAGE_EVIDENCE`), `touch-browser.mjs` (`TOUCH_EVIDENCE`), `sound-browser.mjs` (`SOUND_EVIDENCE`) and `look-browser.mjs` (`LOOK_EVIDENCE`). `check-build-version.test.mjs` copies `dist/index.html`, so it runs after `npm run build`. The last two commands run in the main checkout; the last one serves the export from `/IndiaGames/development/keepers-frame/0.4.0/`. On the source commit: 77 unit tests and 8 build guards passed; the build badge read 0.4.0 and the notices carry the Tone.js licence; every browser suite passed (iteration 16 observations, tableau 3 cases, app edge 10, feedback 12, first minute 6, locale 13, Mara layout, stage layout 18, touch 20, sound 6, look 391); `stage-layout-browser` also passed its 18 cases on the export served from its sub-path. Evidence class: automated demo QA in Chromium on emulated sizes; no person played, listened or looked.

**Next:** independent review of the export and the pull request that publishes it; after the merge, read the Pages URL back. For people: the owner's ear on the listening list, the owner's eye on the Daymark look and the motion, a fluent reader for the new ja and zh-Hans lines and for KF-49, a person with a screen reader, a physical phone and a physical GPU for KF-48, and KF-36's fresh human observations.

## Current handoff — distinct worlds, December 3

**[Revised visual study](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/keepers-frame/):** atmospheric layered light, with separate Iona and Mara scenes. Six scripted states with draft en/ja/zh-Hans; Vivid includes both stories. This is a study, not a new game version: the playable0.3.1 runtime is unchanged. The earlier two-direction gallery remains immutable.

[Current playable 0.3.1](https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.1/) · [four-world comparison](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/) · [settled scope](../distinct-worlds-2026-12-03/PLAN.md) · [source/build checks](../distinct-worlds-2026-12-03/VERIFICATION.md) · [human result template](../distinct-worlds-2026-12-03/HUMAN-HANDOFF.md). Reviewed branch head: `6b5efe874fcfc09966aa02225a0a009606656032`. Executable source: `22b203de7d708506ad8a94f3ecd3f99795076b99`.

**Next / KF-38 remains active:** Review this distinct material/composition hypothesis, then settle a bounded runtime adoption, revision or rejection with the owner. Keep genuine first-use game observations separate from study navigation and preference. Do not claim runtime integration, physical-device comfort or human approval from the concept checks.

Release still needs all three verified languages, real desktop/phone/tablet evidence and independent human approval through master. No new cohort, release eligibility or replacement launch date is inferred. Earlier entries below are dated history, not the latest build registry.

## Visual state-board milestone · December 3, 2026

The [two-direction study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/keepers-frame/) is a scripted concept, not a new game build. [Source and state mapping](https://github.com/PaperStrange/IndiaGames/blob/04980b79d400add08ba74c718bf700bbe46f39c9/docs/gamejam/ui-art-boards-2026-12-03/README.md) at `04980b79d400add08ba74c718bf700bbe46f39c9`; [publication catalog](../ui-art-boards-2026-12-03/catalog.json) pins all files. The game runtime is unchanged from `dc39de8fa3ba175acc067a4c4e09820eee2f2d03`. Current playable identity remains in the patch checkpoint below.

**KF-38: active.** Composition is delivered; larger direction selection and runtime implementation remain open. Compare the same six states across A/B (Vivid also offers Iona/Mara), with draft en/ja/zh-Hans text. Read the [review guide](../ui-art-boards-2026-12-03/REVIEW-GUIDE.md) before showing the boards to fresh players: the sequence teaches the answer and cannot count as unaided gameplay. Preserve concepts and game captures as separate evidence classes. Next: file current-build observations, choose a bounded slice or retain/reject, then export a new immutable game version after independent review. Existing language/device and human-release gates remain unchanged.

## Earlier UI/art audit and planning checkpoint · December 3, 2026

Read the [game-specific brief](../ui-art-2026-12-03/keepers-frame.md), [execution sequence](../ui-art-2026-12-03/PLAN.md) and [asset catalog](../ui-art-2026-12-03/ASSETS.md) before further design work. At that earlier checkpoint, the source/capture audit was complete; **KF-38 was proposed**, with design boards, selection and runtime work still pending. The composition status above supersedes that planning state. Compare **inhabited dioramas or character-specific working surfaces**. Keep stage labels readable and distinguish aim/send, arrange/rehearse/open and each character’s consequence.

The earlier plan placed alternatives and resource records on this game's owning branch; keep shared plans/catalog indexes on main. Each resource needs an editable source, origin/rights evidence, owner role, derivative/export hash and actual state usage. Distinguish references from shipping assets. Select one bounded visual slice against current observations, then verify all three languages, enlarged/narrow layouts, keyboard/touch, fallback and measured art cost. Publish only a new immutable version after independent review. KF-36 still owns fresh human observations; no appearance, fun, fluent-language, actual-device or official-release approval is inferred from this audit. Current playable identity follows below.

## Current patch checkpoint · December 2, 2026

Mara’s visitor marker could obscure and intercept a placement button at narrow widths. Its labelled annotation and stage layout now leave controls reachable.

- Current development version: **0.3.1**; [play](https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.1/).
- Canonical branch: `vivid-2.5d-photo-game`; runtime source `22b203de7d708506ad8a94f3ecd3f99795076b99`; reviewed source/evidence head `dc39de8fa3ba175acc067a4c4e09820eee2f2d03`.
- Export: 16 files, 1473475 bytes; inventory SHA-256 `7629e49e0bdfe7f80ad6395233bf487d2d4fa6ac0608dc9bb556d9e5a2e36c14`.
- [Source reproduction, commands and checks](https://github.com/PaperStrange/IndiaGames/blob/dc39de8fa3ba175acc067a4c4e09820eee2f2d03/docs/gamejam/interaction-repairs-2026-12-02/README.md) · [portable build manifest](../interaction-repairs-2026-12-02/builds/keepers-frame-0.3.1.json) · [independent review and publication record](../interaction-repairs-2026-12-02/README.md).
- Use the [patch build registry and human handoff](../interaction-repairs-2026-12-02/HUMAN-HANDOFF.md). The previous downloadable packet still identifies older comparison bytes; do not transfer results silently.

Fetch and inspect newer remote changes first. Resume from this checkpoint for current code; use the dated baseline instructions below only when reproducing the previous version. The runtime change is a demonstrated defect repair, not selection of the larger gameplay alternatives. Fresh player observations, fluent en/ja/zh-Hans review, actual devices and independent official approval remain pending. See [PR39](https://github.com/PaperStrange/IndiaGames/pull/39).

## Preserved baseline delivery and research handover

You are continuing **Vivid / Keeper’s Frame**, one game lane in [`PaperStrange/IndiaGames`](https://github.com/PaperStrange/IndiaGames). Read this prompt and the pinned repository evidence before making changes. Do not infer human approval, a deployed route, or current branch state from an earlier success report.

## Ownership and current identity

- Default branch `main`: studio dashboard, versioned development previews, shared handover and release records.
- Canonical game branch: `vivid-2.5d-photo-game`. Keep Vivid source work here or in an isolated review branch/worktree derived from its latest remote tip. Other games have separate owners/branches.
- Source package: `vivid-2.5d-photo-game/play`, technical game ID `keepers-frame`, development version **0.3.0**.
- Tested runtime commit: **`8eb9aa5622f9c0cbd7bbcb18d68546e0ace77b2c`**.
- Reviewed documentation/evidence HEAD: **`41c6835fdb78b5aee17a14b52c0f8724afdf9d73`**. Both commits were pushed normally; their runtime subtree diff is empty.
- Verified public entry (December 2): **https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.0/**. Append `#iona` or `#mara` for an individual story; `?lang=ja#iona`, `?lang=zh-Hans#mara`, and `?flat=1#iona` select a language or flat mode. The dated verification below proves this version was live; recheck the response and visible version before a later iteration.
- Export inventory SHA256: **`7e9455efc12fbf5e8da04a54e5cefe4bb67a7e0ce3d8823e83ef9a7b3f61b7a6`**. There are **16 files / 1,471,860 bytes**.
- Export `index.html` SHA256: **`e1c7dddf13b6e8602bdcdec099142b746fbba983a045a6188aebbb6e2e92ac21`**.
- Historical **0.1.4** candidate remains frozen on `master`, with its existing human gates. Version 0.3.0 is a development experiment, not an approved official release. Do not overwrite any previous candidate or preview version.

First inspect status, existing worktrees and remote changes. Fetch current `main`, `master` and `vivid-2.5d-photo-game`; compare the remote tip with the pinned commits above. Preserve unrelated work and newer commits. Do not force-push, hard-reset a shared checkout or assume the named evidence HEAD is still the latest branch tip. Inspect all applicable `AGENTS.md` instructions before editing.

## What this build actually does

**Iona — A Place for the Promise:** the harbour is a live diagram connected to the story reducer. The player reads route/signal marks, aims the lamp and sends a signal. A wrong western bearing moves the ferry towards the shoals, where it anchors safely; an unrecognised rhythm leaves it holding at a buoy. Re-aiming changes the beam without retroactively changing the previously sent signal or ferry position. Correct signalling brings the ferry home. A clearly labelled earlier-watch recollection shows the lamp repair; it does not move today’s ferry backwards through time. Existing private letter/public dedication decisions, permission history, return placement and old legacy publication truth remain intact.

**Mara — The Unfinished Postcard:** inspect three objects and align the drawings, then arrange the resulting workshop. Select the worktable or tea bench and a destination; occupied positions swap. Rehearse visitor access. A blocked doorway or a stored worktable prevents opening. Changing the plan invalidates the earlier rehearsal. A window worktable prompts chair repair; a window tea bench supports gathering; setting the bench aside permits a larger pram repair. Open the viable rehearsed room, return later, and revise without erasing the story. This replaces the old interpretation-only ending with consequential spatial decisions.

The complete action list and direct diagram buttons express the same semantic events. No required drag, sound, simultaneous input, timer or fine motor precision was added. The live diagram is available with flat illustration, reduced motion and WebGL fallback. English, Japanese and Simplified Chinese share semantic rules and saves; new translations remain drafts.

## Architecture and extension constraints

Read these paths on the canonical game branch (`src/` paths are relative to `vivid-2.5d-photo-game/play`):

- `vivid-2.5d-photo-game/play/src/stories/README.md`: flexible story/cast contract and live stage extension.
- `src/stories/iona/index.js` and `src/stories/iona/stage.js`: Iona rules, saved last signal and pack-authored harbour geometry.
- `src/stories/mara/index.js` and `src/stories/mara/room.js`: furniture rules, visitor outcomes, viability and pack-authored workshop geometry.
- Each pack’s `catalogs.js` and `content.js`: complete-message resources and replaceable cast metadata.
- `src/renderers/tableau.js`: generic presentation adapter, locally authored SVG silhouettes and accessible spatial buttons. It must not infer outcomes or know character names.
- `src/app.js`, `src/runtime/validate.js`, `src/runtime/session.js`: shared input, schema validation and independent story/profile storage.

Both stories now use content revision 2/save version 2. Migration accepts validated version 1 saves. Older Mara endings preserve the prior interpretation without pretending the player already arranged the workshop; they can begin a new arrangement visit. Iona legacy archive saves still acknowledge that the old original letter was published. Damaged/future saves remain protected until explicit recovery; blocked storage allows temporary play. Keep these guarantees, protagonist replacement and locale equivalence when extending mechanics. The historical `src/rules.js`/`src/content.js` are not the shipped story engine.

## Reproduce engineering checks

Use Node≥22.12 (the checked environment and branch CI used Node24.19.0), npm and installed Chromium. Install dependencies with the committed lockfile; never commit `node_modules`, browser profiles or caches. Linux browser harnesses expect Chromium at `/usr/bin/chromium`; most accept `CHROMIUM_PATH`, while `test/tableau-browser.mjs` currently uses that explicit Linux executable path. Adapt only the harness executable configuration when using another machine, recording the change.

From `vivid-2.5d-photo-game/play`:

```sh
npm ci
npm test
npm run build
node --test scripts/check-build-version.test.mjs
```

In a separate terminal, serve the exact built artifact:

```sh
npm run preview
```

Then run visible browser journeys against its normal port:

```sh
GAME_URL=http://127.0.0.1:8112/ npm run test:browser
GAME_URL=http://127.0.0.1:8112/ npm run test:browser:tableau
npm run test:browser:locales
```

The locale harness serves its own exact `dist`, including nested routes. `EVIDENCE_DIR` redirects iteration/tableau evidence; `VIVID_QA_ROOT` redirects locale evidence. Give each attempt a new output directory and preserve failures. Test a changed export again; do not transfer prior-build passes to new bytes. Do not open the Vite source with `file://`, and do not claim a push is necessary to build or play locally.

## Evidence already established

At the pinned runtime, local checks passed **73 unit cases**, **7 version-guard cases**, **16 broad browser observations**, **13 locale/device/storage/fallback cases**, and **3 direct-diagram touch/revision journeys**. Independent QA passed **9 full Iona+Mara journeys** across three locales and desktop/phone/tablet viewport forms, plus **1 direct-stage counterfactual/reload case**. Independent reducer review passed **366 additional migration checkpoints**. These are automated engineering observations, not participant evidence.

Dedicated Vivid branch CI passed on the exact runtime: https://github.com/PaperStrange/IndiaGames/actions/runs/46812746738. It checks locked install, rules, localized build and invalid-version guards; it does not run the browser journeys or qualify physical devices.

Failures and corrections matter:

- First Japanese 390px workshop captures showed destination/furniture labels overlapping. Target-size assertions alone missed it. Separate rows, a taller stage and direct spatial touch journeys fixed and rechecked this.
- Old test assertions expected the interpretation-only ending and save version 1. They were replaced with actual layout/rehearsal/opening, migration and revision assertions; malformed and impossible states remain rejected.
- Incomplete offline dependency cache and sandbox socket/subprocess denials were environment failures. Locked online installation and appropriately scoped execution succeeded; TLS was not disabled.
- A review of main integration found dotted version image filenames rejected by the dashboard’s strict image validator. The coordinator renamed hub assets with hyphens. It also separated current development feedback links from historical frozen-candidate study packets. These were hub corrections, not runtime changes.

Authoritative game-branch evidence, relative to repository root:

- `docs/gamejam/redesign-2026-12-02/README.md` — design, actual sequence, criticism and limits.
- `docs/gamejam/redesign-2026-12-02/QA.md` — independent checks, CI and screenshot provenance.
- `docs/gamejam/redesign-2026-12-02/export-inventory.json` — every exported file hash, runtime identity and inventory digest.
- `docs/gamejam/redesign-2026-12-02/HUMAN-PLAY-RECORD.md` — blank private-session template.
- `docs/gamejam/redesign-2026-12-02/evidence/vivid-harbour.png` — actual exported harbour capture.
- `docs/gamejam/redesign-2026-12-02/evidence/vivid-workshop.png` — actual exported workshop capture.

Find shared coordination on `main` under `docs/redesign-2026-12-02/`, `docs/games/keepers-frame/`, `data/source-manifest.json` and `data/hub-presentation.json`. Preserve dated earlier records. PR34 was reviewed and closed without merge; its suggestions are hypotheses, not accepted research facts.

## Next design work and human handoff

Do not add more prose, daily retention features or extra characters merely to expand scope. First inspect new feedback and personally exercise the current visible UI, distinguishing engineering play from a fresh participant’s experience. Plan the next bounded change before implementing it.

The three original product questions remain hypotheses:

1. **Why play?** Changing a small person’s world may make care tangible. Observe whether a player states a reason to help, forms an intention and wants another turn.
2. **How differentiate?** The signal/recollection/private-memory sequence and movable/rehearsed workshop should require different judgments. Observe actual differences in play, not only distinct story prose.
3. **What distinctive experience?** A portrait/place responds visibly and remembers the player’s consequential intervention. Ask what changed, what they would revise and what the returning world remembers. Do not infer attachment or retention from completion.

The owner cited *What Remains of Edith Finch* as a narrative-method reference. Keep mechanics tied to character intent and the flexible cast/story packs; distinguish firsthand play, criticism and design inference when using that reference.

Remaining questions include whether Mara’s alignment prelude is still too mechanical, whether the live diagrams feel like inhabited worlds rather than abstract boxes, whether visible failures support discovery without instructions giving away the answer, and whether Iona’s timeline/privacy decisions remain clear. Test these through recorded journeys and criticism from player, designer, artist/narrative, operator, accessibility and localization perspectives.

For human sessions, collect a consented anonymous participant code, exact URL/version/hash, locale, actual device/model, OS/browser/version, input, prior familiarity and assistance. Record expectation → action → visible consequence → reaction, including confusion, abandonment and reload. Keep raw participant data private. Do not seed solved saves or coach before recording an unprompted attempt. Separate Iona and Mara evidence. Fluent review for en/ja/zh-Hans and physical desktop web/phone/tablet checks remain outstanding; automation does not fill these cells.

## Sync, publication and release boundaries

Commit coherent Vivid source/test/documentation changes, push at reviewable milestones and verify the remote SHA. Notify the main integrator of the exact runtime SHA, evidence HEAD, full export inventory, failed/passed checks and selected genuine screenshots. Use a new version for changed published bytes. Update the per-game main TODO and dashboard through the coordinator; do not overwrite another agent’s lane or copy source into a frozen candidate.

`master` is the human playtest staging branch. Official promotion to `main` requires the repository’s exact-build human protocol and independent human approval. All three languages are required for a released game; incomplete games defer. Preserve the existing separate Iona/Mara cohort requirements and do not adopt unmerged draft policy through game content or metadata. November 20 has passed; do not claim a retroactive launch or invent an approved new date.

Allowance may be unavailable to an agent. Say so rather than guessing. If a visible allowance meter or the user reports remaining allowance below 5%, stop new work at a safe boundary, save completed work, unfinished checks, branch/commit state, remote verification and exact restart commands, then wait.

## Shared policy and publication record

Read the current default-main [release policy](../RELEASE-POLICY.md), [development delivery record](../redesign-2026-12-02/README.md) and [human handoff](../redesign-2026-12-02/HUMAN-HANDOFF.md). [PR #17](https://github.com/PaperStrange/IndiaGames/pull/17) remains a draft, not adopted policy. This prompt and public development availability do not waive human criteria or adopt that draft. Effective main protection was still absent in the December 2 API readback; administrative release preparation remains open.

### Actual public verification · December 2, 2026

PR35 was independently reviewed at `2fcdcd50270fbbddaf22e787433c11fa42634650`, merged as main `4b68132d32920edeab8216298d87b6e844036aaa` and deployed successfully. **9 public gameplay cases passed for this game**, with no page/network errors, using the actual HTTPS entry above. All three locales and desktop/phone/tablet viewport/input groups were exercised; Vivid’s nine cases each cover both stories. The entire four-game publication passed 51 cases and 61 deployed-file hash comparisons, including the preserved Notebook 0.1.0 preview.

[This game's public result](../redesign-2026-12-02/evidence/public-vivid-pr35.json) · [Publication identity and independent review](../redesign-2026-12-02/PUBLICATION.md). These are scripted known-route observations, not unaided human play, fluent-language approval or physical-device certification. Local screenshot paths in raw reports identify retained diagnostics; do not assume those paths exist in a fresh checkout. Public source captures and inventories remain linked above. The final progress-only dashboard readback is recorded in its delivery PR; gameplay bytes are unchanged.

Continue with the unfinished work in this prompt. Before changing code, fetch the remote, inspect newer commits and confirm the actual hosted version; do not overwrite published version bytes. Preserve all human gates and open research questions.

## Next milestone / TBD · authorized December 2, 2026

The owner approved starting the [evidence-led next iteration](../next-iteration-2026-12-02/PLAN.md). The previous public development delivery is complete; the next question is **different actions and understandable consequences for each character**.

1. Prepare 3–5 fresh formative sessions for this game (independent pairs for Small Hours). This is a qualitative planning range, not booked sessions, a success threshold or a release cohort. Use the existing human handoff/session form; begin with the first available result rather than waiting for thirty recruits.
2. Run targeted agent competitor investigations and critique through player, systems/narrative, art/interaction/accessibility and operator perspectives. Record actual journeys, assistance, failures, repairs and stopping. Preserve contrary evidence; agent play cannot establish unaided human comprehension, fun or retention.
3. Evaluate alternatives around **action-driven narrative; varied character verbs; visible consequences while preserving flexible story/cast packs**. Choose one substantial improvement from evidence; selection and exact acceptance checks remain **TBD**. A reproducible technical defect can support a bounded fix before recruitment. Do not start speculative gameplay changes merely to fill the wait.
4. Implement the selected change on this canonical branch, independently review and test it, then publish a new immutable development version with updated dashboard and handover. Retain the current public build for comparison.
5. Collect fluent English/Japanese/Simplified Chinese review and actual desktop/phone/tablet observations in parallel. Participants, accepted owners, dates, results and a new launch date remain **TBD**; no human qualification is implied. Official release still follows master staging, applicable human criteria and independent approval.

Observe the first meaningful action, the player's goal in their own words, predicted versus observed consequences, confusion/help, recovery and voluntary continue/stop reasons. Keep agent observations, owner-confirmed historical human evidence and fresh current-build sessions distinct. This section authorizes the investigation and preparation phase now; it does not preselect the redesign or waive release gates.

The [first-session packet](../next-iteration-2026-12-02/session-pack/README.md), [short owner handover list](../next-iteration-2026-12-02/session-pack/OWNER-TODO.md) and [downloadable templates](../next-iteration-2026-12-02/human-session-pack.zip) are prepared for this phase. All appointments and coverage cells remain unbooked/unobserved. Use the relevant game card and exact build; one partial record is useful.

### Investigation checkpoint · December 2, 2026

The authorized investigation and formative-packet preparation are now complete. Latest research tip on this game's canonical branch: **`223e1da1eb087946f0a53bf8583027bb2312e916`**, containing documentation/captures only above the earlier tested source. The implementation/build identities recorded earlier in this prompt remain the comparison artifact; current gameplay bytes are unchanged. Fetch newer remote changes before continuing.

[Research and observed journey](https://github.com/PaperStrange/IndiaGames/blob/223e1da1eb087946f0a53bf8583027bb2312e916/docs/gamejam/next-iteration-2026-12-02/README.md) · [Competing alternatives and falsifiers](https://github.com/PaperStrange/IndiaGames/blob/223e1da1eb087946f0a53bf8583027bb2312e916/docs/gamejam/next-iteration-2026-12-02/DESIGN-OPTIONS.md) · [Game-specific observation guide](https://github.com/PaperStrange/IndiaGames/blob/223e1da1eb087946f0a53bf8583027bb2312e916/docs/gamejam/next-iteration-2026-12-02/HUMAN-OBSERVATION.md) · [Independent admission](../next-iteration-2026-12-02/evidence/keepers-frame-admission.json).

**Observed:** One assisted rescue reached credits and restart. Character traits and changed object roles carried the causal chain; help and small-target/input failures remained visible. These are assisted agent observations of byte-pinned official files played locally after browser access failures; they do not establish live-service behavior, human enjoyment or delayed return.

**Next investigation / TBD:** Observe existing Iona/Mara intentions first. Compare visitor rehearsal, deliberate signal composition or an authored repair only if the specific current-build problem is observed. No gameplay change is selected. Use the first available fresh formative record to choose a bounded change, retain, or stop. `KF-35` is complete; `KF-36` remains unbooked and requires actual people. All three release languages, actual devices and independent official approval remain required.

# Small Hours — standalone next-agent handover

## The game rests · January 1, 2027

At the owner's decision of January 1, 2027 no work goes into this game. The owner on the four older games: "yes, apart from that, remove all four from the public link and update the related documents". The dashboard marks the game as resting since that day and gives no link to play it. Version 0.4.0 is the last one. Its files keep their bytes under `development/small-hours/0.4.0/`, the source stays on `memorable-moments-game`, and no task card changes its status.

**When the owner takes the game up again:** begin with what four people did with 0.4.0, in the section below, and answer the owner's three questions in card G-67 ([`game-design.md`](../knowledge/game-design.md)) before anything is built. Links to play in the older sections describe the site of their own day.

## Four friends of the owner play version 0.4.0 · December 30, 2026

The game is unchanged: development 0.4.0 is current. Four friends of the owner, two pairs, opened it on a phone on the evening of December 30, 2026, among eleven games. The owner wrote: "two pairs both found it same with a note app rather than a game and much flat in experience with no more memorable item". Asked what they gave up on, two of the four named "The last four games on the phone", of which this is one, one "Nearly most of games" and one "None of them", to which the owner adds "maybe just to be polite".

Evidence class: human session, told by the owner. One session, written down a day later from the friends' messages and from memory, not recorded and not watched by the team. It is the first observation on record of this version by people other than the owner.

**What the notes do not tell:** how far each pair came and where it stopped, whether two people held the one phone, which role each had, the language, the phone, and how late in the evening it was. The notes name no version; 0.4.0 is the one that the public site offered as current on that day.

The log stands in [`play-notes.md`](../knowledge/play-notes.md#the-evening-of-30-december-2026), the lessons in cards G-61 ([`game-design.md`](../knowledge/game-design.md)), A-51 ([`art-direction.md`](../knowledge/art-direction.md)) and M-13 ([`market.md`](../knowledge/market.md)).

**Next:** the observation that the next gameplay change waited for has come, and the choice is the owner's. None is made. Card SH-29 stays `blocked_human`: it also asks for the first action, the language, the device and the reason to stop, which these notes do not hold in full.

## A proposed card for the next version · December 28, 2026

The game is unchanged: development 0.4.0 is current. Card SH-46 ([`tasks.json`](../games/small-hours/tasks.json)) is proposed: in the next version the text that a screen reader speaks for the picture of the opening screen, `hero.art` in `memorable-moments-game/play/messages.js`, names what the look Shadow Screen draws, in English, Japanese and Simplified Chinese.

## Polish sprint version 0.4.0 · December 20, 2026

Development 0.4.0 holds the fourteen polish sprint cards SH-32 to SH-45 (`docs/polish-sprint-2026-12-16/CARDS.md`), the Shadow Screen look `small-hours-c` and a quiet Tone.js sound for each action, with a mute control on every screen. Not an official release.

| Item | Identity |
|---|---|
| Source commit | `a41c0b1221fe8c30934fccea9e63d277d86ba2a6` on `memorable-moments-game` |
| Export | `development/small-hours/0.4.0/`: 15 files, 503448 bytes |
| Inventory SHA-256 | `ca16e9474aa52e737ccba653c845f48ad721628d655d43345266ae7dbcc243e1` |
| Build manifest | [`docs/polish-sprint-2026-12-16/builds/small-hours-0.4.0.json`](../polish-sprint-2026-12-16/builds/small-hours-0.4.0.json) |
| Version | `GAME_VERSION` in `play/content.js`, the meta `game-version` of `play/index.html` and the heading of `play/README.md`; the footer of every screen shows it |
| Listening list | `memorable-moments-game/play/sounds.js`: for each event, what it should sound like and what to listen for |
| Local storage | `small-hours.locale.v1` and `small-hours.sound.v1` |

Commands as run, from `memorable-moments-game/` with Node 22, `PLAYWRIGHT_PATH=/opt/node-tools/node_modules/playwright`, `CHROMIUM_PATH` set to the Playwright Chromium, `python3 -m http.server 8119` in `memorable-moments-game/` and `python3 -m http.server 8118` in `play/`:

```sh
npm test
PLAY_URL=http://127.0.0.1:8119/play/ EVIDENCE_DIR=<new folder> node tests/<suite>.mjs
PLAY_URL=http://127.0.0.1:8118/ NESTED_PLAY_URL=http://127.0.0.1:8119/play/ EVIDENCE_DIR=<new folder> node tests/timer-browser.mjs
node scripts/development-export.mjs --repo <checkout> --commit a41c0b1221fe8c30934fccea9e63d277d86ba2a6 --output <main checkout>/development/small-hours/0.4.0
python3 scripts/write-build-manifest.py --build development/small-hours/0.4.0 --game small-hours --version 0.4.0 --source-commit a41c0b1221fe8c30934fccea9e63d277d86ba2a6 --output docs/polish-sprint-2026-12-16/builds/small-hours-0.4.0.json
```

`<suite>` is each of `browser`, `locales-browser`, `svg-export-browser`, `workshop-browser`, `first-minute-browser`, `touch-browser`, `feedback-browser`, `words-browser`, `sound-browser` and `look-browser`. On the source commit: 29 unit tests passed; every browser suite passed (`browser` three times, 33 checks each; `timer-browser` 9; `locales-browser` 236; `svg-export-browser` 30; `workshop-browser` 339; `first-minute-browser` 108; `touch-browser` 21; `feedback-browser` 60; `words-browser` 162; `sound-browser` 51; `look-browser` 1000). `words-browser`, `browser` and `sound-browser` also passed on the export served from `/IndiaGames/development/small-hours/0.4.0/`. Evidence class: automated demo QA in Chromium on emulated sizes.

**Next:** independent review of the export and the pull request that publishes it; after the merge, read the Pages URL back. For people: the owner's ear on the listening list, the owner's eye on the look and the motion, a fluent reader for the new ja and zh-Hans lines, a person with a screen reader, a physical phone, and SH-29's fresh human observations.

## Current handoff — distinct worlds, December 3

**[Revised visual study](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/small-hours/):** bright white, coral/blue paired paper constructions. Six scripted states with draft en/ja/zh-Hans; Vivid includes both stories. This is a study, not a new game version: the playable0.3.1 runtime is unchanged. The earlier two-direction gallery remains immutable.

[Current playable 0.3.1](https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.1/) · [four-world comparison](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/) · [settled scope](../distinct-worlds-2026-12-03/PLAN.md) · [source/build checks](../distinct-worlds-2026-12-03/VERIFICATION.md) · [human result template](../distinct-worlds-2026-12-03/HUMAN-HANDOFF.md). Reviewed branch head: `b6f55ad92f01241e5b9bba8f5246d1f49823c7b5`. Executable source: `9e8f4cabd04535ceaa0369ac15098ea852cc0123`.

**Next / SH-31 remains active:** Review this distinct material/composition hypothesis, then settle a bounded runtime adoption, revision or rejection with the owner. Keep genuine first-use game observations separate from study navigation and preference. Do not claim runtime integration, physical-device comfort or human approval from the concept checks.

Release still needs all three verified languages, real desktop/phone/tablet evidence and independent human approval through master. No new cohort, release eligibility or replacement launch date is inferred. Earlier entries below are dated history, not the latest build registry.

## Visual state-board milestone · December 3, 2026

The [two-direction study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/small-hours/) is a scripted concept, not a new game build. [Source and state mapping](https://github.com/PaperStrange/IndiaGames/blob/2bee2304d27bad0daeb80bcb86582ad7ebbfdcfa/docs/gamejam/ui-art-boards-2026-12-03/README.md) at `2bee2304d27bad0daeb80bcb86582ad7ebbfdcfa`; [publication catalog](../ui-art-boards-2026-12-03/catalog.json) pins all files. The game runtime is unchanged from `86be3df4f1a1f436329dd0b07c22aa7e2707eb8a`. Current playable identity remains in the patch checkpoint below.

**SH-31: active.** Composition is delivered; larger direction selection and runtime implementation remain open. Compare the same six states across A/B (Vivid also offers Iona/Mara), with draft en/ja/zh-Hans text. Read the [review guide](../ui-art-boards-2026-12-03/REVIEW-GUIDE.md) before showing the boards to fresh players: the sequence teaches the answer and cannot count as unaided gameplay. Preserve concepts and game captures as separate evidence classes. Next: file current-build observations, choose a bounded slice or retain/reject, then export a new immutable game version after independent review. Existing language/device and human-release gates remain unchanged.

## Earlier UI/art audit and planning checkpoint · December 3, 2026

Read the [game-specific brief](../ui-art-2026-12-03/small-hours.md), [execution sequence](../ui-art-2026-12-03/PLAN.md) and [asset catalog](../ui-art-2026-12-03/ASSETS.md) before further design work. At that earlier checkpoint, the source/capture audit was complete; **SH-31 was proposed**, with design boards, selection and runtime work still pending. The composition status above supersedes that planning state. Compare **paired paper construction or miniature exhibit**. Preserve both contributions through test, revision and the shared keepsake.

The earlier plan placed alternatives and resource records on this game's owning branch; keep shared plans/catalog indexes on main. Each resource needs an editable source, origin/rights evidence, owner role, derivative/export hash and actual state usage. Distinguish references from shipping assets. Select one bounded visual slice against current observations, then verify all three languages, enlarged/narrow layouts, keyboard/touch, fallback and measured art cost. Publish only a new immutable version after independent review. SH-29 still owns fresh human observations; no appearance, fun, fluent-language, actual-device or official-release approval is inferred from this audit. Current playable identity follows below.

## Current patch checkpoint · December 2, 2026

A rare synthetic clipboard input could create an SVG that an XML parser rejected. Serialization now removes XML-invalid code points while preserving valid Unicode and the visible writing.

- Current development version: **0.3.1**; [play](https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.1/).
- Canonical branch: `memorable-moments-game`; runtime source `9e8f4cabd04535ceaa0369ac15098ea852cc0123`; reviewed source/evidence head `86be3df4f1a1f436329dd0b07c22aa7e2707eb8a`.
- Export: 12 files, 132643 bytes; inventory SHA-256 `1a7390606e524c2e08f707fd9b24cb07d34f48c1a954323e52726ca16c90337b`.
- [Source reproduction, commands and checks](https://github.com/PaperStrange/IndiaGames/blob/86be3df4f1a1f436329dd0b07c22aa7e2707eb8a/docs/gamejam/interaction-repairs-2026-12-02/README.md) · [portable build manifest](../interaction-repairs-2026-12-02/builds/small-hours-0.3.1.json) · [independent review and publication record](../interaction-repairs-2026-12-02/README.md).
- Use the [patch build registry and human handoff](../interaction-repairs-2026-12-02/HUMAN-HANDOFF.md). The previous downloadable packet still identifies older comparison bytes; do not transfer results silently.

Fetch and inspect newer remote changes first. Resume from this checkpoint for current code; use the dated baseline instructions below only when reproducing the previous version. The runtime change is a demonstrated defect repair, not selection of the larger gameplay alternatives. Fresh player observations, fluent en/ja/zh-Hans review, actual devices and independent official approval remain pending. See [PR39](https://github.com/PaperStrange/IndiaGames/pull/39).

## Preserved baseline delivery and research handover

You are continuing **Small Hours / Memorable Moments** in `PaperStrange/IndiaGames`. Work from the repository and the evidence linked here; no previous chat or machine state is required. First inspect the current remote, read repository instructions, and present a bounded iteration plan before implementing new gameplay. Preserve other agents' work and do not force-push, delete branches or overwrite immutable evidence.

## Exact baseline and ownership

| Item | Pinned identity |
|---|---|
| Repository | https://github.com/PaperStrange/IndiaGames |
| Canonical game branch | `memorable-moments-game` |
| Game source | `memorable-moments-game/play/` |
| Public preview route | https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.0/ |
| Development version | `0.3.0`; not an official release |
| Runtime source commit | `02f78b80c6760922a7738530fd309aecfc03238b` |
| Reviewed evidence/test HEAD | `c84f3c0e9d5644536bac3f2bdce416db73dd8d16` |
| Export contract | Exactly 12 flat public files, 132240 bytes |
| Export inventory SHA-256 | `68891e51915049c5ac2cd13c2ddd2a14aae1e6a31dd89ebc04e8b996e5168395` |
| Selected capture | `docs/gamejam/redesign-2026-12-02/evidence/small-hours-workshop.png`; SHA-256 `c82fd492f5658117bdf5211690c317e5e18582f4622c60f8e34f089a4cd3e0bc` |
| Frozen original study ZIP | `docs/gamejam/milestone-2026-10-27/small-hours-baseline.zip`; SHA-256 `64ebb3bdfd69b4a643a06817cc023754e94fc114c5a812fae6fb111af1ad2fd2` |

The evidence/test HEAD changes no files under `memorable-moments-game/play/` relative to the runtime SHA. It adds reviewed documentation, the selected independent screenshot and a stronger touch-input observer. The canonical branch was pushed by fast-forward; verify its current remote tip before continuing because later work may exist.

Authoritative records, pinned to the evidence commit:

- [Design, evidence, human handoff and restart record](https://github.com/PaperStrange/IndiaGames/blob/c84f3c0e9d5644536bac3f2bdce416db73dd8d16/docs/gamejam/redesign-2026-12-02/README.md)
- [Per-file export inventory and verification summary](https://github.com/PaperStrange/IndiaGames/blob/c84f3c0e9d5644536bac3f2bdce416db73dd8d16/docs/gamejam/redesign-2026-12-02/evidence/verification-summary.json)
- [Touch-input negative controls and correction](https://github.com/PaperStrange/IndiaGames/blob/c84f3c0e9d5644536bac3f2bdce416db73dd8d16/docs/gamejam/redesign-2026-12-02/evidence/touch-input-controls.json)
- [Preserved competitor synthesis](https://github.com/PaperStrange/IndiaGames/blob/main/docs/competitor-learning-2026-11-25/SYNTHESIS.md)
- [PR #34, reviewed and closed without merge](https://github.com/PaperStrange/IndiaGames/pull/34)

The preview route belongs to `main`/GitHub Pages. Inspect the latest dashboard's public verification record and visit the actual URL; local nested-mount success is not by itself public deployment proof. The dated publication addendum below records that hosted evidence. Do not overwrite an already-published version's bytes for a new iteration.

## Product and implemented loop

This is a short, private, **local pass-and-play** browser toy for two people sharing one screen. No account, network room, remote partner, AI partner, camera or runtime dependency is supplied.

A chooses a scene and contributes a real or imagined object. B adds another, then moves it above, beside or below A's object. The pair tests an authored consequence, revises either object/arrangement, and agrees on an invention. They can act it out together, add one optional memory each, and explicitly download a keepsake. The optional private choice/prediction/reveal route comes after the first shared construction. Revising the final invention preserves both memory lines.

The existing scenes remain: pocket museum (lantern/bridge/lift), impossible postcard (signal/ferry/harbour), and pocket weather (canopy/windbreak/cradle). Their visible geometry, route and next activity vary. All three use the same placement grammar; do not overstate them as three independently validated interaction systems.

**Behavior is selected by the scene and spatial relationship. Arbitrary object names affect labels and result prose, not material physics or semantic interpretation.** Both contributions are real authored input, but one operator can supply both. The complete solo rehearsal is correctly labelled and deliberately not punished with an incomplete card. Automation does not establish two-person cooperation, intimacy or enjoyment.

Hypotheses to investigate: players might enjoy transforming another person's mundane object into a shared invention; a very short browser setup and a reversible joint decision may differentiate it; a keepsake that points to their actual decision may feel worth retaining. None is a proven market-exclusive experience or retention result. No daily streak/return mechanic was added.

## Structure and invariants

- `state.js`: contribution, placement, test and agreement rules; immutable transitions; escaped/grapheme-aware SVG.
- `views.js`: scene stage, forms, courtesy curtains and keepsake; semantic IDs stay stable across locales.
- `game.js`: delegated visible controls, keyboard/pointer/touch, composition lifecycle, download and memory-only session.
- `messages.js`, `locales.js`, `locale-catalog.json`: complete EN/JA/zh-Hans catalogs. Japanese/Chinese copy is draft until fluent review.
- `content.js`: existing scene definitions. `countdown.js`: independent optional timer. `style.css`: responsive normal-document layout.
- `scripts/development-export.mjs`: strict 12-file committed-blob export. `verify-development-export.mjs`: two independent inventories and real HTTP root/nested checks.
- `tests/`: pure rules/export/locale/timer tests, optional-flow browser suite, locale/SVG suite and workshop journeys. Keep test tools out of the shipped public directory.

Objects are intentionally shared, capped at 40 grapheme clusters; memories at 120. Active IME composition must neither truncate nor submit. Private predictions never enter the SVG. Courtesy curtains are not secure storage. Only the language preference enters localStorage; writing/choices/objects are memory-only. Reload/End & forget clears the session. Revisions must invalidate a stale tested arrangement without discarding existing memories. Downloads need explicit agreement; never auto-upload player writing.

## Reproduce from a clean environment

Use an isolated checkout/worktree after inspecting existing worktrees and local edits. Fetch and compare the current remote; never reset a newer branch to this handover. For a standalone baseline reproduction, a separate clone is sufficient:

```sh
git clone --branch memorable-moments-game https://github.com/PaperStrange/IndiaGames.git indiagames-small-hours
cd indiagames-small-hours
git checkout --detach c84f3c0e9d5644536bac3f2bdce416db73dd8d16
cd memorable-moments-game
npm test
```

Requirements: the game package declares Node 18+, but the pinned Playwright 1.62.1 tooling requires Node 20+; use Node 24 for this complete verification setup (the recorded version). Python 3 and an installed Chromium are also needed. The recorded browser was Chromium 151.0.7922.173; a newly installed managed browser may differ, so record the actual version. Use user-owned tooling; no runtime dependencies or global installation is necessary. Set `PLAYWRIGHT_PATH` to that tooling's `node_modules/playwright` and `CHROMIUM_PATH` to the real installed executable. If using Playwright's managed browser, obtain its path with `chromium.executablePath()` from that tooling and set the environment variable. Preserve browser installation, TLS or network failures; do not disable certificate verification.

One portable Bash setup for separate, user-owned browser tooling is:

```sh
small_hours_tools="$(mktemp -d)"
npm install --prefix "$small_hours_tools" playwright@1.62.1
export PLAYWRIGHT_PATH="$small_hours_tools/node_modules/playwright"
"$small_hours_tools/node_modules/.bin/playwright" install chromium
export CHROMIUM_PATH="$(node -e 'process.stdout.write(require(process.env.PLAYWRIGHT_PATH).chromium.executablePath())')"
```

Use a compatible installed browser instead when one is already available. If browser installation or system libraries are unavailable, retain the failed check and follow the environment's documented setup; do not invent a pass or silently weaken TLS/sandbox policy.

From the repository root, serve **only** the public directory:

```sh
python3 -m http.server 8111 --bind 127.0.0.1 --directory memorable-moments-game/play
```

Open `http://127.0.0.1:8111/`. Do not use `file://` or expose private study records. From the game directory, point `PLAY_URL` at that URL and `EVIDENCE_DIR` at a **new external directory**, then run `npm run test:workshop`, `npm run test:locales` or `npm run test:browser` as appropriate. Do not reuse evidence directories.

For exact committed-byte reproduction:

```sh
npm run verify:development -- --repo /absolute/path/to/indiagames-small-hours --commit 02f78b80c6760922a7738530fd309aecfc03238b --output /new/external/evidence-directory
npm run export:development -- --repo /absolute/path/to/indiagames-small-hours --commit 02f78b80c6760922a7738530fd309aecfc03238b --output /new/external/export-directory
```

The source commit pins runtime bytes; runners come from the reviewed checkout. The updated workshop observer has 339 checks; the original full exact suite recorded 333 before the additional touch observer. Record runner hashes instead of silently treating those counts as the same run. A managed sandbox may require network/browser process capability even for local tests. The initial `spawnSync git EPERM` was environmental: the unchanged export tests passed with the normal capability. Do not weaken fail-closed export rules to hide it.

Visible control path for independent checks: `start-pair` / `start-solo` → `start-scene` → `#object-name` and `contribute` (or `example-object`) → `ready-build-b` → second object and `contribute` → drag/tap `.drop-spot[data-position=over|beside|under]` or focus `#moving-object` and press arrow keys → `test-invention` → `seal-invention` → `write` → `ready-write-a` / `seal-line` → `ready-write-b` / `seal-line` → `download`. `revise-invention` works from the activity or final card; `edit-object[data-person=0|1]` edits either input. `start-mystery` is optional.

## Recorded results, failures and boundaries

- 27 pure/unit/export checks passed.
- Immutable runtime: root and nested mounts each passed 33 optional-flow,236 locale/SVG and333 workshop checks. Three timer cases/nine checks passed, including actual 45-second expiry. Two independent export inventories and served-file hashes matched.
- Added paced-touch workshop observer passed 9 journeys/339 checks against unchanged runtime. It paces motion itself 40ms between moves with normal timestamps, then uses the first subsequent native tap with no post-release delay or retry.
- Independent preview matrix passed 12/12: nine paired-role simulations over three locales and three viewport classes, plus three phone solo rehearsals. Another reviewer passed 63 checks over three locales for gates, privacy, synthetic IME/cancel, long mixed-script/emoji input, revision and actual SVG geometry.
- Real defects found and corrected: narrow stage intrinsic-width overflow, extended keepsake overflow/rotation, and final traveler/seed paths hidden behind labels. Their original failed attempts were retained.
- **Do not report a repaired gameplay touch bug.** The first rapid-CDP gesture observer consumed a subsequent tap even on a static plain button with no game code. Coherent timestamps and paced real motion passed the original build. The tentative production change was discarded. This is an observer/browser emulation finding, with negative-control evidence retained.
- No source-branch GitHub Actions workflows exist, so branch CI is not configured. Do not label it green. Main publication checks are separate.
- No physical-device, real OS IME, fluent translation, distinct-human pair, enjoyment, retention or official release approval was established by this automation.

## Next plan and human handoff

1. Verify the hosted exact version and review new issues/human submissions before deciding a change. Preserve the old runtime and study ZIP. Criticize evidence separately as player, systems/narrative designer, art/interaction designer and operator.
2. Observe fresh actual pairs now; do not wait for a large recruitment cohort before formative design learning. Note first purposeful action, the player's reason in their own words, who initiates/changes/vetoes, whether the consequence is understood, whether they revise and whether they freely want to retain or replay. Offer a genuine stop. One person enacting both roles cannot close these questions.
3. Test whether the arbitrary names feel like mere decoration. If so, plan a bounded comparison in which A chooses an explicit object affordance and B must transform it, or compare a different shared construction. Do not claim NLP/physics or add accounts, daily prompts or decorative buttons as a substitute for this evidence. Preserve easy recovery and nonpunitive rehearsal.
4. Get fluent EN/JA/zh-Hans review and actual desktop-web/phone/tablet input, layout, orientation, IME and SVG-opening observations. All three languages are mandatory for each officially released game; incomplete games defer.
5. For each human result, retain exact URL/version/source SHA, locale, date, pseudonymous participant roles, actual hardware/OS/browser, original actions, assistance, stop point, issues/reproduction and optional consented artifacts. Separate raw observations from interpretation and separate pair sessions from rehearsal. Do not silently rewrite historical provenance.
6. Update this game's branch and main dashboard through the coordinated team. Human game release remains `master` staging → manual human playtest against the current approved criteria → explicit approval → official `main` version/release-note link. Development preview publication does not bypass those gates. November20 has passed; do not invent a new release deadline or denominator.

The owner's allowance rule persists: if a visible Codex allowance drops below 5%, stop new work at a safe boundary, checkpoint completed work/unfinished checks/exact restart steps and wait. If allowance is not visible, say so rather than infer it. The last agent could not see allowance.

## Shared policy and publication record

Read the current default-main [release policy](../RELEASE-POLICY.md), [development delivery record](../redesign-2026-12-02/README.md) and [human handoff](../redesign-2026-12-02/HUMAN-HANDOFF.md). [PR #17](https://github.com/PaperStrange/IndiaGames/pull/17) remains a draft, not adopted policy. This prompt and public development availability do not waive human criteria or adopt that draft. Effective main protection was still absent in the December 2 API readback; administrative release preparation remains open.

### Actual public verification · December 2, 2026

PR35 was independently reviewed at `2fcdcd50270fbbddaf22e787433c11fa42634650`, merged as main `4b68132d32920edeab8216298d87b6e844036aaa` and deployed successfully. **12 public gameplay cases passed for this game**, with no page/network errors, using the actual HTTPS entry above. All three locales and desktop/phone/tablet viewport/input groups were exercised; Vivid’s nine cases each cover both stories. The entire four-game publication passed 51 cases and 61 deployed-file hash comparisons, including the preserved Notebook 0.1.0 preview.

[This game's public result](../redesign-2026-12-02/evidence/public-small-hours-pr35.json) · [Publication identity and independent review](../redesign-2026-12-02/PUBLICATION.md). These are scripted known-route observations, not unaided human play, fluent-language approval or physical-device certification. Local screenshot paths in raw reports identify retained diagnostics; do not assume those paths exist in a fresh checkout. Public source captures and inventories remain linked above. The final progress-only dashboard readback is recorded in its delivery PR; gameplay bytes are unchanged.

Continue with the unfinished work in this prompt. Before changing code, fetch the remote, inspect newer commits and confirm the actual hosted version; do not overwrite published version bytes. Preserve all human gates and open research questions.

## Next milestone / TBD · authorized December 2, 2026

The owner approved starting the [evidence-led next iteration](../next-iteration-2026-12-02/PLAN.md). The previous public development delivery is complete; the next question is **shared authorship and a keepsake worth retaining**.

1. Prepare 3–5 fresh formative sessions for this game (independent pairs for Small Hours). This is a qualitative planning range, not booked sessions, a success threshold or a release cohort. Use the existing human handoff/session form; begin with the first available result rather than waiting for thirty recruits.
2. Run targeted agent competitor investigations and critique through player, systems/narrative, art/interaction/accessibility and operator perspectives. Record actual journeys, assistance, failures, repairs and stopping. Preserve contrary evidence; agent play cannot establish unaided human comprehension, fun or retention.
3. Evaluate alternatives around **joint spatial transformation; distinct contributions; a keepsake that preserves the shared outcome**. Choose one substantial improvement from evidence; selection and exact acceptance checks remain **TBD**. A reproducible technical defect can support a bounded fix before recruitment. Do not start speculative gameplay changes merely to fill the wait.
4. Implement the selected change on this canonical branch, independently review and test it, then publish a new immutable development version with updated dashboard and handover. Retain the current public build for comparison.
5. Collect fluent English/Japanese/Simplified Chinese review and actual desktop/phone/tablet observations in parallel. Participants, accepted owners, dates, results and a new launch date remain **TBD**; no human qualification is implied. Official release still follows master staging, applicable human criteria and independent approval.

Observe the first meaningful action, the player's goal in their own words, predicted versus observed consequences, confusion/help, recovery and voluntary continue/stop reasons. Keep agent observations, owner-confirmed historical human evidence and fresh current-build sessions distinct. This section authorizes the investigation and preparation phase now; it does not preselect the redesign or waive release gates.

The [first-session packet](../next-iteration-2026-12-02/session-pack/README.md), [short owner handover list](../next-iteration-2026-12-02/session-pack/OWNER-TODO.md) and [downloadable templates](../next-iteration-2026-12-02/human-session-pack.zip) are prepared for this phase. All appointments and coverage cells remain unbooked/unobserved. Use the relevant game card and exact build; one partial record is useful.

### Investigation checkpoint · December 2, 2026

The authorized investigation and formative-packet preparation are now complete. Latest research tip on this game's canonical branch: **`a75bce911bb6d02cf948ef8b3912a2c8ab82f832`**, containing documentation/captures only above the earlier tested source. The implementation/build identities recorded earlier in this prompt remain the comparison artifact; current gameplay bytes are unchanged. Fetch newer remote changes before continuing.

[Research and observed journey](https://github.com/PaperStrange/IndiaGames/blob/a75bce911bb6d02cf948ef8b3912a2c8ab82f832/docs/gamejam/next-iteration-2026-12-02/README.md) · [Competing alternatives and falsifiers](https://github.com/PaperStrange/IndiaGames/blob/a75bce911bb6d02cf948ef8b3912a2c8ab82f832/docs/gamejam/next-iteration-2026-12-02/DECISION.md) · [Game-specific observation guide](https://github.com/PaperStrange/IndiaGames/blob/a75bce911bb6d02cf948ef8b3912a2c8ab82f832/docs/gamejam/next-iteration-2026-12-02/PAIR-OBSERVATION.md) · [Independent admission](../next-iteration-2026-12-02/evidence/small-hours-admission.json).

**Observed:** A second gesture changed the composite while the earlier contour stayed recognizable. Undo and a generated picture do not establish another person’s authorship or a wish to keep it. These are assisted agent observations of byte-pinned official files played locally after browser access failures; they do not establish live-service behavior, human enjoyment or delayed return.

**Next investigation / TBD:** Observe unchanged 0.3.0 first; optional post-stop name-versus-position prediction probe. Artifact history, explicit properties and shared geometry remain alternatives. No gameplay change is selected. Use the first available fresh formative record to choose a bounded change, retain, or stop. `SH-28` is complete; `SH-29` remains unbooked and requires actual people. All three release languages, actual devices and independent official approval remain required.

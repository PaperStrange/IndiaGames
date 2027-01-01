# Agent handover prompt — The Thirteenth Bell

## The game rests · January 1, 2027

At the owner's decision of January 1, 2027 no work goes into this game. The owner on the four older games: "yes, apart from that, remove all four from the public link and update the related documents". The dashboard marks the game as resting since that day and gives no link to play it. Version 0.5.0 is the last one. Its files keep their bytes under `development/thirteenth-bell/0.5.0/`, the source stays on `the-thirteenth-bell`, and no task card changes its status.

**When the owner takes the game up again:** begin with what four people did with 0.5.0, in the section below, and answer the owner's three questions in card G-67 ([`game-design.md`](../knowledge/game-design.md)) before anything is built. Links to play in the older sections describe the site of their own day.

## Four friends of the owner play version 0.5.0 · December 30, 2026

The game is unchanged: development 0.5.0 is current. Four friends of the owner opened it on a phone on the evening of December 30, 2026, among eleven games. The owner wrote: "the original and contrast both got a bad feedback on the map illustration while the story was fun for some of them. The interaction with reading materials and button choice were not attractive enough to keep all four finishing the story though". Asked what they gave up on, two of the four named "The last four games on the phone", of which this is one, one "Nearly most of games" and one "None of them", to which the owner adds "maybe just to be polite".

Evidence class: human session, told by the owner. One session, written down a day later from the friends' messages and from memory, not recorded and not watched by the team. It is the first observation on record of this version by people other than the owner. The team reads "the original and contrast" as the two views Original and Contrast.

**What the notes do not tell:** for whom the story was fun, whether one of the four finished it, where the others stopped, what was bad about the map (its drawing, its size on the phone or its use), the language, the phone, and how late in the evening it was. The notes name no version; 0.5.0 is the one that the public site offered as current on that day, and the site also links 0.4.0.

The log stands in [`play-notes.md`](../knowledge/play-notes.md#the-evening-of-30-december-2026), the lessons in cards A-49 ([`art-direction.md`](../knowledge/art-direction.md)), G-61 ([`game-design.md`](../knowledge/game-design.md)) and M-13 ([`market.md`](../knowledge/market.md)).

**Next:** the observation that the next gameplay change waited for has come, and the choice is the owner's. None is made. Card TB-28 stays `blocked_human`: it also asks for the first action, the language, the device and the reason to stop, which these notes do not hold in full.

## Polish sprint version 0.5.0 · December 20, 2026

Development 0.5.0 holds the sixteen polish sprint cards TB-31 to TB-46 (`docs/polish-sprint-2026-12-16/CARDS.md`), the Leaded Glass look `thirteenth-bell-b` for Contrast (Original keeps its present look) and a Tone.js sound for each commitment, bell, catastrophe and wake, with a mute control on the map and the start dialog. Not an official release. TB-30 stays active.

| Item | Identity |
|---|---|
| Source commit | `9e87e1299eb0e198e573dc6abe67213244133e62` on `the-thirteenth-bell` |
| Export | `development/thirteenth-bell/0.5.0/`: 2 files (`index.html`, `locale-catalog.json`), 715581 bytes |
| Inventory SHA-256 | `54eac3b3c50759a4c2cb2093f93794a8a8d64bc32f9a7691ef36b62c8d39cff8` |
| Third-party licence | Tone.js 15.1.22, MIT: `build.mjs` writes `js/vendor/tone-LICENSE.md` (the `LICENSE.md` of `tone@15.1.22`, byte for byte) into an HTML comment of `index.html` beside the inlined library; `tests/check_reproducible.py` fails a build that lacks it |
| Build manifest | [`docs/polish-sprint-2026-12-16/builds/thirteenth-bell-0.5.0.json`](../polish-sprint-2026-12-16/builds/thirteenth-bell-0.5.0.json) |
| Version | the meta `game-version` of `index.html` (`0.5.0-development`) and the label "Development 0.5.0" (key in `js/messages.js`, ja and zh-Hans in `js/ui-locales.js`); `tests/words-browser.mjs` checks both in three languages |
| Listening list | `SOUNDS` in `js/sounds.js`: for each event, what it should sound like and what to listen for |
| Look record | `docs/LOOK-TB-46.md` on `the-thirteenth-bell` |
| Local storage | `thirteenth-bell.locale` and `thirteenth-bell.sound` |

Commands as run, from the repository root of a `the-thirteenth-bell` checkout with Node 22, `PLAYWRIGHT_MODULE=/opt/node-tools/node_modules/playwright`, `CHROME_BIN` set to the Playwright Chromium, and a short `TMPDIR` under `.scratch/`:

```sh
node --test tests/*.test.cjs
python3 tests/check_static.py
python3 -B -m unittest discover -s tests -p 'test_reproducible.py'
python3 tests/check_reproducible.py --source-sha <commit> --report <new folder>/bell-build-inventory.json
<EVIDENCE_VARIABLE>=<new folder> node tests/<suite>
python3 -m http.server 8113 --bind 127.0.0.1    # in the game folder, for browser_journey.cjs
BELL_EVIDENCE_DIR=<new folder> node tests/browser_journey.cjs
node build.mjs
BELL_EVIDENCE_DIR=<new folder> node tests/square-journey.cjs
python3 tests/smoke_cdp.py
rm -r dist
node build.mjs --output <main checkout>/development/thirteenth-bell/0.5.0/index.html
python3 scripts/write-build-manifest.py --build development/thirteenth-bell/0.5.0 --game thirteenth-bell --version 0.5.0 --source-commit 9e87e1299eb0e198e573dc6abe67213244133e62 --output docs/polish-sprint-2026-12-16/builds/thirteenth-bell-0.5.0.json
```

`<suite>` is each of `feedback-browser.mjs`, `first-minute-browser.mjs`, `look-browser.mjs`, `sound-browser.mjs`, `touch-browser.mjs`, `words-browser.mjs`, `keyboard-journey.cjs`, `localized-journey.cjs` and `presentation-journey.cjs`; each names its evidence variable in its first lines. `square-journey.cjs` and `smoke_cdp.py` read `dist/`, so `node build.mjs` runs before them; `check_reproducible.py` expects no `dist/`. The last two commands run in the main checkout. On the source commit: 35 unit tests passed; the static checks, 13 inventory tests and the reproducible inventory passed; every browser suite passed (feedback 17 cases, first minute 33, look 73, sound 3, touch 18, words 12, keyboard 6 journeys, localized 3, presentation 6, browser journey, Square 17, smoke green). `keyboard-journey.cjs` also passed with `BELL_URL` on the export served from `/IndiaGames/development/thirteenth-bell/0.5.0/`, every request inside that folder. Evidence class: automated demo QA in Chromium on emulated sizes.

**Next:** independent review of the export and the pull request that publishes it; after the merge, read the Pages URL back. For people: the owner's ear on the listening list, the owner's eye on the look and the motion, a fluent reader for the new ja and zh-Hans lines, a physical phone, and TB-30's fresh human observations.

## Current handoff — distinct worlds, December 3

**Playable Contrast 0.4.0 development:** an illustrated ultramarine town and event-driven causal motion. The town and immediate stake come first; optional planning detail is disclosed progressively. Drafts are free, commitment costs remain visible, and receipt motion follows actual outcomes. Original remains available, with the documented reduced-motion repair; older0.3.1 stays immutable.

[Current playable 0.4.0](https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.4.0/?mode=contrast) · [four-world comparison](https://paperstrange.github.io/IndiaGames/design-studies/visual-identity-2026-12-03/) · [settled scope](../distinct-worlds-2026-12-03/PLAN.md) · [source/build checks](../distinct-worlds-2026-12-03/VERIFICATION.md) · [human result template](../distinct-worlds-2026-12-03/HUMAN-HANDOFF.md). Reviewed branch head: `12cd2a24bb659ec49a81920ae64e2a7915c5f426`. Executable source: `d6fb104a956d532084b74015e9b9e06316af1f7d`.

**Next / TB-30 remains active:** Observe an uncoached first visit and natural return before showing the solution. Distinguish current state, free plan, town report, eyewitness memory, prepared-but-pending borrowing and resolved outcome. Record physical-device/fluent review separately. Keep or revise the new presentation from those observations; do not mark the wider human-dependent art card complete.

Release still needs all three verified languages, real desktop/phone/tablet evidence and independent human approval through master. No new cohort, release eligibility or replacement launch date is inferred. Earlier entries below are dated history, not the latest build registry.

## Visual state-board milestone · December 3, 2026

The [two-direction study](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/thirteenth-bell/) is a scripted concept, not a new game build. [Source and state mapping](https://github.com/PaperStrange/IndiaGames/blob/8cfde431c74ab8882336f80e915f5883c52a5360/docs/gamejam/ui-art-boards-2026-12-03/README.md) at `8cfde431c74ab8882336f80e915f5883c52a5360`; [publication catalog](../ui-art-boards-2026-12-03/catalog.json) pins all files. The game runtime is unchanged from `5f05eb7a9d07803c0773b9531359f17d924552e2`. Current playable identity remains in the patch checkpoint below.

**TB-30: active.** Composition is delivered; larger direction selection and runtime implementation remain open. Compare the same six states across A/B (Vivid also offers Iona/Mara), with draft en/ja/zh-Hans text. Read the [review guide](../ui-art-boards-2026-12-03/REVIEW-GUIDE.md) before showing the boards to fresh players: the sequence teaches the answer and cannot count as unaided gameplay. Preserve concepts and game captures as separate evidence classes. Next: file current-build observations, choose a bounded slice or retain/reject, then export a new immutable game version after independent review. Existing language/device and human-release gates remain unchanged.

## Earlier UI/art audit and planning checkpoint · December 3, 2026

Read the [game-specific brief](../ui-art-2026-12-03/thirteenth-bell.md), [execution sequence](../ui-art-2026-12-03/PLAN.md) and [asset catalog](../ui-art-2026-12-03/ASSETS.md) before further design work. At that earlier checkpoint, the source/capture audit was complete; **TB-30 was proposed**, with design boards, selection and runtime work still pending. The composition status above supersedes that planning state. Compare **town instrument or witnessed crossing**. Make planned costs, remembered causes and changed states readable without spoiling unwitnessed results.

The earlier plan placed alternatives and resource records on this game's owning branch; keep shared plans/catalog indexes on main. Each resource needs an editable source, origin/rights evidence, owner role, derivative/export hash and actual state usage. Distinguish references from shipping assets. Select one bounded visual slice against current observations, then verify all three languages, enlarged/narrow layouts, keyboard/touch, fallback and measured art cost. Publish only a new immutable version after independent review. TB-28 still owns fresh human observations; no appearance, fun, fluent-language, actual-device or official-release approval is inferred from this audit. Current playable identity follows below.

## Current patch checkpoint · December 2, 2026

Original lost keyboard focus after an action or left it on a hidden Continue control. Results and ordinary map returns now receive logical focus.

- Current development version: **0.3.1**; [play](https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.1/?mode=contrast).
- Canonical branch: `the-thirteenth-bell`; runtime source `5f05eb7a9d07803c0773b9531359f17d924552e2`; reviewed source/evidence head `5f05eb7a9d07803c0773b9531359f17d924552e2`.
- Export: 2 files, 309280 bytes; inventory SHA-256 `9131d10bf945bf3945f4d952f5fd6aa9ab5e2c4c772248241a6b0390495a6045`.
- [Source reproduction, commands and checks](https://github.com/PaperStrange/IndiaGames/blob/5f05eb7a9d07803c0773b9531359f17d924552e2/docs/gamejam/interaction-repairs-2026-12-02/README.md) · [portable build manifest](../interaction-repairs-2026-12-02/builds/thirteenth-bell-0.3.1.json) · [independent review and publication record](../interaction-repairs-2026-12-02/README.md).
- Use the [patch build registry and human handoff](../interaction-repairs-2026-12-02/HUMAN-HANDOFF.md). The previous downloadable packet still identifies older comparison bytes; do not transfer results silently.

Fetch and inspect newer remote changes first. Resume from this checkpoint for current code; use the dated baseline instructions below only when reproducing the previous version. The runtime change is a demonstrated defect repair, not selection of the larger gameplay alternatives. Fresh player observations, fluent en/ja/zh-Hans review, actual devices and independent official approval remain pending. See [PR39](https://github.com/PaperStrange/IndiaGames/pull/39).

## Preserved baseline delivery and research handover

You are continuing **The Thirteenth Bell**, one of four browser-game development previews in `PaperStrange/IndiaGames`. Work on the canonical **`the-thirteenth-bell`** branch. The repository's default **`main`** branch owns the public dashboard and development-preview hosting. **`master`** is the human playtest/release-candidate branch. Keep one game per source branch; do not merge another game's source into Bell.

Repository: https://github.com/PaperStrange/IndiaGames

Public development entry: **https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.0/?mode=contrast**. Append `&lang=en`, `&lang=ja` or `&lang=zh-Hans`. Without `mode=contrast`, the entry retains Original; `?mode=original&lang=ja` is also explicit. The final main-branch publication/HTTPS verification addendum supplied with this prompt is authoritative for hosted status. A planned URL alone is not deployment evidence.

## Establish the exact starting point

| Identity | Value |
|---|---|
| Tested runtime | `35a44619be7c0bc3df304bdf08de9d2c1788c74f` |
| Evidence/source branch HEAD at handoff | `83e62fc417b6263660374ec3dded7a73a69c648e` |
| Difference above runtime | Documentation and evidence only; runtime bytes unchanged |
| Development version | `0.3.0-development`; public directory `0.3.0` |
| Export `index.html` | 308848 bytes; SHA256 `62487e813a4afd5ef2750ea7527446d291e3fe9072bcb8f543248b92693cbd3b` |
| Export `locale-catalog.json` | SHA256 `577e3e0827c16557aa0fdf93101b33013fc973d992f94692853d0a28e25fbbda` |
| Dashboard screenshot | `docs/gamejam/redesign-2026-12-02/evidence/bell-map.png`; SHA256 `c148109cd4353dd7cdec4a84beb1374832104c7792f0d6d4be49798e258a3633` |

Both commits were pushed and the remote branch was confirmed at the evidence HEAD. GitHub Bell engineering checks passed for the [runtime](https://github.com/PaperStrange/IndiaGames/actions/runs/46812580080) and [evidence HEAD](https://github.com/PaperStrange/IndiaGames/actions/runs/46812718362). Inspect newer remote commits before deciding these identities are still latest. Preserve user edits; never reset, delete a worktree or force-push merely to match this prompt.

## What changed, and what already existed

The owner's complaints were unclear purpose, a flat narrative loop and ordinary interaction. PR34 was critically reviewed and closed **without merging**; do not reopen/merge it as an implementation shortcut.

The earlier Bell runtime already contained a meaningful re-encounter: personally witnessing the Dawn→Noon blocked crossing in Bell Square earns a clue, and a later Dawn unlocks `prepare-mina-route`. Preparing the side passage changes Mina's destination to the sheltered well. Reports and arriving late do not earn the clue. PR34's assertion that repeated events changed only text was therefore inaccurate for this mechanic. Preserve it and its normal, borrowed, interrupted and late-arrival distinctions.

Version 0.3 adds:

- An immediate personal stake in Mina's crate of redflowers, a Dawn district shortcut, and a witness → remember → intervene trail. A successful intervention remains acknowledged across later loops.
- Freely revisable **Contrast action drafts**. Choosing another action, cancelling a borrowed minute or leaving a district costs nothing before commitment.
- Local clock, Fracture and Momentum-cost projection. A single commit button applies the cost and opens the existing consequence batch directly; it replaces the former intermediate commitment receipt, so total click count does not increase.
- Clear prepared-but-unresolved guidance: after borrowed preparation, take an ordinary visit to ring Noon; Mina has not crossed yet. The already-used Square shortcut is hidden.
- Complete implementation strings in English, Japanese and Simplified Chinese. These are translation drafts, not fluent-human approval.
- Explicit `?mode=contrast` entry. Original behavior and all existing district choices remain. Frozen 0.1.0 and the historical Contrast study reference were not changed.

The pure `js/visit-plan.js` helper projects costs only. It never awards clues, forecasts or outcomes. `js/square-event.js` owns the existing causal event; `js/actions.js` owns semantic action IDs, explicit costs and inventory contracts. `js/engine.js` owns UI drafts, commitment, chronology and the trail. Narrative/world data remains in `js/data.js`; locale contracts live in `js/messages.js`, `js/ui-locales.js`, `js/story-locales.js` and `js/i18n.js`. Keep game identity independent of translated display labels.

## Read these source-branch records first

- `README.md`
- `docs/gamejam/redesign-2026-12-02/README.md`
- `docs/gamejam/redesign-2026-12-02/verification.json`
- `docs/gamejam/redesign-2026-12-02/evidence/build-inventory.json`
- `docs/gamejam/redesign-2026-12-02/evidence/square-journey.json`
- `docs/gamejam/redesign-2026-12-02/evidence/locale-journeys.json`
- `docs/gamejam/redesign-2026-12-02/evidence/independent-matrix.json`
- `docs/gamejam/redesign-2026-12-02/evidence/capture-provenance.json`
- Existing human-release criteria under `docs/gamejam/launch-2026-11-20/` and the main-branch release governance.

The main-branch `docs/competitor-learning-2026-11-25/SYNTHESIS.md` separates observations, hypotheses and unsupported market claims. Consult the archived competitor-playing records rather than interpreting automated route completion as player motivation.

## Actual verification and its limits

The exact runtime passed 35 Node rule/build/locale contracts, 13 Python inventory contracts, static syntax/assets and reproducible build checks, 17 local visible-control Square scenarios, and complete Original plus Contrast ending/restart journeys in all three locales. A separate QA agent passed **18/18** combinations: both modes × three locales × desktop/phone/tablet viewport emulation, using genuine Tab/Enter navigation, pointer input and taps. Export inventories remained unchanged. Current-build page, console and request errors were zero. Screenshots were taken from visible play, without game-state injection or composed mockups.

Retain these qualifications:

- Tests are known-route automated Chromium journeys; touch and hardware sizes are emulated. They are not human-pair studies, fresh-player observation, physical-device evidence, screen-reader certification, fluent-language approval or proof of enjoyment.
- Long phone scrolling remains a design tradeoff to investigate. Automated elapsed times are not human timing evidence.
- The immutable historical reference has an optional Google Fonts certificate failure in this environment; fallback fonts render it. This does not describe the self-contained current export.
- An early browser launch failed before gameplay because execution permissions were insufficient. A scoped-permission retry ran successfully.
- Visual inspection found that the old Square test server served SVG as `application/octet-stream`; its fixture now uses `image/svg+xml`. The portable export already rendered correctly.
- One replay correctly invalidated itself because source changed while it ran. It is not final evidence. The frozen `35a4461` rerun passed with unchanged source/artifact inventories.
- Independent review found and fixed the stale “new action ready” guidance after borrowed route preparation. The final runtime, all final reports and hosted artifact identity include that fix.

## Reproduce without depending on a prior local workspace

Use an existing suitable checkout/worktree when available. Otherwise:

```sh
git clone https://github.com/PaperStrange/IndiaGames.git IndiaGames
cd IndiaGames
git fetch --prune origin
git switch the-thirteenth-bell
git status --short
git log -5 --oneline
```

Only fast-forward a clean branch after inspecting remote changes. CI uses Node **24.19.0** and Python **3.12.14**. Run from the Bell repository root:

```sh
node --test tests/*.test.cjs
python3 tests/check_static.py
python3 -B -m unittest discover -s tests -p 'test_reproducible.py' -v
mkdir -p tests/.tmp
python3 tests/check_reproducible.py --report "tests/.tmp/build-inventory-$(date -u +%Y%m%dT%H%M%SZ).json"
node build.mjs
```

The static check deliberately detects an existing stale `dist/` file rather than replacing it. Regenerate deliberately with `node build.mjs`. Export review bytes to a new directory, never silently replace an already published version:

```sh
node build.mjs --output ../bell-review-export/index.html
```

Keep both `index.html` and its emitted `locale-catalog.json`. The export contains inline JavaScript/CSS and the embedded town map, and requires no external fonts.

The independent environment used Playwright 1.62.1 and system Chromium 151. A downloaded browser may have a different version; record it rather than claiming an exact environment match. For browser checks, reuse an installed Playwright/Chromium if available; otherwise install local ignored tools:

```sh
npm install --prefix tests/.tmp/browser-tools --no-save playwright@1.62.1
tests/.tmp/browser-tools/node_modules/.bin/playwright install chromium
export PLAYWRIGHT_MODULE="$PWD/tests/.tmp/browser-tools/node_modules/playwright"
export CHROME_BIN="$(node -e 'process.stdout.write(require(process.env.PLAYWRIGHT_MODULE).chromium.executablePath())')"
node tests/square-journey.cjs
node tests/localized-journey.cjs
```

The suites start their own HTTP servers. Never treat `file://` opening as equivalent to hosted gameplay. If the managed environment blocks process launch or local browser networking, follow its runtime guidance and request only the needed scope; do not disable TLS validation. Freeze source during inventory-bound runs, preserve failures, and rerun affected checks after a real change.

A useful visible route: start Contrast → Bell Square at Dawn → choose an ordinary plan → commit → continue → complete two further visits → choose one bond and object at midnight → confirm → revisit Bell Square at next Dawn → prepare the side passage → commit → continue. Mina should reach the well. Repeat with a reserved borrowed minute: she remains pending at Dawn until an ordinary visit rings Noon. Forecasts are optional throughout.

## Next iteration priorities

1. Observe a fresh player before teaching the route. Can they explain whom they want to help, why and when a plan becomes a committed cost? Record assistance and actual stopping points.
2. Observe the second encounter. Do they notice the earned new action and attribute Mina's changed destination to the route, rather than to a forecast or flower sorting? Keep contrary evidence.
3. Compare the cognitive benefit of the plan preview with its scrolling/reading cost on phones. Any simplification must preserve explicit commitment, cancellation, native-button keyboard/touch paths and truthful catastrophe/borrowing feedback.
4. Test voluntary continuation after saving Mina. Does the remaining route/song/lens expedition offer a new intention, or feel like a checklist? Do not add daily retention features or changing borrowing prices based on one-shot sessions.
5. Obtain fluent English/Japanese/Simplified Chinese meaning-and-tone review and actual desktop/phone/tablet hardware results for the exact next candidate. Rendering success is insufficient.

## Synchronization, dashboard and release boundaries

Keep game implementation on `the-thirteenth-bell`, main dashboard/hosting on `main`, and human-tested candidate staging on `master`. Fetch before working, inspect all dirty worktrees, preserve unrelated edits, commit small coherent checkpoints and push normally at safe boundaries. Use a new versioned development directory for changed published bytes. Update dashboard version, source SHA, build hashes, current playable URL and screenshot provenance together; verify the real HTTPS entry, meaningful interaction and recovery after deployment.

The previous November 20 target has passed. Do not invent a replacement date or turn development-preview publication into an official release. Official release still requires **all three languages**, human approval on the exact build, and declared physical desktop/phone/tablet testing; defer incomplete games. Agent code review and browser automation cannot substitute for these human gates.

The owner requested a safe checkpoint if Codex allowance falls below 5%. If allowance is not visible, say so rather than assuming it. At a safe stop, save completed work, current SHAs, export identities, failures, unfinished checks and exact restart steps, sync authorized work, then wait for the owner.

## Shared policy and publication record

Read the current default-main [release policy](../RELEASE-POLICY.md), [development delivery record](../redesign-2026-12-02/README.md) and [human handoff](../redesign-2026-12-02/HUMAN-HANDOFF.md). [PR #17](https://github.com/PaperStrange/IndiaGames/pull/17) remains a draft, not adopted policy. This prompt and public development availability do not waive human criteria or adopt that draft. Effective main protection was still absent in the December 2 API readback; administrative release preparation remains open.

### Actual public verification · December 2, 2026

PR35 was independently reviewed at `2fcdcd50270fbbddaf22e787433c11fa42634650`, merged as main `4b68132d32920edeab8216298d87b6e844036aaa` and deployed successfully. **18 public gameplay cases passed for this game**, with no page/network errors, using the actual HTTPS entry above. All three locales and desktop/phone/tablet viewport/input groups were exercised; Vivid’s nine cases each cover both stories. The entire four-game publication passed 51 cases and 61 deployed-file hash comparisons, including the preserved Notebook 0.1.0 preview.

[This game's public result](../redesign-2026-12-02/evidence/public-bell-pr35.json) · [Publication identity and independent review](../redesign-2026-12-02/PUBLICATION.md). These are scripted known-route observations, not unaided human play, fluent-language approval or physical-device certification. Local screenshot paths in raw reports identify retained diagnostics; do not assume those paths exist in a fresh checkout. Public source captures and inventories remain linked above. The final progress-only dashboard readback is recorded in its delivery PR; gameplay bytes are unchanged.

Continue with the unfinished work in this prompt. Before changing code, fetch the remote, inspect newer commits and confirm the actual hosted version; do not overwrite published version bytes. Preserve all human gates and open research questions.

## Next milestone / TBD · authorized December 2, 2026

The owner approved starting the [evidence-led next iteration](../next-iteration-2026-12-02/PLAN.md). The previous public development delivery is complete; the next question is **unaided causal learning and deliberate planning**.

1. Prepare 3–5 fresh formative sessions for this game (independent pairs for Small Hours). This is a qualitative planning range, not booked sessions, a success threshold or a release cohort. Use the existing human handoff/session form; begin with the first available result rather than waiting for thirty recruits.
2. Run targeted agent competitor investigations and critique through player, systems/narrative, art/interaction/accessibility and operator perspectives. Record actual journeys, assistance, failures, repairs and stopping. Preserve contrary evidence; agent play cannot establish unaided human comprehension, fun or retention.
3. Evaluate alternatives around **readable remembered causes; revisable meaningful costs; less phone scrolling while retaining Original**. Choose one substantial improvement from evidence; selection and exact acceptance checks remain **TBD**. A reproducible technical defect can support a bounded fix before recruitment. Do not start speculative gameplay changes merely to fill the wait.
4. Implement the selected change on this canonical branch, independently review and test it, then publish a new immutable development version with updated dashboard and handover. Retain the current public build for comparison.
5. Collect fluent English/Japanese/Simplified Chinese review and actual desktop/phone/tablet observations in parallel. Participants, accepted owners, dates, results and a new launch date remain **TBD**; no human qualification is implied. Official release still follows master staging, applicable human criteria and independent approval.

Observe the first meaningful action, the player's goal in their own words, predicted versus observed consequences, confusion/help, recovery and voluntary continue/stop reasons. Keep agent observations, owner-confirmed historical human evidence and fresh current-build sessions distinct. This section authorizes the investigation and preparation phase now; it does not preselect the redesign or waive release gates.

The [first-session packet](../next-iteration-2026-12-02/session-pack/README.md), [short owner handover list](../next-iteration-2026-12-02/session-pack/OWNER-TODO.md) and [downloadable templates](../next-iteration-2026-12-02/human-session-pack.zip) are prepared for this phase. All appointments and coverage cells remain unbooked/unobserved. Use the relevant game card and exact build; one partial record is useful.

### Investigation checkpoint · December 2, 2026

The authorized investigation and formative-packet preparation are now complete. Latest research tip on this game's canonical branch: **`868bcfbd939a24740b2817e6da46138bcfc6884f`**, containing documentation/captures only above the earlier tested source. The implementation/build identities recorded earlier in this prompt remain the comparison artifact; current gameplay bytes are unchanged. Fetch newer remote changes before continuing.

[Research and observed journey](https://github.com/PaperStrange/IndiaGames/blob/868bcfbd939a24740b2817e6da46138bcfc6884f/docs/gamejam/next-iteration-2026-12-02/README.md) · [Competing alternatives and falsifiers](https://github.com/PaperStrange/IndiaGames/blob/868bcfbd939a24740b2817e6da46138bcfc6884f/docs/gamejam/next-iteration-2026-12-02/DECISION.md) · [Game-specific observation guide](https://github.com/PaperStrange/IndiaGames/blob/868bcfbd939a24740b2817e6da46138bcfc6884f/docs/gamejam/next-iteration-2026-12-02/HUMAN-TASKS.md) · [Independent admission](../next-iteration-2026-12-02/evidence/thirteenth-bell-admission.json).

**Observed:** The agent revised an incorrect cost interpretation, took a weaker route, returned to the same enemy and completed a first spell kill. The October edition is unpinned; its observed confusion and actor attribution remain intact. These are assisted agent observations of byte-pinned official files played locally after browser access failures; they do not establish live-service behavior, human enjoyment or delayed return.

**Next investigation / TBD:** Conditionally compare a compact arrangement of the existing selected action, cost and commit controls. Preserve costs, cancellation, remembered causes and Original. No gameplay change is selected. Use the first available fresh formative record to choose a bounded change, retain, or stop. `TB-27` is complete; `TB-28` remains unbooked and requires actual people. All three release languages, actual devices and independent official approval remain required.

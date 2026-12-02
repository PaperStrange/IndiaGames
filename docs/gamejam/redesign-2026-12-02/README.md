# Vivid 0.3.0 · responsive worlds

Status: development source and local engineering verification; publication is owned by main. Official release remains gated on human evidence for the exact build, all three languages and physical desktop/phone/tablet coverage. Frozen 0.1.4 remains unchanged. November 20 is a missed historical target, not a launch claimed by this document.

## What changed and why

| Player complaint | Concrete intervention | Still unproved |
| --- | --- | --- |
| “What do I do, and why?” | Iona’s diagram shows a stranded ferry, two readable marks, the lamp and home quay. Marks and bearings can be operated directly. Mara’s opening states the task: bring the waiting room back into use. | Whether an unprompted player understands the goal and forms an intention. |
| Character stories feel like the same reading loop | Iona communicates with a ferry, handles private memory and repairs a lamp in an earlier watch. Mara inspects objects then builds and rehearses a room arrangement with different feasible uses. | Whether both stories feel distinct and worth finishing. |
| Ordinary interaction, weak consequence | Wrong signal consequences persist separately from the next aim. Mara furniture moves change a visible visitor path and repair/gathering activity; blocked access can be corrected, saved and revised. | Whether this causal legibility creates care rather than merely solves a diagram. |

PR34 supplied a useful hypothesis about causal feedback. Its claim that 0.2.0 required a remote push before play was incorrect: the locked local build and existing 16 browser journeys completed before editing. Its retention proposal is not evidence for daily tasks; no daily loop, analytics or account system was added. No agent test is presented as human enjoyment research.

## Actual player-facing sequence

| Story | First action | Experiment and recovery | Lasting consequence |
| --- | --- | --- | --- |
| Iona | Start; read the route mark and signal plate in the harbour diagram (lean/inspect controls remain). | Aim west and signal: ferry anchors near shoals. Aim east: only the beam changes until a new signal. Wrong rhythm holds at the buoy. Correct call brings it home. | Recollection’s lamp repair is clearly years earlier. Private letter or public dedication remains truthful and is placed on return. |
| Mara | Start; inspect the three objects and align the drawings. | Select a piece then a destination, or use equivalent keyboard controls. Rehearse: a blocked doorway stops the visitor. Move furniture, rehearse again, then open. Occupied positions swap. | A window worktable prompts chair repair; a window tea bench supports gathering; putting the bench aside leaves space for a pram repair. Reopen/revise and reload keep the chosen layout. |

There is no timer, sound requirement, score pressure or forced drag. Direct diagram buttons and the complete list of controls express the same reducer events.

Read the [exact-build QA and capture provenance](QA.md).

## Engineering observations and honest limits

- Baseline 0.2.0: local build and16 existing Chromium journeys passed, including independent saves, keyboard/touch, blocked storage, corrupt/future saves and WebGL fallback. Baseline Mara ended with prose after an interpretation; its workbench stayed static.
- Initial redesign: state tests failed because tests still assumed the old ending and save version. Those journeys were updated to exercise the actual new opening conditions; meaningful collision, rehearsal, revision, migration and signal-history cases were added.
- Visual failure caught: the first 390px Japanese workshop screenshot overlapped destination and furniture labels. Merely checking target dimensions did not catch this. The room now has separate rows; direct spatial taps and screenshots verify the corrected arrangement in all three locales.
- Environment failures retained locally: offline package cache was incomplete; scoped online locked install succeeded. Default sandbox denied local server sockets and guard-fixture subprocesses; scoped network-enabled execution succeeded. These were not product failures.
- Validation: 73 unit cases, 7 version-guard cases, 6 localized packs / 87 representative views, 16 broad browser observations, 13 locale/device/storage/fallback cases, and a new 3-locale direct spatial/revision journey. Final QA report/commit identifies the exact export; do not transfer an older pass to changed bytes.
- Chromium emulation is not physical-device testing. New Japanese and Simplified Chinese prose is draft translation, not fluent approval. No new external human participants or retention results were claimed.

## Human handoff for this iteration

Start with the [blank human play record](HUMAN-PLAY-RECORD.md). Use separate fresh browser profiles for the two stories and retain exact URL/version, locale, device/browser, date and consented anonymous participant ID. Do not reveal the solution or prefill saves.

1. Before intervention, ask the player to state what they think is happening and why they would help. Record first action, hesitation, what they expected and the visible result.
2. Iona: record whether they notice that aiming and sending are distinct; whether a failed signal suggests a meaningful revision; whether the recollection timeline and private/public distinction are clear.
3. Mara: record whether they operate the diagram directly, notice a blocked route, form a second layout intention, and distinguish the activity after changing furniture. Ask what the returning room remembers.
4. From the designer perspective, identify where a choice is inferred from the world versus copied from instructions. From the art perspective, check that routes, silhouette, object and place labels can be distinguished. From the operator perspective, record load failures, lost saves and reload recovery. From accessibility/localization perspectives, record keyboard focus, direct touch reachability, scrolling, cropped text and unclear translations.
5. Submit the raw sequence and criticism, with failures and abandoned runs included. Separate “I observed” from “I interpret” and “I propose.” Fluent en/ja/zh-Hans and physical desktop/phone/tablet signoff still need named human reviewers under the release policy.

Suggested prompts are observation aids, not new release thresholds. Existing release gates and exact-build review remain in force.

## Reproduce / restart

From `vivid-2.5d-photo-game/play`: `npm ci`, `npm test`, `npm run build`, `node --test scripts/check-build-version.test.mjs`. Serve `dist` on a local port; set `GAME_URL` for `npm run test:browser` and `npm run test:browser:tableau`. `npm run test:browser:locales` serves its own exact build and tests nested paths. Evidence output can be redirected using `EVIDENCE_DIR` / `VIVID_QA_ROOT`.

The intended durable route is `/IndiaGames/development/keepers-frame/0.3.0/`, with `#iona` and `#mara`. Root publishes the exact exported `dist`, inventories its bytes, updates the dashboard and verifies live routes. A source change alone does not prove publication.

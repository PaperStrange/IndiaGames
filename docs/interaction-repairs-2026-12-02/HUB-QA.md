# Dashboard perspective filter repair

Issue [#32](https://github.com/PaperStrange/IndiaGames/issues/32) is reproducible in the December 2 dashboard. Selecting `UX & accessibility` shows five tasks, while the separate `UX / accessibility` option shows only KF-25. Someone looking for accessibility work can miss that task despite selecting the apparent discipline.

## Observed before / after

| Check | Before | Repaired behavior |
| --- | --- | --- |
| Perspective options | Two equivalent accessibility categories | One `UX & accessibility` category |
| Category membership | SH-07, SH-10, KF-06, TB-07, TB-09 in one category; KF-25 in another | All six tasks, once each |
| Vivid intersection | Selecting the ampersand spelling omits KF-25 | KF-06 and KF-25 |
| Needs-people intersection | Separate categories complicate the selection | SH-10 remains the sole matching task |
| Original task wording | Authored labels displayed | Preserved, including KF-25's `UX / accessibility` |
| Other compound disciplines | Separate categories | Preserved; no general slash/punctuation normalization |

The presentation maps only `UX / accessibility` and the historical `UX and accessibility` spelling to `UX & accessibility`. Task JSON, task contracts, ownership, status and raw labels are unchanged. Searching for the displayed canonical category includes both current spellings. An injected test fixture proves the historical spelling also groups correctly while an unrelated `UX / research` discipline remains separate; that fixture is not a task-record edit.

## Verification

First reproduction: **2026-12-02 09:36 UTC**, local headless Chromium, 1440 × 1000 CSS pixels. The full hub browser check started at **09:38:25 UTC**, against integration base `cadd093e21b19db8054153c063cd2de4f63fab84` with the two-file patch applied.

Result: **4 viewport/mount groups, 8 additional scenarios and 6 static checks passed; zero unexpected errors**. Root and `/IndiaGames/` mounts were tested at desktop and phone-sized viewports, with separate tablet-sized and enlarged-text checks. These are browser layout checks, not physical-device or human observations. All 110 tasks remained reachable; lane/status intersections, clear filters, pagination, empty-state recovery, keyboard details and deep links passed. The existing preview inventories, source identities, candidate packets, empty official registry and 84 original task contracts passed their unchanged checks.

```sh
PLAYWRIGHT_MODULE=/workspace/indiagames-env/toms-notebook-deps/node_modules/playwright \
HUB_EVIDENCE_DIR=/tmp/unique-hub-evidence \
node tests/hub/browser.mjs
```

| Tested file | SHA-256 |
| --- | --- |
| `app.js` | `95ac05823fc58a3a645d0e4cb7a91bf8c8ae936dace172a824214e3d482a36e8` |
| `tests/hub/browser.mjs` | `873170d8e6f680bf186776c4c8db51c5d53ba7f5641344ed60b2d6f20f33f0a6` |
| Full local report | `582765cfbd7344f1b1462be5a8878b90e6a93896d53f6f2dc0053e2335eea747` |

Private reproduction, screenshots and full report are retained under `indiagames-sprint-2026-12-02/hub/`. Later version/metadata edits require a final integration check; this result does not claim that an untested later patch or public deployment passed. Close #32 only after independent review and actual publication verification.

## Other issue dispositions

| Issue | Current observation | Disposition |
| --- | --- | --- |
| [#23](https://github.com/PaperStrange/IndiaGames/issues/23), study cards appear playable without a play link | Every current card has a labelled development play button: three 0.3.0 games and Notebook 0.2.0. The public delivery is documented in [PR35's publication record](../redesign-2026-12-02/PUBLICATION.md). | The current missing-link condition was superseded by that delivery. This repair does not publish old study packages. |
| [#28](https://github.com/PaperStrange/IndiaGames/issues/28), three 0.2.0 builds lack public URLs | Current links point to the redesigned 0.3.0 builds. | The literal older-version request is not satisfied by linking a newer game. Preserve that distinction in any issue closure or scope decision. |
| [#27](https://github.com/PaperStrange/IndiaGames/issues/27), letterboxing and tiny in-image text | Current captures are new December 2 gameplay frames; `contain` retains the uncropped source image. Some side margins remain. Full-size images are linked from each card. | No claim that all thumbnail text is readable or that the historical finding was disproved. No speculative crop or unrelated art replacement made. |
| [#26](https://github.com/PaperStrange/IndiaGames/issues/26), about ten seconds to decode images | The four current files total 512,820 bytes and loaded in the local scripted journey. | Local loading does not measure the original public network/device delay. No universal performance or live-site timing claim. |

No game runtime, official release gate or human evidence was changed by this repair.

# Vivid 0.3.0 engineering evidence

Runtime source: [`8eb9aa5622f9c0cbd7bbcb18d68546e0ace77b2c`](https://github.com/PaperStrange/IndiaGames/commit/8eb9aa5622f9c0cbd7bbcb18d68546e0ace77b2c), pushed normally to `vivid-2.5d-photo-game`. This evidence followup changes documentation/captures only. Runtime source and the exact16-file export remain unchanged.

[Export inventory](export-inventory.json) pins every file. Independent QA inventory digest: `7e9455efc12fbf5e8da04a54e5cefe4bb67a7e0ce3d8823e83ef9a7b3f61b7a6`. `index.html` SHA256: `e1c7dddf13b6e8602bdcdec099142b746fbba983a045a6188aebbb6e2e92ac21`.

| Check | Actual result | Scope |
| --- | --- | --- |
| Branch Vivid engineering CI | [Success, run46812746738](https://github.com/PaperStrange/IndiaGames/actions/runs/46812746738) on runtime8eb9aa5 | Locked install; story/runtime unit tests; localized validation/build; invalid-version guard fixtures. No browser tests in this workflow. |
| Local unit suite | 73 passed | Story reducers, locale equivalence, saves, revision, malformed state, privacy. |
| Local build guard | 7 passed after sandbox subprocess restriction was resolved | Actual emitted version metadata against isolated invalid fixtures. |
| Local browser journeys | 16 observations, zero page errors | Keyboard/touch, independent saves, recollection, storage errors, reset/recovery, real WebGL context loss. |
| Final local locale matrix | 13 passed | All3 locales×desktop/phone/tablet plus neutral/fallback and storage recovery. Browser emulation only. |
| Final local direct diagram journeys | 3 passed, zero page errors | All3 locales on emulated390px touch; wrong signal, visible ferry state, spatial furniture changes, rehearsal, two outcomes and reload. |
| Independent export QA | 9 complete two-story journeys passed | All3 locales×desktop/phone/tablet; exact exported build under nested `/IndiaGames/` path. |
| Independent counterfactual QA | 1 passed | Direct harbour buttons changed boat position only on signal; direct workshop buttons changed the layout, activity and retained return. |
| Independent reducer review | No concrete defect found;366 additional checkpoints passed | Iona legacy privacy and all12 Mara layouts through revision/migration across3 locales×2 profiles. This is code review, not player research. |

Independent run IDs: `2026-12-02T04-50-32.422Z-vivid` and `2026-12-02T04-52-27.415Z-vivid-direct-stage`. Raw reports are retained in the task QA workspace. The selected captures below are actual game elements from that exported build, not mockups or generated concept art.

![Iona's actual harbour after a successful signal](evidence/vivid-harbour.png)

Capture SHA256: `683e481f711ce1c3035fcf7b1c82cd242b269fdc64f1c975975b456e2d451d77`.

![Mara's actual workshop with a clear route and chair repair](evidence/vivid-workshop.png)

Capture SHA256: `d1966b42d521f801ef21993ef9c394eee43409fabf8ba73a3be3e9a56169bcad`.

These checks establish engineering behaviour and image provenance. Human motivation/fun, fluent language approval, assistive-technology experience, physical devices, retention and official release approval remain unverified. Main owns publication and live route confirmation; these local reports alone do not claim a deployed URL.

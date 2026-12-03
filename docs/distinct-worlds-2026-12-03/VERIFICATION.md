# Verification — distinct worlds / Bell 0.4.0

This is a development and design-study publication, not an official release. Source snapshots below are checked before merge; the final [PR43 publication comment](https://github.com/PaperStrange/IndiaGames/pull/43) records exact main/Pages/public readback after deployment.

## Delivered scope

| Artifact | Identity and evidence |
| --- | --- |
| Small Hours study | `b6f55ad92f01241e5b9bba8f5246d1f49823c7b5`; new study only |
| Vivid study | `6b5efe874fcfc09966aa02225a0a009606656032`; two stories, new study only |
| Notebook study | `6c1636759a1b3bec2202deed33f547840af96b92`; new study only |
| Bell 0.4.0 | Runtime `d6fb104a956d532084b74015e9b9e06316af1f7d`; evidence `12cd2a24bb659ec49a81920ae64e2a7915c5f426` |
| Briar & Barter overview | Read-only source `f563311e99be5dacaefc8d8dcaf5a9b8deb37caf`; historical capture, no new runtime/test/preview |

[Study inventory](studies.json) pins every copied file. [Bell inventory](builds/thirteenth-bell-0.4.0.json) pins two files,369669 bytes, inventorySHA256`21c7a724af0d6c0480926e197334b904d6c99a9e7260480743e760bf9d846d14`. Two isolated exports reproduce final HTML`88da8f9c…733eaa` and the unchanged locale catalog. All15 runtime source hashes match the saved checkpoint. No source runtime changed during resumed delivery.

## Technical checks and their limits

- **Final integrated studies:**288 normal cases across320/390/768/1440 CSS widths,3locales,6states and4scenarios (both Vivid stories);24 targeted enlarged-text cases at step4→5 and16 native keyboard endpoint cases. Zero observed browser/request errors. [Complete report](study-checks.json).
- **Bell final source:** five pure Node test files, static checks,17Square cases and6presentation cases passed at the original stop. Earlier13inventory tests,6keyboard journeys and6localized journeys apply before the final heading-only copy change. [Source verification](https://github.com/PaperStrange/IndiaGames/blob/12cd2a24bb659ec49a81920ae64e2a7915c5f426/docs/gamejam/visual-identity-2026-12-03/VERIFICATION.md).
- **Earlier independent Bell review:**17scenario checks and3motion probes passed export40d0f346. This covers witness/report distinction, pending borrowed preparation, interruption, free drafts, focus/disclosures, three locales,320px enlarged text, Original normal-motion parity and both-mode reduced motion. The final88da8f9c delta changes only the pre-bell action heading/translations.
- **Resumed final Bell check:** the coordinator played the actual witness→midnight→normal-preparation path in EN/JA/zh-Hans using native controls, verified the final chronological heading and safe receipt, and continued to Noon.3/3 pass, zero errors, tested bytes unchanged. [Report](bell-final-checks.json). This is new coordinator verification; it is not relabelled as another independent-agent review.
- **Integration:**17 copied study files match their pinned source blobs. Gallery root/project mounts and the Shopkeeper overview pass12 normal viewport groups,6 enlarged-text groups,3 native-focus groups and3 local-link groups; zero errors/external runtime requests. [Gallery report](gallery-checks.json). The existing hub suite passes4 viewport/mount groups,8 additional scenarios and7 static checks. [Hub report](hub-checks.json). Local link/task audit passes, preserving114 older task records and122 historical game/candidate/study files. Release validation reports0 official releases; CI remains required before merge.

The first integrated enlarged-English Vivid check failed at320px with336px document width. A bounded min-width rule corrected the intro grid;24 author enlarged cases/12focus checks and the final integrated sweep pass. The gallery's initial enlarged-heading overflow was corrected with text wrapping and its full layout/focus checks passed. Notebook's seed received a white contour after visual review so it does not merge into the black stroke. Bell's first resumed harness used a nonexistent caption selector; its retained failure is a harness error corrected without runtime edits. Earlier failed receipts remain in the checkpoint/private backup.

## Review provenance and assets

The [earlier independent asset review](checkpoint-evidence/ASSET-REVIEW.md) covers Small Hours, Notebook's final seed contour and Vivid before its final CSS-only overflow fix. The coordinator verified that follow-up's complete delta and exact final source copies. Resumed/new agent workers were unavailable because their configured model was unsupported; no fresh independent approval is invented. Prior source reviews, final scoped checks and the coordinator's integration review remain distinct evidence.

[Gallery captures](captures.json) are direct unretouched element captures. Three show scripted untested revisions and retain that meaning in live HTML captions; Bell shows the actual first Dawn map. Each game's ASSETS.json declares original editable SVG/CSS, inherited semantics, system fonts and rights. Bell's original27633-byte town SVG is self-contained and covered by its creative-assets reservation, not blanket software MIT. No external art/font dependency was acquired. [Shopkeeper capture](../../projects/shopkeeper-wilderness-rpg/provenance.json) is an exact existing source PNG, not a new play session.

## Preserved boundaries

Old game/study exports and official registry remain immutable. Small Hours/Vivid playable versions stay0.3.1, Notebook0.2.1; Bell0.3.1 and Original remain available alongside0.4.0. The old114task records stay unchanged; SH-31/KF-38/TB-30/TN-19 stay active, with74/118done. Human preference/comprehension, fluent EN/JA/zh-Hans review, actual desktop/phone/tablet tests and independent human release approval through master remain open. No new deadline or qualified human session is inferred.

Issues#26/#27 remain open: the new gallery uses natural-ratio art captures and live captions, but does not prove the older dashboard loading/readability reports resolved. Shopkeeper's private runtime remains stopped at its owner's request; its static overview does not count as a fifth verified playable release.

Local Chromium checks are separate from public HTTP identity checks. This environment previously encountered a public-browser certificate error; no TLS bypass is used. Normal-TLS public byte/MIME verification follows the exact Pages merge deployment.

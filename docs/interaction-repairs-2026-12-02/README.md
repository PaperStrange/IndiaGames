# Interaction repairs before fresh playtests

The [settled sprint plan](PLAN.md) permits bounded fixes for directly reproduced defects. Four independently reviewed patches remove input and export barriers without choosing the next substantial gameplay experiment. The dashboard also groups the duplicate accessibility Perspective options. Earlier previews, session identities and release gates remain preserved.

| Game | Reproduced problem → repair | Development preview | Exact build |
| --- | --- | --- | --- |
| Small Hours | XML-invalid clipboard characters broke an SVG download → safe serialization preserves valid Unicode | [0.3.1](https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.1/) | [Inventory](builds/small-hours-0.3.1.json) |
| Vivid | Mara's visitor covered/intercepted placement controls → separate annotation and measured stage spacing | [0.3.1](https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.1/) | [Inventory](builds/keepers-frame-0.3.1.json) |
| Bell | Original lost keyboard focus after actions/advances → focus follows the result and visited map location | [0.3.1 Contrast](https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.1/?mode=contrast) · [Original](https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.1/?mode=original) | [Inventory](builds/thirteenth-bell-0.3.1.json) |
| Notebook | Rerenders dropped keyboard focus → semantic restoration and visible page/gallery targets | [0.2.1](https://paperstrange.github.io/IndiaGames/development/toms-notebook/0.2.1/) | [Inventory](builds/toms-notebook-0.2.1.json) |

## Evidence and limits

| Lane | Author checks | Independent review |
| --- | --- | --- |
| Small Hours | 28 unit checks; root/nested optional flow, locale/SVG, workshop and new XML-download regressions; timer checks | [12 Unicode boundary cases, 3 actual downloads, exact 12-file inventory](SMALL-HOURS-INDEPENDENT-REVIEW.md) |
| Vivid | 74 unit, 7 export/version guards, 16 broad, 3 stage and 13 locale journeys; 18 layout groups / 396 observations | [Old-build failure plus 6 locale/width cases, revision/reload/resize and visual inspection](VIVID-INDEPENDENT-REVIEW.md) |
| Bell | Node/Python contracts, 6 keyboard locale/mode journeys, 17 Square scenarios and localized ending/restart groups | [6 additional narrow keyboard journeys and independent rebuild](BELL-INDEPENDENT-REVIEW.md) |
| Notebook | 7 unit, 6 export tests and 23 browser cases / 332 assertions | [3 additional localized keyboard journeys and independent compile](NOTEBOOK-INDEPENDENT-REVIEW.md) |
| Dashboard | Explicit alias grouping retains raw task labels and unrelated disciplines | [Reproduction and first full hub suite](HUB-QA.md); final integrated checks recorded in PR38 |

Negative controls on the old builds retain the demonstrated failures. Initial observer failures and environment limitations remain in the owning evidence, including an ambiguous hidden-button selector, a subpixel visibility assertion, a stale expected-version assertion and restricted subprocess execution. They are not silently counted as passing game checks.

The Small Hours defect is an unusual synthetic input; its frequency among people is unknown. Enlarged Vivid labels can require substantial vertical space and fragment long words; no comfortable-reading or actual-device qualification is inferred. All new operations are agent engineering checks, not fresh human sessions, cooperation, motivation or enjoyment evidence.

The ordinary Chromium public navigation check failed with `ERR_CERT_AUTHORITY_INVALID`. Local browser journeys and actual public HTTPS byte verification use different methods and remain separately labelled. No TLS verification was disabled and no trust-store change was attempted in this sprint.

## Publication and next step

This is a premerge snapshot; public readback is pending. [PR38](https://github.com/PaperStrange/IndiaGames/pull/38) is the record for the exact reviewed head, CI, merged revision, Pages deployment and subsequent public-file readback. Those dated results are authoritative for publication; a local pass or source push alone is not a hosted gameplay check. Source manifests preserve the previous public verification under `pre_interaction_repairs`, rather than carrying old gameplay results onto new bytes.

Use the [current-build human handoff](HUMAN-HANDOFF.md) and [build registry](builds.csv) with the existing short session form. The old downloadable packet remains byte-identical and identifies the old comparison builds. Start with one available record; all four substantial gameplay choices and fresh-observation tasks remain open. Official release still requires all three fluent language reviews, actual desktop/phone/tablet evidence, applicable human criteria and independent approval. No replacement launch date is assigned.

## Issue disposition

| Issue | Action in this sprint |
| --- | --- |
| [#32](https://github.com/PaperStrange/IndiaGames/issues/32) duplicate filter | Reproduced and repaired; close only after reviewed public delivery. |
| [#23](https://github.com/PaperStrange/IndiaGames/issues/23) cards without play links | Current four cards have development play links; close with dated current-build evidence. Historical study packages were not retroactively published. |
| [#28](https://github.com/PaperStrange/IndiaGames/issues/28) old 0.2.0 public URLs | Leave open: newer development previews resolve current access, but do not serve the literal older versions. |
| [#29–31](https://github.com/PaperStrange/IndiaGames/issues/29) Bell guidance | Record current flow and keyboard repair; retain fresh-player comprehension questions. No obsolete no-op/Dusk-only rule added. |
| [#26](https://github.com/PaperStrange/IndiaGames/issues/26), [#27](https://github.com/PaperStrange/IndiaGames/issues/27) images | Keep historical performance/readability observations open; local loading and uncropped new captures do not establish their resolution. |
| [#22](https://github.com/PaperStrange/IndiaGames/issues/22), [#24](https://github.com/PaperStrange/IndiaGames/issues/24), [#25](https://github.com/PaperStrange/IndiaGames/issues/25) old Notebook | Preserved 0.1.0 remains unchanged; this ink-game focus patch does not resolve its narrative/contrast findings. |
| [#2](https://github.com/PaperStrange/IndiaGames/issues/2), [#10](https://github.com/PaperStrange/IndiaGames/issues/10), [PR17](https://github.com/PaperStrange/IndiaGames/pull/17) | Existing administrative, environment and governance follow-ups remain separate. No approval waiver or policy adoption. |

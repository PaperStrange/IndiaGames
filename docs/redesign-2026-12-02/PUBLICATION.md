# Four live development previews · December 2, 2026

All four previews are published on default `main` and passed actual HTTPS gameplay checks. The [dashboard](https://paperstrange.github.io/IndiaGames/) presents their current captures and play links. [Four standalone handover prompts](../handover/README.md) are also stored on default `main` for independent agent sessions.

| Game | Play | Public UI cases passed | Result |
| --- | --- | ---: | --- |
| Small Hours | [0.3.0](https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.0/) | 12 | [Report](evidence/public-small-hours-pr35.json) |
| Vivid / Keeper’s Frame | [0.3.0](https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.0/) | 9, each covering both stories | [Report](evidence/public-vivid-pr35.json) |
| The Thirteenth Bell | [0.3.0 Contrast](https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.0/?mode=contrast) | 18, including Original | [Report](evidence/public-bell-pr35.json) |
| Tom’s Notebook / The Margin Garden | [0.2.0](https://paperstrange.github.io/IndiaGames/development/toms-notebook/0.2.0/) | 12 | [Report](evidence/public-notebook-pr35.json) |

The 51 cases passed with zero page/network errors. They exercised real visible controls in English, Japanese and Simplified Chinese, with desktop/phone/tablet viewport and input groups. They include meaningful completion, failures, repair and re-entry, rather than just loading an entry screen. [Observed journeys](OBSERVED-JOURNEYS.md) describe the actions and remaining design doubts. These scripted, known-route observations do not measure new-player comprehension, enjoyment, collaboration, retention, fluent translation quality or physical-device compatibility.

## Immutable publication and review

- [PR35](https://github.com/PaperStrange/IndiaGames/pull/35) was independently reviewed at `2fcdcd50270fbbddaf22e787433c11fa42634650`; [review](MAIN-INTEGRATION-REVIEW.md) and [posted review](https://github.com/PaperStrange/IndiaGames/pull/35#issuecomment-7335916729).
- [PR CI](https://github.com/PaperStrange/IndiaGames/actions/runs/46816832898) passed. Main merge: `4b68132d32920edeab8216298d87b6e844036aaa`.
- [Pages deployment](https://github.com/PaperStrange/IndiaGames/actions/runs/46817008461) and [main CI](https://github.com/PaperStrange/IndiaGames/actions/runs/46817009835) passed for that exact merge.
- [Actual public dashboard/file report](evidence/public-dashboard-pr35.json), starting at 05:26:58 UTC, verified 61 complete files: seven dashboard/data files, four captures, all 40 new playable files and all ten preserved Notebook 0.1.0 files. Each HTTP 200 response also matched the expected byte count and SHA-256. TLS verification stayed enabled. Desktop/phone navigation, four play links, dates, empty official registry and unresolved research status passed.
- Public game matrices started at 05:27:12 UTC. [Independent QA receipt](evidence/public-independent-review-pr35.json), at 05:31:06 UTC, cross-checked all 51 case identities/results and all 40 current playable files against the manifest and public parity report.

The raw JSON reports preserve local screenshot/diagnostic paths as provenance; those paths are not repository links and are not required to open the games. Source-branch captures and complete inventory identities are linked in [VERIFICATION.md](VERIFICATION.md), the handover prompts and `data/source-manifest.json`. The original raw reports and captures remain backed up in the execution workspace.

## Progress follow-up and boundaries

The observed PR35 dashboard still showed the four delivery cards in progress while public checks ran. This follow-up records their completed evidence: **SH-27, KF-34, TB-26 and TN-15**, bringing the board to **66 of 102 complete**. It changes progress/docs only; the 40 current playable files, old Notebook preview, original 84 task contracts, frozen candidates and empty official registry remain intact. The follow-up's final exact-commit Pages/dashboard verification is recorded in its delivery PR conversation, avoiding a claim that the earlier dashboard hashes verify later data edits. Public gameplay evidence continues to apply only while the playable bytes remain identical.

PR34 was [reviewed and closed without merging](https://github.com/PaperStrange/IndiaGames/pull/34#issuecomment-7335101550); its source research branch is preserved. Notebook’s TN-12 research, controlled comparisons and final core selection remain unfinished. No human session or release approval was manufactured. The missed November 20 deadline is recorded honestly, with no replacement date inferred. All three languages, declared actual devices and independent human approval remain required for official release; incomplete games defer. Main protection remains an administrative follow-up and draft PR17 remains unadopted.

The [progress-only dashboard rerun](evidence/dashboard-progress-local.json) passed all four viewport groups, seven additional scenarios and six static checks. All 35 release-gate tests passed; validation retained zero official releases. All 165 local Markdown references in the changed documents resolved. The first rerun could not bind its local server under the default sandbox (`EPERM`); the network-enabled rerun passed. No game runtime changed or needed another gameplay matrix.

Use the [human handoff](HUMAN-HANDOFF.md) and [session template](SESSION-TEMPLATE.md) for the next small formative batch; use the separate per-game prompts to continue engineering.

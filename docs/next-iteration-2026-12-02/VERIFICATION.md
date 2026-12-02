# Verification and publication boundary

This delivery changes handovers, research links, task/progress data and dashboard copy. The four current game exports and original Notebook 0.1.0 remain byte-identical to main `14cabd62ba8dca134f07a37048a414eb68fc4ab6`. Source-branch changes are confined to each game's new research directory. No game implementation, candidate, release registry, policy or workflow changed.

| Check | Result / scope |
| --- | --- |
| Research admission | [Independent review](evidence/RESEARCH-ADMISSION-REVIEW.md): five bounded studies, four pinned branches, 44 capture hashes and 18 inspected frames. Assistance, edition, unfinished endpoints and contrary evidence retained. |
| Human packet | [Coordinator readback](evidence/packet-review.json) and [independent ZIP review](evidence/adopted-packet-independent-review.json): all 14 files match the adopted archive and checksum list.20 planning slots and36 coverage cells are unbooked/unobserved; three evidence/decision/batch ledgers empty. |
| Existing records | [Consistency review](evidence/final-main-consistency.json): all 102 existing task contracts/statuses preserved. TN-12 changes only dated progress/evidence; other 101 task objects exact. Four preparation cards done and four human cards unbooked; 70/110 total complete. |
| Dashboard | [Corrected browser report](evidence/dashboard-local.json): four root/project desktop/phone groups, seven additional scenarios and six static checks passed. All 110 tasks, filters, links, recovery, tablet and enlarged text, image/source identity and the 650-word overview cap checked. |
| Release gates | All 35 unit tests passed; base validation retained zero official releases. Required final-head CI is recorded in PR37. |
| Documentation | [Static check](evidence/coordinator-static.json): relative references and downloadable packet identities resolve; historical source/build/QA identities remain separate from new research commits. |

## Corrections retained

The first local dashboard run failed before rendering. Eight new task rows pointed `source_plan` at the shared iteration plan, while the existing browser validator permits per-game TODO paths. The rows now use their existing lane TODOs, which link the shared plan. The validator and application code were left intact; the corrected complete suite passed. The failed report/capture remain in the private task diagnostics.

Independent review corrected the packet's `snapshot_main_commit` from coordinator plan commit `94df71a` to actual published main `14cabd6`; its plan reference remains explicitly pinned to 94df. It also added facilitator/prompt language separately from game locale, clarified private-original routing, qualified Silk's actual HTTP/HTTPS provenance, and replaced private receipt filenames with the adopted relative links. These are documentation/data corrections; no gameplay fix is claimed.

## Public verification scope

[PR37](https://github.com/PaperStrange/IndiaGames/pull/37) records immutable review, required CI, merge and final actual served-byte verification. Its post-merge comment is authoritative for the exact new deployed revision; earlier PR36 hashes do not verify changed dashboard data.

Current ordinary Chromium navigation fails certificate validation, including the existing public dashboard ([observed error](evidence/browser-access.json)). Automatic approval review rejected a persistent trust-store change for one research agent; it was not retried or bypassed. Normal-TLS system-client requests work. Final publication checking therefore compares all 61 actual served files against the merged revision through that client, while the local browser report separately verifies dashboard interactions. It must not be described as a new live-browser walkthrough.

The earlier 51 public gameplay cases remain dated evidence for unchanged game bytes. No fresh game matrix, human enjoyment, fluent translation approval, physical-device qualification, delayed return or official release approval is inferred from this documentation delivery. The next gameplay change, accepted sessions and replacement launch date remain TBD.

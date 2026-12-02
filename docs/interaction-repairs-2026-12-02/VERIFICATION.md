# Integrated verification

The integrated runtime/data patch is `b368298aa97837d7d7aca9c8835c2686ecc98853`. All twelve inputs in the final local hub report match that commit exactly. This document records those results; it does not change the tested inputs.

| Check | Actual result |
| --- | --- |
| Hub browser suite | 4 root/project desktop/phone groups, 8 additional scenarios, 7 static checks passed; zero unexpected errors |
| Visible overview text | 647 desktop / 641 phone words, within the existing 650-word budget |
| Task preservation | All 110 preceding task objects unchanged; four repair cards added; 74/114 done |
| New exports | All 40 files copied from independently reviewed exports with complete inventory/byte checks |
| Preserved artifacts | Four previous development previews, Notebook 0.1.0, original session packet and official registry unchanged |
| Release validation | 35 unit tests passed; zero official releases validated against previous main |
| Document links | 346 local, main-repository or immutable Git-object references resolved |
| Game CI | Bell 46854857657, Notebook 46855280838, Vivid 46855837774 passed on their reviewed source heads; Small Hours has no configured branch workflow |
| Integration CI | PR38 run 46856581040 passed on b368298; any later documentation head receives its own CI result in the PR |

Final local hub report SHA-256: `f07fd264c25d5672d07fde2d02d7855819360a08b2ad32671d8e28ce4233dcac`. Private location: `indiagames-sprint-2026-12-02/hub-verified/report.json`. Root independently checked every recorded input hash after the run. The linked per-game reviews document their own actor, input and build scopes.

## Retained failures and corrections

The first integrated overview exceeded the unchanged word budget (740 words). Moving detailed repair information into an expandable table and shortening repeated status copy yielded intermediate failures of 682 and 652, then the final 647-word desktop result. The threshold was not raised. Failed reports remain in `hub-integrated`, `hub-final` and `hub-compact` beside the passing result.

A full-tree whitespace check flags existing shader whitespace in the exported Three.js chunk and a trailing space in Notebook's font license. Those files retain the exact tested upstream bytes. The authored-source/document check passes with standard CSV CRLF recognized; exports are checked through their complete hashes instead of being reformatted.

Ordinary Chromium public navigation still fails certificate validation. No browser-security setting was changed. Final Pages/merged-source identity and normal-TLS public response verification are recorded in [PR38](https://github.com/PaperStrange/IndiaGames/pull/38) after deployment. Local gameplay plus public byte identity does not imply a newly observed live-browser or human journey.

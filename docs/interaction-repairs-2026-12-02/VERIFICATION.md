# Integrated verification

## Final December 2 checkpoint and December 3 resumption

The final pre-pause integrated source was `ab7f3f48db8e53d022da5c26368d7710caf23ea3`. Its [independent review](../checkpoints/interaction-repairs-2026-12-02/MAIN-INDEPENDENT-REVIEW.md) and [hub report](../checkpoints/interaction-repairs-2026-12-02/hub-reviewed.json) supersede the earlier metadata check below. All twelve report inputs match that exact head. The result remains 4 viewport/mount groups, 8 additional scenarios and 7 static checks, with zero unexpected errors. Report SHA-256: `b0a4f4b99fa7480b3d26a0c608163ef7cf9a5171ec4ffb1fadbfb59be9d6cba1`.

Corrections included the current Notebook input fingerprint, current milestone/README metadata, Vivid's tree identity and explicit premerge publication wording. Game export bytes did not change. Checkpoint-only commit `23ed1daddc02c5657fbd62ccc34058f1a2fdcb04` added seven evidence/restart files; its CI run 46857960267 passed. Independent restart review confirmed the saved identities before the [December 3 resumption](RESUME.md). Current PR references and dashboard metadata receive their own final delta review and hub verification; the exact reviewed head and subsequent deployment results are filed in [PR39](https://github.com/PaperStrange/IndiaGames/pull/39).

## Earlier integrated check, preserved as history

The earlier integrated runtime/data patch was `b368298aa97837d7d7aca9c8835c2686ecc98853`. All twelve inputs in that local hub report match that commit exactly. Its hashes do not cover the later metadata corrections or resumed publication references.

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

Ordinary Chromium public navigation failed certificate validation at the checkpoint. No browser-security setting was changed. Final Pages/merged-source identity and normal-TLS public response verification belong to the active [PR39](https://github.com/PaperStrange/IndiaGames/pull/39). Local gameplay plus public byte identity does not imply a newly observed live-browser or human journey.

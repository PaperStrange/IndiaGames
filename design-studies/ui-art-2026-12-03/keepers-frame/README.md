# Vivid visual state boards — plan and authored concepts

Planned December 3, 2026 before implementation. Baseline: canonical `vivid-2.5d-photo-game` at `dc39de8fa3ba175acc067a4c4e09820eee2f2d03`, current playable development **0.3.1**. This directory contains a design study with scripted navigation, not a new playable game build, human session or validated art direction. Source and prior published versions remain unchanged.

## Hypotheses and competing directions

| Direction | Composition | Hypothesis / rejection condition |
| --- | --- | --- |
| A — inhabited layered dioramas | Dusk harbor with a lamp, boat and waiting people; warm cutaway workshop with a chair and a visitor. State information flows below the art. | Recognizable beneficiaries and material changes may make care tangible. Reject if decoration obscures causality, suggests unavailable actions or becomes passive spectacle. |
| B — character-specific working surfaces | Iona's nautical route and lamp console; Mara's graph-paper room plan and a legible state ledger beside it. | Separating location from full labels may clarify action, commitment and consequence. Reject if eyes must constantly jump between diagram and text, or if the scene feels like abstract administration. |

Both alternatives show exactly the same authored scenario, facts, state sequence and draft translations. They change composition and art, not rules. Text never sits inside tiny SVG labels. A six-state strip, direction switch, language selector and story selector are the only interactions; art is not clickable. No timer, physics, free-text interpretation, stored player progress, external runtime resource, acquisition or telemetry is added.

## Six scripted states

Iona follows the existing `src/stories/iona/index.js` and `stage.js` semantics: western sends result in safe anchoring at the shoals; re-aiming does not change the last sent result; east plus short–long–short brings the ferry home. Reading both clues is assumed before this abbreviated signal sequence. It does not recreate the complete recollection, privacy or return story.

1. Need: the last ferry is offshore; the lamp can guide it home.
2. Intention: a western bearing and short–long–short rhythm are selected; nothing is sent.
3. Commitment: send that western signal; the ferry heads to the shoals and anchors safely.
4. Outcome: the boat is safe but not home; the western route was wrong.
5. Revision: aim east while retaining the rhythm; the boat stays at the shoals until another send.
6. Keep: send east plus short–long–short; the ferry is at the quay and that result is remembered by the game. The study itself stores nothing.

Mara follows `src/stories/mara/room.js`: the initial table blocks the door, tea is along the wall; moving the table to the window permits chair repair after a new rehearsal and opening. The study begins after the earlier inspection/alignment prelude.

1. Need: make room for a visitor; the table occupies the entrance.
2. Intention: select the table; its location is unchanged.
3. Commitment: rehearse the current arrangement.
4. Outcome: the visitor cannot pass the table; do not open yet.
5. Revision: move the table to the window; tea stays along the wall; the prior rehearsal is invalid.
6. Keep: rehearse the new plan and open; a neighbor repairs a chair while tea remains available. The game permits a later revision; the study is only a snapshot.

## Access, provenance and planned checks

English, Japanese and Simplified Chinese copy are **draft translations awaiting fluent review**. All layouts use system fonts and original CSS/SVG authored for this study. `ASSETS.json` will register the concrete files, source semantics and authorship; no competitor art or generated image is used. Project-authorized use is recorded without inventing a general reuse license.

URL state: `?direction=a&step=0&lang=en&story=iona`; invalid values become defaults. Direction and language changes preserve story/step. Story changes intentionally reset to step zero. No browser storage is used. Native buttons/selects provide keyboard operation; static art cannot intercept input. Reduced motion is static by default.

Serve this directory via HTTP, for example:

```sh
python3 -m http.server 8142 --bind 127.0.0.1 --directory docs/gamejam/ui-art-boards-2026-12-03
```

Planned checks: syntax; every state/story/direction/locale; 320/390/768/1440px geometry; doubled computed text (not browser zoom); focus and keyboard navigation; query sanitization and locale/state preservation; no page/request errors; source export unchanged; critical-path bytes below the working 256KiB budget. Raw reports and captures stay outside the repository. Physical devices, actual browser zoom, fluent review, assistive technology, unaided human comprehension and preference remain separate, pending observations.

Publication is owned by the main-branch coordinator. This directory is not public until exact Pages verification; the real game remains [Vivid 0.3.1](https://paperstrange.github.io/IndiaGames/development/keepers-frame/0.3.1/).

## Initial implementation and local check result

The two complete authored directions are implemented for both stories. The six-state navigation, draft languages and native selectors use the same text data in A/B; only composition and illustration differ. Art remains noninteractive and all state explanations are live HTML. The current game's source/export files have no diff from the pinned baseline.

| Local check at initial study commit `a3c67f6` | Observed result |
| --- | --- |
| JavaScript syntax | `node --check board.js` passed |
| Layout/navigation matrix | **576 measured states passed**: 2 stories × 2 directions × 3 locales × 4 viewport widths × normal/doubled computed text × 6 states; no page overflow, measured paragraph/control overflow or sub-44px control heights |
| Additional assertions | **49 passed**, including unique current-state markers, invalid query defaults, state preservation, story-reset behavior, keyboard Next/focus, disabled boundaries, all 36 localized scenario-copy comparisons across A/B, static reduced motion and no page/request errors |
| Visual inspection | Inspected all four desktop scene compositions and both narrow Mara layouts; explanatory text remains outside the artwork |
| Critical-path size | **47,100 bytes** of HTML/CSS/JS before transfer compression; below the working 256KiB study budget |

The final local report used Chromium `151.0.7922.173`; SHA256 `e75ebed2eb6e5d76211a45c5b9db68028c4594e698688fa603a91d219a757934`. Raw report, drivers, failed attempts and images remain private at the coordinator's task workspace, not as promised public links. `ASSETS.json` contains the committed source hashes; independent review and publication are subsequent steps.

Retained failures: an initial text-scaling harness compounded inherited sizes after rerender, so that run was rejected. After correcting the harness, fixed-column navigation overflowed with enlarged English labels. Text-relative auto-fitting columns resolved that demonstrated issue. A later pass overlapped a header-localization edit and was discarded; the final run above used frozen files in a fresh browser. No failed/intermediate pass is counted as acceptance.

Reading comfort is still unknown. Narrow screens require vertical scrolling, and small static figures remain illustrative rather than independently readable controls. Doubled computed fonts are not actual browser zoom. These measurements do not establish physical device performance, screen-reader usability, fluent translations, motivation, preference or enjoyment. The study has not selected either direction for the game.


## Independent-review correction: focus at the first and last states

The independent reviewer found a case the initial local suite missed: pressing Enter on Next from step 4 to 5 disabled the focused button, leaving focus on the page body. Previous from step 1 to 0 had the same problem. Initial checks tested non-boundary activation and disabled boundaries separately, so they did not establish this transition.

The narrow correction remembers the active control before rendering. Only when that Previous/Next control becomes disabled does focus move to the new state heading, which has a visible outline and scrolls into view. Direction, language, story and numbered-state controls retain their own focus. No scenario, illustration, locale text, game source or release rule changes.

Targeted Chromium checks passed **24 combinations / 192 assertions** across two viewport widths (320/1440), both stories, both directions and all three locales. They exercise both boundary transitions, visible heading focus, subsequent Tab order, and selector/direction/numbered-step focus preservation. Zero page or request errors. The checks wait for native focus scrolling to settle before measuring visibility; an immediate measurement of the next Tab target was premature. A stale local server returned an empty response before a fresh local server was used; that attempt supplies no acceptance evidence.

Targeted report SHA256: `8fdbb1ca2df29b7244346c289341ee7287b1746ab82103b4ed3bb85c1dc84d33`.

Current critical-path HTML/CSS/JS totals **47,673 bytes**. `ASSETS.json` hashes were refreshed after this correction. The prior 576-state matrix is historical evidence for the initial commit; independent QA owns the final changed-head matrix. Human, fluent-language, actual zoom, physical-device and assistive-technology observations remain pending.

## Integrated-gallery correction: explicit study icon

Gallery QA observed an implicit `/favicon.ico` request returning 404 because this page had no icon declaration. The HTML head now contains an original, self-contained double-diamond SVG data icon, registered in `ASSETS.json`; no external file is fetched. A fresh Chromium context decoded the explicit 32×32 icon and made only the three expected HTML/CSS/JS requests, with no page/request errors or `/favicon.ico` entry in the local server log. The decode check prompted explicit intrinsic dimensions before the final pass.

The page body, state code, CSS and game source are byte-for-byte unchanged from `f955e694`. Current critical-path size is **48,039 bytes**. Targeted local report SHA256: `7be00773be8edba83977b75ac598d2ea986aff02d5616a65e34907176d04f945`. Full layout evidence can be rebound to these unchanged body/style/script inputs; public publication and human qualifications remain separate.

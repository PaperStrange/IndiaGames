# Bell visual state boards — plan before implementation

December 3, 2026. Source baseline: `5f05eb7a9d07803c0773b9531359f17d924552e2`, development `0.3.1`. This folder contains a browsable design study with scripted state navigation, not a game build or a human-tested redesign. Runtime files, Original, Contrast and published exports remain unchanged.

## Hypotheses and alternatives

- **A — Town instrument:** spatially connect the selected action, existing cost projection and commitment boundary. A brass instrument panel and route diagram should help a player explain when a cost becomes real. Reject if alternatives disappear, selection seems irreversible, or the existing layout was already clear.
- **B — Witnessed crossing:** give witnessed street conditions and the changed crossing distinct, large spatial panels. A person should attribute Mina’s new destination to the prepared passage. Reject if the picture spoils an unresolved outcome or the person can name the destination without explaining its cause.

The boards keep the same scenario, state facts, costs and text. Their hierarchy and geometry differ; this is not a palette toggle. No new action, resource, save system or story branch is implemented.

## Six scripted states

1. **Arrival / stake:** first-loop Dawn; Mina and her crate are at Bell Square before the crossing. No outcome is known.
2. **Witnessed blockage:** an ordinary first-loop Bell Square visit resolves Noon without preparation. Mina is stranded at auction stalls; personally witnessing this earns the clue. This board omits that visit’s unrelated story choice and does not credit a town report as eyewitness knowledge.
3. **Revised plan:** after midnight, next-loop Dawn with remembered clue; select `prepare-mina-route`. Example state starts Fracture 0 and Momentum 0. Ordinary commitment projects Fracture 1, Momentum cost 0 and Noon. Selecting/drafting spends nothing and does not establish Mina’s outcome.
4. **Committed cost:** ordinary preparation confirmed; the illustration isolates the commitment boundary, Fracture 1 and Momentum 0. The runtime resolves the crossing in the same commitment; the board reveals the result in the next panel for comparison, not as a new waiting mechanic.
5. **Witnessed change:** Noon in Bell Square; Mina and her crate reach the sheltered well because the side passage was prepared. The outcome is actual, not a forecast reward.
6. **Keep / return:** retain the witnessed cause and successful intervention within this run, then continue the town’s remaining threads. This does not promise saved progress across reload. The state strip can revisit earlier design panels without rewinding the real game.

Grounding: `js/square-event.js` `eligibility()` / `settle()`, `js/visit-plan.js` `project()`, `js/data.js` `squareAction`, and `js/engine.js` `renderMinaThread()` at the baseline above. Borrowing, Fracture 4 interruption, late visits, reports, other districts and Original remain available only in the separately linked real preview; this ordinary witnessed example does not simulate them.

## Implementation and verification plan

Use local HTML/CSS/JavaScript, original geometric SVG and system fonts. Meaningful labels stay in accessible HTML; graphics do not intercept input. Complete draft English, Japanese and Simplified Chinese catalogs; minimum body 16px, critical labels 14px and controls 44px. Navigation contract: `?direction=a&step=0&lang=en`; invalid values fall back to defaults. Direction/locale switches preserve the step, locale updates `document.lang`, URL uses `history.replaceState`, and no storage or network API is needed.

Check six states × two directions × three locales; 320/390/768/1440px layouts, 200% text, keyboard/focus, reduced motion, URL validation and boundaries. Raw reports/screenshots remain outside this folder. Tests are scripted browser checks, not physical-device, fluent-language, accessibility certification or enjoyment evidence. Target added critical files below 256 KiB; record actual bytes and resources in `ASSETS.json`.

Serve the repository root locally with `python3 -m http.server 8765 --bind 127.0.0.1`, then open `/docs/gamejam/ui-art-boards-2026-12-03/`. Publication is the coordinator’s separate step; this README does not claim a live study URL. Real preview: <https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.1/?mode=contrast>.

## Implemented study and local checks

`index.html`, `styles.css` and `board.js` implement the two treatments and complete draft locale catalogs. Critical-path source is **48,488 bytes** before compression, below the 262,144-byte working budget. No image/font download, storage, game code import or external dependency is used. `ASSETS.json` identifies exact files and rights boundaries. Relative study links stay within this folder when copied to main’s design-studies directory; the real-game and dashboard links are absolute.

The author’s Chromium 151 / Playwright check passed **144** direction × state × locale × viewport combinations (320/390/768/1440px), **24** root-font enlargement combinations at the committed-cost state, and five navigation checks: invalid-query fallback, direction/locale preservation, state-button keyboard focus, boundary focus restoration and reduced-motion static rendering. There were no page/request errors or horizontal overflow in that checked matrix. Four desktop/phone-width captures were visually inspected. Native buttons/selects measured at least 44 CSS px high. These checks do not certify every possible text setting or assistive technology.

An initial source/capture review found that the draft Dawn drawing showed the Noon crowd as though present. The current Dawn drawing omits that crowd; direction B’s separate earlier-witnessed panel retains it. The decorative clock now matches Dawn/Noon, and boundary focus moves the visible state heading into view. All scripted checks were rerun after these corrections. Diagnostics live outside the repository at `/workspace/ui-art-boards-2026-12-03/bell/`; that local path is not a promised public artifact. Independent review, publication verification and human preference/language/device observations remain separate steps.

Independent QA then found 6px of horizontal overflow at 320px English when **every computed HTML font size and line height** was doubled. The mobile state heading now stacks its decorative number above the text, retaining full reading width instead of shrinking or clipping type. The final author rerun passed all 144 normal combinations, 24 actual doubled-text combinations at the outcome state, and the same five navigation/focus checks, with no overflow or page/request errors. Its separate report is `/workspace/ui-art-boards-2026-12-03/bell/final-text-fix/smoke-report.json`. The earlier root-font check is retained as a narrower method, not relabelled as full doubled-text evidence.

A separate keyboard review found the pale focus outline weak against the selected state’s gold background. Selected states now use a dark outline; unselected states keep gold on dark. Eight native Tab/Shift+Tab observations across both directions and 390/1440px widths passed visible-focus/viewport checks: measured outline-to-fill contrast was 8.21:1 selected and 10.98:1 unselected. The narrow report is `/workspace/ui-art-boards-2026-12-03/bell/focus-final/report.json`; this is not a complete accessibility certification.

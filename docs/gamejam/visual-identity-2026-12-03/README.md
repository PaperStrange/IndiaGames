# Small Hours — paired construction identity

**Plan settled before implementation, December 3, 2026.** This study responds to the owner's criticism that the earlier four-game studies were visually too similar. It follows [the distinct-worlds plan](https://github.com/PaperStrange/IndiaGames/blob/196d3dcdc1cb4c19e07b185b4de33828bb4ea9b4/docs/distinct-worlds-2026-12-03/PLAN.md): bright white, saturated coral/poppy and clear blue, equal contributions, bold cut-paper joins. This is one implementation hypothesis, not a human-selected final direction or a new playable game version.

The earlier two-direction study remains unchanged at `docs/gamejam/ui-art-boards-2026-12-03/`. The current real game is still [Small Hours 0.3.1](https://paperstrange.github.io/IndiaGames/development/small-hours/0.3.1/). No runtime, private writing, save or game export is changed here.

## Design hypothesis

A broad white work surface, equal blue/coral contribution strips and unmistakable paper joins may let two people recognize their part in a shared transformation. The new visual grammar removes the earlier cream/green/serif-box family: heavy system sans typography, generous white space, flat saturated pieces and hard cut edges replace cabinet framing and explanatory side panels. Meaning is carried by real text and A/B shapes as well as color.

Reject or revise if the paired marks still imply that only one person changes the result, if the diagram looks like arbitrary-object simulation, if decorative joins imply unsupported controls, or if the reduced framing makes the visitor's goal harder to understand. Attractive is not the same as understandable or worth keeping.

## Six scripted states

1. **Need:** a tiny visitor waits at a gap in the pocket museum; neither object is named.
2. **A contributes:** the synthetic name “Blue umbrella” appears; B's contribution is still open.
3. **B proposes:** “Red kite” is placed above A; a guiding lantern is proposed but has not been tested.
4. **First test:** the authored lantern result succeeds; the visitor follows the light. This is not a fabricated failure.
5. **Revise:** B moves beside A, proposing an impossible bridge. The earlier test is invalidated for the new arrangement.
6. **Retest and keep:** the bridge is tested, the visitor crosses, and the later shared keepsake retains both contributions with the chosen relation.

The final beat compresses testing, both people's agreement and later keepsake presentation. Full activity, optional-writing and privacy transitions are not simulated. Names are authored examples, not real memories. No free-text input, name-to-picture generation, drag, physics, save or partner connection exists in this study.

Semantic basis: `memorable-moments-game/play/state.js`, `messages.js` (`workshop.museum.*`) and `views.js` at runtime baseline `9e8f4cabd04535ceaa0369ac15098ea852cc0123`; earlier concept source `2bee2304d27bad0daeb80bcb86582ad7ebbfdcfa`. The same success/revision semantics and endpoint keyboard-focus fix are retained.

## Inspect the study

Serve this folder through local HTTP on an available non-system port, for example `python3 -m http.server 4301 --bind 127.0.0.1`. There are no build dependencies or external asset requests. Query parameters are `?step=0&lang=en`: step 0–5 and locale en/ja/zh-Hans. Invalid values return to state 0/English; language changes preserve the current state. The obsolete direction parameter is discarded because this is one identity, not two visual options.

Native state/previous/next buttons support keyboard use. At either navigation boundary, focus moves to the now-visible state heading when the initiating button becomes disabled. All three locales are draft. SVG art is decorative with the state meaning repeated in HTML; no essential information depends on motion, sound or color alone. Enlarged-text and viewport checks are technical emulation, not physical-device comfort or fluent-language approval.

[Asset records](ASSETS.json) identify original code-authored art, semantic/source derivation, exact files and rights limits. [QA notes](QA.md) record bounded technical results. No public deployment is claimed until the coordinator's exact-byte publication check completes.

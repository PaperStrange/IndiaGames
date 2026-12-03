# Briar & Barter — verification and playtest protocol

**Status: automated baseline verified; owner's formative session not run.** Updated December 3, 2026. The implementation is on the standalone `shopkeeper-wilderness-rpg` branch, route `/shopkeeper-wilderness-rpg/`. The tested runtime was uploaded in commit [`feeb609b37485aa97470417d695dd5b7ac281bea`](https://github.com/PaperStrange/IndiaGames/commit/feeb609b37485aa97470417d695dd5b7ac281bea); the [runtime manifest](verification/runtime-manifest.json) records its file hashes. See [verification and delivery](VERIFICATION.md) and the [11-check browser report](verification/browser-report.json) for retained evidence. No human participants, physical tablet sessions, or enjoyment results have been recorded.

The central question is whether outdoor risk and shop decisions feel connected: can a player understand why they chose a route, what they risked, and how the resulting stock or upgrade changes the next day? A falsifying observation is a player completing combat and sales while unable to explain any connection between them.

## Technical acceptance

| Area | Required scenario and assertion | Current result |
|---|---|---|
| State and conservation | Costs, outputs, gold, AP, HP, stock, haul, and capacity remain valid; invalid actions spend nothing. A trade or sale changes exactly the intended quantities. | Rule tests pass for profession costs, packing, supplies, sales, purchases and resource bounds through all-role journeys. |
| Repeated input | Duplicate/stale revisions cannot repeat a sale, route reward, profession trade, boon, purchase, or return transfer. | Stale departure, route, packing and sale commands are checked; repeated trade, purchase and return are checked. A stale boon-selection case is not isolated in the suite. |
| Shop | Bargain/fair/premium and daily demand affect offers; customer budget and preference are enforced; rejection explains its cause; a successful visitor cannot buy twice; unsold stock carries. | Rule/UI journeys exercise offers, rejection/retry, sales and retained stock; duplicate sale checks pass. An exhaustive demand/preference matrix and budget-boundary cases remain untested. |
| Professions and equipment | Each profession's shop transformation and battle skill works; all six gear pieces affect the intended stats; equipping is confined to home and ownership. | All three transformations, skill effects and selected equipment builds pass. Purchases/ownership are checked; exact modifiers for all six pieces are not exhaustively asserted. |
| Combat | Two AP and target selection work; visible intentions resolve only on End Turn; dead enemies do not act; consumables are deducted once; ordinary encounters have at most two enemies. | Rule checks cover AP, targets, poison timing, counters, marks, dead enemies and supplies. The UI journey completes an ordinary encounter and the Guardian. Human encounter pacing remains unmeasured. |
| Routes and seeds | Same state/seed/actions reproduce results; legal choices advance once; danger/resources are shown; retreat is possible between encounters; Guardian appears only from day three after stage three. | Same-seed/resume checks and a 30-seed safe-route sweep pass; stale rewards and capacity are checked. Legal journeys reach the day-three Guardian; route/return controls are exercised in browser. |
| Return and defeat | Safe return banks the haul once; defeat loses all carried goods and temporary boons while retaining bank, coins, gear, and upgrades. | Safe banking and defeat preservation tests pass with nonempty stock, gear, money and boons. Pack-upgrade survival across defeat is not a separate assertion. |
| Recovery | Zero coins, a full pack, repeated defeats, and unsold stock can all lead back to useful play through safe gathering, morning healing, or selling. | Full-pack handling and recovery after one defeat pass; multi-day journeys retain stock. Explicit zero-gold and repeated-defeat scenarios remain untested. |
| Victory | Banking the seed without 150 cumulative sales is insufficient; 150 sales without the seed is insufficient; both together produce victory; spending gold does not reduce sales progress. | Each role wins by day three through legal engine actions. The UI run reaches 164 sales before the seed without winning, then wins after banking it. The seed-only inverse case is not isolated. |
| Save boundary | Resume after meaningful actions preserves state and RNG; malformed/unsupported saves recover understandably; reset needs confirmation; unavailable storage does not crash play. | State/RNG round trips, malformed nested saves and four storage-adapter tests pass. Browser reload preserves a partially played battle's saved and rendered HP/AP; reset cancellation preserves progress. Denied storage is simulated at the adapter boundary. |
| Input and presentation | Keyboard/mouse and simulated tablet touch reach the complete loop; focus remains useful across phases; controls and text fit; no blocking console errors or external asset failures. | A mixed keyboard/mouse desktop Apothecary journey reaches victory. Emulated 900px/390px touch journeys reach a sale without overflow. No console/resource errors; full keyboard-only and full tablet journeys remain unrecorded. |

Recorded commands: `npm test` passed **24 tests** (20 game-rule tests and four storage tests); `npm run check` passed; `node tests/browser.mjs` passed **11 browser checks**. The complete **Apothecary, Trailwarden, and Relic Broker** journeys use legal engine actions. Only Apothecary has a recorded full UI journey. The retained browser run completes an ordinary battle, trading on days one and two, and the Guardian on day three; it wins before a third shop session. These are automated results, not human playtests. Additional checks should target the untested cases above rather than relabeling the entire protocol as passed.

## Visual and interaction review

Inspect representative states: profession selection, morning demand and equipment, route choice, battle with intentions, boon choice, safe return, defeat, stocking, a rejected offer, a successful sale, night reinvestment, and victory. Compare desktop and tablet layouts. Record viewport dimensions and whether touch was simulated or physically used. A responsive screenshot alone does not prove real-device touch usability.

Check that primary controls have visible labels, adequate target size, keyboard focus treatment, and non-color indicators. Use reduced motion and muted audio without losing information. Confirm no game control requires dragging, hovering, a reaction timer, or a keyboard-only shortcut. Check the actual game route through the private preview after portal configuration, not only the server root.

## Owner's formative session

The first intended participant is the owner, voluntarily trying their private demo. No appointment or attendance is claimed. Record only the device, browser, build, prior exposure, choices, observed confusion, and any volunteered comments needed to improve the game.

1. Give the entry prompt: **“Run this woodland shop, bring home the rare seed, and grow your sales. Play as you normally would.”** Let the in-game phase guidance and optional field guide support the first route, battle, and sale before offering help.
2. Record the chosen profession and why, without explaining the intended strategy.
3. Before one route, one combat action, and one price offer, ask what the player expects will happen. Record the prediction separately from the result.
4. Observe a complete loop. Record every intervention, repeated action, rejection, retreat, defeat, recovery, and stop. Do not count a prompted strategy as spontaneous discovery.
5. Ask: “What changed?”, “What caused it?”, and “What would you do differently on the next trip?” Avoid leading questions about whether the game is fun or polished.
6. Offer a voluntary continuation or another profession. Record the actual choice without treating it as retention or a commitment to return later.

| Measure | Operational definition | Design target, not established result | Actual observation |
|---|---|---|---|
| First complete loop | Time from starting a new save to returning with goods, selling, and reinvesting. | Under six minutes. | Not run |
| Full slice | Time to safely bank the seed and reach 150 cumulative sales. | Approximately 15–20 minutes; recovery may take longer. | Not run |
| Causal understanding | Player explains one resource choice and its consequence for both an expedition and a sale. | At least one accurate unprompted connection. | Not run |
| Role distinction | Player identifies a practical use of the selected trade and combat skill. | Both interactions understood in context. | Not run |
| Risk and recovery | Player explains what is lost on defeat and finds a useful next action after a setback. | No terminal softlock or unexplained permanent loss. | Not run |
| Transaction clarity | Player can state a current customer's need and why an offer was accepted/rejected. | Feedback understandable without developer explanation. | Not run |
| Continuation | Player freely stops, continues, or selects another profession. | Descriptive observation only; no pass threshold. | Not run |

## Result record and decision

For each executed session append: date, exact commit/build, actor (agent/owner/other human), device and input, start/end state, intervention log, evidence paths, actual result, limitation, and next smallest change. Keep original contrary evidence. Do not replace “not run” with “passed” from expectation or source inspection.

**Current decision:** the automated baseline is complete, with the specific coverage gaps above retained for future verification. The local preview server is stopped at the owner's request; this audit did not restart it. Human comprehension, enjoyment, pacing, physical-device usability, and accessibility remain unverified. A private development preview does not constitute official release approval; this protocol adds no artificial approval gate to building or sharing the already authorized private demo.

# Briar & Barter — verification and playtest protocol

**Status: approved protocol; execution results pending.** Date: December 3, 2026. Intended build: standalone `shopkeeper-wilderness-rpg` branch, route `/shopkeeper-wilderness-rpg/`. Fill in the tested commit/build and evidence links before changing a row to passed. No human participants, real tablet sessions, or enjoyment results are recorded here at authoring.

The central question is whether outdoor risk and shop decisions feel connected: can a player understand why they chose a route, what they risked, and how the resulting stock or upgrade changes the next day? A falsifying observation is a player completing combat and sales while unable to explain any connection between them.

## Technical acceptance

| Area | Required scenario and assertion | Current result |
|---|---|---|
| State and conservation | Costs, outputs, gold, AP, HP, stock, haul, and capacity remain valid; invalid actions spend nothing. A trade or sale changes exactly the intended quantities. | Not recorded |
| Repeated input | Duplicate/stale revisions cannot repeat a sale, route reward, profession trade, boon, purchase, or return transfer. | Not recorded |
| Shop | Bargain/fair/premium and daily demand affect offers; customer budget and preference are enforced; rejection explains its cause; a successful visitor cannot buy twice; unsold stock carries. | Not recorded |
| Professions and equipment | Each profession's shop transformation and battle skill works; all six gear pieces affect the intended stats; equipping is confined to home and ownership. | Not recorded |
| Combat | Two AP and target selection work; visible intentions resolve only on End Turn; dead enemies do not act; consumables are deducted once; ordinary encounters have at most two enemies. | Not recorded |
| Routes and seeds | Same state/seed/actions reproduce results; legal choices advance once; danger/resources are shown; retreat is possible between encounters; Guardian appears only from day three after stage three. | Not recorded |
| Return and defeat | Safe return banks the haul once; defeat loses all carried goods and temporary boons while retaining bank, coins, gear, and upgrades. | Not recorded |
| Recovery | Zero coins, a full pack, repeated defeats, and unsold stock can all lead back to useful play through safe gathering, morning healing, or selling. | Not recorded |
| Victory | Banking the seed without 150 cumulative sales is insufficient; 150 sales without the seed is insufficient; both together produce victory; spending gold does not reduce sales progress. | Not recorded |
| Save boundary | Resume after meaningful actions preserves state and RNG; malformed/unsupported saves recover understandably; reset needs confirmation; unavailable storage does not crash play. | Not recorded |
| Input and presentation | Keyboard/mouse and simulated tablet touch reach the complete loop; focus remains useful across phases; controls and text fit; no blocking console errors or external asset failures. | Not recorded |

Run one complete adventure–shop–reinvestment journey for **Apothecary, Trailwarden, and Relic Broker**. Cover the adverse paths above as focused tests; do not call a scripted victory a human playtest. Use the actual project test command supplied by the implementation, and report its output rather than inventing commands or totals in advance.

## Visual and interaction review

Inspect representative states: profession selection, morning demand and equipment, route choice, battle with intentions, boon choice, safe return, defeat, stocking, a rejected offer, a successful sale, night reinvestment, and victory. Compare desktop and tablet layouts. Record viewport dimensions and whether touch was simulated or physically used. A responsive screenshot alone does not prove real-device touch usability.

Check that primary controls have visible labels, adequate target size, keyboard focus treatment, and non-color indicators. Use reduced motion and muted audio without losing information. Confirm no game control requires dragging, hovering, a reaction timer, or a keyboard-only shortcut. Check the actual game route through the private preview after portal configuration, not only the server root.

## Owner's formative session

The first intended participant is the owner, voluntarily trying their private demo. No appointment or attendance is claimed. Record only the device, browser, build, prior exposure, choices, observed confusion, and any volunteered comments needed to improve the game.

1. Give the entry prompt: **“Run this woodland shop, bring home the rare seed, and grow your sales. Play as you normally would.”** Let the in-game tutorial guide the first route, battle, and sale before offering help.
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

**Current decision:** proceed with the authorized prototype and technical verification. Human comprehension, enjoyment, pacing, physical-device usability, and accessibility remain unverified. A private development preview does not constitute official release approval; this protocol adds no artificial approval gate to building or sharing the already authorized private demo.

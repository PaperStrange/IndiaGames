# Briar & Barter — approved implementation plan

**Implementation approved: December 3, 2026.** This is the durable plan accompanying the demo source. Approval authorizes implementation and a private development preview; it is not a claim that the implementation, tests, human playtest, or publication is complete. See [tasks.json](../tasks.json) for delivery status, [CONTRACT.md](CONTRACT.md) for the implementation interface, and [PLAYTEST.md](PLAYTEST.md) for verification.

**Current implementation record, December 3:** the prototype and automated baseline are uploaded; see [VERIFICATION.md](VERIFICATION.md) for the tested source and retained evidence, and [PLAYTEST.md](PLAYTEST.md) for precise coverage gaps. The owner has requested that the local preview server stop, and it is stopped. The approved scope below is preserved; human playtesting and official-release approval remain unperformed.

## Goal and approved decisions

Build an original, single-player browser RPG that connects shop management with roguelike outdoor adventures. The first playable slice targets **15–20 minutes**, **desktop and tablet**, and **private access for the owner**. Use a bright illustrated fantasy world, expressive characters, and a counter-centered shop presentation. Probably Stolen informs the importance of customer interactions and occupations; its setting, characters, art, and assets are not game assets for this project.

The player chooses one profession and runs a small woodland shop. Each day's demand helps them decide what to seek outside, what supplies to carry, what risks to take, and what to sell. The intended daily sequence is:

**Read demand → prepare gear and supplies → choose a route → fight or gather → return → stock displays and set prices → serve six customers → reinvest.**

Three introductory days teach the loop, with additional recovery days available. One forest biome is enough for this slice. Win by **safely banking the Guardian's rare seed and reaching 150 coins in cumulative sales**. Spending earnings does not reduce cumulative sales progress.

## Research and design grounding

Preserve a six-title comparison across four broad families: Probably Stolen and Moonlighter 2 (shop RPG), Discounty (management), Storekeeper (barter puzzle), and Slay the Spire 2 and Shopkeeper's Revenge (roguelike tactics). The [research ledger](RESEARCH.md) distinguishes store/developer sources, inspected video frames, partial gameplay, and a completed bounded trade. Six titles in the source shortlist do **not** mean six firsthand play studies or completed research qualification.

The bounded hands-on endpoints are Storekeeper's first completed customer trade and part of Shopkeeper's Revenge's tutorial. Official Probably Stolen Steam clips were inspected through sampled frames; linked YouTube descriptions and metadata were read. No full YouTube playback or commercial-game playthrough is claimed.

Use the findings to make each profession change a real interaction, give customers readable needs, expose trade consequences before committing, and show clear enemy intentions. Keep touch controls stable and generous rather than depending on small dragged items.

## Gameplay specification

### Outdoor routes and battles

- Each expedition has three ordinary stages with seeded branching choices among gathering, battles, and events. Show the likely resource and danger before selection. Stage choice and reward happen once; no repeated-click rewards.
- Use a **branching route map with separate command battles**, not a movement grid. Allow retreat between encounters. On day three and later, the Guardian becomes available after stage three.
- Combat uses **two action points**, target selection, Attack, Guard, Use Item, the profession skill, and an explicit End Turn button. Show enemy intention and damage before a decision. There are no reaction timers.
- Ordinary battles contain at most two enemies and target roughly three to five rounds. Present the next meaningful action clearly rather than displaying every later system at once.
- Expedition rewards are goods and temporary boons. Six boons support different builds and last for the current trip. Let the player select a boon after a victory.
- Defeat loses **all carried loot and temporary boons**. Banked stock, coins, purchased equipment, and permanent upgrades survive. Safe return banks the haul exactly once. Full morning healing and repeatable free safe gathering prevent a terminal economic lockout.
- A six-slot pack grows to eight through one permanent upgrade. Supplies and loot share capacity. Using a carried herb, tonic, or provisions consumes a saleable resource, directly connecting survival and commerce.

### Occupations and progression

Choose the background once per save. Each has a small shop interaction and a distinct battle skill:

| Profession | Shop interaction | Outdoor identity |
|---|---|---|
| Apothecary | Turn herbs into tonic to sell or carry. | Healing and poison synergy. |
| Trailwarden | Bundle timber/supplies into provisions to sell or use. | Guard and counterplay. |
| Relic Broker | Appraise a relic into a more valuable treasure. | Mark and burst damage. |

Implement the profession trade once per day, with explicit costs and output. This is a compact interaction, not a crafting tree. Separate profession identity from permanent equipment: weapon, tool, and charm each have two alternatives, for six gear pieces total. Change equipment at home. The first implementation acquires permanent gear by purchasing it; expedition rewards remain goods and boons, avoiding an unbanked-equipment ambiguity. Any future found equipment must be banked before equipping.

### Shop and daily economy

- Use three fixed displays with bargain, fair, and premium pricing. Rotate visible daily demand; allow changes between customers. Listed goods remain part of banked inventory until sold.
- Serve six sequential visitors drawn from recurring healer, guard, and collector characters. Show the customer's need, proposed total, response, and reason for any rejected offer.
- A visitor buys at most one unit. A rejected offer may be changed and retried. A successful transaction closes that visitor's sale until Next Customer; duplicate clicks must not sell again.
- Carry unsold stock into the next day. Start with modest mixed stock and 20 coins so an early defeat does not prevent the first selling experience. No rent deadline or terminal economy failure is part of this slice.
- Tutorial guidance introduces route choice, battle, and the first sale in sequence. Target the first complete adventure–sale–upgrade cycle in under six minutes; this is a playtest target, not a verified result.

## Implementation and interface

- Work on the standalone branch **`shopkeeper-wilderness-rpg`**, created from refreshed `origin/main` at **`90fe179418e7`**. Keep all game source and accompanying documents inside `shopkeeper-wilderness-rpg/`; preserve the other games and hub.
- Use static HTML, CSS, JavaScript modules, and original SVG art. No backend API, account system, analytics, multiplayer, or external runtime assets are required.
- Keep content and seeded randomness separate from rendering/input and browser storage. Pure `transition(state, action)` rules own economy and battle mutations; the [contract](CONTRACT.md) defines the state, exports, actions, and invariants.
- Use revision-checked UI actions to prevent stale/double execution. Validate costs and capacity atomically. Preserve deterministic state and random-generator progress on resume.
- Save versioned local browser state after accepted actions. Support Continue, explicit New Game/reset confirmation, and understandable recovery from malformed or unavailable storage. Changing browser/device does not imply cloud synchronization.
- Implement one complete loop first, then all professions, gear, original illustrations, and verification. Keyboard, mouse, and touch share the same actions. Tablet controls need readable text, stable focus, and large touch targets.
- Follow the [art direction](ART-DIRECTION.md): illustrated woodland setting, a welcoming counter, differentiated portraits and enemy silhouettes, readable route signs, and visible before/after feedback. Do not put implementation or research notes in the player's normal flow.

Explicitly deferred: phone-specific layouts, furniture placement, extensive branching dialogue, elaborate crafting, a public launch, public promotion, and multiplayer. Private development access does not qualify the game as an approved official release under the repository's release process.

## Verification and delivery

- Check conservation of money/items; exact price and consumption behavior; capacity; profession costs; gear effects; seeded routes; duplicate/stale actions; safe return versus defeat; and save validation/resume/reset.
- Exercise a full journey for each profession, plus retreat, full pack, repeated defeats, zero coins, a rejected sale, and both victory conditions. Cover keyboard/mouse and simulated tablet touch, focus, text fit, and browser console errors.
- Inspect the actual interface and capture representative states. Automated success does not prove enjoyment, real-device usability, accessibility, or a human 15–20-minute completion time. Follow [PLAYTEST.md](PLAYTEST.md) before making those claims.
- Serve on **`0.0.0.0:3000`**, preserving the route **`/shopkeeper-wilderness-rpg/`**. Use the exact owner-authenticated Cloud preview URL returned for port 3000. Cloud runtime availability bounds that preview's lifetime.
- At plan approval, the selected environment had no HTTP preview portal. If still missing, the owner must use **Edit Environment → HTTP Previews → 3000 → Apply to this chat**; then verify the resulting exact URL and route. Do not invent a preview URL or publish publicly to bypass that missing capability.
- Commit and push the source **and this plan**, research notes, art brief, test protocol, and task ledger on the standalone branch. Root owns the final commit/push and delivery report. Report actual test results, private preview status, and any remaining access dependency separately.

The scope above records the approved decisions. Numeric tuning may be adjusted after a failing test or observed play problem, with the reason recorded; larger changes to audience, loss rules, interaction format, or public access are not implicit tuning decisions.

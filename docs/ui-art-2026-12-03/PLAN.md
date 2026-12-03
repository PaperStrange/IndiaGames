# UI/art workstream — execution plan

**December 3 continuation:** stage 2 is now documented in the [visual state-board packet](../ui-art-boards-2026-12-03/README.md), with [verification and limitations](../ui-art-boards-2026-12-03/VERIFICATION.md). SH-31/KF-38/TB-30/TN-19 advance to **active** for composition delivery; none is complete. The table below preserves the original planning state. Stages 3–5 still require a supported direction decision, new runtime work and human observations; current game versions are unchanged.

This December 3 addition is authorized planning and asset inspection. It complements the settled research sequence: inspect evidence, prepare alternatives, select a bounded change, build and observe it. Do not wait for thirty participants to organize assets, compare layouts or reproduce defects. A larger gameplay/art direction remains a decision supported by fresh observations; retain or stop is valid.

## Sequence and ownership

| Stage | Deliverable | Accountable agent role | Completion evidence / boundary |
| --- | --- | --- | --- |
| 1. Audit — delivered in this packet | Four briefs, pinned current-asset catalog, missing-rights and performance notes | Per-game UI/art auditor + asset curator | Source paths/commits and inspected captures; this is not a new playtest |
| 2. Compose — planned | Two alternatives per game; six-beat goal/action/consequence/recovery board; first-play and repeat-play layouts | Per-game designer + narrative/system integrator | State what each visual cue teaches; label concepts, avoid new rules hidden in art; choose a specific hypothesis before runtime coding |
| 3. Produce one coherent slice — conditional | Selected interaction, its full visual state set, licensed editable assets, locale variants and low-resource fallback | Owning game branch integrator + asset curator | Decision record cites evidence and contrary findings; use existing prototype rules unless a gameplay change is explicitly selected |
| 4. Verify — planned | Exact export, technical checks, independent review and immutable preview | Independent QA + publication integrator | Compare with retained build; update hashes, credits, dashboard captures and standalone handover; do not overwrite 0.3.1 / Notebook 0.2.1 |
| 5. Observe and decide — human pending | Unaided goal/action prediction, visual recognition, confusion/recovery, voluntary continuation | Willing players + facilitator, identities/dates TBD | Use the [short addendum](OBSERVATION.md), keep quotes and observed actions separate; choose continue/revise/retain/stop |

Run the four design lanes in parallel with one asset curator and an independent reviewer. The coordinator owns dashboard integration and source identities. Roles are assignments for agent work, not accepted human bookings. Art work should reduce the three reported problems—unclear motivation, flat story loops and ordinary interaction—rather than merely increase decoration.

## Common acceptance checks for the next slice

| Concern | Engineering / design evidence | Human evidence still needed |
| --- | --- | --- |
| First action and stake | Goal, available action and changed state have a deliberate reading order; labels are real text, not baked into art | What does the player think they can do, and why? Record the prediction before explaining |
| Identity and consequence | Silhouette, material, composition and feedback support the game's particular verb; six states cover idle, focus, selected, committed, failure and recovery | Can players explain what changed and recognize their contribution? Attractive is not equivalent to understandable |
| Language and access | en / ja / zh-Hans layouts; 320px narrow width, tablet and desktop; 200% text; keyboard/focus; non-color state labels; muted/reduced-motion equivalents | Fluent review of all three languages; actual desktop, phone and tablet operation; comfort and cultural interpretation |
| Art and input | Decorative layers do not intercept controls; aim for at least 44×44 CSS-pixel touch targets; ordinary text contrast target 4.5:1 and essential graphical controls 3:1 | Finger occlusion, readability and fatigue on named hardware; automated checks alone do not establish accessibility |
| Performance | Record cold load, requests, transfer/decoded sizes, first usable interaction, frame-time and fallback at a declared browser/network configuration | Actual device loading, thermal and memory observations; synthetic throttling stays labelled |
| Provenance | Every introduced resource has source, rights evidence, modifications, exact hash, owner role and export mapping | Maintainer resolves missing authorship/rights facts; do not infer clearance from a filename or software license |

Use system fonts unless a reviewed font solves a demonstrated need. For a first slice, propose **at most 256 KiB of additional critical-path art per game** as a working production budget, not a release gate; justify exceptions with measured benefit/cost. Prefer reusable vectors and bounded textures. Full-resolution masters belong outside the shipped bundle; preserve an editable source and reproduction steps. Do not load a high-resolution environment or font family merely to make a thumbnail.

## Dashboard work runs alongside game design

- **Issue [#26](https://github.com/PaperStrange/IndiaGames/issues/26):** capture a fresh public cold-load trace on a named device/network; separate transfer, decode and rendering. The four current hub captures total 512,820 bytes; that fact does not refute the historical ten-second report. Compare responsive exports only after identifying the cost.
- **Issue [#27](https://github.com/PaperStrange/IndiaGames/issues/27):** compare a scene-focused capture and full-scene framing at the actual card sizes. Keep critical explanation in HTML, preserve an accessible full image, and never crop away evidence of an outcome. Current `contain` framing and small in-image text do not count as resolved.
- Preserve authentic screenshot provenance. Reference boards, painted concepts and generated artwork must be labelled separately from game captures. Record edits and derivatives rather than silently substituting them for evidence.

## Decision and delivery boundary

Use a single small visual comparison per game first; avoid changing rules, art, onboarding and rewards simultaneously, since that would obscure what helped. Fresh formative sessions remain a planning range of 3–5 per game, independent pairs for Small Hours; the first available record starts analysis. This range is not a release cohort or statistical test. Counterbalance presentation order when the same person compares variants; returning players cannot establish unaided first use.

The implementation cards SH-31/KF-38/TB-30/TN-19 are **proposed**, not complete because their briefs exist. Current human cards and release rules remain unchanged: English, Japanese and Simplified Chinese, actual desktop/phone/tablet evidence, master staging and independent human approval. November 20 has passed; no replacement launch date is promised. The next deliverable is a reviewed visual slice and its observation, not an official release.

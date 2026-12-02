# Bell: learning a cause before repeating a day

**December 2 investigation complete; next gameplay change remains TBD.** This is research and human-session preparation only. The current Bell 0.3.0 runtime, Original mode, published bytes and frozen versions are unchanged.

| Work | Evidence/status | What it cannot establish |
|---|---|---|
| Targeted comparator continuation | [Desktop Dungeons journey](DESKTOP-DUNGEONS.md): Fighter route, changed Warlock decision, scripted death, first Wizard spell kill, immediate re-entry | Whole-game quality, fresh human understanding, live-site availability or retention |
| Multi-perspective criticism | [Findings, alternatives and proposed experiment](DECISION.md) | A selected implementation or a current Bell usability defect |
| Human preparation | [Neutral Bell task card](HUMAN-TASKS.md) | Booked sessions, participant results or release approval |
| Existing Bell engineering | [December 2 verification](../redesign-2026-12-02/README.md), runtime `35a44619be7c0bc3df304bdf08de9d2c1788c74f` | Unaided human causal comprehension or enjoyment |

The [authorized plan](https://github.com/PaperStrange/IndiaGames/blob/94df71a7be07b8351cc8e7197d033a05f12349af/docs/next-iteration-2026-12-02/PLAN.md) calls for one evidence-supported improvement per game, after considering alternatives. The recommended Bell experiment is a **compact action-and-cost layout**, a refinement of the existing draft preview rather than a new preview mechanic. Baseline observations and final selection remain pending. Start with the first available human record; do not wait for thirty recruits.

## The observed learning loop

```mermaid
flowchart LR
  A[Read adjacent enemy] --> B[Predict cost]
  B --> C[Attack or defer]
  C --> D[Observe actual health]
  D --> E[Revise mistaken model]
  E --> F[Take weaker route and level up]
  F --> G[Return to same Warlock with a different decision]
```

![Actual offline comparator play: two spell casts defeat the first Goo without losing health.](evidence/32-fireball-complete.png)

This capture is **Desktop Dungeons' official HTML5 conversion, downloaded with verified TLS and played as a fixed private offline snapshot**. It is not Bell, a live public-browser run or a human session. [Capture and source provenance](evidence/provenance.json). Third-party game files are kept private; only research, hashes, source URLs and representative captures are filed here.

## Decisions that this investigation supports

- Separate **a correct outcome label** from the player's explanation of the cost. The agent incorrectly inferred a free killing blow from `VICTORY`; the label itself correctly predicted a kill.
- Preserve historical confusion without turning it into a game-rule claim. This snapshot had a weaker south-route enemy before the Warlock. The October record's bytes are unpinned, so equivalence is not established and its actor attribution is unchanged.
- Preserve Bell's already implemented remembered cause, explicit commitment, cancellation and cost preview. Observe whether fresh players use them before adding more instructional text.
- Keep desktop compactness separate from phone suitability: the comparator's side panel was outside the initial 390px viewport. Bell has different responsive behavior; that is a comparison, not a Bell defect report.

**Human scope:** prepare 3–5 fresh formative Bell sessions as a qualitative planning range, not a booking or pass threshold. All three release languages and actual desktop/phone/tablet evidence remain required. November 20 has passed; a replacement launch date and official approval remain TBD. Current [development preview](https://paperstrange.github.io/IndiaGames/development/thirteenth-bell/0.3.0/?mode=contrast) stays available for comparison.

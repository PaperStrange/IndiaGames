# 0.3.0 development — one flower, a different morning

**December 2, 2026. Development experiment, not an official release.** The current iteration responds to the owner's three complaints: unclear purpose, a flat story loop, and ordinary interaction. Public publishing and verification are tracked by the main-branch dashboard; this branch owns Bell source. Frozen 0.1.0 and the previous Contrast study reference are unchanged.

Entry contract: `/IndiaGames/development/thirteenth-bell/0.3.0/?mode=contrast`; add `&lang=en`, `&lang=ja` or `&lang=zh-Hans`. Default entry and `?mode=original` retain Original. Build with `node build.mjs --output /path/to/export/index.html` and keep the generated locale catalog beside the HTML.

## Critique before implementation

| Perspective | Finding retained | Correction / limit |
|---|---|---|
| Player | A person to help is a clearer opening intention than collecting rules. | Mina's crossing now leads the opening; only fresh players can tell us whether it motivates them. |
| Systems designer | Knowledge should change an available decision, and consequence previews should support reconsideration. | PR34's claim that re-encounters only change text is not true of current Square rules. The prior build already unlocks `prepare-mina-route` after a witnessed earlier-loop blockage and changes Mina's destination. Preserve and expose it. |
| Narrative designer | A changed place can express the story without another exposition screen. | The existing moving Mina/crate diagram remains authoritative. The new three-step thread remembers a completed intervention through later loops; it does not fabricate an outcome before Noon. |
| Interaction designer | The important distinction is arrival, intention, commitment, consequence and continuation. | Selecting a Contrast action now drafts it. Another selection, cancelling borrowing or leaving is free. The commit button settles into the existing result batch directly; the former intermediate commitment receipt is removed from this path, keeping the same total click count. |
| Operator / researcher | Public entry and successful engineering journeys are necessary. | Neither demonstrates fun, language fluency, physical-device readiness or representative player demand. A one-shot comparator study does not justify daily retention features or arbitrary changing borrowing prices. |

Sources: the [November 25 synthesis on main](https://github.com/PaperStrange/IndiaGames/blob/f7bf48fdb2737e685c895190b52b5ab421672753/docs/competitor-learning-2026-11-25/SYNTHESIS.md), the Bell PRD reviewed in [PR34](https://github.com/PaperStrange/IndiaGames/pull/34), and the preserved [Square rules](../../../js/square-event.js). PR34 was closed without merging; its proposals are not reported as tested facts.

## Implemented contract

| Moment | Player action / feedback | Recovery / boundary |
|---|---|---|
| Arrive | Opening stake: Mina's crate of redflowers. A Dawn shortcut visits Bell Square without spending. The rest of the town remains open. | Leaving an encounter costs nothing. Optional forecasts explicitly say they are optional. |
| Plan | Select an action and compare projected clock, Fracture and Momentum cost. Native buttons work with pointer, touch and keyboard. | Switch actions, cancel a borrowed minute, or leave before commitment. No inventory, clue, visit or resource changes while drafting. |
| Commit | The single commit button names the imminent bell, held phase, early midnight or possible release. | Commit applies once. Duplicate activations cannot spend twice or settle a second event. |
| Resolve | The existing consequence batch separates observed outcomes, reports and interrupted events. | Fracture 4 overrides borrowing. Preview never awards a forecast or promises Mina's unresolved outcome. |
| Remember | Witness → remember → intervene strip carries an earned clue and a successful intervention forward. A later Dawn exposes the already-existing new action. | Reports/late visits do not manufacture eyewitness knowledge. Missing a window leaves another morning when a loop remains; the third-loop endpoint is retained. |
| Continue | A witnessed blocked crossing can become a safe crossing through the prepared side passage. Route/song/lens still drive the town's ending. | Restart clears the run. Reload starts over; locale preference alone may persist. No unsupported save/return promise. |

The new read-only helper is [visit-plan.js](../../../js/visit-plan.js). [Engine](../../../js/engine.js) owns drafts and commitment, [actions](../../../js/actions.js) retain semantic IDs/costs, and [Square](../../../js/square-event.js) retains event causality. Story cast and districts are unchanged. Japanese and Simplified Chinese strings are implementation drafts pending fluent human review.

## Verification and honest progress

See [verification.json](verification.json) and final evidence after verification. Known-route automated checks are distinct from uncoached play. Original and Contrast are separate journeys; every language must complete both before the engineering claim is marked done.

An initial browser launch without the required environment permissions failed before gameplay (`spawnSync EPERM`). The retried permission-scoped run executed normally. Visual inspection also caught that the older Square test server served SVG as `application/octet-stream`, producing a missing map in split-source screenshots despite passing action checks. The test server now sends `image/svg+xml`; this was a harness defect, while the inlined portable export already displayed the map. Retain the initial capture locally and re-capture against the corrected fixture. No failure is relabelled as human play.

## Next human handoff

Use the exact hosted build identity from the dashboard and preserve original notes. Record locale, device model/OS/browser, input method, assistance and stopping point. The questions below are formative; they do not replace the existing approved release criteria.

| Observation | Ask after the action | Contrary evidence to keep |
|---|---|---|
| Opening | “What are you trying to change, and why?” | Names a control but not a person/stake; acts only after instruction. |
| Plan and recovery | “When did the cost become real? Could you change your mind?” | Thinks selection spent resources; cannot find commit/cancel; extra step feels slow. |
| Re-encounter | “What changed your approach this morning?” | Repeats the earlier choice without noticing an earned alternative; treats the trail as a mandatory task list. |
| Consequence | “Why did Mina get there? What came from your action?” | Credits the forecast, flower sorting or different crowd instead of the prepared route. |
| Continuation | Offer an actual stop: “Stop here or follow another thread?” | Wants closure, skips remaining story or continues only because asked. |
| Locale / device | Fluent reviewer explains the same rule on actual desktop, phone and tablet. | Correct rendering with unclear wording; touch, focus, rotation or text enlargement prevents use. |

No release claim is made for November 20: that date has passed. All three required languages, physical desktop/phone/tablet coverage and exact-build human release approval remain mandatory; incomplete games defer.

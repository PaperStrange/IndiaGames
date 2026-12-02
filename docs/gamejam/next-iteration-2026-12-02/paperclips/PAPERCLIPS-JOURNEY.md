# Universal Paperclips: from making things to deciding what to automate

**Evidence class: assisted agent gameplay, bounded opening, unchanged official files played as a local offline snapshot.** This is not a human session, live-site qualification, complete playthrough, or retention observation. The live browser failed certificate validation; normal-TLS download and the local fallback are documented in [provenance](PAPERCLIPS-PROVENANCE.md). [Public discussions](PAPERCLIPS-SOURCES.md) supply opinions and counterarguments separately.

The meaningful finding is conditional: automation removed repeated production input, but its value came from exposing decisions about sales, materials and computing capacity. It also made a resource exhaustion easy to overlook. For Notebook, the useful question is whether automatic consequences let the player express a new intention. A faster counter alone is not evidence of a better ink game.

## Method and prior assistance

- One agent used visible browser buttons at a 1365×900 desktop viewport. Repetitive production was issued as batches of 39 and 40 Playwright clicks after one initial click: **80 UI-made clips**, not 80 human actions. All later production was the game's own automation. No game variables, save contents, timers or wall clock were injected or altered.
- Before play, search snippets revealed that AutoClippers and later phase changes exist. During play, the agent read public discussions while the economy kept running. This cannot measure unaided discovery, continuous attention, human effort or a first-time player's reaction.
- First production action: December 2, 2026, 06:03:53 UTC. First close: 06:14:30 UTC, roughly 10 minutes 38 seconds later. A short same-day re-entry and recovery followed. Wall time includes documentation and discussion reading while automation ran; active input time was not separately measured.
- Original HTML/CSS/scripts were untouched, downloaded with verified TLS. A fresh local profile isolated this test. External analytics were blocked. Local origin, browser timing and missing late-game assets limit equivalence to the official live site.
- Snapshots below are timestamped visible-text readings. Screenshots follow immediately while counters continue ticking, so their totals can differ slightly. No emotion, enjoyment or voluntary return is attributed to a human.

## Bounded user journey

| UTC checkpoint | Intention / decision | Observed outcome | Interpretation and uncertainty |
| --- | --- | --- | --- |
| 06:03:55 | Click **Make Paperclip** once; inspect what changes. | 1 clip, 1 unsold item, $0, wire 999. | A short action-to-resource link is visible. The opening button says what to do; why this goal matters is not yet explained by the opening scene. Prior knowledge supplied a longer-term expectation. |
| 06:04:54–06:05:56 | Produce more and lower price from $0.25 to $0.20 to sell stock. | At 40 clips, $4.25 and 23 unsold. AutoClippers later appeared; at 80 clips, $17.22,2 unsold and 920 wire. | Selling and making are different flows. The repeated clicks were agent-assisted; these timings do not establish human tolerance for the opening. |
| 06:06:08–06:07:19 | Buy 2 then 4 clippers; raise price to $0.35 to test income per sale. | At302 clips, 171 unsold, $4.89, 698 wire, 4 clips/sec and settled demand 22%. The next clipper and wire were unaffordable at that snapshot. | More production did not guarantee usable cash. This was a constrained economic state, not a game-over. Rising inventory and low cash motivated a different decision. |
| 06:07:40–06:08:38 | Cut price first to $0.15, then $0.10. Prioritize wire before more capacity. | At538 clips, cash recovered to $25.06 and inventory fell from 265 at the preceding snapshot to 237 while production continued. Buying wire and a fifth clipper left 1,390 wire at 610 clips. | A visible repair followed a bad price/capacity balance. This short sequential comparison is not a controlled pricing experiment; sales timing and changing production confound a precise causal estimate. |
| 06:09:39–06:11:30 | Build toward 10 clippers, reduce price to $0.08, monitor the next material limit. | At1,797 clips: 10 clips/sec, 203 wire, $65.98, 335 unsold and 100% displayed demand. | Attention moved away from manual making to balancing flows. The next boundary was made legible by the wire counter. The agent deliberately allowed it to run out to observe failure/recovery. |
| 06:11:53 | Inspect the exhausted state and newly exposed controls. | At2,000 clips: wire 0, production 0, **Make Paperclip disabled**. Computing appeared: trust 2, processor 1, memory 1,1,000-operation cap; upgrades cost500/750/1,750 operations. | The resource graph changed, rather than merely increasing a number. The1,750-operation upgrade exceeded current capacity. Stopping production did not delete progress or block buying wire. |
| 06:12:11–06:13:31 | Buy wire. Choose **RevTracker 500** over **Improved AutoClippers 750** to clarify sales rather than increase throughput again. | Production resumed; at2,790 clips the display showed average revenue $0.79/sec and10 clips sold/sec. RevTracker disappeared from available projects after purchase. | Instrumentation itself was an upgrade choice. For Notebook, basic failure/causality feedback should remain readily available; charging for essential understanding would be a risky transfer. |
| 06:14:14–06:14:30 | At trust 3, choose Memory rather than Processor because the desired wire upgrade costs1,750 operations. Stop the bounded investigation. | Memory 2 increased operation capacity from1,000 to2,000. Stop reading:3,375 clips,10 clippers,1,014/2,000 operations,625 wire. | Capacity versus speed is a new decision. The wire upgrade remained unpurchased; its claimed effect was visible text, not personally verified. This was an operator-selected research stop, not a measured loss of interest. |

### Selected evidence

![Opening: one production button, cash, demand and wire; desktop local snapshot](evidence/paperclips-opening.png)

![Wire exhausted at two thousand clips while computing introduces a different resource constraint](evidence/paperclips-wire-and-computation.png)

![RevTracker exposes revenue and sales while competing with production upgrades](evidence/paperclips-revtracker.png)

## Same-day persistence and recovery

The first same-profile reopen restored **3,191 clips, memory 1 and 886/1,000 operations**, compared with **3,375 clips, memory 2 and 1,014/2,000 operations** just before close. Ten clippers and the earlier RevTracker upgrade remained. Thus this observed return preserved earlier progress but rolled back 184 clips and the latest memory allocation. The screenshot shows3,194 because ticks continued after the text reading.

The first reopen occurred at 06:15:11 UTC, about 40 seconds after close. The agent reapplied Memory using its visible button; no save was edited. During documentation the simulation continued until wire again ran out. At the second close (06:18:10), the display showed 4,000 clips, memory 2, 2,000/2,000 operations, wire 0 and production 0.

A second reopen at 06:18:32 retained 4,000 clips, memory 2 and 2,000/2,000 operations. **It did not present a wholly consistent restored screen:** the wire label read “1000 inches” while production stayed 0 and Make Paperclip remained disabled, including the settled 06:18:58 capture. No claim is made about the hidden wire value or underlying cause. The agent closed without another gameplay action. Restoring the memory allocation in this later return does not negate the earlier rollback or certify saving generally.

This is a bounded local-browser checkpoint observation. It does not establish the exact autosave interval, every close path, live-host storage behavior or mobile-app saving. There was no visible save confirmation in the observed game area. Neither same-day visit establishes next-day return, offline production or retention.

![Same-day reopen: earlier upgrades remain but memory has reverted to one](evidence/paperclips-reentry-rollback.png)

![Second same-day reopen preserves memory two, but its wire label disagrees with zero production and the disabled Make button](evidence/paperclips-reentry-recovered.png)

## Criticism from four perspectives

| Perspective | What this journey supports | What remains questionable / falsifier |
| --- | --- | --- |
| Player | Immediate input produces a visible result; failures leave a route back through price and resupply. New controls create a near-term question. | The opening supplies a task more clearly than a reason. An agent with spoiler knowledge cannot validate motivation. Observe a fresh player explaining why they continue without being told an unlock is coming. |
| Systems / narrative | Automation moves agency from making to balancing flows; trust/memory gives the same production a new consequence. The emerging self-modification wording connects mechanics and fiction. | This run did not reach later narrative phases. More systems might confuse rather than deepen play, as contrary comments report. Test the bridge between rules instead of copying escalating quantities. |
| Art / interaction / accessibility | The sparse screen makes resource categories easy to locate in this desktop inspection; new computing controls occupy an adjacent column. | Tiny default-style buttons, gray disabled project text and a bright white field deserve separate accessibility testing. No screen reader, keyboard-only, low-vision, physical phone or tablet qualification occurred. Plainness is not automatically clarity. |
| Operator | Pinning the build and actor exposed an important recent-progress rollback. Separate source, state and timing records make the limitation reviewable. | Local-origin behavior and a short same-day return cannot qualify the hosted service, offline earning, cross-device sync or reliable saving. The live TLS problem is environmental, not a game defect. |

The [discussion cross-check](PAPERCLIPS-SOURCES.md) contains both praise for shifting decisions and complaints about lost orientation, repetitive resets, save backup and input repetition. Those reports help define tests; they do not establish prevalence or confirm defects in this browser build.

## Three Notebook directions to compare — none selected

| Candidate | Why this evidence makes it plausible | Concrete disconfirmation |
| --- | --- | --- |
| **Replay a drawn mechanism.** A drawn channel repeatedly carries a small event; the player can pause, erase and reroute it. | Removes repeated execution while retaining the authored geometry and exposing a new routing decision. | If players only watch, repeatedly press Run without a new prediction, or feel the simulation has taken over their drawing, automation has not added meaningful agency. Compare against a single-event version. |
| **Competing needs on one page.** Two visible recipients need the same drawn flow, so a revision trades one outcome against another. | Paperclips' stock/cash/material constraints made more production insufficient. A legible conflict could make an ink revision purposeful without currencies. | If players cannot predict who is affected, or perceive a hidden prescribed contour, the rule adds opacity rather than choice. Try different valid shapes and ask for a prediction before running. |
| **A finite authored transformation.** A drawing performs one expressive action, leaves a visible change, and can be revised or retained as a small sequence. | The value may lie in completing a self-authored result rather than indefinitely optimizing. Public criticism of repetitive prestige argues for keeping a satisfying stopping point. | If retaining/revising the result is only study compliance, or all pages reduce to the same gesture with new prose, this direction has not supplied ownership or variety. Compare changed intent across pages. |

Across all three, preserve raw ink, make failures inspectable, allow low-cost repair, and distinguish an optional save from a promise of exact persistence. Do not add a generic resource shop, mandatory waiting, daily streak or automatic drawing solely because Paperclips uses progression. Human observations of the current Notebook build and controlled alternatives remain necessary before selecting a substantial change.

## Remaining gaps and restart

- Official live HTTPS browser play is still blocked in this environment. Do not relabel the local fallback as a live-site pass.
- This is an opening-stage study only: no full economic arc, later phase, ending, prestige or mobile edition was played.
- No new-day revisit, voluntary retention, human enjoyment, fluent translation or physical-device test occurred. This does not close Notebook TN-12 or the eight-family comparison by itself.
- A future session should use the official URL with normally configured trust, record its edition and prior knowledge, and preserve the existing local snapshot separately. If using this exact snapshot, verify the provenance hashes, serve the unmodified files on the same loopback origin, and reuse the private study profile only when explicitly testing the saved run. For a fresh journey, use a separate profile rather than resetting or overwriting this evidence.
- Continue from the displayed state, check wire first, and compare a processor-versus-memory decision and one actually executed upgrade. Record the endpoint and reasons to stop. A real next-day return must occur on a later date without clock manipulation and must not be presented as a spontaneous choice if the study required it.

No game code or official release policy changed during this research. The next implementation remains TBD.

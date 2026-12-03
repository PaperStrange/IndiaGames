# Bell — UI and art brief

[Workstream](README.md) · [Sequence](PLAN.md) · [Assets](ASSETS.md) · [Standalone handover](../handover/thirteenth-bell.md)

**December 3 source/capture audit; no new gameplay or human observation.** Inspected source [5f05eb7](https://github.com/PaperStrange/IndiaGames/tree/5f05eb7a9d07803c0773b9531359f17d924552e2), development **0.3.1**. Keep Original and Contrast distinct.

![Bell town with a brass central clock, district labels and Mina's changed destination.](../../assets/hub/bell-redesign-0-3-0.png)

*Actual scripted 0.3.0 capture, December 2; 0.3.1 changes focus, not this art. Historical visual reference, not a new concept or human result; [capture identity](../../data/hub-presentation.json).*

Bell's visual verb is **compare a plan with what the town remembers**. Its parchment map, brass clock and dark district labels support spatial commitments. Notebook instead needs a responsive drawing surface. A palette swap alone would not differentiate them.

| Candidate | First coherent slice | Falsifier / tradeoff |
| --- | --- | --- |
| A — town instrument | Group one selected action, time/Fracture/Momentum projection and commit control. Distinguish draft, committed and resolved by label and shape; retain alternatives and existing rules | Reject if comparison was already comfortable, alternatives disappear, or selection looks irreversible. Less scrolling alone is not success |
| B — witnessed crossing | One small before/after spatial vignette at Bell Square: Mina, crate, crossing and sheltered well. Show only witnessed or actually changed states, with equivalent text | Reject if art spoils an unresolved outcome, distracts from the prepared cause or crowds action controls |

## Evidence and first tasks

The inspected [stylesheet](https://github.com/PaperStrange/IndiaGames/blob/5f05eb7a9d07803c0773b9531359f17d924552e2/css/main.css) uses .46rem map legend and .48rem clock text at narrow widths; phone districts hide their description. These are source-supported audit findings, not a completed accessibility or human-comprehension verdict. Investigate what information must remain adjacent to a decision before adding illustration.

Prepare both candidate boards for the same existing crossing: arrival/stake, witnessed cause, draft plan, committed cost, changed result, revision. Draw distinctions between witnessed and anticipated information; never show a forecast as a result. Use full-size labels outside cramped map nodes where justified, with equivalent location/action links.

The UI artist and systems integrator own this state sheet; the asset curator records the 1,960-byte embedded map SVG, local geometry and historical 1,012,200-byte WebP separately. The old WebP is not used by the current builder. [Bell's license](https://github.com/PaperStrange/IndiaGames/blob/5f05eb7a9d07803c0773b9531359f17d924552e2/LICENSE) explicitly excludes assets/story/docs from software MIT: record reserved-art terms and outstanding creator/source-grant evidence; do not relabel art MIT. Collect town, clock and material references for a specific state, not a general fantasy pack.

## Verification and player question

Verify correct costs and causal states, visible focus, all alternatives, three locales, 200% text, 320px/tablet/desktop layouts, non-color distinctions and static/muted equivalents. Any future art must preserve Original, borrowed-action semantics and actual Mina locations. Record byte/network/decode impact on the same baseline.

Ask a fresh player what they expect an action to cost, which remembered event supports it, and what actually changed. Record prediction, help, recovery and continue/stop choice. Whether the town feels unsettling or worth revisiting requires observation; the current audit cannot establish that. Candidate selection and human devices/fluent reviewers remain pending. Track implementation under **TB-30**, separately from the existing human card TB-28.

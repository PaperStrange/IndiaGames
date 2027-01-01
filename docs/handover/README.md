# Standalone game handover prompts

**January 1, 2027, the four games rest:** At the owner's decision no work goes into Small Hours, Keeper's Frame, The Thirteenth Bell and Tom's Notebook, and the public site gives no link to play them. Each handover opens with a section on it. Work on one of them starts at the owner's word. Links to play in the dated sections describe the site of their own day.

**December 14, Global Game Jam preparation:** The owner's current goal is Global Game Jam 2027 (25–31 January 2027). [Preparation notes](../ggj-2027/README.md), a [study of the jam](../ggj-2027/RESEARCH.md) with site award winners, entry statistics and demos to play, the [48-hour playbook](../ggj-2027/PLAYBOOK.md) and the [first rehearsal's pitches](../ggj-2027/REHEARSAL-1.md) are in `docs/ggj-2027/`. The study is desk research by an agent. The owner picked the pitch "With Interest" for the first rehearsal.

**December 4, takeover:** A Claude agent took the project over from the previous agent team. [Takeover record](takeover-2026-12-04.md): what was read, which suites were run again in the new environment, what was added, and what stayed unchecked. The prompts below are unchanged and remain the source of truth for each game. `CLAUDE.md` at the repository root is the project map that points here, and `AGENTS.md` holds the owner's rules for every agent.

**Current · December 3, visual compositions:** [Eight browsable directions](https://paperstrange.github.io/IndiaGames/design-studies/ui-art-2026-12-03/) now make the proposed UI/art treatments concrete: two per game, with both Vivid stories, six scripted states and draft English/Japanese/Simplified Chinese. These are design studies, not new playable game versions. Use the [study handover](../ui-art-boards-2026-12-03/README.md), [review guide](../ui-art-boards-2026-12-03/REVIEW-GUIDE.md), [source catalog](../ui-art-boards-2026-12-03/catalog.json) and [verification record](../ui-art-boards-2026-12-03/VERIFICATION.md) before continuing. Composition is delivered; runtime selection and human preference/language/device evidence remain pending. SH-31/KF-38/TB-30/TN-19 are active; the board remains 74/118 done, with the earlier 114 task records unchanged. Publication proof is recorded separately from source and local checks.

**Earlier December 3 audit:** The [UI/art workstream](../ui-art-2026-12-03/README.md) introduced two distinct candidates per game, a current-asset inventory and collection/governance plan. At that checkpoint, the audit was delivered and design boards, selection and runtime work were pending.

These documents are stored on the repository’s default **main** branch. Copy one complete prompt into a new agent session for the game you want to continue. Each names its canonical source branch, exact tested version, build identity, commands, completed work, unfinished checks and release boundaries. Fetch and inspect newer remote changes before relying on a recorded HEAD.

| Game | Source branch | Standalone prompt |
| --- | --- | --- |
| Small Hours / Memorable Moments | `memorable-moments-game` | [Small Hours](small-hours.md) |
| Vivid / Keeper’s Frame | `vivid-2.5d-photo-game` | [Vivid](keepers-frame.md) |
| The Thirteenth Bell | `the-thirteenth-bell` | [Bell](thirteenth-bell.md) |
| Tom’s Notebook / The Margin Garden | `toms_notebook` | [Notebook](toms-notebook.md) |

[Development delivery evidence](../redesign-2026-12-02/README.md) and [human result handoff](../redesign-2026-12-02/HUMAN-HANDOFF.md) serve different purposes. An agent prompt transfers engineering context; a human session record provides observations. Neither grants official release approval.

The preserved baseline sections include the December 2 actual HTTPS verification, exact source/build identities and next-agent steps. [Public delivery proof](../redesign-2026-12-02/PUBLICATION.md): 51 gameplay cases and 61 deployed files passed.

The owner has authorized the [next evidence-led iteration](../next-iteration-2026-12-02/PLAN.md). Each prompt includes its TBD questions, parallel investigation, formative-session preparation and conditions for choosing the next change.

The first investigation pass is filed: [five bounded studies, criticism and alternatives](../next-iteration-2026-12-02/SYNTHESIS.md). Each prompt now pins its owning research commit and next decision. [Human session packet](../next-iteration-2026-12-02/session-pack/README.md); all participant slots remain unbooked.

The [interaction-repair checkpoint](../interaction-repairs-2026-12-02/README.md) now leads each standalone prompt: three 0.3.1 patches and Notebook 0.2.1, exact source/build identities and independent review. Use its [human build registry](../interaction-repairs-2026-12-02/builds.csv) for patch sessions. Prior prompt sections remain dated baseline instructions. See [PR39](https://github.com/PaperStrange/IndiaGames/pull/39) for final publication proof.

## Additional project: Briar & Barter

[Standalone Shopkeeper handover](shopkeeper-wilderness-rpg.md) · [project overview](https://paperstrange.github.io/IndiaGames/projects/shopkeeper-wilderness-rpg/). Private prototype, preview stopped; not an additional verified public playable lane. The all-three-language and actual desktop/phone/tablet release requirements apply.

# Vivid — UI and art brief

[Workstream](README.md) · [Sequence](PLAN.md) · [Assets](ASSETS.md) · [Standalone handover](../handover/keepers-frame.md)

**December 3 source/capture audit; no new gameplay or human observation.** Inspected [dc39de8](https://github.com/PaperStrange/IndiaGames/tree/dc39de8fa3ba175acc067a4c4e09820eee2f2d03/vivid-2.5d-photo-game/play); current development **0.3.1**.

![A revised Mara workshop with a clear entrance and changed visitor activity.](../../assets/hub/vivid-redesign-0-3-0.png)

*Actual scripted 0.3.0 capture, December 2; historical visual reference, not a proposed redesign. Original capture identity is in [hub provenance](../../data/hub-presentation.json).*

Current patch evidence: [320px workshop](https://github.com/PaperStrange/IndiaGames/blob/dc39de8fa3ba175acc067a4c4e09820eee2f2d03/docs/gamejam/interaction-repairs-2026-12-02/evidence/after-workshop-320.png) and [enlarged Japanese](https://github.com/PaperStrange/IndiaGames/blob/dc39de8fa3ba175acc067a4c4e09820eee2f2d03/docs/gamejam/interaction-repairs-2026-12-02/evidence/after-japanese-enlarged.png). These show the repaired layout and remaining reading burden.


Current identity: warm walnut portrait frame and lamp for Iona; green workbench, registered drawing layers and movable workshop for Mara. The live tableau currently uses outlined cards, silhouettes and dashed routes. The two stories already have different semantic actions; art should make their situations and consequences perceptible without turning both into the same control diagram.

**Observed:** current 0.3.1 Mara capture at 320px wraps “By the window” and “Worktable” into word fragments. The enlarged Japanese capture is a tall room with near-vertical label wrapping. Its engineering report proves measured reachability/separation, explicitly not comfortable reading. The workshop's person/activity is represented by an icon/caption, while most character consequence is still described in text. This supports a readability investigation, not a claim that people are bored or prefer animation.

| Competing visual candidate | First coherent slice | Why it might help / reason to reject |
| --- | --- | --- |
| **A — inhabited layered dioramas** | Retain Iona's harbor bearings and Mara's room geometry, but make one beneficiary/prop and one before/after change visually specific. Reuse a coherent silhouette/scale/material grammar. Static and reduced-motion states communicate the same route and consequence. | May make the reason for intervention and its effect perceptible. Reject if decorative inhabitants obscure controls, imply unimplemented actions, or moving scenery creates watching instead of deciding. |
| **B — character-specific working surfaces** | Iona gets a readable lamp/route working surface; Mara gets an uncluttered arrangement surface with selected object and caption in normal document flow. Keep spatial markers at authored coordinates, with clear connections to full text outside cramped nodes. | May preserve causal geography while reducing label fragments and differentiate the work of each character. Reject if moving text out of the scene creates constant eye travel or another abstract dashboard, or if shortened labels lose meaning in Japanese/Chinese. |

Prepare both at the same exact Iona signal state and Mara revised-room state, including a 320px and enlarged-text composition. Do not hide long locales through tiny type, tooltip-only text or icons alone. These are alternatives for the visual presentation slot; they do not automatically select the separate signal-composition, visitor-rehearsal or repair-mechanic candidates in the prior plan.

**UI priorities:** distinguish aim from send and recollection from present time; distinguish arrangement, rehearsal and opening; let the player see what they changed and what the world remembered; move secondary explanation out of the spatial action area without losing semantic labels; preserve direct-stage controls and complete action-list equivalence. Narrative art should connect a character's need to a visible task and consequence, rather than adding biography screens.

**Implementation candidate if supported:** one readable stage component plus one story-owned consequence tableau, with no additional character or new game rule. Renderer remains character-agnostic; story packs own geometry, labels, props and events. Any actor replacement must supply appropriate art and accessible descriptions; no named protagonist hardcoded into the renderer.

**Engineering checks:** actual label bounds and hit tests across three locales, narrow/two-column breakpoints, enlarged text and browser zoom; no target occlusion; same event/state through keyboard/list/touch; current focus behavior, saves/migrations/revision/privacy truth; flat/WebGL/context-loss and reduced-motion equivalence. Recheck output byte size, request waterfall and first meaningful scene on specified throttling/hardware; existing model triangle counts alone do not establish phone FPS. Fluent reading and physical desktop/phone/tablet results remain separate.

**Human question:** can a new player say whom the action helps, predict a consequence from the scene and identify what changed without reading every status sentence? Ask Iona and Mara separately. Record reading effort, mistaken targets, misunderstood time, return/revision reasons and appeal without coaching or leading “is this more immersive?” questions.


## Collection and ownership

Start from the existing editable assets in the [catalog](ASSETS.md), then collect only references needed by this slice. The designer owns intent/state sheets; the UI artist owns composition/masters; the integrator owns renderer, export and performance; the independent reviewer checks provenance and accessible equivalence. These are agent-role assignments, not accepted human staffing. Current authored-art evidence does not supply a general artwork reuse license or identify every contributor. Keep the gap visible without treating it as proof that existing authorized project use is forbidden.

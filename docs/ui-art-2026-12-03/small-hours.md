# Small Hours — UI and art brief

[Workstream](README.md) · [Sequence](PLAN.md) · [Assets](ASSETS.md) · [Standalone handover](../handover/small-hours.md)

**December 3 source/capture audit; no new gameplay or human observation.** Inspected [86be3df](https://github.com/PaperStrange/IndiaGames/tree/86be3df4f1a1f436329dd0b07c22aa7e2707eb8a/memorable-moments-game/play); current development **0.3.1**.

![A and B contribution tokens joined into a tested shared scene.](../../assets/hub/small-hours-redesign-0-3-0.png)

*Actual scripted 0.3.0 capture, December 2; historical visual reference, not a proposed redesign. Original capture identity is in [hub provenance](../../data/hub-presentation.json).*


Current identity: cream paper, forest green/coral roles, warm window/table illustration, rounded SVG tokens and a portable keepsake. This is a local two-person workshop, not a networked room. Its scenes already provide nine authored consequences across museum/postcard/weather. Free text names objects; the system does not interpret their physical properties. The existing artwork must not imply arbitrary object simulation.

**Observed in inspected source/capture:** the main workshop represents “Blue umbrella” and “Red kite” as text inside two colored tokens; a generic bridge/traveler shows the relationship. The saved screenshot communicates a layout more readily than the contributors' imagined objects. That is an audit interpretation, not proof that players lack authorship. The home illustration is more materially specific than the workshop. Authorship, motivation and whether both partners change the result still need direct observation.

| Competing visual candidate | First coherent slice | Why it might help / reason to reject |
| --- | --- | --- |
| **A — paired paper construction** | Keep two labelled, differently edged paper pieces; show their joint connection being assembled, tested and revised in one museum scene. Carry exactly those marks into the keepsake. Warm cut-paper materials and visible joins distinguish it from Notebook's flowing ink. | May connect A's and B's work to the resulting invention. Reject if players read decoration as extra functionality, if one role dominates, or if the joint transition hides the real consequence. Do not invent pictures from free-text names. |
| **B — a miniature cabinet of impossible exhibits** | Keep the existing window/table language; frame one tested arrangement as a tiny exhibit with a recognizable beneficiary and two signed contribution tabs. A concise changed-state label remains outside the artwork. | May give a reason to make the object and make saving worthwhile. Reject if extra framing delays the first shared action or makes the same authored result feel more prescribed. |

Preparation can happen now: produce two six-state boards from the same existing museum scenario—arrival/goal, A contribution, B contribution, first test, revision, shared keepsake. Use synthetic writing, never real private memories. Do not produce an entire style overhaul before comparing the boards with current-build observations.

**UI priorities:** make current actor and shared/private state readable through labels and shape, not color alone; expose the purpose of “test” and the untested/tested/revised state adjacent to the object; preserve tap and keyboard alternatives to drag; make both names and optional memories survive the display/export journey; keep consent to download and forget controls clear. Avoid adding instruction paragraphs to solve a weak visual hierarchy.

**Implementation candidate if supported:** one existing museum scene, one consistent role/token system, one changed-state treatment and the same keepsake representation. Preserve rules, privacy, optional-writing semantics and English/Japanese/Simplified Chinese parity. A new immutable version is required for published byte changes.

**Engineering checks:** 320/390px phone, tablet and desktop layouts; 200% text/zoom checks explicitly labelled by method; 40-grapheme names and 120-grapheme memories in each locale; keyboard/tap/drag state equivalence; non-color role/focus states; reduced motion; downloaded SVG text and art bounds, parser/reopen behavior, escaping and XML-invalid input. Proposed touch floor: 44×44 CSS px. These checks do not qualify real hardware or fluent text.

**Human question:** before explaining the scene, can both people identify whose contribution is being changed and why they want to test it? Record prediction → action → perceived change, each partner's initiation/veto/revision, what they recognize as theirs in the keepsake, and voluntary save/stop reasons. “Looks warm” is useful aesthetic feedback but is not evidence of cooperation or retention.


## Collection and ownership

Start from the existing editable assets in the [catalog](ASSETS.md), then collect only references needed by this slice. The designer owns intent/state sheets; the UI artist owns composition/masters; the integrator owns renderer, export and performance; the independent reviewer checks provenance and accessible equivalence. These are agent-role assignments, not accepted human staffing. Current authored-art evidence does not supply a general artwork reuse license or identify every contributor. Keep the gap visible without treating it as proof that existing authorized project use is forbidden.

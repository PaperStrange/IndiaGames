# Independent observed journeys · 2026-12-02

These are known-route Chromium interactions using selectors and story routes supplied by the game agents and existing tests. They are not uncoached human discovery. No result below establishes enjoyment, retention, fluent localization approval or physical-device compatibility. On-screen elapsed times belong to automation and are not player timing measurements.

## The Thirteenth Bell 0.3.0

Runtime commit: `35a44619be7c0bc3df304bdf08de9d2c1788c74f`. Complete export inventories are in `runs/2026-12-02T04-47-00.406Z-bell/report.json` and the capture report. All 18 cases passed: Contrast and Original, English/Japanese/Simplified Chinese, desktop keyboard, phone touch, tablet pointer. Both modes reached the three-loop ending and explicitly restarted. No page error, failed request or horizontal overflow was observed.

| Journey stage | Observed experience | Design interpretation and limit |
| --- | --- | --- |
| Entry and goal | Contrast offers “One flower. A different morning” and a Witness → Remember → Intervene trail. | The immediate beneficiary is Mina, giving the first loop a named person and a visible subgoal. This is observable presentation; motivation remains a human question. |
| First meaningful action | Visiting Bell Square and choosing its delivery observation first creates a draft. The visit counter remains unchanged until commit. | The player can inspect the resource effect before committing. The known route already told this run which district to choose, so these checks do not prove a newcomer would find it. |
| Failure/recovery boundary | A clue acquired in the first loop unlocks a later morning's intervention. The plan does not silently spend the visit. | A changed plan remains reversible before commit. No claim is made about how quickly a player understands the schedule or Fracture. |
| Consequence | In loop two, preparing the route changes Mina's status to safe; the ledger, map label, memory trail and crossing diagram reflect the sheltered well. | Multiple displays make the same causal outcome observable. The consequence diagram is below the map; on phone it requires substantial scrolling. |
| Stop or ending | Both modes release the day after the anchor sequence and offer an explicit restart. Restart returns to loop one. | The ending is reachable with actual controls. These automated runs intentionally know the route, so their fast completion is not difficulty evidence. |

Visual inspection: English desktop changed crossing, Japanese phone changed crossing, Chinese tablet Original ending. Text and controls fit their viewports; the Japanese phone page remains long and information-dense. Suggested next human observation: can a newcomer name Mina's problem, distinguish draft from commit, and find the map without facilitator direction? Record scroll/backtrack behavior and the first misunderstood term.

Selected real screenshots: `runs/2026-12-02T04-48-44.354Z-bell-capture/bell-map.png`, `bell-consequence.png`, `bell-goal.png`. They are browser element captures from actual Loop 2 Noon; no image composition or game-state injection.

## Vivid / Keeper's Frame 0.3.0

Runtime commit: `8eb9aa5622f9c0cbd7bbcb18d68546e0ace77b2c`. All 9 locale/viewport cases completed both Iona and Mara (`runs/2026-12-02T04-50-32.422Z-vivid/report.json`). A separate direct-stage case tested changed spatial outcomes and reload (`runs/2026-12-02T04-52-27.415Z-vivid-direct-stage/report.json`). The default 3D presentation loaded; these runs did not force the flat fallback. Complete 16-file inventories remained unchanged. No page error, failed request or horizontal overflow was observed.

| Journey stage | Observed experience | Design interpretation and limit |
| --- | --- | --- |
| Entry and goal | The collection leads to two characters/stories; Iona's harbour and Mara's room add visible objects and destination areas beneath the portrait or plan. | Each route now has a manipulable scene beyond successive story buttons. The test knew which story and evidence to open, so discovery is still unmeasured. |
| First meaningful action | Iona's route and signal evidence can be selected directly on the harbour. Mara's objects must be inspected/aligned before the room is arranged. | The original story context remains, while the later interaction differs between signalling and layout. |
| Failure and recovery | A wrong Iona bearing changes the ferry outcome; merely aiming east does not teleport it. A new signal commits the change. Mara's initial blocked room cannot open until a clear route is rehearsed. | The distinction between preparation and consequence is visible and testable. Whether the feedback is enough for a newcomer remains a human test question. |
| Consequence | Iona's safe signal visibly brings the ferry into the quay. Moving Mara's worktable to the window yields a repair around the visible chair joint; moving it to the wall leaves the sunlit tea bench as the social center. | Mara's room arrangement changes the authored outcome rather than only relabeling a selected ending. The small set of arrangements is still authored and should not be described as open-ended simulation. |
| Stop or ending | Iona permits a private memory placement and restores it on reload. Mara opens the room, offers revision without replaying the earlier story, and restores the changed outcome on reload. | The stopping points and return visit work. No replay desire or retention claim is established. |

Visual inspection: desktop harbour and room stages, full English Iona repair state, Japanese phone room rehearsal. The two-stage layouts are readable; on phone the spatial stage and action list occupy successive screenfuls, so next human observation should test whether players discover direct stage controls or rely entirely on the repeated button list. Full-page captures made while scrolled can place the off-screen fixed skip link inside the screenshot; subsequent capture tooling scrolls to top first. This is a capture limitation, not a demonstrated in-viewport overlay defect.

Selected real screenshots: `runs/2026-12-02T04-52-27.415Z-vivid-direct-stage/vivid-harbour.png` and `vivid-workshop.png`. Source evidence-only commit `41c6835fdb78b5aee17a14b52c0f8724afdf9d73` contains both under `docs/gamejam/redesign-2026-12-02/evidence/`; runtime is unchanged from the tested commit.

## Small Hours 0.3.0

Runtime commit: `02f78b80c6760922a7738530fd309aecfc03238b`. Final canonical report `runs/2026-12-02T05-09-13.204Z-small-hours/report.json`:12/12 cases passed. Nine paired UI simulations cover all locales and viewport/input groups; three additional phone cases cover explicit solo rehearsal. This is one automation supplying both roles, not evidence from two human participants or completion of the offline shared activity. Full12-file export inventory is unchanged.

| Journey stage | Observed experience | Design interpretation and limit |
| --- | --- | --- |
| Entry and goal | A short invitation offers paired play or solo rehearsal, followed by a scene and its impossible job. | The role and purpose are stated before naming objects. The paired route expects people to pass the same device; no online networking claim is established. |
| First meaningful action | A and B each type an object. A blank contribution cannot advance; B sees A's contribution before adding a response. | Participants supply content that remains visibly theirs. Automation verifies preservation, not the social quality of a real response. |
| Revision and recovery | Moving B changes the spatial relation. After testing one arrangement, moving it again invalidates that result and requires another test before agreement. | The player can compare consequences and revise. A key next human question is whether the fixed relations invite enough personal invention after the first scene. |
| Consequence | The stage and authored result change with the relation: for example, two named objects become a ferry in the night scene. | This is a small authored relation system incorporating personal text, not semantic understanding or arbitrary object simulation. |
| Stop or ending | Both written memory lines and the invention appear on the keepsake; actual SVG download preserves them. Revising from the keepsake retains the memory lines. Solo is identified as rehearsal. | A concrete artifact exists at the stopping point. Desire to keep/share it and actual two-person reciprocity remain human observations. |

Visual inspection: English desktop assembly and Simplified Chinese phone assembly. Both contributions, controls, changed stage and agreement action fit. The mobile flow remains vertically long, but the active goal and manipulation instructions sit close to the stage.

Touch observer correction: the first rapid-CDP matrix lost the first native tap after a near-instant movement sequence. The same symptom reproduced on untouched HTML controls; replacing game nodes was not sufficient to explain it. Original unchanged game bytes passed with normal chronological40ms movement spacing and immediate release→Test, without a post-release delay or retry (`runs/2026-12-02T05-08-43.943Z-small-hours-touch-debug/report.json`). All12 cases then passed using that same paced gesture. The earlier failed runs and diagnostic timestamp variants are retained; they are not presented as a fixed gameplay defect.

Selected screenshot: `runs/2026-12-02T05-09-13.204Z-small-hours/small-hours-workshop.png`, a real active stage with two typed contributions and the revised tested relation.

## Tom's Notebook / Margin Garden 0.2.0

Tested runtime source: `aef25380a6730d7b2aa9e447c9b6ddbf78e11ec8`. Final source `28768ca864b07967871ad5a78a3633e92778e5d9` changes only the authored browser test; independent `notebook-final-equivalence.json` confirms all10 actual exported files and the build-input fingerprint are identical. Final inventory: `546ca7e382396f68b9da6b09fc05e62fa932be7679f3badcd71659099b01ab7a`.

Canonical report `runs/2026-12-02T05-09-13.591Z-notebook/report.json`:12/12 cases passed. Nine locale/viewport journeys use actual drawn/erased paths, including chronological finger movement and immediate native Test taps on phones. Three additional journeys complete every folio with native Tab, arrows, Space and Enter. No state fixture or narrative-choice replacement completes the geometry.

| Journey stage | Observed experience | Design interpretation and limit |
| --- | --- | --- |
| Entry and goal | The first folio shows water, a seed and a large thirsty blot. The player draws the channel rather than choosing a prose response. | The desired change is present on the page. The known-route test already knows which geometric detour works; an uncoached player still needs to demonstrate that the instruction and symbols are sufficient. |
| First meaningful action | An empty page remains dry. A real straight ink stroke reaches the blot and fails; a detour can carry water to the seed. | Marks affect the simulation's path, and failure has a visible physical cause. This is materially different from the former intent buttons and from Bell's scheduled choices. |
| Failure and recovery | Erasing the failed channel permits a new route. An open shelter leaves sprouts exposed; closing it protects them. Erasing a gap breaks it again, and a drawn repair restores protection. | The same draw/erase verbs support different rules. Human tests should watch whether players understand the edge cases and can make reliable marks with a finger, especially around small gaps. |
| Consequence | Erasing two bramble barriers frees the moth; damaging the seed bank yields a distinct failure. Undo restores the successful corridor. | Erasure is a productive action with a constraint, rather than merely a reset tool. The checks verify cause and state, not subjective satisfaction. |
| Stop or ending | All three player-marked folios appear in the gallery. After opting into local saving, reload restores the last page and its usable marks. | There is a visible collection of the player's own changes. Physical-device comfort, fluent phrasing and willingness to replay remain unverified. |

Visual inspection: actual desktop water detour and erased moth corridor, plus Japanese phone repaired shelter. The paper, marks, status and primary actions are readable at the inspected viewport. Compared with the earlier text-choice product, the page now carries the interaction; the next human study should measure successful first marks, mistaken erase/draw mode switches, perceived ownership and any finger occlusion without a facilitator supplying coordinates.

Selected real screenshots: `runs/2026-12-02T05-09-13.591Z-notebook/notebook-water.png` and `notebook-ink-page.png`. They are direct screenshots of the actual paper surface after drawing/erasing and testing; no image editing or state injection.

## Publication boundary

The four canonical local matrices contain18 Bell cases,9 Vivid cases (both stories each),12 Small Hours cases and12 Notebook cases, plus the additional Vivid direct-stage counterfactual. They prove the described known routes on exact local bytes under nested `/IndiaGames/development/...` URLs. Root owns final public HTTPS asset parity and deployed-route checks. Until those finish, these reports do not assert that a public deployment is live. Human release, all-three-language review and physical desktop/phone/tablet approval remain separate.

# Line Rider — an authored ride, an unwanted gap, and a recoverable page

**Actor:** Notebook research agent, not a human participant. **Evidence class:** bounded hands-on play of a byte-pinned local snapshot of official browser Line Rider `2262.0`. This is not a completed sandbox game, an unaided first-player baseline, live-host gameplay verification, physical-device test or retention study.

## Identity and assistance

| Field | Observed scope |
|---|---|
| Official source | <https://www.linerider.com/>, visible version `2262.0`, retrieved December 2, 2026 |
| Actual play | December 2, 06:04:40–06:13:48 UTC; operator closed the session at 06:15:16 |
| Environment | Chromium `151.0.7922.173`, 1440×960 desktop viewport, pointer/keyboard commands, anonymous context |
| Prior knowledge | General knowledge of drawing a track and pressing Play; no previous hands-on Line Rider session in this task |
| External help before play | Search previews and the historical JayIsGames review were read during setup. Its suggested ramps and optional-challenge framing influenced the chosen task; the operator chose an out-and-back goal. This was therefore informed play, not an uncoached discovery study |
| In-game help | Automatically opened Quick Start explained one-sided lines and left-to-right floor direction. Later contextual messages explained pan reset, green decoration and Undo |
| User goal adopted by the operator | First make a safe slope, then change it into an out-and-back ride; inspect a deliberate gap, repair it, save and restore the creation |
| Sampling limits | 71 private driver commands include waits, captures and quit; six drags include one camera pan. These counts are not 71 meaningful player decisions. Playback was paused for inspection; no continuous video/audio or performance study |

### Live access and snapshot boundary

The official HTTPS landing page was actually displayed in an initial launch, including its version and a VR promotion. That interactive driver closed stdin before gameplay and required a new launch. A clean Chromium relaunch then failed with `ERR_CERT_AUTHORITY_INVALID`. No TLS checks were disabled; no further trust-store mutation was attempted. Normal-TLS `curl` could retrieve the official public static files, so the coordinator authorized the separately labelled local-snapshot fallback used for gameplay below.

Seven downloaded files were served unchanged at a temporary local origin. External network requests were blocked during this snapshot session; web-font fallback, telemetry and unexercised network features are not equivalent to live operation. The app source was inspected only to locate asset dependencies, not to discover physics rules or inject solutions. All game actions used visible controls, pointer/keyboard input or its ordinary file input. Original game files and the operator-created track remain private; only authored research, hash provenance and representative screenshots are filed.

## Journey: intention → consequence → next intention

| UTC / reference | Operator prediction and input | What was actually visible | Consequence for the next action |
|---|---|---|---|
| 06:04:40–59 · [onboarding](../evidence/line-rider/01-onboarding.png) | Closed the VR promotion; pressed Play; read Quick Start | Blank editor, rider, drawing tools, playback strip and explicit one-sided-line explanation | A slope became a concrete first action; the editor did not supply a win objective |
| 06:05:29–35 | Drew a left-to-right descending pencil line and played it | Rider travelled along the line, left its endpoint and fell into empty space; paused at displayed `0:02:18` | A functioning line was insufficient for the operator's new goal: return safely rather than simply fall |
| 06:06:10–39 · [detached ramp](../evidence/line-rider/02-detached-ramp.png) | Pressed Stop, then added an upturn using the earlier screen position | Camera position had changed. The new upturn was detached from the first track; another playback still fell through empty space | This was an operator coordinate/pan mistake, not a reproduced physics defect. The failure made editing context part of the task |
| 06:07:20–56 | Used Ctrl+Z, panned the page and joined a new U-shaped return ramp at the actual endpoint | The detached addition disappeared. The rider reached the joined upturn while still on the sled; a contextual message offered `n` or double-click pan to recover the rider's view | A new intention arose from the visible geometry: inspect whether the rider would turn back |
| 06:08:43–06:09:10 · [return ride](../evidence/line-rider/03-return-ride.png) | Resumed, paused, resumed again | At displayed `0:03:29` the rider was lower on the return slope; by `0:05:14` it was travelling back toward the first slope, still visibly attached | The bounded out-and-back goal was observed. No level-complete screen or full-track mastery was claimed |
| 06:10:22–30 | Selected green and drew a large arch crossing the blue route; replayed | On-use help explicitly identified green as non-colliding decoration. The rider passed the crossing and continued on the physical route | The same hand could make scenery and terrain, with different stated rules. This was not a frame-matched controlled experiment |
| 06:11:21–26 · [erased gap](../evidence/line-rider/04-erased-gap.png) | Selected eraser and removed part of the uphill bend to try a gap | The paused rider state changed after deletion. Playback at displayed `0:02:39` showed an inverted/separated rider/sled arrangement near the missing section | Deletion was consequential; the hoped-for usable hop was not established |
| 06:12:00–01 · [same-frame repair](../evidence/line-rider/05-same-frame-repair.png) | Pressed Ctrl+Z while paused | At the same displayed `0:02:39`, the continuous line returned and the rider appeared attached on the slope | Repair could be inspected at the point of interest without replaying every earlier moment. This is stronger evidence than merely finding an Undo button |
| 06:12:02–40 · [save boundary](../evidence/line-rider/06-save-boundary.png) | Opened Save, named the track “Returning paper sled”, left “Save to File” selected and saved | UI warned that persistent browser storage was false and recommended a file; a `.track.json` download was produced | The operator had a concrete portable backup, not an assumption that the page would remember everything |
| 06:12:40–06:13:48 · [restored playback](../evidence/line-rider/07-restored-playback.png) | Reloaded; opened Load Track; imported the downloaded file; played again | Landing returned, list said “No Saved Tracks”; file import restored the named drawing and its playback through displayed `0:03:20` | Same-day file recovery worked in this local context. The empty list after choosing file save is not evidence of a live-host save bug |
| 06:15:16 · stop | Closed the research session after restore/replay | No win screen, reward gate or imposed gameplay timer forced the stop | This was an operator scope decision: the next questions concerned precision, different shapes and real players. It is not a spontaneous human continuation or retention measure |

![Gap failure at the inspected moment](../evidence/line-rider/04-erased-gap.png)

![Undo restores the continuous line and rider at the same displayed moment](../evidence/line-rider/05-same-frame-repair.png)

## Criticism from different perspectives

| Perspective | Supported by this attempt | Contrary evidence / limits | Implication to investigate for Notebook |
|---|---|---|---|
| Player | A mark acquired a clear consequence; a successful slope led to a self-authored return goal | The operator already knew the premise and saw suggested challenges. An unguided player may not invent a satisfying objective | Offer a legible initial stake, then observe whether people invent a second intention rather than obey another page |
| Systems designer | Joined geometry, line type and deletion changed the ride; same-frame repair exposed a causal difference | The camera caused a disconnected edit; a small gap produced a failure not predicted by the operator | Make geometric failure readable and replayable. Do not import infinite-camera and precision burdens merely to make ink more complex |
| Narrative designer | A vulnerable moving rider made the shape into a small enacted event: depart, climb, return, fall, recover | This is the observer's description, not evidence of player attachment. No authored character arc was assessed | Let actions carry an understandable event. More paragraphs or a cast swap alone would not reproduce that structure |
| Art / interaction | Minimal marks remained legible; green scenery allowed expression without changing collisions | Colour carried an important material distinction; its explanation appeared only after use | If functional and decorative ink coexist, distinguish them through labels/forms and recovery, not colour alone |
| Accessibility | Explicit Quick Start and contextual messages supplied important rules; keyboard Undo reduced repeated drawing | No touch, stylus, screen reader, motor-accessibility or localization test was performed. Icon-heavy controls and direction-sensitive drawing deserve targeted observation | Preserve Notebook's keyboard geometry alternative and generous input. Do not require stylish precision or a stylus to express intent |
| Operator / platform | File save, explicit storage warning and re-import made a bounded recovery contract visible | Live TLS gameplay, network features, sharing, video export and device persistence were not verified | A browser creative game needs trustworthy ownership/recovery alongside an inviting first action. Seeing some state return is not sufficient evidence of exact recovery |

## Public criticism cross-check — keep editions separate

[JayIsGames' 2006 Flash review and comments](https://www.jayisgames.com/review/line-rider.php) displayed 4.6/5 from 55 votes when retrieved. It described creative appeal while proposing optional challenges; commenters requested smoother drawing, erasure, Undo and sharing. Those historical omissions are not current `2262.0` findings: this attempt actually used an eraser, Undo and file save. The rating describes that old page's small voting set, not the current web build or general demand.

[Google Play's paid Android listing/reviews](https://play.google.com/store/apps/details?id=io.emergentstudios.linerider) supplied contrasting accounts: nostalgia and pen enjoyment; requests about viewing/panning and a map browser; a recent reviewer reported snapping/settings trouble on a named phone. These are self-reported, edition-specific experiences. They motivate questions about input, discovery and creation ownership, but neither prove those problems in the browser snapshot nor validate Notebook on phones. No review was posted or reviewer contacted.

The observed return ramp and repair support trying understandable causal playback. They do **not** establish that unconstrained drawing, simulation complexity, decorative ink, community sharing or “daily decisions” will make Notebook fun or retain people. See the [candidate comparison](../CANDIDATES.md); selection remains TBD pending the next evidence boundary.

## Reproducibility and exclusions

The private journal retains all 71 local-session commands and 28 snapshot entries. The private bundle also retains the initial live-landing capture, downloaded creation and unchanged source files; the TLS relaunch failure was observed in tool output, not in that local-session journal. [Capture hashes](../evidence/line-rider/README.md) and [official file provenance](../SOURCE-PROVENANCE.md) identify the filed evidence. This record does not require running a private local path: start at the cited official edition, follow its visible tools, and record any current version or behavior difference.

Not attempted: loops, acceleration-line mastery, audio synchronization, video export, track-sharing/community discovery, a fresh-browser-context file recovery, next-day return, production HTTPS gameplay, non-English text or physical mobile/stylus play. These remain limits, not silently completed roster criteria.

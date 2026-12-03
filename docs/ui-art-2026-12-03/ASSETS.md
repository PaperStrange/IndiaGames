# UI/art resource audit — 3 December 2026

This is a read-only inventory of the current previews and active hub presentation at main `278d21504f3f050d9ceeaa64feb790dfbd5829f5`. It adds no license, performance qualification or human approval. No new images, audio or fonts were acquired. `catalog.json` contains 29 entries: 17 actual files (including one embedded map and the font notice), seven generated visual groups and five system-font groups. The inventory does not count generated groups as independent files or add their container size to art totals.

[JSON inventory](catalog.json) · [CSV inventory](catalog.csv) · [Blank resource record](../../templates/game-demo/ART-ASSET-RECORD.json) · [Collection shortlist](COLLECTION.md) · [Workstream plan](PLAN.md)

The catalog pins every source and publication commit. File records contain byte counts and SHA-256; compare `git show <source_ref>:<source_path>` with the recorded digest and published path at `published_ref`. Bell's SVG is embedded as a base64 data URI in the generated HTML and must be decoded before comparison. Generated groups and system-font records intentionally have no independent file hash. The independent review verifies these records; no local-only command path is required to use the catalog.

## Concrete findings

| Product | Existing strengths | Gap or opportunity for the next version |
|---|---|---|
| Small Hours 0.3.1 | Room, outcome geometry, tokens and keepsake are source-defined SVG/CSS; no external art/font download. | No dedicated asset provenance entry for the inline icon set. Record whether paths were authored or adapted; keep player text out of public art collections. The keepsake is a player output, not permission to use their words in marketing. |
| Vivid 0.3.1 | Six standalone art files have editable SVG originals or a Blender generator; art README explicitly records project authorship. Named presentation roles already keep cast/story ownership separate from rendering. | Attach named custodian/reuse terms and lifecycle states to each file. Retain readable flat fallback; do not spend the art budget only on a 3D prop while interaction labels remain hard to read. Model metrics are not phone-FPS evidence. |
| Bell 0.3.1 | A compact label-free map is byte-identical inside the generated HTML; district labels remain localizable HTML. | `LICENSE` explicitly reserves content/art rights while permitting specific software portions under MIT. Do not propagate “MIT” to the whole art catalog or other games. Inline visuals need an explicit component record separate from code licensing. |
| Notebook 0.2.1 | `game/ASSETS.md` maps current materials to parent product sources, records original SVG/canvas drawings and preserves Caveat's SIL OFL 1.1. Material generation briefs are retained. | The bundle contains a **421,368-byte unused leather image**, about 38% of its 1,101,108-byte inventory. Removing it from a future allowlist can reduce distribution size; it is not evidence of 421 KB saved on first network load because unused files may never be fetched. Keep current immutable version intact. Name an art custodian and link the original generated-image/tool record if retained. |
| Hub | Four active, unedited real game captures have immutable source paths, hashes, dimensions, captions and honest agent-capture provenance. Total **512,820 bytes**. | Captures show 0.3.0/0.2.0 and say so; don't relabel them as current-patch captures. Existing issues #26/#27 require first-load and thumbnail readability observations, not just lower total byte counts. Full source images may be evidence while purpose-made thumbnail exports need their own transform/crop provenance. |

No standalone audio file exists in the four inspected exports. No direct authored playback marker was found in the inspected game source paths. That is an inventory observation, not a promise that sound could never help. Any sound experiment needs its own source, rights, loudness/loop metadata, mute/volume behavior and a visual equivalent for important events.

## Resource workflow

Use existing source directories rather than introducing four incompatible asset systems: Small Hours' `play/` inline art, Vivid's `play/art/source` and `public/art`, Bell's `assets/images`, Notebook's `game/public` and `game/ASSETS.md`. Keep a shared record schema on main and an owning record with each source branch. This is a working proposal; it does not silently rewrite release policy.

1. **Reference.** Record a stable source URL and the specific technique being studied. Competitor screenshots, supplied video, review captures and inspiration boards stay reference-only unless a separate reuse right is documented. A public URL is not a shipping license.
2. **Candidate.** Before importing a file for a new shipped version, record author/source, exact license or project provenance, attribution obligations and intended role. Separate tool-generated, project-authored and third-party resources; do not invent a copyright or license grant. Unknown external rights mean keep it in reference status, choose a clearly usable alternative, or obtain the missing permission.
3. **Editable source.** Preserve originals, generator/parameters, source revision and parent/derivative relation. For generated art retain the prompt/tool/date and input ownership if available. Never advertise a generated concept image as a gameplay capture.
4. **Export.** Derive only the formats actually used (SVG for scalable geometry, appropriately encoded raster material, tested GLB for 3D, deliberately selected fonts). Record bytes, dimensions, hash, compression/crop settings, semantic role and locale alt text. Do not bake essential instructions into images. Keep credits/license notices in the exact export.
5. **Technical review.** Check stale/unused assets, URL correctness, fallbacks, focus/target visibility, all three locales, enlargement/reduced motion and phone/tablet layouts. Use cold-cache network/decoding measurements on the exact build to set budgets; record test conditions before claiming faster load.
6. **Human observation.** Ask what the picture invites them to do, which object/state they noticed, what changed, and what makes them want to continue. Record source/build, locale, actual device, first impression, unprompted action, assistance and dissent. Asset polish and legibility do not establish fun, retention or market preference by themselves.
7. **Publish.** Keep one game per branch, create a new immutable preview version for runtime/art changes, update the catalog/capture/credits and then read back deployed bytes. Official release still requires the existing human/language/device approvals and master staging.

## Roles and practical handoffs

| Responsibility | Proposed owner role (not an accepted assignment) | Evidence to hand over |
|---|---|---|
| Scene/readability decisions | Each game's designer + art maintainer | Before/after same-state capture, state semantics, palette/type/spacing choices, unresolved alternatives |
| Resource provenance and derivatives | Owning game's art maintainer | Completed asset record, source/license or project-authorship evidence, editable original, export recipe |
| Runtime budget and deployment | Game engineer + hub publisher | Exact build file inventory, request/decoding evidence, fallback behavior, unused-file report |
| Rights decisions that remain genuinely unknown | Repository owner/asset creator | Explicit terms or permission only for the specific intended reuse; routine original-project work need not stop |
| Appeal, readability and input comfort | Fluent players/reviewers on actual devices | One original session record is useful immediately; no waiting for a 30-person cohort |

Human help is chiefly needed for accepted art/reviewer ownership, any missing original-asset receipts they possess, and the ongoing EN/JA/zh-Hans + desktop/phone/tablet observations. These do not block drafting differentiated directions or improving a reproducible technical problem.

## Suggested next checks

- Preserve current source/published hashes and inspect new remote changes before editing.
- Add art/UI task cards per game with one state-changing interaction as the vertical slice. Compare alternatives, not four reskins of the same panel layout.
- Inventory a **future** Notebook export with the unused leather copy removed, then compare file allowlist and requests before quantifying any benefit.
- Reproduce hub #26/#27 with cold-cache timing plus card-sized screenshots on actual devices. Keep source screenshot untouched; create a separately identified thumbnail derivative only if needed.
- Resolve explicit licensing/creation gaps before transferring art between games or distributing asset packs. The current record is provenance evidence, not a new license declaration.

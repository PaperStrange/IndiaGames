# Notebook — UI and art brief

[Workstream](README.md) · [Sequence](PLAN.md) · [Assets](ASSETS.md) · [Standalone handover](../handover/toms-notebook.md)

**December 3 source/capture audit; no new gameplay or human observation.** Inspected [a738233](https://github.com/PaperStrange/IndiaGames/tree/a7382336eb6f749268a71b065e4cf30f0190dbe0/game), runtime `1e5bfc24a625e2ae71ae1c1a43c72f053577739c`, development **0.2.1**. Original notebook product and old game remain separate.

![A player-drawn route carries water around a blot to a seed.](../../assets/hub/toms-notebook-redesign-0-2-0.png)

*Actual scripted 0.2.0 capture, December 2; historical visual reference, not proposed artwork. [Capture identity](../../data/hub-presentation.json).*

Notebook's visual verb is **draw, inspect, erase, repair**. Keep the player's ink as the main event; avoid Bell's district map, resource ledger and dialogue choices. The existing cream page, botanical figures and handwritten Latin titles offer material character, but the marks must remain more readable than their decoration.

| Candidate | First coherent slice | Falsifier / tradeoff |
| --- | --- | --- |
| A — living field sheet | Refine one waterway's nib/seed/blot and distinguish player ink, traversed path and failed contact. Use the current collision geometry; provide static feedback | Reject if attractive flow masks failure, implies different geometry or teaches tracing a single answer |
| B — conservation sheet | One existing folio with optional before/after inspection of the last test and revision. Distinguish authored and player marks by texture/shape plus labels | Reject if it reveals a hidden answer, creates tool bookkeeping or interrupts drawing; existing Undo/gallery may already suffice |

## Evidence and first tasks

The inspected [stylesheet](https://github.com/PaperStrange/IndiaGames/blob/a7382336eb6f749268a71b065e4cf30f0190dbe0/game/src/style.css) uses 10–12px phone help/story text. The canvas scales while geometry stays fixed. Check readability and finger occlusion on the actual page; source measurements alone do not prove a participant failure.

Prepare two six-beat boards for the same water folio: need, first mark, test response, failure contact, local repair, saved result. Keep room for multiple valid shapes. New delivery-order, habitat and conflicting-layer gameplay alternatives remain separately TBD; art presentation must not quietly select them.

Reuse the [existing asset record](https://github.com/PaperStrange/IndiaGames/blob/a7382336eb6f749268a71b065e4cf30f0190dbe0/game/ASSETS.md): original geometry, generated vellum with recorded briefs, and Caveat with its OFL notice. The original product's large art register contains references outside this game; they are not cleared shipping assets. The curator keeps product and game catalogs separate.

**Concrete cleanup candidate:** current export includes 421,368 bytes of unused leather texture. In a future version, review its export allowlist and required-file tests and remove it only if still unused. This reduces export/archive size; current CSS does not request it, so first-load savings are not established. Preserve all old bytes. The 403,648-byte Caveat font also warrants a measured subset-versus-system-font comparison, preserving required notices and glyph coverage.

## Verification and player question

Verify art/collision alignment, more than one valid route, ordered marks/Undo, focus after tool/page changes, reduced-motion feedback, saving, three locales, 200% text and narrow/tablet/desktop layouts. Compare transfer, decode, draw response and input occlusion at declared conditions. Do not infer Japanese/Chinese font quality from Latin handwriting.

Ask what a mark will do, where a test failed, what could be repaired and whether the player wants to try another shape. Record assistance and stop reasons. Appearance preference, expressive authorship and retention are different questions. Implementation belongs to **TN-19**; fresh human observations remain in TN-17. Neither candidate turns Notebook into a selection-driven story.

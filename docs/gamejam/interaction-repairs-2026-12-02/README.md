# Small Hours 0.3.1 — XML-safe keepsake export

## Plan committed before implementation

The current `0.3.0` development build accepts an object ending in U+FFFE. Completing the workshop and downloading a keepsake produces an SVG that Chromium rejects with `PCDATA invalid Char value 65534`. This was reproduced by one agent with deliberately synthetic clipboard input on December 2, 2026. Frequency in ordinary player input is unknown. It is a low-priority export robustness defect, not a finding about motivation, cooperation or enjoyment.

Baseline research HEAD: `a75bce911bb6d02cf948ef8b3912a2c8ab82f832`. Baseline runtime: `02f78b80c6760922a7738530fd309aecfc03238b`. The existing `xmlText` already strips illegal low controls but does not remove U+FFFE/U+FFFF or lone UTF-16 surrogates. The repair will enforce the XML 1.0 character ranges at serialization while preserving valid text and existing escaping.

Acceptance:

1. U+FFFE/U+FFFF, lone high/low surrogates and forbidden low controls cannot corrupt a downloaded SVG.
2. Valid surrogate pairs/astral characters, Japanese, Chinese, combining text, ZWJ sequences, tabs/newlines/carriage returns and ordinary punctuation remain legal and preserved; markup remains escaped.
3. A real file downloaded through the visible workshop journey parses and reopens as SVG in each supported locale. This is a browser artifact check, not an OS viewer or physical-device claim.
4. Existing rule, locale, privacy, optional-writing and SVG checks continue to pass. No new gameplay or translated copy is introduced.
5. Export committed bytes through the existing strict 12-file exporter to an external directory. Publish new immutable development version `0.3.1` only after independent review; retain `0.3.0` for comparison and existing human records.

Scope: `state.js` XML serializer, focused pure/browser regressions and this repair record. No private writing persistence, consent changes, policy changes, runtime dependencies or release approval. English/Japanese/Simplified Chinese fluent reviews and actual desktop/phone/tablet observations remain open.

Private original reproduction and 320px diagnostic journeys are retained by the coordinator. The latter completed 21 checkpoints (seven in each locale) without horizontal/control overflow or page errors; one agent operating both roles cannot establish pair experience. Fresh human-driven selection remains TBD.

## Result

Implementation and validation pending at this plan commit.

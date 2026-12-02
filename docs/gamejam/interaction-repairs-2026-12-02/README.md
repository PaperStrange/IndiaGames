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

Runtime source: **`9e8f4cabd04535ceaa0369ac15098ea852cc0123`**. The only public-file changes are `state.js` and the development README. The serializer now omits code points excluded by XML 1.0, with Unicode-aware matching that keeps complete valid surrogate pairs. In-page writing and rules remain unchanged. Plan commit: `f2e3482`.

| Verification | Observed result |
| --- | --- |
| Pure rules/export/locale checks | 28 passed, including every illegal low-control boundary, U+FFFE/U+FFFF, lone surrogates and preserved valid BMP/astral/combined text |
| Two strict committed exports | Identical 12-file inventories; 132643 bytes; inventory SHA-256 `1a7390606e524c2e08f707fd9b24cb07d34f48c1a954323e52726ca16c90337b` |
| Root and nested HTTP mounts | Each passed 33 optional-flow, 236 locale/SVG, 339 workshop and 30 new XML-clipboard checks |
| Optional timer | Three cases / nine checks passed, including actual 45-second expiry |
| Negative control | The new actual-download test failed against preserved `0.3.0` exactly when reopening the malformed SVG, after three input-preservation checks |
| Independent review | Exact runtime/export reviewed; 12 boundary cases and three actual downloads passed, including image decode |

[Inventory and verification summary](evidence/verification-summary.json) · [Root download records](evidence/xml-root.json) · [Nested download records](evidence/xml-nested.json). Original reproduction files, failed-test logs, complete drivers, exports and diagnostics remain private. Published synthetic input code points contain no player data. The independent reviewer used a separate harness; this implementation's own test result is not presented as independent review.

Reproduce from this checkout with Node 24, Python 3, Playwright 1.62.1 and installed Chromium (recorded 151.0.7922.173):

```sh
cd memorable-moments-game
npm test
PLAYWRIGHT_PATH=/path/to/playwright CHROMIUM_PATH=/path/to/chromium npm run verify:development -- --repo /absolute/path/to/checkout --commit 9e8f4cabd04535ceaa0369ac15098ea852cc0123 --output /new/external/evidence-directory
```

Keep `0.3.0` immutable. The proposed public route is `/IndiaGames/development/small-hours/0.3.1/`; actual deployment is the coordinator's next step and is not established by these local checks. Human formative records may use either version if they record it accurately; this patch changes no loop, copy or input semantics. New mechanic selection, accepted human bookings, fluent review and actual device observations remain pending.

# Independent verification and image provenance

Independent agent QA passed **12/12 cases**: nine English/Japanese/Simplified-Chinese × desktop/phone/tablet geometric journeys, plus three locale-specific complete keyboard journeys. Every geometric journey included blank state, spill, erasure/rerouting, open shelter, closing it, erased leak and repair, both bramble cuts, bank damage, Undo, gallery and saved return. Reported page/network errors: none. Phone input used paced native browser touch events and the first native Test tap immediately after release, with no post-release wait or retry.

Read the [independent report](independent-browser-report.json) and [final source equivalence receipt](final-equivalence.json). The report began on source `aef25380a6730d7b2aa9e447c9b6ddbf78e11ec8`. Final source is `28768ca864b07967871ad5a78a3633e92778e5d9`; only the permanent touch test driver changed. QA independently compared all ten runtime files and input fingerprints and verified exact equality. The final manifest and dashboard source comparison must use `28768ca864b07967871ad5a78a3633e92778e5d9`.

- Input SHA256: `3cf4fb7dd5b9da0d8a96a454208c8d7d2813216b7586b7f9413ff1aa9b39f5c0`
- Runtime inventory SHA256: `546ca7e382396f68b9da6b09fc05e62fa932be7679f3badcd71659099b01ab7a`
- Locale status: three complete draft catalogs; fluent review pending.
- Method limits: agent automation and viewport emulation, not human enjoyment, physical hardware or official-release qualification.

| Screenshot | Captured state | File SHA256 |
|---|---|---|
| [notebook-water.png](notebook-water.png) | Drawn route after spill/erase/recovery; water reaches the seed around the blot | `b9d7fa1252899e58dc03cd116988af467210eae175c62e5eb507564b05377464` |
| [notebook-ink-page.png](notebook-ink-page.png) | Erased bramble corridors after bank-damage Undo; moth reaches garden, bank intact | `537e7f357ffb4e8109e00422cb75e14084384c6041b472da64f1ecc27f79be7e` |

These are unaltered browser captures, not concept art or human-player records. Raw full-page capture sets and diagnostic scripts remain outside the repository. Main can pin these images to this documentation commit while binding the game to the final source commit above.

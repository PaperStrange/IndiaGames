# Independent review — Small Hours XML-safe export

Reviewed source: **`9e8f4cabd04535ceaa0369ac15098ea852cc0123`**, against `a75bce911bb6d02cf948ef8b3912a2c8ab82f832`. Reviewer: the dashboard agent, separate from the game repair author. This is code/artifact review, not human playtest or official release approval.

**Result: no blocking finding in this bounded repair.** XML serialization now removes only code points forbidden by XML 1.0 before the existing markup escaping. The Unicode-aware range preserves valid surrogate pairs. Visible objects, memory input, choices and state remain unchanged. The runtime change is confined to `state.js`; the development README declares 0.3.1 and the precise omission behavior. Test/export-runner additions cover the previously malformed download. No new dependency, persistence, gameplay rule or translation was introduced.

## Independent evidence

At **2026-12-02 09:43:52 UTC**, a separate harness checked all **12 exported files** against the committed Git blobs before opening the export over same-machine HTTP. Complete sorted inventory SHA-256:

`1a7390606e524c2e08f707fd9b24cb07d34f48c1a954323e52726ca16c90337b`

Twelve direct serializer cases passed: legal tab/newline/carriage-return, XML punctuation escaping, Japanese/Chinese, combining and emoji clusters, BMP boundaries, legal C1 controls, supplementary boundaries (including legal plane-ending noncharacters), forbidden low controls, U+FFFE/U+FFFF, isolated high/low surrogates and a mixed valid/invalid surrogate sequence. This includes preservation checks so that a fix which strips all non-ASCII or all supplementary text cannot pass.

Three separate **actual UI download journeys**, one each in English, Japanese and Simplified Chinese, contributed unusual objects, tested/agreed a workshop arrangement and supplied two memory lines. Each resulting file parsed without XML errors and decoded as a 720-pixel-wide SVG image. Japanese/Chinese, combining text, ZWJ family/astronaut emoji, literal markup and the ordinary memory text survived. U+FFFE/U+FFFF were absent from the download while the original visible input remained intact. Zero page errors were recorded.

| Download | SHA-256 |
| --- | --- |
| English | `0ef52c21f5d6bda37abd0045a81ac097382d0dceb232b18fd891874eb3cd26d1` |
| Japanese | `227aab44d5f2299a89919f8689ddcbc8fa5c8c510aef49da6b18440b08f4ca06` |
| Simplified Chinese | `2d775370c510820d3052ef76ea4024affbdf90f2acf574bb346847c26423abd2` |

The harness and original downloads are retained privately under `indiagames-sprint-2026-12-02/hub/`. Report SHA-256: `635f122458879e7b21ac0236352982a64ce355496e0512cf89fbfcd001f9bfb1`. Harness SHA-256: `bebf9bd497426c3a8d806064449c3d14a7e5195c58aac41f1540fc4fe64fefda`.

Chromium was **151.0.7922.173** with a 390 × 844 CSS-pixel viewport. The synthetic invalid characters are a defensive boundary reproduction; their frequency in ordinary use is unknown. The checks do not establish a physical phone, OS viewer, real pair, fluent translation review or human enjoyment. The author's broader export suites and the coordinator's exact public publication verification remain separately recorded checks. Existing 0.3.0 bytes must remain unchanged when publishing the new development version.

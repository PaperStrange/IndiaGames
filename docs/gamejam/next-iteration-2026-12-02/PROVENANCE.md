# Source and capture provenance

All times UTC on December 2, 2026. The observer was a browser agent. Screenshots below are unmodified page captures of actual visible interactions, not generated art or reconstructed states. No account was signed in; no unrelated personal screen content is included. Copyright in the competitor remains with its creators; the selected excerpts are filed to substantiate this critical research, not as reusable game assets.

## Official source identity

- Creator: [Team Bean Loop / Mosu](https://teambeanloop.itch.io/six-cats-under). The retrieved creator launcher named `https://html-classic.itch.zone/html/2267583/index.html`.
- Build manifest: product version `1.0`, Unity `2019.2.6f1`; retrieval completed 2026-12-02T06:04:27.435073+00:00.
- Acquisition used the configured system client with normal HTTPS certificate validation. Browser navigation failed certificate validation. No certificate bypass, trust-store change, authentication or general-purpose relay was used.
- Seven fixed files below were served unchanged from a private loopback server. The original launcher also references the external itch wrapper script `https://static.itch.io/htmlgame.js`; that request failed certificate validation in the browser. It was not replaced or silently patched. This is not a complete offline redistribution or proof of live-site compatibility.
- Browser diagnostics also include audio-autoplay warnings and a missing favicon. The game reached credits despite those conditions; there is no clean-console or audio-quality claim.
- Only launcher/build metadata was read for acquisition. No compiled game logic, private state or save content was inspected to determine moves. The downloaded game, helper and raw diagnostics are not committed.

| Official relative path | Bytes | SHA256 |
| --- | ---: | --- |
| `Build/UnityLoader.js` | 159236 | `3c1427188a1089905065b81e6bb0ab04f55ea50f17623e8828ca3e46a7ece73b` |
| `Build/web.data.unityweb` | 17706880 | `7ba4f1233bb02a0acb22eff50fd8f5a4e048d86ef51ddb2b7d7a1bbfe6885faa` |
| `Build/web.jpg` | 4485 | `28c9e5d4ff566d198c51b8f0f6d69e2c89322092aba98d077f0a92f2d1ab21e6` |
| `Build/web.json` | 537 | `11c46043da8fd7849d680d0f5a62726c1ed6d10dbaea006cb183b5ef361e0109` |
| `Build/web.wasm.code.unityweb` | 13606975 | `e4b1a012e09d35ad8ff1210c7fa1244da4df46aa6f4e0e4a47afe464db1a4171` |
| `Build/web.wasm.framework.unityweb` | 452987 | `b8ec32991178d2f0f0c8152b34d4fb9b7efd94fa603f7353bd39bff083b1286c` |
| `index.html` | 2114 | `e5b66dd1835a9d833d3a90440a4c3ab33a97cf3745ffd86bf73e9561f131d707` |

## Filed captures

Capture time is the helper request time, shortly before screenshot completion. Number gaps identify private redundant/transitional frames. The journey explains misleading provisional filenames.

| File | Capture request UTC | SHA256 |
| --- | --- | --- |
| [01-creator-arrival.png](evidence/01-creator-arrival.png) | 2026-12-02T06:03:01.675Z | `22e993bdad7419b7a084a1708825a8a77afef0d8d87be6b882383cc4b2bc76e7` |
| [06-cats-goal.png](evidence/06-cats-goal.png) | 2026-12-02T06:05:55.727Z | `a9967f8545b95e0544bfb06b4ffea19ad44439c3a491e455417804149b85cb43` |
| [13-clock-startles.png](evidence/13-clock-startles.png) | 2026-12-02T06:07:40.939Z | `e913959647d2da1e2b42723721c467ab44fa3806884a4f7cc4f2e1fcfea35980` |
| [22-remote-visible.png](evidence/22-remote-visible.png) | 2026-12-02T06:10:22.598Z | `75229115727d50fe851883480aa29a7188e63e6d6145ce9eedd1bd321f8fa0aa` |
| [24-remote-changes.png](evidence/24-remote-changes.png) | 2026-12-02T06:10:44.085Z | `9ba9592190714e1cda22fe43387632292d1aaef3ae5619fb941b6c058a0ff2a5` |
| [28-yarn-lure.png](evidence/28-yarn-lure.png) | 2026-12-02T06:12:13.460Z | `a905d6c9a26ab2ed0fd7f3d127ab3bdb850851e055fd18a1d2321bc177763921` |
| [35-towel-after-hint.png](evidence/35-towel-after-hint.png) | 2026-12-02T06:14:20.026Z | `5e5da7b85cb3887f898a2ac666e4f4ea3d4e957f88ecf2fae1afd8439a16d303` |
| [42-fish-consequence.png](evidence/42-fish-consequence.png) | 2026-12-02T06:16:28.005Z | `135ada782fe7c4321b1ff0e8c2b3d505221c5b93e6fd9ba80d630d7d4ed0f55e` |
| [46-heart-upper-string.png](evidence/46-heart-upper-string.png) | 2026-12-02T06:18:02.484Z | `8ebbe8894ff855b1835c820cfddbcc32039db04a81c6907eddd541a1541e1983` |
| [50-fan-delivers.png](evidence/50-fan-delivers.png) | 2026-12-02T06:19:13.433Z | `607d1f049bc1f6048f1a822482bd21276e21644a5f6159621e32ed0d09dfc54c` |
| [51-rescue-ending.png](evidence/51-rescue-ending.png) | 2026-12-02T06:19:36.046Z | `e8626bfe66cb2325b9bc85de3265589e052f4e747f87410b31fcf65437cbfc5c` |
| [55-reentry-title.png](evidence/55-reentry-title.png) | 2026-12-02T06:20:35.399Z | `852312bc431c6cff955fa4df736b128af4160b5761381002b6182fcf0b1f7290` |
| [56-reentry-new-opening.png](evidence/56-reentry-new-opening.png) | 2026-12-02T06:20:59.943Z | `bf1bfbb541396865bfb30400e778138fd9ab53768de2e6bf2cb18987c860fa04` |

## Private audit trail and restart

The private task workspace retains `driver.cjs`, `raw/actions.jsonl`, `raw/browser.log`, `raw/official-snapshot-inventory.json`, `raw/creator-page.html`, all captured PNGs and `official-snapshot/`. These local files are diagnostics, not portable public links. Creator-page HTML SHA256: `d8fccb2e5a5b9bae3d96ab002efc583f3b580186b642d244cfadf2e687c06a92`. Its metadata reported 4.8/5 and 7,720 ratings. Do not publish cookies, raw headers or profiles.

To reproduce independently: fetch the current canonical game branch, read the journey and assistance disclosure, download the seven official paths with normal TLS verification and compare hashes, then serve those files locally and operate the visible game. A changed hash is a new edition to record. Do not copy a solved save or bypass certificate validation. If using the live site, report that as a separate environment rather than silently replacing this record. The private browser/server were stopped after the session.

Vivid runtime identity remains `8eb9aa5622f9c0cbd7bbcb18d68546e0ace77b2c`. This documentation iteration is not a new playable build.

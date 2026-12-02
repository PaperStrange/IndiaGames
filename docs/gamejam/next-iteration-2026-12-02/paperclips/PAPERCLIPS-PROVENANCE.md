# Universal Paperclips — offline snapshot provenance

Downloaded 2026-12-02T06:03:00.518132+00:00 from the official HTTPS host with normal TLS verification. Files remain unmodified and private; only this manifest and selected gameplay captures accompany the research. This is **not** a live-browser deployment verification.

| Original URL | Local filename | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| https://www.decisionproblem.com/paperclips/index2.html | `index2.html` | 34994 | `526b148a2eabe6543c4964e625fc3bba53984b2c294415fdec939b077478b9cb` |
| https://www.decisionproblem.com/paperclips/interface.css?v2 | `interface.css` | 15902 | `ddb3078d0ec5499b12cc04680fdc1d157f2e5cc37ed1f4d6010ea5e16b5e88da` |
| https://www.decisionproblem.com/paperclips/combat.js?v3 | `combat.js` | 23856 | `c7226d012193c32a00bed53d7cb0119d4d3f91cb556b8e8d1b98dd3375be811a` |
| https://www.decisionproblem.com/paperclips/globals.js?v3 | `globals.js` | 3496 | `968abd83c7090f24b6817842b4453b6d24de0e03e06d7ccb5ec4d15bee520919` |
| https://www.decisionproblem.com/paperclips/projects.js?v3 | `projects.js` | 80149 | `05034c51809bc0632e8963e671c8e68c68604ca3643da291e0c6fabc86152774` |
| https://www.decisionproblem.com/paperclips/main.js?v3 | `main.js` | 209215 | `ee599076de868869e533490505189ddcb72dcc8748909ceeebe11e789f1b3a0a` |
| https://www.decisionproblem.com/paperclips/mobile-title.png | `mobile-title.png` | 315365 | `8eaaec8ec8f433ff1662d662b6da2557140efa50c3713e443ec12b1a605cc242` |
| https://www.decisionproblem.com/paperclips/apple_badge.svg | `apple_badge.svg` | 10804 | `a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f` |
| https://www.decisionproblem.com/paperclips/google_badge.svg | `google_badge.svg` | 5019 | `4225ff9706905f8cb4f0ae13e4385f0cc2083bb18c1a3128392ac5ee3e964ca8` |

The local entry was index2.html, served by a plain loopback HTTP server. No HTML, stylesheet or gameplay script was edited. External HTTPS requests, including analytics, were blocked in the browser context; there was no account or remote service dependency observed in the opening journey. Late-game audio/assets and live-site loading remain unverified. A fresh private browser profile isolated storage from any real player data.

The official live browser attempt failed with `net::ERR_CERT_AUTHORITY_INVALID`. Automatic approval review rejected a persistent NSS proxy-CA trust change; it was not retried or bypassed, and certificate verification was never disabled. Normal-TLS curl succeeded (HTTP 200), enabling this explicitly separate local-snapshot fallback. This is an environment limitation, not an observed game defect.

Research tooling: Node 24.19.0, Playwright 1.62.1, Chromium 151.0.7922.173, desktop viewport 1365×900. Game state and time were never injected or accelerated. Actions used visible controls via Playwright; bounded repeated click batches are disclosed as agent assistance. Screenshots and text reads occur fractions of a second apart while the game ticks, so their counters can differ slightly.

## Selected original captures

Captured by the research browser from the local snapshot. No image editing, cropping or generated artwork. The source game files remain private; these frames document the critique.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `paperclips-memory-before-close.png` | 87621 | `f2f579d3bdce2f5c79dc72f171efc2e68e5533dc4a9966004dde2e9521ded8fb` |
| `paperclips-opening.png` | 37455 | `425a4b6b96b4efb4485b95f95de0721f884101c32796d17e7167339b8467b105` |
| `paperclips-reentry-recovered.png` | 75064 | `ea6d0294f2edb3f9b256dcceed039661d0277667a27a8330117964bc2d21aeb3` |
| `paperclips-reentry-rollback.png` | 69064 | `50c369bab79983cac5ed0bd5307bc33b08456548fc7c0519069f92919369ba6b` |
| `paperclips-revtracker.png` | 78516 | `8187d6dcee012de028ef816fe6ee61fea33697d8f54eac158180641505e68673` |
| `paperclips-wire-and-computation.png` | 77864 | `36c23c962ed6b5f4637c87aa877a4a1cec3ed3a4ef925018ba105808257867f3` |

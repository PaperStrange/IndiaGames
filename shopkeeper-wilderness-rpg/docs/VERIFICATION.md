# Briar & Barter 0.1.0 — verification and delivery

Date: 2026-12-03. Branch: `shopkeeper-wilderness-rpg`. Base: refreshed `origin/main` at `90fe179418e7`. This is a private development demo, not an official release or human playtest result.

## Implemented

Three selectable professions; their distinct skills and daily merchandise transformations; six goods, six equipment choices and six temporary blessings; seeded outdoor routes, turn-based battles, a guardian and a complete ending; demand, three displays, price selection and six visitors per day; recoverable defeat, gear investment and local saves. Original self-contained SVG scenes, portraits, enemies and goods ship with the interface.

The [approved plan](PLAN.md) and [research record](RESEARCH.md) are included with the source. Permanent equipment is purchased at the shop in this slice; wilderness rewards are merchandise and temporary blessings. The broker appraises relics into sale goods; combat equipment is managed through the shared three-slot system. No full crafting tree or public release was added.

## Checks performed

| Check | Actual result |
|---|---|
| `npm run check` | JavaScript syntax checks pass. |
| `npm test` | **24 tests pass:** 20 game-rule tests and four storage-boundary tests. Each profession reaches victory through legal actions; tests also cover costs, capacity, double execution, seeded replay, class effects, defeat, banking, prices and corrupted saves. |
| `node tests/browser.mjs` | **11 browser checks pass**, using actual controls and read-only save inspection. A desktop Apothecary completes an ordinary battle, three days of trading and the guardian. |
| Save/resume | Reloaded a partially played battle; saved and displayed enemy HP and action points match. Reset cancellation preserves the save. |
| Touch layout | 900px and 390px emulated touch journeys complete a sale without horizontal overflow. Desktop/tablet are the intended devices; this is not physical-device certification. |
| Runtime | No JavaScript exceptions, error-level console messages or failed resource requests in the browser suite. |
| Preview file boundaries | Four intended runtime paths resolve; six document, directory and traversal paths are rejected. An HTTP request for the plan through the game server returns 404 as intended. |
| Visual inspection | Landing, shop, route, battle and tablet trading screenshots inspected. Enemy shields, current upgraded skill effects, defeat losses and keyboard target focus corrected during integration. Healing supplies can be used beside battle controls. |

The final browser report and selected screenshots are in [verification/](verification/). `runtime-manifest.json` binds evidence to SHA-256 hashes of the runtime and test files. Automated play is evidence of functional reachability, not enjoyment, retention, human comprehension, or a measured 15–20 minute session.

## Private preview

The restricted server is running on `0.0.0.0:3000`, mounted at `/shopkeeper-wilderness-rpg/`. It serves only the game HTML, CSS, JavaScript and art; repository documents and other projects are outside its exposed paths.

The owner enabled HTTP preview port 3000 on December 3. Cloud returned an owner-authenticated preview URL, delivered privately in the originating chat. The game HTML and JavaScript returned HTTP 200 on the backing service. An unauthenticated request to the hosted URL returned HTTP 403; an authenticated visit by the owner has not been observed by the agent. The preview depends on this Cloud runtime remaining available.

## Upload and remaining evaluation

The standalone branch contains the approved plan, source, tests, attributed research, original art and selected verification artifacts. The game and evidence were pushed at [`feeb609b37485aa97470417d695dd5b7ac281bea`](https://github.com/PaperStrange/IndiaGames/commit/feeb609b37485aa97470417d695dd5b7ac281bea); `git ls-remote` confirmed the same full SHA. The following delivery-record commit changes documentation only, with runtime hashes unchanged.

The owner can now play through the demo and use [PLAYTEST.md](PLAYTEST.md) to record whether route decisions, build choices and customer demand feel connected. Human testing, physical-device checks, additional languages and official-release approval remain unperformed.

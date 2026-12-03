# Briar & Barter

A little shop. A wild world. A complete single-player browser RPG demo: choose a profession, follow demand into the Elderwood, fight command battles, bring home stock, and build a livelihood in Briar Hollow.

**Source branch:** `shopkeeper-wilderness-rpg` · **Version:** 0.1.0 · **Audience:** private owner preview.

**Current preview status (December 3, 2026): stopped at the owner's request.** Port 3000 has no listening server. The Cloud preview port remains configured, but the game is unavailable there until the server is deliberately restarted.

The [approved implementation plan](docs/PLAN.md), [reference studies and video links](docs/RESEARCH.md), [art direction](docs/ART-DIRECTION.md), [systems contract](docs/CONTRACT.md), and [exact gameplay rules](docs/ENGINE-NOTES.md) accompany the source. [Verification](docs/VERIFICATION.md) records automated results, delivery history, and remaining evaluation. The [task ledger](tasks.json) distinguishes implementation from online availability.

## Play locally or on the Cloud computer

Requires Python 3.9+; there are no npm/runtime dependencies and no build step.

```sh
cd shopkeeper-wilderness-rpg
python3 scripts/serve.py --port 3000 --host 0.0.0.0
```

On the same computer, visit `http://localhost:3000/shopkeeper-wilderness-rpg/`. The server only exposes game runtime files. Repository documents, Git metadata, directory listings, tests, and arbitrary files are not served.

For a private Cloud link, configure HTTP preview port **3000** using **Edit Environment → HTTP Previews → Apply to this chat**. Use the exact authenticated URL returned for that port, followed by `/shopkeeper-wilderness-rpg/`. A Cloud-local address is not a remotely accessible link. The preview requires the runtime to stay available; it is not a public deployment.

## A merchant's first day

1. Choose Apothecary, Trailwarden, or Relic Broker. Each has a different combat skill and a daily way to improve merchandise.
2. Read demand, prepare equipment, and pack herbs, tonic, or provisions from the stockroom.
3. Choose routes through three clearings. Gathering is safe; battles offer blessings and richer finds. Return between encounters to keep your haul.
4. Set three displays and prices; serve six villagers. Unsold stock stays in the shop.
5. Buy equipment or a larger pack. Rest to restore health and start the next day.

Earn **150 coins in cumulative sales** and safely return the **Briar Guardian's seed**. The guardian appears after clearing three, from day three onward. Spending money does not reduce sales progress. Defeat loses carried goods and temporary blessings, but preserves banked stock, money, and purchased gear. Free safe gathering remains available, and there is no final-day deadline.

Mouse, touch, and keyboard are supported. Tab/Enter operate controls. In battle: **1** attack, **2** guard, **3** profession skill, **E** end turn. Click or focus an enemy to select it. **?** opens the guide. Sound is optional; every cue has a visual equivalent. Progress saves locally after completed actions; clearing site data removes the save. No personal data or analytics is sent.

## Verify

Requires Node 22+ for checks. No dependency installation is necessary for unit tests.

```sh
npm run check
npm test
```

The browser suite uses Playwright and Chromium already installed in the Cloud environment:

```sh
node tests/browser.mjs
```

Keep the server running for browser checks. Set `BASE_URL` if its address differs. Generated browser reports are under ignored `test-results/browser/`; selected evidence is preserved in `docs/verification/`. In a sandbox that blocks Chromium sockets, use the reviewed execution path; do not disable TLS or alter browser policy.

## Implementation boundaries

Static HTML/CSS and native JavaScript modules. `engine.js` owns pure state transitions; `content.js` owns authored definitions and tuning; `app.js` renders and adapts input; `storage.js` validates persistence; `art.js` contains original SVG illustrations. Research screenshots are attributed documentation and never appear in the game.

The demo contains three professions, six goods, six equipment choices, six blessings, three customer types, ordinary forest enemies and a guardian. Permanent gear is shop-bought; expedition rewards are sale goods and temporary blessings. English desktop/tablet play is the target. A narrow-browser sanity check does not certify phone or physical-device support. The 15–20 minute journey is a playtest target, not a measured human result. Official-release qualification and public publishing remain outside this private prototype.

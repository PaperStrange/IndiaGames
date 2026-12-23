# Measurements behind the cards A-32 and A-33

Made on 23 December 2026 for `docs/knowledge/art-direction.md`. They show which means of depth Phaser draws in the jam starter, and what a scene in three.js costs. Evidence class: agent measurement in headless Chromium with software drawing (SwiftShader) on one machine. No telephone and no graphics card was measured.

`TMPDIR` names an existing folder with an absolute path under `.scratch/` for every command that starts a browser.

## `phaser/`: depth in the built starter

Copy `templates/game-starter/` of `main` into a folder under `.scratch/`, put the two scripts beside its `package.json`, and run in that folder:

```sh
npm ci && npm run build
node probe-depth.mjs probe-depth-1.json
node probe-light-cost.mjs light-cost-1.json
```

`probe-depth.mjs` ran twice with the same result, `probe-depth-1.json`. The starter was the one of commit `a5fb6aa`, with Phaser 4.2.1.

## `three/`: the cost of a scene

One sheet bent in code, one light and one shadow map of 1024 by 1024, built from the description in `three-d-2026-12-23/ground-engines.md` (finding 7) at `c85f80a` on branch `ccr-b5f9f96b-8jmijd`.

```sh
npm ci
npx vite build --base ./
wc -c dist/assets/*.js && gzip -9c dist/assets/*.js | wc -c
node measure.mjs three-times-1.json
node measure.mjs three-times-2.json
```

A number in the result is the median of 40 frames after 10 warm-up frames, and each scene has three of them per run. The script takes Playwright from `/opt/node-tools/`.

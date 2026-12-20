# Vivid — small worlds, lasting traces

A browser anthology with two playable stories:

- **A Place for the Promise:** help Iona bring a ferry home, repair a lamp in an earlier memory, then choose where a private letter or approved public dedication belongs on a later visit.
- **The Unfinished Postcard:** uncover Mara’s workshop plan, move its table and tea bench, rehearse visitor routes, and open a layout you can revise on a later visit.

The technical package/release ID is `keepers-frame`. This source package is `0.3.1` (development preview); its visible version is derived from `package.json` in development and production builds. Human playtests and official release approval are pending. Approximate story durations in the collection are content estimates.

## Run and verify

Node ≥22.12, Chromium for browser checks, and npm are required. Runtime assets are local; install dependencies once, then serve the build from any ordinary static host.

```sh
npm ci
npm test
npm run build
npm run preview
npm run test:browser
npm run test:browser:locales
npm run test:browser:tableau
npm run test:browser:stage-layout
```

The Vite server uses `http://127.0.0.1:8112/`. Set `GAME_URL=http://127.0.0.1:8112/` for the tableau test (its independent static-server default is port 8131). `GAME_URL` can point browser checks at a separately served **built** candidate, including a nested path. `CHROMIUM_PATH` defaults to `/usr/bin/chromium`. Every browser run writes a new timestamped evidence folder; historical October 5 captures are preserved. Do not open index.html directly with file://.

`npm run build` also verifies that the emitted HTML badge agrees with the package and lockfile. To verify the same contract on an exported build, run `node scripts/check-build-version.mjs /path/to/export/build`. Keep the version in `package.json` and its generated lockfile; do not replace the HTML's `%PACKAGE_VERSION%` placeholder with another manually maintained version. The badge identifies a package version, while the candidate inventory still establishes exact shipped bytes.

Branch CI runs the same locked install, existing unit suite and build on Ubuntu24.04 with Node24.19.0. After building, `node --test scripts/check-build-version.test.mjs` verifies the guard against isolated valid/stale HTML and lock fixtures without changing the real inputs. See the [technical-freeze CI record](../../docs/gamejam/technical-freeze-2026-11-06/README.md) for actual local/remote status and retained attempts.

```sh
# Optional URL controls for facilitators / reproducible diagnostics
# ?flat=1#iona              force complete flat illustration mode
# ?profile=neutral#iona     separate neutral-return study profile
# #mara                     open the second story
```

The neutral profile is a study tool, not an invisible random assignment. Use only the assigned URL and a fresh profile during preregistered studies. Do not use developer save fixtures as participant evidence.

## Interaction and privacy

Mouse, pen, touch and keyboard share the same state rules. Dragging the scene is only a view preview; visible lean controls choose a viewpoint. Every placement also works by selecting the object, then its destination. Sketch alignment has a slider and step buttons. No action requires sound, sustained holding, simultaneous inputs or rapid timing. Reading & motion settings include reduced movement and flat illustration mode; OS reduced motion is respected.

Visits stay in this browser, separately for each story and study profile. No account, analytics or external dialogue service is used. Forgetting a story requires two deliberate clicks and affects only that story/profile. Iona's old `keepers-frame:v1` memory migrates without hiding what the old archive ending published. Unknown future and damaged records are preserved until explicit recovery or reset. If browser storage is unavailable, the current visit remains playable but cannot survive a reload.

## Project structure

`src/stories/` contains lazy story packs, writer-editable content and the unshipped recast fixture. `src/runtime/` handles pack validation, safe saves and session lifecycle. `src/renderers/` consumes presentation state; it never changes game rules. `src/app.js` implements shared HTML input and reading UI. `art/` contains source artwork and the Blender exporter; `public/art/` contains distributable assets. See [the story-authoring contract](src/stories/README.md) and [art provenance](art/README.md).

The small legacy `src/rules.js` / `src/content.js` and their eight tests remain as an isolated historical baseline. The shipped app imports story packs instead. They are not the new engine and should not receive new story features.

A new pack provides `createState`, `reduce`, `getViewModel`, `serialize`, `migrate`, manifest, validation states and scenario tests; register it in the catalog. Cast names and story IDs do not belong in shared input/rendering code. New mechanics must provide accessible controls and maintain renderer-independent truth. The build validates assets and writes `story-catalog.json` from the actual shipped manifests.

## Delivery boundary

Builds use relative URLs and bundle all required runtime dependencies. Serve the **exact** master candidate locally or on an agreed trusted LAN for manual review. The main dashboard and release policy explain promotion; master is not assumed to have a public Pages deployment. Both shipped stories require separate human evidence for the same build hash. Automated QA, screenshots, source analysis and agent competitor play do not satisfy that gate.

[Iteration decision and research](../../docs/gamejam/vivid-iteration-2026-10-21/DECISION.md) · [human-study preparation](../../docs/gamejam/vivid-iteration-2026-10-21/human-study/README.md)

The portable build includes `third-party-notices.txt` for bundled Three.js, Vite and Tone.js code; `scripts/check-build-version.mjs` fails a build whose notices lack the `LICENSE.md` of the installed `tone` package. Candidates 0.1.0–0.1.3 remain immutable on master. Version 0.1.1 added these notices; 0.1.2 added story-owned scene captions and accessible illustration labels; 0.1.3 corrected the shared alignment-helper layout. Version 0.1.4 derives and checks the gallery's package badge and adds a small inline collection icon; story reducers, save schemas, rendering bundles and art are unchanged from 0.1.3. Read the [November 6 verification and staging handoff](../../docs/gamejam/maintenance-2026-11-06/README.md) for actual test scope and remaining human work.


## December 2 development redesign

The live harbour answers bearing and rhythm with a visible ferry position and specific safe recovery. Recollection remains explicitly in the past. The new workshop lets the player select furniture directly in the plan, choose destinations, test visitor access, and revise an opening without resetting the story. Three viable arrangements have different activities; a blocked doorway or missing worktable prevents opening. Changing a plan invalidates its earlier rehearsal.

The common `scene.tableau` adapter displays pack-authored geometry and semantic events in both flat and 3D modes. It does not decide outcomes. All three locales have draft copy and identical semantic events; fluent approval is pending. Story save version2 migrates version1: old Mara endings preserve their interpretation without inventing a played room layout; old Iona privacy history remains intact. Historical0.1.4 candidates are unchanged.

See [redesign, evidence and human handoff](../../docs/gamejam/redesign-2026-12-02/README.md). A development preview does not count as human release approval.

## Workshop target repair · 0.3.1

The activity marker keeps its authored room position while its full localized label appears below the diagram. It can no longer cover a furniture/destination control. The generic stage expands vertically when translated or enlarged labels need more room. Rules, story outcomes, cast data and save schemas are unchanged. The stage-layout regression checks both stories across three locales, narrow phone/tablet widths, enlarged text, all twelve room arrangements and direct target hit tests. Set `STAGE_BUILD` and `STAGE_EVIDENCE` to test a separate exact export and retain a fresh report. See the [reproduction, validation and remaining limits](../../docs/gamejam/interaction-repairs-2026-12-02/README.md).

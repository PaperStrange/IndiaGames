# Restart note of the notebook studio

Brought up to date on 28 December 2026. The current version is 0.3.1.

## Done

- Version 0.3.1 is public at `development/toms-notebook/0.3.1/` on `main` since 23 December 2026 (pull request #81). Its source commit is `55cdd4e`.
- Page 1 shows the water on top of the line: a channel in overprint, 12 page units wide, with running teal dashes. `tests/look-browser.mjs` checks it.
- The build holds nine files and no picture from an image generator.
- The ja and zh-Hans texts are drafts until a fluent reader has reviewed them.
- Automated demo QA on 0.3.1 with Node 22.24.0: 8 unit tests, 6 export checks and all seven browser suites pass.
- `.github/workflows/notebook-game.yml` names version 0.3.1 in lines 35 and 36 since pull request #111 (merge commit `020634b`), and its check `standalone-game` passes with the export step.
- The journeys in Line Rider and Draw a Stickman for card TN-12 are recorded in `docs/competitor-learning-2026-12-24/` on `main` (pull request #94).

## Open

- 3D in this game is parked until after the jam, by the owner's decision of 28 December 2026.
- One person who plays 0.3.1 cold.
- Card TN-33: the next version is built with vite 8.4.6 or later.

## Steps of the next version

1. Cut a working branch from `toms_notebook` and set the new number in every place that holds it. `grep -rn "0\.3\.1" game --exclude-dir=node_modules --exclude-dir=dist` lists them:
   - `package.json` and `package-lock.json`;
   - `src/ink/content.ts`, the line `preview` in en, ja and zh-Hans, which the player sees;
   - `tests/export.test.mjs`, the default version;
   - the seven browser suites, the default of `--mount`;
   - `scripts/export.mjs`, the text on its use;
   - `README.md`, its title, its description of the version and its commands. Its sentence on the hosted versions also takes the last published version.

   The command also lists `ASSETS.md`, which keeps its number: the sentence there tells from which version the build holds no generated picture. This note is brought up to date by hand.
2. Ask for the owner's word on `.github/workflows/notebook-game.yml`. Lines 35 and 36 hold the version as literal text and change with every version. The file lies outside `game/`, so this word is needed each time. With it, change both lines on the same working branch: `standalone-game` fails while they name another version than `package.json`.
3. Do card TN-33 and the cards chosen for the version.
4. Run every check of the section "How to run" on the committed source.
5. Export from the committed source, then prepare `development/toms-notebook/<version>/` on a branch from `main`, with its build manifest, the task cards, the dashboard data, the handover section and the game's row in the record of origin (`docs/origin/README.md`, once it is on `main`).
6. Review and merge in this order. The lead does both merges.
   1. Run `/pr-review` on the game branch until the verdict reads "ready". It is merged with a merge commit, so that the source commit of the export stays in the history of `toms_notebook`.
   2. On the branch for `main`, set `reviewed_head` of this game in `data/source-manifest.json` to that merge commit and `qa_source_commit` to the source commit of the export.
   3. Run the dashboard check `tests/hub/browser.mjs`, then `/pr-review` on the branch for `main` until the verdict reads "ready". It is merged after that.
7. Read the published files back from the public address and compare their hashes with the build manifest, as `docs/PUBLISHING.md` on `main` describes.

## A change without a new version

The dashboard check on `main` makes two comparisons with the head of `toms_notebook`, both from the entry of this game in `data/source-manifest.json`:

- `reviewed_head` equals that head. After every merge into `toms_notebook` it takes the new merge commit.
- The paths in `runtime_scope` are the same at `qa_source_commit` and at that head. A change in `game/docs/` passes when `runtime_scope` leaves that folder out with `:(exclude)game/docs/**`. After a change anywhere else in `game/`, run the checks again and set `qa_source_commit` to the commit they ran on.

## How to run

In `game/`: `npm ci`, `npm test`, `npm run build`, `npm run test:export`, then `node tests/<suite>.mjs --out <new folder>` for `browser`, `touch-browser`, `first-minute-browser`, `feedback-browser`, `words-browser`, `look-browser` and `sound-browser`. Set `TMPDIR` to a folder under `.scratch/`, `NOTEBOOK_PLAYWRIGHT_MODULE` to `/opt/node-tools/node_modules/playwright/index.mjs` and `NOTEBOOK_CHROMIUM_EXECUTABLE` to the Playwright Chromium.

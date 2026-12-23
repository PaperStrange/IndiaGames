# Restart note of the notebook studio

Brought up to date on 23 December 2026, during package T2 (version 0.3.1).

## Done

- Working branch `fix/notebook-0.3.1-2026-12-23`, cut from `toms_notebook` at `2c058a4`.
- Page 1 shows the water on top of the line: a channel in overprint, 12 page units wide, with running teal dashes. The check in `tests/look-browser.mjs` fails on 0.3.0 in all 24 readings (0.0% to 0.5% of the trail visible) and passes on 0.3.1.
- The two pictures from an image generator are out of `public/`, the export list and its test. The build holds nine files.
- New words in three languages for the save hint, the width of a line, the trails and the water drop. The ja and zh-Hans texts are drafts.
- Automated demo QA on 0.3.1 with Node 22.24.0: 8 unit tests, 6 export checks and all seven browser suites pass.

## Open in T2

1. Export from the committed source, then `development/toms-notebook/0.3.1/` on a branch from `main` with its build manifest, the task card, the dashboard data and the handover section.
2. `/pr-review` on both branches until the verdict reads "ready". The lead merges. The game branch is merged with a merge commit, so that the source commit of the export stays in the history of `toms_notebook`.
3. `.github/workflows/notebook-game.yml` still names version 0.2.1 in two lines, so its runs end in failure since version 0.3.0. The file lies outside `game/`; the lead decides.

## Next packages

- T1, the live sample "The Furrow" on pages 1 and 3 with the view "Print". The study is on the branch `ccr-b5f9f96b-8jmijd`, folder `three-d-2026-12-23/`. Sheets still to read before T1: `design-light.md`, `ground-engines.md`, `ground-ai-reaction.md`, `ground-3d-craft.md` and the probes.
- T3, the record of origin, 29 to 31 December.
- Further journeys for card TN-12 in Line Rider and Draw a Stickman, by 29 December: what makes a player draw a second line there?
- T4 to T8 wait for the lead's word.

## How to run

In `game/`: `npm ci`, `npm test`, `npm run build`, `npm run test:export`, then `node tests/<suite>.mjs --out <new folder>` for `browser`, `touch-browser`, `first-minute-browser`, `feedback-browser`, `words-browser`, `look-browser` and `sound-browser`. Set `TMPDIR` to a folder under `.scratch/`, `NOTEBOOK_PLAYWRIGHT_MODULE` to `/opt/node-tools/node_modules/playwright/index.mjs` and `NOTEBOOK_CHROMIUM_EXECUTABLE` to the Playwright Chromium.

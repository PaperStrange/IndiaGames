# The Margin Garden · Notebook game 0.3.1

Three short spatial ink experiments share one notebook: draw a waterway around a thirsty blot, enclose two shoots against ash, then erase openings through brambles to admit a paper moth while preserving a seed bank. The marks themselves determine the result. These are exploratory mechanics, not a validated core or an official release.

English, Japanese and Simplified Chinese are included as draft translations. Pointer, browser touch and keyboard operate the same material grid. A stylus stores its pressure with each point; the line looks and works the same at every pressure. No account, API, OCR, backend or remote runtime dependency is used. The Enchanted Notebook private product is unchanged. Its five-second fade is deliberately deferred: causal marks remain visible and editable while the player thinks.

Version 0.3.1 prints the water on top of the line on page 1: a dark channel in overprint with running teal dashes, on at least 95% of its trail up to the cross that marks a stop (`tests/look-browser.mjs`). The build holds nine files, and its one picture is `favicon.svg`, written as code.

Version 0.2.1 keeps keyboard focus on controls after choosing a tool or changing preferences. Last-mark Undo returns to the page; page turns and gallery navigation have explicit focus targets. Keyboard transitions bring the target into view while pointer changes retain their scroll position. The [repair plan](../docs/gamejam/interaction-repairs-2026-12-02/PLAN.md) records the reproduced 0.2.0 defect and scope.

## Run and verify

Use Node 24+ in this directory:

```sh
npm ci
npm test
npm run build
npm run test:export
npm run test:browser -- --engine chromium --mount /IndiaGames/development/toms-notebook/0.3.1/ --out /absolute/private/qa
npm run export -- --version 0.3.1 --out /absolute/new/export
```

The browser harness starts its own local server and exercises all three folios, failures, erasure, repair, undo, gallery, local resume and language switching across three locales and desktop/phone/tablet viewports. Additional keyboard cases check native toolbar/preference navigation across that matrix, all-folio focus transitions at all three viewport sizes, and Tab-commit behavior. Chromium phone/tablet pointer cases send browser touch events; these are not physical-device tests. `NOTEBOOK_PLAYWRIGHT_MODULE` and `NOTEBOOK_CHROMIUM_EXECUTABLE` can point at installed Playwright/system Chromium. Evidence is written outside the repo unless deliberately filed after review.

The exporter retains the nine-file allowlist, deterministic input fingerprint, copy hash verification and refusal to overwrite destinations, export private product files or accept stale builds. Commit before immutable export; `--allow-dirty` explicitly labels an iterative development export. The hosted versions 0.1.0 to 0.3.0 remain separate and byte-unchanged.

## Cooperative structure

| Path | Responsibility |
|---|---|
| `src/ink/engine.ts` | Bounded stroke data, deterministic raster geometry, three material rules, failure paths, validation and isolated persistence |
| `src/ink/content.ts` | Authored story identity and complete-message catalogs; wording/cast can change independently of input and persistence |
| `src/main.ts` | Actual pen/eraser input, keyboard cursor, illustrated folios, retained-mark gallery and feedback |
| `src/style.css` | Responsive paper/garden presentation and reduced motion |
| `tests/ink.test.ts` | Geometry counterexamples, damage/repair, pressure equivalence, protected saves and locale completeness |
| `tests/browser.mjs` | Browser input journeys, viewport checks, captures and test report |
| `legacy/0.1.0/` | Byte-preserved phrase-choice source/tests, not bundled into the new game |

Three rules are bounded: ink conducts water, closed ink boundaries stop edge-entering ash, and clear paper permits moth movement. The 10-pixel material grid has a fixed 13-pixel pen radius and 25-pixel eraser radius. The bank needs at least 85% of its original ink; damaged cells and integrity are visible. These are geometric rules, not general fluid simulation, semantic handwriting recognition or a physics engine. Story wording is data-driven; a different material rule requires an engine change and tests.

## Recovery and privacy

Undo reverses the latest mark; an eraser removes touched segments; drawing repairs them. Restoring a page requires confirmation and leaves other folios intact. The gallery preserves ordered marks, including tap dots and erased regions. No active fading hides a solution.

Saving is opt-in under `toms-notebook.margin-garden.v2`. Product and Borrowed Words keys are never changed. Unknown, corrupt and future saves remain protected; denied/quota-limited storage leaves play in memory. Maximums are 120 marks per folio, 1,200 points per stroke and 30,000 total points. A stroke cap commits collected ink and asks the player to start another stroke. Page/total limits show recovery guidance; no prior valid folio is silently discarded.

See [the iteration record](../docs/gamejam/redesign-2026-12-02/README.md) and [human handoff](../docs/gamejam/redesign-2026-12-02/HUMAN-HANDOFF.md). Complete TN-12 research, fresh uncoached observations, fluent-language review and physical desktop/phone/tablet qualification remain open. November 20 has passed; no replacement launch date is inferred.

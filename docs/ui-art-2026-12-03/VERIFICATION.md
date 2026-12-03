# Verification scope · December 3, 2026

This delivery changes planning, asset records, handovers, task metadata and the dashboard's expandable UI/art table. It does **not** change a game runtime, current preview bytes, master candidates, release policy or the official release registry. No new gameplay session or appeal claim is supplied.

| Check | Observed result |
| --- | --- |
| Remote baseline | Main `278d21504f3f050d9ceeaa64feb790dfbd5829f5`; four source heads match the catalog pins |
| Task preservation | All 114 previous task objects unchanged; four proposed UI/art cards added; 74/118 done |
| Task generation | `python3 scripts/sync-dashboard.py` validates 118 tasks and acyclic dependencies |
| Release validation | `python3 scripts/validate-release.py --base-ref 278d21504f3f050d9ceeaa64feb790dfbd5829f5` passes with zero official releases |
| Existing hub suite | Four root/project-path × desktop/phone groups, eight extra scenarios and seven static checks pass; no errors; all 12 recorded input hashes match final files |
| Overview size | 647 visible words at desktop; 641 at phone, within the existing 650-word budget |
| Focused new-table journey | Expanded table at 1440px/390px has no horizontal overflow; each of SH-31/KF-38/TB-30/TN-19 opens the correct proposed task with no completion evidence and returns to the expanded overview; no page/console errors |
| Asset identity | Catalog contains 29 records: 17 file entries, seven embedded/procedural groups, five system-font groups. All 17 file records match pinned source and published bytes, including Bell's decoded embedded SVG |

The browser checks used installed Chromium and the existing Playwright harness against local HTTP. They establish layout/navigation in this environment, not physical-device comfort, fluent reading, player preference or public-browser gameplay. The pre-existing public-browser certificate limitation remains recorded in [PR39](https://github.com/PaperStrange/IndiaGames/pull/39#issuecomment-7383950080); normal-TLS deployment byte readback is a separate check.

Independent review and final public deployment evidence are recorded in this change's delivery PR. Before merging, CI must pass at the reviewed head. After merging, verify Pages publishes that exact main commit and read back the new plan/catalog/template, handovers and hub files. Do not describe a pre-merge local pass as an already deployed update.

Reproduce the hub suite with the repository's existing command, setting `PLAYWRIGHT_MODULE` to the installed Playwright module and `HUB_EVIDENCE_DIR` to a new output directory:

```sh
node tests/hub/browser.mjs
```

The catalog's [source pins and hash interpretation](ASSETS.md) make its file claims independently checkable. Current preview directories and `data/releases.json` must remain byte-identical to the baseline above. The first report predates correction of the four new cards' human-participation flags; the final suite was rerun on those corrected inputs. Human selection is required for a larger direction, while design boards and asset preparation can start now.

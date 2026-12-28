# Hub browser verification

Run after the interface and presentation metadata are stable. This checks the
static dashboard, not game playability, human research, physical devices or
GitHub protection settings.

Use the repository's full-history working checkout, with the reviewed fetched `origin/` refs
`master`, `memorable-moments-game`, `vivid-2.5d-photo-game`, and
`the-thirteenth-bell` and `toms_notebook`, plus the pinned historical commits from
`data/source-manifest.json`. An ordinary shallow or single-branch clone is not
enough for the source/candidate identity checks. The runner never fetches,
creates, switches, or updates refs; prepare those separately before running it.

```sh
PLAYWRIGHT_MODULE=/path/to/playwright HUB_EVIDENCE_DIR=/tmp/new-hub-run node tests/hub/browser.mjs
```

Use an installed Chromium executable via `CHROMIUM_PATH` if it is not
`/usr/bin/chromium`. The runner serves both `/` and `/IndiaGames/`, closes its
browser/server, and refuses an existing evidence directory. Reports include the
actual input hashes, failures, screenshots, and observation time. A successful
local run does not establish a live Pages deployment.

Coverage includes desktop and narrow layouts on both mounts, a tablet viewport,
all authored tasks and their filters/navigation, keyboard details, late-task and
legacy anchors, load failure/retry, and doubled computed font sizes. The latter
is a 200% text reflow check, not a browser zoom or physical-device test.

The block "Who made these games" on the overview is checked word for word with its
heading: it shows that heading and two paragraphs, and no other text. The
paragraphs equal the quote under "A line for the public demo site" in
[`docs/origin/README.md`](../../docs/origin/README.md), so a change of their
wording changes both files in one commit. The check also covers the link, the
Tab key, the font size and the contrast. The overview shows at most 650 visible
words beside the block with its heading; the report gives `visible_words` for the
whole page and `origin_statement_words` for the block with its heading.

The four-game checks preserve all 84 pre-November 14 task contracts, verify the Notebook lane/deep link, classify absent captures explicitly, and compare every linked development-preview file against its full inventory. Preview publication remains separate from candidate staging and the empty official registry.

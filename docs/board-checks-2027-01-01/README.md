# Checks of the plan board

Five scripts that measure a private one-file page. The page itself stays out of the repository.

| Script | What it checks |
|---|---|
| `checks/now-check.cjs` | The view "Now" at 390×844 and 1280×720, light and dark, and six more widths: words in sight, text size, contrast, targets, sideways scroll, requests, and a real press on every option, fold, step and tab |
| `checks/check.cjs` | The view "Board" at 360 and 1280 px, light and dark |
| `checks/views.cjs` | The row of tabs, the view "In one picture" and the view "Gantt" at 360 and 1280 px, light and dark |
| `checks/data-diff.cjs` | The differences between two files of the page in the data that the view "Board" reads |
| `checks/heights.cjs` | The page heights of the views "Board", "In one picture" and "Gantt" at 360 and 1280 px |

## How to run them

Put the page beside the folder `checks/` as `index.html`, below `.scratch/`, set `TMPDIR` as `CLAUDE.md` describes, and run from `checks/`:

```sh
node now-check.cjs
node check.cjs
node views.cjs
node data-diff.cjs <earlier file> <present file>
```

The first three end with an error when they find a problem. They need about 10, 15 and 30 seconds.

# Night 1, item 3: export of Out You Go! 0.1.0 and its start from a sub-path

Automated demo QA. No person played.

| Item | Value |
|---|---|
| Start (UTC) | 2026-12-29T08:23:19Z |
| End of the last browser check (UTC) | 2026-12-29T08:28:52Z |
| Game | out-you-go |
| Version | 0.1.0 |
| Source commit | 5f5a698a0b3369c117a05f0ff25fd2885268b815 (the head of the game's branch, checked out detached) |
| Export folder | `.scratch/night-export/development/out-you-go/0.1.0/` |
| Build manifest | `.scratch/night-export/out-you-go-0.1.0.json` |
| Build inventory SHA-256 | 00188c8e194261d4982efc61ffd55525addc109dba46fed58525c41e46b8fc82 |
| Official release | false (development preview) |

## Exported files

| File | Bytes | SHA-256 |
|---|---|---|
| index.html | 1770045 | 2a30549472c32a05db8813ce1d92a36897585b446c577aceda302fe6a8d4e579 |
| phaser-parts-licenses.txt | 10782 | dc1f2ea129e1d3f8b391775fac3aa3d70dafaef39b7cffdf6da53cc9c0852c7c |
| third-party-notices.txt | 7484 | 4c94ed381a09f963f708b06f64d49587b484c77dddad00d8b3ea162163c5c071 |
| vite-LICENSE.txt | 1162 | 667e5b2e4df46cf3e8720232143469e2823c353f6efdfa7d1d2aea7ea327c277 |

File count: 4. Total bytes: 1789473, equal to `build_bytes` in the manifest.

## Checks

### Step 1: export

Command: `scripts/export-development.sh out-you-go out-you-go <night-export folder>`, run in the checkout at the source commit. Exit code 0. The script ran its own full check before it wrote the folder.

Result of the script's own checks (from its log):

- Unit tests: 212 lines starting with `ok`, `# fail 0`.
- Session, frame, look (en, ja, zh-Hans), sound and layout checks: all passed with no page errors, console errors or failed requests.
- The log reports `browser checks passed: no page errors, console errors or failed requests along the way`.

Result: pass.

### Step 2: manifest against the exported files

Each file's SHA-256 in `build_files` equals the hash of the file in the export folder (all four match, see the table above). Each file's size sums to `build_bytes` (1770045 + 10782 + 7484 + 1162 = 1789473). `source_commit` equals `git rev-parse HEAD` (5f5a698a0b3369c117a05f0ff25fd2885268b815). `official_release` is false, and `public_path` is `development/out-you-go/0.1.0/`.

Result: pass.

### Step 3: start from a sub-path

Server: `python3 -m http.server 8731 --bind 127.0.0.1` on the export root, started by this run and stopped by its process id. Address checked: `http://127.0.0.1:8731/development/out-you-go/0.1.0/index.html` returned HTTP 200 and 1770045 bytes.

Result: pass.

### Step 4: browser play at 1280 x 720

Playwright script (Chromium, headless, `chromium.launch()`), page loaded at `http://127.0.0.1:8731/development/out-you-go/0.1.0/`. The script read the round through `window.game` and the play scene's `state` field. The test suite's hook `describeRound` is not in the exported build, so it was not used.

| Check | Result (numbers read) |
|---|---|
| Title scene shows after load | pass |
| Space, then Enter, starts the play scene | pass; play scene active, `secondsLeft` 59.93 |
| Clock goes down over 5 s of real time | pass; `secondsLeft` 59.92 at the start of the watch and 55.72 after 5 s (decrease 4.20 s) |
| P once: pause scene opens, clock stands still | pass; pause scene active; `secondsLeft` 55.68 at pause and 55.68 after 2 s |
| P again: round goes on | pass; pause scene closed; `secondsLeft` 55.25 at resume and 53.25 after 2 s (decrease 2.00 s) |
| Page errors | none |
| Console errors | none |
| Failed requests | none |
| HTTP responses with status 400 or more | none |
| Request hosts | `127.0.0.1:8731` and requests without a host (data or blob URLs); no external host |

The 5 s clock measurement read 4.20 s of game time. The game's step timer and the wall clock of the headless browser are not the same clock, so this figure is a reading and not a rate. The resume measurement over 2 s read exactly 2.00 s.

Result: pass.

## Console warnings (every one, in order of the log)

1. `The AudioContext was not allowed to start. It must be resumed (or created) after a user gesture on the page.` (2 times). The warning comes from the browser's autoplay rule. The Space press came before the first audio start in this run.
2. `[.WebGL-0x2a240038b000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels` (3 times, then a fourth line with the text "this message will no longer repeat"). The message comes from the headless GPU driver.

No console error was recorded.

## Not checked

- The export was not served from GitHub Pages. No pull request, no change of `main`, no upload was made.
- Touch input, phone and tablet sizes, and the Japanese and Simplified Chinese texts in this run were not played. The script used the default language of the page.
- The script did not take a screenshot and did not open any picture.
- The unit and browser checks were read from the export script's log. They were not run again.
- No human played this build.
- The sub-path was checked at one port (8731), on 127.0.0.1 only.

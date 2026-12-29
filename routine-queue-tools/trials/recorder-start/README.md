# The start of the sound recorder on a title screen

The probe behind finding F-20 of Practice 6, run on 29 December 2026 with Chromium 159.0.8154.112. It opens the title screen of a built game with the sound part of `scripts/capture-play.mjs`, starts a `MediaRecorder` and measures the milliseconds until its event `start`.

| File | What it holds | Command |
|---|---|---|
| `probe-recorder.mjs` | One trial. The variant `as-on-main` has the sound part of `main` at `3e72fd5`, and `with-silence` adds the change of `reports/capture-play-silent-title.diff`, a `ConstantSourceNode` with offset 0. | `node probe-recorder.mjs <game folder> <port> <as-on-main or with-silence>`, after `npm install && npm run build` in the game folder and with `TMPDIR` set as `CLAUDE.md` says |
| `probe-series.sh` | The series of 80 trials. Its variable `root` holds the folder with the two checkouts, `silent-title` at `79aa0ff1` and `silent-title-game` at `1390f000`. | `bash probe-series.sh > probe-series.txt` |
| `probe-series.txt` | The output of the series, one JSON object for each trial | |
| `git-trial.sh` | The Git steps of `/jam-night` and `/jam-wave` in a trial repository, after the review of the same day | `bash git-trial.sh` |

| Title screen | Without the change | With the change |
|---|---|---|
| Out You Go! at `1390f000` | 16 of 20 trials without a start within 15 seconds | 20 of 20 started |
| The starter's sample at `79aa0ff1` | 20 of 20 started | 20 of 20 started |

A start took between 47 and 116 milliseconds. Why the two games differ is open. Evidence class: automated demo QA.

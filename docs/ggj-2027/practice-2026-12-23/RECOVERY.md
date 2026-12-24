# Recovery by a new session: state of 24 December 2026

Written by the pitch practice session, which took the practice day over from the practice lead with `RESTART.md` alone. Evidence class: automated demo QA by an agent. Times in UTC. This file is also the restart note of the recovery step: a session that continues needs this file and `RESTART.md`.

The step stopped at 01:42 on the lead's word, because the week for all models read 97%. It continues after the reset of 26 December, 09:00; a wake-up of this session stands at 09:10.

## Measured

Machine: Node 22.24.0, npm 10.9.9. Every command that starts a browser ran with `TMPDIR` set to a folder under `.scratch/`.

| Step | From | To | Minutes | Result |
|---|---|---|---|---|
| Detached checkout of the branch at `d8c5310`, `RESTART.md` read | 01:22:38 | 01:22:48 | 0.2 | |
| `npm install` in `lovely-neighbours/` | 01:22:48 | 01:22:53 | 0.1 | passed |
| `npm run check` | 01:22:55 | 01:31:58 | 9.0 | passed: 64 unit tests and the browser, session, look and sound suites |
| From the checkout to the green check | 01:22:38 | 01:32:00 | 9.4 | |
| `node tests/quick.mjs 1 2`: `dist/index.html` from its file address, two rounds from start to restart by real keys | 01:32:28 | 01:33:02 | 0.6 | passed |
| `scripts/package-submission.sh ./lovely-neighbours lovely-neighbours <new output root>` in a second detached checkout at `374c444` | 01:33:09 | 01:42:23 | 9.2 | passed; its own install and full check are inside |
| From the checkout to the rebuilt package | 01:22:38 | 01:42:23 | 19.8 | |

`index.html` has the SHA-256 that `LOG.md` names, `845d1f524e3b8028f8ea794aa88a7e4700c44d776ac47c0c814afa3a96bb9098`, in the build of the check at `d8c5310` and in the export at `374c444`. The build manifest of the rebuilt package names the source commit `374c4446f5c625af8664460b0173c5d0f1b0be11`.

The rebuilt files, which nothing from 23 December can be compared with:

| File | Bytes | SHA-256 |
|---|---|---|
| `lovely-neighbours-0.1.0-build.zip` | 459195 | `9943ac21cb91026b7c24c9d3e7f7b9235c6de58e4f580524d42ed8e0462087c4` |
| `lovely-neighbours-0.1.0-source.zip` | 553523 | `1a2c631ad11347895159c9b99c8ff07ede0098836ef7718c7b3a3bdbf0e6cb36` |
| `lovely-neighbours-0.1.0.json` | 784 | `e29dd104bf78d74deb0fdf3791614c8fe2817a73a0940c4a1b2091e9dc66ee24` |

Readings: at 01:22 the 5-hour window 0%, the week for all models 95%, the claimed scope 71%. The lead's reading at 01:39: the week 97%, the claimed scope 75%.

## Observed about the restart note

Each point becomes an entry from F-33 on in `lovely-neighbours/FINDINGS.md`, in a new section for the restart note, with the wording that would have worked.

1. **The folder for the browser's files.** The note gives `npm run check` with no `TMPDIR`. The line stands in `CLAUDE.md` on `main` ("Running things here"); `CLAUDE.md` on this branch lacks it. `LOG.md` names the same departure for the agent of the cold play.
2. **"open `dist/index.html`".** The note names no command by which an agent opens the file and no test of what counts as opened. Found by a search of `lovely-neighbours/tests/`: the full check holds the step (`tests/session-browser.mjs`, "dist/index.html opened from its file:// address plays a round with duo from start to restart with sound"), and `node tests/quick.mjs` repeats it in 34 seconds.
3. **"about 8 minutes".** The full check took 9.0 minutes here. The form of 4.5 minutes with the four suites side by side is untried.
4. **The routines of the day.** The note's command `git show origin/main:.claude/skills/jam-night/SKILL.md` reads the head of `main`, which stood at `4c9397b` on 24 December. Against `78ee434` the night routine there differs in 15 lines, the ship routine in 9 and the three package scripts in 185. The text of the day is read with `git show 78ee434:.claude/skills/jam-night/SKILL.md`. On this branch the package scripts equal those of `78ee434`, and the night routine differs from it in 12 lines.
5. **The package.** The note points to `LOG.md`, which gives one command. Looked up in `scripts/package-submission.sh` and `scripts/export-development.sh`: the script packs `HEAD`, so the package of `374c444` needs a checkout at that commit (the head `d8c5310` changes `lovely-neighbours/DESIGN.md`, which the source zip holds); the export builds under `.scratch/` of that checkout and runs the full check again. No file names the commands and options that made the 29 pictures, the cover and the clip.
6. **What the machine took with it.** The build manifest, `SHA256SUMS` and the filled sheet stood under `.scratch/` alone. The committed `lovely-neighbours/SUBMISSION.md` reads "filled after the package" for the source commit, both zips and the play of the unzipped build. Git holds one hash of the package, that of `index.html`. A session that rebuilds the zips cannot show that they equal the zips of the evening, which at a jam the owner may have uploaded.
7. **Further files outside git that the note leaves unnamed.** `.scratch/keep/layout.mjs`, the script of F-25, and the command of the row "The unzipped file played from its file address" in `LOG.md`.
8. **The head of the branch.** The note names the branch and no commit, and it does not say that every commit is pushed. The checkpoint routine asks for the commit of each branch, read back from the remote.
9. **Where the new session is opened.** A session starts by name the agents of the branch it was opened on (`docs/ggj-2027/SWARM.md`, "A session for each game"). The note names no branch for it, and `.claude/` on this branch is older than the routines of the day.
10. **The reading.** The note gives the usage rule and no way to take the reading: the tool, the three fields and the stop values of the week. "The owner lifted the weekly limit" leaves the new session with no weekly stop value; this session received 97% and 90% in its brief.
11. **Where the new session writes.** The note asks for notes and minutes and names no file and no numbering for them.

Lines of `docs/ggj-2027/PLAYBOOK.md` on `main` at `4c9397b` that these points would change, for its owner: 47 (what a new session asks of the owner), 49 (every commit is pushed, while the package of line 68 is no commit), 68 and 72 (where the version that could be submitted, its manifest and its hashes are kept). The stop routine itself stands in `docs/ggj-2027/SWARM.md`, "A stop saves every row", and in `.claude/skills/checkpoint/SKILL.md`, step 3.

## Open, in this order

1. A usage reading, then the full check in its form of 4.5 minutes, timed.
2. The package script a second time with a new output root: are the two zips byte for byte the same as those in the table above?
3. The pictures, the cover and the clip with `scripts/capture-play.mjs`, timed, with the commands written down.
4. Whether `docs/ggj-2027/SWARM.md` on this branch tells a new session how to take the reading (point 10).
5. The entries from F-33 on in `lovely-neighbours/FINDINGS.md`, and a report to the lead with the three readings.
6. Then Q5, the test of the judge, on the lead's material: `docs/ggj-2027/practice-2026-12-24/Q5.md` on the branch `checkpoint/judge-test-2026-12-24`.

The working files of this step (logs, the rebuilt package) stand under `.scratch/recovery/` of the session's machine and are lost with it. Everything a session needs to repeat the step stands in this file.

Push with `git push origin HEAD:checkpoint/practice-run-lovely-neighbours-2026-12-23`.

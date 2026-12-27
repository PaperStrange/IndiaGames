# Restart note of the starter workshop, 27 December 2026

The starter workshop owns `templates/game-starter/` and the scripts `scripts/new-game.sh`, `scripts/export-development.sh` and `scripts/write-build-manifest.py`. This folder lets another session go on with its work. It stays on the branch `checkpoint/starter-workshop-state-2026-12-27`.

Every finished piece of work is on the remote. The container of the workshop holds no stash and no branch with commits that are missing on the remote.

## State

| Work | Branch and commit | State |
|---|---|---|
| Starter of 2 January 2027 | `main`, merge commit `79aa0ff15af1b4f837cd076d6909d53a2098dca6` (pull request #117; it also holds #108 and #114) | Merged on 27 December. In a fresh clone it passed the quick check and the full check with both modes and with two players alone, and the sample file for the table opened, started a round for two and saved its log (automated demo QA by an agent). The lead and the rehearsal desk have the id; the desk enters it in `docs/ggj-2027/REHEARSAL-2.md`. The starter stays as it is until the pair has played, except for a repair from the owner's laptop check. |
| Stage build (Q7 to Q9) | `plan/starter-demo-build-2026-12-23` at `7fd834f014d272e13a5bdb000befd4635caa58f4` (draft pull request #105) | Reviewed as "ready" at that commit. It holds `main` at `54b8478` and conflicts with `main` at `79aa0ff` in 15 files. |

## Next, in this order

1. **The owner's laptop check**, at the owner's sitting by 31 December, goes first when it comes. Its log was made on `ecda013`. A repair from it is on `main` before the day ends; its merge commit passes `check-named-commit.sh` in a new folder, and its id goes to the lead and the rehearsal desk.
2. **By 4 January** the rehearsal desk gets `CHANGED-KEYS.md`. On 7 January the owner checks the whole kit on the laptop with the stage build: both gamepads, the USB keyboard, a screen with its cable or adapter, and the sound.
3. **3 January, at the lead's word (around 09:15 UTC): `main` of that day goes into the stage build** with a merge commit, with what 2 January brought. The review of the stage build runs the same day, then the lead merges #105.
   - Files with conflicts: `scripts/new-game.sh`, and under `templates/game-starter/`: `README.md`, `index.html`, `package.json`, `src/main.js`, `src/modes.js`, `src/scenes/over-scene.js`, `src/scenes/title-scene.js`, `tests/browser.mjs`, `tests/layout-browser.mjs`, `tests/look-browser.mjs`, `tests/look-measures.mjs`, `tests/page.mjs`, `tests/session-browser.mjs`, `tests/sound-browser.mjs`.
   - What #114 and #117 brought also applies to the files that only the stage build has: `tests/stage-browser.mjs` starts with `assertBuildIsCurrent('dist')`, the layout check measures 14 CSS px on a phone and the long name in both text sizes, and `TAGLINE_RULES` stays complete.
   - The goal line needs a place in both text sizes, `usual` and `large`, on the play screen and on the result screen: at least 56 world px in `large`, under the figures of the field, with a rule in `tests/look-browser.mjs` like the one of the volume line.
   - `DEMO_MODE` of the stage build and `DEFAULT_MODE` of `main` are the same expression and take one name.
   - The suite for the frame rates, the suites side by side and the page text for a screen reader apply to the stage build too.
   - `stepAndReadGoal` in `tests/session-browser.mjs` also asks that no tween targets the goal, because it sees a fade by its strength only within the seconds of its own round.
   - `README.md` of the starter: the layout check took 18 to 24 seconds for one look on 26 December.
   - Then the full series (`stage-series/`, about 75 minutes), the description of #105, the scope classifier with `--since 7fd834f014d272e13a5bdb000befd4635caa58f4`, one review, the verdict as a comment. #105 leaves the draft state when the lead asks for it. After its merge the lead gets the merge commit, and the look studio reads both looks again.
4. **4 to 8 January (Q15)**: at most four repairs that the pair names, each with a check that fails on the commit the pair played; the stage build carried by hand into the game of rehearsal 3; one commit named for 9 January by the evening of the 8th.
5. No new feature from 9 January, repairs named by a person's reading until 20 January, the named commit of the jam on 21 January, no change after 22 January. No work on 1 January.

## Files in this folder

The scripts hold absolute paths of the workshop's container (`/home/user/IndiaGames/.scratch/...`). In another container the paths at their top are adapted, and each script goes into `templates/game-starter/.scratch/` of the checkout it reads.

| File | Use |
|---|---|
| `CHANGED-KEYS.md` | The keys and buttons that the stage build changes, for the rehearsal desk |
| `main-series/check-series.sh` | The full series for a change that goes to `main`: three mode settings, both looks, a suite that stops, a new game with its export, the checks of the repository |
| `main-series/check-modes.sh` | The full check with three mode settings and the checks of the repository |
| `main-series/check-named-commit.sh`, `main-series/open-sample.mjs` | The check of a named commit in a fresh clone, and the sample file opened and played for two |
| `main-series/only-solo.js`, `main-series/only-duo.js` | `src/modes.js` of `main` with one mode offered |
| `look-index/` | `src/looks/index.js` with Slant or House lights as the look of the game |
| `stage-series/check-everything.sh` | The full series of the stage build; it calls the other scripts of its folder |

The series of the stage build also needs a drawing `mote.png`, a recording `over.mp3` and a `README.md` with their lines in the Credits. The commands in `src/assets/README.md` of the stage build make such files from any photo and any recording.

## Rules in force for this work

- One agent at a time. A commit and a push after every step. No new agent from 75% of the 5-hour window or 95% of the week.
- Every command that runs npm, a browser or the Python tests gets `TMPDIR` as an absolute folder under `.scratch/` of the main checkout, without `..` and under 60 characters. `CLAUDE.md` on `main` has the line.
- No 3D library enters the starter. The files name the owner's site as "the owner's site" and give no timetable of it.
- The lead merges. News about the starter goes through the lead.

Local on purpose, under `.scratch/`:

- the logs, build copies and review folders, which are results of checks and can be made again; the verdicts stand as comments on the pull requests;
- the clones with a scaffolded `probe-game` in one or two commits, made by `scripts/new-game.sh` for a check of the scripts;
- four checkouts with a deliberate change for one check: `starter-solo` and `starter-duo` (one mode offered), `starter-before` (one added sound call that a check has to find), `lovely-before` (trial forms of the layout check in a copy of a practice game; the finished form is `tests/layout-browser.mjs` of the stage build);
- `starter-sound` at `1dd02b0`, an earlier state of `7edbb6d`, which is on `main`.

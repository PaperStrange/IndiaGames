# Tools of the routine queue

Helper scripts and models of the routine-queue session, saved on 26 December 2026 by an agent so that a later session finds them after the loss of a machine. This branch stays out of `main`. Copy the folder to `.scratch/run5/` of your checkout, because the scripts keep their working files beside themselves.

| File | What it does | Command |
|---|---|---|
| `main-checks.sh` | Runs the four checks of `main` in a checkout and classifies the change | `bash main-checks.sh <checkout> <new scope.json> [last reviewed commit]` |
| `readback.sh` | Compares the bytes that the Pages address serves with a merge commit. The variable `repository` holds the path of the repository. | `bash readback.sh <merge commit> <main before it>` |
| `readback-wait.sh` | Repeats the readback every 20 seconds, 30 times at most, until all files are the same | the same two arguments, after `git fetch origin main` |
| `sync-survey.sh` | Lists, for every worktree of the repository, the changed and the untracked files and whether a remote branch holds its head; then the local commits that no remote branch holds, the stashes and the clones under `.scratch/`. It fetches and changes no file. | `bash sync-survey.sh` |
| `sync-details.sh` | Names the untracked files of three worktrees, compares the clones with their remote and lists the scripts that are newer than this branch | `bash sync-details.sh` |
| `trials/` | The trials behind pull requests #103 and #107: the save of a pitch step in a throwaway repository (`save-trial.sh`, `save-trial-2.sh`), a second package from the same commit and the comparison of its hashes (`package-again.sh`, `compare-trial.sh`), the text that `document.body.innerText` returns (`innertext-trial.cjs`), the length of each design card in two commits (`card-lengths.sh`). Behind the repairs after Practice 5: the longest `TMPDIR` with which Chromium starts (`tmpdir-length.cjs`), a second game cut from the branch of the first (`second-game-trial.sh`), and three readers who name the theme of six rules (`theme-cards.md`, the texts and the answers) | The comment at the top of each script names its arguments |
| `mermaid-check/` | Parses and draws every mermaid chart of a Markdown file | `npm ci`, then `TMPDIR=<folder under .scratch/> node check.mjs <file.md>` |
| `models/beat_window.py`, `running_offset.py` | The models behind the design cards G-25 to G-28, with their output | `python3 <file>` (needs numpy) |
| `models/feint_duel.py` | The model behind card G-33, with its output | `python3 feint_duel.py` |
| `models/fisher_power.py` | The size of a test between awarded and other pitches (row "What the game master's words decide" of the plan) | `python3 fisher_power.py` |
| `models/awarded_texts.py`, `awarded.txt` | The texts of the 42 awarded games in the jam data. For a name with several entries the reader chooses the awarded one by `docs/ggj-2027/RESEARCH.md`. | `python3 awarded_texts.py <games.csv> awarded.txt`, with `games.csv` from the dataset that `RESEARCH.md` names (needs pandas) |

Evidence class of the models: agent model. The saved texts of the sources behind the cards are left out, because they belong to their authors; each card names its source.

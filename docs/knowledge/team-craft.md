# Team craft

Kept by the lead. The card format and the evidence classes are in [`README.md`](README.md).

## Cards

| Id | Lesson | Evidence | How to apply | Status |
|---|---|---|---|---|
| T-1 | A narrow brief costs a fraction of a broad one. Six agents, one at a time, on briefs that named the files and commands took a 5-hour usage window from 0% to 27%. Two agents on broad briefs took a window from 2% to 84%. | Agent measurement, 14 and 15 December 2026: the usage readings in `with-interest/CHECKPOINT.md` on branch `with-interest`. | A brief names the files to read, the commands to run and the one step to do, and forbids work outside it. The lead launches and integrates. | Confirmed by measurement |
| T-2 | The smaller model draws on the same usage allowance as the larger one. Six agents with the mechanical steps on the smaller model moved the weekly figure from 59% to 66%. | Agent measurement, 15 December 2026: the usage readings in `with-interest/CHECKPOINT.md` on branch `with-interest`. | The 5-hour usage figure sets how many agents run at once. Measuring steps go to the smaller model, because each step costs less there. | Hypothesis |
| T-3 | Commit after each step that passes its check. A stop at a usage limit then loses only the work of an agent that has written nothing yet. | Team rule (`CLAUDE.md`, "How work flows" and "Low allowance"). | Every brief ends with the commit and push of its own step. | Direction |
| T-4 | Inside a frame, a Phaser game receives the keyboard after one click only with `input.mouse.preventDefaultDown: false`; `autoFocus: false` keeps the game from asking for focus without a user action. | Agent measurement: the reviewer's frame script and the starter's browser suite (commit `5b4ea5c`). | The starter carries both settings and a frame check. A game made from an older copy takes them over. | Confirmed by measurement |
| T-5 | A published build is made from committed files only. A file that git ignores, such as a local `.env`, can change a build made in the working folder. | A finding of the automated reviewer on pull request 44, repaired in `4191d5e` with a `git archive` of `HEAD`. | `scripts/export-development.sh` builds from an archive of the commit. | Confirmed by measurement |
| T-6 | Bots that play in real time run one round at a time. With one page at a time the game clock stayed within -0.18 to 0.05 seconds of real time at 59 to 60 frames per second. | Agent measurement on With Interest, 15 December 2026: `npm run bots` in `with-interest/DESIGN.md` on branch `with-interest`, commit `462179f`. | A bot suite checks its own clock against real time and plays rounds in sequence. | Confirmed by measurement |
| T-7 | A review follows the iteration. A second review that read only the lines changed since the first confirmed twelve findings resolved and found nothing new. | Agent measurement: the two reviews of pull request 44. | The brief for a further review by `independent-reviewer` names the lines changed since the last review and the findings to confirm. | Confirmed by measurement |
| T-8 | A narrow brief, with the lead's calls around it, is budgeted at 5 percentage points of a 5-hour usage window when it runs alone, at 7 when briefs run together, and at 1.2 percentage points of the weekly figure. | Agent model from the readings in `with-interest/CHECKPOINT.md` on branch `with-interest`: on 15 December six briefs, run one at a time, took 27 percentage points of a window and 7 percentage points of the week; on 16 December about nine briefs, several of them resumed for repairs, and the lead's calls took 61 percentage points of a window in 58 minutes. | The producer sets the size of each wave from these figures (`docs/ggj-2027/SWARM.md`), and every wave records its own readings in the game's `WAVES.md`. | Hypothesis |

## Study list

1. How other small teams keep art and design knowledge in a repository so that it is read before work and updated after it.
2. Ways to measure a game's feel without eyes: frame timing, input-to-response delay, animation counts.

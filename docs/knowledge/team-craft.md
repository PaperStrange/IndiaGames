# Team craft

Kept by the lead. The card format and the evidence classes are in [`README.md`](README.md).

## Cards

| Id | Lesson | Evidence | How to apply | Status |
|---|---|---|---|---|
| T-1 | A narrow brief costs a fraction of a broad one. Six agents, one at a time, on briefs that named the files and commands took a 5-hour usage window from 0% to 27%. Two agents on broad briefs took a window from 2% to 84%. | Agent measurement, 15 December 2026, from the session's usage readings. | A brief names the files to read, the commands to run and the one step to do, and forbids work outside it. The lead launches and integrates. | Confirmed by measurement |
| T-2 | The smaller model draws on the same weekly allowance. Four agents at once, three of them on the smaller model, raised the weekly figure by ten points in forty minutes. | Agent measurement, 16 December 2026. | The number of agents running at once is set by the weekly figure. Measuring steps still go to the smaller model, because each step costs less there. | Confirmed by measurement |
| T-3 | Commit after each step that passes its check. Three stops at a usage limit lost only the work of agents that had written nothing yet. | Agent measurement, 14 to 16 December 2026. | Every brief ends with the commit and push of its own step. | Confirmed by measurement |
| T-4 | Inside a frame, a Phaser game receives the keyboard after one click only with `input.mouse.preventDefaultDown: false`; `autoFocus: false` keeps the game from asking for focus without a user action. | Agent measurement: the reviewer's frame script and the starter's browser suite (commit `5b4ea5c`). | The starter carries both settings and a frame check. A game made from an older copy takes them over. | Confirmed by measurement |
| T-5 | A published build is made from committed files only. A file that git ignores, such as a local `.env`, can change a build made in the working folder. | A finding of the automated reviewer on pull request 44, repaired in `4191d5e` with a `git archive` of `HEAD`. | `scripts/export-development.sh` builds from an archive of the commit. | Confirmed by measurement |
| T-6 | Bots that play in real time run one round at a time. Six pages in parallel ran at 18 to 23 frames per second and the game clock drifted; one page ran at about 56. | Agent measurement on With Interest, 14 December 2026. | A bot suite checks its own clock against real time and plays rounds in sequence. | Confirmed by measurement |
| T-7 | A review follows the iteration. A second review that read only the lines changed since the first confirmed twelve findings resolved and found nothing new. | Agent measurement: the two reviews of pull request 44. | `/pr-review` sizes each review by what the iteration changed. | Confirmed by measurement |

## Study list

1. How other small teams keep art and design knowledge in a repository so that it is read before work and updated after it.
2. Ways to measure a game's feel without eyes: frame timing, input-to-response delay, animation counts.

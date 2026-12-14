# Checkpoint — 14 December 2026, 16:55 UTC

Written by the lead agent. The owner set a stop line at 95% of the 5-hour usage allowance. Usage stood at 82% at 16:51 UTC and the window resets at 21:20 UTC. New work stops here until the owner says to continue.

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `plan/ggj-preparation-2026-12-14` | `7e6c421` | Work in progress: the starter repairs from the review. Unchecked. |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | Work in progress: the borrow rule. Unchecked. |
| `main` | `c48e9a2` | Unchanged. No pull request is open. |

## Done, with the check that shows it

- **Independent review of `e094b21`** (plan branch): verdict "ready after listed fixes". Release gate 35 tests, release validator, dashboard sync, the starter's 8 unit tests and 13 browser checks, and the scaffold and export tools all ran clean in the reviewer's own checkout.
- **Document findings of the review** (2, 3, 8, 11 and the README links of 14): repaired in `cc92462`. `scripts/summarize-ggj-entries.py` ran again and its language counts match `docs/ggj-2027/RESEARCH.md`.
- **Scaffold of this game** (`935114f`): 8 unit tests, build and 13 browser checks passed on the unchanged copy of the starter.
- **Design record** (`DESIGN.md`, `4351bad`): complete. Design text by an agent.

## Changed and unchecked

- **Starter repairs** on the plan branch (`templates/game-starter/`, `scripts/new-game.sh`), as the engineer reported when it stopped. Code for all findings is written: `mouse.preventDefaultDown: false` with `autoFocus: false` in `src/main.js`, a mute control in the new `src/controls.js`, reduced motion in the new `src/motion.js`, larger text and targets, text keys that throw when missing, the small items. One-off measurements: inside a frame the click gave focus and ArrowRight moved the player from 640 to 782; at 844 × 390 the smallest text is 15.2 CSS px, targets are 47.7 × 47.7, and the widest line is 1163 of 1280 (ja). `npm test` passed with 12 tests. `tests/browser.mjs` was rewritten with the new checks and has never been executed, so `npm run check` has not run. The starter's `README.md` is untouched. Left open by the engineer: a touch tap inside a frame gives no keyboard focus, and M has no handler in the pause and result scenes.
- **Borrow rule** in this folder, as the engineer reported when it stopped: the game code is complete (no dash, no smashing, one loan at a time, a shade that takes a life stays with its marks and speed). The 12 unit tests passed and the 19 browser checks passed on the game code. `tests/bot.mjs` changed after that browser pass (its steering was rewritten), so `npm run check` as a whole has not run on the final state. `npm run bots` stopped on its own clock check (the game clock ran 0.33 seconds behind real time with two rounds in parallel), so no table exists. Measured: six parallel pages run at 18 to 23 frames per second, two at about 53, one at about 56. `README.md` here still describes the starter's sample game.

## Next steps, in order

1. **Starter repairs.** In a checkout of `plan/ggj-preparation-2026-12-14`: `cd templates/game-starter && npm ci && npm run build && npm run test:browser`, repair what fails, then `npm run check`. Add M to the pause and result scenes. Update the starter's `README.md`: the Focus line, the input line, the file table (`controls.js`, `motion.js`), "What has been checked", and under "Still open" the portrait numbers (390 × 844: text 8.5 CSS px, targets 26.8 CSS px) and the touch tap inside a frame. Run `scripts/new-game.sh` once in a throwaway repository.
2. **New review** of the exact resulting commit by `independent-reviewer`, limited to what changed since `e094b21`, until the verdict is "ready".
3. **Pull request** from `plan/ggj-preparation-2026-12-14` to `main`, title "Add the agent team, the game starter and the Global Game Jam 2027 preparation". The description names the checks, their evidence classes, the 3 routine and 46 governed paths, and what remains for humans. For the owner's decision in it: a squash merge keeps one commit subject on `main`; `AGENTS.md`, `CLAUDE.md` and `.claude/` become publicly served files.
4. **This game.** `npm install && npm run check` here. For the bots: run the engineer's drift measurement with one and with two parallel rounds, set `PARALLEL_ROUNDS` or `CLOCK_TOLERANCE_SECONDS` in `tests/borrow-bots.mjs` from the result, then `npm run bots`. With the earlier steering the never-borrow bot was caught on all three seeds; check the rewritten steering. Rewrite `README.md` for this game.
5. **Carry the starter's frame repair into this folder**, then publish the build as a private page for the owner.
6. **Read the bots table** with the ranges in `DESIGN.md`. The designer expects "always borrowing wins" at the opening numbers and has the next values ready: interest step 105, lender maximum 530, loan time 2 seconds.
7. **The owner plays** and answers one question: is the borrow verb worth building on?

## Waiting for the owner

- The word to continue after the allowance resets.
- The choice of a jam site and that site's rule on AI tools.

## Rehearsal clock

The pick arrived at 04:27 UTC. Work ran from 04:27 to 04:36 and from 16:26 to 16:55, with a stop in between when the usage allowance ran out. No playable build of the borrow rule exists yet.

## Lesson already visible

Three agents in parallel beside a lead session with a long history used a whole 5-hour allowance in about nine minutes, and about 80% of the next one in twenty-five. A 48-hour jam needs a usage plan: a fresh lead session per phase, one or two agents at a time, and checkpoints committed before each launch.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

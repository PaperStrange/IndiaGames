# Checkpoint — 15 December 2026, 00:28 UTC

Written by the lead agent. The owner set a stop line at 95% of the 5-hour usage allowance. The lead stopped the running workflow at 84%, at 00:26 UTC. The window resets at 04:50 UTC. Work continues when the owner says so.

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `plan/ggj-preparation-2026-12-14` | `5b4ea5c` | The starter repairs with their browser checks and the updated starter README. The second review has not started. |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | The borrow rule with the frame repair, the bots playing one round at a time, and the designer's tuning values. |
| `main` | `c48e9a2` | Unchanged. No pull request is open. |

Both working trees were clean at the stop: every change of the two engineers is in these commits.

## Done, with the check that shows it

- **First independent review** of `e094b21` (plan branch): verdict "ready after listed fixes".
- **Document findings of that review**: repaired in `cc92462`; the entry statistics ran again and match `docs/ggj-2027/RESEARCH.md`.
- **Design record** of this game (`DESIGN.md`): complete. Design text by an agent.

## Committed by the engineers, with no report received

Both engineers were stopped in the middle of their run, so the lead holds no result lines from them. Their brief was to commit after each step that passed its check.

- **Plan branch.** `f6fb7d6`: a mute control in every scene, one action per key press, and browser checks for frames, mute, reduced motion and phone sizes. `5b4ea5c`: the starter README describes input, focus, reduced motion, sizes and checks.
- **This game.** `4dffba5`: keyboard focus from one click inside a frame. `806114b`: the bots play one round at a time so the game clock keeps real time. `c20a674`: interest step 105, lender maximum 530, loan time 2 seconds, which is the designer's change for the reading "always borrowing wins outright". `6827bf1`: a further tuning edit that was in progress.

## Unchecked

- `npm run check` on the final commit of either branch, run by anyone other than the engineer who wrote it.
- The bots tables: none is recorded in `DESIGN.md`, and the reading of the last table is unknown.
- `README.md` in this folder still describes the starter's sample game.
- On the plan branch: the run of `scripts/new-game.sh` in a throwaway repository, the release gate, the release validator and the dashboard sync on `5b4ea5c`.

## Next steps, in order

1. **Plan branch**, in a checkout of `plan/ggj-preparation-2026-12-14`: `cd templates/game-starter && npm ci && npm run check`; from the root the release gate, `scripts/validate-release.py --base-ref origin/main` and `scripts/sync-dashboard.py`; one run of `scripts/new-game.sh` in a throwaway repository.
2. **Second review** by `independent-reviewer` of that exact commit: what changed since `e094b21`, each of the first review's findings 1 to 12, and the frame check in three kinds of frame. One repair round when findings remain.
3. **Pull request** from `plan/ggj-preparation-2026-12-14` to `main`, title "Add the agent team, the game starter and the Global Game Jam 2027 preparation". The description names the checks, their evidence classes, the routine and governed paths, and what remains for humans. For the owner's decision in it: a squash merge keeps one commit subject on `main`; `AGENTS.md`, `CLAUDE.md` and `.claude/` become publicly served files.
4. **This game**: `npm install && npm run check`, then `npm run bots`. Read the table with the ranges in `DESIGN.md`, apply its rule for at most two further tuning rounds, and record every table with its values under "Agent checks" in `DESIGN.md`.
5. **Rewrite `README.md` here** for this game, with what was checked and what is open. This copy does not carry the starter's later repairs: the on-screen mute control, reduced motion beyond shake and flash, larger text and targets on a landscape phone, and text keys that throw when missing.
6. **Publish the build as a private page** and check it in the viewer.
7. **The owner plays** and answers one question: is the borrow verb worth building on?

The stopped workflow is `finish-starter-review-and-game`, run `wf_2be91f34-31a`. None of its agent calls had finished, so a resumed run starts both engineers again from the committed state.

## Usage, measured

- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took the window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents in one workflow took a new window from 2% to 84%, about 3.4 points a minute.
- A call of the lead session costs about one point of the window, because this session carries the whole history since 4 December.

A window therefore holds about 25 minutes of two agents. For the remaining steps: one agent at a time, and a new lead session started from this file, `CLAUDE.md` and the memory notes.

## Waiting for the owner

- The word to continue, and whether to continue in this session or a new one.
- The choice of a jam site and that site's rule on AI tools.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55 and 23:57 to 00:26, about 67 minutes in all, each stretch ended by the usage allowance. A playable build of the borrow rule exists in the commits above; the owner has not seen it yet.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

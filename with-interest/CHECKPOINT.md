# Checkpoint — 15 December 2026, 05:17 UTC

Written by the lead agent. The window of the usage allowance reset at 04:50 UTC. Work continues when the owner says so.

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `plan/ggj-preparation-2026-12-14` | `5b4ea5c` | The starter repairs with their browser checks and the updated starter README. The second review has not started. |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | The borrow rule with the frame repair, the bots playing one round at a time, the designer's tuning values and the feel pass (price number, lender trail, loan warning, three sounds). |
| `main` | `c48e9a2` | Unchanged. No pull request is open. |

## Done, with the check that shows it

- **First independent review** of `e094b21` (plan branch): verdict "ready after listed fixes".
- **Document findings of that review**: repaired in `cc92462`; the entry statistics ran again and match `docs/ggj-2027/RESEARCH.md`.
- **Design record** of this game (`DESIGN.md`): complete. Design text by an agent.
- **Verification of the game** on `715e770`: `npm run check` passed with 12 unit tests passed and 0 failed, the Vite build ok, and 21 browser checks ok with no page errors, console errors or failed requests. Automated engineering evidence by an agent.
- **Bots reading**: the first reading applies. Always borrowing wins outright (score 1000.0 against 603.3, 45.0 seconds survived, above 34). Never-borrow reached second 45 on 3 of 3 seeds, and always-borrow took 16 to 18 loans per round (at least 9). The clock check passed (-0.18 to 0.05 s difference, 59 to 60 fps). The full table is in `DESIGN.md`. Tuning in force: loan time 2 s; interest step 105; lender speed maximum 530; shade arrivals first at 2 s, then every 2.4 s, minimum 0.9 s, speedup 0.05; shade base speed 110.
- **Feel pass** on `b20f826`: the price shows as "Speed 215, 320, 425, 530" above the lender when a loan ends; each loan mark is a larger disc and a marked lender draws a trail of 44 px per loan; the last second of a loan turns the ring red-pink and thick with four ticks; borrowing, the end of a loan and a refused press each have their own sound. `npm run check` passed with 12 unit tests and 24 browser checks and no page errors. Automated engineering evidence by an agent. The listening checklist with every number to change is in `src/sounds.js` (`LOAN_SOUNDS`, lines 16 to 28).
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, built from `with-interest` and private to the owner.

## Unchecked

- No person has listened to any sound or looked at the loan marks from two metres.
- The page check in the artifact viewer has not run: the viewer download record is dated 2026-12-14 04:22 UTC and needs the download step (`bundle --shell-latest`) run again.
- `npm run check` on the final commit of either branch, run by anyone other than the engineer who wrote it.
- The bots' full round ended differently in two consecutive runs (time up with score 540, then caught with score 585); both passed.
- `DESIGN.md` Must item 4 says a loan lasts 3 seconds, while `src/tuning.js` has `loan.seconds = 2`.
- `README.md` in this folder was rewritten for this game in an earlier step of this run; no person has read it.
- On the plan branch: the run of `scripts/new-game.sh` in a throwaway repository, the release gate, the release validator and the dashboard sync on `5b4ea5c`.

## Next steps, in order

1. **The owner plays** the page and answers two questions: is the borrow verb worth building on, and is it fun.
2. **Plan branch**, in a checkout of `plan/ggj-preparation-2026-12-14`: `cd templates/game-starter && npm ci && npm run check`; from the root the release gate, `scripts/validate-release.py --base-ref origin/main` and `scripts/sync-dashboard.py`; one run of `scripts/new-game.sh` in a throwaway repository. Then the second review by `independent-reviewer` of that exact commit: what changed since `e094b21`, each of the first review's findings 1 to 12, and the frame check in three kinds of frame. One repair round when findings remain. Then the pull request from `plan/ggj-preparation-2026-12-14` to `main`, title "Add the agent team, the game starter and the Global Game Jam 2027 preparation", with the checks, their evidence classes, the routine and governed paths, and what remains for humans. For the owner's decision in it: a squash merge keeps one commit subject on `main`; `AGENTS.md`, `CLAUDE.md` and `.claude/` become publicly served files.
3. **The owner chooses a jam site** and reads that site's rule on AI tools.

## Usage, measured

- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took the window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents in one workflow took a new window from 2% to 84%, about 3.4 points a minute.
- A call of the lead session costs about one point of the window, because this session carries the whole history since 4 December.
- This run used one agent at a time on narrow briefs, with the mechanical steps on a smaller model.

## Waiting for the owner

- The word to continue, and whether to continue in this session or a new one.
- The choice of a jam site and that site's rule on AI tools.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55 and 23:57 to 00:26, then a new window from 04:50 UTC. A playable build of the borrow rule with the feel pass exists on the play page above; the owner has not seen it yet.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

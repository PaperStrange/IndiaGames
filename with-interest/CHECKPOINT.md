# Checkpoint — 15 December 2026, 05:33 UTC

Written by the lead agent. Usage at this time: 27% of the 5-hour window (it resets at 09:50 UTC) and 66% of the weekly allowance (it resets on 19 December at 09:00 UTC). Nothing is running and nothing further is scheduled.

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `plan/ggj-preparation-2026-12-14` | `5b4ea5c` | Pull request #44 to `main` is open on this commit: https://github.com/PaperStrange/IndiaGames/pull/44 |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | The borrow rule with the frame repair, the designer's tuning values and the feel pass. |
| `main` | `c48e9a2` | Unchanged until the owner merges #44. |

## Done, with the check that shows it

- **Plan branch, commit `5b4ea5c`.** Starter: 12 unit tests and 31 browser checks pass. Release gate 35 tests, release validator (0 official releases) and dashboard sync (no change) pass. One run of `scripts/new-game.sh` in a throwaway repository printed its full list. The second independent review ran all of this in its own checkout, confirmed the twelve findings of the first review resolved, and returned "ready" with no finding. Development review by an agent.
- **Pull request #44**: opened on that commit. 52 paths change against `main`: 3 routine-hub, 49 governed. No path of `.github/CODEOWNERS`, no game build, design study, task card or release record changes.
- **This game, verification on `715e770`**: `npm run check` passed with 12 unit tests and 21 browser checks. Automated engineering evidence by an agent.
- **Bots table** (in `DESIGN.md`): always borrowing wins outright, score 1000.0 against 603.3, both policies survive 45.0 seconds on all three seeds. Tuning in force: loan time 2 s, interest step 105, lender speed maximum 530, shade base speed 110.
- **Feel pass on `b20f826`**: the lender's new speed rises as a number when a loan ends, each mark is a larger disc, a marked lender draws a trail, the last second of a loan turns the ring red-pink with four ticks, and borrowing, repaying and a refused press each have their own sound. `npm run check` passed with 12 unit tests and 24 browser checks. The listening checklist is the table `LOAN_SOUNDS` in `src/sounds.js`.
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, private to the owner. In the artifact viewer the page started and logged no error after one click on the canvas; WebGL was unavailable in that check.

## Unchecked

- No person has played this build, listened to a sound or looked at the marks.
- `DESIGN.md` Must item 4 says a loan lasts 3 seconds, while `src/tuning.js` has `loan.seconds = 2`.
- The bot's full round ended differently in two consecutive runs of the browser suite (time up, then caught); both passed.
- The deployed files of #44: the readback of the Pages URL follows the merge.

## Next steps, in order

1. **The owner plays** the page and answers two questions: is the borrow verb worth building on, and is it fun.
2. **The owner reviews and merges #44**, with two decisions named in its text: a squash merge, and `AGENTS.md`, `CLAUDE.md` and `.claude/` as publicly served files. After the merge: read the deployed files back from the Pages URL as `docs/PUBLISHING.md` describes and post the result in the pull request.
3. **Tuning after the owner's play.** The bots read "always borrowing wins outright" at the stronger numbers. The designer's rule in `DESIGN.md` names the next change for that case: the mote score during a loan goes from × 2 to × 1.5. `DESIGN.md` Must item 4 then takes the loan time in force.
4. **The owner chooses a jam site** and reads that site's rule on AI tools.
5. **The starter gains two players at one device**, before rehearsal 2 (`docs/ggj-2027/README.md`).

## Usage, measured

- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took a window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents on broad briefs took a window from 2% to 84%.
- 15 December, 04:56 to 05:33 UTC: six agents, one at a time on narrow briefs, the mechanical steps on a smaller model, and about fifteen calls of the lead took a window from 0% to 27% and the weekly figure from 59% to 66%. In that time they verified this game, published its page, made the feel pass, checked the plan branch and reviewed it.
- A call of the lead session costs about one point of the window, because this session carries the whole history since 4 December.

For a jam: narrow briefs that name files and commands, one agent at a time, mechanical steps on a smaller model, and a lead that launches and integrates.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

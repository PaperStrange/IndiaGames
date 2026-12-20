# Checkpoint — 20 December 2026, 05:00 UTC

Written by the lead agent. Usage at this time: 2% of the 5-hour window (it resets at 09:50 UTC) and 0% of the weekly Fable allowance (it resets on 26 December at 09:00 UTC). One agent is writing the polish sprint cards, and an automatic task continues the queue at 09:55 UTC.

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `main` | `996ce27` | Holds pull request #44 (agent team, game starter, jam preparation) and pull request #45 (knowledge base). Both were read back from the Pages address: 52 of 52 and 8 of 8 changed files match their merge commits. |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | The borrow rule with the frame repair, the designer's tuning values and the feel pass. |
| `governance/pr-auto-review-2026-12-16` | `d882166` | Pull request #46 to `main` is open on this commit, reviewed "ready", and waits on the owner's merge: https://github.com/PaperStrange/IndiaGames/pull/46 |
| `plan/polish-sprint-2026-12-16` | see `git log` | The sprint plan, the look options record, three audits of the four published games, and the repair cards in progress. No pull request yet. |
| `plan/swarm-layer-2026-12-17` | `793ebac` | Draft pull request #47, opened from another session of the owner: producer, market scout, wave routines, six gates. It changes the same lines of `CLAUDE.md` as #46. |

## Done, with the check that shows it

- **This game, verification on `715e770`**: `npm run check` passed with 12 unit tests and 21 browser checks. Automated engineering evidence by an agent.
- **Bots table** (in `DESIGN.md`): always borrowing wins outright, score 1000.0 against 603.3, both policies survive 45.0 seconds on all three seeds. Tuning in force: loan time 2 s, interest step 105, lender speed maximum 530, shade base speed 110.
- **Feel pass on `b20f826`**: the lender's new speed rises as a number when a loan ends, each mark is a larger disc, a marked lender draws a trail, the last second of a loan turns the ring red-pink with four ticks, and borrowing, repaying and a refused press each have their own sound. `npm run check` passed with 12 unit tests and 24 browser checks. The listening checklist is the table `LOAN_SOUNDS` in `src/sounds.js`.
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, private to the owner. In the artifact viewer the page started and logged no error after one click on the canvas; WebGL was unavailable in that check.
- **Knowledge base** (`docs/knowledge/` on `main`): 22 cards, two keeper roles, the routine `/learn`. Three rounds of independent review, the last "ready".
- **Automatic pull request review** (pull request #46): a classifier of changed paths with 58 tests and the routine `/pr-review`. Five findings of the automated reviewer Codex were reproduced and repaired; the independent review of the head is "ready".
- **Look options**: three looks for each of the four dashboard games on a private page, https://claude.ai/artifact/XRejuxfB5H3MGP4SbMnzna, with the record `docs/polish-sprint-2026-12-16/LOOK.md`. The page passed a numeric check at a phone-sized and a desktop-sized window.
- **Polish sprint audits** (`docs/polish-sprint-2026-12-16/AUDIT-*.md`): first minute and words, feedback and sound, touch frames and motion. Automated demo QA by an agent on emulated devices.

## Unchecked

- No person has played this build, listened to a sound or looked at the marks.
- No person has looked at the look options. The specimens are drawings by an agent.
- `DESIGN.md` Must item 4 says a loan lasts 3 seconds, while `src/tuning.js` has `loan.seconds = 2`.
- The bot's full round ended differently in two consecutive runs of the browser suite (time up, then caught); both passed.
- The task cards SH-31, KF-38 and TN-19 and "What is open" in `CLAUDE.md` still describe the visual studies of 3 December as awaiting the owner's decision. The owner rejected them on 16 December.

## Next steps, in order

1. **The owner plays** the page and answers two questions: is the borrow verb worth building on, and is it fun.
2. **The owner merges pull request #46** and decides on its open security thread. After the merge: read the deployed files back from the Pages address and post the result in the pull request.
3. **The owner picks a look** for each game on the look options page: one letter per game, or "none" with a remark.
4. **The owner trims the polish sprint cards** in `docs/polish-sprint-2026-12-16/CARDS.md`. The kept cards are repaired one game branch at a time, published as new versions, and brought to `main` through a pull request with `/pr-review`.
5. **Tuning after the owner's play.** The bots read "always borrowing wins outright" at the stronger numbers. The designer's rule in `DESIGN.md` names the next change for that case: the mote score during a loan goes from × 2 to × 1.5. `DESIGN.md` Must item 4 then takes the loan time in force.
6. **The owner chooses a jam site** and reads that site's rule on AI tools.
7. **The starter gains two players at one device**, before rehearsal 2 (`docs/ggj-2027/README.md`).

## Usage, measured

- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took a window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents on broad briefs took a window from 2% to 84%.
- 15 December, 04:56 to 05:33 UTC: six agents, one at a time on narrow briefs, the mechanical steps on a smaller model, and about fifteen calls of the lead took a window from 0% to 27% and the weekly figure from 59% to 66%. In that time they verified this game, published its page, made the feel pass, checked the plan branch and reviewed it.
- 16 December, 01:44 to 01:52 UTC: two agents and the lead's calls took a window from 71% to 84%.
- 16 December, 05:45 to 06:43 UTC: two to three agents at a time and the lead's calls took a window from 0% to 61% and the weekly Fable figure from 84% to 99%. That weekly figure reached 100% shortly after and blocked the session until its reset on 19 December at 09:00 UTC.
- A call of the lead session costs about one point of the window, because this session carries the whole history since 4 December.

For a jam: narrow briefs that name files and commands, agents on a model that leaves the lead's weekly allowance alone, and a lead that launches and integrates.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

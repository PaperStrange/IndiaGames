# Checkpoint — 21 December 2026, 08:15 UTC

Written by the routine-queue lead, a sub-session on the cheaper model created on 20 December 2026 by the project's lead session at the owner's instruction. The 5-hour window resets at 10:50 UTC; the weekly figure stands at 63%. The next run of the routine queue starts at 10:55 UTC.

The owner, 21 December 2026: "Merge pr #50, #51 and ensure there is no open pr left."

## The owner's words that govern this work

- 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 16 December 2026: "Set up an automatic task when 5 hour limit gone away and ignore the limit of [the lead's model] only, push forward your work hardly cause the date is urging for the GGJ". The goal is Global Game Jam 2027 (25 to 31 January 2027).
- 18 December 2026, the look per game: "For my choice, I would like to pick 3122 for each game" (recorded in `docs/polish-sprint-2026-12-16/LOOK.md`).
- 20 December 2026: "Merge pr 46 and 48, keep all the cards" (all 52 cards of `docs/polish-sprint-2026-12-16/CARDS.md` are kept) and "Yes, push the repaired cards onto the game branches" (by fast-forward, as each topic passes its game's checks).
- 20 December 2026, 05:28 UTC, the owner's role in the jam: "Source and player".
- 20 December 2026, about 16:05 UTC: "Merge the starter pr once the review is ready" and "Alright guide the sub session you have created, create more if needed cause I see there are 8 running tasks right now".
- 20 December 2026, 16:03 UTC, for the study of looks named as close to the owner's hand: "Yes, let agents look at pictures for the look study".

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `main` | `cad4d0d` | Holds pull requests #44 to #46 and #48 to #51. #50 (the owner's role, the play list, cards G-9 to G-12 and A-13 to A-18) and #51 (Small Hours 0.4.0, Keeper's Frame 0.4.0, The Thirteenth Bell 0.5.0, Tom's Notebook 0.3.0) merged on 21 December 2026 and were read back from the Pages address: 70 of 70 changed files match, and each new version loads and answers one opening action. |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | The borrow rule with the frame repair, the designer's tuning values and the feel pass. |
| `plan/owner-role-followup-2026-12-21` | see `git log` | "What is open" in `CLAUDE.md` at the state of 21 December, and the follow-up of the owner's role in `docs/knowledge/play-notes.md`; review and pull request to follow. |
| `plan/swarm-layer-2026-12-17` | `6305a2d` | Draft pull request #47, from another session of the owner, open with review findings; the lead session has asked the owner how to proceed. |
| `release/locale-device-contract-2026-11-06` | `f2a90c2` | Pull request #17, closed without a merge at the owner's instruction of 21 December; the branch stays. |
| `memorable-moments-game` | `a41c0b1` | Small Hours with every kept card, version 0.4.0. |
| `vivid-2.5d-photo-game` | `e23ca57` | Keeper's Frame with every kept card, version 0.4.0. KF-48 is repaired in part; KF-49 waits on a fluent reader. |
| `the-thirteenth-bell` | `9e87e12` | The Thirteenth Bell with every kept card, version 0.5.0. |
| `toms_notebook` | `2c058a4` | Tom's Notebook with every kept card, version 0.3.0. |

## Done, with the check that shows it

- **This game, verification on `715e770`**: `npm run check` passed with 12 unit tests and 21 browser checks. Automated engineering evidence by an agent.
- **Bots table** (in `DESIGN.md`): always borrowing wins outright, score 1000.0 against 603.3, both policies survive 45.0 seconds on all three seeds. Tuning in force: loan time 2 s, interest step 105, lender speed maximum 530, shade base speed 110.
- **Feel pass on `b20f826`**: the lender's new speed rises as a number when a loan ends, each mark is a larger disc, a marked lender draws a trail, the last second of a loan turns the ring red-pink with four ticks, and borrowing, repaying and a refused press each have their own sound. `npm run check` passed with 12 unit tests and 24 browser checks. The listening checklist is the table `LOAN_SOUNDS` in `src/sounds.js`.
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, private to the owner.
- **Polish sprint on the game branches**: all 52 kept cards, with the states in `docs/polish-sprint-2026-12-16/CARDS.md` on the branch of pull request #51. Each card has its own check in the game's browser suites, which failed before its repair. Each game's sound layer uses Tone.js 15.1.22, starts after a user gesture, has a mute control, schedules each start on a source strictly after the last one, and ships the library's MIT licence text. Fresh rebuilds of the four game commits are byte-identical to the four new exports. Automated demo QA by an agent.
- **Jam track**: the owner's role "Source and player" recorded with its tests; a play list of six jam-made browser games (sandbox, RTS, JRPG), each page load-checked by an agent; a study of games for two at one device; a study of four looks close to the owner's hand, with pictures looked at under the owner's permission.

## Unchecked

- No person has played this build, listened to a sound or looked at the marks.
- `DESIGN.md` Must item 4 says a loan lasts 3 seconds, while `src/tuning.js` has `loan.seconds = 2`.
- The bot's full round ended differently in two consecutive runs of the browser suite (time up, then caught); both passed.
- No person has looked at a look built from the owner's picks, listened to the sounds of the sprint, or read the new ja and zh-Hans lines.
- KF-48's target of 50 ms needs a physical GPU; headless software WebGL measured 50 to 150 ms.
- Commit e3fcd2a on `toms_notebook` had its message written through a heredoc, which `AGENTS.md` forbids; every brief since names `git commit -F` with a file written by the Write tool.

## Next steps, in order

1. **The owner plays** the page and answers two questions: is the borrow verb worth building on, and is it fun.
2. **The owner looks, listens and tries on a phone** by the list in the description of pull request #51, and answers yes or no to the look of each of the four starting points in `docs/knowledge/play-notes.md`.
3. **The owner plays the play list** in `docs/knowledge/play-notes.md` and gives three sentences per game, names five looks loved and three disliked, and one rule trick per genre.
4. **After pull request #47 merges**: team-craft cards for the lessons of 20 December, `/pr-review` named in the ship routine, a check in `/playtest` of the one enabled forward control at 390 × 844 and 1280 × 800, and the `play-notes.md` row in `docs/knowledge/README.md`.
5. **Tuning after the owner's play.** The designer's rule in `DESIGN.md` names the next change: the mote score during a loan goes from × 2 to × 1.5. `DESIGN.md` Must item 4 then takes the loan time in force.
6. **The owner chooses a jam site** and reads that site's rule on AI tools.

## Usage, measured

- The owner's sentence of 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took a window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents on broad briefs took a window from 2% to 84%.
- 15 December, 04:56 to 05:33 UTC: six agents, one at a time on narrow briefs, the mechanical steps on a smaller model, and about fifteen calls of the lead took a window from 0% to 27% and the weekly figure from 59% to 66%.
- 16 December, 01:44 to 01:52 UTC: two agents and the lead's calls took a window from 71% to 84%.
- 16 December, 05:45 to 06:43 UTC: about nine briefs, several of them resumed for repairs, with the lead's calls took the 5-hour window from 0% to 61% and the weekly figure of the lead's model from 84% to 99%. That weekly figure reached 100% shortly after and blocked the session until its reset on 19 December at 09:00 UTC.
- 20 December, the 5-hour window and the weekly figure of the lead's model: 04:53 UTC 2% and 0%; 05:00 21% and 4%; 05:14 38% and 5%; 05:26 60% and 9%; 05:33 78% and 12%; 09:55 5% and 16%; 10:25 39% and 21%; 15:00 0% and 22%; 15:54 57% and 29%.
- 20 December, 15:55 to 16:15 UTC, the routine-queue sub-session: four agents with clock limits, beside the parent's last agents, took the 5-hour window from 58% to 75%.
- 20 December, 19:55 to 23:25 UTC, the routine-queue sub-session alone: about thirty agents, at most five at a time, each with a clock limit, took the 5-hour window from 0% to 74% and the weekly figure from 50% to 61%. In that time they finished the 52 cards, four new versions, two pull requests with two review rounds each, and the jam track's records and studies.
- A call of the lead in its long conversation costs about 2 points of the 5-hour window and about 0.37 points of the weekly figure of the lead's model. An agent on the cheaper model costs about a quarter of a point of the window per minute and nothing of that weekly figure.
- Since 20 December a sub-session on the cheaper model leads the routine queue. Agents carry clock limits in their briefs, work in one checkout each, and hand over to each other through files or commit subjects.

For a jam: narrow briefs that name files and commands, agents on a model that leaves the lead's weekly allowance alone, and a lead that launches and integrates.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

# Checkpoint — 20 December 2026, 16:20 UTC

Written by the routine-queue lead, a sub-session on Opus created on 20 December 2026 by the project's lead session at the owner's instruction. Usage at this time: 75% of the 5-hour window (it resets at 19:50 UTC). The next run of the routine queue starts at 19:55 UTC.

## The owner's words that govern this work

- 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 16 December 2026: "Set up an automatic task when 5 hour limit gone away and ignore the limit of fable only, push forward your work hardly cause the date is urging for the GGJ". The goal is Global Game Jam 2027 (25 to 31 January 2027).
- 18 December 2026, the look per game: "For my choice, I would like to pick 3122 for each game" (recorded in `docs/polish-sprint-2026-12-16/LOOK.md`).
- 20 December 2026: "Merge pr 46 and 48, keep all the cards" (all 52 cards of `docs/polish-sprint-2026-12-16/CARDS.md` are kept) and "Yes, push the repaired cards onto the game branches" (by fast-forward, as each topic passes its game's checks).
- 20 December 2026, 05:28 UTC, the owner's role in the jam: "Source and player".
- 20 December 2026, about 16:05 UTC: "Merge the starter pr once the review is ready" and "Alright guide the sub session you have created, create more if needed cause I see there are 8 running tasks right now".
- 20 December 2026, 16:03 UTC, for the study of looks named as close to the owner's hand: "Yes, let agents look at pictures for the look study".

## Branches

| Branch | Remote commit | State |
|---|---|---|
| `main` | `8553528` | Holds pull requests #44, #45, #46 and #48. |
| `with-interest` (mirrored on `ccr-b5f9f96b-8jmijd`) | the commit that holds this file | The borrow rule with the frame repair, the designer's tuning values and the feel pass. |
| `plan/starter-two-players-2026-12-20` | `c8115e0` | The starter with two players at one device and three record edits. The parent session reviews it, opens its pull request and merges it when the review is "ready" and CI passes. |
| `plan/swarm-layer-2026-12-17` | `6305a2d` | Draft pull request #47, from another session of the owner. It waits on two citations from this file. |
| `research/two-players-one-device-2026-12-20` | `3ac5e89` | Cards G-9 to G-12 of `docs/knowledge/game-design.md`, from one article read in full. No pull request yet. |
| `memorable-moments-game` | `3461ec1` | Small Hours with the topics First minute; Touch, frames and motion; Feedback; Words (SH-44 waits for the version step). |
| `the-thirteenth-bell` | `74b1a76` | The Thirteenth Bell with every kept card except the sound card TB-40 and the look card TB-46. |
| `fix/sound-thirteenth-bell-2026-12-20` | `659da57` | TB-40 in progress: its sound check passes; `tests/localized-journey.cjs` fails with `EISDIR`; the Tone.js licence line in `README.md` is still to write. |
| `toms_notebook` | `27a5c3f` | Tom's Notebook with every kept card except the look card TN-29. |
| `fix/look-toms-notebook-2026-12-20` | `eda432a` | TN-29 in progress: the look record with the expected reaction of the owner, the look check, and the page chrome in the Overprint inks. The drawing in `game/src/main.ts` is still to build. |
| `vivid-2.5d-photo-game` | `1e02bf1` | Keeper's Frame with First minute. |
| `fix/polish-sprint-keepers-frame-2026-12-20` | `b11c32c` | KF-45 to KF-47; the parent's agent adds KF-48 and brings Touch onto the game branch until about 17:00 UTC. |

## Done, with the check that shows it

- **This game, verification on `715e770`**: `npm run check` passed with 12 unit tests and 21 browser checks. Automated engineering evidence by an agent.
- **Bots table** (in `DESIGN.md`): always borrowing wins outright, score 1000.0 against 603.3, both policies survive 45.0 seconds on all three seeds. Tuning in force: loan time 2 s, interest step 105, lender speed maximum 530, shade base speed 110.
- **Feel pass on `b20f826`**: the lender's new speed rises as a number when a loan ends, each mark is a larger disc, a marked lender draws a trail, the last second of a loan turns the ring red-pink with four ticks, and borrowing, repaying and a refused press each have their own sound. `npm run check` passed with 12 unit tests and 24 browser checks. The listening checklist is the table `LOAN_SOUNDS` in `src/sounds.js`.
- **Play page**: https://claude.ai/artifact/LsdxVVgm4h3VUqxZYxF8jG, version `1797311792-99b1`, private to the owner.
- **Polish sprint on the game branches**: Tom's Notebook through TN-28 and TN-24; The Thirteenth Bell through TB-45 except TB-40; Small Hours through SH-43 except SH-39 and SH-44; Keeper's Frame First minute. Each card has its own check in the game's browser suites. Automated demo QA by an agent.

## Unchecked

- No person has played this build, listened to a sound or looked at the marks.
- `DESIGN.md` Must item 4 says a loan lasts 3 seconds, while `src/tuning.js` has `loan.seconds = 2`.
- The bot's full round ended differently in two consecutive runs of the browser suite (time up, then caught); both passed.
- No person has looked at a look built from the owner's picks, listened to the sounds of the sprint, or read the new ja and zh-Hans lines.

## Next steps, in order

1. **The owner plays** the page and answers two questions: is the borrow verb worth building on, and is it fun.
2. **Routine queue, from 19:55 UTC**: Keeper's Frame Feedback (KF-41 to KF-43); the sound cards TB-40 (repair of `localized-journey`), KF-44 and SH-39; the look cards SH-45, KF-50, TB-46 and the drawing of TN-29; then one pull request to `main` with a new version of every complete game, its records and a list for the owner's eyes, ears and hands.
3. **Jam track, one agent per run**: the records of the owner's role in `docs/knowledge/play-notes.md`, a play list for the owner in sandbox, RTS and JRPG at jam size, and the study of looks close to the owner's hand, on `plan/owner-role-knowledge-2026-12-20`.
4. **Tuning after the owner's play.** The designer's rule in `DESIGN.md` names the next change: the mote score during a loan goes from × 2 to × 1.5. `DESIGN.md` Must item 4 then takes the loan time in force.
5. **The owner chooses a jam site** and reads that site's rule on AI tools.

## Usage, measured

- The owner's sentence of 14 December 2026, 16:51 UTC: "Keep an eye on the running tasks before 5hour allowance is approaching at 95% or more".
- 14 December, 16:26 to 16:51 UTC: three resumed agents and one new one beside the lead took a window to 82%.
- 14 to 15 December, 23:57 to 00:26 UTC: two agents on broad briefs took a window from 2% to 84%.
- 15 December, 04:56 to 05:33 UTC: six agents, one at a time on narrow briefs, the mechanical steps on a smaller model, and about fifteen calls of the lead took a window from 0% to 27% and the weekly figure from 59% to 66%.
- 16 December, 01:44 to 01:52 UTC: two agents and the lead's calls took a window from 71% to 84%.
- 16 December, 05:45 to 06:43 UTC: about nine briefs, several of them resumed for repairs, with the lead's calls took the 5-hour window from 0% to 61% and the weekly figure of the lead's model from 84% to 99%. That weekly figure reached 100% shortly after and blocked the session until its reset on 19 December at 09:00 UTC.
- 20 December, the 5-hour window and the weekly figure of the lead's model: 04:53 UTC 2% and 0%; 05:00 21% and 4%; 05:14 38% and 5%; 05:26 60% and 9%; 05:33 78% and 12%; 09:55 5% and 16%; 10:25 39% and 21%; 15:00 0% and 22%; 15:54 57% and 29%.
- 20 December, 15:55 to 16:15 UTC, the routine-queue sub-session: four agents with clock limits, beside the parent's last agents, took the 5-hour window from 58% to 75%.
- A call of the lead in its long conversation costs about 2 points of the 5-hour window and about 0.37 points of the weekly figure of the lead's model. An agent on Opus costs about a quarter of a point of the window per minute and nothing of that weekly figure.
- Since 20 December a sub-session on Opus leads the routine queue. Agents carry clock limits in their briefs, work in one checkout each, and hand over to each other through files or commit subjects.

For a jam: narrow briefs that name files and commands, agents on a model that leaves the lead's weekly allowance alone, and a lead that launches and integrates.

## Rehearsal clock

The pick arrived on 14 December at 04:27 UTC. Work ran 04:27 to 04:36, 16:26 to 16:55, 23:57 to 00:26 and 04:56 to 05:33, about 105 minutes in all. The first build the owner can play was published at 05:05 UTC on 15 December, and the build with the feel pass at 05:16 UTC.

Everything the owner paused stays paused: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.

# The note of the day: rehearsal 2, practice 7

## Now

Written by the lead (an agent) on 27 December 2026, 11:56 UTC, hour 1:51. The day started at 10:05 UTC, so hour h is 10:05 UTC plus h. The first playable stands on the branch since 11:47 (`147498f`), and one text of its pause screen is being repaired.

1. **What the pair would play now:** the sample of the starter, `fb3fd7b`. The first playable `147498f` plays from start to restart and has not passed the full check.
2. **Last full check that passed:** none today. On `147498f` (11:47 to 11:54, 387 seconds) every suite passed but one: the look check of plain reads the text "2 players" of the pause screen with a contrast of 2.81 (limit 4.5).
3. **Files the owner has:** none.
4. **The owner's answers, word for word** (the owner is played by session `session_01AqxdFf3kwSUFmFzMtm1Ln2`; every message for the owner is written in this chat and sent there with `send_message`):
   - 0:00: "/jam-kickoff Theme: Repair, for rehearsal 2. V12 G2 B1 R2"
   - 0:05: "The figure of the lead's model is A. Stop at A ____%, B ____%." A is the field `seven_day`, B the second weekly field (`usageScopes`). Both numbers came back blank, so the stop values read "not named by the owner", no weekly stop is in force, and the 5-hour window alone stops launches.
   - 0:47: "Pick 2, next 3"
   - Without a word, in force: the pair at 17:00 of the plan, which is hour 8, 18:05 UTC.
5. **Game:** `half-of-your-teapot` ("Half of Your Teapot", pitch 2 of the message, letter B in the pitch files), folder `half-of-your-teapot/`, local branch `half-of-your-teapot` in the main checkout, remote branch `checkpoint/practice-run-half-of-your-teapot-2026-12-27`. **Next in rank:** pitch 3 of the message, letter C, "Get Off My Lawn"; it passes, so nothing is repaired; its game id would be `get-off-my-lawn`, with a remote branch of the same form.
6. **Runs now:** the engineer `a0f87c870547f6e0a`, checkout `.scratch/repair-1`, the cause of the low contrast on the pause screen in plain, limit 12:05 UTC. Message to the lead for 12:10: `trig_01RUAEqwVFiV5URHQmFV1jKo`. Reported and may be resumed: the designer `a1b2c7432cac38b75`, the producer `ac466f72486d2eaaf`, the game masters of pitch B `ae93b2fc7d185af63` and of pitch C `a6c45ba8f728c00f8`.
7. **May start while an answer is awaited:** during the 15 minutes of gate 4 the clip and the look reader on both looks, nothing on the look itself.
8. **When the running check fails:** the engineer repairs it, and the message of gate 4 waits 15 minutes at most, then goes out with the words "the full check is open" ("The full check fails before gate 4" in `docs/ggj-2027/REHEARSAL-2.md`).
9. **Next:** (1) when the engineer reports: `git pull --ff-only origin checkpoint/practice-run-half-of-your-teapot-2026-12-27`, then `export TMPDIR=/home/user/IndiaGames/.scratch/browser-files` and `npm run check` in the folder with no agent running; (2) copy `dist/` to `.scratch/gate4/` and make the clip: `node scripts/capture-play.mjs clip half-of-your-teapot .scratch/gate4/dist .scratch/half-of-your-teapot-clip.mp4 --player half-of-your-teapot/tests/clip-turns.mjs`, then read its list of texts; (3) the first of the three fresh readers of the practice run (`DAY.md`, part 3), then the message of gate 4 by 13:05 UTC, hour 3:00, with the numbers of the build (N2 91.7%, E2 211), the bare pot (88 of 500 rounds end 24 to 0) and the result of the check, a `playtester` in the owner's place, and a message to the lead for 13:20 and for 14:20 (hour 4:15). Findings: `docs/ggj-2027/practice-7-2026-12-27/FINDINGS.md`, next number F-9. Record of the day: `DAY.md` in the same folder.
10. **Outside git:** `.scratch/day/readings.md`, the readings of context and usage, copied into `DAY.md`; the output of every check under `.scratch/runs/`; `.scratch/gate4/`, made again by the build of the named commit; the checkouts under `.scratch/`, made again with `git worktree add --detach`.

# The note of the day: rehearsal 2, practice 7

## Now

Written by the lead (an agent) on 27 December 2026, 12:07 UTC, hour 2:02. The day started at 10:05 UTC, so hour h is 10:05 UTC plus h. The first playable is finished and passes the full check; the message of gate 4 goes to the owner next.

1. **What the pair would play now:** `a3406c2`, the build of gate 4 and the earliest standby build of the day.
2. **Last full check that passed:** `a3406c2`, 11:59 to 12:05 UTC, 375 seconds, output `.scratch/runs/full-gate4-a3406c2.txt`.
3. **Files the owner has:** none.
4. **The owner's answers, word for word** (the owner is played by session `session_01AqxdFf3kwSUFmFzMtm1Ln2`; every message for the owner is written in this chat and sent there with `send_message`):
   - 0:00: "/jam-kickoff Theme: Repair, for rehearsal 2. V12 G2 B1 R2"
   - 0:05: "The figure of the lead's model is A. Stop at A ____%, B ____%." A is the field `seven_day`, B the second weekly field (`usageScopes`). Both numbers came back blank, so the stop values read "not named by the owner", no weekly stop is in force, and the 5-hour window alone stops launches.
   - 0:47: "Pick 2, next 3"
   - Without a word, in force: the pair at 17:00 of the plan, which is hour 8, 18:05 UTC.
5. **Game:** `half-of-your-teapot` ("Half of Your Teapot", pitch 2 of the message, letter B in the pitch files), folder `half-of-your-teapot/`, local branch `half-of-your-teapot` in the main checkout, remote branch `checkpoint/practice-run-half-of-your-teapot-2026-12-27`. **Next in rank:** pitch 3 of the message, letter C, "Get Off My Lawn"; it passes, so nothing is repaired; its game id would be `get-off-my-lawn`, with a remote branch of the same form.
6. **Runs now:** no agent and no message to the lead. Reported and may be resumed: the engineer `a0f87c870547f6e0a`, the designer `a1b2c7432cac38b75`, the producer `ac466f72486d2eaaf`, the game masters of pitch B `ae93b2fc7d185af63` and of pitch C `a6c45ba8f728c00f8`.
7. **May start while an answer is awaited:** a `playtester` that plays the owner's round of gate 4 (practice run), nothing on the look, because a no makes that work useless.
8. **When the running check fails:** no check runs. When a later full check fails, the owner keeps the last commit of field 2.
9. **Next:** (1) the message of gate 4 with `.scratch/gate4/gate4-game-a3406c2.html` and the clip `.scratch/half-of-your-teapot-clip.mp4`, the numbers of the build (N2 91.7%, E2 211), the bare pot (88 of 500 rounds between bots end 24 to 0), the words "the full check passed", and one question: worth building on; (2) two messages to the lead, for 13:20 UTC (15 minutes after hour 3:00) and for 14:20 (hour 4:15, until which a no counts); (3) after a yes: gate 1 reads "not tested" without a person for the call, the owner gets both looks (`?look=slant`, `?look=house-lights`; both pass the look check in full form) and answers with a digit and the accepted words, then `art-director`, the producer's card and `/jam-wave`; after a no: "After a no at gate 4" in `docs/ggj-2027/REHEARSAL-2.md` with pitch C. Findings: `docs/ggj-2027/practice-7-2026-12-27/FINDINGS.md`, next number F-10. Record of the day: `DAY.md` in the same folder.
10. **Outside git:** `.scratch/day/readings.md`, the readings of context and usage, copied into `DAY.md`; the outputs of the checks under `.scratch/runs/`; `.scratch/gate4/`, made again with `npm run build` on `a3406c2`; the clip, made again with `node scripts/capture-play.mjs clip half-of-your-teapot .scratch/gate4/dist .scratch/half-of-your-teapot-clip.mp4 --player half-of-your-teapot/tests/clip-turns.mjs` (20 seconds).

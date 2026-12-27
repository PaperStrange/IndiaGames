# Restart note, 27 December 2026: change of lead before gate 4

Written by an agent, the lead of the practice day ("Practice 5" in `docs/jam-readiness-2026-12-23/PLAN.md`), because its context passed 300,000 of 400,000 tokens (`docs/ggj-2027/REHEARSAL-2.md`, "The change of lead", point 4).

- **Commit to play next:** `53415d3`, the first playable of "No Bread, Sorry", gate 4 not asked yet. The commits after it change records only.
- **Branch:** `checkpoint/practice-run-no-bread-sorry-2026-12-27` on the remote. The session of the next lead is opened from it. The local branch is named `no-bread-sorry` and is pushed with `git push origin no-bread-sorry:checkpoint/practice-run-no-bread-sorry-2026-12-27`.
- **Findings:** `no-bread-sorry/FINDINGS.md`, next number F-12. **Record of the day:** `docs/ggj-2027/practice-2026-12-27/DAY.md`. **Clock:** hour 0:00 is 00:05:39 UTC.

## The next three steps

1. The lead's full check on the commit above, about 2.5 minutes with the installation. In the top folder of your checkout:

   ```sh
   mkdir -p .scratch/browser-files && export TMPDIR="$PWD/.scratch/browser-files"
   git switch -c no-bread-sorry && cd no-bread-sorry && npm install && npm run check
   ```

2. The message for gate 4 with the link and the clip, about 1 minute. The clip, from the top folder, after `npm run build` in `no-bread-sorry/`:

   ```sh
   node scripts/capture-play.mjs clip no-bread-sorry no-bread-sorry/dist .scratch/no-bread-sorry-clip.mp4 --player no-bread-sorry/tests/turns.mjs
   ```

   Read its list of texts for the title, the sentence and the theme. The message goes into `docs/ggj-2027/practice-2026-12-27/message-gate-4.md`; nothing is sent to the owner. Then wait ten minutes for the answer.
3. The answer is `Gate 4: no`. "After a no at gate 4" in `REHEARSAL-2.md`: `gameplay-engineer` builds the pitch ranked next, "Yours, I Think", from the section of pitch 3 in `docs/ggj-2027/practice-2026-12-27/pitch-step/pitches.md`.

## What the practice brief asks, beyond the files

The lead of this practice got these rules in its brief. They hold for the rest of the day.

- The owner is away: ask the owner nothing and send the owner nothing. What would have been sent is written down with its time.
- Nothing is published, no pull request is opened, and everything lives on the branch, pushed after every step. The step that sends the package to the owner is not carried out.
- **The answers of the owner**, each at its moment and not before. Until it arrives you act as the files tell a lead who still waits, and you write down what had been started when it came:
  - gate 4 on "No Bread, Sorry": `Gate 4: no`, ten minutes after the link;
  - gate 4 on the first playable that follows: "yes", five minutes after its link;
  - the look: the digit of the look that stands second in the plan of the day;
  - every other question: the answer that the sheet lists last among those it offers, and "yes" where it offers none. Given so far: V123, G2, B3, R2, `Pick 2, next 3`.
- Where the owner has to play a round, a `playtester` plays it with the sheet that the owner would hold. The pair is replaced by the bots for the measures and by one `playtester` in both seats who plays cold with the sheets of the pair. All of it is automated demo QA and is never written as the owner's or a guest's.
- **The standby rule, for real.** At the hour of the pair, treat the day's game as failing to open on the laptop. Carry out the standby rule until the pair plays the standby file, with one cold round by the `playtester` on it. Write down the minutes and every place where the sheets left you without an answer. Then go on with the day's game as if the fault had been repaired 15 minutes later.
- **At the end, a reading of the two other forms of the day.** One agent that has not seen this day reads `REHEARSAL-2.md` and the sheets as the lead of a day with one guest and again with none, from the first moment to the last, and lists every place where it would be left without an answer. Nothing is built for it.
- The owner's jam site: name, city, address, time zone and timetable stay out of every file, branch and commit. No model name in any file or commit beyond the attribution lines of the harness. No agent looks at pictures. Nothing under `/tmp`.
- Usage: at a 5-hour reading of 75% or more start no agent, write the note, set a wake-up for the reset (05:00 UTC, then every five hours) and go on then.
- **To finish:** `FINDINGS.md` marks each finding of Practice 3 as "holds in use", "returned" or "not reached today"; your own findings go on from the next number, with file, line and the owner of the file ("Who owns what" in `docs/jam-readiness-2026-12-22/PLAN.md`). `DAY.md` gets its blank sections: the change of lead, the standby rule, the two other forms, the package with its minutes and three hashes, and whether the new starter held (the goal line in the session build, the sample that opens for two, the time of the full check, what the game had to work around).
- **The report** is one message to the lead of the project with `mcp__claude-code-remote__send_message` to `session_01AqxdFhAkSAYYgUK22aG5dg`, when the package stands or the day cannot go on: how many findings of Practice 3 hold, returned or were not reached; the ten new findings that would cost the owner or the guests the most, each with the owner of its file; the minutes against the clock; the change of lead in three lines; the usage; the name of the branch.

## What is done

- The pitch step, `docs/ggj-2027/practice-2026-12-27/pitch-step/` and `message-pitches.md`. Also saved on `checkpoint/kickoff-extinction-2026-12-27`.
- The scaffold from `fb3fd7b` with `LICENSE`, full check passed at 00:51:45 UTC (`7e7ddcc`).
- `DESIGN.md`, `WAVES.md` with its head.

## Changed and unchecked

`53415d3`: a full round for two from title to restart, built by `gameplay-engineer` in 36 minutes (00:55 to 01:31 UTC). The engineer ran each suite once, one after another, and all passed; the lead's `npm run check` with the suites side by side has not run on it. The engineer raised one limit of a check, `FIGURE_CHANGE_WORLD_PIXELS` in `tests/browser.mjs`, from 4 to about 6.7 pixels: a number may cover that much of a figure when it appears. The review reads this place. `no-bread-sorry/tests/turns.mjs` plays the clip.

## In progress

Nothing runs. Pitch 3 "Yours, I Think" was repaired while the first game was built: it meets the gate narrowly (condition 4 54.0 against 48.5, E2 111 of 1000, N2 90.5%, agent model). Its section in `docs/ggj-2027/practice-2026-12-27/pitch-step/pitches.md` is what the engineer builds from. No second verdict has read this text, and no line of the files asks for one. Its open points: a player who presses in the exact step of the touch still beats "Act" 73.5 to 24.0; the runner gains nothing from the key; N2 and E2 stand close to their limits. Its game id is not chosen; `REHEARSAL-2.md` does not say whether the second game gets a folder and a branch of its own or takes the place of the first in its folder.

## Usage

"The reading" in `docs/ggj-2027/SWARM.md`; no weekly stop value is in force. Last reading 01:31:10 UTC: 14% of the 5-hour window, 30% of the week. Each session reads the events of its own id. Briefs so far: 13 launches or resumed rows (designer 3, game masters 3, second verdict 1, reading of pitch 3 1, named change 1, `DESIGN.md` 1, repair of pitch 3 1, engineer 1, producer 1).

## Outside git

- `.scratch/` on the machine of the first lead: working copies of the pitch step (second copy on the branch) and the checkout of the engineer (everything of value is pushed). Lost with the machine.

## Waiting for the owner, reserved for people

Gates 1 to 6 read "not tested". No person has played, heard or seen the game.

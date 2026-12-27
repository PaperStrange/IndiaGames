# Restart note, 27 December 2026: second change of lead, before the files of hour 7

Written by an agent, the second lead of the practice day ("Practice 5" in `docs/jam-readiness-2026-12-23/PLAN.md`), because its context reaches 300,000 of 400,000 tokens (`docs/ggj-2027/REHEARSAL-2.md`, "The change of lead", point 4). It takes the place of `no-bread-sorry/CHECKPOINT.md`, of which one section stays in force: "What the practice brief asks, beyond the files". Read that section in full.

- **Game of the day:** "Yours, I Think", id and folder `yours-i-think`. "No Bread, Sorry" got the scripted "no" at gate 4 and is a record.
- **Commit that the pair plays:** the game of `b6e6950` with the repair of one check named under "State of the last row"; that commit does not exist yet.
- **Branch:** `checkpoint/practice-run-no-bread-sorry-2026-12-27` on the remote, for both games. In a new checkout: `git switch -c yours-i-think`, and push with `git push origin yours-i-think:checkpoint/practice-run-no-bread-sorry-2026-12-27`.
- **Findings:** `no-bread-sorry/FINDINGS.md`, for the whole day; the next number stands below its last row (F-27 or later). **Record of the day:** `docs/ggj-2027/practice-2026-12-27/DAY.md`. **Clock:** hour 0:00 is 00:05:39 UTC.

## State of the last row

- The same reviewer read the four repairs: "ready", provided the full check passes. Its two leftovers belong into "For the days after" of `DESIGN.md`: the lesson of the slap no longer says "when the shadow is on you", and the falling last rock overlaps the lower edge of the goal line by up to about 20 px for under 0.5 s when the player stands at the upper edge (`src/scenes/play-scene.js:319`).
- **The full check on `b6e6950` failed at 03:15 UTC.** One suite stopped: `tests/browser.mjs:670`, "player 1: the player shows the cooldown". The other suites passed. The game suite passed when it ran alone at 03:21. So no single full check has passed on this commit, and `b88f4ba` is the newest commit that has one.
- What is known of the cause: the resting texture stands for 0.1 s, between the end of the swing (0.2 s) and the end of the rest (0.3 s), and the check looks for it only in the drawn frames in which the mark of the refusal is visible. In that run the machine was slow: the frame suite took 421 s, and 154 s at 02:28. That the slow machine is the cause is a likely reading and unproven.
- **Before step 1:** `gameplay-engineer` makes this one check independent of the speed of the machine, in stepped time as the other suites do, without a looser demand: the player has to show the resting texture. Then the full check has to pass in one run. The commit of that repair is the commit for the pair. The package runs the full check again and would stop at the same place.

## The next three steps

1. **The files of hour 7** (`REHEARSAL-2.md`, "The standby rule"), after a full check that passed on the commit for the pair. The block of commands there, from the repository root, with these arguments:

   ```sh
   make_file 1-game <commit for the pair> yours-i-think build:session dist-session/index.html
   make_file 2-standby b88f4ba yours-i-think build:session dist-session/index.html
   make_file 3-sample fb3fd7b templates/game-starter build:session dist-session/index.html
   make_file 4-same-potato 6742fce same-potato build dist/index.html
   ```

   `b88f4ba` is the build of gate 4 of this game and the last earlier commit that passed the full check. Open each file once from its file address. The message to the owner goes into `docs/ggj-2027/practice-2026-12-27/message-hour-7.md` with its time and is sent to nobody. It names: whether the full check passed; the danger that a watcher can call ("Green, the rock!" when the rock turns white; window 1.5 s, agent model; with R2 no round with a caller follows); the list of accepted words from `DESIGN.md`; the place of the private page, which stays blank. A `playtester` plays the owner's round of hour 7 on file 1, reads the words of title, lessons and result, and presses 0 at the end. The answer to the words is the last one that the sheet offers for this moment, `Played. "old words" becomes "new words"` (`message-of-the-day.md`, moment 5). The brief of the practice gives no words, so the `playtester` names one line that a person would not say and its new wording, marked as an agent's proposal. The lead enters it in three languages, runs the full check and makes the new file 1, as "The owner's words" in `REHEARSAL-2.md` says. The minutes of this belong in `DAY.md`.
2. **The hour of the pair with the standby rule, for real.** It begins when the four files are ready and that round is over. File 1 is treated as failing to open on the laptop: key 0, one reload, the next file, as the session sheet says, until the pair plays the standby file. One `playtester` in both seats plays it cold with `gates-1-to-4.md` and `after-the-pair.md` alone. Write down the minutes and every place where the sheets left you without an answer, in `DAY.md`, "The standby rule". Fifteen minutes later the fault counts as repaired, and the pair's cold play of file 1 follows, with the measures of the log (`npm run read:session -- <log>`) and with bots for the numbers.
3. **The package** (`docs/ggj-2027/sheets/submission.md`): `scripts/package-submission.sh ./yours-i-think yours-i-think .scratch/submission-kit` on the commit for the pair, then pictures and recording with `scripts/capture-play.mjs`, then the texts by `release-integrator`, then `yours-i-think/SUBMISSION.md` with three hashes. Nothing is sent and nothing is published. The full check runs inside the package.

Then the close of the day, as the section named above says under "To finish" and "The report": mark each finding of Practice 3 in `FINDINGS.md`, fill the blank sections of `DAY.md`, and send the report to `session_01AqxdFhAkSAYYgUK22aG5dg`. When that send is refused, it goes to `session_01AqxdFhWaJF2Xc2Kdqveogz`, the first lead, who passes it on unchanged.

## Decisions of this day that no file holds

- No private page is made. A message names the commit and leaves the place of the link blank, and waits count from the time written in the message.
- The scripted answers arrive at their minute. The lead acts until then as one who does not know them, and writes down what an answer made useless.
- A `playtester` plays every round that the owner would play. Nobody stands in for visitor 3, so gate 1 reads "not tested".
- File 2 of the standby rule is a build of the second game, although the rule read by the letter could name the first (finding F-14).
- Each brief to an agent names a clock limit in minutes and a length for its report. Long suites run side by side; the full check runs while no agent runs.

## Done

Gate 4 "no" on the first game at 01:49 UTC; the second game built in 34.6 minutes (`b88f4ba`); gate 4 "yes" at 02:34; look House lights (`544d7e2`); cold play and review; four repairs (`b6e6950`); the reading of the two other forms of the day (`other-forms.md`, findings F-18 to F-22), which therefore needs no agent any more.

## Usage

"The reading" in `docs/ggj-2027/SWARM.md`. Last reading 03:07:39 UTC: 72% of the 5-hour window, 39% of the week; it stood at 26% and 32% at 02:30:57, and the work of every other session is inside. At 75% or more no agent starts; the window resets at 05:00 UTC. Briefs so far: 13 of the first lead and 10 launches or resumed rows of the second (`playtester` 3, art direction 1, engineer 1 and its repairs 1, `DESIGN.md` 1, other forms 1, review 1 and its second reading 1).

## Outside git

`.scratch/` of the second lead's machine: the clips, copies of the builds of both gate 4 rounds, the logs of the plays. Everything that a later step needs can be made again from the commits.

## Waiting for the owner, reserved for people

Gates 1 to 6 read "not tested". No person has played, heard or seen the game.

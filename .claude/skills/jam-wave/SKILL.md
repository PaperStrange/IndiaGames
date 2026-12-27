---
name: jam-wave
description: Run one parallel wave of a jam, a rehearsal or a sprint. The producer writes the wave card, the lead launches the agents of the wave together, each on its own files with an exit test, then runs the checks, commits and tells the owner what to play. Use after the verb is approved, for each block of parallel build, and when the owner says "next wave" or "swarm it".
---

# Jam wave

Input: a game (slug or name), and optionally the goal of the wave in the owner's words.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`: you read its section "A wave" when the first wave of the day begins, and "Tiers" with it where `/jam-kickoff` has not run in this chat. "One lead, one chat" in the same file holds: every brief asks for a report of at most ten lines, and the note of the day (`/checkpoint`) is written and pushed when the wave is integrated.

The game's folder holds `WAVES.md`. For a game that lacks it, `producer` writes it in the game's folder on the game's branch, with the sections of `templates/game-starter/WAVES.md` as they stand on `main` (`git show origin/main:templates/game-starter/WAVES.md`). The team files are read from `main`, and the game's branch keeps its own files. For a game whose `package.json` lacks a command of "The checks of a wave", the checks that its handover or `DESIGN.md` names take that command's place: the unit tests and the build inside the wave, and all of its checks with the lead. In the steps below, `<slug>` in a git command is the game's branch and `<slug>/` in a path is the game's folder. A game made from the starter uses its slug for both, and the table "Branches" in `CLAUDE.md` names both for every other game. Where the remote branch of a game carries another name (step 2 of `/jam-kickoff`), that name stands for `<slug>` wherever a git command names a branch, `cd <slug>` still enters the game's folder, and each brief names the remote branch. `npm install` applies to a game that has a `package.json`.

## The checks of a wave

| Who runs it | When | Command, in the game's folder |
|---|---|---|
| Every agent of the wave | After every change, before its commit, and after it has merged the remote branch | `npm run check:quick` |
| A row that writes `src/looks/` or `src/art.js` | After every change to a look or a texture | `npm run check:layout` and `npm run check:look -- --short <look id>` |
| The same row | At its end, before its last commit | `npm run check:look -- <look id>` |
| A row that writes `src/locales.js` | After every change to a text | `npm run check:layout` |
| A row that moves a text or changes its size in `src/scenes/` | After every such change | `npm run check:layout`. In a game from the starter of `fb3fd7b` a change of the title or the result screen also takes `node tests/sound-browser.mjs`, which measures the place of the game's name there |
| A row that writes `src/sounds.js` | Before its commit | `node tests/sound-browser.mjs` |
| A row that writes `tests/browser.mjs` | Before its commit, on the build of the quick check | `node tests/browser.mjs` |
| The lead | When all reports are in and no agent runs | `npm run check` |

You take the same commands for a change of your own, before the full check: on 27 December 2026 the full check ran 12 times on a practice day, 5.6 to 13.5 minutes each, and stopped 7 times, among them twice at the place of a text, which a command of this table measures. A suite that starts alone, such as `node tests/layout-browser.mjs`, reads the build in `dist/`, so `npm run build` comes before it.

The quick check takes seconds, and several checkouts can run it at once. In a fresh game from the starter, beside other work on the machine, the layout check took 47 seconds, the short look check 19 and 21 seconds and the whole look check 23 and 27 seconds (23 December 2026). The full check belongs to the lead alone. A game whose `test:browser` in `package.json` runs the suites side by side, as the starter does from commit `34dc486` on, needs 2.3 to 4 minutes for it on four processors, with the speed of the machine at that hour (starter workshop and rehearsal desk, 26 December 2026). A built game takes longer than the scaffold: on 27 December 2026 the full check of "Yours, I Think" took 3.2 minutes once and 5.6 to 7.1 in the later runs on the same machine. Where the suites run one after the other, it takes about 4 minutes in the starter of `74f6879` on a machine that does nothing else. In the stage build, which reaches `main` after rehearsal 2, it takes 6 to 10 minutes with every look, and the short look check 50 to 85 seconds, because the speed of the machine changes (measured by the starter workshop on 26 December 2026). In the practice run of 22 December 2026 it took 7 to 9 minutes on a machine that other sessions used too.

## The steps

1. **Reading.** Take the usage reading as "The reading" in `docs/ggj-2027/SWARM.md` describes: the 5-hour figure and both weekly figures. Note them with the time and the hour on the jam clock. Where `<slug>/WAVES.md` or a weekly stop value is missing, ask the owner for the values before the first launch, and pass the answer to `producer`, who opens the file from `templates/game-starter/WAVES.md` on `main`. When none is named by then, the row "Stop values of the week" in `docs/ggj-2027/SWARM.md` says what counts, and the launch does not wait. When the 5-hour figure stands above 75%, or once either weekly figure has reached the owner's stop value for it, follow "When launches stop" in `docs/ggj-2027/SWARM.md` and end this routine.
2. **Card.** A look direction that is new or changed is finished, committed and pushed before this step, because the card takes its files and functions from it. Launch `producer` with the game folder, the reading, the time of the reset where launches had stopped, the result of the previous wave (the check, the commit, the readings before and after, the minutes lost by cause, the reports' measured values), the owner's requests with their times and the time each was checked in a browser, the time spent on tools, and the goal. It closes the previous card where a wave has run and writes the next one in `<slug>/WAVES.md`: the opening wave fills the card "Wave 1" of the template, and each later card is appended. Read the card. Send it back to the producer when a file appears on two rows that run together or when a row's exit test lacks a command that "The checks of a wave" gives for it. Then commit and push `WAVES.md` and every open change to `DESIGN.md` on the game's branch, and confirm the remote commit, so that each agent's checkout holds the card, the look direction and the owner's decisions.
3. **Names ahead.** When the card holds a row that changes the round's state object, the texture names, the events and sound names in `src/events.js` or the text keys passed to `t`, launch `gameplay-engineer` alone for that row, with a brief and a checkout as step 4 describes them. It commits and pushes its step once the commands of its row pass. Confirm the remote commit and bring your checkout to it with `git pull --ff-only origin <slug>` before step 4.
4. **Launch.** Launch in one message every remaining row whose "Waits for" row is committed. A row that waits for one of these starts once that row is committed. Each brief holds the knowledge file the agent reads, the checkout it works in (`git worktree add --detach .scratch/<name> origin/<slug>`, then `npm install` in the game folder), the files it may write, the one step, the commands of its row from "The checks of a wave", the exit test, and the instruction to commit its own step once these commands pass and to push it in the same call with `git push origin HEAD:<slug>`, with the remote branch written out in full. A commit that has to wait for a further check or for the lead goes at once to a saved branch of the agent, whose full name stands in the brief: `checkpoint/<slug>-<task>-<YYYY-MM-DD>`. On 27 December 2026 four repairs lay as commits on one machine for up to 20 minutes before their first push, and a lead who took over at that moment would have made them again. When the push is rejected because another row arrived earlier, the agent runs `git fetch origin <slug>`, merges `origin/<slug>` into its checkout, runs `npm run check:quick` and pushes again. Pass the model of the row's tier with each launch. Each brief names a clock limit in minutes. Take the reading before each launch and each time a report arrives, and act on 75% and 88% as `docs/ggj-2027/SWARM.md` says. A row waits while the 5-hour figure stands above 75% or a weekly figure has reached its stop value.
5. **Integrate.** When all reports are in and no agent runs, take the reading, which closes the wave's record, bring your checkout to the remote head with `git pull --ff-only origin <slug>` and run `npm run check` yourself. Remove the checkout of each agent whose step is committed and pushed. Read each report's measured values, resolve mismatches between the owners' files, commit on the game's branch, push, and confirm the remote commit. A row whose exit test is unmet goes on the next card with the failure attached. Write the check, the commit, the readings before and after, and the minutes lost by cause (usage, check, push, owner) into the "Result" line of this wave's card, commit it and push it.

   **When the full check fails,** the owner keeps playing the last commit that passed it, and every branch stays where it is. Where the reports leave open which commit brought the failure, find it in a checkout of its own. The quick check on the head comes before the search, because its result chooses the command:

   ```sh
   git worktree add --detach .scratch/<name> origin/<slug>
   cd .scratch/<name>/<slug>
   npm install
   npm run check:quick
   ```

   Then go to the top folder of that checkout, `.scratch/<name>`, start the search with `git bisect start HEAD <last commit that passed the full check>`, and run one of these two lines:

   - when the quick check failed on the head: `git bisect run sh -c 'cd <slug> && npm run check:quick'`;
   - when it passed, with the suite of the full check that failed: `git bisect run sh -c 'cd <slug> && npm run build && npm run build:session && node tests/<suite>.mjs'`.

   Git starts the command in the top folder of the checkout, so the command itself enters the game's folder. The output names the commit. Remove the checkout with `git worktree remove`. The role that owns the file repairs the defect with a new commit, and you run `npm run check` again.
6. **Owner plays.** By the rules of "How the lead writes to the owner" in `docs/ggj-2027/sheets/message-of-the-day.md`, tell the owner what the player can do now, how to play it, the one thing to judge by hand, the gates of the playbook that this build can be tested against, and the producer's cut proposals. The owner decides each cut, and `game-designer` enters the decision in `DESIGN.md`.

After every second wave, run `/playtest <slug>`. Agent play is automated demo QA. Whether the game is fun is judged by the owner's hands and by real players.

---
name: jam-night
description: Run the night list while the owner rests. Work that a command can judge, one narrow brief after another, each committed once its check passes, inside the usage budget, ending in a morning record for the owner. Use when the owner says "good night" or "run the night list", or leaves for a rest during a jam or a rehearsal.
---

# Jam night

Input: a game (slug or name), the hour the owner returns, and anything the owner wants left untouched.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. The usage budget is in `docs/ggj-2027/SWARM.md`, and "One lead, one chat" in the same file holds through the night: each step is read when it begins, every brief asks for a report of at most ten lines, and the note of the day (`/checkpoint`) is written and pushed after every item. Nobody writes to you at night, so each launch gets a message to yourself with `send_later` for five minutes after the clock limit of the agent. When it arrives and the agent is still silent, you stop the agent and record the item as open.

1. **Before the owner leaves.** The build passes `npm run check`, which you run while no agent runs, and is committed and pushed. Ask the owner for the hour of return, and take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`). Read the weekly stop values at the head of `<slug>/WAVES.md`. Where the file or a value is missing, ask the owner for the values now. The night starts once the owner has answered, and a line that reads "not named by the owner" counts as an answer. When the owner names none, the row "Stop values of the week" in `docs/ggj-2027/SWARM.md` says what counts. In step 2 `producer` enters the answer, opening the file from `templates/game-starter/WAVES.md` on `main` where the game has none.
2. **List.** Launch `producer` with the game folder, the reading, the owner's words and the owner's return as an hour of the run. It writes the night list in `<slug>/WAVES.md`: at most five items, and where the usage figures come from the owner only, the number that step 4 gives for the reading, each with its agent, its files, the command that judges it and its tier. Commit and push `WAVES.md` before the first item starts, because `scripts/export-development.sh` refuses a game folder with an uncommitted change. The list holds work of these kinds:
   - unit tests for rules that exist, and repairs of defects that a test reproduces (`npm test`);
   - bot runs with their tables, and tuning inside the ranges that `DESIGN.md` names (`npm run check:quick -- 1 2 3` plays the seeds 1, 2 and 3 and prints their scores);
   - text completeness in en, ja and zh-Hans, and overflow at the playtester's viewports;
   - touch, keyboard focus, reduced motion and frame checks (`npm run build && node tests/browser.mjs`);
   - a cold play by `playtester`;
   - an export into a new folder under `.scratch/`, played from a sub-path (`scripts/export-development.sh`, which runs the full check itself).

   A new mechanic, a change to the verb, a look decision, the sound mix, a cut, and every step that publishes wait for the owner. In the night after the feature freeze (`docs/ggj-2027/PLAYBOOK.md`, "The last day, counted back from the demos") the list holds repairs of defects that a test reproduces, checks and a cold play, and the version that could be submitted stays as it is.
3. **Run the items one after another.** For each item: launch its agent with a narrow brief and the model of its tier. The agent runs `npm run check:quick` after every change. When it has reported and no agent runs, run the command that the list names for the item, and then `npm run check`, with nothing beside them. When both pass, commit and push. When either fails, give the failure to the same agent once. When it fails again, the agent restores its files to the content of the last commit by editing them and removes the files it created, and the item is recorded as open. The next item starts once `git status --short` lists no file other than `<slug>/WAVES.md` and `npm run check` passes. Otherwise the night ends there, and the morning record names the state of the folder. A cold play and an export change no tracked file: their results stay under `.scratch/`, and the morning record states what was found, with the path and the label automated demo QA.
4. **Budget of the night.** Before each item, take the reading. An item starts at a 5-hour reading of 75% or below and while both weekly figures are under the owner's stop values. A weekly figure at its stop value ends the list, and the remaining items are recorded as open. A 5-hour reading above 75% pauses the night before the next item, and at 88% you stop the item that runs. The night goes on after the reset:

   - Save an item that has started and is unfinished. Its agent works in your folder, so the item goes to a branch of its own, and your folder returns to the game's branch with `WAVES.md` as it stands. In the top folder of your checkout:

     ```sh
     git switch -c checkpoint/<slug>-night-item-<number>-<YYYY-MM-DD>
     git add -A -- . ':!<slug>/WAVES.md' && git commit -m "Save the stopped item <number> of the night"
     git push origin HEAD
     git switch <slug>
     ```

   - Write the reset, as an hour of the run, and the number of the next item under "Night list" in `<slug>/WAVES.md`, commit it and push it. The usage event gives the time in `unifiedWindows.five_hour.resetsAt`, in seconds since 1970, `date -u -d @<seconds>` prints it, and `.scratch/site-hours.md` holds hour 0:00 in UTC.
   - Schedule a message to your own session for five minutes after the reset, with the Claude Code Remote tool `send_later`. It names the game, its branch, the next item, the hour of the owner's return and this step. Then end your turn.
   - When the message arrives, run `git pull --ff-only origin <slug>`, take the reading, and go on with step 3 at that item. A saved item is finished in a checkout of its own and becomes one commit on the game's branch, by the commands of "A stop saves every row" in `docs/ggj-2027/SWARM.md` from the new checkout on. Then remove that checkout, run `git pull --ff-only origin <slug>` in your folder, and run the checks of step 3.

   The night ends, with the remaining items recorded as open, when the reset comes later than one hour before the owner's return or when the session offers no message to itself. Where the figures come from the owner only, the reading of step 1 sets the whole night: three items at a 5-hour reading of 50% or below, two at 60% or below, one at 70% or below, and none above 70%. This counts five percentage points for the list and ten for each item with its repair, so that every launch stands at 75% or below and the night ends under 88%. The number of items also fits under both weekly stop values.
5. **Morning record.** It stands under "Morning record" in `<slug>/WAVES.md`: each item with its commit or its open state, the readings, and the two or three things that wait for the owner's hands, eyes and ears. `producer` writes it when the reading allows a launch, and the lead writes it when the reading allows none. Commit it and push it.
6. **When the owner returns.** Give the owner the morning record, the playable link and the opening question of the day.

Everything the night produced is automated demo QA by agents. The owner reviews all of it before the next wave.

---
name: checkpoint
description: Write a restart checkpoint and update the handover so another session can continue without this conversation. Use when the owner says usage or allowance is low, asks to stop, pause or hand over, or at the end of a working session with unfinished work. Its section "The note of the day" is also used on a jam day or a rehearsal, after every finished row and every answer of the owner, while the work goes on.
---

# Checkpoint

The owner's standing instruction: when remaining usage is low, stop new work at a safe boundary and leave a restart record. Once this skill is invoked for a stop, a pause or a handover, no new work starts. The note of the day is written between two rows, and the work goes on.

`AGENTS.md` and `CLAUDE.md` govern every step.

## The note of the day

On a jam day or a rehearsal the lead writes the section "Now" at the top of `CHECKPOINT.md` in the folder of the game after every finished row and after every answer of the owner, commits it and pushes it. Until the game has a folder, the file stands in `.scratch/kickoff-<theme>/` and is saved with the commands of "Saved after each row" in `/jam-kickoff`. "Now" holds the present state alone: each version replaces the one before it, which git keeps, and the dated sections of a restart record below it stay as they are. The file is public. Its first line reads "hour 0:00 stands in `.scratch/site-hours.md`", at a rehearsal as at the jam, and every hour in the note is an hour of the run. That git-ignored file holds hour 0:00 in UTC and on the owner's clock, and the lead of the day writes it when the clock starts. At the jam hour 0:00 is the first of the owner's three hours (`/jam-kickoff`). At a rehearsal it is the minute in which the owner's message with the theme arrives: the text with which the project's lead opened the session gives the planned hour on both clocks, and a later message moves both by the same minutes. A lead that has the hour on one clock alone asks the owner what the owner's clock shows now, compares the answer with `date -u`, and works out the other. No file in git names one moment on both clocks, because the two together show the owner's time zone. A lead that takes over writes the file again: it gets hour 0:00 from the project's lead, who reads it in the silent session, and at the jam it asks the owner for the other two hours. When the project's lead is silent too, it asks the owner for the hour of the start as well. The note has ten fields, always in this order, and a field without content reads "none". **A field says what holds now.** Each time you write the note you read all ten again and rewrite each statement that has changed: an agent that has reported leaves the running ones, a check that has ended leaves field 8, and a message that has arrived leaves field 6.

1. the commit that the pair, or a visitor, would play now;
2. the last commit that passed the full check;
3. each numbered file that the owner has, with its commit and, where it has one, the link of its private page;
4. the owner's answers of the day, word for word, each with its hour of the run. Names of people, contact details and everything on the owner's site stay out, with "[left out]" in their place. The clock times of the site stand in the git-ignored file `.scratch/site-hours.md` alone, and field 10 names that file;
5. the game id, the folder, the local and the remote branch of the game, and the same for the pitch ranked next. The remote branch can carry another name than the game, and every push of the day names it in full;
6. what runs now: each agent with its id, its files, the end of its clock limit and the full name of the branch to which it pushes each commit, and each message to yourself with its id and its minute; each agent that has reported and may be resumed, with its id, such as the designer of the pitches and the engineer of the build; and the last usage reading and the value of `after_boundary`, each with its minute;
7. what may start while an answer is awaited;
8. what happens when the check that runs now fails, and, for each agent that runs in field 6, by its id, what happens when it is gone with its machine: which work starts again, until which minute a new start still makes sense, and what the pair plays without it;
9. the next three steps. Each one names its routine and step, or its row of the plan ("`/playtest`, step 5" or "row 6:20"), the commit on which it begins, its commands, the minute from which each of its waits counts, and who does the parts that people do on another day. A tool that a step needs stands in a commit: a script of `scripts/`, such as `scripts/open-table-files.mjs`, or one that you have committed with the records of the day. Beside the steps stand the file and the next number for the findings of the day;
10. the files outside git, each with the command that makes it again or the place of its second copy, the files that a step of field 9 names among them.

Before you push the note, read the first step of field 9 as somebody who has this file and the repository and nothing else, and write in what such a reader would have to ask. On 27 December 2026 the fresh readers of a practice day checked 22 places at which earlier leads had been left without an answer. At the second and the third reading none was open and 10 and 9 were not yet due, and the next steps still left 14 and 13 things to guess.

Three commands check fields 8, 9 and 10 before each push, in the folder of the note:

```sh
grep -o '\.scratch/[^` ,;]*' CHECKPOINT.md | sort -u
grep -oE '^\| F-[0-9]+' <file of the findings> | sort -t- -k2 -n | tail -n 1
grep -n '<id of an agent that runs>' CHECKPOINT.md
```

- The first one lists every place outside git that the note names. Each of them stands in field 10, with the command that makes it again or the place of its second copy, and a script that a step of field 9 runs stands in a commit.
- The second one prints the last number that the findings hold. Field 9 names the number after it.
- The third one, run for each agent that runs, prints a line of field 8 beside the one of field 6.

On 29 December 2026 a session took over from a note of hour 2:49 and had to guess at four places. Run on that note, the three commands show three of them: a script that no commit held, a number of the findings that was taken, and a running agent without a line in field 8.

After an automatic summary you read the messages that stand behind the text of the summary, this note, the rows of the plan that are left and the routine of the present row again. An open point of the summary counts as open once these messages and the note say so too, because the text of a summary can describe an earlier state. You compare the head of the branch on the remote with fields 1, 2 and 9, tell the owner in one line about the pause, and go on in the same chat with the first of the next steps. A summary can pass without a sign, and a new value of `after_boundary` shows it ("One lead, one chat" in `docs/ggj-2027/SWARM.md`). A session that takes over does the same. When the project's lead has opened it, it tells that lead with `send_message` to `@parent` that it has read the note, ahead of its first step. At the end of the day the steps below make a dated section from it.

## The restart record

1. **Reach a safe boundary.** Finish the edit in hand, or restore the file to its earlier state by editing it by hand, so that every touched branch builds and its quick checks pass. Stop each server, watcher and background agent you started. A long suite that cannot finish in the time left is recorded as unchecked.
2. **Preserve.** Commit coherent work on the branch it belongs to, push normally, and confirm the remote commit. Force-pushing, resetting, stashing and deleting are forbidden. Changes that belong to someone else, or whose purpose is unclear, stay as they are and are listed in the checkpoint. A cloud session can lose its machine, and everything outside git is lost with it. Commit a script that found a defect. For a package, commit its filled sheet with the source commit and the lines of `SHA256SUMS`, commit its build manifest, and give the owner both zips for the laptop. "Jam submission package" in `.claude/agents/release-integrator.md` gives the path of both records and the four fields that keep the word "owner", because the repository is public.
3. **Write the checkpoint** as a dated section at the top of the relevant handover (`docs/handover/<game-id>.md` for a game; `docs/handover/README.md` for project-wide work). A session that works on a branch other than `main` writes `CHECKPOINT.md` beside the work on its branch. Earlier sections stay as history. Include:
   - the date, and that an agent wrote the record;
   - the branch on which the next session is opened, because a session starts by name only the roles that stand on that branch, and the file and the next number for its findings;
   - branch and commit for each thing touched, with the remote commit id read back from the remote, and the sentence that everything is pushed except what "Outside git" lists;
   - the source commit of each build, export and package that the note names, by its id;
   - "Outside git": every file on this machine that a later session could want, each with the command that makes it again, the place of its second copy, or the words "lost with the machine";
   - what is done, with the check that shows it;
   - what was changed and remains unchecked;
   - what is in progress, with the exact next commands or steps, each with the minutes it took, and at the head the one that makes what is needed first;
   - the stop values of the usage in force, with the pointer to "The reading" in `docs/ggj-2027/SWARM.md`;
   - open pull requests, running or cancelled jobs, and the deployment state as observed;
   - decisions waiting for the owner, and work reserved for humans (play sessions, listening, fluent review, devices, approval);
   - everything the owner paused, which stays paused.

   **Every command names its commit by the id and runs with the scripts of that commit.** `git show <commit>:<path>` reads a routine as it stood that day, while `origin/main` and `HEAD` name whatever is newest on the day of the recovery. The line with `TMPDIR` stands before every command that runs npm or starts a browser (`CLAUDE.md`, "Running things here"). Run each command of the note that ends within a minute once, from the folder where its reader stands, before you commit the note.

   **A package is made again by one block of commands.** It stands under "The same package again" in the game's filled sheet, a copy of `docs/ggj-2027/sheets/submission.md` with the branch, the source commit and the names of this package filled in: `git show origin/<branch>:<slug>/SUBMISSION.md`. The note points there and holds no block of its own. `scripts/package-submission.sh` packs `HEAD`, so the block works in a checkout of the source commit, and that checkout holds neither the note nor the hashes. The note therefore carries what the reader needs beside the block:

   - the three lines of `SHA256SUMS`, and the sentence that the last command of the block compares them with the sheet at the head of the branch;
   - the versions that made the package, from `node --version`, `git --version` and `zip --version`, because the script promises the same hashes for the same versions and settings of these three. On 26 December 2026 Node 22.23.5 and 22.24.0 gave the same;
   - that the full check inside needs Playwright with its Chromium (`CLAUDE.md`, "Running things here");
   - the minutes. On 26 December 2026 the block took 7.3 minutes on a new machine whose npm cache held nothing, and 7.0 on a third one.

   The script installs the packages and runs the full check itself. When the package is what the next session needs first, the block is its first step, and a separate `npm run check` comes after it.
4. **Keep the records consistent.** When a task card changed state, update the game's `tasks.json` and `TODO.md` and run `python3 scripts/sync-dashboard.py`. When that is impossible, name the records that are behind.
5. **Tell the owner** where the checkpoint is, the state of each branch, and the opening step for whoever continues.

Write what you observed. "Verified", "live" and "passed" describe things that were run or loaded in this session. Dates, participants and approvals come from the owner and from real people.

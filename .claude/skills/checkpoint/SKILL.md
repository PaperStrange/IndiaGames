---
name: checkpoint
description: Write a restart checkpoint and update the handover so another session can continue without this conversation. Use when the owner says usage or allowance is low, asks to stop, pause or hand over, or at the end of a working session with unfinished work.
---

# Checkpoint

The owner's standing instruction: when remaining usage is low, stop new work at a safe boundary and leave a restart record. Once this skill is invoked, no new work starts.

`AGENTS.md` and `CLAUDE.md` govern every step.

1. **Reach a safe boundary.** Finish the edit in hand, or restore the file to its earlier state by editing it by hand, so that every touched branch builds and its quick checks pass. Stop each server, watcher and background agent you started. A long suite that cannot finish in the time left is recorded as unchecked.
2. **Preserve.** Commit coherent work on the branch it belongs to, push normally, and confirm the remote commit. Force-pushing, resetting, stashing and deleting are forbidden. Changes that belong to someone else, or whose purpose is unclear, stay as they are and are listed in the checkpoint.
3. **Write the checkpoint** as a dated section at the top of the relevant handover (`docs/handover/<game-id>.md` for a game; `docs/handover/README.md` for project-wide work). A session that works on a branch other than `main` writes `CHECKPOINT.md` beside the work on its branch. Earlier sections stay as history. Include:
   - the date, and that an agent wrote the record;
   - branch and commit for each thing touched, with the remote commit id read back from the remote;
   - what is done, with the check that shows it;
   - what was changed and remains unchecked;
   - what is in progress, with the exact next commands or steps;
   - open pull requests, running or cancelled jobs, and the deployment state as observed;
   - decisions waiting for the owner, and work reserved for humans (play sessions, listening, fluent review, devices, approval);
   - everything the owner paused, which stays paused.
4. **Keep the records consistent.** When a task card changed state, update the game's `tasks.json` and `TODO.md` and run `python3 scripts/sync-dashboard.py`. When that is impossible, name the records that are behind.
5. **Tell the owner** where the checkpoint is, the state of each branch, and the opening step for whoever continues.

Write what you observed. "Verified", "live" and "passed" describe things that were run or loaded in this session. Dates, participants and approvals come from the owner and from real people.

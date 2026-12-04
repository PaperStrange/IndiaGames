---
name: checkpoint
description: Write a restart checkpoint and update the handover so another session can continue without this conversation. Use when the owner says usage or allowance is low, asks to stop, pause or hand over, or at the end of a working session with unfinished work.
---

# Checkpoint

The owner's standing instruction: when remaining usage is low, stop new work at a safe boundary and leave a restart record. Start nothing new once this skill is invoked.

1. **Reach a safe boundary.** Finish or revert the edit in hand so that every touched branch builds and its quick checks pass. Stop any server, watcher or background agent you started. Do not begin a long suite you cannot finish; record it as unchecked instead.
2. **Preserve.** Commit coherent work on the branch it belongs to and push normally. Never force-push, reset, stash-and-forget or delete. Leave unrelated or half-understood changes untouched and list them.
3. **Write the checkpoint** as a dated section at the top of the relevant handover (`docs/handover/<game>.md` for a game; `docs/handover/README.md` for project-wide work), or, when you cannot write to `main`, as `CHECKPOINT.md` beside the work on your branch. Keep older sections as history. Include:
   - date, and that the record was written by an agent;
   - branch and commit for each thing touched, and whether it is pushed (verify the remote SHA, do not assume);
   - what is done, with the check that shows it;
   - what was changed but **not** checked;
   - what is in progress, and the exact next commands or steps;
   - open pull requests, running or cancelled jobs, deployment state as actually observed;
   - decisions waiting on the owner, and human-only work (play sessions, listening, fluent review, devices, approval);
   - anything paused by the owner that must not be restarted.
4. **Keep the records consistent.** If a task card changed state, update the game's `tasks.json` and `TODO.md` and run `python3 scripts/sync-dashboard.py`; if you cannot, say which records are now behind.
5. **Tell the owner** in a few lines: where the checkpoint is, the state of each branch, and the first step for whoever continues.

Write only what you observed. Nothing is "verified", "live" or "passed" unless you ran or loaded it in this session; no invented dates, participants or approvals.

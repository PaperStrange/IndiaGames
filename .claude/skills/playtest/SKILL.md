---
name: playtest
description: Check and cold-play a game build - run its automated checks, then have the playtester agent play it in a real browser as a first-time player, and turn the findings into a short fix list. Use after a playable milestone, when the owner asks "does it work" or "playtest it", and before publishing. Works for the five existing games and for starter-based games.
---

# Playtest

Input: a game — one of the five existing games (by name, id or branch) or a starter-based game's slug. If it is ambiguous, ask.

1. **Identify the build.** Existing game: read its `docs/handover/<game>.md` on `main` for the branch, checks and current version, then make a real checkout (`git fetch origin <branch>`, `git worktree add --detach <dir> origin/<branch>`), because the browser suites record the commit. Starter-based game: its folder on its branch. Note the exact commit.
2. **Automated checks.** Run the game's own checks with this environment's Playwright settings (`CLAUDE.md`, "Running things here") and a new evidence directory. If they fail, stop and send the failure to `gameplay-engineer`; a cold play of a broken build wastes a first impression.
3. **Cold play.** Launch `playtester` with only: the folder or URL to serve, the title, and the instruction to play as a first-time player. **Do not include the design record, the handover's solution route or a description of the mechanics** — the value is in what it works out alone.
4. **Triage.** Sort findings into: reproduced defects (bounded fix now), things that confused a cold player (a hypothesis for the design record, not yet a mandate), and things only a human can judge. Assign each fix to the role that owns the file. A larger gameplay change needs a selected task card first; for the four dashboard games the next substantial change is deliberately unselected until a human observation arrives.
5. **Fix and re-check** when the owner wants fixes now: launch the owners in parallel, then run the checks again.
6. **Record honestly.** Label the result "automated demo QA by an agent" with build, commit, locale, viewport and stopping point. It is not a human session and proves nothing about fun, comprehension or retention.
7. **Owner's turn.** Give the owner the playtester's list of things it could not judge, as two or three concrete things to try by hand — or, when a real player is available, have `playtester` prepare the human-session packet instead.

Remove any worktree you created when you are done.

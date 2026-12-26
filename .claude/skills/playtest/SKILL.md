---
name: playtest
description: Check and cold-play a game build. Run its automated checks, have the playtester agent play it in a real browser as a first-time player, and turn the findings into a short repair list. Use after a playable milestone, when the owner asks "does it work" or "playtest it", and before publishing. Works for the five existing games and for starter-based games.
---

# Playtest

Input: a game. One of the five existing games (by name, id or branch) or the slug of a starter-based game. When the name fits more than one game, ask the owner which one.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`).

1. **Identify the build.** Existing game: read its `docs/handover/<game-id>.md` on `main` for the branch, the checks and the current version, then make a real checkout, because the browser suites record the commit:

   ```sh
   git fetch origin <branch>
   git worktree add --detach .scratch/<name> origin/<branch>
   ```

   Starter-based game: its folder on its branch. Record the exact commit.
2. **Automated checks.** Run the game's own checks with this environment's Playwright settings (`CLAUDE.md`, "Running things here"), with `TMPDIR` set to a folder under `.scratch/` for the working files of the browser, and with a new evidence folder under `.scratch/`. In a starter-based game this is `npm run check`, which you run while no agent runs. When a check fails, stop and send the failure to `gameplay-engineer`. Cold play starts from a build that passes. Where a screen has one enabled control that leads forward, measure its box before any scrolling, at 390 × 844 with a touch screen (Playwright `hasTouch` and `isMobile`) and at 1280 × 800 with a mouse: all of it lies inside the viewport. A control outside the viewport is a reproduced defect of step 4.
3. **Cold play.** Launch `playtester` with the folder or URL to serve, the title, and the instruction to play as a first-time player. The brief says that the text of the page (`document.body.innerText`) is read as well as the text objects of the game. It also asks first of all what wins: in the agent's own words before the first round, with the second at which the screen showed it, and once more after that round. Where people play next, the agent gets the build that they will get, in a starter-based game the session build. Leave the design record, the handover's solution route and any description of the mechanics out of the prompt: the value of the run is what a newcomer can work out alone.
4. **Try each finding on the build, then sort the findings** into three groups: reproduced defects (a bounded repair now); places where a cold player lost the thread (a hypothesis for the design record); questions only a human can judge. Assign each repair to the role that owns the file. A larger gameplay change needs a selected task card. For the four dashboard games the next gameplay change stays unselected until a human observation arrives.
5. **Repair and check again** when the owner wants repairs now. When the owner does not answer, or the plan of the day leaves these repairs to the team, you choose at once: the findings that kept the agent from the goal, the verb, the end of a round or the restart are repaired, and every other one goes into `DESIGN.md` as an open point. Launch the owners of the files in parallel, each with a brief as step 4 of `/jam-wave` describes it: a checkout of its own, its files, the commands that "The checks of a wave" gives for them, and its own commit and push. When all have reported and no agent runs, bring your checkout to the remote head with `git pull --ff-only origin <branch>` and run the checks of step 2 again.
6. **Record with the evidence label.** The result is "automated demo QA by an agent", with build, commit, locale, viewport and stopping point. Fun, comprehension and retention are measured by human sessions. For a rehearsal or a jam game, launch `game-master` once with the cold-play report for the lessons from play, and the cards enter the knowledge base through `/learn`.
7. **Owner's turn.** Give the owner the playtester's list of what an agent cannot judge, as two or three concrete things to try by hand. When a real player is available, have `playtester` prepare the human-session packet. In a starter-based game the people play the session build, `dist-session/index.html` from `npm run build:session`: it is the only build that keeps the key log, the key 0 saves the log, and `npm run read:session -- <log file>` prints its measures. For a jam or rehearsal game the packet carries the questions of the six gates in `docs/ggj-2027/PLAYBOOK.md`: a person who has not seen the game hears the one sentence once and says it back; the players start without hearing it, and the owner stays silent and notes whether they start, finish and restart without help; after play, the players name the theme the game was made for and what stood out. The owner writes the results in the "Gates" table of the game's `DESIGN.md`.

Remove each worktree you created with `git worktree remove` when the run is finished.

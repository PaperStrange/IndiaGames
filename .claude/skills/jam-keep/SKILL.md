---
name: jam-keep
description: Decide what happens to a game after a jam or a rehearsal. Puts what people did with the build, the team's measurements, the market view and the iteration speed on one sheet, and the owner chooses keep, park or drop. Use after the showcase, after the sessions with new players, or when the owner asks "keep or drop".
---

# Jam keep

Input: a game (slug or name).

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. One agent runs at a time, inside the usage budget in `docs/ggj-2027/SWARM.md`.

1. **People.** Ask the owner what happened at the booth and in each session since: on which build, what each player did, where they stopped, what they said. The owner writes these lines under "Human sessions" in the game's `DESIGN.md`, each player as a label such as "visitor 1", with no name and no contact details. When fewer than five new players have played, five being the team's choice, launch `playtester` to prepare the human-session packet for the sessions that remain, and the sheet states how many sessions it rests on.
2. **Measurements.** Launch `producer` for the numbers of the game's "Iteration speed" section, taken from `WAVES.md` and the commit log: theme to first playable, the typical time from a requested change to that change checked in a browser, and the hours spent on tools. `game-designer` enters them in `DESIGN.md`. For a game without `WAVES.md` the numbers come from the commit log and the game's `CHECKPOINT.md`. A number without a record is written as unknown.
3. **Market view.** Launch `market-scout` with the game's one sentence, its verb and who plays. It returns the market view and a showing plan for the places the owner names.
4. **Lessons.** Launch `game-master` for the lessons from play. Remarks of the owner on look go to `art-director`. The cards enter the knowledge base through `/learn`.
5. **Sheet.** Launch `game-designer` to write the section "Keep, park or drop" in the game's `DESIGN.md`:
   - the three product questions, each with the evidence beside it and the class of that evidence;
   - the six gates of `docs/ggj-2027/PLAYBOOK.md`, each with the owner's result from the "Gates" table; a game without the table gets it from `templates/game-starter/DESIGN.md`, and the owner fills it;
   - what a player or visitor asked for that a browser build serves poorly, for the owner's question on Godot and Unity;
   - the licence the owner chose for the upload (card M-1 in `docs/knowledge/market.md`) and, where the owner filmed a visitor playing, what the owner says the film shows;
   - three complete options. Keep: the next milestone, the handover and, when the owner wants the game shown, the dashboard entry. Park: the game stays on its branch with a checkpoint. Drop: the lessons stay in the knowledge base and the branch stays as history;
   - a recommendation with its reason.
6. **The owner decides.** Record the decision in the owner's words with the date.
7. **Carry it out.** Keep: `release-integrator` prepares the handover and, when the owner wants the game shown, the dashboard entry as "Starting a new game" in `CLAUDE.md` describes, and `game-designer` writes the opening task cards. Park: run `/checkpoint`. Drop: confirm that the lessons are in the knowledge base.

Human sessions are the only evidence of fun, comprehension or retention. Participants, results and approvals come from real people only.

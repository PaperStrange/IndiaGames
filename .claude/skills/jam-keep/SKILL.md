---
name: jam-keep
description: Decide what happens to a game after a jam or a rehearsal. Puts what people did with the build, the team's measurements, the market view and the iteration speed on one sheet, and the owner chooses keep, park or drop. Use after the showcase, after the sessions with new players, or when the owner asks "keep or drop".
---

# Jam keep

Input: a game (slug or name).

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`). The agents of steps 1 to 4 write different files, so they start in one message, as many as "Wave size" in the same file allows. The agent of step 5 starts when their reports are in. Every brief asks for a report of at most ten lines, and you read a file when its step begins ("One lead, one chat" in the same file).

**In the closing row of a rehearsal or a jam** you launch no agent. The owner writes the lines of step 1, the results of the gates and five lines of lessons. You read the log with `npm run read:session -- <log file>`, enter its measures and the numbers of step 2 in `DESIGN.md`, commit and push. The routine goes on on a later day with the packet of step 1, where one is due, and with step 3.

**When one new person has played beside the owner,** and no pair, all steps run. In step 1 the owner writes what this person did, and which seat the owner held. The sheet says that it rests on one person beside the owner, and so does the record of the decision. The first session with a pair opens the question again.

**When nobody who is new to the game has played,** you ask the owner nothing about people. "Human sessions" in `DESIGN.md` reads "none yet" with the build, and you enter the numbers of step 2. Where the owner has named a day for a session, the packet of step 1 follows on a later day.

- *Where the next work needs to know which game it is*, the owner chooses now, from the owner's own round and the team's measurements. Steps 5, 6 and 7 run without steps 3 and 4. The sheet says that it rests on no session, and the decision is recorded with the words "made without players". The first session with new players opens the question again, with steps 1, 3, 4 and 5 before it.
- *Elsewhere* the routine ends here. Steps 3 to 7 rest on what people did, and they wait for the first session.

After a rehearsal 2 without a pair the choice is made on 3 January 2027 in both cases, because the work of 4 January needs it, and the session of 10 January may change it (the lead's decision of 27 December 2026).

1. **People.** Ask the owner what happened at the booth and in each session since: on which build, what each player did, where they stopped, what they said. The owner writes these lines under "Human sessions" in the game's `DESIGN.md`, each player as a label such as "visitor 1", with no name and no contact details. The sheet states how many sessions it rests on. When fewer than five new players have played, five being the team's choice, and the owner has named a day for a further session, launch `playtester` to prepare the human-session packet for it.
2. **Measurements.** The numbers of the game's "Iteration speed" section come from `WAVES.md` and the commit log: theme to first playable, the typical time from a requested change to that change checked in a browser, and the hours spent on tools. Where they are missing in `DESIGN.md`, launch `producer` for them. For a game without `WAVES.md` they come from the commit log and the game's `CHECKPOINT.md`. A number without a record is written as unknown.
3. **Market view.** Launch `market-scout` with the game's one sentence, its verb and who plays. It returns the market view and a showing plan for the places the owner names.
4. **Lessons.** Launch `game-master` for the lessons from play. Remarks of the owner on look go to `art-director`. The cards enter the knowledge base through `/learn`.
5. **Sheet.** Launch `game-designer` to enter the producer's numbers and to write the section "Keep, park or drop" in the game's `DESIGN.md`:
   - the three product questions, each with the evidence beside it and the class of that evidence;
   - the six gates of `docs/ggj-2027/PLAYBOOK.md`, each with the owner's result from the "Gates" table; a game without the table gets it from `templates/game-starter/DESIGN.md`, and the owner fills it;
   - what a player or visitor asked for that a browser build serves poorly, for the owner's question on Godot and Unity;
   - the licence the owner chose for the upload (card M-1 in `docs/knowledge/market.md`) and, where the owner filmed a visitor playing, what the owner says the film shows;
   - three complete options. Keep: the next milestone, the handover and, when the owner wants the game shown, the dashboard entry. Park: the game stays on its branch with a checkpoint. Drop: the lessons stay in the knowledge base and the branch stays as history;
   - a recommendation with its reason.
6. **The owner decides.** Record the decision in the owner's words with the date.
7. **Carry it out.** Keep: `release-integrator` prepares the handover and, when the owner wants the game shown, the dashboard entry as "Starting a new game" in `CLAUDE.md` describes, and `game-designer` writes the opening task cards. Park: run `/checkpoint`. Drop: confirm that the lessons are in the knowledge base.

Human sessions are the only evidence of fun, comprehension or retention. Participants, results and approvals come from real people only.

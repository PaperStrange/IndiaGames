---
name: jam-night
description: Run the night list while the owner rests. Work that a command can judge, one narrow brief after another, each committed once its check passes, inside the usage budget, ending in a morning record for the owner. Use when the owner says "good night" or "run the night list", or leaves for a rest during a jam or a rehearsal.
---

# Jam night

Input: a game (slug or name), the hour the owner returns, and anything the owner wants left untouched.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. The usage budget is in `docs/ggj-2027/SWARM.md`.

1. **Before the owner leaves.** The build passes `npm run check` and is committed and pushed. Ask the owner for the hour of return, and take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`). The weekly stop value stands at the head of `<slug>/WAVES.md`.
2. **List.** Launch `producer` with the game folder, the reading and the owner's words. It writes the night list in `<slug>/WAVES.md`: at most five items, and at most three where the usage figures come from the owner only, each with its agent, its files, the command that judges it and its tier. The list holds work of these kinds:
   - unit tests for rules that exist, and repairs of defects that a test reproduces;
   - bot runs with their tables, and tuning inside the ranges that `DESIGN.md` names;
   - text completeness in en, ja and zh-Hans, and overflow at the playtester's viewports;
   - touch, keyboard focus, reduced motion and frame checks;
   - a cold play by `playtester`;
   - an export into a new folder under `.scratch/`, played from a sub-path.

   A new mechanic, a change to the verb, a look decision, the sound mix, a cut, and every step that publishes wait for the owner.
3. **Run the items one after another.** For each item: launch its agent with a narrow brief and the model of its tier, then run `npm run check`. When it passes, commit and push. When it fails, give the failure to the same agent once. When it fails again, the agent restores its files to the content of the last commit by editing them, and the item is recorded as open.
4. **Budget of the night.** Before each item, take the reading. An item starts at a 5-hour reading of 75% or below and while the weekly figure of the lead's model is under the owner's stop value. Above either, the list ends and the remaining items are recorded as open. Where the figures come from the owner only, no reading arrives while the owner is away, and the short list is the budget of the night.
5. **Morning record.** Have `producer` write it under "Morning record" in `<slug>/WAVES.md`: each item with its commit or its open state, the readings, and the two or three things that wait for the owner's hands, eyes and ears.
6. **When the owner returns.** Give the owner the morning record, the playable link and the opening question of the day.

Everything the night produced is automated demo QA by agents. The owner reviews all of it before the next wave.

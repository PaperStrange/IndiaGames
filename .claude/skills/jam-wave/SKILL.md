---
name: jam-wave
description: Run one parallel wave of a jam, a rehearsal or a sprint. The producer writes the wave card, the lead launches the agents of the wave together, each on its own files with an exit test, then runs the checks, commits and tells the owner what to play. Use after the verb is approved, for each block of parallel build, and when the owner says "next wave" or "swarm it".
---

# Jam wave

Input: a game (slug or name), and optionally the goal of the wave in the owner's words.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. The wave rules, the tiers and the usage budget are in `docs/ggj-2027/SWARM.md`.

1. **Reading.** Take the usage reading as "The reading" in `docs/ggj-2027/SWARM.md` describes: the 5-hour figure and both weekly figures. Note them with the time and the hour on the jam clock. When the 5-hour figure stands above 75%, or the weekly figure of the lead's model has reached the owner's stop value, follow "When launches stop" in `docs/ggj-2027/SWARM.md` and end this routine.
2. **Card.** Launch `producer` with the game folder, the reading, the time of the reset where launches had stopped, the result of the previous wave (the check, the commit, the reports' measured values) and the goal. It closes the previous card where a wave has run and writes the next one in `<slug>/WAVES.md`: the opening wave fills the card "Wave 1" of the template, and each later card is appended. Read the card. Send it back to the producer when a file appears on two rows that run together or when a row's exit test names no command.
3. **Names ahead.** When the card holds a row that changes the round's state object, the texture names, the sound names passed to `playSound` or the text keys passed to `t`, launch `gameplay-engineer` alone for that row. It commits and pushes its step once `npm run check` passes, and you confirm the remote commit.
4. **Launch.** Launch in one message every remaining row whose "Waits for" row is committed. A row that waits for one of these starts once that row is committed. Each brief holds the knowledge file the agent reads, the files it may write, the one step, the commands to run, the exit test, and the instruction to commit and push its own step once its check passes. Pass the model of the row's tier with each launch.
5. **Integrate.** When all reports are in, run `npm run check` yourself. Read each report's measured values, resolve mismatches between the owners' files, commit on the game's branch, push, and confirm the remote commit. A row whose exit test is unmet goes on the next card with the failure attached.
6. **Owner plays.** Tell the owner what the player can do now, how to play it, the one thing to judge by hand, the gates of the playbook that this build can be tested against, and the producer's cut proposals. The owner decides each cut, and `game-designer` enters the decision in `DESIGN.md`.

After every second wave, run `/playtest <slug>`. Agent play is automated demo QA. Whether the game is fun is judged by the owner's hands and by real players.

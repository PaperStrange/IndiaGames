---
name: jam-kickoff
description: Start a new game from a theme or brief. Three pitches, the owner picks one, the game is scaffolded from the game starter on its own branch, and the team builds it to a first playable. Use when the owner gives a jam or rehearsal theme, says "kickoff", or asks to start a new game.
---

# Jam kickoff

Input: the theme or brief, and optionally a time budget such as "4 hour rehearsal". When no theme was given, ask the owner for one. For a rehearsal, the owner may ask for a draw from the practice list in `docs/ggj-2027/README.md`.

You are the lead. Read `AGENTS.md`, `CLAUDE.md`, `docs/ggj-2027/PLAYBOOK.md`, `docs/ggj-2027/SWARM.md` and `docs/ggj-2027/RESEARCH.md` before the first step, and keep the playbook's schedule. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`) and ask the owner for the two weekly stop values of this jam, rehearsal or sprint. A new game follows the project's standing rules: one game per branch, original designs only, three languages before anything is released, evidence classes labelled, and the Naming table in `CLAUDE.md`.

1. **Pitch.** Launch `game-designer` with the theme and the time budget. It returns the theme's meanings and three pitches built on different meanings. Each pitch answers the three product questions as hypotheses and the four pitch questions from `docs/ggj-2027/RESEARCH.md` (the sentence a booth visitor hears, what a bystander sees in ten seconds, the meaning of the theme in the rule, who plays). It ends with a recommendation. Then launch `game-master` to check the three pitches against `docs/knowledge/game-design.md`: the one sentence, the theme as the rule, who plays, and the arithmetic of any rule with a price. The one sentence and the theme as the rule are gates 1 and 2 of the playbook, held as drafts until people from outside the team have been asked. Record the pitches in a file under `.scratch/` and show them to the owner with the check beside them. The owner picks.
2. **Branch and scaffold.** Agree the game id with the owner (kebab-case). The game lives on its own branch named after the game, in a folder named by the game id. A session that is limited to an assigned branch asks the owner for permission to create the game branch before scaffolding. Then:

   ```sh
   scripts/new-game.sh <slug>
   cd <slug> && npm install && npm run check
   ```

   Edit the places the script lists (package name, page title, the `title` text in `src/locales.js`, `DESIGN.md`). Have `game-designer` fill `<slug>/DESIGN.md`: product questions, verb, Must / Should / Could, cut first. The pitches and the check go into `docs/ggj-2027/` for a rehearsal, or into `<slug>/DESIGN.md` for the jam.
3. **Grey-box the verb.** Launch `gameplay-engineer` to replace the sample rules in `src/rules.js` and `src/scenes/play-scene.js` with the chosen verb, drawn with plain shapes, to set its keys and touch areas in `src/controls.js`, and to set `OFFERED_MODES` in `src/modes.js` to the players the pitch names. The scene chain title → play → pause → over → restart stays, and `tests/browser.mjs` plays a full round of the new rules. Exit test: `npm run check` passes. In the same message launch `art-director` for three look stances as live samples on one page under `.scratch/`, and `producer` with the start of the clock (the time the theme was given), the time budget, the reading and the weekly stop values to fill the head of `<slug>/WAVES.md`.
4. **Owner plays.** After the checks pass, give the owner a playable link (in a cloud session, a private page published from `dist/`; on the owner's machine, `npm run preview`) and one question: is this verb worth building on? Once the owner has played a full round from start to restart, the owner writes the hour in the row of gate 4 in `DESIGN.md`. A "no" returns the work to step 3 with a changed verb. With a "yes", give the owner the page of the three look stances the same way as the build (in a cloud session, a private page; on the owner's machine, the file). The owner picks a stance and names the one strength of the entry: look, sound, design or use of the theme. `art-director` writes the look direction in `DESIGN.md`, and `game-designer` enters the one strength in the brief.
5. **Parallel build.** With the verb approved, run `/jam-wave <slug>`. Wave 1 holds, each agent on its own files: `gameplay-engineer` (the remaining Must items in `src/rules.js`, `src/scenes/`, `src/modes.js`, `src/controls.js` and `tests/`), `game-artist` (`src/art.js`), `audio-designer` (`src/sounds.js`), `writer-localizer` (`src/locales.js`) and `game-designer` (`src/tuning.js`). Each row carries an exit test. The routine launches the wave, integrates it, commits on the game's branch, pushes and confirms the remote commit.
6. Continue with `/playtest <slug>`, and with `/jam-wave <slug>` for each further block of parallel build.

After each step, tell the owner what exists now, how to play it, and what you need from them. Agent play is automated demo QA. Whether the game is fun is judged by the owner's hands and by real players.

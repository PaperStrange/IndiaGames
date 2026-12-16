---
name: jam-kickoff
description: Start a new game from a theme or brief. Three pitches, the owner picks one, the game is scaffolded from the game starter on its own branch, and the team builds it to a first playable. Use when the owner gives a jam or rehearsal theme, says "kickoff", or asks to start a new game.
---

# Jam kickoff

Input: the theme or brief, and optionally a time budget such as "4 hour rehearsal". When no theme was given, ask the owner for one. For a rehearsal, the owner may ask for a draw from the practice list in `docs/ggj-2027/README.md`.

You are the lead. Read `AGENTS.md`, `CLAUDE.md`, `docs/ggj-2027/PLAYBOOK.md` and `docs/ggj-2027/RESEARCH.md` before the first step, and keep the playbook's schedule. A new game follows the project's standing rules: one game per branch, original designs only, three languages before anything is released, evidence classes labelled, and the Naming table in `CLAUDE.md`.

1. **Pitch.** Launch `game-designer` with the theme and the time budget. It returns the theme's meanings and three pitches built on different meanings. Each pitch answers the three product questions as hypotheses and the four pitch questions from `docs/ggj-2027/RESEARCH.md` (the sentence a booth visitor hears, what a bystander sees in ten seconds, the meaning of the theme in the rule, who plays). It ends with a recommendation. Record the pitches in `docs/ggj-2027/` for a rehearsal or in the game's `DESIGN.md` for the jam, and show them to the owner. The owner picks.
2. **Branch and scaffold.** Agree the game id with the owner (kebab-case). The game lives on its own branch named after the game, in a folder named by the game id. A session that is limited to an assigned branch asks the owner for permission to create the game branch before scaffolding. Then:

   ```sh
   scripts/new-game.sh <slug>
   cd <slug> && npm install && npm run check
   ```

   Edit the places the script lists (package name, page title, the `title` text in `src/locales.js`, `DESIGN.md`). Have `game-designer` fill `<slug>/DESIGN.md`: product questions, verb, Must / Should / Could, cut first.
3. **Grey-box the verb.** Launch `gameplay-engineer` to replace the sample rules in `src/rules.js` and `src/scenes/play-scene.js` with the chosen verb, drawn with plain shapes. The scene chain title → play → pause → over → restart stays, and `tests/browser.mjs` plays a full round of the new rules. Exit test: `npm run check` passes.
4. **Owner plays.** After the checks pass, give the owner a playable link (in a cloud session, a private page published from `dist/`; on the owner's machine, `npm run preview`) and one question: is this verb worth building on? A "no" returns the work to step 3 with a changed verb.
5. **Parallel build.** With the verb approved, launch in one message, each agent on its own files: `game-artist` (`src/art.js`), `audio-designer` (`src/sounds.js`), `writer-localizer` (`src/locales.js`), `game-designer` (`src/tuning.js`) and `gameplay-engineer` (the remaining Must items in `src/rules.js`, `src/scenes/` and `tests/`). Give each an exit test.
6. **Integrate.** Run `npm run check` yourself, read each agent's report and measured values, resolve mismatches between the owners' files, commit on the game's branch, push, and confirm the remote commit.
7. Continue with `/playtest <slug>`.

After each step, tell the owner what exists now, how to play it, and what you need from them. Agent play is automated demo QA. Whether the game is fun is judged by the owner's hands and by real players.

---
name: jam-kickoff
description: Start a new game from a theme or brief. Three pitches, the owner picks one, the game is scaffolded from the game starter on its own branch, and the team builds it to a first playable. Use when the owner gives a jam or rehearsal theme, says "kickoff", or asks to start a new game.
---

# Jam kickoff

Input: the theme or brief, and optionally a time budget such as "4 hour rehearsal". When no theme was given, ask the owner for one. For a rehearsal, the owner may ask for a draw from the practice list in `docs/ggj-2027/README.md`.

You are the lead. The lead of a jam or a rehearsal is a session opened from `main` on that day, because a session starts by name only the agents that stood on its branch when it was opened. In an older session, tell the owner to open a new one from `main` and to give the theme there.

Read `AGENTS.md`, `CLAUDE.md`, `docs/ggj-2027/PLAYBOOK.md`, `docs/ggj-2027/SWARM.md`, `docs/ggj-2027/RESEARCH.md`, `docs/ggj-2027/sheets/pitch-table-questions.md` and, for a rehearsal, its plan (`docs/ggj-2027/REHEARSAL-<number>.md`) before the first step, and keep the playbook's schedule. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`) and ask the owner for the two weekly stop values of this jam, rehearsal or sprint. A new game follows the project's standing rules: one game per branch, original designs only, three languages before anything is released, evidence classes labelled, and the Naming table in `CLAUDE.md`.

1. **Pitch.** Launch `game-designer` with the theme and the time budget. It returns the theme's meanings and three pitches built on different meanings. Each pitch answers the three product questions as hypotheses and the four pitch questions from `docs/ggj-2027/RESEARCH.md` (the sentence a booth visitor hears, what a bystander sees in ten seconds, the meaning of the theme in the rule, who plays). For rehearsal 2, for the jam and for every other game for two players at one device, the brief also names `docs/ggj-2027/sheets/pitch-table-questions.md`: each pitch keeps its five limits and carries one line for each of its six table questions, and one of the three pitches uses one of the owner's rule tricks (`docs/knowledge/play-notes.md`). It ends with a recommendation.

   Then launch `game-master` to check the three pitches against `docs/knowledge/game-design.md`: the one sentence, the theme as the rule, who plays, and the arithmetic of any rule with a price. Where the sheet applies, it also checks each limit and each answer, and fills in the table for Q5 of each pitch from a model that it keeps under `.scratch/`. A pitch that breaks a limit goes back to `game-designer` and is changed before the owner sees it. A question that leaves a pitch in doubt is named beside that pitch. The one sentence and the theme as the rule are gates 1 and 2 of the playbook, held as drafts until people from outside the team have been asked. Record the pitches in a file under `.scratch/` and show them to the owner with the answers and the check beside them. The owner picks.
2. **Branch and scaffold.** Agree the game id with the owner (kebab-case). The game lives on its own branch named after the game, in a folder named by the game id. A session that is limited to an assigned branch asks the owner for permission to create the game branch before scaffolding. Where the remote branch has to carry another name, such as a checkpoint branch of a practice day, the local branch is still named `<slug>`, because `scripts/new-game.sh` runs only there, and it is pushed with `git push origin <slug>:<remote branch>`. In step 3 the name of the remote branch takes the place of `<slug>` in `git pull --ff-only origin <slug>`. Then:

   ```sh
   scripts/new-game.sh <slug>
   cd <slug> && npm install && npm run check
   ```

   The script prints places to edit by hand, and step 3 holds the table of the files that a new game rewrites. In this step edit the names: the package name, the page title and the `aria-label` in `index.html`, and the `title` text in `src/locales.js`. Then run `npm install` again, which writes the new name into `package-lock.json`, and `npm run check:quick`. Have `game-designer` fill `<slug>/DESIGN.md`: product questions, verb, Must / Should / Could, cut first. The pitches and the check go into `docs/ggj-2027/` for a rehearsal, or into `<slug>/DESIGN.md` for the jam. Commit all of it, the lock file included, push, and confirm the remote commit, so that every later checkout holds the scaffold and the brief.
3. **Grey-box the verb.** Launch `gameplay-engineer` to replace the sample game with the chosen verb, drawn with plain shapes. It works in a checkout of its own, with a brief as step 4 of `/jam-wave` describes it. The brief names the files that a new game rewrites:

   | File | What the new game puts there |
   |---|---|
   | `src/rules.js`, `src/tuning.js`, `tests/rules.test.mjs` | The rules of a round and their numbers |
   | `src/scenes/play-scene.js` | What is on the field, and what the players do to it |
   | `src/controls.js`, `src/modes.js` | The keys and touch areas, and `OFFERED_MODES` with the players the pitch names |
   | `src/events.js` | What happens in the game, each event with its sound and its effects |
   | `src/lessons.js`, `tests/lessons.test.mjs` | What each player is taught during a round, in which order |
   | `src/bots.js`, `tests/bots.test.mjs` | How a bot plays each player |
   | `tests/game.mjs` | The keys, names, textures, sounds and bots by which every browser check knows the game |
   | `tests/browser.mjs` | The sample's checks, without the parts for what this game does not have |

   The engineer also adds the entries that the build needs to `src/art.js`, to every look file in `src/looks/`, to `src/sounds.js` and to `src/locales.js`, and their owners work them out in the wave. A verb far from the sample's reaches further: the practice game of 22 December 2026 also changed `src/feel.js`, `src/look.js`, `src/main.js`, the title and result scenes, `tests/play.mjs`, `tests/quick.mjs` and the unit tests of the events, the languages and the looks. The scene chain title → play → pause → over → restart stays, and a sentence on the title that explains the game stays inside the `__SESSION_BUILD__` condition of `src/scenes/title-scene.js`. The engineer runs `npm run check:quick` after every change, where two bots play a full round of the new rules, and commits and pushes each step that passes.

   In the same message launch `art-director` for three look stances as live samples on one page under `.scratch/`, and `producer` with the start of the clock (the time the theme was given), the time budget, the reading and the weekly stop values to fill the head of `<slug>/WAVES.md`. Where the plan of the day names prepared looks of the starter, as `docs/ggj-2027/REHEARSAL-2.md` does, they take the place of the three stances.

   Exit test: with all reports in and no agent running, you bring your checkout to the remote head with `git pull --ff-only origin <slug>` and run `npm run check`, and it passes.
4. **Owner plays.** After the full check passes, give the owner a playable link (in a cloud session, a private page published from `dist/`; on the owner's machine, `npm run preview`) and one question: is this verb worth building on? Once the owner has played a full round from start to restart, the owner writes the hour in the row of gate 4 in `DESIGN.md`. A "no" returns the work to step 3 with a changed verb. With a "yes", give the owner the page of the three look stances the same way as the build (in a cloud session, a private page; on the owner's machine, the file), or the game in each prepared look of the day (`?look=<look id>` in the address). The owner picks a stance and names the one strength of the entry: look, sound, design or use of the theme. `art-director` writes the look direction in `DESIGN.md`, and `game-designer` enters the one strength in the brief.
5. **Parallel build.** With the verb approved, run `/jam-wave <slug>`. Wave 1 holds, each agent on its own files: `gameplay-engineer` (the remaining Must items in `src/rules.js`, `src/scenes/`, `src/modes.js`, `src/controls.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js` and `tests/`), `game-artist` (`src/looks/` and `src/art.js`), `audio-designer` (`src/sounds.js`), `writer-localizer` (`src/locales.js`) and `game-designer` (`src/tuning.js`). Each row carries an exit test with the command that "The checks of a wave" in `/jam-wave` gives for it. The routine launches the wave, integrates it, commits on the game's branch, pushes and confirms the remote commit.
6. Continue with `/playtest <slug>`, and with `/jam-wave <slug>` for each further block of parallel build.

After each step, tell the owner what exists now, how to play it, and what you need from them. Agent play is automated demo QA. Whether the game is fun is judged by the owner's hands and by real players.

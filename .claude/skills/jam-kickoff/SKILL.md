---
name: jam-kickoff
description: Start a new game from a theme or brief - three pitches, the owner picks one, scaffold from the game starter on the game's own branch, and drive to a first playable. Use when the owner gives a jam or rehearsal theme, says "kickoff", or asks to start a new game.
---

# Jam kickoff

Input: the theme or brief (and optionally a time budget, e.g. "4 hour rehearsal"). If none was given, ask for one; for a rehearsal, offer to draw one from the practice list in `docs/ggj-2027/README.md`.

You are the lead. Read `docs/ggj-2027/PLAYBOOK.md` first and keep its schedule and rules. A new game follows the project's standing rules in `CLAUDE.md`: one game per branch, original designs only, three languages before anything is released, honest evidence classes.

1. **Pitch.** Launch `game-designer` with the theme and time budget. It returns three pitches from different readings, each with the three product questions answered as hypotheses. Show them to the owner, compactly, with the designer's recommendation. **Wait for the owner's pick.** Do not choose for them.
2. **Branch and scaffold.** Agree a short slug with the owner. The game lives on its own branch named after the slug, in a folder of the same name (as Briar & Barter does); if this session may only push to an assigned branch, work there and tell the owner which branch holds the game. Run `scripts/new-game.sh <slug> "<Title>"`, then `npm run check` inside `<slug>/`. Have `game-designer` fill `<slug>/DESIGN.md` (product questions, verb, Must / Should / Could, cut first).
3. **Grey-box the verb.** Launch `gameplay-engineer` to replace the sample rules in `src/game/play.js` with the chosen verb only, using plain shapes, keeping the title → play → over → restart chain and the smoke bot working. Exit test: `npm run check` passes.
4. **Owner plays.** Serve the game, send a capture, and ask the owner to play for a few minutes and answer one question: is the verb worth building on? If not, go back to step 3 with a changed verb. This is cheap now and expensive later.
5. **Parallel build.** Once the verb is approved, launch in one message, each on its own file: `game-artist` (`art.js`), `audio-designer` (`sounds.js`), `writer-localizer` (`strings.js`), `game-designer` (`config.js` tuning) and `gameplay-engineer` (the rest of the Must list). Give each an exit test.
6. **Integrate.** Run `npm run check` yourself, look at the captures, fix seams between owners, commit on the game's branch and push.
7. Hand over to `/playtest <slug>`.

Report to the owner after each step in a few lines: what exists now, how to play it, what you need from them. Agent play is automated demo QA; only the owner's hands and real players can say whether it is fun.

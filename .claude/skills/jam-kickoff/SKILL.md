---
name: jam-kickoff
description: Start a jam game from a theme - three pitches, the owner picks one, scaffold from the starter, and drive to a first playable. Use when the owner gives a jam or rehearsal theme, says "kickoff", or asks to start a new jam game.
---

# Jam kickoff

Input: the theme (and optionally a time budget, e.g. "4 hour rehearsal"). If no theme was given, ask for one; for a rehearsal, offer to draw one at random from the practice list in `jam/README.md`.

You are the lead. Read `jam/PLAYBOOK.md` first and keep its schedule and rules.

1. **Pitch (aim: 20 minutes).** Launch three `game-designer` agents in parallel, each told the theme and a different lens — literal reading, emotional reading, mechanical twist — and each asked for exactly one pitch in the designer's pitch format. Do not let them see each other's work. Collect the three, add your own one-line risk note to each, and present them to the owner side by side with your recommendation. **The owner chooses.** Do not proceed without that choice.
2. **Scaffold.** Pick a short slug with the owner. Run `jam/new-game.sh <slug> "<Title>"`. Have `game-designer` fill `jam/games/<slug>/DESIGN.md` (hook, verb, Must / Should / Could, cut first).
3. **First playable.** Give `gameplay-engineer` the Must tier only: replace the sample rules in `src/game/` with a grey-box of the verb — start, play, end, restart — keeping `window.__jam`, `snapshot()` and a bot in `tests/smoke.mjs` that finishes a round. Exit test: `npm run check` passes.
4. **Verify yourself.** Run `npm run check` in the game folder and look at a screenshot (`npm run smoke:shots`) before telling the owner anything. Then give the owner the exact command and URL to play it, and ask the one question that matters: is the verb fun with no art?
5. **Fan out** only after the owner says yes: `game-artist` on `art.js`, `audio-designer` on `sounds.js`, `writer-localizer` on `strings.js`, in parallel, while the engineer continues on rules. One owner per file. Re-run `npm run check` after integrating each round.
6. **Commit** on the working branch whenever the check passes. Keep the "AI tools used" line in `DESIGN.md` current.

If the owner says the verb is not fun, go back to the designer for a different verb on the same theme rather than adding features to a loop that does not work.

Report at each stop: where we are on the playbook clock, what is playable, what the owner should try, and what you would cut next.

# Knowledge base

The team has no art director and no game master with experience across genres. The owner asked on 16 December 2026 that the team fill that gap by building its own knowledge and learning continuously. This folder is that knowledge. Every agent reads the part that its brief names before it works, and adds to it after it works.

| File | Holds | Keeper |
|---|---|---|
| [`art-direction.md`](art-direction.md) | The owner's taste, the rules for a game's look, what was picked and what was rejected, and the study list for art | `art-director` |
| [`game-design.md`](game-design.md) | Lessons on verbs, loops, themes and genres, what the team measured in its own games, and the study list for design | `game-master` |
| [`team-craft.md`](team-craft.md) | How the agent team works well: briefs, cost, tools, reviews | the lead |

## A card

Each lesson is one card: a row with an id, the lesson in one or two sentences, its evidence, how to apply it, and its status. A card states what is known now. When new evidence changes a lesson, the keeper rewrites the card.

Evidence classes, from strongest to weakest for questions of taste and fun:

| Class | Meaning |
|---|---|
| Owner's direction | The owner's own words or pick, with the date. It outranks every other card on taste. |
| Human session | What a real person did or said while playing, recorded by a person. |
| Agent measurement | A number an agent measured on a build, with the commit and the command. |
| Agent model | Arithmetic or a simulation outside the game. |
| Desk research | A source that an agent read in full, named with its date. |
| Team rule | A rule from `AGENTS.md`, `CLAUDE.md` or a policy document. |

Status: "direction" (the owner decided), "confirmed" (a human session or a repeated measurement supports it), "hypothesis" (reasoned, untested with people), "open" (a question the next play or study answers).

## How the team learns

- **From the owner, the same day.** Every pick, rejection and remark of the owner on look, feel or fun becomes a card in the owner's words.
- **From its own work.** After a rehearsal, a sprint topic, a playtest or a review, the lead asks each agent's report for what was learned, and the keeper writes the cards.
- **From study.** Each keeper holds a study list of gaps. `/learn` takes one item: an agent reads one source in full or measures one reference, and the keeper writes at most five cards from it. One study per keeper per iteration, inside the usage limits.
- **Into the work.** A card names where it applies: a check in a brief, a rule in an agent definition, a number in the starter, a card of a sprint. A lesson that changes nothing is removed.

## Rules

- A card cites a source only when an agent read all of it. A page that cannot be read is left out.
- Lessons are structures and measures. Characters, levels and looks of a specific existing game stay with that game.
- Agents do not see or hear. Lessons about look and sound are written as things an agent can measure, and the owner's eye and ear decide.
- A statement about fun or understanding is a hypothesis until a person plays.
- The lead names the knowledge file in an agent's brief; the agent reads that file and no other knowledge file.

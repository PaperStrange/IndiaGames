# Knowledge base

The team has no art director and no game master with experience across genres. The owner asked on 16 December 2026 that the team fill that gap by building its own knowledge and learning continuously. This folder is that knowledge. Every agent reads the part that its brief names before it works, and adds to it after it works.

| File | Holds | Keeper |
|---|---|---|
| [`art-direction.md`](art-direction.md) | The owner's taste, the rules for a game's look, what was picked and what was rejected, and the study list for art | `art-director` |
| [`game-design.md`](game-design.md) | Lessons on verbs, loops, themes and genres, what the team measured in its own games, and the study list for design | `game-master` |
| [`play-notes.md`](play-notes.md) | What the owner gives the team as source and player: the looks the owner names, the owner's weekly play notes, the owner's logs of a play with the team's own games and the rule tricks from the genres the owner knows well | `game-master` |
| [`market.md`](market.md) | Who plays which games, where a small game is shown and sold, what each place asks for, and the study list for the market | `market-scout` |
| [`team-craft.md`](team-craft.md) | How the agent team works well: briefs, cost, tools, reviews | the lead |

## A card

Each lesson is one card: a row with an id, the lesson in one or two sentences, its evidence, how to apply it, and its status. A card states what is known now. When new evidence changes a lesson, the keeper rewrites the card.

Evidence classes, from strongest to weakest for questions of taste and fun:

| Class | Meaning |
|---|---|
| Owner's direction | The owner's own words or pick, with the date. It weighs most on taste, and it is one voice among the ones the team listens to. |
| Human session | What a real person did or said while playing, recorded by a person. |
| Agent measurement | A number an agent measured on a build, with the commit and the command, or a usage reading of a working session, with the date and the record that holds it. |
| Agent model | Arithmetic or a simulation outside the game. |
| Desk research | A source that an agent read in full, named with its date. |
| Team rule | A rule from `AGENTS.md`, `CLAUDE.md` or a policy document. |

Status: "direction" (the owner decided), "confirmed" (a human session or a repeated measurement supports it), "hypothesis" (reasoned, untested with people), "open" (a question the next play or study answers).

## How the team learns

- **From the owner, the same day.** Every pick, rejection and remark of the owner on look, feel or fun becomes a card in the owner's words.
- **From its own work.** After a rehearsal, a sprint topic, a playtest or a review, the lead asks each agent's report for what was learned, and the keeper writes the cards.
- **From study.** Each keeper holds a study list of gaps. `/learn` takes one item: an agent reads one source in full or measures one reference, and the keeper writes at most five cards from it. One study per keeper per iteration, inside the usage limits.
- **Into the work.** A card names where it applies: a check in a brief, a rule in an agent definition, a number in the starter, a card of a sprint. A lesson that changes nothing is removed.

## Open and curious

The owner, 16 December 2026: "I don't want you rely on my art sense and judgement only, be open and be curious, keep going on exploring new world. The GGJ is not an end, but a new start for a new year."

- **Options reach past the owner's taste.** Every set of options the team shows holds at least one that lies outside what the owner has asked for so far, marked as the team's own find with its reason.
- **Studies reach past games.** The study lists draw on print and poster design, painting, film, architecture, music, toys and sport as well as games.
- **Other people count.** What players, jam visitors and other makers do and say is evidence beside the owner's view. A human session with someone else can change a card that the owner's direction started.
- **Each keeper brings a find.** In every iteration the art director, the game master and the market scout each add one thing nobody asked for: a source, a reference or a question, with what the team could do with it.
- **The base outlives the jam.** Global Game Jam 2027 is the first use of this knowledge. The cards, the study lists and the learning routine continue through the year for every game the team makes.

## Rules

- A card cites a source only when an agent read all of it. A page that cannot be read is left out.
- Lessons are structures and measures. Characters, levels and looks of a specific existing game stay with that game.
- Agents do not hear, and one role sees: since the owner's yes of 29 December 2026 `art-director` looks at screenshots of the team's own demos (card A-6). For a look study agents may open screenshots of trending indie games (the owner, 22 December 2026). Another picture or another role needs the owner's own word. Lessons about look and sound are written as things an agent can measure, and people's eyes and ears judge: the owner's and those of players.
- A person who plays stands here under a label alone, such as A or E, and the team's own sentences about them use "they" (the owner, 1 January 2027; card T-42).
- A statement about fun or understanding is a hypothesis until a person plays.
- An agent reads the knowledge file that the lead names in its brief and the knowledge files that its role in `.claude/agents/` names. The other knowledge files stay closed.

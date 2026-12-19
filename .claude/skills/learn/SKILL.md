---
name: learn
description: Add to the team's knowledge base. One study of one question from a source read in full, a measurement on a build, or a remark of the owner, written as at most five cards and tied to the work it changes. Use when the owner gives feedback on look, feel or fun, after a rehearsal, sprint topic, playtest or review, and for the next item of a keeper's study list.
---

# Learn

Input: a question or a study-list item, or the owner's words to record. The knowledge base and its card format are in `docs/knowledge/README.md`.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. Before the first launch, ask the owner for the usage reading ("Usage budget" in `docs/ggj-2027/SWARM.md`).

1. **Name the gap and the keeper.** Look and style: `art-director` and `docs/knowledge/art-direction.md`. Design across genres: `game-master` and `docs/knowledge/game-design.md`. Players and the places where games are shown and sold: `market-scout` and `docs/knowledge/market.md`. How the team works: the lead and `docs/knowledge/team-craft.md`.
2. **Choose the evidence.**
   - The owner's words: record them the same day, verbatim, with the date. No agent is needed.
   - The team's own work: the report, table or review that holds the numbers, with its commit.
   - A study: one source that can be read in full (an article, a talk's transcript, a postmortem, a dataset), or one playable reference that the owner plays and describes. A page that cannot be read is replaced by another source.
3. **Study with one agent.** Launch the keeper once with a brief that names the question, the source, the knowledge file and the limit of five cards. The keeper reads all of the source before writing.
4. **Write the cards.** Each card: the lesson in one or two sentences, its evidence class and source, how to apply it, its status. A card about fun, understanding or the feel of a picture is a hypothesis. The look, characters and levels of a specific existing game stay out.
5. **Tie each card to the work.** Name where it applies now: a line in an agent definition, a check in a brief, a number in the starter, a card of a sprint. Make that change in the same iteration or put it on the keeper's list with its owner. A lesson that changes nothing is left out.
6. **Review and deliver.** The knowledge files reach `main` through a pull request with the review that `CLAUDE.md` names for pull requests. The reviewer checks each new card against its evidence.

Cost: one study per keeper per iteration, one agent at a time, and the usage limits the owner has set.

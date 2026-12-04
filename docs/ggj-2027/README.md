# Preparing for the game jam ("GGJ")

Written 2026-12-04 by the agent that took over the project. The owner's goal is to prepare for an upcoming "GGJ" competition together. This folder holds what is known, what is assumed, and the plan. It sits beside the existing project rather than replacing any of it: the five games, their handovers, the dashboard and the release workflow stay as they are (see `CLAUDE.md`).

## Confirmed by the owner (2026-12-04)

- **"GGJ" is Global Game Jam**: a new game made from a surprise theme in 48 hours. The five existing games are practice ground and a source of ideas, not entries.
- **The competition facts and the reading of the AI policy below match the owner's understanding.** No agent has read them on the official site, and the rules of the particular jam site still have to be read once a site is chosen.
- **Team:** one developer — the owner — working with AI agents. No professional human developer so far.
- **Stack:** web / canvas, chosen for that reason. Godot or Unity remain possible; the owner will judge by market feedback on the games and by iteration speed (see "Engine" below).

## What is reported about Global Game Jam 2027

Found by web search on 2026-12-04; the owner confirmed the same day that it matches their understanding. globalgamejam.org refused automated reading, so none of it was read on the official site by an agent.

- **When:** the jam week is reported as 25–31 January 2027; each site picks its own 48 hours inside it. Jammer registration is reported open since 1 December 2026.
- **AI tools:** GGJ's central policy is reported not to restrict AI use and to suggest disclosing how it was used. **Individual jam sites can ban it** — at least one 2026 site listed "No generative AI". This team is mostly AI agents, so the chosen site's own rule matters. Read it before registering.
- **Submission:** historically, games are uploaded to globalgamejam.org with source under a Creative Commons non-commercial share-alike licence, and jammers register at a site. Not re-checked for 2027.

Sources: [GGJ AI policy](https://globalgamejam.org/news/global-game-jam-artificial-intelligence-policy) · [GGJ policies](https://globalgamejam.org/policies) · [GGJ diversifiers](https://globalgamejam.org/diversifiers) · [PocketGamer.biz event listing](https://www.pocketgamer.biz/events/global-game-jam-2027/)

## What the project already gives a jam

- **A working process**: one game per branch, small commits, independent review, immutable versioned exports with hashes, a dashboard, handovers, restart checkpoints.
- **Design prompts**: `templates/game-demo/` (concept, journey, systems contract, art and audio records, playtest, release handoff, task card).
- **Standards**: three languages, keyboard and touch, reduced motion, no external requests, honest evidence labels.
- **Ideas already prototyped**: Notebook's "the line you draw becomes the level", Bell's "witness, remember, change the next loop", Small Hours' "two people build one keepsake", Vivid's "frame the detail that completes the story", Briar & Barter's "gather, price, sell".

## What it did not have, and what was added

The owner's own feedback on the existing games is that it is unclear how to play, loops feel repetitive and interactions ordinary; all five are turn-based or page-like, and four are silent. A jam game is usually judged in its first half-minute. So the additions aim at immediacy:

| Added | What it is |
|---|---|
| `templates/game-starter/` | A playable skeleton: canvas, fixed-step real-time loop, keyboard / pointer / touch / gamepad input, procedural sound and music, particles and shake, three languages, unit tests and a browser bot that plays a full round. No build step, no asset files. It complements `templates/game-demo/`, which holds the design prompts. |
| `scripts/new-game.sh` | Copies the starter into `<slug>/` on the game's branch with a `DESIGN.md` built around the three product questions. |
| `scripts/export-development.sh` | Exports a starter-based game as `development/<slug>/<version>/` with a build manifest in the existing format. |
| `.claude/agents/`, `.claude/skills/` | The team (mapped onto `docs/TEAM.md`) and four routines: `/jam-kickoff`, `/playtest`, `/jam-ship`, `/checkpoint`. |
| [`PLAYBOOK.md`](PLAYBOOK.md) | The 48 hours: roles, schedule, scope rules. |

The starter has been run by its own tests and bot only. No person has played a game made from it, and nobody has listened to its audio.

## Engine: web / canvas now, revisit on evidence

The owner's position (2026-12-04): web / canvas because there is no professional human developer and agents can build, run and test it end to end; Godot or Unity are worth considering, judged by **market feedback** and **iteration speed**. To make that judgement possible later, the rehearsals record:

- **Iteration speed** — for each rehearsal, in the game's `DESIGN.md`: time from theme to first playable, typical time from "change requested" to "change checked in a browser", and hours lost to tooling rather than the game.
- **Market feedback** — what real players, jam visitors or a storefront ask for that a browser canvas does not give well: a downloadable or store build, controller-first play, heavier 2D or 3D, performance on phones.

Neither exists yet: no rehearsal has been run and no person has played a build. Whether this agent team can build, run and test a Godot or Unity project in this environment has also **not been tried**. Godot would be the cheaper one to probe (its project files are text and it can be driven from the command line); that probe is a possible task for after the first rehearsal, not something to learn during a jam.

## Between now and the jam (proposal)

1. **Choose a site and register** (the owner): which jam site, on-site or online, and its own rule on AI tools. See the open decisions in `PLAYBOOK.md`.
2. **Rehearsal 1 — about 4 hours.** `/jam-kickoff <theme>` with a surprise theme. Goal: find where the pipeline breaks, not make a good game.
3. **Rehearsal 2 — a day.** Goal: a game a stranger can finish without help. One real person plays it cold while you watch silently; that would also be the project's first recorded human observation of any build.
4. **Rehearsal 3 — a full dry run** at half length, including the export, the submission package and a practice upload.
5. **Final week:** fold each lesson into the starter and the agent definitions, then freeze them. Check laptop, charger, headphones, gamepad, browser. Sleep.

No dates are attached to these steps; they are the owner's to set. After each rehearsal, five lines go into the game's `DESIGN.md`: what cost the most time, what the agents got wrong, what to change in the starter.

Practice themes (single evocative words): *Echo · Borrowed · Thaw · Threshold · Too Many · Unfold · Second Wind · Leftovers*.

## A rehearsal game and the dashboard

A rehearsal game is a private experiment on its own branch until the owner says otherwise. If the owner wants one shown, it joins the dashboard the way Briar & Barter did (overview under `projects/`, `additional_projects` entry, handover) and its build is published as a development preview — never as an official release, which stays human-gated.

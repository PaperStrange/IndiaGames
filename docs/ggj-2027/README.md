# Preparing for Global Game Jam 2027

The owner's goal is Global Game Jam 2027: a new game made from a surprise theme in 48 hours, by the owner working solo with this project's agent team, playable in the browser. The five existing games, their handovers, the dashboard and the release workflow stay as they are (`CLAUDE.md`); they are the practice ground and a source of ideas.

| File | Holds |
|---|---|
| [`RESEARCH.md`](RESEARCH.md) | The study of 14 December 2026: jam facts, how site awards work, 42 awarded games from 2024 to 2026, what all jammers build, themes, AI rules, demos to play, and what the study changes in the preparation |
| [`PLAYBOOK.md`](PLAYBOOK.md) | The 48 hours: roles, six gates, schedule, rules |
| [`SWARM.md`](SWARM.md) | The agent team in waves across the full cycle of a game: seats of each phase, wave rules, tiers, usage budget, hand-offs |
| [`REHEARSAL-1.md`](REHEARSAL-1.md) | The first rehearsal: theme, three pitches, state |
| [`REHEARSAL-2.md`](REHEARSAL-2.md) | The second rehearsal, 2 January 2027: the day by the hour and the questions for the owner |
| [`REHEARSAL-3.md`](REHEARSAL-3.md) | The third rehearsal, 9 and 10 January 2027: export, submission, mock booth and the demo on a large screen, as an outline |
| [`sheets/`](sheets/) | The sheets for people, laptop, pitches, gates, filming, booth, submission and the statement of AI use |
| [`../jam-readiness-2026-12-23/`](../jam-readiness-2026-12-23/) | The plan in force, from 23 December 2026 to the jam week, with the owner's part by date, and the study of showings on a large screen |
| [`../jam-readiness-2026-12-22/`](../jam-readiness-2026-12-22/) | The plan of 22 December 2026 up to rehearsal 2, and the owner's look pick |

## From the owner

- **4 December 2026.** "GGJ" is Global Game Jam. The team is the owner, solo, with AI agents. The browser was chosen because the owner develops solo with AI agents; Godot or Unity can be considered, judged by market feedback on the games and by iteration speed. The jam's website is https://globalgamejam.org, and it sets no regulations on AI usage so far.
- **Between 4 and 14 December 2026.** The choice of a pitch waits until the jam has been studied: recent award winners, playable demos and design topics. That study is `RESEARCH.md`.
- **14 December 2026.** Rehearsal 1 runs on the pitch "With Interest". The team files, the starter and these documents go to `main` through a pull request from the branch `plan/ggj-preparation-2026-12-14`.
- **22 December 2026, the target.** "Ignore the limit cause I have a full rest, focus on the target: winning the game!"
- **22 December 2026, the dates.** Rehearsal 2 is on Saturday 2 January 2027 ("plan as A", option A being this date). Rehearsal 3 is on 9 and 10 January 2027 ("The rehearsal 3 is on the right date.").
- **22 December 2026, AI tools.** "The site have not mentioned about AI tool explicitly on its home page thus we could treated it as approved right now". The page meant is the jam's official page, https://globalgamejam.org. The team treats AI tools as allowed on this word.
- **22 December 2026, the jam site.** The owner chose the site to join. These files call it "the owner's site", and its name, city, address and timetable stay out of them. It gives its awards after demos on a large screen on the last day. Files count the hours of that day from the hour of the demos.

## The jam

- Jam week: 25–31 January 2027. Each site runs its own 48 hours inside the week. Prep Week with online sessions: 18–22 January 2027. The global theme is revealed on 24 January 2027 (owner to confirm).
- Registration has been open since 1 December 2026 on globalgamejam.org.
- Global Game Jam calls itself non-competitive. Awards are given by jam sites and sponsors, usually at a showcase where everyone plays the games.
- Games are uploaded to globalgamejam.org. Since the jam of 2026 the team chooses the licence of its game and grants the jam a perpetual right to host it. No agent of this team has read the jam's own pages on this, so the owner confirms it there before choosing (`REHEARSAL-3.md`, "The licence line"). A browser game is submitted with a play link, source code is not required, and open-source parts need a text file that names their licence (owner to confirm).
- The diversifiers of 2027 are announced in January 2027. A team selects up to four (owner to confirm).
- The central policy allows AI tools. A jam site can set its own rule, and at least one site prohibits generative AI for 2027.

Sources and details are in `RESEARCH.md`. globalgamejam.org refuses automated requests from this environment, so the owner reads the official pages.

## What the project gives a jam

- **A working process**: one game per branch, small commits, independent review, immutable versioned exports with hashes, a dashboard, handovers, restart checkpoints.
- **Design prompts**: `templates/game-demo/` (concept, journey, systems, art and audio records, playtest, release handoff, task card).
- **Standards**: three languages, keyboard and touch, reduced motion, no external requests, labelled evidence classes.
- **Ideas already prototyped**: Notebook's "the line you draw becomes the level", Bell's "witness, remember, change the next loop", Small Hours' "two people build one keepsake", Vivid's "frame the detail that completes the story", Briar & Barter's "gather, price, sell".

## What was added for the jam

The owner's feedback on the existing games: it is unclear how to play, loops repeat, interactions are ordinary. All five are turn-based or page-like, and four are silent. The additions aim at a game that answers the player's hands within seconds.

| Added | What it is |
|---|---|
| `templates/game-starter/` | A playable real-time game to start from, built on Phaser, Tone.js, i18next and Vite: keyboard, pointer, touch and gamepad input; sound and music generated in code; three languages; unit tests; a browser suite that plays a full round with real key and touch events. The sample game is "Spark". No image or audio files. |
| `scripts/new-game.sh` | Copies the starter to `<slug>/` on the game's branch and lists the places to edit by hand. |
| `scripts/export-development.sh`, `scripts/write-build-manifest.py` | Run a starter-based game's checks and write `development/<game-id>/<version>/` with a build manifest in the existing format. |
| `scripts/summarize-ggj-entries.py` | Prints the dataset numbers cited in `RESEARCH.md`. |
| `.claude/agents/`, `.claude/skills/` | The team, mapped onto `docs/TEAM.md`, and its routines: `/jam-kickoff`, `/jam-wave`, `/jam-night`, `/playtest`, `/jam-ship`, `/jam-keep`, `/learn`, `/pr-review`, `/checkpoint`. |
| `AGENTS.md` | The owner's mandatory rules for every agent. |

The starter has been run by its own tests and browser suite. On 28 December 2026 friends of the owner played its sample game and Same Potato, a game made from it; the owner's words on both stand in [`play-notes.md`](../knowledge/play-notes.md#play-logs), "Play logs". One friend found the sound of Same Potato satisfying to listen to. What a person thinks of the sample's sound is not on record.

## Game technology

The jam game runs in the browser, built on the starter. The owner will judge Godot and Unity by two measures, and the rehearsals record both in each game's `DESIGN.md`:

- **Iteration speed**: time from theme to the first playable build, typical time from a requested change to that change checked in a browser, and hours spent on tools.
- **Market feedback**: what real players, jam visitors or a storefront ask for that a browser build serves poorly, such as a store download, play built around a gamepad, demanding 3D, or performance on phones.

Facts from the study that bear on the question: among jam entries that declare a technology, Unity holds 57.0% and Godot grew from 16.0% to 25.6% between 2024 and 2026. Among jam entries that declare a platform, the share that declares the web grew from 15.2% to 27.6% in the same years, and Unity and Godot exports make up most of the web builds. Whether this agent team can build, run and test a Godot project in this environment is untested; a trial of that belongs after the first rehearsal.

## Between now and the jam

1. **The owner joins the owner's site once its page for 2027 is on the jam's list.** It was not yet there on 23 December 2026. When it is still unlisted on 15 January 2027, the owner chooses between waiting and a site that is listed. The site's own page names no rule on AI tools (read on 22 December 2026 by another chat of the owner; its report reached the lead from the owner), and the jam's central policy allows them. In a first note of 22 December the owner asked the organisers who decides the awards and what they are judged on, which hours count as a team's working time, and whether the site has its own rule on AI tools. No answer had come on 23 December. A follow-up with six practical questions waits for that answer, or for 3 January.
2. **The owner plays the demos** listed in `RESEARCH.md` and notes what the list there asks.
3. **Rehearsal 1, about four hours**, on the practice theme "Borrowed" with the pitch "With Interest" (`REHEARSAL-1.md`). Purpose: run the whole pipeline once, from pitch to a checked build.
4. **The starter gains two players at one device**: a second set of keys, a second gamepad and two touch areas, covered by its browser suite.
5. **Rehearsal 2, one day, Saturday 2 January 2027** (`REHEARSAL-2.md`), with a game for two players at one device. Purpose: a game a stranger finishes without help. A real pair plays it cold while the owner watches in silence and, with the pair's agreement, films it. That session is also the project's first recorded human observation of any build. It tests gates 1 to 4 of the playbook: a pair plays cold for gates 2 and 3, and gate 1 is asked of a person who has not seen the game. With fewer than four gates passed, the producer proposes cuts, the owner decides each one, and rehearsal 3 starts from the game that those decisions leave.
6. **Rehearsal 3, half length, 9 and 10 January 2027** (`REHEARSAL-3.md`), with the export, the submission package, a practice upload, a mock booth and a demo on a large screen. At the mock booth the owner sets the build on a table and a visitor plays with no explanation. The day tests gates 5 and 6. With a gate still open afterwards, the lead names it and the owner decides what the jam entry aims for.
7. **Prep Week, 18–22 January 2027**: lessons from the rehearsals go into the starter, the playbook and the agent definitions, which then stay unchanged until the jam. Laptop, charger, headphones, gamepads and browser are checked.

After each rehearsal five lines go into the "Lessons" section of the game's `DESIGN.md`: what cost the most time, where the agents went wrong, what to change in the starter.

Practice themes, each a word or phrase with several meanings like the jam's own themes: *Echo · Borrowed · Thaw · Threshold · Too Many · Unfold · Second Wind · Leftovers*.

## A rehearsal game and the dashboard

A rehearsal game is a private experiment on its own branch until the owner decides to show it. A game that is shown joins the dashboard the way Briar & Barter did (an overview under `projects/`, an entry in `additional_projects`, a handover), and its build is published as a development preview. An official release stays on the separate human-gated path.

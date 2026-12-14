# 48-hour playbook

For a new game made from a theme in one weekend at a jam site. It keeps the project's standing rules (`AGENTS.md`, `CLAUDE.md`) and shortens the cycle time. The findings it rests on are in [`RESEARCH.md`](RESEARCH.md).

## Roles

| Who | Does | Reserved |
|---|---|---|
| **Owner (human)** | Taste and final calls: which pitch, what to cut, when it is done. Plays every build with their own hands and ears. Talks to other jammers. Presents at the showcase. | Whether it is fun. Whether the audio sounds right. Registration and the submission. |
| **Lead (main Claude session)** | Runs the schedule, assigns each file to one agent, launches agents in parallel, integrates, keeps the build passing, calls the cuts. | |
| `game-designer` | Theme meanings, three pitches, the three product questions, the one verb, scope tiers, tuning in `src/tuning.js`. | |
| `gameplay-engineer` | Rules, scenes, tests. Owner of "it runs and a round can be finished". | |
| `game-artist` | Palette, textures, HUD, title and end screens in `src/art.js`. | |
| `audio-designer` | Sounds and music as code in `src/sounds.js`. The owner approves the mix by ear. | |
| `writer-localizer` | Title, description, every on-screen word in `src/locales.js`, ja and zh-Hans drafts. | |
| `playtester` | Plays cold in a real browser and reports what a newcomer meets. | |
| `independent-reviewer` | Reads the exact diff, export and claims before anything is published. | |
| `release-integrator` | Export, build manifest, submission package, credits, statement of AI use. | |

Agents can show that a game runs, that a round can be finished and that no error appears: automated demo QA. Whether the game is fun is known when a person plays it.

## Schedule

Hours count from the theme announcement at the site. Sites in the study announced the theme on Friday evening and stopped development between 15:00 and 17:00 on Sunday, which is hour 45 to 47. The site's own schedule replaces the last three rows.

| Hour | Goal | Exit test |
|---|---|---|
| 0–1 | `/jam-kickoff <theme>`: the theme's meanings, three pitches from different readings, each with the four pitch questions answered. **The owner picks one.** | One sentence a stranger understands. One verb. |
| 1–2 | Branch, scaffold, grey-box the verb with plain shapes. | The owner performs the verb and the game answers. |
| 2–6 | **First playable**: start → play → lose or win → restart. | `npm run check` passes. The owner plays one full round. |
| 6–8 | The owner plays for ten minutes. Is the verb worth building on with no art? A "no" changes the verb at this point. | A yes, said out loud. |
| 8–20 | Parallel build: rules, art, sound, text, one owner per file. `/playtest` every few hours. | Still worth playing. Still passes. |
| 20–24 | Second full playtest, with one outside person where the site allows. The cut list is applied. | A stranger finishes a round without help. |
| 24–36 | Content and feel: more situations within the same systems. A response to every action. | Every addition is on the Should list. |
| 36–42 | **Feature freeze at 36.** Defects, the opening thirty seconds, title, end screen, credits, three languages complete. | The opening explains itself. |
| 42–44 | `/jam-ship`: review, export, package, captures, description, statement of AI use. The owner uploads and plays the uploaded build in a clean browser. | The uploaded build plays. |
| 44–45 | Booth set-up: the build on the owner's laptop, full screen, sound on, a restart that needs no explanation. The owner films one visitor playing. | A visitor starts and restarts alone. |
| 45–48 | The site's showcase and vote. | |

Sleep is on the schedule. Agents continue overnight from a written task list that holds work the automated checks can judge. The owner reviews all of it in the morning.

## Rules

1. **Playable every hour.** When the build has been broken for an hour, additions stop until it runs.
2. **One verb.** A second mechanic enters once the first is worth playing.
3. **Scope in three tiers**: Must, Should, Could, written at hour 1 in `DESIGN.md`. Cuts start from the bottom.
4. **Feel before content.** Sound, a visible response and a number on every action come before a second level.
5. **Teaching happens on the game screen.** One line that disappears once the player has done the thing.
6. **The theme is the rule.** The pitch names the meaning of the theme that the mechanic is built on.
7. **Built for the booth.** A visitor understands the game from one sentence and from ten seconds of watching, and the screen reads from two metres.
8. **The technology is the starter's.** Anything the game needs beyond it is added and checked before the jam.
9. **Commit whenever it works**, on the game's branch, and push normally.
10. **Third-party assets enter the repository with a source and licence line in `DESIGN.md`.**
11. **State what the AI did.** The "AI tools used" line in `DESIGN.md` stays current; it becomes the statement for the submission and the answer at the site.
12. **Original designs only.** Structures may be borrowed from other games; characters, levels and looks stay with their games.

## Project rules during a jam

| Project rule | During a jam |
|---|---|
| Six-competitor research before design | `RESEARCH.md` and three pitches take its place; `DESIGN.md` records what inspired the idea. |
| Task cards and dashboard records | `DESIGN.md` is the record until the game is kept. A kept game gets a handover and, when the owner wants it shown, a dashboard entry. |
| Independent review before publication | Kept: one review of the final commit before export. |
| Three languages | Kept: the starter carries en, ja and zh-Hans from the opening minute; agent-written ja and zh-Hans stay labelled as drafts. |
| Labelled evidence | Kept. Agent play is automated demo QA, and a jam entry is a development build. |
| Immutable published versions | Kept: every export is a new version. |

## Working with the agents

- Each agent gets one task on its own files with an exit test ("`npm run check` passes and the player can now …"). Independent tasks are launched together.
- The engineer goes ahead of the others on any change to the round's state object, the texture names, the sound names passed to `playSound`, or the text keys passed to `t`. Art, audio and text follow those names.
- After a parallel round the lead runs `npm run check`, and then the owner plays. An agent's report counts once the check and the owner's hands agree with it.
- The playtester receives the build and no design record. The value of a cold play is what a newcomer works out alone.

## Decided by the owner

- The jam is Global Game Jam; the entry is a new game from the surprise theme.
- The team is the owner, solo, with the agent team.
- The game runs in the browser, built on the starter. Godot and Unity are judged after the rehearsals by market feedback and iteration speed (`README.md`).

## Open, for the owner

- **Which jam site**, on-site or online, and that site's rule on AI tools.
- **Where the jam game is shown beyond the jam's own page**: an itch.io upload by the owner, a development preview on this project's dashboard, or both.
- **When the team files and the starter go to `main`.** Until then, a session started from `main` has no `CLAUDE.md`, agents or starter. GitHub Pages serves every file on `main`, so `templates/game-starter/` becomes publicly readable once merged.

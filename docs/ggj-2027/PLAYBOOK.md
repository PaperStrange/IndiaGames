# 48-hour playbook

For a new game made from a theme in one weekend. It keeps the project's standing rules (`CLAUDE.md`) and shortens only the cycle time.

## Roles

| Who | Does | Never delegated |
|---|---|---|
| **Owner (human)** | Taste and final calls: which pitch, what to cut, when it is done. Plays every build with their own hands and ears. Talks to other jammers. Presents. | Whether it is fun. Whether the audio sounds right. The submission itself. |
| **Lead (main Claude session)** | Runs the schedule, splits work by file owner, launches agents in parallel, integrates, keeps the build passing, says "cut it". | — |
| `game-designer` | Pitches, the three product questions, the one verb, scope tiers, tuning in `config.js`. | |
| `gameplay-engineer` | Rules, scenes, engine, tests. Owner of "it runs and can be finished". | |
| `game-artist` | Palette, every draw function, HUD, title, captures. | |
| `audio-designer` | Sounds and music as code. Cannot hear: the owner approves the mix. | |
| `writer-localizer` | Title, description, every on-screen word, ja / zh-Hans drafts. | |
| `playtester` | Plays cold in a real browser, reports what a first-timer hits. Does not fix. | |
| `independent-reviewer` | Reads the exact diff, export and claims before anything is published. Does not fix. | |
| `release-integrator` | Export, build manifest, submission package, credits, AI disclosure. | |

Agents can show that a game runs, can be finished and throws no errors: automated demo QA. They cannot tell anyone that it is fun. Only a person playing can.

## Schedule

| Hour | Goal | Exit test |
|---|---|---|
| 0–1 | Theme lands. `/jam-kickoff <theme>`: three pitches from different readings. **The owner picks one.** | One sentence a stranger understands. One verb. |
| 1–2 | Branch, scaffold, grey-box the verb with plain shapes. | The owner can do the verb and it responds. |
| 2–6 | **First playable**: start → play → lose or win → restart. | `npm run check` passes. The owner plays one full round. |
| 6–8 | The owner plays for ten minutes. Is the verb worth building on with no art? If not, change the verb **now**. | A yes, said out loud. |
| 8–20 | Parallel build: rules, art, sound, text — one owner per file. `/playtest` every few hours. | Still worth playing. Still passes. |
| 20–24 | Second full playtest; one outside person if possible. Cut list applied. | A stranger finishes a round without help. |
| 24–36 | Content and feel: more situations, not more systems. Feedback on every action. | Nothing new that is not on the Should list. |
| 36–42 | **Feature freeze at 36.** Defects, first thirty seconds, title, end screen, credits, three languages complete. | The opening explains itself. |
| 42–46 | `/jam-ship`: review, export, package, captures, description, disclosure. The owner uploads and tests the uploaded build in a clean browser. | The uploaded link plays. |
| 46–48 | Buffer. It will be needed. | — |

Sleep is on the schedule. Agents can keep building overnight from a written task list; leave them only work that the automated checks can judge, and review it all in the morning.

## Rules that save jams

1. **Playable every hour.** If the build is broken for more than an hour, stop adding and fix.
2. **One verb.** A second mechanic is allowed only when the first is worth playing.
3. **Scope in three tiers** — Must, Should, Could — written at hour 1 in `DESIGN.md`. Cut from the bottom without discussion.
4. **Feel before content.** Sound, a visible response and a number on every action before a second level exists.
5. **No tutorial screens.** Teach with one line that disappears once the player has done the thing.
6. **No new technology during the jam.** Anything not in the starter by the freeze does not get learned at 3 a.m.
7. **Commit whenever it works**, on the game's branch; never force-push.
8. **Third-party assets need a source and licence line in `DESIGN.md` before they enter the repo**, or they do not enter.
9. **Say what the AI did.** Keep the "AI tools used" line in `DESIGN.md` current; it becomes the disclosure text.
10. **Original designs only.** Borrow structures from other games, never their characters, levels or look.

## What a jam shortens, and what it does not

| Project rule | During a jam |
|---|---|
| Six-competitor research before design | Replaced by three pitches and the owner's pick; record what inspired the idea. |
| Task cards and dashboard records | `DESIGN.md` is the record until the game is kept; then it gets a handover and, if the owner wants it shown, a dashboard entry. |
| Independent review before publication | Kept: one pass on the final commit before export. |
| Three languages | Kept: the starter carries en / ja / zh-Hans from the first minute; agent ja / zh-Hans stays labelled as draft. |
| Honest evidence | Kept, always. Agent play is not a playtest; a jam entry is not an official release. |
| Immutable published versions | Kept: every export is a new version. |

## Working with the agents

- Give each agent one file-owned task with an exit test ("`npm run check` passes and the player can now …"). Launch independent ones together.
- The engineer goes first on any change to what `snapshot()` exposes or which `g.sfx` / `g.t` names exist; art, audio and text follow those names.
- After a parallel round the lead runs `npm run check`, then the owner plays. Agent reports are claims until the check and the owner's hands agree.
- The playtester never sees the design record first. A cold read is the whole point.

## Open decisions (the owner's)

- **What "GGJ" is** — Global Game Jam with a new game, or a competition for existing work (see `README.md`).
- **Jam site** and its rule on AI tools; on-site or online.
- **Team:** the owner with agents, or other people too? Their roles change which agents matter.
- **Stack:** the starter is web / canvas because agents can build, run and test it end to end and it deploys as a folder, like the existing games. If Godot or Unity is preferred, say so before the first rehearsal.
- **Where a jam game is shown:** an itch.io upload by the owner (simplest), and / or a development preview on this project's dashboard.
- **Whether the starter itself may live on `main`:** GitHub Pages serves everything on `main`, so `templates/game-starter/` would be publicly playable at its path once merged.

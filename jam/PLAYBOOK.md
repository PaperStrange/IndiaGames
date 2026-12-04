# 48-hour playbook

## Roles

| Who | Does | Never delegates |
|---|---|---|
| **You (human)** | Taste and final calls: which pitch, what to cut, when it is done. Plays every build with your own hands and ears. Talks to other jammers. Presents. | Whether it is fun. Whether the audio sounds right. The submission itself. |
| **Lead (main Claude session)** | Runs the schedule, splits work by file owner, launches agents in parallel, integrates, keeps the build green, says "cut it". | — |
| **game-designer** | Pitches, the one verb, scope tiers, tuning in `config.js`. | |
| **gameplay-engineer** | Rules, scenes, engine, tests. Owner of "it runs". | |
| **game-artist** | Palette, every draw function, HUD, title, screenshots. | |
| **audio-designer** | Sounds and music as code. Cannot hear: you approve the mix. | |
| **writer-localizer** | Title, blurb, every on-screen word, ja / zh-Hans drafts. | |
| **playtester** | Plays cold in a real browser, reports what a first-timer hits. Does not fix. | |
| **release-engineer** | Zip, hosting, upload checklist, credits, AI disclosure. | |

Agents can verify that a game runs, can be finished and has no errors. They cannot tell you that it is fun. Only a person playing can.

## Schedule

| Hour | Goal | Exit test |
|---|---|---|
| 0–1 | Theme lands. `/jam-kickoff <theme>`: three pitches from different angles. **You pick one.** | One sentence a stranger understands. One verb. |
| 1–2 | Scaffold. Grey-box the verb with circles and squares. | You can do the verb and it responds. |
| 2–6 | **First playable**: start → play → lose or win → restart. | `npm run check` passes. You play one full round. |
| 6–8 | You play it for ten minutes. Is the verb fun with no art? If not, change the verb **now**, not later. | A yes, said out loud. |
| 8–20 | Parallel build: rules, art, sound, text — one owner per file. `/playtest` every few hours. | Still fun. Still passes. |
| 20–24 | Second full playtest; one outside person if possible. Cut list applied. | A stranger finishes a round without help. |
| 24–36 | Content and feel: more situations, not more systems. Juice every action. | Nothing new that is not on the Should list. |
| 36–42 | **Feature freeze at 36.** Bugs, onboarding, title, end screen, credits. | The first 30 seconds explain themselves. |
| 42–46 | `/jam-ship`: package, upload, screenshots, description, disclosure. Test the uploaded build in a clean browser. | The uploaded link plays. |
| 46–48 | Buffer. It will be needed. | — |

Sleep is on the schedule. Agents can keep building overnight from a written task list; leave them only work that the smoke test can judge, and review it all in the morning.

## Rules that save jams

1. **Playable every hour.** If the build is broken for more than an hour, stop adding and fix.
2. **One verb.** A second mechanic is allowed only when the first is fun.
3. **Scope in three tiers** — Must, Should, Could — written at hour 1 in `DESIGN.md`. Cut from the bottom without discussion.
4. **Feel before content.** Sound, particles, shake and a number on every action before a second level exists.
5. **No tutorial screens.** Teach with one line that disappears once the player has done the thing.
6. **No new tech during the jam.** Anything not in the starter by the freeze does not get learned at 3 a.m.
7. **Commit whenever it works.** Small commits on the jam branch; never force-push.
8. **Third-party assets need a licence line in `DESIGN.md` the moment they are added**, or they come out before shipping.
9. **Say what the AI did.** Keep the "AI tools used" line in `DESIGN.md` current; it becomes the disclosure text.

## Working with the agents

- Give each agent one file-owned task with an exit test ("`npm run check` passes and the player can now …"). Launch independent ones together.
- The engineer goes first on any change to what `snapshot()` exposes or what `g.sfx`/`g.t` names exist; art, audio and text follow those names.
- After a parallel round, the lead runs `npm run check`, then you play. Agent reports are claims until the check and your hands agree.
- The playtester never sees the design doc first. A cold read is the whole point.

## Open decisions (yours)

- **Jam site** and its AI rule; on-site or online.
- **Team:** solo with agents, or other people too? Their roles change which agents matter.
- **Stack:** the starter is web/canvas because agents can build, run and test it end to end and it deploys as a folder. If you would rather use Godot or Unity, say so before Rehearsal 1.
- **Where the jam game is hosted:** itch.io zip (simplest), or this repo's GitHub Pages under `jam/games/<slug>/` (needs a merge to `main`).

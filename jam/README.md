# Jam kit — getting ready for Global Game Jam

Everything for making a game in 48 hours with one human and a team of Claude agents.

| Path | What |
|---|---|
| [`starter/`](starter/README.md) | A playable, tested web game skeleton. No build step, no asset files. |
| `new-game.sh <slug> "Title"` | Copies the starter to `games/<slug>/` so every game starts playable. |
| `package-game.sh <slug>` | Zips a playable build and a source archive for upload. |
| [`PLAYBOOK.md`](PLAYBOOK.md) | The 48 hours: schedule, scope rules, who does what. |
| `games/` | Rehearsal games and the jam game. |
| `../.claude/agents/` | The agent team. `../.claude/skills/` holds `/jam-kickoff`, `/playtest`, `/jam-ship`. |

## What we know about GGJ 2027

Checked by web search on 2026-12-04. globalgamejam.org refused automated reading, so **confirm each line on the official site** before relying on it.

- **When:** the jam week is reported as 25–31 January 2027; each site picks its own 48 hours inside it. Jammer registration is reported open since 1 December 2026.
- **AI tools:** GGJ's central policy does not restrict AI use, and suggests disclosing how AI was used. **Individual jam sites can ban it** — at least one 2026 site listed "No generative AI". Read the chosen site's rules before registering; if it bans AI, pick another site or an online one.
- **Submission:** historically, games are uploaded to globalgamejam.org with source, under a Creative Commons non-commercial share-alike licence, and jammers must be registered at a site. Not re-verified for 2027.

Sources: [GGJ AI policy](https://globalgamejam.org/news/global-game-jam-artificial-intelligence-policy) · [GGJ policies](https://globalgamejam.org/policies) · [GGJ diversifiers](https://globalgamejam.org/diversifiers) · [PocketGamer.biz event listing](https://www.pocketgamer.biz/events/global-game-jam-2027/)

## Why a new starter instead of reusing a demo

The five existing demos are polished, tested and trilingual, but all five are page-like, read-then-click experiences, and the owner's own notes on them say: unclear how to play, repetitive loop, ordinary interactions. Jam games are judged in the first thirty seconds by people walking past a screen. The starter therefore optimises for what the demos lack — a real-time loop, immediate input, sound and feedback on every action — and keeps what they do well: static hosting, three languages, keyboard/touch support and automated checks.

Ideas worth stealing from the demos during a jam: Notebook's "your drawn line becomes the level", Bell's "witness it, remember it, change it next loop", Small Hours' "two people build one keepsake".

## Between now and the jam

1. **Decide and register** (this week): which jam site (and its AI rule), who else is on the team, and whether the web stack stays. See the open decisions in `PLAYBOOK.md`.
2. **Rehearsal 1 — 4 hours.** `/jam-kickoff <theme>` with a surprise theme. Goal: find where the pipeline breaks, not make a good game.
3. **Rehearsal 2 — 12 hours over a weekend day.** Goal: a game a stranger can finish without help. Have one real person play it cold and watch silently.
4. **Rehearsal 3 — 24 hours.** Full playbook at half length, including packaging and a practice upload to itch.io.
5. **Final week:** fold every lesson back into `starter/` and the agent prompts, then freeze them. Check laptop, charger, headphones, gamepad, browser. Sleep.

After each rehearsal, write five lines in the game's `DESIGN.md`: what cost the most time, what the agents got wrong, what to change in the starter. Then change it.

Practice themes (single evocative words, in the GGJ style): *Echo · Borrowed · Thaw · Threshold · Too Many · Unfold · Second Wind · Leftovers*.

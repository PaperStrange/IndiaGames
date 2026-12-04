# IndiaGames

Indie game side project: five browser game demos, a dashboard that hosts their exports, and a kit for making jam games fast. Current goal: **be ready for Global Game Jam (late January 2027)** — see `jam/README.md`.

## Map

`main` holds the dashboard (`index.html`, `app.js`, `data/`), versioned playable exports (`development/<game>/<version>/`), the jam kit (`jam/`) and the agent team (`.claude/`). **Game source code is not on `main`**: each game lives on its own branch.

| Game | Source branch | Code path on that branch | Stack | Run / test |
|---|---|---|---|---|
| Small Hours (two-player keepsake) | `memorable-moments-game` | `memorable-moments-game/play/` | Vanilla JS, DOM, no build | static server · `npm test` (28) |
| Vivid / Keeper's Frame (two short stories) | `vivid-2.5d-photo-game` | `vivid-2.5d-photo-game/play/` | Vite + three.js | `npm ci && npm run dev` · `npm test` (74) · `npm run build` |
| The Thirteenth Bell (time loop) | `the-thirteenth-bell` | repo root (`index.html`, `js/`, `css/`) | Vanilla JS, DOM | static server · `node --test tests/*.test.cjs` (35) · `node build.mjs` |
| Tom's Notebook / Margin Garden (ink drawing) | `toms_notebook` | `game/` (the rest is a separate private Next.js product) | TypeScript + Vite | `npm ci && npm run dev` · `npm test` (7) · `npm run build` |
| Briar & Barter (shop + wilderness RPG) | `shopkeeper-wilderness-rpg` | `shopkeeper-wilderness-rpg/` | Vanilla JS, DOM | static server · `node --test tests/*.test.mjs` (24) |

All of the above passed on 2026-12-04 with Node 22. Notebook and Bell CI pin Node 24; Briar's `npm test` uses a Node 24-only flag, so call `node --test` directly on Node 22. Browser tests in each game use Playwright.

To read a game's source without switching branches: `git fetch origin <branch>` then `git show origin/<branch>:<path>` or `git archive origin/<branch> <path> | tar -x -C <scratch dir>`. Per-game history and open questions: `docs/handover/<game>.md` (long; newest section first).

Dashboard: `python3 scripts/sync-dashboard.py` regenerates `data/` from `docs/games/*/tasks.json`; preview with `python3 -m http.server 8120`; `python3 -m unittest discover -s tests -p 'test_release_gate.py'` must pass (CI runs it on `main`).

## Two ways of working

**Jam mode — anything under `jam/`.** Speed and feel win. Follow `jam/PLAYBOOK.md`. One page of design per game (`DESIGN.md`), no evidence ledgers, no dated doc folders, no hash registries. Done means: `npm run check` passes and the owner has played it.

**Portfolio mode — the five demos and the dashboard.** The existing rules still hold: one game per source branch; `main` only receives exact, versioned exports under `development/`; published versions are never edited in place (ship a new version); nothing is called an official release without the human gates in `docs/RELEASE-POLICY.md`. `master` is the release-candidate staging branch. CODEOWNERS files need the owner's review.

The earlier team produced far more documentation than game (hundreds of evidence files per branch). Do not continue that habit: update the game's existing TODO/handover when something real changes, and create new docs only when the owner asks.

## Always

- **Honest evidence.** An agent playing a build shows it runs and can be finished. It does not show it is fun, clear or good-sounding — only a person can. Never write agent impressions as player feedback, and never invent human test results.
- **Audio needs a human ear.** Agents can confirm sounds are triggered, not how they sound.
- **Japanese and Simplified Chinese text written by agents is a draft** until a fluent person reviews it. The owner wants en / ja / zh-Hans for anything released.
- **Third-party assets need a recorded licence** before they enter the repo. Prefer code-drawn art and procedural audio.
- Never force-push, reset shared branches or delete old exports. Commit small and often.
- Do not recreate a specific existing commercial game; original designs only.

## The team

The main session is the **lead**: it plans, splits work by file owner, launches agents in parallel, integrates and verifies. Subagents live in `.claude/agents/`:

| Agent | Use it for | Owns (in a jam game) |
|---|---|---|
| `game-designer` | Pitches from a theme, the core verb, scope tiers, tuning | `DESIGN.md`, `src/game/config.js` |
| `gameplay-engineer` | Rules, scenes, engine, tests, bug fixes | `src/game/*.js` rules and scenes, `src/engine/`, `src/main.js`, `tests/` |
| `game-artist` | Palette, sprites drawn in code, HUD, title, feedback visuals | `src/game/art.js` |
| `audio-designer` | Sound effects and music as code | `src/game/sounds.js` |
| `writer-localizer` | Names, on-screen text, store blurb, ja / zh-Hans drafts | `src/game/strings.js` |
| `playtester` | Cold play in a real browser, first-time-player report | reports only; edits nothing |
| `release-engineer` | Packaging, hosting, upload checklist, credits, AI disclosure | `jam/out/`, release notes |

One owner per file is what makes parallel work safe. When a task crosses files, the lead sequences it: engineer first (names and state), then art / audio / text against those names.

Skills: `/jam-kickoff <theme>` starts a jam game, `/playtest <slug>` checks and cold-plays one, `/jam-ship <slug>` packages it.

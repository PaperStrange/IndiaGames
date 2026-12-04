# IndiaGames

Indie game side project owned by PaperStrange: five browser games in development, a public dashboard, and a human-gated release workflow. It began on 5 October 2026 as an internal "GameJam" prototyping effort and was built by a Codex agent team until 3 December 2026. Claude took over on 4 December 2026. The owner's current goal is to prepare for Global Game Jam 2027 — a new game from a surprise theme in 48 hours — as a solo developer working with this agent team on a web / canvas stack; see `docs/ggj-2027/README.md` for what is confirmed, what is still open, and the rehearsal plan.

**Before working on any game, read its handover.** The previous team left a standalone prompt per game and it is the source of truth for identities, commands, invariants and open questions.

## Where the handovers are

| What | Where |
|---|---|
| Index and the five standalone prompts | `docs/handover/README.md`, `docs/handover/<game>.md` on `main` (newest section first; older sections are dated history) |
| Owner's requests, what exists, what is open | `docs/hub/requirements-and-evidence.md` |
| Team rules and roles | `docs/TEAM.md` |
| Release rules | `docs/RELEASE-POLICY.md`, publication record `docs/PUBLISHING.md` |
| Latest coordinator state | `docs/distinct-worlds-2026-12-03/` (`PLAN.md`, `RESTART.md`, `HUMAN-HANDOFF.md`) |
| What the owner still has to arrange | `docs/next-iteration-2026-12-02/session-pack/OWNER-TODO.md` |
| Per-game task cards | `docs/games/<game>/TODO.md` and `tasks.json` (118 cards, 74 done on 2026-12-03) |
| Per-game research, decisions, checkpoints | `docs/gamejam/` **on each game branch** (dated folders; `next-iteration-2026-12-02/` holds the latest decision and observation guides) |
| Notebook's separate private product | `HANDOVER.md` at the root of `toms_notebook` |
| Briar & Barter | `shopkeeper-wilderness-rpg/docs/` on its branch (`PLAN.md`, `CONTRACT.md`, `VERIFICATION.md`, `PLAYTEST.md`) |

The old prompts mention `/workspace/...` paths, private evidence archives and a "Codex allowance". Those belonged to the previous environment and are not available here; the committed records are what we have.

## Branches

| Branch | Holds |
|---|---|
| `main` | Dashboard (`index.html`, `app.js`, `styles.css`, `data/`), versioned playable exports (`development/<game>/<version>/`), design studies, project overviews (`projects/`), templates, shared docs. Served by GitHub Pages at paperstrange.github.io/IndiaGames. **No game source.** |
| `master` | Release-candidate staging (`release-candidates/<game>/<version>/`), plus older prototype history. Never merge it wholesale. |
| `memorable-moments-game` | Small Hours — source in `memorable-moments-game/play/` |
| `vivid-2.5d-photo-game` | Vivid / Keeper's Frame — `vivid-2.5d-photo-game/play/` (Vite + three.js) |
| `the-thirteenth-bell` | The Thirteenth Bell — repo root (`index.html`, `js/`, `css/`) |
| `toms_notebook` | Tom's Notebook / Margin Garden — `game/` only (TypeScript + Vite); everything else there is the private notebook product: do not touch it |
| `shopkeeper-wilderness-rpg` | Briar & Barter — `shopkeeper-wilderness-rpg/`; private prototype, preview stopped at the owner's request, English only |

One game per branch. Read another branch without switching: `git fetch origin <branch>`, then `git show origin/<branch>:<path>`. The games' browser tests bind results to a commit, so run them from a real checkout (`git worktree add --detach <dir> origin/<branch>`), not from an archive.

## How work flows

1. **Change a game on its own branch.** Commit small, push normally, verify the remote SHA. Never force-push, reset a shared branch or edit published bytes.
2. **Independent review** of the exact diff and export before it goes anywhere public (`independent-reviewer` agent; Codex also reviews pull requests on this repo automatically).
3. **Publish a development preview**: a new immutable `development/<game>/<version>/` on `main`, through a pull request, with its build manifest (file hashes, source commit). A changed byte means a new version number.
4. **Update the records together**: the game's `docs/games/<game>/tasks.json` and `TODO.md`, `data/source-manifest.json` and `data/hub-presentation.json` where they name the build, then `python3 scripts/sync-dashboard.py`, and the game's `docs/handover/<game>.md` (add a short dated section at the top; leave history intact).
5. **Verify the real deployment** after merge: the Pages URL serves the merged bytes and the game actually plays there. A push or a local pass is not deployment evidence.
6. **Official release** is separate and human-gated: candidate packet on `master` → six predeclared human sessions per cohort on that exact build → approval by an independent human → selective promotion to `main` (`releases/`, `data/releases.json`) → the workflow tags and publishes. There are **no official releases**; `data/releases.json` is intentionally empty. Agents never fill in human evidence or approvals.

Checks on `main`: `python3 -m unittest discover -s tests -p 'test_release_gate.py'` and `python3 scripts/validate-release.py --base-ref origin/main` (CI runs both); `tests/hub/browser.mjs` for the dashboard. Preview the hub with `python3 -m http.server 8120`.

## Standing instructions from the owner

- **Three languages for anything released**: English, Japanese, Simplified Chinese, on desktop web, phones and tablets. Agent-written ja / zh-Hans is a draft until a fluent person reviews it. Incomplete games are deferred, not released.
- **Honest evidence classes.** Agent play is "automated demo QA": it shows a build runs and a known route completes. It is never a human session, and never evidence of fun, comprehension or retention. Keep source-only, partial, completed-unit, agent and human evidence labelled as such. Never invent participants, results or approvals.
- **Three product questions for every game**: why would someone play it, why this over the alternatives, what distinctive experience does it offer. They stay hypotheses until real players challenge them.
- **Website first**, other devices and platforms after observed need.
- **One game per branch, backups, no destructive cleanup.** Old exports, candidates and study packets stay byte-for-byte.
- **No invented dates.** The 20 November 2026 release target passed with no release; no replacement date has been agreed.
- **Paused by the owner — do not restart without being asked**: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.
- **Low allowance**: if the owner says remaining usage is low, stop new work at a safe boundary and leave a restart checkpoint (what is done, what is unchecked, branch and commit state, exact next steps). `/checkpoint` does this.
- Audio claims need a human ear. Third-party assets need a recorded source and licence before they enter the repo.
- Original designs only; no recreation of a specific existing game.

## What is open (as of 2026-12-04)

- **Human work, all unbooked**: zero recorded sessions on current builds; fluent language review; physical-device checks; an independent release reviewer. 20 task cards are `blocked_human`.
- **Per game**: one "evidence-led UI and art slice" card is active for each of the four dashboard games (SH-31, KF-38, TB-30, TN-19). Bell has a playable 0.4.0 with the new town presentation; the other three have scripted visual studies awaiting the owner's adopt / revise / reject. The next substantial gameplay change per game is deliberately unselected until a first human observation arrives.
- **Research cards still open**: SH-02, KF-02, TB-02, TN-12.
- **Admin**: `main` and `master` are unprotected (issue #2); draft PR #17 (language/device release contract) is not adopted; issues #22–#31 are open.

## Running things here

All five games' unit suites passed on 2026-12-04 with Node 22 (Small Hours 28, Vivid 74, Bell 35, Notebook 7, Briar & Barter 24), both Vite builds succeed, and one browser suite per game passed. The handovers give each game's commands; what differs in this environment:

- Playwright is preinstalled: module `/opt/node-tools/node_modules/playwright`, Chromium from `node -e "console.log(require('playwright').chromium.executablePath())"`. Do not install another copy.
- The suites take those through different variables: Bell `PLAYWRIGHT_MODULE` + `CHROME_BIN`; Small Hours `PLAYWRIGHT_PATH` + `CHROMIUM_PATH`; Vivid `CHROMIUM_PATH`; Briar `PLAYWRIGHT_MODULE` + `CHROMIUM_PATH`; Notebook `NOTEBOOK_PLAYWRIGHT_MODULE` (give it `.../playwright/index.mjs`) + `NOTEBOOK_CHROMIUM_EXECUTABLE`.
- CI for Bell and Notebook pins Node 24. Briar's `npm test` uses a Node 24 flag; on Node 22 run `node --test tests/*.test.mjs`.
- Give every evidence directory a new path; the suites refuse to overwrite one.

## Starting a new game

Use `templates/game-demo/` for the design prompts and `templates/game-starter/` for a playable skeleton (canvas, real-time loop, input, procedural audio, three languages, tests). On a new branch named after the game: `scripts/new-game.sh <slug> "Title"`, then `npm run check` inside `<slug>/`. `scripts/export-development.sh` produces a `development/<slug>/<version>/` folder and build manifest in the existing format. A new game joins the dashboard the way Briar & Barter did: an overview under `projects/<slug>/`, an entry in `additional_projects` in `data/source-manifest.json`, and a handover in `docs/handover/`.

## The team

The main session is the **lead / coordinator**: it reads the handover, plans a bounded iteration, splits work so that one agent owns each file, launches agents in parallel, integrates and verifies. Agents live in `.claude/agents/` and map onto the roles in `docs/TEAM.md`:

| Agent | Role in `docs/TEAM.md` | Use it for |
|---|---|---|
| `game-designer` | Research / design lead | Concept, the three product questions, competitor learning, scope, tuning |
| `gameplay-engineer` | Systems engineer, per-game integrator | Rules, state, input, tests, bug fixes on a game branch |
| `game-artist` | Artist / interaction designer | Visual states, composition, feedback, accessible equivalents, asset records |
| `audio-designer` | (new) | Sound and music as code; the owner approves by ear |
| `writer-localizer` | Narrative / content designer | On-screen text, stable content IDs, en / ja / zh-Hans drafts |
| `playtester` | QA / playtest lead | Cold play in a real browser; prepares the human session packet |
| `independent-reviewer` | Independent reviewer | Read-only review of the exact diff, export and claims before merge |
| `release-integrator` | Release and dashboard integrator | Versioned export, dashboard and handover updates, publication check, candidate staging |

Skills: `/jam-kickoff <theme>` starts a new game from a brief, `/playtest <game>` checks and cold-plays a build, `/jam-ship <game>` publishes a development preview and prepares a jam submission, `/checkpoint` writes a restart checkpoint and updates the handover.

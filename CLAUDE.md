# IndiaGames

@AGENTS.md

`AGENTS.md` (imported above) holds the owner's rules for every agent in this repository. Every rule in it is mandatory. Read it at the start of a session and again each time the owner mentions it.

IndiaGames is an indie game side project owned by PaperStrange: five browser games in development, a public dashboard and a human-gated release workflow. A Codex agent team built it between 5 October and 3 December 2026 as an internal "GameJam" prototyping effort. Claude took over on 4 December 2026.

The owner's current goal is Global Game Jam 2027: a new game from a surprise theme in 48 hours. The owner is a solo developer working with this agent team, and the game runs in the browser. `docs/ggj-2027/README.md` holds the jam facts and the steps up to the jam, `docs/ggj-2027/RESEARCH.md` the study of the jam (site award winners, entry statistics, AI rules, demos to play), `docs/ggj-2027/PLAYBOOK.md` the 48 hours and the six gates of an entry, and `docs/ggj-2027/SWARM.md` the agent team in waves across the full cycle of a game, with its usage budget.

**Read a game's handover before working on that game.** The previous team left one standalone prompt per game. It is the source of truth for identities, commands, invariants and open questions.

## Where the handovers are

| What | Where |
|---|---|
| Index and the five standalone prompts | `docs/handover/README.md`, `docs/handover/<game-id>.md` on `main` (newest section first; older sections are dated history) |
| Takeover record of 4 December 2026 | `docs/handover/takeover-2026-12-04.md` |
| Owner's requests, what exists, what is open | `docs/hub/requirements-and-evidence.md` |
| Team rules and roles | `docs/TEAM.md` |
| Release rules | `docs/RELEASE-POLICY.md`; publication record `docs/PUBLISHING.md` |
| Latest coordinator state | `docs/distinct-worlds-2026-12-03/` (`PLAN.md`, `RESTART.md`, `HUMAN-HANDOFF.md`) |
| What the owner still has to arrange | `docs/next-iteration-2026-12-02/session-pack/OWNER-TODO.md` |
| Per-game task cards | `docs/games/<game>/TODO.md` and `tasks.json` (118 cards, 74 done on 2026-12-03) |
| Per-game research, decisions, checkpoints | `docs/gamejam/` **on each game branch** (dated folders; `next-iteration-2026-12-02/` holds the latest decision and observation guides) |
| Notebook's separate private product | `HANDOVER.md` at the root of `toms_notebook` |
| Briar & Barter | `shopkeeper-wilderness-rpg/docs/` on its branch (`PLAN.md`, `CONTRACT.md`, `VERIFICATION.md`, `PLAYTEST.md`) |

The older prompts mention `/workspace/...` paths, private evidence archives and a "Codex allowance". These belonged to the previous environment. This environment works from the committed records.

## Branches

| Branch | Holds |
|---|---|
| `main` | The public display, the online playable demo site "the Dream Of a Quantum" (the owner's name for it, 22 December 2026), served by GitHub Pages at paperstrange.github.io/IndiaGames: dashboard (`index.html`, `app.js`, `styles.css`, `data/`), versioned playable exports (`development/<game-id>/<version>/`), design studies, project overviews (`projects/`), templates, shared docs. Game source lives on the game branches. |
| `master` | Release-candidate staging (`release-candidates/<game-id>/<version>/`) and older prototype history. Never merge it wholesale. |
| `memorable-moments-game` | Small Hours: source in `memorable-moments-game/play/` |
| `vivid-2.5d-photo-game` | Vivid / Keeper's Frame: `vivid-2.5d-photo-game/play/` (Vite + three.js) |
| `the-thirteenth-bell` | The Thirteenth Bell: repository root (`index.html`, `js/`, `css/`) |
| `toms_notebook` | Tom's Notebook / Margin Garden: `game/` only (TypeScript + Vite). Everything else on that branch is the private notebook product: leave it untouched. |
| `shopkeeper-wilderness-rpg` | Briar & Barter: `shopkeeper-wilderness-rpg/`. Private prototype, preview stopped at the owner's request, English only. |

One game per branch. To read another branch: `git fetch origin <branch>`, then `git show origin/<branch>:<path>`. The games' browser tests record the commit they ran on, so run them from a checkout made with `git worktree add --detach .scratch/<name> origin/<branch>`.

## Naming

These rules come from the names already in the repository. New work follows them.

| Thing | Rule | Examples |
|---|---|---|
| Game id | kebab-case. The same id names the game's folder, `development/<game-id>/`, `docs/games/`, `docs/handover/<game-id>.md` and its build manifest. | `thirteenth-bell`, `keepers-frame` |
| Game branch | The game's name in kebab-case, one game per branch. Existing branches keep their names. | `the-thirteenth-bell` |
| Working branch for a pull request | `<type>/<topic>-<YYYY-MM-DD>`. Types in use: `hub`, `design`, `fix`, `plan`, `checkpoint`, `research`, `release`, `governance`, `review`; `staging/<game-id>-<version>-<YYYY-MM-DD>` for pull requests to `master`. | `design/distinct-worlds-bell-2026-12-03` |
| Pull request title | One sentence that starts with a verb and states the outcome. | "Publish visual state boards for all four games" |
| Commit subject | One sentence that starts with a verb and states what the commit does. | "Plan distinct UI and art slices with a traceable resource catalog" |
| Version | `MAJOR.MINOR.PATCH`. A changed byte in a published build takes a new version. | `0.4.0` |
| Task card id | Two letters for the game and a number. | `SH-31`, `KF-38`, `TB-30`, `TN-19` |
| Locale code | `en`, `ja`, `zh-Hans` | |
| Source file | kebab-case. Unit tests end in `.test.mjs` (or `.test.js`, `.test.ts`, `.test.cjs` to match the game). Browser suites are named `browser.mjs`, `<topic>-browser.mjs` or `<topic>-journey.cjs`. Scripts are kebab-case; Python tests are `test_<topic>.py`. | `play-scene.js`, `rules.test.mjs`, `sync-dashboard.py` |
| Code identifier | English. `camelCase` for functions and variables, `PascalCase` for classes, `UPPER_SNAKE_CASE` for module constants. A duration or size carries its unit in the name. | `shadeSpawnDelay`, `PlayScene`, `TUNING`, `secondsLeft` |
| Content and save identifier | Stable, lower-case, independent of any translated label. A storage key is `<game-id>:v<N>`. | `keepers-frame:v1` |
| Code comment | Chinese, with technical terms and identifiers in English, and only where the code needs one (`AGENTS.md`). Comments in the existing games stay as they are. | |
| Document folder | `docs/<topic>-<YYYY-MM-DD>/` for a dated iteration, `docs/<topic>/` for standing material. | `docs/distinct-worlds-2026-12-03/`, `docs/hub/` |
| Document file | Upper-case names for standing records; lower-case kebab-case with the game id or date for handover files. | `README.md`, `PLAN.md`, `RESTART.md`, `CHECKPOINT.md`, `DESIGN.md`, `docs/handover/small-hours.md` |
| Agent and skill | kebab-case, named after the role or the action. | `gameplay-engineer`, `playtest` |

## How work flows

1. **Change a game on its own branch.** Commit in small steps, push normally, then confirm the remote commit. Force-pushing, resetting a shared branch and editing published bytes are forbidden.
2. **Independent review** of the exact diff and export before anything goes public (`independent-reviewer` agent; Codex also reviews pull requests on this repository automatically). The lead runs `/pr-review` for every pull request: before it is created, after each push, and when another reviewer leaves a finding. A session subscribed to the pull request's activity is woken by pushes, CI results and review comments and runs it then; where no session is subscribed, the lead runs it at its next turn on that pull request. Nothing in the repository starts it. The depth of each review follows the scope of the iteration, as `scripts/classify-change-scope.py` reports it.
3. **Publish a development preview**: a new immutable `development/<game-id>/<version>/` on `main`, through a pull request, with its build manifest (file hashes, source commit).
4. **Update the records together**: the game's `docs/games/<game>/tasks.json` and `TODO.md`, `data/source-manifest.json` and `data/hub-presentation.json` where they name the build, then `python3 scripts/sync-dashboard.py`, and a short dated section at the top of the game's `docs/handover/<game-id>.md`. Earlier sections stay as history.
5. **Merge, then verify the deployment.** The lead merges a pull request once its review reads "ready" and its checks pass (step 8 of the checklist below). Deployment evidence is a readback of the Pages URL: the served bytes match the merged commit and the game plays there.
6. **Official release** is a separate, human-gated path: candidate packet on `master` → six predeclared human sessions per cohort on that exact build → approval by an independent human → selective promotion to `main` (`releases/`, `data/releases.json`) → the workflow tags and publishes. The project has no official release, and `data/releases.json` lists none. Human evidence and approvals are written by humans only.

Checks on `main`: `python3 -m unittest discover -s tests -p 'test_release_gate.py'` and `python3 scripts/validate-release.py --base-ref origin/main` (CI runs both); `tests/hub/browser.mjs` for the dashboard; `python3 -m pip install -r scripts/requirements.txt` and then `python3 -m unittest discover -s tests -p 'test_change_scope.py'` for the scope classifier. Preview the hub with `python3 -m http.server 8120`.

## Pull requests to `main`

`main` is the final version on public display: GitHub Pages serves every file on it. The owner's instruction is to have the whole workflow fully in mind each time a pull request to `main` is created. Each time, before creating one:

1. Read again, in full: `docs/RELEASE-POLICY.md`, `docs/PUBLISHING.md`, `docs/TEAM.md`, `docs/handover/README.md`, the handover of every game the change touches, and this file.
2. Sort every changed path into one of two groups. The routine-hub group is exactly `index.html`, `app.js`, `styles.css`, `assets/hub/**`, `data/hub-presentation.json`, `tests/hub/**`, `docs/hub/**`, `README.md` and `docs/PUBLISHING.md`. Every other path is governed and needs the owner's approval, which step 8 describes. Paths in `.github/CODEOWNERS` need the owner's own review. One governed path makes the whole pull request governed.
3. Confirm that published bytes are untouched: every existing `development/<game-id>/<version>/`, `release-candidates/`, `releases/` and design-study packet is byte-identical to `origin/main`.
4. Read every added file as a member of the public would. It will be served publicly. Private notes, participant details, intermediate results and half-finished text stay out.
5. Run the checks on the exact commit: the two `main` checks above, `tests/hub/browser.mjs` when the dashboard changed, and each touched game's own checks.
6. The lead runs `/pr-review` on that exact commit. `scripts/classify-change-scope.py` sorts the paths, reports changed published bytes, and selects the review level and the checks from the scope of the iteration: commands to run, and procedures whose paths travel as data. `/pr-review` launches `independent-reviewer` with that output, has confirmed findings repaired, and reviews each repair as the next iteration until the verdict is "ready". At level `owner-reviewed` the owner's own review is required as well.
7. Name the branch and the pull request by the Naming rules. The description states what was run, the evidence class of each result, and what remains for humans.
8. The lead merges once the verdict of `/pr-review` on the head commit reads "ready" and its checks pass. The owner gave this direction on 22 December 2026: "Yes, merge all ready pull requests from here on." It stands as the owner's approval of governed changes. A path in `.github/CODEOWNERS` still needs the owner's own review before the merge, and an official release keeps its human gate. Every merge is GitHub's own merge of a reviewed pull request, and nobody pushes to `main` (the owner, 30 December 2026: "Keep merging with GitHub"). The dates of a merge commit stay as GitHub writes them. After the merge, verify the deployment as `docs/PUBLISHING.md` describes, and report "merged" until that readback has succeeded.

## Standing instructions from the owner

- **Three languages for anything released**: English, Japanese and Simplified Chinese, on desktop web, phones and tablets. Agent-written ja and zh-Hans text is a draft until a fluent person reviews it. An incomplete game is deferred.
- **Evidence classes stay labelled.** Agent play is recorded as "automated demo QA": it shows that a build runs and a known route completes. Human sessions are the only evidence of fun, comprehension or retention. Source-only, partial, completed-unit, agent and human evidence each keep their label. Participants, results and approvals come from real people only.
- **Three product questions for every game**: why would someone play it, why this over the alternatives, what distinctive experience does it offer. The answers are hypotheses until real players test them.
- **Website first.** Other devices and platforms follow observed need.
- **One game per branch, backups kept.** Old exports, candidates and study packets stay byte-for-byte.
- **Dates come from the owner.** The 20 November 2026 release target passed with no release, and no new date has been agreed.
- **Paused by the owner, to be restarted only at the owner's request**: the legacy candidate URL repair, the Briar & Barter preview server, inviting an additional code owner.
- **Low allowance**: when the owner says remaining usage is low, stop new work at a safe boundary and leave a restart checkpoint (what is done, what is unchecked, branch and commit state, exact next steps). `/checkpoint` does this.
- **Audio claims need a human ear.** Third-party assets need a recorded source and licence before they enter the repository.
- **The art director looks at screenshots of the team's own demos** (the owner, 29 December 2026: "Approve the art director look at screenshots of our demos"). For a look study agents may open screenshots of trending indie games (the owner, 22 December 2026: "Yes, let agents look at screenshots of trending indie games"). For another role or another picture the rule of `AGENTS.md` holds: vision needs the owner's own word. A place, a size or a colour named from a picture is measured before anybody changes it.
- **Original designs only.** Recreating a specific existing game is forbidden. A game that the owner names is a pointer to kinds of game to explore (30 December 2026, card G-55 in `docs/knowledge/game-design.md`).

## What is open (as of 2026-12-30)

- **Human work, all unbooked**: recorded sessions on current builds (none so far); fluent language review; physical-device checks; an independent release reviewer. 21 task cards are `blocked_human`.
- **Per game**: the current development previews are Small Hours 0.4.0, Keeper's Frame 0.4.0 and The Thirteenth Bell 0.5.0 (pull request #51, merged and read back on 21 December 2026) and Tom's Notebook 0.3.1 (pull request #81, merged and read back on 23 December 2026). They carry the 52 polish-sprint cards the owner kept on 20 December 2026, the sound layer of each game and the look the owner picked for each game on 18 December 2026 (`docs/polish-sprint-2026-12-16/LOOK.md`). KF-48 is repaired in part (its 50 ms target needs a physical GPU) and KF-49 waits on a fluent reader. The owner's eye on each look, the owner's ear on each sound and a phone or tablet in a person's hands are open for all four games. The next gameplay change per game stays unselected until a first human observation arrives, and for Tom's Notebook until the owner's decision after the jam ("3D art design" below).
- **3D art design**: the owner on 23 December 2026: "I think we could add more 3D art design to our games to boost the real world user engagement, especially for the toms notebook, take it into consideration", and "I am worried about the reaction to the game due to the big gang of ai made games in steam". A study of that day (folder `three-d-2026-12-23/` on branch `ccr-b5f9f96b-8jmijd`) ranks three directions for Tom's Notebook, with The Furrow at the top: the drawn line as a groove in a leaf of paper that takes light. The owner tried the live sample of it (branch `design/notebook-furrow-sample-2026-12-23`) on 24 December 2026 and answered "F: No second line in either": what the owner looks for is "the vivid interaction with a 3D notebook" (cards A-36 to A-38 in `docs/knowledge/art-direction.md`). On 28 December 2026 the owner decided: "Park 3D until after the jam". No 3D work on this game takes place before the jam, and the packages T4 to T8 for a version 0.4.0 do not start. T3, the record of origin, is done (pull request #122, merged on 28 December 2026 with the owner's yes to its wording), and no other package of this game runs before the jam. After the jam the owner decides what follows; a new sample of a book that answers the hand, and a flat change that gives the line something to lose, are both open until then. The owner played the public version 0.3.1 on 29 December 2026: "The demo of toms notebook seem more like a scientific experiment rather than a game demo for me, not understand what's the funny part sadly" (card G-50 in `docs/knowledge/game-design.md`, for that decision). One other person who plays it cold at the owner's sitting is still awaited. The two journeys of card TN-12 on what makes a player draw a second line are done (`docs/competitor-learning-2026-12-24/`, pull request #94). No 3D enters the jam starter, and no other game starts in 3D.
- **How the games were made**: `docs/origin/README.md` is the record of origin of every game, with statements whose wording the owner approved on 28 December 2026. Three pictures from an image generator are known. The published versions 0.1.0 to 0.3.0 of Tom's Notebook hold two, `materials/vellum-alpha-02.webp` and `materials/leather-alpha-02.webp`, and version 0.3.1 holds none. The third is the first town map of The Thirteenth Bell. The published versions 0.3.0 to 0.5.0 of that game hold no copy of it, and the site keeps it as an archived picture, `assets/hub/bell-town-map.webp`. The owner on 28 December 2026: "keep the outdated town map as archived instead of deletion, it worth to be seen with us" (card T-27 in `docs/knowledge/team-craft.md`). A new statement on this question is checked against that record and against `docs/ui-art-2026-12-03/catalog.json`, and a file that changed after 3 December 2026 is checked on its own.
- **Research cards still open**: SH-02, KF-02, TB-02, TN-12.
- **Admin**: `main` and `master` are unprotected (issue #2); pull request #17 is closed without a merge and its branch kept; issues #10, #22 and #24–#31 are open. The check `standalone-game` on `toms_notebook` asks for version 0.3.1 since pull request #111 (merged on 27 December 2026; the owner allowed its two lines on 26 December), and it passes with its export step. The next version of the game needs its number in the same two lines of `.github/workflows/notebook-game.yml`; that file lies outside `game/`, so the change needs the owner's word again.
- **Jam, the dates**: rehearsal 2 is on Saturday 2 January 2027 and rehearsal 3 on 9 and 10 January 2027 (`docs/ggj-2027/REHEARSAL-2.md`, `REHEARSAL-3.md`).
- **Jam, the plan**: `docs/jam-readiness-2026-12-23/PLAN.md` is the plan in force up to the jam week. It holds the packages Q1 to Q20 and Practice 3 to Practice 7 for the jam and T1 to T8 for 3D in Tom's Notebook, with their sessions, dates and exit tests, the owner's part by date, and the usage rule. The table "Who owns what" in `docs/jam-readiness-2026-12-22/PLAN.md` is the one place that says which session owns which file. A practice day has a session of its own, on a checkpoint branch that stays out of `main`. Of the present plan, Q4 (the pitch step, pull request #76), Q11 (from the freeze to the play link, pull requests #79 and #83), Q12 (the hours of a jam site, pull request #77), the words of both looks in Q13 (pull request #80) and T2 (Tom's Notebook 0.3.1, pull request #81) are merged. The starter commit for rehearsal 2 is named (Q2): `31681b2`, with the repair of the sound starts (pull request #134), in `docs/ggj-2027/REHEARSAL-2.md`. The practice day of Q3 is done on its checkpoint branch. Q5 is decided: no exit test counts the game master's word "strong", the gate for a pitch rests on the measured conditions of the pitch sheet and on a second verdict above "weak", and the owner sees every pitch with its state and picks any of them. The pitch drill of Q6 is done since 26 December: each of three themes gave three checked pitches within 25 minutes (agents' texts and models). The day of 2 January is prepared for two guests, one or none (Q14, pull request #93). The pair of that day are the two friends who played on 28 December, and the plan names the labels that their readings carry ("The pair of 2 January"). Agents ran it once on 26 December without people (Practice 3), from the theme to the package: the practice game Bless You! with its findings F-1 to F-36 on branch `checkpoint/practice-run-bless-you-2026-12-26` (automated demo QA). They ran it again on 27 December with a "no" at gate 4 and a second game (Practice 5): 383 minutes from the draw to the package, 37 new findings, and the record on branch `checkpoint/practice-run-no-bread-sorry-2026-12-27`. Since then a jam day and a rehearsal keep one lead in one chat ("One lead, one chat" in `docs/ggj-2027/SWARM.md`). Practice 7 tried this on the same day and it holds: one lead from the draw to the package in 8 hours and 30 minutes, through two automatic summaries, with 32 new findings (branch `checkpoint/practice-run-get-off-my-lawn-2026-12-27`), and a trial in which a new session took the day over from the note (branch `checkpoint/takeover-drill-2026-12-27`). The three sketches of one theme for "pick by playing" stand on `checkpoint/pick-by-playing-2026-12-26` (Practice 4), and the owner plays them after 31 December. Practice 6, the 48 hours of the playbook without people, ran on 29 December 2026 and ended at hour 17:44 for a new priority of the owner (branch `checkpoint/practice-run-out-you-go-2026-12-29`, game Out You Go!). It gave figures for a change of the lead, four summaries, two packages, five copies without a network and four night lists, and 22 findings. "What Practice 6 measured" in the plan holds them with their owners; repairs on `main` are due by 12 January. The days of 5 to 7 January 2027 go to turns with people, which the owner arranges: friends play, one thing changes, and the same friends play again. A summary in a night and a second rest get their figures at rehearsal 3. The stage build of the starter (Q7 to Q9, pull requests #105, #95 and #97) is built, repaired and in its closing review; it is merged on 3 January 2027, after rehearsal 2. Friends of the owner played two games for two of this team at the owner's table on 28 December 2026, the starter's sample and Same Potato, so new feature packages can start after 2 January 2027. The first is a count board across rounds in the starter, from 4 to 8 January, beside the repairs that the pair of 2 January names (Q15). Of the plan of 22 December, P9 (the routines for the checks of a wave, pull request #70) and the repairs from the practice run (pull request #71) are merged, and P10, the owner's sitting at the laptop, is done in part: the keyboard and the sound worked normally in both games on 28 December, and the plan dates what is still open of it ("The owner's part").
- **Jam, when fewer people play than planned**: five rules, R11-a to R11-e, stand in the plan under "When fewer people play than planned" (the owner's yes of 28 December 2026). Work after 2 January is unlocked in this order: a guest at the owner's table, then answers from afar, then the owner's own rounds. With the owner's rounds alone the repairs go on under that label. The visitors' part of rehearsal 3 can move once, from Sunday 10 to Sunday 17 January 2027. One friend from afar watches each demo of rehearsal 3 through a video call and writes down what happened, the name of the game and whether the text could be read (the owner's yes of 29 December 2026). A public page for friends from afar waits for the owner's word each time.
- **Jam, the site**: the owner chose a jam site on 22 December 2026. The site's own page names no rule on AI tools (read on 22 December by another chat of the owner; its report reached the lead from the owner), and the jam's central policy allows them. In a first note of 22 December the owner asked the organisers three things: who decides the awards and what they are judged on, which hours count as a team's working time, and whether the site has its own rule on AI tools. No answer had come on 23 December. A follow-up with six practical questions waits for that answer, or for 3 January. Joining waits for the site's page for 2027, which was not yet on the jam's list on 23 December; when it is still unlisted on 15 January, the owner chooses between waiting and a site that is listed. Every file calls it "the owner's site": its name, its city, its address and its timetable stay out of the repository, and files count the hours of its last day from the hour of the demos. It decides its awards after demos on a large screen on the last day.
- **Jam, the owner's inputs**: the owner's role is "Source and player" (20 December 2026, `docs/knowledge/play-notes.md`). The owner has given one rule trick per genre and picked five of twelve look stances (`docs/jam-readiness-2026-12-22/LOOK.md`), of which two, Slant and House lights, are look files in `templates/game-starter/src/looks/`. The owner's log of a play with friends on 28 December 2026 is on record in `docs/knowledge/play-notes.md` under "Play logs", with the cards G-46 to G-49 and M-9: one session with two games, the starter's sample and Same Potato, told by the owner and not recorded. Five works whose look the owner loves, three whose look the owner dislikes, and the weekly play notes on other makers' games are open.
- **Jam, the first rehearsal game**: With Interest, game id `with-interest`, is built and checked (`docs/ggj-2027/REHEARSAL-1.md`). The owner's play is open: is the borrow verb worth building on, and is it fun. The starter offers one or two players at one device (2026-12-20).

## Running things here

All five games' unit suites passed on 2026-12-04 with Node 22 (Small Hours 28, Vivid 74, Bell 35, Notebook 7, Briar & Barter 24), both Vite builds succeed, and one browser suite per game passed. Tom's Notebook 0.3.1 has 8 unit and 6 export checks, which passed on 23 December 2026. The handovers give each game's commands. This environment adds the following:

- Playwright 1.63.0 is preinstalled at `/opt/node-tools/node_modules/playwright`, with Chromium at the path printed by `node -e "console.log(require('playwright').chromium.executablePath())"`. A project that lists Playwright in `package.json` pins that same version.
- The existing suites take those paths through different variables: Bell `PLAYWRIGHT_MODULE` + `CHROME_BIN`; Small Hours `PLAYWRIGHT_PATH` + `CHROMIUM_PATH`; Vivid `CHROMIUM_PATH`; Briar `PLAYWRIGHT_MODULE` + `CHROMIUM_PATH`; Notebook `NOTEBOOK_PLAYWRIGHT_MODULE` (give it `.../playwright/index.mjs`) + `NOTEBOOK_CHROMIUM_EXECUTABLE`.
- CI for Bell and Notebook pins Node 24. Briar's `npm test` uses a Node 24 flag; on Node 22 run `node --test tests/*.test.mjs`.
- Intermediate results (worktrees, evidence folders, helper scripts, exports) go under `.scratch/` at the repository root, which is git-ignored. Each evidence run takes a new folder, because the suites keep existing ones.
- A command that runs in the background, or longer than one call allows, writes its output into a file there: `<command> > .scratch/<name>/<run>.txt 2>&1`. That file is the place to read it. The session's own copy of the output lies under `/tmp`, which `AGENTS.md` closes.
- npm, a browser that Playwright starts and Python's `tempfile` keep their working files in the folder that the variable `TMPDIR` names. npm writes a compile cache there on every call, `npm --version` included, and `tests/test_release_gate.py` makes its temporary folders there. Every call that runs `npm`, `npx`, a script with Playwright or the Python tests therefore begins with this line, which gives the folder of the main checkout from every worktree: `export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"`. Playwright needs the folder to exist. The path is absolute and holds no `..`: with `..` in it Chromium cancels every download, and `tests/session-browser.mjs` of the starter stops with "download.path: canceled". The path stays under 60 characters: the suites that take the browser's path through a variable start the full Chromium, which stops with "Socket path too long" when the path of `TMPDIR` has 63 characters or more (measured on 27 December 2026).
- An agent stops only the programs that it started, each by its process id, because other agents run servers and browsers with the same names on this machine. In a starter-based game the server starts with `node_modules/.bin/vite preview & server_process=$!` and stops with `kill "$server_process"`. After `npm run preview &` the id in `$!` belongs to `npm`, and the server goes on when `npm` is stopped.
- globalgamejam.org answers automated requests from this environment with HTTP 403.

## Starting a new game

`templates/game-demo/` holds the design prompts. `templates/game-starter/` is a playable starting point built on Phaser, Tone.js, i18next and Vite, with three languages, one or two players at one device, unit tests and browser checks that use real key and touch events. On a new branch named after the game:

```sh
scripts/new-game.sh <slug>          # copies the starter to <slug>/ and lists the places to edit by hand
cd <slug> && npm install && npm run check
npm run check:quick                 # after every change; the full check above belongs to the lead, while no agent runs
```

`scripts/export-development.sh <game-folder> <game-id> <output-root>` runs the game's checks and writes `development/<game-id>/<version>/` with a build manifest in the existing format. A new game joins the dashboard the way Briar & Barter did: an overview under `projects/<game-id>/`, an entry in `additional_projects` in `data/source-manifest.json`, and a handover in `docs/handover/`.

## Knowledge base

The team has no human art director and no game master with experience across genres. `docs/knowledge/` is the team's own knowledge, built by continuous learning at the owner's request of 16 December 2026: `art-direction.md` (kept by `art-director`), `game-design.md` (kept by `game-master`), `play-notes.md` (kept by `game-master`: the owner's role as source and player since 20 December 2026, with the looks the owner names, the owner's weekly play notes, the owner's logs of a play with the team's own games and the owner's rule tricks by genre), `market.md` (kept by `market-scout`) and `team-craft.md` (kept by the lead). `docs/knowledge/README.md` gives the card format and the evidence classes.

- A brief names the knowledge file its agent reads before working.
- Every remark of the owner on look, feel or fun becomes a card the same day, in the owner's words. Such cards weigh most on taste.
- The team stays open and curious. Every set of options holds at least one from outside what the owner has asked for, studies reach past games, and what other players do and say counts beside the owner's view.
- Global Game Jam 2027 is the first use of this knowledge. The base and the learning routine continue through the year.
- After a rehearsal, a sprint topic, a playtest or a review, the lessons become cards. `/learn` also takes one item from a keeper's study list per iteration.
- A card cites a source only when an agent read all of it, and it names the work it changes.

## The team

The main session is the **lead / coordinator**. It reads the handover, plans a bounded iteration, assigns each file to one agent, launches agents in parallel, integrates and verifies. Agents live in `.claude/agents/` and map onto the roles in `docs/TEAM.md`:

| Agent | Role in `docs/TEAM.md` | Use it for |
|---|---|---|
| `game-designer` | Research / design lead | Concept, the three product questions, competitor learning, scope, tuning |
| `gameplay-engineer` | Systems engineer, per-game integrator | Rules, state, input, tests, defect repairs on a game branch |
| `game-artist` | Artist / interaction designer | Visual states, composition, feedback, accessible equivalents, asset records |
| `audio-designer` | (new role) | Sound and music as code; the owner approves by ear |
| `writer-localizer` | Narrative / content designer | On-screen text, stable content ids, en / ja / zh-Hans drafts |
| `playtester` | QA / playtest lead | First-time play in a real browser; the packet for a human session |
| `independent-reviewer` | Independent reviewer | Read-only review of the exact diff, export and claims before a merge |
| `release-integrator` | Release and dashboard integrator | Versioned export, dashboard and handover updates, publication check, candidate staging |
| `art-director` | (new role) | The knowledge of look and style, style options for the owner, each game's look direction, checks of art work against it by numbers and by a look at frames of the team's own demos |
| `game-master` | (new role) | The knowledge of game design across genres, genre briefs, checks of pitches and cards, lessons from play |
| `producer` | (new role) | The clock, the usage readings, the wave cards, the night list and the cut proposals of a jam, a rehearsal or a sprint |
| `market-scout` | (new role) | The knowledge of players and of the places where a small game is shown and sold, the market view for a keep-or-drop sheet |

Skills: `/learn <question>` adds cards to the knowledge base, `/jam-kickoff <theme>` starts a new game from a brief, `/jam-wave <game>` runs one parallel wave from the producer's card, `/jam-night <game>` runs the night list while the owner rests, `/playtest <game>` checks and cold-plays a build, `/jam-ship <game>` publishes a development preview and prepares a jam submission, `/jam-keep <game>` prepares the owner's decision to keep, park or drop a game, `/pr-review <pull request number or branch>` reviews a pull request at the depth its iteration needs and records the verdict, `/checkpoint` writes a restart checkpoint and updates the handover.

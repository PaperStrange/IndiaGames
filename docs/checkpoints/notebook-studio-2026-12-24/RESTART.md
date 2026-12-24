# Restart note of the notebook studio

24 December 2026, 00:25 UTC. For the session that takes over Tom's Notebook. This note holds what the handover on `main` and `game/docs/RESTART.md` do not say; where they differ, this note is newer.

## State

- **T2, version 0.3.1: merged.** Source #78, merge commit `359699a` on `toms_notebook`. Publication #81 on `main`. The readback of the public address belongs to the lead.
- **T1, the sample: made.** Private page https://claude.ai/artifact/S38qU2trkkdiMcM6SCD5HU, version `1798045013-385e`. The same bytes, the checks and their results stand on `design/notebook-furrow-sample-2026-12-23` at `0d995c6`, folder `docs/notebook-furrow-sample-2026-12-23/`. The owner has the link; the answer A to F is open.
- **The study behind it**: branch `ccr-b5f9f96b-8jmijd`, folder `three-d-2026-12-23/`. `judgement.md` section 3 is the table of the sample, section 6 the draft of the statement for T3, `critic.md` the corrections.

## Open packages

1. **TN-12, by 28 December.** Line Rider and Draw a Stickman: what makes a player draw a second line or start again? Sources read in full and page reports without a picture. The record names its evidence class. Earlier records: `docs/next-iteration-2026-12-02/`, `docs/competitor-learning-2026-11-25/`. Nothing is begun.
2. **Reading 2, the cold play.** `COLD-PLAY.md` in the sample's folder is the half page for the owner. The lead sends it.
3. **T3, the record of origin**, 29 to 31 December: who built each version, with which tools, which files came from a generator. The owner approves the wording on 4 January. `docs/ggj-2027/sheets/ai-statement.md` belongs to the rehearsal desk.
4. **T4 to T8, the 3D scene and version 0.4.0**: on the lead's word, on 29 December at the earliest, once the owner's answer, the cold play and TN-12 are in.

## Decisions of the lead

- `.github/workflows/notebook-game.yml` on `toms_notebook` stays untouched until the owner answers. It names 0.2.1 in two lines, so its export step fails for every later version.
- The line of `CLAUDE.md` that names Notebook 0.3.0 is the lead's.
- A verdict on a pull request to `main` begins with the line `Development review by an agent: ready` and holds a line `Reviewed commit: <full commit id>`, both without bold marks.

## What the work showed

- `tests/hub/browser.mjs` asks that `reviewed_head` in `data/source-manifest.json` equals the head of `toms_notebook`, and that `game/` there equals `qa_source_commit`. A commit under `game/` after a publication therefore makes the dashboard suite fail until the data names the new state. The order that works: merge the game's pull request with a merge commit, set `reviewed_head` to it, run the suite.
- The scope classifier needs `.github/CODEOWNERS`, which `toms_notebook` does not hold. A review of the game's branch takes a direct brief.
- `scripts/write-build-manifest.py` leaves out `source_inputs_sha256`. The value stands in the export's `development-manifest.json` and is added by hand.
- `suites.sh` beside this note runs the game's browser suites against an export path; its paths are those of a container with the game's worktree in `.scratch/notebook`. The seven suites can run at the same time.
- In Furrow the groove is narrower than the ink of the rule, so picture and rule are brought into agreement after each stroke (`agree` in the sample). A water check on the groove reads the groove nearest to the route.
- On the tipped pad, lines at 45° and 60° keep a shaded rim under 1 CSS px. Flat, every direction measured passes.

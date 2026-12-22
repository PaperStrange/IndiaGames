---
name: jam-ship
description: Publish a game build. Final checks, independent review, a versioned development export with its build manifest, dashboard and handover records, and (for a jam) a submission package with captures, credits and a statement of AI use for the owner to upload. Use in the last hours of a jam or rehearsal, or when the owner says "ship it", "package it" or "publish a preview".
---

# Ship

Input: a game (slug or name) and what the owner wants published: a **jam submission package**, a **development preview on the dashboard**, or both. When the owner has not said which, ask. Both are development builds. An official release follows the separate human-gated path in `docs/RELEASE-POLICY.md`.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`).

1. **Freeze.** Feature work ends here. Confirm with the owner which items are cut, from the cut proposals in the game's `WAVES.md` where the game has one.
2. **Final cold play.** Run `/playtest <game>`. Repair reproduced defects and anything that goes wrong in the opening thirty seconds.
3. **Words and AI statement.** `writer-localizer` finishes the title, the one-sentence pitch, the description, the controls and the credits, and confirms that all three languages are present. Unreviewed `ja` and `zh-Hans` text is labelled as a draft.
4. **Independent review.** Run `/pr-review` on a branch cut from `main`. For a game branch that shares no `.github/CODEOWNERS` or history with `main`, launch `independent-reviewer` on the exact commit and its claims. Resolve its findings until the verdict is "ready".
5. **Export and package.** Launch `release-integrator`:
   - *Development preview*: a new immutable `development/<game-id>/<version>/` with its build manifest (`scripts/export-development.sh <game-folder> <game-id> <output-root>` for starter-based games; the game's own export tool for the others), prepared for `main` on a working branch together with the task cards, the dashboard data and the handover. The pull request follows the "Pull requests to `main`" checklist in `CLAUDE.md`, its merge included, and the Pages URL is read back afterwards to confirm it serves those bytes and the game plays there.
   - *Jam submission*: the same export zipped with a source archive, the unzipped copy played, captures from real play, credits with licences, the statement of AI use and a submission sheet.
6. **Jam rules.** The jam site is https://globalgamejam.org, and the owner reads its rules and submission form (the site answers automated requests from this environment with HTTP 403). The owner's statement of 4 December 2026: the site sets no regulations on AI usage so far. Every rule or form field that comes from another source is written as "owner to confirm". The owner chooses the licence of the game before the upload (card M-1 in `docs/knowledge/market.md`), and the submission sheet names it.
7. **Hand to the owner.** The owner uploads and submits. Give them the files, the sheet, and the one thing to check with their own hands in the uploaded build. For the booth, name the conditions of gate 6 in `docs/ggj-2027/PLAYBOOK.md`: the build full screen, the sound on, the screen readable from two metres, and a visitor who starts, learns and restarts with no help.

After a rehearsal, ask the owner for five lines of lessons, record them in the "Lessons" section of the game's `DESIGN.md`, and carry what applies into `templates/game-starter/`, `docs/ggj-2027/PLAYBOOK.md`, `docs/ggj-2027/SWARM.md` and the agent definitions.

After a jam, once people have played the build, continue with `/jam-keep <game>`.

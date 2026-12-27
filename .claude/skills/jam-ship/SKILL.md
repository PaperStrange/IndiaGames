---
name: jam-ship
description: Publish a game build. Final checks, independent review, a versioned development export with its build manifest, dashboard and handover records, and (for a jam) a submission package with captures, credits and a statement of AI use for the owner to upload. Use in the last hours of a jam or rehearsal, or when the owner says "ship it", "package it" or "publish a preview".
---

# Ship

Input: a game (slug or name) and what the owner wants published: a **jam submission package**, a **development preview on the dashboard**, or both. When the owner has not said which, ask. Both are development builds. An official release follows the separate human-gated path in `docs/RELEASE-POLICY.md`.

You are the lead. `AGENTS.md` and `CLAUDE.md` govern every step. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`). On a jam day or a rehearsal "One lead, one chat" in the same file holds: you read the sheet of a step when the step begins, every brief asks for a report of at most ten lines, and the note of the day (`/checkpoint`) is written and pushed after steps 4, 5 and 7.

At a jam the routine runs twice on the last stretch, at the hours of "The last day, counted back from the demos" in `docs/ggj-2027/PLAYBOOK.md`. On the evening of day two, steps 1 to 7 make a version that could be submitted. The commit of the last change also raises the version in `package.json`, because an export refuses a version that exists. Steps 4 to 7 run on that commit, and step 8 follows. When that version fails a check, the version of the evening is the entry.

1. **Freeze.** Feature work ends here. Confirm with the owner which items are cut, from the cut proposals in the game's `WAVES.md` where the game has one.
2. **Final cold play.** Run `/playtest <game>`. Repair reproduced defects and anything that goes wrong in the opening thirty seconds.
3. **Words and AI statement.** `writer-localizer` finishes the title, the one-sentence pitch, the description, the controls and the credits, and confirms that all three languages are present. Unreviewed `ja` and `zh-Hans` text is labelled as a draft. At a jam the owner then reads aloud once the title, the lessons, the result lines, the menus, the settings and the text of the game's page, and changes what the owner would never say (card M-6 in `docs/knowledge/market.md`). `writer-localizer` carries each change into the other languages.
4. **Independent review.** Run `/pr-review` on a branch cut from `main`. For a change on one of the four earlier game branches, run it with that game branch as the base (step 3 of the routine). Resolve its findings until the verdict is "ready".
5. **Export and package.** Launch `release-integrator`:
   - *Development preview*: a new immutable `development/<game-id>/<version>/` with its build manifest (`scripts/export-development.sh <game-folder> <game-id> <output-root>` for starter-based games; the game's own export tool for the others), prepared for `main` on a working branch together with the task cards, the dashboard data and the handover. The pull request follows the "Pull requests to `main`" checklist in `CLAUDE.md`, its merge included, and the Pages URL is read back afterwards to confirm it serves those bytes and the game plays there.
   - *Jam submission*: the same export zipped with a source archive (`scripts/package-submission.sh <game-folder> <game-id> <output-root>`), the unzipped copy played, captures from real play, credits with licences, the statement of AI use and a submission sheet. The script packs `HEAD` with the installation and the full check inside. When time is short, it is the first command on the commit, and its check is the full check of that commit. Afterwards the build manifest and the filled sheet, with the source commit and the lines of `SHA256SUMS`, are committed and pushed, because the package stands outside git and is lost with the machine.
6. **Jam rules.** The jam site is https://globalgamejam.org, and the owner reads its rules and submission form (the site answers automated requests from this environment with HTTP 403). The owner's statement of 4 December 2026: the site sets no regulations on AI usage so far. Every rule or form field that comes from another source is written as "owner to confirm". The owner chooses the licence of the game before the upload (card M-1 in `docs/knowledge/market.md`), and the submission sheet names it.
7. **Hand to the owner.** The owner uploads and submits. Give them the files, the sheet, and the one thing to check with their own hands in the uploaded build. The owner keeps both zips on the laptop, which is the second place of the package. For the booth, name the conditions of gate 6 in `docs/ggj-2027/PLAYBOOK.md`: the build full screen, the sound on, the screen readable from two metres, and a visitor who starts, learns and restarts with no help.
8. **The demo before the room.** It is the end of a jam and of a rehearsal with a demo. The game takes no change in this step. By one hour before the demos, give the owner:
   - the version and the commit that is shown, with its folder for the laptop and the USB stick;
   - `round.mp4`, one whole round with its sound (`docs/ggj-2027/REHEARSAL-3.md`, "The package"), for a stage on which the game does not run;
   - `docs/ggj-2027/sheets/booth-setup.md`, whose section "The large screen" the owner ticks;
   - the demo page of `docs/ggj-2027/sheets/gates-5-and-6.md`, with the act of one player against the other written in from the answer to Q2 of the pitch.

   The owner writes the words of the card, puts the title screen on the large screen with its sound, does the demo once alone with a clock, and shows the game: the call for the players, the one sentence, one round, the name of the game. After the closing word the owner asks two people who met the game for the first time in this demo the two questions of the demo page and writes their answers down, and the result of gate 5 goes into the "Gates" table of `DESIGN.md`. The routine ends when the owner has told you that the demo is over.

After a rehearsal, ask the owner for five lines of lessons, record them in the "Lessons" section of the game's `DESIGN.md`, and carry what applies into `templates/game-starter/`, `docs/ggj-2027/PLAYBOOK.md`, `docs/ggj-2027/SWARM.md` and the agent definitions.

After a jam, once people have played the build, continue with `/jam-keep <game>`.

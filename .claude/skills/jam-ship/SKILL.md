---
name: jam-ship
description: Publish a game build - final checks, independent review, a versioned development export with its build manifest, dashboard and handover records, and (for a jam) a submission package with captures, credits and an AI-use disclosure for the owner to upload. Use in the last hours of a jam or rehearsal, or when the owner says "ship it", "package it" or "publish a preview".
---

# Ship

Input: a game (slug or name) and what kind of shipping the owner wants: **jam submission package**, **development preview on the dashboard**, or both. If unclear, ask. Neither is an official release; that path is human-gated and described in `docs/RELEASE-POLICY.md`.

1. **Freeze.** No new features from here. Confirm with the owner what is being cut.
2. **Final cold play.** Run `/playtest <game>`; fix only reproduced defects and anything in the first thirty seconds.
3. **Words and disclosure.** `writer-localizer` finalises the title, the one-sentence pitch, the description, controls and credits, and checks that all three languages are present. Unreviewed ja / zh-Hans is labelled as draft.
4. **Independent review.** Launch `independent-reviewer` on the exact commit and claims. Resolve its findings; do not publish on "not ready".
5. **Export and package.** Launch `release-integrator`:
   - *Development preview*: a new immutable `development/<game>/<version>/` with its build manifest (`scripts/export-development.sh` for starter-based games; the game's own exporter otherwise), brought to `main` on a branch together with the task cards, dashboard data and handover. Open a pull request only if the owner asked for one; after merge, verify the Pages URL serves those bytes and the game plays there.
   - *Jam submission*: the same export zipped with a source archive, the unzipped copy played, captures from real play, credits with licences, the AI-use disclosure and a submission sheet.
6. **Check the jam's own rules** (site rules, AI rule, licence, required fields). Anything not verified on the official site is written as "owner to confirm".
7. **Hand to the owner.** The owner uploads and submits; agents do not create accounts or upload to external sites. Give them the files, the sheet and the one thing to check with their own hands in the uploaded build.

After a rehearsal, ask the owner for five lines of lessons, record them at the bottom of the game's `DESIGN.md`, and fold what applies into `templates/game-starter/` and the agent definitions.

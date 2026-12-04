---
name: jam-ship
description: Package a jam game for submission - final checks, zip, verification of the unzipped build, screenshots, credits, AI-use disclosure and a submission sheet for the owner. Use in the last hours of a jam or rehearsal, or when the owner says "ship it" or "package it".
---

# Ship

Input: a game slug under `jam/games/`.

1. **Freeze.** Confirm with the owner that features are frozen. From here only bug fixes, onboarding and text.
2. **Last playtest.** Run the `playtest` skill once. Fix crashes, soft locks and anything that stops a stranger in the first thirty seconds. Everything else goes on a "known issues" list.
3. **Text and credits.** Have `writer-localizer` draft the pitch line, description, controls and credits from `DESIGN.md`, and list which languages are unreviewed drafts.
4. **Package.** Launch `release-engineer` on the slug. It gates on `npm run check`, zips with `jam/package-game.sh`, verifies the unzipped copy, captures screenshots and writes `jam/out/<slug>-SUBMISSION.md`.
5. **Verify.** Open the unzipped build yourself and play one round with Playwright. Read the submission sheet for anything untrue or unconfirmed.
6. **Commit and push** the game on the working branch. Do not merge to `main`, publish or upload anywhere unless the owner asks.
7. **Hand over.** Give the owner: the zip paths, the submission sheet, the screenshots, and the short list of things only they can do — listen to the audio once with headphones, play the uploaded build in a clean browser, confirm the jam site's rules (including its AI rule), and press submit.

After a rehearsal, also ask the owner for five lines of lessons, record them at the bottom of the game's `DESIGN.md`, and fold what applies into `jam/starter/` and the agent prompts.

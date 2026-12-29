# Second review: Out You Go! 0.2.0 at `f55d651f`

The report of `independent-reviewer`, word for word, 29 December 2026. Agent review; no person reviewed.

**Verdict: ready** for a jam package, at `f55d651f` (0.2.0). Agent review of `git diff 20e8cdc8 f55d651f`; human play and release approval stay separate. No finding blocks the package.

**Ran:** `npm test` 93 of 93. My script `/home/user/IndiaGames/.scratch/review-2-work/fuzz.mjs`, 1500 rounds of random input on the real rules: every round ends after 3600 steps, winner and draw always agree with the tenths shown, and in every full clash with a winner the written longer hold belongs to the winner. HEAD moved to `1f00c66f` during the review; none of the reviewed paths differ.

**Finding 1, minor (by reading):** `src/controls.js:87` to `93`, `src/scenes/play-scene.js:201`. Input: the second player presses Space or Enter on the title and keeps it down as the round opens. Expected: a run-up, as "Hold Space until your face is RED" says. Happened: the new scene starts with no held act and ignores repeats of the key, so nothing happens and no sign says why, until the key is pressed again. The same holds for the key that starts the next round. Smallest repair: in `create`, take over the act keys that are still down, or show the refusal mark. It can wait for the next version.

**Finding 2, minor (confirmed):** `README.md:3`, `:5`, `:19` and `:20`. The source zip leaves out `DESIGN.md`, `WAVES.md` and `SUBMISSION.md` (`scripts/package-submission.sh:23`), and it holds only the game folder. A reader of the zip is sent to files that are absent, among them `templates/game-starter/` and `docs/`. Smallest repair: one sentence that these files lie in the repository.

**Review 1, repaired in the source:** 1 to 6 (number pad Enter, lesson order, "Longer hold!" with both numbers and steam on the face, "RED!" and "LET GO!", tenths, "TOWARDS" with `throws > 0`), 7 and 8 (clock moves above the head), 9 (a new sign removes that player's earlier one), 10, 11, 12 (a wall protects, written in `DESIGN.md`), 13 to 17. The effect of 7 to 9 on the screen was read only, not measured by me.

**Review 1, still open in part:** the running clock on a figure stays outside the layout suite. The check of words now measures the figure that owns them and works out lessons without `lessons.js`, so both are stronger; cover of the other figure is printed only, which matches the decision you named. I found no weakened check in the test changes that I read.

**Texts, privacy, licences:** the new texts stand in en, ja and zh-Hans; ja and zh-Hans are drafts for a fluent reader. A word search and my reading of the source found no private detail or name of a person. Tone.js, i18next and their dependencies are in `dist/third-party-notices.txt` (the build in the folder, not the packed one), Phaser and Vite in `public/`. `LICENSE` is the stand-in "All rights reserved": the owner's choice of licence is still open before a real upload.

**Not checked:** no browser suite, build, picture or sound was run; neither zip was opened, nor its hashes compared; a mouse button released outside the window; the other looks behind `?look=`; most of `torn-sampler.js` and the changes to `look-browser.mjs` and `measure-rounds.mjs` were only skimmed.

**For people:** fun, reading the signs in time, the sound, four fingers on one touch screen, gamepads, fluent reading, release approval.

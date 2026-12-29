hour 0:00 stands in `.scratch/site-hours.md`

# Now YOU Run!: the note of the day

Written by an agent, the lead of this build session, at hour 1:30.

## Now

1. **Playable now:** `7f580b2e` on `now-you-run`. Two players or one against the computer, claws on wood, the look Slant after a look pass, the changed round in round three, the count across the sitting.
2. **Last commit that passed the full check:** none. On `7f580b2e` the unit tests and the suites for the game, the layout and the sitting pass. The suites for the look, the sound, the frames and the session passed on the state before its last text repairs.
3. **Files that the owner has:** none of this game.
4. **The owner's answers of the day:** none. The project's lead gave the brief with its decisions: keys alone with a tap to start, pause and restart; the look Slant; no agent other than the `art-director` opens a picture.
5. **Game id** `now-you-run`, folder `now-you-run/`, local and remote branch `now-you-run`. The pitch ranked next: none.
6. **Running:** `playtester`, id `a116fb1d0f76cfb88`, the cold play of the session build of `7f580b2e`; it writes to `.scratch/cold-play/` and pushes nothing; clock limit hour 2:05. Reported and may be resumed: `audio-designer` `a84621e46f9cfd2f9`, `gameplay-engineer` `af647b32603bb48e8`, `game-artist` `a4fbeb3736bb38ae4`, `art-director` `aadcddaf24db6c08b`. Messages to myself: none. Usage at hour 1:05: 5-hour window 7%, week 71%.
7. **May start while an answer is awaited:** everything in field 9; no answer is awaited.
8. **When something fails:** a failing check is repaired by the lead. When `a116fb1d0f76cfb88` is gone with its machine, the cold play starts again until hour 4:15; after that the file goes out without it, and the report says so.
9. **Next steps,** all on the head of `now-you-run`:
   1. The report of the cold play becomes `now-you-run/PLAYTEST.md`, and its findings F-1 onward are repaired or kept with a reason.
   2. `npm run check` with no agent running (about 2 to 6 minutes), then this note with the commit in field 2.
   3. `npm run build:session` on the committed head, `dist-session/index.html` as `files/now-you-run-1-<commit>.html` on branch `checkpoint/genre-demo-file-now-you-run-2026-12-29`, opened with `node scripts/open-table-files.mjs`, its SHA-256 in the final report.
10. **Outside git:** `.scratch/site-hours.md` (hour 0:00, given by the project's lead); `.scratch/cold-play/build/` (`npm run build:session` on `7f580b2e`) and `.scratch/cold-play/REPORT.md` (lost with the machine until step 1); the captures of the look pass in `.scratch/nyr-artist/out/` (lost with the machine).

## Checks of the starter that changed, because the demo is played with keys alone

- Play by finger and by gamepad is left out of the suites for the game, the layout and the session file. A tap that takes a seat, pauses, continues, mutes and starts again is checked in its place, and a finger on the field moves nobody.
- In the measures of a session, keys alone count as steering and acting.
- `tests/sitting-browser.mjs` is new: four rounds in a row with the count, the changed third round, the keys T and N, and one round against the computer.

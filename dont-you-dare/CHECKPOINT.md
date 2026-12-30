hour 0:00 stands in `.scratch/site-hours.md`

# Don't You Dare!: the note of the day

Written by an agent, the lead of this build session, at hour 1:40.

## Now

1. **Playable now:** `a8c746c1` on `dont-you-dare`. Two players at one keyboard or one against the computer, a cat against a butler, the look Bite, the double count in the last ten seconds, Soft Landing in round three, the count across the sitting, and hints that fit the role of each player.
2. **Last commit that passed the full check:** `a8c746c1`, twice in a row with no agent running, 4 minutes 52 seconds each time. The commits after it change records alone.
3. **Files for the owner:** `files/dont-you-dare-1-a8c746c1.html` with `files/SHA256SUMS` on branch `checkpoint/genre-demo-file-dont-you-dare-2026-12-30`. The owner has not received it from this session.
4. **The owner's answers of the day:** none. The project's lead gave the brief with its decisions: keys alone with a tap to start, pause and restart; no agent other than the `art-director` opens a picture; one rule that keeps the end open, with its limits.
5. **Game id** `dont-you-dare`, folder `dont-you-dare/`, local and remote branch `dont-you-dare`. The pitch ranked next: none.
6. **Running:** nothing. All agents of this session have reported. Messages to myself: none. Last usage reading, at hour 1:30: 22% of the 5-hour window, 84% of the week.
7. **May start while an answer is awaited:** no answer is awaited.
8. **When something fails:** the file and the branch are pushed, so another session goes on from them without this one.
9. **Next steps** belong to the project's lead and to people:
   1. A first round with two people who have read nothing. The question to watch: in round 2, does the new butler simply stand under the cat, and does the new cat find an answer or give up?
   2. The owner's eye on the look: does a newcomer tell standing, rocking, falling and caught china apart, and do the small figures at the top read on a large screen? The owner's ear on the sound, which nobody has heard.
   3. A fluent reader for the Japanese and Chinese texts.
10. **Outside git:** `.scratch/site-hours.md` (hour 0:00, from the arrival of the brief); the logs of both full checks in `dont-you-dare/.scratch/full/`, made again by `npm run check`; the scripts and logs of the cold play in `.scratch/cold/`; the checkout of the file in `.scratch/table/`, made again by the commands under "The standby rule" in `docs/ggj-2027/REHEARSAL-2.md`. All of these are lost with the machine, and nothing depends on them.

## The cold play

One cold play by the `playtester` on commit `3e6d2e71`, automated demo QA. Repaired since then, each with a check: quick pressing on the result screen starts the next round once the prompt has shown for 1.5 seconds; the hint of the cat says when she can let go; the title names the goal of the round that comes next; T leaves a paused round; the butler's hint for putting back comes first.

Known and open:

- Loading the page again forgets the language, the volume, the mute and the mode.
- A visitor may not know what "0: Save the log" is for.
- The title says "Keyboard only", and a tap starts the game as well.
- Six real keys held at once on one keyboard, a change of the browser tab, and the quality of the Japanese and Chinese texts were not tested.

## Checks of the starter that changed, because the demo is played with keys alone

- Play by finger and by gamepad is left out of the suites for the game, the layout and the session file. A tap that takes a seat, pauses, continues, mutes and starts again is checked in its place, and a finger on the field moves nobody.
- In the measures of a session, keys alone count as steering and acting.
- `tests/browser.mjs` checks the rules of this game: the states of the china, the marks, the goal of each role, the double count of the last ten seconds, a win of the cat by real keys, and every step of a round of bots against the rules.
- `tests/sitting-browser.mjs` checks four rounds in a row with the change of roles, the count, Soft Landing, the keys T and N, T from the pause, and a hand that presses all the time on the result screen.
- `tests/look-browser.mjs` measures the moment of a break against a usual second.
- `tests/sound-browser.mjs` checks the sounds of the china.

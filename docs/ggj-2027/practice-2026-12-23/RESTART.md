# Restart note: practice day of 23 December 2026

For a reader who has nothing else. Evidence class of everything here: automated demo QA by agents.

| | |
|---|---|
| What this is | A practice run of one jam day with the project's own routines, on a game that is never merged. Theme drawn: "Duality". |
| Game | Lovely Neighbours, id `lovely-neighbours`, folder `lovely-neighbours/`, for two players at one device |
| Branch | `checkpoint/practice-run-lovely-neighbours-2026-12-23`. Local branch name: `lovely-neighbours`, because `scripts/new-game.sh` asks for the slug. Push with `git push origin HEAD:checkpoint/practice-run-lovely-neighbours-2026-12-23` |
| Started from | `main` at `295eed755c503faaaa9363582273160fe33a6661` |
| The day's plan | `docs/ggj-2027/REHEARSAL-2.md`, cut by the lead on 23 December (see `LOG.md`): the plain round, one wave of at most two rows, one cold play, one night of three items, the package, the unzipped file played from its file address by real keys, a fresh clone that passes the full check. Closed on 25 December. |
| Usage rule until 26 December 09:00 UTC | One agent at a time. Reading before each launch. No launch at 75% of the 5-hour window or 80% of the week. The night and the package start only while the week reads below 70%. |

## Done

- Three pitches, checked and ranked: `pitches.md`, `check.md`, models in `models/`. Picked: pitch B.
- Scaffold, names and title. `lovely-neighbours/DESIGN.md` holds the final rules in numbers.

## Unchecked or open

- The scaffold still plays the starter's sample game.
- Its full check fails in `tests/sound-browser.mjs`: the title at 120 px is wider than the space beside the volume line. The size stands in `src/scenes/title-scene.js`.

## Next steps, in this order

1. `gameplay-engineer` builds the round of `DESIGN.md`, section "Rules in numbers", in plain shapes (`/jam-kickoff`, step 3). Exit test: `npm run check` passes.
2. `producer` fills the head and the card "Wave 1" of `lovely-neighbours/WAVES.md`, at most two rows, then the wave.
3. One cold play by `playtester`, then repairs of what stopped it.
4. `/jam-night` with three items, `/jam-ship` as far as the package under `.scratch/`.
5. The table of minutes and readings in `LOG.md`, and `lovely-neighbours/FINDINGS.md` with the texts that could not be followed, go to the lead. Both are kept current after each step.

The name, city, address and timetable of the owner's site and the kind of its screens stand in no file.

The owner's answers are placeholders of the practice lead: the pick, the look, the one strength. They pass no gate.

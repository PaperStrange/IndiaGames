# Restart note: practice day of 23 December 2026

For a reader who has nothing else. Evidence class of everything here: automated demo QA by agents.

| | |
|---|---|
| What this is | A practice run of one jam day with the project's own routines, on a game that is never merged. Theme drawn: "Duality". |
| Game | Lovely Neighbours, id `lovely-neighbours`, folder `lovely-neighbours/`, for two players at one device. "By day you hang out your washing like good neighbours; by night you steal each other's socks." |
| Keys | Player 1: W A S D and Space. Player 2: arrows and Enter. P pause, M mute, the two keys right of 0 volume, L language. |
| Branch | `checkpoint/practice-run-lovely-neighbours-2026-12-23`. Local branch name: `lovely-neighbours`, because `scripts/new-game.sh` asks for the slug. Push with `git push origin HEAD:checkpoint/practice-run-lovely-neighbours-2026-12-23` |
| Started from | `main` at `295eed755c503faaaa9363582273160fe33a6661` |
| Build | In `lovely-neighbours/`: `npm install`, then `npm run build`. The game is the one file `dist/index.html`. |
| Full check | `npm run check`, about 8 minutes. In about 4.5 minutes: `npm test`, `npm run build`, `npm run build:session`, then `node tests/browser.mjs`, `tests/session-browser.mjs`, `tests/look-browser.mjs` and `tests/sound-browser.mjs` side by side. |
| The day's plan | `docs/ggj-2027/REHEARSAL-2.md`, cut by the lead on 23 December (see `LOG.md`). A new session continues from this note on 27 December. |
| Usage rule | One agent at a time. Reading before each launch. No launch at 75% of the 5-hour window. The owner lifted the weekly limit on 23 December. A commit and a push after every step. When a call is refused for the week, a wake-up on 26 December at 09:10 UTC, behind the weekly reset. |
| Routines | The night and the package follow the skills as they stand on `main` at `78ee434` (`git show origin/main:.claude/skills/jam-night/SKILL.md`). |

## Done

- Three pitches, checked and ranked: `pitches.md`, `check.md`, models in `models/`. Picked: pitch B.
- The plain round, built and checked by `gameplay-engineer`.
- Wave 1: the look `slant` by `game-artist`, the sounds by `audio-designer`, the joined game repaired and checked by the lead. The result stands in `lovely-neighbours/WAVES.md`.
- One cold play by `playtester`; its findings and what came of each stand in `LOG.md`. The one defect is repaired and the full check passes.
- The night: three items, all done. The record stands in `lovely-neighbours/WAVES.md`, "Morning record".
- The package of `374c444`: words, independent review, two zips, pictures, clip and the filled sheet, under `.scratch/submission-kit/` (outside git; `LOG.md`, "The package", says how to make it again). The unzipped file plays from its file address, and a fresh clone passes the full check.
- The table of the day beside the first practice run stands in `LOG.md`, the findings F-1 to F-32 in `lovely-neighbours/FINDINGS.md`, the listening list in `LOG.md`.

## Open

- Nobody has played the game or heard it. The six gates in `DESIGN.md` read "not tested".
- One cut proposal waits for the owner's decision (`WAVES.md`, "Cut proposals").
- The Japanese and Chinese texts are drafts.

## Next steps, in this order

1. 27 December, a new session with this note alone: check out the branch, `npm install` in `lovely-neighbours/`, run the full check, open `dist/index.html`. It notes what this note left out and how many minutes passed until the check was green.
2. The owner plays two rounds with a second person, names afterwards what the key did, hears the seven points of the listening list and decides the cut proposal.
3. 28 to 30 December: the second pitch drill on Roots, Waves, and Lost and Found, on the brief that arrives on 27 December. Nobody writes a pitch for these three before it.

The game takes no further change on this branch unless the lead or the owner asks for one.

The name, city, address and timetable of the owner's site and the kind of its screens stand in no file.

The owner's answers are placeholders of the practice lead: the pick, the look, the one strength. They pass no gate.

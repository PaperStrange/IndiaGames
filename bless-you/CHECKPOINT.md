# Checkpoint, 26 December 2026, 17:10 UTC

Written by an agent, the lead of the practice day. The day is finished, and the session rests. No agent, server or browser of this session runs.

## Where the next session starts

- Branch: `checkpoint/practice-run-bless-you-2026-12-26`. It was cut from `main` at `3f4adbe` and stays out of `main`: no pull request exists and none is planned.
- The day's record: `docs/ggj-2027/practice-2026-12-26/DAY.md`. The findings: `bless-you/FINDINGS.md`, F-1 to F-36, and the next number is F-37.
- Everything is pushed except what "Outside git" lists. The remote head after the push of this note is the newest commit of the branch: `git ls-remote origin checkpoint/practice-run-bless-you-2026-12-26`.

## Builds, each by its source commit

| What | Commit | Check that shows it |
|---|---|---|
| The build of gate 4, plain shapes | `682e3f4` | Every suite of `npm run check`, 15:41 UTC |
| The build after the wave | `58ebc9d` | The same, 16:15 UTC |
| The build for the pair | `682c82c` | The same, 16:38 UTC |
| The package 0.1.0 | `e4a2031a89cea92dd30e1a99fc3e479875fce2ae` | `npm run check` inside the packaging, twice, with the same three hashes |

Commits after `e4a2031` change records alone.

## Outside git

| File on this machine | How it comes back |
|---|---|
| Both zips, the manifest and `SHA256SUMS` in `.scratch/kit/submission/bless-you-0.1.0/` | The command below, 6 minutes. The hashes stand in `SUBMISSION.md` |
| `captures/` and `.scratch/kit/round.mp4` | `scripts/capture-play.mjs`, `play` and `round`, with `--player bless-you/tests/turns.mjs`, on the source commit; 1.4 and 1.8 minutes. New pictures of a new round |
| `.scratch/bless-you-clip.mp4` | `scripts/capture-play.mjs clip` on `682e3f4`, 20 seconds |
| Logs and scripts of the two plays, `.scratch/cold/run/`, `.scratch/pair/run/` | Lost with the machine. Their measures stand in `DAY.md` |

```sh
mkdir -p .scratch/browser-files && export TMPDIR="$PWD/.scratch/browser-files"
git fetch origin checkpoint/practice-run-bless-you-2026-12-26
git worktree add --detach .scratch/frozen e4a2031a89cea92dd30e1a99fc3e479875fce2ae
cd .scratch/frozen
scripts/package-submission.sh ./bless-you bless-you ../kit-again
```

## Unchecked

- No person has played, heard or seen the game. Gates 1 to 6 read "not tested".
- A gamepad in a hand, four fingers on one telephone, a page that loses its focus, the drafts in Japanese and Simplified Chinese.
- The three open points of play: how far a sneeze reaches, early hits that the result leaves out, a breath that bursts out by itself. The lessons are drafts in `docs/ggj-2027/practice-2026-12-26/lessons.md`.

## Usage

No weekly stop value is in force, because the owner has named none. The last reading was 53% of the 5-hour window and 17% of the week at 16:58 UTC. The way to read it: "The reading" in `docs/ggj-2027/SWARM.md` with finding F-3.

## Waiting for the owner

- The licence of the game: `LICENSE` holds a stand-in of the lead, option C3.
- The look: Slant is the lead's choice.
- Keep, park or drop: no sheet was made, because nobody has played.

Paused by the owner and still paused: the points under "Paused by the owner" in `CLAUDE.md`.

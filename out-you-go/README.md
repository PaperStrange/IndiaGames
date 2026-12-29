# Out You Go!

A game for two people at one laptop, made from the theme "What home means to you" in a practice run of 48 hours (Practice 6). Two people fight over one warm room in the snow: the one who is alone at the fire gets warm. `DESIGN.md` holds the rule, `WAVES.md` the clock and the waves, and `docs/ggj-2027/practice-6-2026-12-29/` the records of the run.

It is built on the game starter (`templates/game-starter/`), whose `README.md` explains each command, each browser suite and the owner of each file.

The files named above lie in the repository, https://github.com/PaperStrange/IndiaGames. The source zip of the package holds this folder with the program, its tests and its licence.

## Commands

```sh
npm install
npm run dev            # http://127.0.0.1:8200/ with live reload
npm run check:quick    # after every change: unit tests, build and one round by two bots
npm run check          # everything: unit tests, both builds and the six browser suites
npm run build:session  # dist-session/index.html, the file for a session with people
```

## The package

- The command that makes the package, from the repository root: `scripts/package-submission.sh ./out-you-go out-you-go <output-root>`
- The filled sheet with the block "The same package again" stands at the head of the game's branch: `git show origin/checkpoint/practice-run-out-you-go-2026-12-29:out-you-go/SUBMISSION.md`

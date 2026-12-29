# Jam readiness: plan of 22 December 2026

The iteration between 22 December 2026 and rehearsal 2 on Saturday 2 January 2027, with what follows up to Prep Week, which starts on 18 January. The target is the owner's: an award at a Global Game Jam 2027 site, with a new browser game made in 48 hours.

The plan joins four plans written from four angles (the showcase, the clock, the owner's taste, a sceptic who builds least) and two judgements of them, on six maps of the same day. Those working records are on branch `ccr-b5f9f96b-8jmijd`, folder `jam-readiness-2026-12-22/`. Evidence class of all of it: desk work and automated runs by agents. On 22 December no person outside the team had played a game built on the jam starter. The six gates of [`PLAYBOOK.md`](../ggj-2027/PLAYBOOK.md) are the team's best guess at what an entry needs; no record shows that passing them raises the chance of an award.

## From the owner, 22 December 2026

- "Ignore the limit cause I have a full rest, focus on the target: winning the game!"
- Rehearsal 2: "plan as A", option A being Saturday 2 January 2027.
- Rehearsal 3, on 9 and 10 January 2027: "The rehearsal 3 is on the right date."
- Merges: "Yes, merge all ready pull requests from here on."
- The looks: "I would like to pick 2,3,7,8,9 from twelve jam look provided by the subsession named indiaGames look studio." [`LOOK.md`](LOOK.md) holds the pick.
- The jam site is chosen. The files call it "the owner's site".

## Who owns what

This table is the one place that says which session owns which file, in force since 28 December 2026. One writer for each file. A session that needs a change in another session's files asks the lead.

| Session | Owns |
|---|---|
| Lead | The decisions with the owner, the messages to the owner, the board, the final check and the merge of each pull request, the start and the end of every session |
| Routine queue | `CLAUDE.md`, `.claude/`, all of `docs/knowledge/` (an agent of the keeper's role writes the cards of each file), both plans (this file and [the plan of 23 December](../jam-readiness-2026-12-23/PLAN.md)), and `README.md`, `RESEARCH.md`, `PLAYBOOK.md` and `SWARM.md` in `docs/ggj-2027/` |
| Starter workshop | `templates/game-starter/` with the look files in `src/looks/` and their measurements in [`LOOK.md`](LOOK.md), and the scripts `new-game.sh`, `export-development.sh` and `write-build-manifest.py` |
| Rehearsal desk | `REHEARSAL-2.md`, `REHEARSAL-3.md` and `sheets/` in `docs/ggj-2027/`, and the scripts `package-submission.sh`, `capture-play.mjs` and `open-table-files.mjs` |
| Notebook studio: a session that the lead opens when Tom's Notebook has a package, and closed since 28 December, when T3 was done | `game/` on the branch `toms_notebook`, and the packages T1 to T8 |
| A run session: a practice day, a drill, a rehearsal | Its own checkpoint branch or the branch of its game, from its opening task until its report is processed |

## Before rehearsal 2

| Id | Package | Session | Exit test | Waits for | By |
|---|---|---|---|---|---|
| P0 | The two-player repairs of the starter: both dashes at once, the result that holds for 2 seconds and needs a new press, the title that starts from any input, the suite that follows the game clock, an answer to a refused dash, a standing sign for a player who is out | Starter workshop | Each check fails on `main` and passes after; the full suite three times | | 23 December |
| P1 | The people are invited: one message for the owner to copy, in the pair's language; one list of fresh people by label | Rehearsal desk writes, the owner sends | The owner has sent it | | 23 December |
| P2 | The session sheet for gates 1 to 4, one page: agreement first; the pair plays cold; each player writes on a card what stood out and then the theme, before they talk; the third person hears the sentence, says it back, then sees ten silent seconds of the day's game and says what the two do to each other; what the owner does when the game stops (save the log with its key, reload once, then the standby build) | Rehearsal desk | `/pr-review` "ready" | | 27 December |
| P3 | The plan of the day: gate 4 at hour 3, one wave, the pair at hour 8, gate 1 by a call directly after the owner's yes at gate 4; the standby (the last commit that passed, then the sample for two); the limits and the table questions for a pitch | Rehearsal desk | `/pr-review` "ready" | | 27 December |
| P4 | A quick check in stepped time: unit tests, build, one stepped round for two with both action keys in one step, restart, no page error | Starter workshop | Equal scores on three seeds, alone and with five checks at once; its duration measured | P0 | 24 December |
| P5 | The event list and the effects in files of their own: `src/events.js`, `src/feel.js`, the event `refused`, the bot policies as pure functions in `src/`, and one seam through which `src/art.js` reads its inks from a look file | Starter workshop | The suite passes with `tests/browser.mjs` unchanged by a byte; then `refused` enters with its check; a unit test stops on an event with no sound or no effect | P4 | 25 December |
| P6 | A lesson for each player on that player's side, with that player's keys, ended by that player's own action; the title shows the two key groups, and a round for two begins when both have pressed | Starter workshop | Real keys: player 1's action leaves player 2's lesson in place; one press alone starts no round for two | P5 | 26 December |
| P7 | One file that opens by double click, from the ordinary build; the log of a session in memory, saved by the key 0, with a script that prints its measures | Starter workshop | The suite plays the file from its `file://` address; the script prints start, first full round, restart, keys held at once, page errors, frame gaps | P6 | 26 December |
| P8 | The full check: four of its five waits in stepped time, the game's names in `tests/game.mjs` | Starter workshop | The output names the same checks as today; its duration measured | P7 | 27 December |
| P9 | Lines in the routines: the quick check inside a wave, the full check by the lead alone, the files a new game rewrites, the table questions in the pitch step | Routine queue | `/pr-review` "ready" | P8 | 27 December |
| P10 | A quarter of an hour at the owner's laptop with the one file: keys held at once by two pairs of hands, the sound, the name of the browser, the screen read aloud from two metres, the lessons read aloud in the pair's language | The owner, with five steps from the rehearsal desk | The owner's readings, written by the owner | P7 | 28 December |
| P11 | A practice run of the day by agents, in a clone: kickoff from the scaffold, one wave, one cold play, the one file and its log; the game is Same Potato from the pitch drill of 22 December, with its repaired numbers | Rehearsal desk | A table of minutes lost, by cause; the cold-play report | P8 on its branch, P2, P3 | 29 December |
| P12 | At most three repairs from the practice run, then a fresh scaffold that passes the quick and the full check, and one named commit for the day. The starter stays unchanged on 1 January | Starter workshop | Fresh clone, `new-game.sh`, install, both checks | P10, P11 | 31 December |
| P13 | Looks: the study and twelve samples for the owner's pick; then two of the picked looks as files, and a reader that measures a canvas (texts read above 0, text contrast, each player against the ground, different outlines for the two players) | Look studio; the reader by the starter workshop | The reader passes on each look; on 2 January the owner sees the day's game in both looks and answers with a digit; the pair plays a look only if the reader passes on it | P5 | 31 December |
| P14 | One study of games for two at one device: what the waiting or the weaker player does | Routine queue | Cards for the pitch check, from sources read in full | | 29 December |
| P15 | Two tests of a pitch with no code, from the game master's checks in the pitch drill: a potato, thirty coins and a caller; five paper cups and a coin | Rehearsal desk writes half a page; the owner plays with one person from outside the team | The owner's note | | An evening of the owner's choice |
| P16 | Sound levels: volume on the keys minus and equals, a limiter, hits and the end louder than the music | Starter workshop | The owner answers "loud enough" and "which one is you" | P8 | 31 December |

On `main` since 22 December: the texts of P1, P2, P3 and P15 in [`REHEARSAL-2.md`](../ggj-2027/REHEARSAL-2.md) and [`sheets/`](../ggj-2027/sheets/), the owner's pick of P13 in [`LOOK.md`](LOOK.md), and the cards of P14, which are G-16 to G-19 of [`game-design.md`](../knowledge/game-design.md).

```mermaid
flowchart LR
    P0["P0 starter repairs"] --> P4["P4 quick check"] --> P5["P5 events, feel, seam"] --> P6["P6 lessons, start"] --> P7["P7 one file, log"] --> P8["P8 full check"]
    P1["P1 people"] --> day
    P2["P2 sheet"] --> P11
    P3["P3 day"] --> P11
    P7 --> P10["P10 owner's laptop"]
    P8 --> P9["P9 routine lines"]
    P8 --> P11["P11 practice run"]
    P11 --> P12["P12 repairs, named commit"] --> day["2 January"]
    P10 --> P12
    P5 --> P13["P13 two looks"] --> day
    P8 --> P16["P16 sound levels"] --> day
    P14["P14 study"] --> day
    P15["P15 tests with no code"] --> day
```

Two merges of starter work: P0 to P8 by 27 December, P12 with P13 and P16 on 31 December.

When a date is missed, P13 moves behind rehearsal 2, and P16 follows it. P1 to P8, P11 and P12 keep their dates.

On 1 January every session rests and no scheduled task runs, so that the usage window of the account is free when the clock of rehearsal 2 starts.

## The owner's part before 2 January

1. Send the invitation of P1 to three people from outside the team.
2. A quarter of an hour at the laptop (P10), once the one file exists.
3. One evening with a potato and thirty coins (P15), if the owner wishes.
4. The reading on globalgamejam.org and at the owner's site: registration, the timetable, the awards and who decides them, the line on code prepared beforehand, the rule on AI tools, the licence terms, the form fields and the diversifiers of 2027. Proposed last day: 8 January, so that rehearsal 3 can copy the site's hours and table.

## Decisions on the points where the plans disagreed

| Point | Decision | Reason |
|---|---|---|
| Looks in the starter before 2 January | The seam enters with P5. Two picked looks enter on 31 December when P0 to P8 are merged, and they move behind rehearsal 2 when a date is missed | From three metres the look is what a visitor sees, and the owner asked for it. Gates 1 to 4 read no look, so the chain comes before it |
| Files of their own in the starter | `events.js`, `feel.js`, `lessons.js`, `session-log.js`, the bot policies, one look file | Three of the four plans reach `events.js` and `feel.js` from different sides. The practice run counts how often two agents need one file and decides on more |
| The quick check | Stepped time | Equal scores on two games, and independent of the load of the machine |
| Builds | One | The suite then tests the file that people receive |
| The log | In memory, saved by a key | A double click carries no address parameter, and a "no" of the pair leaves nothing behind |
| The booth: return to the title, idle return, demo on the title, full screen | After rehearsal 2 | One pair sits at the table, and the log gives the idle times |
| A machine that takes a free seat | Left out for now | It hides the answer of gate 3. It returns if the owner's site judges from the submission alone |
| The questions after play | "What stood out?", then the theme, on a card for each player before they talk | A spoken answer gives the other player the word, and the theme question colours the memory |
| A fresh scaffold | Passes its check | `/jam-kickoff` runs the check directly after the scaffold |
| The practice run | Eight briefs, no night, as soon as P8 passes on its branch | It waits for no merge, and the days left over are the days for repairs |
| Rule tricks | No code before a theme. One of the three pitches of a kickoff uses one | A sketch built before the theme pulls the pitch towards itself |

## After rehearsal 2

- At most four repairs, each named by a reading that was written before the day, each with a check that fails on the commit the pair played.
- The booth: a way to the title from result and pause, one idle time per game taken from the log, full screen, menus by gamepad, text at the size of the owner's reading at two metres, the game's name on the result screen for the ballot.
- The demo on the title, played by the bot policies. Impact in three strengths. A walk through every event in the browser. A bot table as a command.
- The submission package (`scripts/package-submission.sh`, [`sheets/submission.md`](../ggj-2027/sheets/submission.md)) and the sheet with the questions for gates 5 and 6 ([`sheets/gates-5-and-6.md`](../ggj-2027/sheets/gates-5-and-6.md)), on `main` since 22 December, used on the game of rehearsal 3.
- One night run with one long run, before rehearsal 3.
- The owner's voice and pen in the game, when the owner says yes.
- The minute on stage: sixty seconds on one card, spoken once with a clock in rehearsal 3. The owner's site gives its awards after demos on a large screen, so rehearsal 3 rehearses the demo: two volunteers play one round on a projected screen, and the text is sized for the back of a room.
- The play link: a browser game is submitted to the jam with a link (owner to confirm). The development preview on the project's Pages address is that link, published before the site opens its uploads.
- Rehearsal 3 on 9 and 10 January 2027, as [`REHEARSAL-3.md`](../ggj-2027/REHEARSAL-3.md) outlines it.

## Left out

- A robbery rule in the sample game: the act between two people belongs in the pitch of the day.
- Everything built ahead of a pick: three playable sketches of the rule tricks, fourteen pairs of material and stage, six sound palettes, five display faces, five looks.
- A page that checks the keyboard: the log prints the keys held at once.

## Open with the owner

1. Registration at the owner's site, and two questions to it: who decides the awards and by what, and which 48 hours of the week the owner works.
2. The hour and the language of the pair on 2 January.
3. The answers that `REHEARSAL-2.md` and `REHEARSAL-3.md` ask for with one line of codes each.

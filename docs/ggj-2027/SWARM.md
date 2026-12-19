# The swarm

The swarm is this project's agent team working in waves: several agents at once, each on its own files, between two checks of the whole build. It serves the full cycle of a game, from the theme to the owner's decision to keep the game. [`PLAYBOOK.md`](PLAYBOOK.md) holds the 48 hours of a jam. This file holds the seats of each phase, the wave rules and the usage budget that the playbook and the routines use.

## The cycle

```mermaid
flowchart LR
    idea["Idea<br/>/jam-kickoff"] --> greybox["Grey-box<br/>/jam-kickoff"]
    greybox --> wave["Wave<br/>/jam-wave"]
    wave --> check["Check<br/>/playtest"]
    check --> wave
    wave --> night["Night<br/>/jam-night"]
    night --> wave
    check --> ship["Ship<br/>/jam-ship"]
    ship --> keep["Keep, park or drop<br/>/jam-keep"]
    keep --> learn["Learn<br/>/learn"]
    learn --> idea
```

| Phase | Routine | Seats | The owner's part | Exit test |
|---|---|---|---|---|
| Idea | `/jam-kickoff`, step 1 | `game-designer`, `game-master` | Picks one pitch. | One sentence a stranger understands. One verb. |
| Grey-box | `/jam-kickoff`, steps 2 to 4 | `gameplay-engineer`, `art-director`, `game-designer`, `producer` | Performs the verb, says whether it is worth building on, picks a look stance and names the one strength. | `npm run check` passes. A yes, said out loud. |
| Wave | `/jam-wave` | `producer`, then the seats on the wave card | Plays after each wave. Decides each cut. | The goal of the wave is playable and `npm run check` passes. |
| Check | `/playtest` | `playtester`, `game-master`, the owners of the repairs | Tries the two or three things an agent cannot judge. Watches a real player in silence. | A stranger finishes a round without help. |
| Night | `/jam-night` | `producer`, then one seat per item | Sleeps. Reads the morning record. | Every committed item passed its check. |
| Ship | `/jam-ship` | `writer-localizer`, `independent-reviewer`, `release-integrator` | Uploads, submits, plays the uploaded build, presents. | The uploaded build plays. |
| Keep, park or drop | `/jam-keep` | `playtester`, `producer`, `market-scout`, `game-master`, `game-designer` | Shows the game to five new players. Decides. | The decision in the owner's words, with its date. |
| Learn | `/learn` | `game-master`, `art-director`, `market-scout`, the lead | Says what they liked and disliked. | Each card names the work it changes. |

The exit tests of Idea, Grey-box, Check and Ship lead to the six gates of [`PLAYBOOK.md`](PLAYBOOK.md). The team prepares the build and the questions for a gate, people's play passes it, and the owner writes the result.

## A wave

1. **One writer per file.** The wave card names the files each agent may write, and each file appears once among the rows that run together.
2. **Names go ahead.** A change to the round's state object, the texture names, the sound names passed to `playSound` or the text keys passed to `t` is made by `gameplay-engineer` alone, on a row that runs ahead of the others. That row may add the entries for the new names to `src/art.js`, `src/sounds.js` and `src/locales.js`. It is checked and committed before the other agents of the wave start.
3. **A brief is narrow.** It names the knowledge file to read, the files to write, the one step, the commands to run and the exit test. An agent reports work outside its brief to the lead.
4. **Each agent commits its own step.** It commits and pushes once its check passes (card T-3 in `docs/knowledge/team-craft.md`).
5. **The lead launches together the rows that are free to start.** A row is free once the row named under "Waits for" is committed, and the free rows start in one message. When the reports are in, the lead runs `npm run check` and resolves mismatches between the owners' files.
6. **The owner plays after the wave.** An agent's report counts once the check and the owner's hands agree with it.
7. **A wave holds at most five agents.** The usage reading sets the number, as "Usage budget" describes.

## Tiers

A tier belongs to the task of a brief. One agent can work on different tiers in different waves, and the wave card names the tier of each row.

| Tier | Work | Model the lead passes at launch |
|---|---|---|
| judge | Pitches, the round's state object, rules with a price, look directions, reviews, cut proposals | The session's model |
| build | A named step inside one file with an exit test: a texture, a sound, a set of texts, a scene, a repair | `sonnet` |
| measure | Running checks, bot tables, overflow and contrast numbers, locale completeness, exports into `.scratch/` | `haiku` |

Where the session does not offer a tier's model, the lead passes the next larger model that the session offers. The tiers are a hypothesis. Card T-2 in `docs/knowledge/team-craft.md` holds the one measurement behind them.

## Usage budget

| Figure | Value | Evidence |
|---|---|---|
| One narrow brief, with the lead's calls around it | 5 percentage points of a 5-hour window | Agent model from card T-1: six narrow briefs, run one at a time, took a window from 0% to 27%. The cost of briefs that run together is a hypothesis until the wave records show it. |
| One narrow brief | 1.2 percentage points of the weekly allowance | Agent model from card T-2: the same six briefs moved the weekly figure from 59% to 66%. |
| Stop value of a 5-hour window | 90% | Rule of this file: ten percentage points stay free for the lead's integration and for `/checkpoint`. |
| Last launch in a 5-hour window | Below a reading of 86% | Rule of this file: a brief is budgeted at five percentage points, and the stop value is 90%. |
| Stop value of the week | Named by the owner before each jam, rehearsal or sprint, and recorded at the top of `WAVES.md` | Owner's direction |

- **The reading.** The 5-hour figure and the weekly figure come from the owner's usage display. The lead asks the owner for both before each routine that launches agents, and passes them to the producer. Agents record the figures the owner gives.
- **Wave size.** The number of briefs that fit between the 5-hour reading and 90% at five percentage points each, and under the weekly stop value at 1.2 percentage points each, up to five. At a reading of 60% a wave holds five agents, at 75% three, at 82% one, and from 86% none.
- **Forecast.** Before the opening wave the producer writes how many briefs the week still holds: the room under the weekly stop value divided by 1.2.
- **Records.** Every wave records the readings before and after it in `WAVES.md`. From the third recorded wave of a game, the producer plans with the mean of those records.
- **A session for each game.** A jam or a rehearsal starts in a session opened for that game. A call of a lead that carried the history since 4 December cost about one percentage point of a 5-hour window (agent measurement, 15 December 2026: the usage readings in `with-interest/CHECKPOINT.md` on branch `with-interest`).
- **When launches stop.** From a 5-hour reading of 86%, or once the weekly figure has reached the owner's stop value, new launches end. The lead commits what passes and asks the owner for the time of the reset, and the producer enters that time in `WAVES.md` with the next card. Until the reset the owner plays, films a player, talks to other jammers and writes the day's lessons.

## Hand-offs

| From | To | Carried by |
|---|---|---|
| `game-master` | `game-designer`, the owner | The check of the three pitches against `docs/knowledge/game-design.md`, shown beside the pitches |
| `game-designer` | `producer` | Must, Should, Could and "cut first" in `DESIGN.md` |
| `art-director` | `game-artist` | The look direction in `DESIGN.md`, written after the owner's pick |
| `gameplay-engineer` | `game-artist`, `audio-designer`, `writer-localizer` | The committed names: state object, texture names, sound names, text keys |
| `producer` | The lead | The wave card in `WAVES.md` |
| Each agent of a wave | The lead | The report with its measured values, and the commit of its step |
| `playtester` | `game-master`, the owners of the repairs | The cold-play report |
| `producer` | The owner | The cut proposals in `WAVES.md`, each with its hour and its reason |
| `release-integrator` | The owner | The export, the submission sheet and the statement of AI use |
| `market-scout` | `game-designer` | The market view for the keep-or-drop sheet |
| The owner | Every keeper | Remarks on look, feel and fun, recorded as cards the same day |

## Where the swarm runs

The swarm runs in the Claude Code session that works on this repository. The main session is the lead, and every seat is a subagent defined in `.claude/agents/`. Subagents report to the lead, and the lead speaks with the owner.

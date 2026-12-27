# The swarm

The swarm is this project's agent team working in waves: several agents at once, each on its own files, between two checks of the whole build. It serves the full cycle of a game, from the theme to the owner's decision to keep the game. [`PLAYBOOK.md`](PLAYBOOK.md) holds the 48 hours of a jam. This file holds the seats of each phase, the wave rules and the usage budget that the playbook and the routines use.

One wave of four rows has run, in the practice run by agents of 22 December 2026 ([`REHEARSAL-2.md`](REHEARSAL-2.md), "Measured in the practice run"), and a pitch step with one designer and one check in the practice day of 23 December 2026 (`lovely-neighbours/FINDINGS.md` on branch `checkpoint/practice-run-lovely-neighbours-2026-12-23`). The pitch step with eight seeds, three checks at the same time, a repair and a second verdict has run on three themes in the pitch drill of 26 December 2026 (`docs/ggj-2027/practice-2026-12-26/DRILL.md` on branch `checkpoint/pitch-drill-2-2026-12-26`): 21.7 to 24.3 minutes and 2 to 3 percentage points of the week for each theme, the work of every other session included. On the same date agents ran the whole day of rehearsal 2 without people, from the theme to the package (`docs/ggj-2027/practice-2026-12-26/DAY.md` on branch `checkpoint/practice-run-bless-you-2026-12-26`): the pitch step took 29 minutes, the round for two 36, and the second recorded wave, again of four rows, 29. The rules and figures of this file are hypotheses until the wave records of a rehearsal replace them.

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
| Idea | `/jam-kickoff`, step 1 | `game-designer`, three `game-master` at once with one pitch each, a further `game-master` for the second verdict and beside it three readers who name the theme of each pitch from its rule | Sees every pitch with its state and picks any one of them. | One sentence a stranger understands. One verb. Every number of [`sheets/pitch-table-questions.md`](sheets/pitch-table-questions.md) is filled in. The picked pitch passes the gate of `/jam-kickoff`, or the reason why it is out stands in `DESIGN.md` as the first open point. |
| Grey-box | `/jam-kickoff`, steps 2 to 4 | `gameplay-engineer`, `art-director`, `game-designer`, `producer` | Performs the verb, says whether it is worth building on, picks a look stance and names the one strength. | `npm run check` passes. A yes, said out loud, or 15 minutes without an answer (step 4 of `/jam-kickoff`). |
| Wave | `/jam-wave` | `producer`, then the seats on the wave card | Plays after each wave. Decides each cut. | The goal of the wave is playable, and the lead's `npm run check` passes after the last report. |
| Check | `/playtest` | `playtester`, `game-master`, the owners of the repairs | Tries the two or three things an agent cannot judge. Watches a real player in silence. | A stranger finishes a round without help. |
| Night | `/jam-night` | `producer`, then one seat per item | Sleeps. Reads the morning record. | Every committed item passed its check. |
| Ship | `/jam-ship` | `writer-localizer`, `independent-reviewer`, `release-integrator` | Uploads, submits, plays the uploaded build, presents. | The uploaded build plays. |
| Keep, park or drop | `/jam-keep` | `playtester`, `producer`, `market-scout`, `game-master`, `game-designer` | Shows the game to new players, five by the team's choice. Decides. | The decision in the owner's words, with its date. |
| Learn | `/learn` | `game-master`, `art-director`, `market-scout`, the lead | Says what they liked and disliked. | Each card names the work it changes. |

The exit tests of Idea, Grey-box, Check and Ship lead to the six gates of [`PLAYBOOK.md`](PLAYBOOK.md). The team prepares the build and the questions for a gate, people's play passes it, and the owner writes the result.

## A wave

1. **One writer per file.** The wave card names the files each agent may write, and each file appears once among the rows that run together.
2. **Names go ahead.** A change to the round's state object, the texture names, the events and sound names in `src/events.js` or the text keys passed to `t` is made by `gameplay-engineer` alone, on a row that runs ahead of the others. That row may add the entries for the new names to `src/art.js`, `src/looks/`, `src/sounds.js` and `src/locales.js`. It is checked and committed before the other agents of the wave start.
3. **A brief is narrow.** It names the knowledge file to read, the files to write, the one step, the commands to run and the exit test. An agent reports work outside its brief to the lead.
4. **Each agent commits its own step.** It runs `npm run check:quick` after every change, and it commits and pushes once this check and the command of its row pass ("The checks of a wave" in `/jam-wave`, card T-3 in `docs/knowledge/team-craft.md`). An agent that runs git commands works in a checkout of its own, because a check run in a shared checkout can leave it on a detached head. When a push is rejected because another row arrived earlier, the agent merges the remote branch into its checkout, runs the quick check and pushes again. After each push the lead compares `git ls-remote` with the local head.
5. **The lead launches together the rows that are free to start.** A row is free once the row named under "Waits for" is committed, and the free rows start in one message. The full check belongs to the lead alone: when the reports are in and no agent runs, the lead runs `npm run check` and resolves mismatches between the owners' files. When it fails, `/jam-wave` finds the commit that brought the failure, the role that owns the file repairs it with a new commit, and until then the owner plays the last commit that passed.
6. **The owner plays after the wave.** An agent's report counts once the check and the owner's hands agree with it.
7. **A wave holds at most five agents.** The usage reading sets the number, as "Usage budget" describes.

## Tiers

A tier belongs to the task of a brief. One agent can work on different tiers in different waves, and the wave card names the tier of each row.

| Tier | Work | Model the lead passes at launch |
|---|---|---|
| judge | Pitches, their check and the second verdict, the round's state object, rules with a price, look directions, cut proposals | The session's own model, until the owner has said which weekly figure belongs to the lead's model ("The reading" below). After that, a model that leaves this figure alone, and the session's own model where the owner names it for the row |
| build | A named step inside one file with an exit test: a texture, a sound, a set of texts, a scene, a repair, and the producer's own launch for a wave card, a night list or a morning record | `sonnet` |
| measure | Running checks, bot tables, overflow and contrast numbers, locale completeness, exports into `.scratch/` | `haiku` |

Where the session does not offer a tier's model, the lead passes the next larger model that the session offers. The tiers are a hypothesis, and no measurement compares them. Card T-2 in `docs/knowledge/team-craft.md` holds the one reading taken with the mechanical steps on a smaller model. Once the owner has named the figures, a judge row stays off the lead's model, because the weekly figure of that model blocks the lead once it is used up (agent measurement, 16 December 2026: `with-interest/CHECKPOINT.md` on branch `with-interest`).

A review takes its model and effort from `/pr-review`: `sonnet` at level `records`, and the session's own model at every other level. The lead takes the reading before it.

## Usage budget

| Figure | Value | Evidence |
|---|---|---|
| One narrow brief that runs alone, with the lead's calls around it | 5 percentage points of a 5-hour window | Agent model from card T-1: six narrow briefs, run one at a time, took a window from 0% to 27%. |
| One narrow brief in a wave, with the lead's calls around it | 7 percentage points of a 5-hour window | Agent model from the readings of 16 December 2026 in `with-interest/CHECKPOINT.md` on branch `with-interest`: about nine briefs, several of them resumed for repairs, and the lead's calls took a window from 0% to 61% in 58 minutes. On 20 December 2026 about thirty agents, at most five at a time and each with a clock limit, took a window from 0% to 74% in three and a half hours, about 2.5 percentage points each. On the practice day of 26 December 2026 the 25 briefs of a whole day took a window from 11% to 53%, about 1.7 each (`docs/ggj-2027/practice-2026-12-26/DAY.md` on branch `checkpoint/practice-run-bless-you-2026-12-26`). Its look direction, its wave card and its four rows took the window from 33% to 42%, 1.5 for each of these six briefs (`bless-you/WAVES.md` on the same branch). The budget uses the highest figure until the wave record of rehearsal 2 replaces it. |
| One brief that writes and runs its own models, such as the check of three pitches with the table for Q5 | 11 percentage points of a 5-hour window. The six briefs of the pitch step took 9 to 23 together and are planned at 12 to 23. From a reading of 75% or below, one brief ends under 88% | Agent measurement, 26 December 2026, with the lead's calls and the work of every other session inside. In the pitch drill the six briefs took 23, 17 and 12 points on three themes: 4 to 11 for the designer's seeds and pitches, and 7 to 9 for the three checks together (`docs/ggj-2027/practice-2026-12-26/DRILL.md` on branch `checkpoint/pitch-drill-2-2026-12-26`). On the practice day of the same date they took 9 (`docs/ggj-2027/practice-2026-12-26/DAY.md` on branch `checkpoint/practice-run-bless-you-2026-12-26`). |
| All briefs of one day of a rehearsal | Planned for 2 January 2027: 25, and 24 with a "no" at gate 4, the three readers of the theme included ([`REHEARSAL-2.md`](REHEARSAL-2.md)). Used on the practice days: 25 with a wave of four rows, and 30 with a "no", a second game and no wave. The plan of a day names both counts | Agent measurement on the practice days of 26 and 27 December 2026. On the second day three leads launched 13, 10 and 7 briefs, those included that played in the place of the owner and of the pair. The day went with the week from 29% to 44% and with two 5-hour windows, from 0% to 79% and from 1% to 24%, the work of every other session inside (`docs/ggj-2027/practice-2026-12-27/DAY.md` on branch `checkpoint/practice-run-no-bread-sorry-2026-12-27`). |
| Last launch in a 5-hour window | At a reading of 75% or below | Team rule: "Cost" in `docs/polish-sprint-2026-12-16/PLAN.md`. On 16 December 2026 two agents and the lead's calls took a window from 71% to 84% in eight minutes (`with-interest/CHECKPOINT.md` on branch `with-interest`). |
| Running agents are stopped | At a reading of 88% | Team rule: "Cost" in `docs/polish-sprint-2026-12-16/PLAN.md`. |
| Ceiling of a 5-hour window | 95% | Owner's direction, 14 December 2026, recorded in `with-interest/CHECKPOINT.md` on branch `with-interest`. |
| The weekly figure that blocks the lead | The weekly figure of the lead's model. A second weekly figure counts all models | Agent measurement, 16 December 2026, in the same record: the figure of the lead's model went from 84% to 99% in 58 minutes, and at 100% it blocked the session until its reset on 19 December. |
| One narrow brief in a wave, with the lead's calls around it, on the weekly figure of the lead's model | 1.7 percentage points | Agent model from the readings of 16 December 2026 in `with-interest/CHECKPOINT.md` on branch `with-interest`: about nine briefs, several of them resumed for repairs, and the lead's calls moved that figure from 84% to 99%. On the practice day of 26 December 2026 the field `seven_day` went from 11% to 17% over 25 briefs, about 0.24 each, and the other weekly field stayed at 7%. |
| Stop values of the week | Two values named by the owner before each jam, rehearsal or sprint, one for the weekly figure of the lead's model and one for the weekly figure of all models, and recorded at the top of `WAVES.md`. When the owner has named none by the first launch, no weekly stop value is in force, `WAVES.md` reads "not named by the owner", and the limits of the 5-hour window hold alone. A value counts from the moment it arrives | Team rule, a hypothesis until the owner confirms it. The values come from the owner and are recorded with their date. |

- **The reading.** The lead takes the reading at the start of each routine that launches agents, before every later launch, and when an agent reports: the 5-hour figure, the weekly figure of the lead's model and the weekly figure of all models. Every brief names a clock limit in minutes, and the agent commits what passes and reports when the limit is reached. Where the session offers its own usage events, the lead reads them there: the Claude Code Remote tool `list_events` on its own session id, with the kind `rate_limit_event` and a limit of 100, and the newest event of the page. The tool cuts the page before it filters by kind, so a page can come back without a usage event. The lead then asks for the page before it, with the `first_id` of the answer as `before_id`, until an event appears. While only agents work, the newest event can be 15 minutes old, and the lead's next call brings a new one. The 5-hour figure is `unifiedWindows.five_hour.utilization`, written as a fraction of one. The event names no model. Its weekly figures stand under `unifiedWindows` (`seven_day` and, in some events, `seven_day_overage_included`) and as the `utilization` under `usageScopes`, and an event can lack one of them (agent measurement, 22 December 2026: the usage events of the session that prepared this change). Every figure is a fraction of one and is taken from the newest event of the page that holds it. Before the first launch the lead shows the owner the weekly figures as A and B, each with its value, and gives the text to copy: `The figure of the lead's model is A. Stop at A ____%, B ____%.` The owner can compare both with the usage page of the account. The producer records the answer at the top of `WAVES.md`. The event holds no name for the figures, so until the owner has named one, each figure is recorded under the name of its field, and the highest of them is held against the lower stop value. An answer without a letter or a number leaves the part that it lacks "not named by the owner". Where the session offers no usage events, the lead asks the owner. The lead passes the reading and its time to the producer.
- **Wave size.** The number of briefs that fit between the 5-hour reading, plus five percentage points for the producer's launch, and 88%, at seven percentage points each, up to five, and under both weekly stop values. At a reading of 45% a wave holds five agents, at 50% four, at 60% three, at 70% one. Above 70% the producer writes the card and its rows wait for the reset.
- **Forecast.** Before the opening wave the producer writes how many briefs the week still holds: the room under the stop value of the lead's model divided by 1.7. Without a stop value the room is counted up to 100%, and the forecast says so. The wave records replace this figure, and the forecast for all models starts with the first wave record that holds both weekly readings.
- **Records.** Every wave records the readings before and after it, and the minutes lost by cause (usage, check, push, owner), in `WAVES.md`. From the third recorded wave of a game, the producer plans with the mean of those records.
- **A session for each game.** A jam or a rehearsal starts in a session opened for that game, from `main`, on that day, or for a planned day at the latest on the evening before (the head of `/jam-kickoff`). A session starts by name only the agents that stood on its branch when it was opened, and in the practice run of 22 December 2026 a general agent took the place of `producer`. A call of a lead in a long conversation costs about 2 percentage points of a 5-hour window and about 0.37 percentage points of the weekly figure of the lead's model (agent measurement, recorded under "Usage, measured" in `with-interest/CHECKPOINT.md` on branch `with-interest`).
- **One lead, one chat.** The session that opens a jam or a day of a rehearsal leads it to its end, in the chat in which the owner gave the theme. When its context is full, the harness writes a summary by itself, in about a minute, and the same chat goes on (card T-20 in `docs/knowledge/team-craft.md`). The day is run in a way that this moment costs nothing else:
  - *A file is read in its place.* The lead reads the file of a row when the row begins, and leaves to the agents what the agents work with. `AGENTS.md` and `CLAUDE.md` stand in the context from the start of a session. `AGENTS.md` is read again each time the owner mentions it.
  - *An agent reports in ten lines.* It writes its report into its file and returns at most ten lines: the state, the numbers against their limits, the file, and what needs a decision. Every brief says so.
  - *The note of the day* (`/checkpoint`) is written and pushed after every finished row and after every answer of the owner. After a summary the lead reads the note, the rows of the plan that are left and the routine of the present row, and goes on with the first of the note's next steps.
  - *The reading of the context.* `get_session` of the Claude Code Remote tools, called without an id, returns it under `external_metadata`: `context_usage.used_tokens`, and `autocompact_state.threshold`, the number at which the summary comes. The threshold differs between sessions, so the lead reads its own on the day; in a session that another session had opened it was 367,000 of 400,000 (read on 27 December 2026). The number of used tokens is renewed between two turns, so the lead takes the reading at the start of a turn. A long turn ends above it, by 33,000 to 43,000 tokens in the records of the leads of both practice days, which the project's lead read on the same day. The lead takes this reading ahead of each row that must not pause: at a rehearsal the owner's files and the hour of the pair (6:45 and 7:45 in the plan of 2 January 2027), at the jam an upload and the demo. From 107,000 below the threshold on, which is 260,000 where the threshold is 367,000, the lead pushes the note first, starts no brief until that row is over, and tells the owner that one answer can take a minute longer. At every other hour the work goes on at any reading, and the summary comes when it comes.
  - *A wait ends by the clock.* For the end of every wait for the owner, and for five minutes after the clock limit of every agent, the lead sets a message to itself with `send_later` and ends its turn. When the answer or the report comes first, the lead removes the message with `delete_trigger`.
  - *A new session* takes over only when the lead has given no answer for ten minutes. The owner opens nothing and writes one line into the chat of the project's lead, whose link stands in the message of the day. The project's lead opens the new session from the branch that holds the newest `CHECKPOINT.md`: the branch of the game, after a "no" at gate 4 that of the second game, and before the pick `checkpoint/kickoff-<theme>-<YYYY-MM-DD>`. After `git fetch origin`, `git for-each-ref --sort=-committerdate --count=5 refs/remotes/origin` lists the branches with the newest commits. The new session reads the note and goes on, and the owner receives its link.
- **When launches stop.** Above a 5-hour reading of 75%, or once either weekly figure has reached the owner's stop value for it, new launches end. At a reading of 88% the lead stops the agents that still run and saves their rows. The lead takes the time of the reset from the reading or from the owner, and the producer enters that time in `WAVES.md` with the next card. Until the reset the owner plays, films a player who has agreed to it, talks to other jammers and writes the day's lessons.
- **A stop saves every row.** A cloud session can lose its machine while it waits, and then the pushed commits are all that is left. Steps 2 and 3 of `/checkpoint` say what happens to a package and how the note names each commit. For each stopped row the lead goes to the checkout of that row and pushes its state to a branch of its own:

  ```sh
  git switch -c checkpoint/<slug>-wave-<number>-row-<number>-<YYYY-MM-DD>
  git add -A && git commit -m "Save the stopped row <number> of wave <number>"
  git push origin HEAD
  ```

  The game's branch receives steps that passed, and nothing else. The "Result" line of the wave card names the saved branch and where the row stopped. A row whose checkout holds no change needs no branch. After the reset the lead resumes the agent with a message to its id. In a new session, a new agent of the same role starts from the saved branch (`git worktree add --detach .scratch/<name> origin/<saved branch>`, then `npm install` in the game's folder). Either one pushes its further commits with `git push origin HEAD:<saved branch>`. Once the commands of the row pass, the agent makes the finished row one commit on the game's branch, and runs `npm run check:quick` in the game's folder between the merge and the commit:

  ```sh
  git fetch origin <slug> <saved branch>
  git switch --detach origin/<slug>
  git merge --squash origin/<saved branch>
  git commit -m "<what the row does>"
  git push origin HEAD:<slug>
  ```

## Hand-offs

| From | To | Carried by |
|---|---|---|
| `game-designer` | `game-master` | `pitches.md` with the rule of each pitch in numbers, N1 to N3 and the answers of the sheet |
| Three `game-master`, one for each pitch | `game-designer` | A check file each, with the changes for the pitch and the tables measured with the changes in force |
| A further `game-master` | The owner | `verdict.md` on the repaired pitches. The lead shows every pitch with its state: it passes, or it is out with the reason in one line |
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

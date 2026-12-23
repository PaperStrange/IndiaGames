# Findings of the practice day

Places where a routine, a role or a sheet could not be followed as written, or did not fit. For the rehearsal desk and the routine queue. File and line stand for `main` at `295eed755c503faaaa9363582273160fe33a6661`. The practice lead changed none of these files. Evidence class: agent work on 23 December 2026. New entries go to the end of their section.

## The pitch sheet, `docs/ggj-2027/sheets/pitch-table-questions.md`

| Id | Line | What stood in the way | Done in its place | Wording that would have worked |
|---|---|---|---|---|
| F-1 | 28, the pass rule of Q5 | All three pitches passed as written, although a player who presses by the clock wins in two of them: a lunge every 1.2 s in Lovely Neighbours (74.5% against Act), a clap every 0.6 s in Slow Clap (72%). Agent models, 200 and 100 seeds. | The game master ran this plan as an extra row, repaired one pitch and called the other one weak. | "The pitch passes only when Act pressed at the interval of each pause, protection or growth time in the rules also wins no more rounds against Act than Act wins against itself." |
| F-2 | 28, "Act" is "the best plan that a person could follow" | No table can show that a plan is the best one. A plan that looks ten steps ahead beat the designer's Act 98.3 to 1.7 in Get Off My Floor. | The game master took the best plan found and named it. | "The game master writes a second Act that looks further ahead and takes the stronger of the two." |
| F-3 | 28, "Wait" is "the stronger of two plans" | It leaves open against whom, and how often a waiting player may answer. | One press for each press of the rival; the stronger plan against Act. | "one press for each press of the rival; the stronger plan is the one that wins more rounds against Act" |
| F-4 | 28, "the last part of the round" | No length. | 15 s for two pitches, 20 s for the third, which is one day and night of its clock. | "the last 15 to 20 seconds" |
| F-5 | 28, the table | No number of rounds. | 60 to 400 seeds, named beside each table. With 60 seeds a value near 50% carries an error of about 13 points. | "at least 200 rounds for each cell" |
| F-6 | 26, Q6 "in the worst case of each player" | No rhythm of the presses. | Both rhythms, where they differ. | "at the rhythm of Act and at 7.5 presses a second" |

## The routines, `.claude/skills/`

| Id | File and line | What stood in the way | Done in its place | Wording that would have worked |
|---|---|---|---|---|
| F-7 | `jam-kickoff/SKILL.md` 12 | The step names the four pitch questions and leaves out the five limits and the six table questions, which the plan of the day asks for. | Both went into the brief of the designer and of the game master. | "For two players at one device each pitch keeps the five limits and answers the six questions of `docs/ggj-2027/sheets/pitch-table-questions.md`, and `game-master` fills the table for Q5." |
| F-8 | `jam-kickoff/SKILL.md` 16 and `scripts/new-game.sh` 28 | The script runs only on a branch named exactly like the slug. The brief of the day named another branch. | A local branch `lovely-neighbours`, pushed to the checkpoint branch by its full name. | "When the remote branch has another name, create the local branch `<slug>` and push it with `git push origin <slug>:<branch>`." |
| F-9 | `jam-kickoff/SKILL.md` 17 and 20, `scripts/new-game.sh` 61 | The text runs `npm install` ahead of the new package name, so `package-lock.json` keeps the old one. | The name first, then `npm install` again, then the first commit. | "Change the name in `package.json`, then run `npm install`, then commit both files." |
| F-10 | `jam-kickoff/SKILL.md` 21 | `art-director` prepares three stances, while `docs/ggj-2027/REHEARSAL-2.md` 38 shows the owner the two prepared looks and its line 68 counts no brief for an art director. | The prepared looks of the starter, no art director in this step. | "Where the plan of the day names prepared looks, they take the place of the three stances." |
| F-11 | `jam-wave/SKILL.md` 16, 17 and 18 | Every git command names `origin <slug>`. Not reached yet; read ahead of the wave. | Each brief will name the checkpoint branch. | "`<branch>` is the remote branch of the game: `<slug>`, unless the brief of the day names another one." |

## The swarm, `docs/ggj-2027/SWARM.md`

| Id | Line | What stood in the way | Done in its place | Wording that would have worked |
|---|---|---|---|---|
| F-12 | 5 | "No wave and no routine of this file has run in a session." A wave ran on 22 December and the pitch step on 23 December. | None needed. | "`/jam-kickoff` step 1 and one wave have run; the table in `REHEARSAL-2.md` holds their minutes." |
| F-13 | 52, tier judge | "A model that leaves the lead's weekly allowance alone": the usage event holds weekly figures with no model name, so no such model can be named. | Judge rows ran on the session's own model. Carrying decisions into `DESIGN.md` ran on `sonnet` in 46 seconds. | "Judge rows take the session's own model while the usage event names no model." |
| F-14 | 65 | 7 points for one brief. With the first two judge briefs, one after the other, the window went from 11% to 41% and from 41% to 71%. The other sessions' work is in these figures, and no reading separates it. | No large brief was started above 70%. | "A brief that writes and runs its own models is planned at up to 30 points while other sessions run" (upper bound from two briefs). |

## The roles and the starter

| Id | File and line | What stood in the way | Done in its place | Wording that would have worked |
|---|---|---|---|---|
| F-15 | `.claude/agents/game-master.md` 34 | The report asks for the check, cards, a study item and a question, more than a short report holds. | They stand in `check.md`. | "The report gives the verdicts and names the file; cards, study item and question stand there." |
| F-17 | `templates/game-starter/README.md` 56 | "A new game keeps both as they are" for `tests/look-browser.mjs`: the file reads `isIn` of a player and waits `roundSeconds + 1` for the result, and both belong to the sample game. | The engineer changed what it reads of the round; the limits stayed. | "A new game keeps the limits and adapts what `tests/look-browser.mjs` reads of the round", or `tests/game.mjs` carries both facts. |
| F-18 | `templates/game-starter/src/looks/plain.js`, the text role `gain` | The role has no plate. "+2" above a "2" written on the lawn had a contrast of 1.00 to 1. | The engineer gave the role a plate. | A plate for `gain` in every look of the starter. |
| F-20 | `templates/game-starter/src/look.js`, `grounds.play` | A look learns `isDay`-like facts of the game and gets no sign of a state that a rule has shortly before a change. The artist's file has to work it out from `src/tuning.js`. | The look file reads the tuning. | "`src/scenes/play-scene.js` passes every state of the round that the ground shows, each by name." |
| F-21 | `templates/game-starter/WAVES.md`, the five rows of "Wave 1" | The exit test names `npm run check` for every row. | `npm run check:quick` inside a row and the full check by the lead after the wave. | "`npm run check:quick` passes and the player can now" (pull request 70 changes these rows). |
| F-22 | `.claude/agents/producer.md` 23 | The clock line takes the row from the schedule of the playbook, while a rehearsal has a table of the day of its own. | Both rows stand in the clock line. | "the row of the day's own table where it has one, otherwise of the playbook's schedule, scaled" |
| F-23 | `.claude/agents/producer.md` 21 | An exit test is "a command and an observation". No agent can observe what a player hears. | "the hearing is open until a person listens" stands in the row. | "For a sound the observation names what a person has to listen for, and it stays open." |
| F-24 | `templates/game-starter/README.md` 31, `npm run check:look` | One run takes about 3 minutes, and it is the check to run after every change to a look. The artist's row lost 9 of 16 minutes to it. | The full run, several times. | A short form for work inside a row: one language, the title and one round. The full form at the end of the row. |
| F-19 | `docs/ggj-2027/SWARM.md` 52 to 54 | No tier stands for the producer's own launch. | `sonnet`. | "The producer's card is a build row." |
| F-16 | `templates/game-starter/src/scenes/title-scene.js` 31, `scripts/new-game.sh` 41 | The title has a fixed size of 120 px. "LOVELY NEIGHBOURS", 17 characters, reaches under the volume line, and a fresh scaffold fails its full check in `tests/sound-browser.mjs` after 3 min 13 s. | The engineer gave this game a smaller title. | A title that fits its width by itself, or in the script's list: "a long title needs a smaller size in `src/scenes/title-scene.js`". |

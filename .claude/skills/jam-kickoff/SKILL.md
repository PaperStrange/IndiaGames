---
name: jam-kickoff
description: Start a new game from a theme or brief. Eight seeds and three checked pitches, the owner picks one, the game is scaffolded from the game starter on its own branch, and the team builds it to a first playable. Use when the owner gives a jam or rehearsal theme, says "kickoff", or asks to start a new game.
---

# Jam kickoff

Input: the theme or brief, and optionally a time budget such as "4 hour rehearsal". When no theme was given, ask the owner for one. For a rehearsal, the owner may ask for a draw from the practice list in `docs/ggj-2027/README.md`. For the jam, ask the owner whether the site's first hour has begun, and for the hour when the uploads open and the hour when the demos start. Before the first hour the routine does no work on the theme (rule 13 of `docs/ggj-2027/PLAYBOOK.md`). Write the three clock times into the git-ignored file `.scratch/site-hours.md` and into no other file.

You are the lead. The lead of a jam or a rehearsal is a session opened from `main` on that day, because a session starts by name only the agents that stood on its branch when it was opened. In an older session, tell the owner to open a new one from `main` and to give the theme there.

Read `AGENTS.md`, `CLAUDE.md`, `docs/ggj-2027/PLAYBOOK.md`, `docs/ggj-2027/SWARM.md`, `docs/ggj-2027/RESEARCH.md`, `docs/ggj-2027/sheets/pitch-table-questions.md` and, for a rehearsal, its plan (`docs/ggj-2027/REHEARSAL-<number>.md`) before the first step, and keep the playbook's schedule. Before the first launch, take the usage reading ("The reading" in `docs/ggj-2027/SWARM.md`) and ask the owner for the two weekly stop values of this jam, rehearsal or sprint. When none is named by then, the row "Stop values of the week" of the same file says what counts, and the launch does not wait. A new game follows the project's standing rules: one game per branch, original designs only, three languages before anything is released, evidence classes labelled, and the Naming table in `CLAUDE.md`.

1. **Pitch: eight seeds and three checked pitches within 45 minutes of the theme, then the owner's pick within 10 minutes.** The four rows run one after the other. Their files stand in one folder, `.scratch/kickoff-<theme>/`. `<theme>` is the theme in kebab-case, such as `too-many`, in every path and every branch name. Each brief names the folder, its row of this table with the clock limit, the theme and the time budget of the game, and it says that the output of every run goes into a file in the folder for models whose name ends in `.txt`, because git leaves out `*.log`. In the pitch drill of 26 December 2026 the four rows took 21.7 to 24.3 minutes on each of three themes, and 29 minutes on the practice day of the same date.

   | | Who | What the brief asks for | Minutes |
   |---|---|---|---|
   | a | `game-designer` | `seeds.md` with the theme's meanings and eight seeds of two lines; `pitches.md` with three of the seeds as pitches, each with the numbers N1 to N3, the answers to Q1 to Q8 and the act for E2 from `docs/ggj-2027/sheets/pitch-table-questions.md`, and a recommendation | 16 |
   | b | Three `game-master`, launched in one message, one for each pitch. Where the reading holds fewer than three launches ("Wave size" in `docs/ggj-2027/SWARM.md`), they run one after the other, each after a reading of its own, and the step lasts longer by their minutes | `check-<number of the pitch>.md`, with its models under `models/check-<number>/`: every limit, number and answer checked, the table for Q5, E1 and E2 filled in from a model of its own, every place named where the model decides something that the text leaves open, with the value it takes, and the changes that repair the pitch, with the tables measured again after the changes. At the jam also which of the announced diversifiers the pitch meets with no extra work, once the owner has pasted the list (`docs/ggj-2027/sheets/submission.md`, "The diversifiers"). New cards are proposed in this file, and `docs/knowledge/` stays as it is | 12 |
   | c | The designer of row a, resumed with a message to its id | One repair: `pitches.md` as a final text with the changes of the three check files in its rules, its numbers and its answers, a line of the rule for each open place that a check file names, and the tables that belong to the changed rules | 6 |
   | d | A further `game-master`, newly launched | `verdict.md`: one of the words "strong", "repairable" and "weak" for each pitch, with the reason and the order of the three. The brief names `pitches.md` as the one file of the folder to open, and the brief itself holds no result of row b | 5 |

   **Saved after each row.** The folder stands outside git, and the game's branch exists only after the pick. After row a you save the folder on a branch of its own, from the top folder of your checkout:

   ```sh
   git fetch origin main
   git worktree add --no-track -b checkpoint/kickoff-<theme>-<YYYY-MM-DD> .scratch/kickoff-save origin/main
   cp -r .scratch/kickoff-<theme>/. .scratch/kickoff-save/kickoff-<theme>/
   git -C .scratch/kickoff-save add -A
   git -C .scratch/kickoff-save commit -m "Save the pitch step on <theme>"
   git -C .scratch/kickoff-save push -u origin HEAD
   ```

   After rows b, c and d you run the last four commands again. On a new machine you bring the saved files back before the next row, and the last four commands save from there:

   ```sh
   git fetch origin checkpoint/kickoff-<theme>-<YYYY-MM-DD>
   git worktree add -b checkpoint/kickoff-<theme>-<YYYY-MM-DD> .scratch/kickoff-save origin/checkpoint/kickoff-<theme>-<YYYY-MM-DD>
   cp -r .scratch/kickoff-save/kickoff-<theme> .scratch/
   ```

   The branch stays out of `main`. Once step 2 has pushed the same files to the game's branch, remove the checkout with `git worktree remove .scratch/kickoff-save`.

   **Who plays.** For rehearsal 2 all three pitches are for two people at one device. In the jam and in every other kickoff two of the three are, and the third is free: one person, or a group that hands one device around. One pitch of the three uses one of the owner's rule tricks (`docs/knowledge/play-notes.md`), and another one starts from outside what the owner has asked for. A pitch for two keeps the five limits of the sheet. The free pitch keeps limits 3 and 5, and a number or a question without meaning for it reads "does not apply", with the reason. The brief of row a says all of this, and the briefs of rows b and d say which pitch is the free one.

   **How the sheet reads for the free pitch.** The sheet is written for two people. The model of the designer, the check, the final text and the second verdict of the free pitch use the reading of its column, and the briefs of all four rows point to this table. A line of the sheet that stands in no row here is read as it is written.

   | Of the sheet | One person | A group of n people who hand one device around |
   |---|---|---|
   | A round won | The pitch names one result, such as points, and what a good round is, as a number of this result, such as 50 slices. Where a good round means more than the best earlier round, the model takes the middle result of "Act" as this number. A plan wins a round when its result is better than that of the other plan in the same round: the same chance events of the world, other errors of the hand. A cell holds the rounds won and the rounds lost, of 200 | One seat plays the row and the others the column, and the seat moves on each round. A cell holds the share of the row seat and the mean share of a column seat, of at least 1000 rounds. An even share is 100 ÷ n |
   | "Wait" | The stronger of two plans: never presses, and answers each act of the danger with one press. Both steer for every gain that comes without a press | The stronger of two plans: never presses, and takes the smallest safe turn before handing on |
   | "Stay behind" | "Late": as little as possible until the last 15 seconds, then "Act" | As little as possible until the last full circle, one turn of every person, then "Act". The pitch names n and gives the circle in seconds, by the middle round of "Act" |
   | "By the clock" | A time with a spread has a row for its shortest, its middle and its longest value. A beat has a row of its own: presses on the beat with closed eyes | The same rows as for one person |
   | N1 and condition 1 | "Act" wins at least 15 points more rounds against "Wait" than it loses | One "Act" among "Wait" has a share at least 15 points above that of one "Wait" among "Act" |
   | Condition 2 | "Wait" reaches a good round in at least 10 points fewer rounds than "Act" | As for two: a group that waits has a winner in at least 10 points fewer rounds than a group that acts |
   | Conditions 3 and 4 | The row wins less than 15 points more rounds against "Act" than it loses, the margin that the sheet takes for a lead inside one cell of 200 rounds | The row seat among "Act" has a share less than 10 points above that of a seat when all play "Act" |
   | E1 | Each plan alone, 100 rounds, and a person who presses nothing. Passed when every round ends at its clock or earlier with a result. Limit 3 is measured with the plan that ends the round as early as the rule allows | The seats alternate between the two plans of the pair |
   | E2 | The rival is the best earlier round where the pitch shows one; elsewhere it reads "does not apply" | The presses of everybody except the leader are left out |
   | Q2, Q6 and Q8 | In Q2 and Q8 the danger takes the place of the other player | Q6 also gives the longest wait of a person for the device, in seconds. It has no limit yet and is shown with its number |

   **What each pitch answers**: the three product questions as hypotheses, and the four pitch questions from `docs/ggj-2027/RESEARCH.md` (the sentence a booth visitor hears, what a bystander sees in ten seconds, the meaning of the theme in the rule, who plays). The one sentence and the theme as the rule are gates 1 and 2 of the playbook, held as drafts until people from outside the team have been asked.

   **Open cells.** When a cell of the table for Q5 or of E1 reads "not measured" after row c, you resume the designer before row d starts. The designer runs the game master's model for these cells alone and enters their values. On 26 December 2026 this took two minutes for two pitches. A pitch whose cell is still open at minute 45 is out, with that cell as its reason.

   **What goes back.** When a pitch still breaks one of its limits, misses a condition of Q5 or fails E1 after row c, the designer changes it once more with the tables measured again, and a further newly launched `game-master` reads it as in row d. This happens when both end by minute 45; the table plans 11 minutes for them. At minute 45 every pitch goes to the owner in the state it has. A pitch that fails E2 is shown with its number, and a question that leaves a pitch in doubt is named beside that pitch.

   **The gate** says whether a rule can be built as written. A pitch passes when its final text shows all of this:

   - the limits that count for it are kept;
   - the four conditions of Q5 are met and E1 is passed, with every cell measured. Where a condition or a check has no meaning for the free pitch, its reason stands in its place;
   - the second verdict reads "strong" or "repairable".

   Every other pitch is out, with its reason in one line. A measured condition outweighs a word: a pitch that misses one is out under any word. "Weak", like "strong", is untested against awards and against people (row "What the game master's words decide" in `docs/jam-readiness-2026-12-23/PLAN.md`).

   **When no pitch passes,** one new pitch is tried once, while the 5-hour reading stands at 75% or below: the designer works out one of the five other seeds, and rows b to d run for this pitch alone. When it is out as well, or at minute 75 after the theme, the owner picks among all pitches with their reasons. Above 75% the owner picks among them at once.

   **The owner picks.** Show the owner the eight seeds and every pitch, with its one sentence, its numbers, its answers and its state: it passes, or it is out with the reason. The owner picks any of them, and the pick is final. The order of the pitches is the game master's advice, and each place in it comes with its reason in one line: on the practice day of 26 December 2026 all six words of rows b and d were "repairable", and only the reasons told the pitches apart. When the word of row b, which rests on a model, and the word of row d, which rests on a reading, lie on different sides of the gate, show both with their reasons. When the owner prefers one of the five other seeds, the designer works it out as a pitch, rows b to d run for this pitch alone, and the owner sees it with its state.

   - **A picked pitch that is out** takes its reason into `DESIGN.md` as the first open point, unless the measured change of the next line is kept and removes the reason.
   - **A change that the second verdict names** for the picked pitch is entered by the designer and measured with the game master's model before the scaffold of step 2. Tell the owner at the pick that this measurement is still to come. The verdict names the number that the change is to improve, and the measurement gives this number before and after the change. The change is kept when the pitch still meets every part of the gate that it met before and this number is better by more than chance moves it. For a share of rounds won that is 10 points between two cells of 200 rounds, as the pitch sheet says, and for another number it is the step that the verdict names. In every other case the rule stays as the owner picked it, and the change goes into `DESIGN.md` as an open point with both numbers. On 26 December 2026 a longer protection was named against a chain of small hits, and the chain won 54.5% of rounds before the change and 67.0% after it.
   - **Everything else that the second verdict names** beside the picked pitch goes into `DESIGN.md` as open points for the engineer.
   - **The pitch ranked next** is built after a "no" at gate 4. When a pitch that passes is left beside the picked one, the owner names the one ranked next with the pick. When every pitch that is left is out, it is the one with the shortest list of open points, and the designer repairs it while the engineer builds the first.
   - **When the owner cannot be reached,** the scaffold starts 15 minutes after the pitches were sent, on the pitch in first place, where every pitch that passes stands ahead of the ones that are out. A change that the second verdict names for it is measured during these 15 minutes. You choose the game id and tell the owner. Where the owner would name the pitch ranked next, the second pitch in the order counts. The owner's answer replaces all of this at any time before gate 4.
   - **The cards** that the check files propose enter `docs/knowledge/game-design.md` after the pick, through `/learn`.
2. **Branch and scaffold.** Agree the game id with the owner (kebab-case). The game lives on its own branch named after the game, in a folder named by the game id. A session that is limited to an assigned branch asks the owner for permission to create the game branch and the branch of "Saved after each row" before the first launch of step 1, so that the scaffold can start without a further answer. Until the answer comes, the files of the pitch step are saved in a folder on the assigned branch. Where the remote branch has to carry another name, such as a checkpoint branch of a practice day, the local branch is still named `<slug>`, because `scripts/new-game.sh` runs only there, and it is pushed with `git push origin <slug>:<remote branch>`. In step 3 the name of the remote branch takes the place of `<slug>` in `git pull --ff-only origin <slug>`. Then:

   ```sh
   scripts/new-game.sh <slug>
   cd <slug> && npm install && npm run check
   ```

   The script prints places to edit by hand, and step 3 holds the table of the files that a new game rewrites. In this step edit the names: the package name, the page title and the `aria-label` in `index.html`, and the `title` text in `src/locales.js`. Then run `npm install` again, which writes the new name into `package-lock.json`, and `npm run check:quick`. Have `game-designer` fill `<slug>/DESIGN.md`: product questions, verb, Must / Should / Could, cut first. The brief also names the longer checks of the cards G-21, G-23 and G-24 for the picked pitch: the window of a call in seconds, the round in seconds with the cases that a room meets, and each danger with what the call gives the called player and what it tells the rival. On the practice day of 26 December 2026 each of the three changed the design record. The seeds, the pitches, the check and the second verdict go into `docs/ggj-2027/` for a rehearsal, or into `<slug>/DESIGN.md` for the jam. Commit all of it, the lock file included, push, and confirm the remote commit, so that every later checkout holds the scaffold and the brief.
3. **Grey-box the verb.** Launch `gameplay-engineer` to replace the sample game with the chosen verb, drawn with plain shapes. It works in a checkout of its own, with a brief as step 4 of `/jam-wave` describes it. The brief names the files that a new game rewrites:

   | File | What the new game puts there |
   |---|---|
   | `src/rules.js`, `src/tuning.js`, `tests/rules.test.mjs` | The rules of a round and their numbers |
   | `src/scenes/play-scene.js` | What is on the field, and what the players do to it |
   | `src/controls.js`, `src/modes.js` | The keys and touch areas, and `OFFERED_MODES` with the players the pitch names |
   | `src/events.js` | What happens in the game, each event with its sound and its effects |
   | `src/lessons.js`, `tests/lessons.test.mjs` | What each player is taught during a round, in which order |
   | `src/bots.js`, `tests/bots.test.mjs` | How a bot plays each player |
   | `tests/game.mjs` | The keys, names, textures, sounds and bots by which every browser check knows the game |
   | `tests/browser.mjs` | The sample's checks, without the parts for what this game does not have |

   The engineer also adds the entries that the build needs to `src/art.js`, to every look file in `src/looks/`, to `src/sounds.js` and to `src/locales.js`, and their owners work them out in the wave. A verb far from the sample's reaches further: the practice game of 22 December 2026 also changed `src/feel.js`, `src/look.js`, `src/main.js`, the title and result scenes, `tests/play.mjs`, `tests/quick.mjs` and the unit tests of the events, the languages and the looks. The scene chain title → play → pause → over → restart stays, and a sentence on the title that explains the game stays inside the `__SESSION_BUILD__` condition of `src/scenes/title-scene.js`. What wins shows in every build, the session build included: a line such as "Fewest germs wins!", under a text key of its own, stands on the title outside that condition, and during the round the counter marks who leads. This line is the one exception to the starter's rule that explaining sentences stay inside. It holds no word that the owner accepts for the theme, and it differs from the one sentence, because gates 1 and 2 ask for these. On 26 December 2026 an agent that played the session build cold ended its first round in a draw and did not know what wins. The engineer runs `npm run check:quick` after every change, where two bots play a full round of the new rules, and commits and pushes each step that passes.

   In the same message launch `art-director` for three look stances as live samples on one page under `.scratch/`, and `producer` with the start of the clock (at a rehearsal the time the theme was given; at the jam the site's first hour, which the producer writes as "jam"), the time budget, the reading and the weekly stop values to fill the head of `<slug>/WAVES.md`. Where the plan of the day names prepared looks of the starter, as `docs/ggj-2027/REHEARSAL-2.md` does, they take the place of the three stances.

   Exit test: with all reports in and no agent running, you bring your checkout to the remote head with `git pull --ff-only origin <slug>` and run `npm run check`, and it passes.
4. **Owner plays.** After the full check passes, give the owner a playable link (in a cloud session, a private page published from `dist/`; on the owner's machine, `npm run preview`) and one question: is this verb worth building on? Once the owner has played a full round from start to restart, the owner writes the hour in the row of gate 4 in `DESIGN.md`. A "no" returns the work to step 3 with the pitch ranked next, or with a changed verb of this pitch where the owner prefers that. With a "yes", give the owner the page of the three look stances the same way as the build (in a cloud session, a private page; on the owner's machine, the file), or the game in each prepared look of the day (`?look=<look id>` in the address). The owner picks a stance and names the one strength of the entry: look, sound, design or use of the theme. `art-director` writes the look direction in `DESIGN.md`, and `game-designer` enters the one strength in the brief.

   **When the owner does not answer,** the wave of step 5 starts 15 minutes after you sent the link. Where the plan of the day names an hour for gate 4, the 15 minutes count from that hour at the earliest. The row of gate 4 then reads "not tested". During these minutes you take the look and `art-director` writes its direction. The look is the stance that `art-director` puts in first place, or, among the prepared looks that pass the look check, the one that stands first in the plan of the day, and in `LOOKS` of `src/looks/index.js` where the plan gives no order. `plain` counts as no prepared look and is taken when no other one passes, so on 2 January 2027 this is `slant` before `house-lights`. After a "yes" the same choice holds when the owner names no look within 15 minutes of seeing the looks. The one strength stays open. The owner's answer counts at any hour. After a late "no" no further agent starts, the running ones stop with their rows saved ("A stop saves every row" in `docs/ggj-2027/SWARM.md`), and the work returns to step 3 as above.
5. **Parallel build.** With the verb approved, or after the 15 minutes of step 4, and with the look direction committed, run `/jam-wave <slug>`. Wave 1 holds, each agent on its own files: `gameplay-engineer` (the remaining Must items in `src/rules.js`, `src/scenes/`, `src/modes.js`, `src/controls.js`, `src/events.js`, `src/feel.js`, `src/lessons.js`, `src/bots.js` and `tests/`), `game-artist` (`src/looks/` and `src/art.js`), `audio-designer` (`src/sounds.js`), `writer-localizer` (`src/locales.js`) and `game-designer` (`src/tuning.js`). Each row carries an exit test with the command that "The checks of a wave" in `/jam-wave` gives for it. The routine launches the wave, integrates it, commits on the game's branch, pushes and confirms the remote commit.
6. Continue with `/playtest <slug>`, and with `/jam-wave <slug>` for each further block of parallel build.

After each step, tell the owner what exists now, how to play it, and what you need from them. Agent play is automated demo QA. Whether the game is fun is judged by the owner's hands and by real players.

# Rehearsal 2

| | |
|---|---|
| Date | Saturday 2 January 2027 (owner's direction, 22 December 2026: "plan as A", option A being this date) |
| Purpose | A game a stranger finishes without help. It is the project's first session with people that counts for the gates, and it tests gates 1 to 4 of the section "Six gates" in [`PLAYBOOK.md`](PLAYBOOK.md). |
| Game | New, for two players at one device, made on the day from a practice theme |
| Theme | Drawn when the clock starts |
| Starter of the day | `79aa0ff15af1b4f837cd076d6909d53a2098dca6` of `main`, named on 27 December 2026. A later commit of `main` holds the same starter while `git diff --stat 79aa0ff origin/main -- templates/game-starter scripts/new-game.sh` prints nothing. When the readings from the laptop lead to a repair, the commit with that repair is entered here by 31 December. |
| Sheets | [`people.md`](sheets/people.md), [`laptop-check.md`](sheets/laptop-check.md), [`two-tests-with-no-code.md`](sheets/two-tests-with-no-code.md) before the day; [`pitch-table-questions.md`](sheets/pitch-table-questions.md), [`gates-1-to-4.md`](sheets/gates-1-to-4.md), [`after-the-pair.md`](sheets/after-the-pair.md), [`filming.md`](sheets/filming.md) on the day; [`message-of-the-day.md`](sheets/message-of-the-day.md) for the lead, who sends it on 31 December |

This file is a plan, and its thresholds are hypotheses until people play. The starter on `main` holds the one file that opens by double click, the log with its key 0, the quick check and the look reader. The owner writes the results in the chat, and the lead copies them unchanged into the "Gates" table of the game's `DESIGN.md`.

## Questions for the owner

One line answers all of them, for example `T17 V12 G2 B1 R2`.

| Code | Question | Answers | In force without an answer |
|---|---|---|---|
| T | At what hour does the pair sit down? They play in English (the owner, 23 December 2026: "Use English for the pair on Jan 2"). | **T** and the hour | 17:00 |
| V | Who has said yes? Both players have. The owner on 26 December 2026, asked about two friends for 2 January: "Yes, both are coming". Visitor 3, the call, is open. | **V** and the numbers of the visitors, `V123` once visitor 3 has said yes | V12 |
| G | Do you play a round with a fourth person at hour 7, before the pair comes, as card G-12 of `docs/knowledge/game-design.md` asks? Visitor 4 of `people.md` can be that person and leaves before the pair arrives. | **G1** yes, **G2** no | G2 |
| B | What stands on the table? | **B1** laptop, **B2** laptop and a USB keyboard, **B3** both and two gamepads | B1 |
| R | Is one more round filmed with the voices of the room, for the two times of card G-21? The owner answers on the morning of the day. One guest plays against the owner, and the other stands behind and calls. Each guest is asked at the table and can say no ([`after-the-pair.md`](sheets/after-the-pair.md)). | **R1** yes, **R2** no | R2 |

**The rule for gate 2.** The theme word, a translation of it or a word of the same meaning counts. The owner judges the words on the cards and can change the rule on the session sheet before the pair comes.

**The controls of the pair.** With B2 the owner's round at hour 7 is played on the USB keyboard. With B3 each gamepad is tried at the same hour: one more round of file 1, started with both gamepads and steered with both, three minutes. A control that does nothing leaves the table, and the owner tells the lead.

**Weekly stop values**, answered by the owner in the opening message of the day with the line `Weekly stop: first figure ____ %, second figure ____ %. The figure of the lead's model: first / second`. The lead's message of 31 December names the two figures with their readings. They count for the week that opens on 2 January at 09:00 UTC, and no launch before that hour is measured against them. While a figure is blank, no weekly stop value is in force for that figure, `WAVES.md` says "not named by the owner", and the readings of the 5-hour window alone stop launches. The owner on 22 December 2026: "Ignore the limit cause I have a full rest, focus on the target: winning the game!"

## The day

The hours count from the start of the day, and the owner names the start through the hour of the pair. The clock column is an example in the owner's local time, with a start at 09:00 and the pair at 17:00.

| Clock | Hour | What happens | What exists at its end | The owner |
|---|---|---|---|---|
| 09:00 | 0:00 | The draw. `/jam-kickoff` with the theme: meanings, eight seeds, three pitches inside the five limits with the numbers and the table questions, one check for each pitch, one repair, the second verdict. | Eight seeds, and three pitches with their numbers and their answers, each with its state: it passes, or it is out with the reason in one line | Draws, types the theme: 5 minutes |
| 09:45 | 0:45 | The pick. Branch, scaffold from the starter of the day with the `LICENSE` of the day, the pitch written into `DESIGN.md`, the round for two in plain shapes. | One sentence, one verb, one twist. The full check passes in the new folder, or it stops only at a text of the sample that the new game drops; its cause then goes into the engineer's brief. | Picks any of the three with `1`, `2` or `3`, and names the one ranked next when a pitch that passes is left: 10 minutes |
| 12:00 | 3:00 | **Gate 4.** The owner plays a full round, start to restart, working both players' keys. "Worth building on?" | A yes, on a build that passes the full check. This build is the earliest standby build of the day. The hour of this gate is 3 on this day, and the lead writes it into the "Gates" table of `DESIGN.md`. | 15 minutes |
| 12:15 | 3:15 | **Gate 1.** The call to visitor 3: the sentence, said back, then the clip. Directly afterwards the look: the owner sees the game in both prepared looks and answers with a digit. | The answers in exact words. One look, or plain shapes. The accepted words for the theme. | Calls, picks the look, writes the accepted words on the session sheet and sends them to the lead: 15 minutes |
| 12:15 | 3:15 | The first cold play (`/playtest`), by an agent that has only the build and the session sheet, and the independent review, by an `independent-reviewer` that took no part in the day. Both start side by side on the build of gate 4, as soon as the owner has said yes. | The findings of both are written down and tried on the build. Those that the rule for repairs takes stand first in the rows of the wave. | Free |
| 12:30 | 3:30 | One wave (`/jam-wave`) with four rows: rules with the repairs, figures and look, sounds, texts in three languages. | The wave is integrated, and the full check passes. | Free |
| 14:45 | 5:45 | The second cold play, by a new agent, and the second reading by the same reviewer, side by side, on the finished game. Repairs by the rule for repairs below. | The findings are written down, and the chosen repairs are committed. No repair starts after 6:20, and none runs past 6:30. The same reviewer then reads the difference of these repairs alone, until 6:35. | Free |
| 15:35 | 6:35 | The full check on the commit for the pair, with time for a second run. | The full check passes. | Free |
| 16:00 | 7:00 | The one file on the laptop. The owner plays a full round in English and presses 0 on the result screen, and the saved log goes to the lead. Then the owner reads the title, the lessons, the result lines and the sentences of the lead's message aloud once and changes what the owner would never say: five minutes. With G1 one more round follows with the fourth person: no notes and no talk of defects during it, and afterwards the owner writes down what was said and done. The standby rule is applied. | The file for the pair, two standby files and the file of Same Potato, opened once each | 30 minutes, with G1 45 minutes |
| 17:00 | 8:00 | **Gates 2 and 3.** The pair, in the order of the sheet. Once the answers for the gates are complete, the pair plays Same Potato for five minutes, and each writes which of the two games they would show a friend. With R1 and a yes from both, one round with a caller follows. | The sheet, the cards, the log, the film | 45 minutes |
| 17:45 | 8:45 | The owner reads the title and the result screen aloud from two metres. The owner writes the results and five lines of lessons in the chat. The log goes to the lead, who enters the owner's words in `DESIGN.md` unchanged. | Results, measures and lessons in `DESIGN.md`, pushed | 40 minutes |
| 17:45 | 8:45 | The package, at the same time, in a checkout of its own so that the results can be pushed meanwhile: the lead runs `scripts/package-submission.sh ./<game-id> <game-id> .scratch/submission-kit` on the commit that the pair played, so that the readings of the evening and the package speak of one build (when nobody played, or when they ended on file 3 or 4, on the commit of file 1), then makes the pictures and the recording, and `release-integrator` writes the texts ([`sheets/submission.md`](sheets/submission.md)). Afterwards `/checkpoint`. | Both zips, with their hashes in the committed `SUBMISSION.md`. 20 minutes planned, 9.2 measured on 26 December and 7.7 on 27 December | Saves the files of the package on the laptop: 2 minutes, inside the 40 |

- **Without an answer of the owner** the day goes on. The minutes count from the hour in the table, or from the lead's message for that moment when it comes later.

| Moment | The lead waits | Then |
|---|---|---|
| The pick, 0:45 | 15 minutes | The scaffold starts on the pitch in first place. The owner's answer replaces that choice until gate 4. |
| Gate 4, 3:00 | 15 minutes | The day goes on as after a yes. Gate 4 asks whether the owner played a full round, so it reads "not tested" until then, and the hour of a later round is written beside the result. A no to "worth building on?" that comes until 4:15 stops the wave: the lead saves its rows, and the rule for a no below starts at that minute, with the second round two hours and 15 minutes later and the call after it. After 4:15 a no is written down, and the pair plays the game of the day. |
| The call, 3:15 | It holds nothing up | The owner can make it at any hour before the pair sits down. Without it gate 1 reads "not tested". |
| The look, 3:15 | 15 minutes | The rule for the look below decides. The owner's digit replaces that choice until the wave starts. |
| The accepted words, 3:15 | 15 minutes | The lead writes the list by the rule for the words below. The owner can change it on the session sheet until the pair sits down. |
| The laptop, 7:00 | It holds nothing up | The four files are sent. The words of the game stay as they are, and the standby rule names the file for the pair. |
| The results, 8:45 | It holds nothing up | Every gate without a word of the owner reads "not tested". The words of a result come from the owner alone: the lead copies them from the chat into `DESIGN.md` letter by letter, with "the owner, in the chat" and the date beside them. |

- **While the answer of gate 4 is awaited** the lead makes the clip and runs the two checks of "The look" on both looks. The look direction is written after the owner has chosen a look, or once the 15 minutes for gate 4 and for the look are over. The repair of the pitch ranked next goes on when it still runs. The scaffold of a second game starts with the owner's no.
- **The hour of the pair stays.** Whatever is late, the pair plays at the hour they were given, on the build that the standby rule names. A draw after 09:00 moves the hours before the end of the wave by the same minutes. The wave is shortened by them, and 5:45 and every later hour stay. The results of the evening can also be written on the next morning, before `/jam-keep` starts.
- **Hours that are won are used.** A row of the team starts when the row before it has ended, and only the owner's moments and the hour of the pair hold their clock time. When something for the owner is ready early, the lead sends it with the words "ready now, needed by" and the hour of the table. The wait of 15 minutes still counts from the hour of the table.
- **A quiet time is announced.** The message that begins it says what runs and at which hour the owner hears again. A result that changes what the owner was last told, such as a look that passes after all, goes out at once.
- **The lead's session.** One session leads the whole day in one chat, from the draw to the results ("One lead, one chat" in [`SWARM.md`](SWARM.md)). Its context holds 400,000 tokens, and the harness writes an automatic summary when it is nearly full. One or two of them are expected on this day. On the practice day of 26 December the summary came at hour 0:50, at 367,313 tokens, and took 57 seconds. The next call held 110,492 tokens, the lead read its routine, this plan and its notes again, launched the engineer 34 seconds later and led the day for 127 more minutes, up to the package.
  1. Fifteen minutes before the draw the session reads its own record with `get_session` and writes down its window and its context. They stand in `WAVES.md` once the game has a folder.
  2. After every finished row the lead writes the note of the day, `CHECKPOINT.md` in the game's folder, and pushes it. The note is also pushed after every answer of the owner. Before the pick it lies in the folder of the kickoff, and its newest version stands on the branch `checkpoint/kickoff-<theme>-<date>`. Its ten fields stand in `/checkpoint`, "The note of the day".
  3. A summary can pass without a sign. At every reading the lead compares the field `after_boundary` under `context_usage` with the value of the reading before; a new value means that a summary has come. The lead then reads this note, the rows of the day that are left and the routine of the present row again, and goes on in the same chat. It tells the owner in one line that it paused for about a minute.
  4. The lead takes the reading of its context at the start of a turn. A long turn ends 33,000 to 43,000 tokens above the last reading. Two rows must not pause: the owner's files at hour 7 and the hour of the pair. The lead takes a reading at 6:45 and at 7:45. At 260,000 or more it starts no further brief until that row is over, pushes the note before the row begins, and tells the owner that one answer can take a minute longer. The figure 260,000 belongs to a threshold of 367,000, which `get_session` returns under `autocompact_state`; with another threshold it is that threshold less 107,000. A summary inside such a row costs that minute and nothing else, because the note is pushed: on 27 December 2026 one summary took 58 seconds, and the lead noticed the next one after 32 minutes. At every other hour the work goes on at any reading, and the summary comes when it comes.
  5. A wait ends by the clock. The lead sets a message to itself with `send_later` for the end of the 15 minutes at the pick and at gate 4, for 4:15, the hour until which a no counts, for the two readings at 6:45 and 7:45, and for the hour of each moment of the owner. When the answer comes earlier, the lead removes that message.
  6. A new session is opened only when the lead has given no answer for ten minutes, counted from the owner's last message.
     - The owner sends the same message once more, word for word, into the project lead's chat, whose link stands in the message of the day.
     - The project lead archives the silent session, so that one lead alone pushes to the branch and its set messages wake nobody. It opens the new session from the branch of the game, with the owner's message word for word in the opening task.
     - The new session starts from `CHECKPOINT.md` and tells the project lead when it has read it. The owner then receives the line that [`sheets/message-of-the-day.md`](sheets/message-of-the-day.md) holds for this case, and directly after it the first message of the new lead. In a trial of 27 December 2026 this message was written 1 minute 53 seconds after the first command (an agent's record).
     - When the project lead's chat gives no answer for ten minutes either, the owner opens a new chat on this repository with the branch `main` and sends the line that the message of the day holds for it. That chat finds the newest `CHECKPOINT.md` and leads the day.
  7. The first line of the note reads "hour 0:00 stands in `.scratch/site-hours.md`", and its hours are hours of the run. The lead of the day writes that file, which git ignores, from the text with which the project lead opens the session: hour 0:00 in UTC and on the owner's clock. Each hour in a message to the owner is the owner's own, and the message also names the moment by its number and by the minutes from now. A new lead who does not have the clock yet uses the number and the minutes alone.
- **The findings of the day** stand in one table in `docs/ggj-2027/rehearsal-2027-01-02/FINDINGS.md` on the branch of the game, numbered from F-1 on. After a no at gate 4 the same table goes on.
- **The full check fails before gate 4.** The engineer who built the round repairs it, and a newly launched one when that engineer can no longer be resumed. The message of gate 4 waits for a check that passes, 15 minutes at most. After that the owner receives the build with the words "the full check is open", and gate 4 passes once a check has passed on that build or on its repair.
- **The owner's words.** Players of games made in a similar way single out the words and the menus (the team's desk study of 23 December 2026, kept outside `main`: two games, about nine reviewers, read in part). The lead enters the owner's changes in three languages, the Japanese and Chinese ones marked as an agent's draft, and runs the full check, about twelve minutes together, and the owner plays one more round on the new file. The commit with the new words is then the commit for the pair and for the package. The lead sends two files: the new one with the number 1, and the former file 1 with the number 2, because it is now the last earlier commit that passed. The owner deletes the two files that they replace. When the time before the pair is too short for that, the pair plays the file the owner has already played, and the new words go into the next version.
- **The pick.** At 0:45 the owner sees all three pitches, each with its state, and picks any of them. The gate in step 1 of `/jam-kickoff` gives the state: it says whether a rule can be built as written. For the owner the lead numbers the pitches in the game master's order, those that pass ahead of those that are out. The five other ideas go out with the numbers 5 to 9, and an idea that is worked out as a pitch later receives the number 4. When every pitch beside the picked one is out and the owner has named none, the pitch ranked next is the one with the shortest list of open points. Whenever the pitch ranked next is out, the designer repairs it while the engineer builds the first. When the owner prefers one of the five other ideas, it is worked out and checked before the scaffold, and gate 4 moves by the same minutes: 23 for the checks and the repair, and the designer's writing.
- **When no pitch passes,** one new pitch is tried once, within the limits of the section "Usage and checks". The owner picks among all pitches at 1:15 at the latest, and gate 4 moves by up to 30 minutes.
- **When gate 4 moves,** the call, the look and the accepted words move by the same minutes, after a no as well, and the owner tells visitor 3.
- **After a no at gate 4** the engineer builds the verb of the pitch ranked next, or a changed verb of the same pitch when the owner prefers that. Gate 4 is asked again at hour 5:15, or earlier when the build is ready, and the call follows it. The owner tells visitor 3 the new hour directly after the no. The lead sends a new clip with the new build. A second no is written down, the call is made all the same, and the pair plays the new build. The first cold play and the review start side by side as soon as the second round has ended, at whatever hour that is, and both read the commit of that round. When that round ends after 6:15, the cold play is left out. No repair starts after 6:20.
  - **The wave after a no.** When the owner's yes to the second game comes by 4:15, the wave follows with its four rows, the repairs first, and is integrated by 5:45; the second cold play and the second reading come then, as on every day. A yes after 4:15 leaves the wave and the second cold play out, and the reviewer reads the repairs.
  - **The folder.** The pitch ranked next is a second game with a game id, a branch and a folder of its own; a changed verb stays in the folder of the first game. The lead chooses the game id and follows the commands under "After a 'no'" in step 4 of `/jam-kickoff`, which carry `WAVES.md`, `CHECKPOINT.md` and the `LICENSE` of the day into the new folder. The branch of the first game stays on the remote as it is. From here on `<game-id>` in every command of this file is the new one.
  - **The second build.** `game-designer` fills the new `DESIGN.md` from the text of the pitch, with the cards G-21, G-23 and G-24, while the engineer builds. The brief of the engineer holds the figures in plain shapes, a sound for each event, the texts in three languages as drafts, and a pass of the look reader for the plain shapes and both prepared looks. The look and the accepted words are asked for after the second round, as after the first.
- **After a no to the call, or with nobody at the telephone,** gate 1 reads "not tested".
- **The clip.** Ten silent seconds of scripted play for two on the build of gate 4, as an MP4 file, with the title, the sentence, the theme and the name of the verb absent, because the person of the call is asked to name the act. After `npm run build` the lead runs `node scripts/capture-play.mjs clip <game-folder> <game-folder>/dist .scratch/<game-id>-clip.mp4 --from <second> --player <game-folder>/tests/clip-turns.mjs`. The engineer writes `tests/clip-turns.mjs` with the first playable; it plays the verb with both players' keys. `<second>` is the first second of the round at which no lesson stands on the screen any more. The command lists every text on the screen during the clip, and the lead reads that list for the title, the sentence, the theme and each word for the act. With one of them in the list the clip starts later. When no ten seconds of the round are free of them, the lead says so beside the clip, and the answer to N3 is recorded with the words that the clip showed. The lead sends the clip to the owner at hour 3, and the owner sends it on during the call.
- **The look.** A look is offered when two checks pass on it. The look reader sees that every text is read, that the contrast is met and that the two players have different outlines; the layout check sees that texts and signs stay apart and inside the screen, and that every text has 14 CSS px or more on a telephone of 844 x 390. The lead runs `npm run check:look -- slant`, `npm run check:look -- house-lights` and `npm run check:layout -- slant house-lights` in the game's folder, one after the other, because all three write the same `dist/`. On a scaffold they took 23, 24 and 26 seconds on 27 December 2026. The layout check names the look of every problem that it prints. The wait for the answer of gate 4 is the time for both looks. A look that fails is not offered yet, the message says so, and when its repair passes before the wave ends, the owner hears it at once. Each look comes with a picture and two sentences that say what it looks like. The owner answers with `1` for Slant, `2` for House lights or `3` for the plain shapes. Without a digit the pair plays Slant when both pass, the one that passes when one does, and the plain shapes when none does.
- **The accepted words.** The owner's list counts. When it is blank, the lead writes one in English, Japanese and Simplified Chinese and marks it "list of the lead". It has two parts. The first holds the theme word, the words of the same meaning and the words for the picture that carries the theme; these count. The second holds the words for what the two players do to each other, with the words that the cold play of the day wrote on its card, because the agents that played the practice games cold named the act, such as "passing the blame" and "hot potato"; a word of this part counts when the owner has written it onto the session sheet before the pair sits down. The list stands in `DESIGN.md`, the lead sends it in the third message of hour 7, the owner copies the accepted words onto the session sheet, and the owner judges the cards.
- **The rule of the game stands in the play.** The build for the pair hides the line under the title, so that the players say themselves what they see. The engineer's brief therefore asks that every rule that decides who scores or who wins stands in a lesson or in the goal line of the round. After the first playable the lead reads each hidden sentence and names the lesson or the goal line that carries its rule. A rule that stands in the hidden sentence alone goes into a lesson before gate 4, and it counts as a finding of the first cold play when it is found later. Whether a stranger understands the lesson shows in the cold play: it uses the session build, and after its first round the agent answers one more question, "What does your action do, and who gains from it?" An answer that misses a rule of the hidden sentence is a finding that keeps a stranger from the goal, so its repair comes first. When it is still missing in the second cold play and no repair fits before 6:30, the pair plays the build as it is, the third message of hour 7 says which rule may stay unseen, and the owner gives no hint at the table.
- **The rule for repairs.** After each cold play and after each reading of the review the lead tries each finding on the build. A finding is repaired when it stops the game, keeps a stranger from the goal or the verb, covers a player or a text, or removes a check. The other findings are written into `DESIGN.md` for the days after. At most four repairs are made at 3:15 and at most four at 5:45, in that order.
- **A choice between two files.** The standby rule names the file for the pair, and the lead asks the owner nothing about it. When the owner asks for another file, or says after playing both that the other one is better, the lead answers once with the choice. The message holds for each file the same three lines: what it has that the other lacks, its known weak places in the words of a player, and whether the owner has played it. A fourth line gives the lead's advice with its reason. Without an answer the standby rule holds.
- **The full check fails after 6:30.** The lead reads which check failed, saves its output and runs the full check once more on the same commit, with no agent running. When it passes, the commit counts as passed, and both outputs stay in the record. One suite that passes alone does not count.
  - After a second failure the owner's round at hour 7 and the pair take the newest earlier commit that passed. The lead's message with the files names the repairs that this build lacks.
  - When the lead has seen that the fault lies in the check and the game is right, one engineer may repair that check until 7:30. The change touches files under `tests/` alone. When the full check then passes by 7:45 and the owner finishes a round on the file before the pair sits down, that commit becomes file 1, and the build that the owner played before becomes file 2.
- **What the review reads:** the whole difference between the scaffold and the commit of gate 4, and in the second reading the difference from there to the finished game. In both it reads the texts on every screen in both players' reach, the places where a text can cover a figure, and the list of checks of the starter against the list that still runs.
- **The licence of the day.** The package stops at a commit without a `LICENSE`, and the owner chooses the licence of the jam on 4 January. For 2 January the lead commits this stand-in with the scaffold, because nothing of the day is published: "Copyright (c) 2027 PaperStrange. All rights reserved." The package stays with the team, and the owner uploads nothing.
- **The time of the full check.** On four processors it took 2 minutes for a scaffold of the starter of the day (27 December 2026, no agent running), 3.2 to 7.1 minutes for the finished game of the first practice day of 27 December 2026, and 6.3 to 13.5 minutes for the two games of the second one, on starter commit `fb3fd7b`. With no agent running, the finished game of the second day took 6.1 minutes, and 5.0 with the two drawing changes of pull request #114, one run of each. The day counts with 10, and with 12 as the longest. Other work on the machine makes the check longer, so nothing else runs beside it.
- **How a file reaches the owner.** Every build, clip, picture and package is attached to the message in the chat, and a build that the owner can play on a telephone also comes as the link of a private page. A place on the team's machine stands in no message. The rules for every message of the day stand in [`sheets/message-of-the-day.md`](sheets/message-of-the-day.md), "How the lead writes to the owner".
- **Three messages at hour 7.** The first holds the four files. The second lists with a number every title, lesson and result line, with every sentence that the build for the pair leaves out because it explains the game, such as the line under the title; the owner reads them aloud. The third holds the list of accepted words, the address of the same build as a private page for the minute at a telephone, and the danger that a watcher can call, taken from Q7 of the picked pitch, or the statement that the pitch holds none; with none, the round with a caller is left out.

### The standby rule, applied at hour 7

The pair plays the newest commit that passes the full check and on which the owner has finished one round on the laptop. When the owner has finished a round on none, the pair plays the newest commit that passes the full check. Four files lie on the laptop, each with a number and its commit in the name:

| File | What it is | Opened |
|---|---|---|
| `1-game-<commit>.html` | The build for the pair | For the pair |
| `2-standby-<commit>.html` | The last earlier commit of the same game that passed. When no other exists, this is the build of its gate 4. After a no at gate 4 no build of the verb that was turned down is file 2; after a second no file 2 is an earlier build of the same verb as file 1. When the only commit that passed is file 1 itself, no file 2 is sent, the message says so, and file 3 comes next. | When file 1 stops for the second time, or shows no title |
| `3-sample-79aa0ff.html` | The starter's sample for two players. Its title opens with "2 players" chosen, and the round starts when both players have pressed their keys. | When file 2 stops for the second time, or shows no title |
| `4-same-potato-6742fce.html` | Same Potato, without the log | After the cards |

The lead makes them from the repository root, opens each one once with the script below, and attaches all four to one message in the chat; the owner saves them on the laptop. File 1 also comes as the link of a private page, for a look on the telephone. Files 1 to 3 keep the log, and all four open by a double click with no network. On 26 December 2026 the same commands, with the starter commit of that day, made the four files in 18 seconds, and each opened from its file address without a request to a server; on 27 December file 3 from `79aa0ff` did so too (automated demo QA).

```sh
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"
git fetch origin checkpoint/practice-run-same-potato-2026-12-22
mkdir -p .scratch/table/files
make_file() {  # name, commit, folder, npm script, output
  local file_name="$1-${2:0:7}"
  git worktree add --detach ".scratch/table/$file_name" "$2" &&
    (cd ".scratch/table/$file_name/$3" && npm ci && npm run "$4") &&
    cp ".scratch/table/$file_name/$3/$5" ".scratch/table/files/$file_name.html"
}
make_file 1-game <commit for the pair> <game-id> build:session dist-session/index.html
make_file 2-standby <last earlier commit that passed> <game-id> build:session dist-session/index.html
make_file 3-sample 79aa0ff templates/game-starter build:session dist-session/index.html
make_file 4-same-potato 6742fce same-potato build dist/index.html
node scripts/open-table-files.mjs .scratch/table/4-same-potato-6742fce/same-potato .scratch/table/files
```

The last command opens every file in the folder from its file address. It stops at a file that shows no title within ten seconds, reports an error or asks a server for anything. Only the four files of the day lie in that folder.

When the sample is played, gate 2 reads "not tested", and gate 3 and every measure of the log stay testable. Gate 1 keeps the result of the call. M15 and M16 are recorded with the name of the sample and lead to no repair. When file 2 is played, gates 2 and 3 and every measure count, and each is recorded with the commit of file 2.

**When the game stops in front of the pair, or a file does not open:** the owner says the line X of the session sheet and follows its steps.

- A game that has opened: press 0, which saves the log (with the pair's yes to it) as `session-<date and time>.json` in the browser's download folder; load the page again, once; when it stops again, press 0 once more and open the next standby file. Each file is loaded again once. A reload ahead of the key loses the log. A page that is frozen saves nothing: after five seconds without a new file the owner loads the page again.
- A file that shows no title after ten seconds: it holds no log, and the key 0 does nothing there. The owner closes the page and opens the next standby file. The ten seconds count from the double click. The owner looks at the page once more before opening the door to the guests, so that a page that failed is changed in silence. When it fails while the guests sit there, X and the change of file come first, and A1 to A3, the camera and B follow on the file that shows its title.
- When file 3 fails too, the laptop is the likely cause. The owner tries file 4, Same Potato, once. When the pair has played on any file before, the cards of part 5 come first, and gates 2 and 3 rest on what they played. When they have played on none, both gates read "not tested". When file 4 fails as well, the owner says M and I, and the evening ends for the guests.
- On each new file the owner sets English and the volume before the pair goes on. B is said once in the evening, in front of the first file that shows its title. The line X, the reload and the change of file are no help and stay out of the help table.
- The stopwatch goes on. The limits 5, 22, 24 and 32 move by the lost minutes, so the pair keeps its full time with the game. The limits 33, 38 and 42 stay: past minute 33 the second game is left out, as on every evening, and the guests leave at the promised time.
- Every saved file goes to the lead. The lead reads each one. Of the files saved after the pair sat down, the one with the first full round is the log of the pair.

**The pair stays on the file that works.** No repair of file 1 starts while they are at the table, and they do not go back to it: they know the game by then, and a second start would answer no question of a first play. After they have left, the owner tells the lead what the screen showed. The fault is the first repair of 4 January, and the texts of the package name it.

### Limits for the three pitches

The five limits, the three numbers, the eight questions and the two checks of the round stand in [`sheets/pitch-table-questions.md`](sheets/pitch-table-questions.md): two people who act on each other, both at once from the opening second, a round of 60 to 90 seconds, one action key each beside steering, the theme word nowhere on the screen. Two people play, so `src/modes.js` offers two players alone. At hour 5:45 the lead searches `src/locales.js`, `index.html` and the title for the theme word in three languages and for the accepted words on the session sheet, and finds none.

### Usage and checks

- 26 briefs. Three of them are the readers of the theme in row d of `/jam-kickoff`, who read one page and answer one question beside the second verdict; their points are unmeasured and stand in no figure below. The other 23: six of the pitch step (the designer, three game masters with one pitch each, the designer's repair, a further game master for the second verdict), the text of `DESIGN.md`, engineer, look direction, producer, four of the wave, two cold plays, up to four repairs, the review with its second reading, the texts of the package, the lessons. Twelve of them start before the wave. The six of the pitch step are planned at 12 to 23 percentage points of the 5-hour window together, every other brief at 7. In the pitch drill of 26 December 2026 the six took 23, 17 and 12 points on three themes: 4 to 11 for the designer's seeds and pitches, 7 to 9 for the three checks together, 1 to 3 for the repair with the second verdict. The work of every other session is inside these readings. The twelve briefs before the wave take 54 to 65 points together. The first cold play and the review start at a reading of 61% at most, and above it with the new window at 3:30, ahead of the wave. The engineer and the producer start together at a reading of 65% at most; the engineer alone starts at 75% at most. The window opens five hours before the wave, so its reset comes as the wave starts, and the four rows of the wave take 28 points of the new window. The second cold play and the second reading start in the same window, at 75% at most. When the reset comes at another time, the four rows start in the window that is open at a reading of 50% at most, and above it they wait for the reset. The texts of the package and the lessons come last and wait for the next window when the reading is above 75%; the package itself is a script and needs no agent. The figures here are upper bounds. The practice day of 26 December used 25 briefs, at about 1.7 points each: 9 points for the pitch step, 9 for the wave, and 42 for the day. The plan is that no other session runs on 2 January; that day then measures each brief alone. Above a reading of 75%, or once a weekly figure has reached its stop value, no agent starts.
- Four cases add briefs before the wave, planned at 7 points each. A pitch that still breaks a limit, misses a condition of Q5 or fails E1 after its repair takes two: the designer's second change and a new reading of it. When no pitch passes, the new pitch takes four, 28 points together: the designer, one check, the repair and the second verdict. One of the five other seeds that the owner prefers takes the same four. The repair of the pitch ranked next takes one, when that pitch is out. Each of them starts at a reading of 68% at most, so that the engineer can still start at 75%. Above 68% the lead says so, the owner picks among all pitches in the state they have, and the repair of the pitch ranked next waits for the new window. When the reading is above 65% at the pick, the engineer starts alone, and the producer follows in the new window.
- A day with a no at gate 4 plans 24 briefs, the three readers included. The four rows of the wave and the second cold play leave, and three come in: the repair of the pitch ranked next, the second `DESIGN.md` and the second engineer. With a yes to the second game by 4:15 the wave and the second cold play stay, which makes 29. The two practice days of 27 December used 30 and about 38 on such a day. These figures hold the agents that played in the place of the owner and of the pair, the readers of the note and repairs of checks of the starter. The first took 79 points of one window and 23 of the next, the second 58 and 62, the work of other sessions included.
- `/jam-keep` runs on 3 January and has up to five briefs of its own, the packet for further sessions included ("Afterwards", point 3). The routine says which of them start together.
- An agent of the wave runs the quick check. The full check belongs to the lead and runs while no agent runs.

## With one person at 17:00, or with none

The people are invited in a week of holidays. What the day gives depends on how many people who are new to the game sit down at the hour of the pair. Hours 0 to 7 are the same in each case: the draw, the pick, gate 4, the call, the wave, the cold play by an agent and the one file, and after the day the package of the game. They rehearse the team and need no guest.

**Who counts.** A guest counts, and so does a stand-in: a person in the house who has met neither the game of the day nor its pitch. The second person of the sitting can be one. Visitor 4 can be one while G2 holds, so on a morning with one guest the owner can move visitor 4 from the round of hour 7 to the second seat at the hour of the pair. A stand-in hears A1 to A3 and writes a card like a guest, and the sheet names the stand-in and which games of the team that person has met.

| Part of the day | Two people | One person | Nobody |
|---|---|---|---|
| Hours 0 to 7, and the package afterwards | As planned | As planned | As planned |
| Gate 4, the owner's round | Tested | Tested | Tested |
| Gate 1, the call to visitor 3 | Tested when visitor 3 answers | The same | The same |
| The second seat | The second person | The owner, who presses a key only after the person has pressed one of that kind, and says nothing but C, D, E and S while they play | Nobody sits there |
| Gate 2, a word for the theme | Two cards | One card | Not tested |
| Gate 3, a full round with no help | Tested, "passed by one pair"; with a stand-in the record says so | Not tested: the owner's keys show the game | Not tested |
| M1, M2, M4, M5, M6, M8, M9 | Read for both | Read for the one person, marked "beside the owner" | Unknown |
| M3 and M7: the share of each player, remarks and laughs | Read | Not tested | Not tested |
| M11 and M12: frame gaps and keys held | From the session, with two yes to A3 | From the session, with the person's yes | From the owner's round at hour 7, after which the owner presses 0 |
| M15 and M16: the second game and the day after | Two cards, two messages | One card, one message; the owner sits in the second seat of Same Potato too | Unknown |
| M17, the round with a caller | With R1 and two yes | Left out | Left out |
| M18, the minute at a telephone | With G1, the fourth person at hour 7; otherwise one of the two, after I | With G1, the fourth person at hour 7; otherwise the person, after I | With G1, the fourth person at hour 7; otherwise it waits for the next person at the owner's table |
| M19 and M20: the sound, and how the game was made | Both, after L | The one person, after L | Unknown |
| The owner's minutes at the hour of the pair | 45 | 45 | None: the reading from two metres and the results begin at that hour, and the day ends 45 minutes earlier |

**A guest who cancels or stays away.** The owner sends the lead one line as soon as it is known: `One comes` or `Nobody comes`. The lead answers with the line for that case from [`sheets/message-of-the-day.md`](sheets/message-of-the-day.md). At the hour of the pair the owner waits 15 minutes for a guest who is missing and sends that person one message. Then the evening starts with the people who are there, and the stopwatch starts with it. A stand-in takes the free seat when one is in the house; otherwise the form for one person holds. With nobody there after the 15 minutes the owner sends `Nobody comes`, and the form for nobody holds from that minute. A guest who arrives after B has been said waits in another room until the cards F, G and H are done, and joins for the second game. The log of the owner's round at hour 7 is with the lead in every case, so M11 and M12 have a reading.

**What moves to 10 January.** Pair A of rehearsal 3 meets the game cold at the booth, and [`REHEARSAL-3.md`](REHEARSAL-3.md) tests each gate of 1 to 4 that 2 January left open or untested. With one person on 2 January, gate 3, M3 and M7 move there. With nobody, gates 2 and 3 and M1 to M9 move there, and the pair of 10 January is the first whose play counts for a gate. M15 to M17 have no place on that day and read "unknown". For the measures that move, pair A plays the build that keeps the log: the booth page of [`sheets/gates-5-and-6.md`](sheets/gates-5-and-6.md) has the line A3, the key 0 after the last round and the strokes of M7. When the visitors of rehearsal 3 come on 17 January, these measures move with them. A visitor of 2 January who did not come, and has heard nothing of the game, is still new and can take a seat of 10 January.

**The repairs of 4 to 8 January** are named by the readings that exist, in this order: a guest at the owner's table, then answers from afar until 7 January ([`sheets/from-afar.md`](sheets/from-afar.md)), then the owner's own rounds. With the last alone, and the cold play by an agent beside it, the repairs go on under those labels, and the check of a repair fails on the commit of hour 7. No new feature starts until a person other than the owner has played the game. How many people each reading needs, and until which day it counts, stands in [`sheets/people-readings.md`](sheets/people-readings.md).

**What the owner is told.** The lead reads V on 31 December and in the owner's opening message of 2 January, and answers with the line for two, for one or for nobody from [`sheets/message-of-the-day.md`](sheets/message-of-the-day.md).

## Drawing the theme

Seven practice themes remain: *Echo · Thaw · Threshold · Too Many · Unfold · Second Wind · Leftovers*.

1. The day before, the owner writes each theme on a slip of paper of the same size, folds the slips alike and puts them in a bowl.
2. At hour 0 the owner draws one slip and types the theme to the lead. The draw is final.
3. Until then neither the owner nor an agent writes a pitch, a rule or a look for any of the seven.
4. The owner puts the bowl and the drawn slip away before the pair enters.

## Before the day

**The owner**

- [ ] The invitation is sent (`people.md`), and three people have said yes.
- [ ] The sitting at the laptop with a second person is done by 31 December. It takes 35 minutes: that person first plays Tom's Notebook 0.3.1 cold for five minutes, by the half page `docs/notebook-furrow-sample-2026-12-23/COLD-PLAY.md` on the branch `design/notebook-furrow-sample-2026-12-23`, and the laptop check, two rounds of Same Potato and the two looks follow (`laptop-check.md`). The readings and the log are with the lead. When no second person is free by 31 December, the owner does the keyboard and the sound alone, five minutes with file 1 at hour 7 before the pair comes (`laptop-check.md`, "Alone, in five minutes"), and the play parts of the sitting move to the evening of 2 January, for a person at the table who wants them after line I.
- [ ] A quiet room with one table and two chairs side by side, and a place for the owner behind the players, out of their sight.
- [ ] A phone or camera with free storage on a stand, tried for ten seconds (`filming.md`).
- [ ] The session sheet is printed on both sides of one A4 page, and `after-the-pair.md` on both sides of a second one. Two cards and three pens lie ready.
- [ ] The spoken lines of the session sheet have been read aloud once in English, A1 to I without N1 to N3, with a stopwatch: ______ minutes. The plan of the 45 minutes holds up to five; above five, the second game leaves.
- [ ] Laptop charged, charger at the table, updates done, sleep and notifications switched off.
- [ ] The seven slips are in the bowl.

**The team, by 31 December**

- [x] Pull request 47 is merged: "Six gates", the "Gates" table, `/jam-wave`, `/jam-keep`, `producer` and `WAVES.md` are on `main`.
- [x] The practice run is done, and its minutes stand in the table below.
- [x] A fresh scaffold from the starter of the day passes the quick check and the full check, and the commit is named at the top of this file.
- [ ] Both looks pass the look reader and the layout check, or the day runs in plain shapes.
- [ ] The owner has files 3 and 4 of the standby rule, the sample and Same Potato, and has opened each once on the laptop.
- [ ] The owner has one message with the owner's moments of the day, the link of the chat "Rehearsal 2" and the link of the project lead's chat.
- [x] A fresh agent that holds the session sheet alone says what the owner does and says at ten clock times of the day, and nine of ten answers or more agree with a key written beforehand. On 26 December 2026 ten of ten agreed; the places that this agent found unclear were reworded afterwards (pull request #93). A second fresh agent read the moments that changed after the practice day, with the same result on the same day; the places that it found unclear were reworded afterwards (pull request #106). A third fresh agent read the message of the day, the session sheet and "After the pair" on 27 December: ten of ten agreed, and the six places that it found unclear were reworded afterwards (pull request #113).
- [ ] The 5-hour window of 2 January opens five hours before the wave. On the evening of 31 December the lead schedules one small call for that moment, counted from the hour of the pair, which is 17:00 when the owner names no other.

**1 January.** Every session rests and no scheduled task runs, so that the 5-hour window is free when the clock starts. The starter, the sheets and the readings below stay unchanged until the pair has played.

**The morning of 2 January, for the team**

- [ ] The lead of the day is the session "Rehearsal 2", which exists since the evening of 31 December. The project lead creates it from `main` after the freeze and puts its link into the message of the day; nobody opens a session in the morning. Its opening task holds two steps: set a message to itself with `send_later` for fifteen minutes before the draw, then wait. `main` stays unchanged until the pair has played, so this session knows all agents and routines of the day. It is the session of a planned day in `/jam-kickoff`, and it sends the owner to no other chat.
- [ ] Fifteen minutes before the draw the session takes its reading ("The lead's session") and compares its checkout with `origin/main`. The owner then sends the opening message, which starts with `/jam-kickoff` and the theme, into this chat, and the clock starts with it.
- [ ] When the link does not open, the owner sends the same message into the project lead's chat, and the project lead passes it on unchanged to the lead of the day.

## Measured in the practice run

Agents run hours 0 to 7 once in a clone whose pushes stay on one machine. Placeholder answers stand where the day waits for the owner; they pass no gate. Evidence class: automated demo QA.

| Row of the day | Minutes planned | Minutes measured | Minutes lost, by cause |
|---|---|---|---|
| Draw to three pitches | 45 | 21.7, 22.5 and 24.3 on three themes, in the pitch drill of 26 December 2026 (`docs/ggj-2027/practice-2026-12-26/DRILL.md` on branch `checkpoint/pitch-drill-2-2026-12-26`; evidence class: agents' texts and agent models): the designer's eight seeds and three pitches 5.8 to 9.6, the three checks at the same time 11.1 to 11.3, the repair 1.4 to 3.4, the second verdict 1.0 to 1.4. A second change with its reading took 2.5 and 6.0 more. The draw is unmeasured | none |
| Pick to a full round that passes the full check | 135 | 43 | 14: failed checks 9, places of the starter looked up 5 |
| Clip and the files for the call | 15 | 1, once `capture-play.mjs` could start a game for two (pull request #64) | none inside the minute |
| The wave, integrated | 135 | 47: the wave card 1.5, the four rows 28, the joined game 17 | 9 for the joined game: its full check found the volume line on the title of the new look, and ran again after the repair. Inside the rows, while the others worked: 13, 9.5, 5 and 5, by a browser check that read too late on a busy machine, by command limits and by outlines of the hands that were too alike. Under 1 for a general agent in the place of `producer`. |
| Cold play and repairs | 75 | 63: cold play 29, three repairs 22, full check 9, handing over 3 | 4.5: one browser check that depended on the speed of the machine |
| One file and its log | 15 | 1, by a script; the owner's round and the laptop are unmeasured | none |

The run took place on 22 December 2026 from 15:10 to 17:47 UTC, with the pitch Same Potato (theme "Bubble") on starter commit `6f7ebe6`. Nobody has played, heard or seen the game.

- **The full check** took between 7 min 24 s and 8 min 59 s on a machine that other sessions used too.
- **Usage.** Nine briefs ran. The 5-hour window went from 39% to 66%, with the work of every other session in it.
- **The one file** played a full round from its file address without a request to a server, and its log gave M1 to M6, M11 and M12.
- **The cold play** left two findings of four that held as reported, one that held with other numbers, and one that the running game disproved. On the day the lead tries each finding on the build before a repair is briefed.

**The practice day of 26 December 2026** ran the whole day once, without people, with the pitch Bless You! (theme "Transmission") on starter commit `74f6879`. Its record is `docs/ggj-2027/practice-2026-12-26/DAY.md` on branch `checkpoint/practice-run-bless-you-2026-12-26`. Evidence class: automated demo QA. An owner who takes time for an answer adds that time.

| Row of the day | Minutes planned | Minutes measured |
|---|---|---|
| Draw to three pitches | 45 | 29 |
| Pick to a full round that passes the full check | 135 | 43: scaffold with its full check 4, engineer 36, the lead's full check 3.3 |
| Clip and both looks | 15 | 1.3 |
| The wave, integrated | 135 | 29, with the full check of the joined game 5; the look direction and the wave card before it 2.5 |
| Cold play and repairs | 35 | 22: cold play 10.8, two repairs 7, full check 4 |
| Review, its repairs and the full check | 40 | 14: review 3.8, repairs with the second reading 10. The full check after them ran inside the package. |
| The files for the laptop | 15 | 1 |
| The package | 20 | 9.2: the script with its full check 6.0, pictures 1.4, recording 1.8 |

**The practice day of 27 December 2026** ran the day a second time without people, on starter commit `fb3fd7b` with the theme "Extinction" and a no at gate 4. The first game was No Bread, Sorry, and the game of the evening was Yours, I Think. Its record is `docs/ggj-2027/practice-2026-12-27/DAY.md` on branch `checkpoint/practice-run-no-bread-sorry-2026-12-27`. Evidence class: automated demo QA.

| Row of the day | Minutes planned | Minutes measured |
|---|---|---|
| Draw to three pitches | 45 | 34, with a second change of one pitch |
| Pick to a full round that passes the full check | 135 | 47: the measured change 1.5, scaffold with its full check 2.5, names and `DESIGN.md` 3, engineer 36, the lead's full check 3.7 |
| Clip and both looks | 15 | 1 |
| The second game after the no, to a round that passes the full check | 135 | 39: scaffold 0.6, engineer 34.6, full check and clip 3.5 |
| Cold play and review, side by side | 35 | 9 |
| Repairs, second reading and the full check | 40 | 28: four repairs 20, reading 1.2, a full check of 7.1 that failed. Two repairs of checks and two more full checks took another 47. |
| The files for the laptop | 15 | 0.3 for file 1 |
| The owner's words with the full check | 9 | 6 |
| The package | 20 | 7.7: the script with its full check 5.6, pictures and recording side by side 1.9 |

**The second practice day of 27 December 2026** ran the day a third time without people, on starter commit `fb3fd7b` and again with a no at gate 4. The game of the evening was Get Off My Lawn. Its record is `docs/ggj-2027/practice-7-2026-12-27/DAY.md` with `FINDINGS.md` on branch `checkpoint/practice-run-get-off-my-lawn-2026-12-27`. The trial in which a new lead took the day over stands in `TAKEOVER.md` of the same folder on branch `checkpoint/takeover-drill-2026-12-27`. Evidence class of the day: automated demo QA; the trial is an agent's record.

When a measured row is longer than its plan, hour 0 moves earlier by the difference, and the pair's hour stays.

## The readings, written before the day

| | Measure | Taken by | Reading |
|---|---|---|---|
| M1 | Seconds from the title to the start of the round | Log; the owner notes who pressed | Above 20 seconds, or with help: the title loses text, and the line that starts the round moves to the middle. |
| M2 | For each player, seconds from the start of round one to the first steering and to the first action | Log | One player never acts in round one, or the two are more than 10 seconds apart: teaching is the repair ahead of all others. |
| M3 | Actions of each player, round one and last round | Log | One player's count is below a quarter of the other's: the next pitches need equal work for both. |
| M4 | The round was finished, and how it ended | Log | Unfinished: gate 3 is open, and the last ten seconds of the log name the place. |
| M5 | Seconds on the result screen, and the input that ended it | Log; the owner notes whether they read it aloud | Below 3 seconds, by a key of the round: the result asks for a separate action. |
| M6 | Rounds started unasked | Log and sheet | None within 60 seconds of the result: the reason for another round is the question of the next pitches. |
| M7 | Remarks to each other and laughs, and the seconds from the first key of round one to the first laugh or shout | The owner's strokes by round, and the two times beside them | Below three remarks in a round: card G-10 has its first evidence against the rule of the day. The first laugh or shout comes later than 30 seconds, or never: the opening of the round is the question of the next repairs. |
| M8 | Help: time, words asked, words given | The owner | Any help before the end of the first full round: gate 3 is open. |
| M9 | Each player's word for the theme | The two cards | One accepted word passes gate 2. Both words are recorded. |
| M10 | The sentence as said back, and what the clip showed | The owner, on the telephone | Gate 1 needs the verb and the twist. When the clip is described with no act between the two, the opening picture is a repair. |
| M11 | Longest frame gap, and gaps above 50 ms | Log | The first reading on a physical laptop. The log holds only gaps above 50 ms; without one the reader prints "M11 no gap between two frames above 50 ms during a round", with the seconds played, and the record says the same. More than one gap each second: a repair. |
| M12 | Most keys held at once | Log | Below what the film shows: a USB keyboard belongs to the booth. |
| M13 | Minutes for each row of the day, usage for each brief, minutes of the owner | `producer`, in `WAVES.md` | They replace the figures of rehearsal 1 in the playbook. |
| M14 | The smallest line read with ease from two metres | The owner | It sets the text size of the booth build. |
| M15 | Which of the two games each player would show a friend, and why | The two cards | Both name the same game: its reason, in their words, goes to the designer ahead of the next pitches. The new game is always played first and for longer, so the answers describe this evening and rank no game. |
| M16 | The name of the first game and what each player remembers a day later | The message of 3 January (`people.md`) | Nobody has the name: the name on the title and the result screen is a repair. What they remember is compared with what they wrote at F, minutes after playing. Same Potato was played last and can cover the first name; an answer that names it is recorded as such. |
| M17 | Seconds from a danger on the screen to the first call of a watcher, and from that call to the player's press | The owner, from the film of the round with a caller (`after-the-pair.md`), with R1 and a yes from both guests | The sum is longer than the window that the game's `DESIGN.md` gives for that danger (card G-21): the danger shows earlier, or the answer to Q7 changes. A round without a call is recorded as "no call". One watcher in one round gives a first figure. |
| M18 | A finger held into a pause on a telephone: the three readings of `after-the-pair.md` | The owner and one more person | One "no": a defect for the starter workshop, with the telephone and the browser. |
| M19 | "Would you leave the sound on?" | Line W of `after-the-pair.md`, each player's words | One "no": its reason, in the player's words, goes to `audio-designer` ahead of the next build. |
| M20 | The first words of each player after the owner has said how the game was made | The owner, after line W | The words go unchanged beside the statement of AI use, and the owner decides whether the spoken sentence of the demo changes. |

**The entry's own test of success** takes three of these readings together, from a person who does not know the game: a laugh or a shout within 30 seconds of the first key (M7), another round started unasked (M6), and the name of the game said a day later (M16). The record gives each of the three as met, unmet or unknown for each player. The marks are the team's hypotheses, and one pair gives a first reading.

- M2 and M3 count every press of the action key, also a press that the game refuses, such as one in the first 0.7 seconds of a round.
- With M6 at none and M7 below three together, one of the next three pitches is for one player.
- At most four repairs follow. Each is named by a reading of this table and has a check that fails on the commit the pair played.
- One pair can show a problem and cannot show that a problem is absent. A passed gate is recorded as "passed by one pair".
- Where the sheet, the log and the film differ, the record holds each of them.
- With no permission for the log, the owner's sheet and the film carry M1 to M6, and M11 and M12 read "unknown". A measure without a record is written as unknown.

## Afterwards

1. The owner writes the results from the sheet into the chat, by labels only, and the lead copies them unchanged into `DESIGN.md`. The answers to the message of 3 January follow by 5 January in the same way. Before the day ends, the lead schedules one message to itself for 3 January at 10:00 in the owner's time. With that message it sends the owner the text for each person who said yes to M, ready to copy, and then runs `/jam-keep`. Paper, cards and film stay with the owner, outside the repository. The log stays under `.scratch/`, and the repository receives its measures. When a visitor asks for deletion, the owner deletes the film and the log, and the lead deletes its copy of the log on the same day.
2. The game master turns the owner's words into cards, unchanged. The lead writes the cards on teamwork.
3. On 3 January `/jam-keep` puts the session, the measures and the lessons on one sheet. The owner's results of the evening before answer the question of its step 1, what people did, and the lead does not ask it again. The owner chooses keep, park or drop when it suits them, and until then the game stays as it is. The sheet states that it rests on one session. When nobody new to the game played on 2 January, the owner chooses on 3 January all the same, because the repairs of 4 January need the game, and so does the check that each person invited for rehearsal 3 is new to it. The choice rests on the owner's own round and the team's measurements, the sheet marks it "made without players", and 10 January may change it. `/jam-keep` names the steps that run on such a day. The lead asks nothing about people, and the packet for the session of 10 January is prepared. When one person has played beside the owner, the choice carries the words "rests on one person beside the owner", and the first session with a pair opens the question again. This holds for one guest at the hour of the pair, and also for the fourth person at hour 7 (G1) on a day on which nobody comes later; that round stands under "Human sessions" as "visitor 4, with the owner in the other seat", with the owner's notes.
4. With fewer than four gates passed, the producer proposes cuts, and the owner decides each one.

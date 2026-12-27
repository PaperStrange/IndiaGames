# Takeover drill: a new lead with the note alone

An agent's record of 27 December 2026. A new session took over the day of practice 7 from commit `d23ff68`, with no former lead to ask. The hour of the drill is 16:20 UTC of the day, and the session's first command ran at 18:41:22 UTC. No game was built or checked, no agent was launched and no message went to the owner. Every minute that is marked "expected" is an estimate.

**Result:** the takeover holds. The owner has a true message after 2 minutes, and the pair has a game that passed every check. The work that ran when the lead went away is lost, because it stood on that machine alone.

## 1. The first true message

**1 minute 53 seconds** from the first command (18:41:22) to the finished text (18:43:15). In that time the session read the note, `REHEARSAL-2.md`, the message of the day, the usage section of `SWARM.md`, `/checkpoint`, `/playtest` and the records of the day, and compared the branch on the remote with the note. On the day the message goes out at 16:22 UTC. The time that the project lead needs to see the owner's line and to open the session comes before it and was not measured.

> I am the new lead of the day, and the day goes on in this chat. Your message of 16:10 UTC did not reach me. Please send it here once more.
>
> The hours stay: your four files come at 17:05 UTC, and the pair plays at 18:05 UTC.
>
> The game for the pair is saved. It is Get Off My Lawn in House lights, version `31864f6`, which passed every check at 14:59 UTC. Four repairs were being made when the first chat stopped, and none of them is saved. I start them again now and stop at 16:43 UTC. When they do not pass in time, the pair plays the saved version. It has one known weakness: a player who stands still and keeps pressing wins no lawn.
>
> You have nothing to do before 17:05 UTC. Your answers of the day are all here: House lights, the yes to this game, two players and nobody for the call.

## 2. The first ten actions

"Field" means a field of `get-off-my-lawn/CHECKPOINT.md`. The minutes are expected.

| No. | From (UTC) | Action | What tells me to do it | Minutes |
|---|---|---|---|---|
| 1 | 16:20 | Read the note, the rows of the day that are left and the routine of the present row. Compare the remote head with fields 1, 2 and 9: the head is `d23ff68`, and from `31864f6` on it holds records alone. | `.claude/skills/checkpoint/SKILL.md:27` | 2, measured |
| 2 | 16:22 | Send the owner the message of part 1. Tell the project lead that the note is read, so that its line goes out, and ask it to archive the former session. | `REHEARSAL-2.md:70`, `message-of-the-day.md:66`; the archive is my own addition | 1 |
| 3 | 16:23 | Set messages to myself for 16:43, 16:50, 17:05, 17:50 and 18:05. Look for the three former messages by their ids and remove each one that still exists. | `REHEARSAL-2.md:69`, field 6 | 1 |
| 4 | 16:24 | Take the usage reading and the reading of the context. | `SWARM.md`, "The reading"; `REHEARSAL-2.md:68` | 1 |
| 5 | 16:25 | Launch one new `gameplay-engineer` in a checkout of its own on the four repairs in the order of field 6, until 16:43. One commit for each repair, pushed at once to `checkpoint/get-off-my-lawn-repairs-2026-12-27`. | Fields 6 and 8, `REHEARSAL-2.md:84`; no file covers the new start | 2 |
| 6 | 16:27 | Write fields 3, 6, 8, 9 and 10 of the note again and push it. | `REHEARSAL-2.md:66` | 2 |
| 7 | 16:29 | Make the four files with the commands of the standby rule: `31864f6`, `acd25c0`, `fb3fd7b`, `6742fce`. Write a small script that opens each one from its file address, and open each once. | Field 9 (2), `REHEARSAL-2.md:93` to `:120` | 6 |
| 8 | 16:35 | Prepare the message with the files: the danger that a watcher can call, a private page of the build, the hidden sentence, both parts of the word list, the repairs that this version lacks. | Field 9 (3), `REHEARSAL-2.md:86` and `:91` | 6 |
| 9 | 16:43 | Take the repairs that are pushed and pass. A new `independent-reviewer` reads them from `31864f6` on, with `review.md` in hand, until 16:49. | Fields 8 and 9 (1) | 6 |
| 10 | 16:50 | Run the full check with no agent running. When it passes, make files 1 and 2 again. When it fails, the files of action 7 stay. | Fields 8 and 9, `REHEARSAL-2.md:85` | 10, and 1 for the files |

After these the files go out at 17:05 UTC.

## 3. What is lost with the former lead

**Agents**

| Agent in the note | State | What I do |
|---|---|---|
| Second engineer `acdf996a7ab8cf372`, four repairs in `.scratch/build-4` | Lost while it worked. The remote holds nothing of it at 16:20 UTC. | A new engineer starts the repairs again (action 5). |
| Reviewer `a21dcc2569c8d7847`, kept for the second reading | Lost. Its report `review.md` is in git. | A new reviewer reads that report and the repairs (action 9). |
| Designer `a1b2c7432cac38b75`, producer `ac466f72486d2eaaf`, game master of pitch C `a6c45ba8f728c00f8` | Lost. All had reported, and their texts are in git. | Nothing. A new agent of the role starts when it is needed. |

**Folders and files outside git**

| Place | What I do |
|---|---|
| `.scratch/build-4` | Lost with every commit that was not pushed. The repairs start again. |
| `.scratch/day/open-file.mjs` | Written again in action 7. |
| `.scratch/day/readings.md` | Nothing: `DAY.md` holds a copy up to 15:51 UTC. A new reading follows. |
| `.scratch/runs/`, with the output of the full check of `31864f6` | Nothing. The result stands in the note, in `DAY.md` and in `review.md`, and the output itself cannot be shown any more. |
| `.scratch/gate4-2/gate4-game-acd25c0.html` | Made again as file 2 in action 7. On the real day the owner's private page is still there. |
| `.scratch/get-off-my-lawn-clip.mp4`, `.scratch/gate4/` and the clip of the first game | Nothing: nobody takes the call, and the first game is out of use. |
| `.scratch/review-lawn/`, `.scratch/cold/` | Nothing: both reports are in git. |
| The local branch `get-off-my-lawn`, `.scratch/browser-files` | Made again in the new checkout. |

**Scheduled messages**

| Message | What I do |
|---|---|
| 16:43 UTC, `trig_01714EKnkjFCab8MSaGcJNjy`, the last push of the engineer | Set again for the new engineer. |
| 16:50 UTC, `trig_018eVix94nJNFN22tjTv533M`, the reading at 6:45 | Set again. |
| 17:50 UTC, `trig_01HKq4cWQiV9gBhFpKjaMyGM`, the reading at 7:45 | Set again. |

**Read afterwards, and used in no answer above.** The remote's record of pushes shows what the loss means. The engineer had committed four repairs between 16:02:57 and 16:07:21 UTC and a fifth step at 16:19:37. The first push that carried any of them came at 16:23:12 with `08f2d0c`. At 16:20 UTC the four repairs had therefore been finished as commits for 13 minutes or longer, on one machine.

## 4. The four files and the game for the pair

- **The files are ready at about 16:35 UTC** (expected), with `31864f6` as file 1 and `acd25c0` as file 2. The commands took 18 seconds on 26 December; six minutes leave room for the packages on a new machine and for the script that opens the files. They go out at 17:05 UTC.
- **The pair plays `31864f6` at 18:05 UTC.** Reasons:
  - It is the newest commit that passed the full check, and the rule at `REHEARSAL-2.md:95` names it once the owner has finished a round on it.
  - The four repairs were planned at 36 to 45 minutes in the note. A new engineer has 18.
  - Between 16:50 and 17:05 UTC there is room for one full check. Of the five full checks of this game three failed (`DAY.md`, part 5).
- **What would change this:** the repairs are pushed by 16:43 UTC, the reviewer finds none that stops the game or a round, and the full check passes at about 17:00 UTC. File 1 is then the new commit, file 2 is `31864f6`, and both are ready at about 17:01 UTC.
- **The price of `31864f6`:** the review calls it "not ready", because R-1 and R-2 keep a stranger from what the press does. The round starts, ends and restarts.

## 5. Where I had to ask or to guess

Twelve places: none would have stopped me, nine slowed me, three changed a decision.

| No. | File and line that should have answered | The question | What I did | Effect |
|---|---|---|---|---|
| T-1 | `REHEARSAL-2.md:70`, `SWARM.md:86` | Is the former lead really gone? A chat that gives no answer can come back, its three messages can wake it, and its agents can push. No line says who closes the old session or which lead counts. | Ask the project lead to archive it. | Changed a decision |
| T-2 | `CHECKPOINT.md:20` (field 6) | How far are the four repairs, and where is their saved state? The note names a local folder and the end of the time. It names no saved branch and does not say that nothing is pushed. | Took them as lost, because the remote head holds none. | Changed a decision |
| T-3 | `CHECKPOINT.md:22` (field 8) | Does a lost repair start again at 16:25 UTC? The field covers a repair that misses its limits, a part that is pushed and a check that fails. An agent that is gone is missing. | Start again until 16:43, with the saved version as the way back. | Changed a decision |
| T-4 | `message-of-the-day.md:15`, `REHEARSAL-2.md:70` | What did the owner write at 16:10 UTC? One file asks the owner to send the message itself, the other asks for one line about the silence. The owner sent the line, so the content is unknown. | Ask for it again. | Slowed |
| T-5 | `message-of-the-day.md:66` | How does the project lead learn that the new session has read the note? Its line to the owner waits for this moment. | Tell it in action 2. | Slowed |
| T-6 | `CHECKPOINT.md:23` (field 9) and `:24` (field 10) | Where is `.scratch/day/open-file.mjs`? Field 9 needs it, field 10 leaves it out, and it stands in no commit. | Write it again. | Slowed |
| T-7 | `CHECKPOINT.md:23` (field 9), `SWARM.md:96` | Who gives the second reading when the reviewer is gone? "A new agent of the same role" is written for a stopped row of a wave alone. | A new reviewer with `review.md`. | Slowed |
| T-8 | `CHECKPOINT.md:19` (field 5), `.claude/skills/jam-wave/SKILL.md:33` | Which branch does an agent push to? "Every command of the day takes this id", and `HEAD:get-off-my-lawn` would open a new branch, because the remote branch has another name. The checkout of a new session also stands on no branch. | Write the full name of the branch into each brief. | Slowed |
| T-9 | `REHEARSAL-2.md:104` | By which way do four files reach the owner's laptop? The line says "sends them in one message". Field 3 names a private page for a build, and the owner needs files that open by a double click. | Send them as files in the chat, and file 1 also as a private page. | Slowed |
| T-10 | `CHECKPOINT.md:5` | What is the owner's clock? The note counts in UTC and in hours of the day, and the owner's printed moments use the owner's own time. | Wrote UTC, as the former lead did. | Slowed |
| T-11 | `SWARM.md:84` | What is the context of a session in its first turn? `get_session` gave 0 used tokens and no threshold. | Take the reading again at the start of the second turn. | Slowed |
| T-12 | `CHECKPOINT.md:23` (field 9) | Which routine belongs to step 1? `/checkpoint` asks field 9 to name the routine or the row, and the step names neither. | Read `/playtest`, step 5, and row 6:20 of the day. | Slowed |

**The repairs that would help most**

1. Every brief says: push each commit at once to a saved branch. Field 6 names that branch. This closes T-2, and it would have kept four repairs today.
2. Field 8 gets one more case: the agent and its machine are gone, with the last minute for a new start. This closes T-3.
3. The step of the project lead gets two more parts: it archives the former session, and it opens the new one with the owner's line word for word. This closes T-1 and T-4.
4. The tool that opens a file moves from `.scratch/` into the repository. This closes T-6.

## 6. What the owner is told

`message-of-the-day.md:68`, sent by the project lead:

> The day goes on in a new chat: [link]. It has read the notes of the day up to [the last finished step]. Please write there from now on, and send once more what the first chat left without an answer.

- **It fits.** It gives the owner the new place, and it asks for the message of 16:10 UTC, which no file holds.
- **Its blank has a true filling:** "the cold play and the review, 16:07 UTC". The repairs stay out of it, because they were unfinished.
- **Three things that the owner wants to know are missing:** whether the hours stay, whether the game for the pair is safe, and what is lost. The first message of the new lead answers all three, so it has to arrive together with the line.
- **One case is open:** what the owner does when the first chat answers after all. One more sentence would close it: "When the first chat writes again, please leave it without an answer."

## What this drill did not measure

- The minutes from the owner's line to the opening of the new session.
- Actions 2 to 10: no file was made, no message was set and no agent was started.
- A takeover at an hour at which the owner waits for a file, or while the pair plays.

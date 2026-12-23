# The stage: a plan backwards from 15:00 on the last day

Written on 23 December 2026 for the lead and the judges of this plan. A git-ignored working file. State read: `main` at commit `295eed7`.

**Evidence classes.** "Source": a page or a file read in full; `S1` to `S32` are the addresses in `ground-showcase.md`, whose author read them. "Measurement": a measurement of this project, with its file. "Inference": this planner's own conclusion. Nobody outside the team has played, seen or heard a build. What a room does, likes or remembers is a hypothesis in every line of this file.

## The two minutes this plan works back from

Inference throughout, except where a class is named. The times of the owner's site (uploads from 14:00, demos at 15:00, awards at 17:00) are from `BRIEF.md`. Forty teams in 90 minutes would leave 135 seconds for each team, cables included (calculation in `ground-showcase.md`). The demo therefore takes 105 seconds from the opening word to the closing word.

| Second | The room sees | The room hears | The owner | The two players |
|---|---|---|---|---|
| Before 0 | The title in large letters. Behind it two figures already play and hit each other. | The host | Presses F once on the keyboard: full screen, and the browser now allows sound | Stand at the two ends of the table. They were asked at the owner's table an hour earlier and have played one round there. |
| 0 to 10 | The same picture | The one sentence | Says it, and stops | Look at their side of the title, where their key is drawn |
| 10 to 20 | Both halves of the title light up, one after the other | A sound for each player | "Left is one, right is two. Go." | Each presses the own action key |
| 20 to 35 | The act of one player against the other, within 15 seconds | One loud sound, and the shout of the player who was hit | Silent | Play |
| 35 to 50 | **The moment of the room**: something the watchers see coming ahead of the players | The room calls out | Points at it once, and stays silent | Hear the room and act on it, or fail to |
| 50 to 70 | The clock becomes large | The music rises | Silent | Behind by one act |
| 70 to 80 | The lead can change until the last second, by an act of a player | The loudest sound of the game | Silent | The act |
| 80 to 90 | The result: the winner as a large figure, and the name of the game as large as on the title | The ending | Lets the room react | Look at the result, which stays |
| 90 to 105 | The same picture, with the name | The sentence on the team, then the name as the last word | "One person and a team of AI agents made this here in 48 hours. It is called …" | Go |

What each ballot or jury has to take along is one picture (the moment of the room), one sentence and one name. The vote may come up to two hours after the demo, with every other game in between.

**Who plays.** Two people who have played one round at the owner's table on that day. They are guests, so their surprise belongs to them, and they know their key. The owner works solo and speaks, so the owner's hands stay off the keys. Rehearsal 3 measures this choice against two complete newcomers (package Q11).

**What goes wrong on the screen, and the answer beside the keyboard**

| Trouble | Known from | Answer |
|---|---|---|
| The laptop does not connect | S6, S19 | Two adapters in the bag; the build and the film on a USB stick for the site's own computer |
| No sound | S20 | A cable of the owner's own and a small loudspeaker. The picture carries the moment without sound |
| A start by gamepad stays silent | MDN, "User activation" (https://developer.mozilla.org/en-US/docs/Web/Security/User_activation, text of the page read on 23 December 2026): audio needs an earlier key, click or touch, and the page names no gamepad event | The owner's key F ahead of the opening word |
| Keys are lost when two people hold several | S32; step 2 of `sheets/laptop-check.md` | A USB keyboard. Two gamepads as the second way |
| Another shape or fewer pixels | `ground-showcase.md`, finding 9: the picture keeps its content and shrinks | Texts from 32 units, scores and clock from 48 |
| No network | S13, S21 | The one file opens by double click (measurement, `ground-kit.md`, finding 7) |
| A press removes the result while the owner speaks | Measurement, `ground-kit.md`: after 2 seconds any Space or Enter starts the next round | The stage setting of Q6 keeps the result until the owner's key |
| The game stops | Inference | The film of one full round runs, and the owner speaks over it. S19 recommends this form for large sites |

## 1. What decides the award

1. **The people who vote saw the game in a room, together with many others.** At three events the jammers voted and at three a jury judged, two of these with both (source: S1 to S6). At the owner's site the deciders are unknown (`BRIEF.md`). The demo is the one form that all of these have in common (inference).
2. **A game that gives the watchers something to do has a documented case of an award after a showing.** The winner of the finals of Nordic Game Jam 2015 was moved by the noise of its audience, and a jury member called it exciting to watch in performance (source: S2). One case shows that it can happen (inference).
3. **The room has to understand within one sentence and see the game run.** Judges at three hackathon events and one organiser of company jams state this (source: S13, S14, S15, S5). None of them is a site of this jam.
4. **The team's pitches and games do not yet hold a turn at the end.** In nine rounds of Same Potato that reached the last ten seconds, two bots changed the winner in one; in seven the lead changed for the last time before that (measurement: `plan-2/stage/lead-timeline.mjs`, seeds 1 to 10, output `lead-same-potato.txt`; seed 2 ended 27 seconds early with one player out of coins). Bots are no people. That a late turn moves a room rests on one account, S18 (inference).
5. **The pitch step does not ask for the moment of a room.** `/jam-kickoff` step 1 asks what a bystander sees in ten seconds, and Q2 of `sheets/pitch-table-questions.md` asks for an act and a shout between the two players within 15 seconds. Neither asks what the watchers call out, at which second, or whether the lead can still turn. The routine does not name that sheet (source: both files read in full; `ground-kit.md`, table of the 48 hours). Of nine drilled pitches the game master called none strong (source: `PITCH-DRILL-2026-12-22.md`).
6. **The name and the picture have to outlive the other demos.** The name stands on the result at 60 of 1080 pixels, about a third of its height on the title (measurement: `ground-kit.md`, finding 7). The sheet for the demo asks for the name directly after the closing word (source: `sheets/gates-5-and-6.md`), while a vote comes later (inference).

## 2. Packages

Branches of the kind `plan/`, `design/` and `checkpoint/` follow the naming rule of `CLAUDE.md`. Between the named commit of 31 December and the end of rehearsal 2, no package below changes the starter on `main`. The usage week is at 43% on 23 December and starts again on 26 December at 09:00 UTC, so Q1, Q2, Q6 and Q10 start today, and Q3, Q4, Q7 and Q9 start on or after 26 December.

| Id | What is built or done | Session | Branch | Days | Exit test | What it changes on the demo day |
|---|---|---|---|---|---|---|
| Q1 | **The practice day of today, confirmed, with the stage added.** The three pitches answer the questions of Q2 from its draft. After the package is made, the practice lead writes the card of the demo and makes a silent film of a full round. | Practice lead | `checkpoint/practice-run-<slug>-2026-12-23` | 23 to 27 December | The unzipped file plays a full round from `file://` by real key events. A table holds minutes from freeze to package, seconds from start to the opening act against the other player, and the last change of the lead on ten seeds. | The last six hours have been run once, so the build stands ready at 14:00, when a jury may walk past. |
| Q2 | **The stage questions of a pitch.** Three new questions in `sheets/pitch-table-questions.md`. Q7: what do the watchers see earlier than a player, which one or two words do they call out, and at which second (30 at the latest)? Q8: which act of a player still changes the winner in the last ten seconds, and in which share of bot rounds does it (one in four at least, a team hypothesis)? Q9: what does the last picture show that a voter could draw from memory two hours later? The third limit becomes a round of 60 seconds that ends by its clock whatever both players do. The nine drilled pitches are answered as the example. | Rehearsal desk | `plan/pitch-stage-questions-2026-12-23` | 23 to 28 December | Q7 to Q9 stand in the file with nine worked rows. A `game-master` with a fresh context and only this sheet names the weakest of three unseen pitches with a second or a share for its reason. | The game has a moment for the room, because the pick at hour 1 was made by it. |
| Q3 | **The routines know the stage.** `/jam-kickoff` names the pitch sheet in step 1 and asks the owner to say each sentence aloud before the pick. `/jam-wave` puts the moment of the room on the Must list ahead of every other row. `/jam-ship` ends with the demo: card, film, two copies on USB, the pair asked at the table. `PLAYBOOK.md` replaces its last three rows by the owner's site's day: last code change 13:00, link read back and upload 14:00, table open for a jury 14:00 to 15:00, demo 15:00. It joins the lines of P9 that are already on their way. | Routine queue | `plan/stage-routines-2026-12-26` | 26 to 30 December | `/pr-review` reads "ready". Each command and each sheet that a routine names exists on `main` (a search prints every name with its file). The practice lead of Q4 follows step 1 as written and needs no further question. | Nobody improvises the last two hours. |
| Q4 | **A pitch drill for the stage.** Three past themes of the jam that no drill has used: "Duality", "Roots", "Lost and Found". Three pitches for each, checked with Q1 to Q9. A pitch that is called repairable is rewritten once and checked again by another `game-master` run. One of three uses a rule trick of the owner, and one comes from outside the owner's taste. The seven practice themes stay untouched. | Practice lead | `checkpoint/pitch-drill-stage-2026-12-28` | 28 to 30 December | For each theme at least one pitch passes the second check as "strong", with its second for Q7 and its model share for Q8 written down. A theme without one is recorded with the question that stopped it, and that question enters the designer's brief through Q3. | The hour of the pick yields a pitch that can carry a stage. This is the package with the largest effect on the game itself. |
| Q5 | **P12, confirmed.** At most three repairs, a fresh scaffold, one named commit. No part of the demo build enters it. | Starter workshop | `fix/starter-of-the-day-2026-12-31` | 28 to 31 December | A fresh clone passes `new-game.sh`, install, `npm run check:quick` and `npm run check`. The commit stands in `REHEARSAL-2.md`. | The pair of 2 January meets a build whose failures can be understood. |
| Q6 | **The demo build, confirmed, with a stage setting.** From the brief: a way back to the title, a return after a time without input, play on the title by the bot policies, full screen, a size setting, start and pause by gamepad. Added: key F gives full screen and unlocks the sound with one press; the stage setting keeps the result until the key for the title is pressed and switches off the return after idle time on play and result; the name on the result has the size it has on the title; texts from 32 units and clock, scores and winner from 48; drawing at 1920 × 1080; no mouse pointer; the play on the title opens with an act of one player against the other within 5 seconds. | Starter workshop | `plan/starter-demo-build-2026-12-23` | 23 December to 4 January; merged 3 or 4 January, after rehearsal 2 | Real keys in the browser suite: after F, `document.fullscreenElement` is set and the audio context runs; 20 presses of Space and Enter over 30 seconds leave the result in place, and the title key leaves it; the smallest text is 48 of 1080 pixels and the clock 72, at 1920 × 1080; at 1024 × 768 no text leaves the picture. Physical gamepads are tried by the owner on 10 January. | The room sees play before the owner speaks, reads the clock from the last row, and keeps the winner and the name in view. |
| Q7 | **The timeline of the lead as a command.** `npm run stage:rounds -- <seeds>` plays bot rounds in stepped time and prints for each: the second of the opening act against the other player, the number of changes of the lead, the second of the last one, whether the winner changed in the last ten seconds, and what ended the round. `plan-2/stage/lead-timeline.mjs` is the working model. | Starter workshop | `plan/starter-stage-rounds-2026-12-28` | 28 December to 5 January; merged after rehearsal 2 | On Same Potato, seeds 1 to 10, it prints the values of `lead-same-potato.txt`; two runs give equal output. A game whose rule holds no act between the players makes the command stop with a message. | Q8 of the pitch is measured on the running game at hour 6 and again at hour 36, so a flat ending is found while there is time for a rule. |
| Q8 | **The great moment.** Impact in three strengths in `src/feel.js`: small, clear, and one that belongs to the decisive act and to the end alone, with a short halt of the picture, a large figure and one word. In `src/sounds.js` the music rises in the last ten seconds, and the decisive act is the loudest sound. With reduced motion the picture stays still and keeps the word. | Starter workshop | `plan/starter-great-moment-2027-01-03` | 3 to 8 January | Caused by real keys in the suite: the third strength appears for its two events and for no other. In the rendered sound the decisive act lies at least 6 dB above the music of the last ten seconds, and the peak stays at or below −1 dBFS. The owner's ear answers on 10 January from the last row. | One moment is larger than all others, so the room knows when to react. |
| Q9 | **The looks on a projected picture.** `slant` and `house-lights` are measured in the running starter through the model of the far view of `LOOK.md` (160 × 90 pixels, white to black 7 to 1), at the sizes of Q6. Each look gets a result screen with the winner as a figure of at least a third of the picture's height. A third look from the owner's five picks follows once both pass. | Look studio | `design/looks-for-the-stage-2026-12-26` | 26 December to 7 January; merged after rehearsal 2 | In the model, each player reaches 3 to 1 against its ground and clock, scores and winner reach 4.5 to 1, on every screen and in three languages, with the count of texts read above 0. The model's 7 to 1 is an assumption; the owner's reading on 10 January replaces it. | Two players can be told apart from the last row, and the last picture is one figure and one name. |
| Q10 | **The stage sheets, the film and the bag.** `sheets/stage.md` holds the table of the two minutes above, the table of troubles, and the card in five lines with the name as its last word. A film of one full round is made with the existing `capture-play.mjs clip --seconds`, with no sound, for the owner to speak over. A bag list: two adapters, sound cable, loudspeaker, USB keyboard, two gamepads with cables, USB stick with the build and the film, power. A message with the questions to the owner's site, written into the chat for the owner. | Rehearsal desk | `plan/stage-sheets-2026-12-23` | 23 to 30 December | `/pr-review` reads "ready". The film of a 60-second round exists, `ffprobe` prints its length, and it opens from the USB folder with the network off. A `playtester` with the sheet alone writes back the order of the two minutes with no gap. | A failure costs seconds, and the owner speaks five lines that were written in calm. |
| Q11 | **Rehearsal 3 becomes a rehearsal of the stage.** `REHEARSAL-3.md` changes at its Sunday hours: two demos in place of one. Demo A is played by pair A, which has played one round at the table. Demo B is played by pair C, which has seen nothing. The one that starts is drawn by a coin. In between, the sound cable is pulled once and the browser closed once. All visitors who watched write on a card "what happened in it" and "what was it called". The day after, they get the same two questions once more by message. | Rehearsal desk writes, the lead of the day runs it | `plan/rehearsal-3-stage-2027-01-03`; the game on its own branch | 3 to 11 January | Times by stopwatch and film: cable to title at most 30 seconds, opening word to closing word at most 105, seconds to the opening act between the players for A and for B, seconds from each trouble to a running picture. Number of cards with the right name on the day and one day later. The watcher reads clock, scores, winner and name aloud from the last row. | Who plays, how long it takes, and what is left after a night are known from people. |
| Q12 | **Prep Week: at most four repairs, then one named commit.** Each repair is named by a value of Q11 and has a check that fails on the commit of 10 January. The answers of the owner's site enter the playbook and the card. The practice lead runs hours 42 to 48 once more on the named commit with the game of rehearsal 3. | Starter workshop for the commit; practice lead for the run | `fix/starter-of-the-jam-2027-01-18` | 11 to 22 January | A fresh scaffold passes both checks on 21 January. From freeze to a play link that was read back and played, the clock shows at most 60 minutes. From 22 January the starter, the routines and the sheets stay unchanged. | The jam starts from a kit in which every step of the last day has a measured time. |

```mermaid
flowchart RL
    award["17:00 awards"] --> demo["15:00 demo<br/>105 seconds"]
    demo --> Q12["Q12 named commit, 22 January"]
    Q12 --> Q11["Q11 rehearsal 3 on a stage<br/>10 January"]
    Q11 --> Q6["Q6 demo build"]
    Q11 --> Q8["Q8 great moment"]
    Q11 --> Q9["Q9 looks from afar"]
    Q11 --> Q10["Q10 sheets, film, bag"]
    Q11 --> R2["Rehearsal 2, 2 January"]
    Q8 --> Q7["Q7 timeline of the lead"]
    R2 --> Q5["Q5 named commit"]
    R2 --> Q2["Q2 stage questions"]
    R2 --> Q3["Q3 routines"]
    Q3 --> Q4["Q4 pitch drill"]
    Q4 --> Q2
    Q3 --> Q1["Q1 practice day"]
```

An arrow points to what has to exist earlier.

**What each rehearsal tries**

| Part of the two minutes | 23 to 27 December, agents | 2 January, the pair | 10 January, a room | 18 to 22 January |
|---|---|---|---|---|
| Moment of the room in the pitch (Q7, Q8 of the sheet) | Written, and measured with bots | The pitch is picked by it. The owner notes the second of the loudest reaction, read from the film afterwards. | The watchers call out, yes or no, and at which second | Repaired |
| The owner's words | A draft by agents | Spoken once alone with a clock, after the pair has left | Spoken twice before people | Spoken with the answers of the site |
| Two people at the keys | | The pair at one laptop, start to restart | Pair A and pair C, standing | Two gamepads and the USB keyboard packed |
| Picture from the last row | Model of the far view | Two metres (M14) | A large screen, read aloud | Sizes set from the reading |
| Sound in a room | Rendered levels | The owner's ear at the table | The owner's ear at the last row | Volume level written on the card |
| Troubles | The file without a network | The standby rule of `REHEARSAL-2.md` | Two troubles on purpose | The bag is checked |

**The jam week itself, for this lens.** Inference from the hours of the site: the owner invites a pair to the table on each open day, so that people in the room know the game before it is shown, and one of these pairs is asked for the stage. The last code change is at 13:00.

## 3. The owner's part

| Date | Minutes | Ask | The sentence of context that travels with it |
|---|---|---|---|
| 24 December | 15 | Register at your site, and send its organisers the message below. | "The awards at your site come two hours after a demo on a large screen. Who votes, how many minutes you get and which cable the screen takes decide what we build in January, and only the organisers know it. The message is ready to copy." |
| by 28 December | 20 | The quarter of an hour at your laptop with the file you already have, and one more line: the shape of the picture socket on the laptop (a photo of it is enough). | "Two people will share this keyboard on 2 January and later before a room. The five steps show whether it takes both players' keys and whether it is loud enough; the socket tells us which adapter goes into the bag." |
| 2 January | 165, in seven parts over the day | Rehearsal 2 as `REHEARSAL-2.md` describes it. After the pair has left, say the five lines of the demo card aloud once, with the stopwatch of your phone. | "Today two people play one of our games for the first time. At the end you speak the two minutes of the last day once with nobody listening, so that on 10 January it is the second time." |
| 3 January | 20 | Invite seven people for Sunday 10 January, and arrange a television or projector with its cable for that afternoon. | "On the last day of the jam your game is shown to a room. On 10 January we try exactly that with seven people who have never seen it. The invitation is ready to copy; the large screen is the part nobody else can bring." |
| 9 and 10 January | about 240 over two days, and 5 on 11 January | Rehearsal 3 with two demos. On 11 January send the visitors two questions. | "One demo is played by two people who have tried the game once, the other by two who have not. The better one becomes the form for the jam. The two questions a day later show whether anybody still knows the name, which is what a voter needs." |
| 20 January | 20 | Read the card aloud three times, pack the bag from the list, and answer: is the sentence about the AI agents spoken on the stage, yes or no? | "The kit is finished today and stays unchanged until the theme comes. The sentence about how you work can interest people or cost votes; no source we read measured which, so it is your word." |

The minutes for 2 January add up the owner's column of `REHEARSAL-2.md` without its option G1 (160) and five for the card. The 240 minutes are an estimate of this plan.

**The message to the organisers**, for the first ask. The rehearsal desk puts it into the site's language in the chat; no file of the repository names the site.

> Hello! I am joining the jam alone and will make a browser game for two players. Six short questions, so that my demo runs without trouble:
> 1. Who decides the awards (all participants, a jury, visitors), and which awards are there?
> 2. Which 48 hours of the week count for a team?
> 3. How many minutes does each team have on the stage, and may two people from the audience play?
> 4. Do I connect my own laptop, with which cable, and does the sound go through it?
> 5. May I try the large screen before 15:00 on the last day? What is its resolution?
> 6. Does a jury visit the tables before the demos?
> I work with AI tools and will say so in my submission. Is there a rule about that?

## 4. Left out

| Left out | Reason |
|---|---|
| A microphone that hears the room | On the stage it hears the loudspeaker and the presenter, and the browser asks for a permission. A call from the room to a player needs no device. |
| Watchers who join by phone | It needs a network and a server during the demo, and a network failure is the trouble that S13 and S21 report. |
| A machine as the second player | The seats are filled by two people who are asked beforehand. For a lone jury member at the table the owner takes the second seat. |
| More than two players | `src/modes.js` holds one and two. Two people beside a laptop fit a small stage, and a new number of players changes keys, halves and lessons. |
| A slide or a trailer ahead of the game | The title already moves, and the opening seconds belong to the sentence and to play. |
| A third practice day of 48 hours by agents | Q1, rehearsal 3 and the last six hours in Q12 cover each part once. What is missing is people in a room. |
| Help by the rule for the player who is behind | Cards G-16 and G-17 record that late help is felt as less fair. The late turn comes from an act that both players can do. |
| Music or voices recorded by the owner | The path for a sound file is missing in the starter, and nobody has heard the present sound. The owner's ear comes on 28 December, 2 January and 10 January. |
| A larger picture than 1920 × 1080 | The shape and the pixel count of the screen are unknown until the site answers. |
| Work on the four dashboard games | None of it is seen on the stage. |

## 5. The three largest risks of this plan itself

1. **The stage may decide less than this plan assumes.** At one event judges went to the tables before the stage (S6), and a site can judge from the submission or from play. The plan then has its effort at the wrong hour. What limits the damage: the build stands at 14:00, the demo build serves the table as well, and the first ask to the owner brings the answer. If the organisers name a jury at the tables, Q11 gives its second demo to a visitor who sits down alone with the owner.
2. **A rule made for the shout of a room can be a poor game for two.** The questions Q7 and Q8 of the pitch, the share of one in four and the 30 seconds are team hypotheses, and bots stand in for people until 2 January. What limits the damage: gate 4 asks the owner's hands before the first wave, the pair of 2 January plays with no audience at all, and one question of the sheet can go after that day.
3. **The most important evidence comes from one afternoon that depends on the owner alone.** Seven visitors, a large screen and about four hours of the owner on 9 and 10 January; nothing in the project has been answered by outside people so far. If fewer people come, one pair plays both demos in the order newcomer, then practised, and the comparison is recorded as weaker. If there is no large screen, the reading from the last row stays open and the sizes of Q6 rest on the rule of S22 and on the model.

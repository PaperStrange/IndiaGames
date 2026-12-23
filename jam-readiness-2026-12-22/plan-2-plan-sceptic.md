# The plan of the sceptic, 23 December 2026 to 24 January 2027

Paths are relative to `/home/user/IndiaGames/.scratch/looks-build/` unless they begin with `plan-2/` or `jam-readiness-records/`, which lie in `/home/user/IndiaGames/.scratch/`. Evidence classes: **source** (read in full), **measurement** (of this project), **inference** (mine). No person has played, seen or heard anything named here.

## What in the present course is waste, risk or self-deception

| | Finding | Shown by | Class |
|---|---|---|---|
| 1 | The team counts what agents can count. The starter holds 4,188 lines in `tests/` and 2,200 lines in `src/` with its scenes (`src/looks/` left out), and its full check has 54 unit tests and 94 browser checks. The number of rounds played by a person is 0. | `wc -l` in `templates/game-starter/`; `plan-2/BRIEF.md` | Measurement |
| 2 | On 22 December `main` received 16 merges. Twelve carry a branch name that begins with `plan`, `research` or `hub`; two of these twelve hold work on the starter, and the other ten hold records, sheets, studies or routines. | `git log origin/main --first-parent --merges` | Measurement |
| 3 | The weakest material is the idea. Of nine drill pitches the game master called eight repairable, one weak and none strong. No package of the plan of 22 December trains pitches again. | `jam-readiness-records/PITCH-DRILL-2026-12-22.md` | Source; the last sentence is a reading of `docs/jam-readiness-2026-12-22/PLAN.md` |
| 4 | The pull towards one kind of game comes from the pitch sheet. Its five limits demand two people, both acting from the opening second, 60 to 90 seconds, one action key each beside steering. Four of the ten awarded games at one screen are a fight or a brawl; the others include a hidden thief, a race for words on a conveyor belt and a party game with masks for emotions. The sample's code pulls less: Same Potato took away 316 of 372 lines of `play-scene.js` and 144 of 179 of `rules.js`, and reached a checked round in 43 minutes. | `docs/ggj-2027/sheets/pitch-table-questions.md`; `docs/ggj-2027/RESEARCH.md`; `diff` of the two source folders; `docs/ggj-2027/REHEARSAL-2.md` | Measurement and source; "pull" is inference |
| 5 | Two people at one device is a sound choice, and I tried to disprove it. The descriptions of 6 of 29 awarded games name several players; among entries with descriptions of similar length 1.9 of 29 would. | `plan-2/sceptic-tools/awarded-rate.py`, `length-control.py`, on the entry dataset | Measurement. The sample is small, and awarded games were chosen by who reported an award |
| 6 | The statement of AI use is silent on the starter, which was written from 4 December 2026 on. It also says "played each build", which is untrue after one night of agent commits. | `docs/ggj-2027/sheets/ai-statement.md`; `git log` of `templates/game-starter/` | Measurement; the second sentence is inference |
| 7 | The kit has no second way for the cloud sessions, the usage limit or the public address. The network and the laptop have a file and a USB stick for showing, and nothing for building. | `docs/ggj-2027/sheets/booth-setup.md`; search of `docs/ggj-2027/` | Source |

### The three assignments of today

| Assignment | Decision | Reason |
|---|---|---|
| Practice lead: a second full practice day | **Changed.** It runs only the steps that have no measured minutes: the draw with three pitches, one night, the export, the package, the recovery in a new session. The waves between them carry two rows at most. | The path from pick to the one file has its figures. A second well-dressed practice game would not be missed. |
| Starter workshop: the demo build | **Changed.** It keeps the way back to the title, full screen, start and pause by gamepad, the large text and the hidden pointer. The demo on the title and the return after idle time leave it. | A title that plays by itself needs new bots in each game: Same Potato took away 66 of the 68 lines of `src/bots.js`. An idle return can interrupt two people who talk, and the owner stands beside the screen at the demo. |
| Routine queue: P9 | **Confirmed**, and closed on 24 December. | Agents follow the routines, and no routine names `check:quick` or the two submission scripts (`plan-2/ground-kit.md`, finding 8). |

The freed days go to three things: ideas, practised on three past themes (Q6); the site, its rules and a possible partner (Q7, Q12); and other people's hands and voices in the game (Q5, Q8, Q10).

## 1. What decides the award

1. **An idea that people can repeat.** Judges of software hackathons say that they remember a project with a one-line identity they can tell each other. Source read in full: S13 and S14 in `plan-2/ground-showcase.md`, read there by its author. That this holds at the owner's site is inference.
2. **What happens among people in the room.** The awarded games name several players about three times as often as entries of similar description length (6 of 29 against an expected 1.9). Measurement of this project: `plan-2/sceptic-tools/length-control.py`. The winner of one large jam let the noise of the audience move the game (S2, read there by its author).
3. **Who votes decides which game wins, and the owner's site has not said who votes.** One vote per person, a ranking per team and a jury favour different games. Source read in full by the author of `plan-2/ground-showcase.md`, finding 1; the effect is inference.
4. **A game that is there.** A jammer has to be marked as attending, a project page has to exist, and the upload has to be finished by a fixed hour; the jam's own manual warns that its site is "very slow" at the end. Source read in full: https://global-game-jam.gitbook.io/ggj-manual/next-steps/structure-of-the-event. The page describes a jam from Friday to Sunday, and the hours of a site that runs all week are open.
5. **One quality made by a person can reach an award of its own.** Sites give separate awards for art and sound (`docs/ggj-2027/RESEARCH.md`), and one site praised its art winners for working without AI (S4 in `plan-2/ground-showcase.md`). A drawing or a voice of a person in the game therefore has a value that agents cannot supply. Inference from these two.
6. **The number of checks that pass decides nothing at the vote.** Checks keep the game from stopping on stage, and the present ones already do that work. Inference. The team has no measurement that links any of its gates to an award.

## 2. Packages

| Id | What is built or done | Owner session | Branch | First day | Last day | Exit test | What it changes on the demo day |
|---|---|---|---|---|---|---|---|
| Q1 | **The stop rules**, written into the joined plan and kept by the lead (section below). They cover merges, records, looks, checks and usage. | Lead | `plan/jam-weeks-2026-12-23` | 23 December | 24 January | `git log origin/main --first-parent --merges` shows at most two merges on any day from 25 December to 22 January. The weekly reading stands at 5% or lower when the theme is revealed. | A full usage week for the 48 hours |
| Q2 | **The practice day, cut to the steps without a figure**: draw to three pitches, one night of three items, freeze to package, the unzipped package played, and the recovery. For the recovery a new session opens the pushed branch with no conversation and brings it to a passing quick check. Agents stop at a weekly reading of 85%. | Practice lead | `checkpoint/practice-run-<slug>-2026-12-23` | 23 December | 25 December | One table with the measured minutes of the five steps. The unzipped package plays a full round from its file address by real key events. Recovery takes 15 minutes or less. | The hours 36 to 48 rest on measured minutes |
| Q3 | **P9, the lines in the routines**: the quick check inside a wave, the full check by the lead alone, the starter's present file names on the wave card, the two submission scripts in `/jam-ship`, the stage beside the booth. The new shapes of Q6 enter `/jam-kickoff` by 31 December. | Routine queue | `plan/routine-lines-2026-12-23` | 23 December | 31 December | Each `npm run` name and each script path in `.claude/` exists in the repository, shown by a search. `/pr-review` reads "ready". | The team loses no hour to a step that names the wrong file |
| Q4 | **The stage build, reduced.** One key and one button lead from pause and result to the title and clear a waiting "Ready"; full screen; start, pause, resume and return by gamepad; no text below 32 world px, score and clock at 48; no pointer in play. A draft until rehearsal 2 has ended. | Starter workshop | `plan/starter-demo-build-2026-12-23` | 23 December | 4 January | Real keys on the built file: pause and result reach a title with both seats free within 1 second; the browser reports full screen; the sizes read from the game's text objects are 32 or more, and 48 for score and clock. Two physical gamepads play start, pause, resume and return in the owner's hands on 9 January. | The next pair begins on a fresh title, and the back of the room has larger letters to read |
| Q5 | **Two games for one pair.** After the cards and questions of 2 January the pair plays Same Potato for five minutes in the same silence and answers "Which of the two would you show to a friend, and why?" The gate results of the day's game are complete before it starts. | Rehearsal desk | `plan/rehearsal-2-second-game-2026-12-26` | 26 December | 2 January | The sheet holds both answers in exact words, and `npm run read:session` prints the measures of two logs. | Two ideas instead of one have met people; the team learns whether bluffing or moving brings talk |
| Q6 | **Ideas on three past themes**: Roots, Lost and Found, Repair. Each theme gets three pitches of three shapes: two people at one device; a game in which the watchers know or shout something the players need; one player with one unusual act of the hands, the voice or the body, which the five limits leave free. The game master checks each one, and names the nearest known game. The three shapes become the form of every kickoff from 9 January on. | Practice lead, with the sheet's text handed to the rehearsal desk | `checkpoint/pitch-range-2026-12-26` | 26 December | 31 December | Nine pitches, of which at most two steer a figure around an arena. Each has its table for Q5 of the pitch sheet, where two people play. The owner writes down, one day after reading, which sentences came back without looking; the count per shape is recorded. | The pick at hour 1 is made among three different kinds of evening for the audience |
| Q7 | **What can stop the entry**, on one page with its answers: registration and check-in, the project page made on the opening day, prepared code, AI tools, licence, upload form. The message to the site is written for the owner to copy. The AI statement gains a sentence on the starter and the true number of builds the owner played. `package-submission.sh` stops when the game has no `LICENSE` file, and writes a `README.txt` into the build. | Rehearsal desk | `plan/entry-rules-2026-12-26` | 26 December | 8 January | The script stops on Same Potato, which has no `LICENSE`, and passes on a copy that has one. Each of the six points carries an answer with its date, or the word "open" with the day of the next question. | Nobody at the site can surprise the owner with a rule |
| Q8 | **P12**: at most three repairs from the two practice runs, a fresh scaffold, one named commit. The starter on `main` then rests until the pair has played. After 2 January: at most four repairs, each named by a reading of M1 to M14. | Starter workshop | `fix/starter-day-repairs-2026-12-22`, then `fix/rehearsal-2-repairs-2027-01-03` | 23 December | 8 January | Fresh clone: `new-game.sh`, install, quick check and full check pass by 31 December. Each repair of January has a check that fails on the commit the pair played. | Strangers no longer meet what stopped the pair |
| Q9 | **The second ways**, one page and one trial of each (table below). | Rehearsal desk | `plan/second-ways-2027-01-04` | 4 January | 10 January | A clone on a machine with its network switched off builds the game and passes the quick check. The one file plays from a second address and from a USB stick on a second computer. The laptop reaches the cloud session through the telephone. Each row has its minutes. | One failure costs minutes |
| Q10 | **A door for a person's drawing and voice.** A picture file and a sound file laid in one folder of the game enter the one file and take the place of a texture and a sound. The build stops when a file has no line in "Credits and tools". | Starter workshop | `plan/starter-hand-files-2027-01-04` | 4 January | 8 January | With one drawing and one shout recorded by the owner: the file opened from its file address shows a texture with the drawing's pixel size, starts a sound source from the recording, and sends no request. | The strength can be a hand or a voice that no other table has, from the owner or from a partner |
| Q11 | **The choice of 11 January**: which shapes the kickoff of the jam offers, and what the one strength may be. The game master puts the two pairs' words, M6, M7, the remembered sentences and the site's answer on one page. The rule is fixed today: a shape stays in the kickoff when a person has asked for another round of it, or when no person has tried it yet. | Routine queue | `plan/kickoff-shapes-2027-01-11` | 11 January | 15 January | `/jam-kickoff` names the three shapes with one human reading beside each, or the word "untried". A fresh `game-designer` given the past theme Transmission returns three pitches of these shapes within 45 minutes. | The pitch rests on what people did |
| Q12 | **Rehearsal 3 on the site's clock, with a partner for one evening.** The opening hours follow 11:00 to 23:00, code stops two hours before the demo, the package is ready at the hour the uploads open. A person who draws or makes sound works with the owner for two hours on Saturday through the door of Q10. Pair C plays as two newcomers; then one newcomer plays with a practised player. | Rehearsal desk | `plan/rehearsal-3-site-clock-2027-01-05` | 5 January | 17 January | A file made by the partner is in the build that is shown. The demo page holds, for both castings, the seconds from the start to the first act of one player on the other. The watcher's words for what stood out and for the name are written down. The practice upload plays in a clean browser before the demo. | The owner knows whom to ask on stage, and has worked with a partner once |

### The stop rules of Q1

1. **No feature enters the starter from 9 January on.** From 2 January on each change to it is named by a reading taken from a person, by Q4 or by Q10. Lessons of rehearsal 3 enter as repairs until 17 January.
2. **At most two merges to `main` on a day.** Changes to records wait and travel together.
3. **No new look file and no new study without a game that asks for it.** The look studio rests until 9 January, when it dresses the game of rehearsal 3. Work on the two looks for a projector ends with the measured values of 24 December.
4. **No further checks for the sample game Spark.** A check enters when a person met the defect or when Q4 or Q10 adds behaviour.
5. **No sheet is rewritten after 31 December** except where an answer of the site or a person's session changes it.
6. **From 23 January at 09:00 UTC no agent runs until the theme.** On 22 December all sessions used about 39 points of the week in one day (`plan-2/BRIEF.md`). Two such days need 78 points. The weekly window that opens on 23 January serves the jam until 30 January at 09:00 UTC (measurement and arithmetic).

### Single points of failure in the two days, and their second way

| Point | Second way | Trial |
|---|---|---|
| The network at the site | The owner's telephone shares its connection. The jam's manual itself speaks of a strained shared connection (https://global-game-jam.gitbook.io/ggj-manual/other-things-to-think-about/software-and-platforms, source read in full). | Q9 |
| The laptop | The one file and the package on a USB stick, and the pushed branch. A second computer plays the file. The partner's or the site's computer is asked for in the message of Q7. | Q9 |
| The cloud sessions | A clone on the laptop with its packages installed, which builds without a network. The owner can still change numbers in `src/tuning.js` and build. | Q9 |
| A usage limit | The rest rule above; the wave sizes of `SWARM.md`; the last code change two hours before the demo. During a wait the owner plays, asks people and practises the minute on stage. | Q1, Q2 |
| The public address | The owner's own page on itch.io holds the same file. For the demo the file opens from the laptop. | Q9, Q12 |
| The jam's upload page | The project page exists since the opening day, and the upload begins when the site opens it. | Q12 |
| The game stops on stage | The last build that passed lies beside it, and then a film of one full round with sound, taken by the owner in rehearsal 3. | Q12 |
| The site forbids AI tools late | The written answer from Q7. With a refusal the owner registers at the other site named in that ask, by 15 January. After that day the owner joins a team at the site as designer and player, and the agents stay out of the entry. | Q7 |

### Joining forces at the site

The owner arrives alone at a place where teams form. The manual plans an hour for it on the opening evening (source read in full: the page on the structure of the event). An organiser with 14 jams behind him tells of two newcomers who left because they feared to spoil his jam, and of a year in which he ended alone and finished nothing (source read in full: https://www.gamedeveloper.com/design/adventures-in-group-forming-at-the-nordic-game-jam).

| What a partner changes | Class |
|---|---|
| An ear or a drawing hand in the room. Agents have neither. | Fact of the project |
| A practised second player for the stage, and a person to try the game at each hour | Inference |
| An answer to peers who ask about AI: the picture or the music comes from a person | Inference |
| Shared decisions, a slower pick, and the chance that the person leaves | The two accounts above |

**The rule.** The owner looks for one person, an artist or a musician, until the end of the opening evening. The sentence for it is written in Q12: what the owner brings, what the person would own, and that AI agents write the code. That person owns one strength of the game, look or sound, and agents touch no file of it. They share the pick. The game is built so that it is complete with drawn shapes and coded sounds, so a partner who leaves takes away a layer and no function. With nobody found that evening, the owner goes on alone.

## 3. The owner's part

| Date | Minutes | The ask | The sentence of context that travels with it |
|---|---|---|---|
| 24 December | 5 | Copy the invitation for 2 January and send it to three people. | "On Saturday 2 January two friends play your new game at your table and one takes a short call. They need notice before the New Year, and the message is below, ready to copy." |
| 28 December, with 2 minutes on the 29th | 32 | One sitting with a person from home: the laptop check with the file you have, then one round of Same Potato together, then nine one-sentence game ideas to read. The next day write down the ideas you still remember, without looking. | "Same Potato is a practice game that agents made on 22 December, and nobody has ever played it. The nine sentences stand in this message. What you remember a day later tells us which kind of idea stays with people." |
| 30 December | 10 | Register at your jam site, send it the message below, and tell the lead privately of one other site you could reach. | "The jam accepts only registered people who check in. The message asks who gives the awards, which 48 hours are yours, how long the demo is and on what screen, whether AI tools and code prepared beforehand are allowed, and whether you may use your own laptop." |
| 2 January | 173 | Rehearsal 2 by the table of the day, then one pencil drawing and one recorded shout. | "Seven short moments between 09:00 and 18:25, each with its minutes in the day's message. The drawing and the shout test whether your own hand and voice can enter a game. The invitation for 10 January comes with the same message." |
| 9 and 10 January | 300, an estimate | Rehearsal 3, with seven visitors and two hours beside one person who draws or makes sound. | "These two days copy your jam site: the same opening hours, the upload, the large screen. You try once what it is like to work with a partner and to speak for one minute in front of people." |
| 20 January | 20 | Choose the licence, read the jam's list of extra challenges, and tick the bag list. | "The upload form asks for the licence and for up to four of these challenges. The list and three licences, with one line each, stand in this message." |

The minutes of 2 January are the sum of the table in `docs/ggj-2027/REHEARSAL-2.md` with G2 (160), eight minutes for the second game, and five for drawing, shout and message.

## 4. Left out

| What | Reason |
|---|---|
| A demo on the title played by bots | Each game needs new bots for it, and the owner's presence and one sentence open the demo. |
| A return to the title after idle time | One key does it, and people who talk are left in peace. |
| A third practice day by agents | Its results would again be minutes and checks. Ideas and people lack evidence. |
| A blank scaffold or a second sample game | Same Potato reached a checked round in 43 minutes from the present sample. The pull towards one kind of game is repaired in the pitch sheet. |
| New looks, sound palettes and display faces | Nobody has seen or heard those that exist. |
| Code for a microphone, a camera or a homemade controller | A pitch may ask for one, and the answer of the site decides whether it is worth building. A device that sends the keys of `DUO_KEYS` works with the starter as it is (inference in `plan-2/ground-kit.md`). |
| Drawing the canvas at a larger size | No person has said that the picture looks blurred. The demo of 10 January answers it, in time for a repair by 17 January. |
| Godot or Unity | The path from theme to a build is measured in the browser alone. |
| Further work on With Interest and the four dashboard games before the jam | None of them can be entered. |

## 5. The three largest risks of this plan itself

1. **It rests on the owner's time and on other people's yes.** Q5, Q6, Q10 and Q12 stop without them, and three earlier things have waited for the owner since 22 December. The sign is the evening of 28 December: with no laptop reading by then, the lead sends one message with the invitation alone, because the pair is worth more than every other ask.
2. **More kinds of pitches may cost the depth in games for two.** The dataset supports two people at one device, and this plan spends six of nine practice pitches elsewhere. Q11 puts it to the test: a shape that nobody asked to play again leaves the kickoff.
3. **Fewer checks and a stop on features can leave a defect for the stage.** The gamepad path is untested on a physical device until 9 January, and a repair afterwards has eight days. A defect found on stage has the last passing build and the film as its answer.

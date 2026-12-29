# The checks of the four views

Two agents that wrote none of the views checked their 24 findings on 29 December 2026. Part 1 (`VERDICTS-1.md`) covers the player and the systems, part 2 (`VERDICTS-2.md`) the process and the outsider. The findings themselves stand in [`VIEWS.md`](VIEWS.md).

---

# Part 1. Verdicts on the views of the player and of the systems

Written on 29 December 2026 by an agent that wrote none of the views. Class of this part: desk work. No build was run, no model was run again, and no picture was opened.

**How it was checked.** A small program compared every quotation of twelve letters or more with the records (`verdicts-1/check-quotes.py`), and each quotation that it missed was looked up by eye. The numbers were compared with the output files in `systems/`, `balance-model/`, `classics/` and `view-player/`. Code was read at the commits that the views name. The dates come from the history of the repository.

**Marks.** [session] the evening of 28 December, told by the owner. [owner's round] the owner alone. [agent play] automated demo QA. [model] programs play the rules. [code] read by an agent. [desk] desk work. [source] a text read whole. [hypothesis] open until people play.

| Finding | Verdict |
|---|---|
| P1 | Partly supported |
| P2 | Partly supported |
| P3 | Supported |
| P4 | Partly supported |
| P5 | Partly supported |
| P6 | Partly supported |
| S1 | Partly supported |
| S2 | Partly supported |
| S3 | Partly supported |
| S4 | Supported |
| S5 | Partly supported |
| S6 | Unsupported |

**Sources.** The two views cite the levels of both courses, the MDA paper and the articles by Church and Cook, and the three source files list all of these as read whole. One citation goes beyond the three files: the study of 50 pairs in P4. Card G-32 lists it as read in full. "Loops and Arcs", "The Chemistry of Game Design" and Koster's ideas reach the views through the source files, and VIEW-SYSTEMS says so openly.

---

# The view of the player

## P1. "This is mine, I was afraid for it, and I brought it home"

**Verdict: partly supported.**

**Quotes.** All exact: the three sentences of Level 8, the text of Keeper's Frame, both lines of `DEMOS.md`, the sentence of `STUDY-STORIES.md` and condition S2. One quote has lost its range. "A mistake costs nothing, except in The Thirteenth Bell." describes the four dashboard games and Borrowed Words, and the view does not say so.

**The part that holds.** The three games on which a person's word is on record beyond doubt are Spark, Same Potato and Tom's Notebook [session, owner's round]. None of them lets a player look after something that can be lost [code]. No starter game carries anything into the next round [code].

**The part that does not hold.**

- The heading says that the team "has never offered" this feeling. The view's own evidence names three games that come near it: Mina and the town in The Thirteenth Bell, the hung socks in Lovely Neighbours, the pack in Briar & Barter [code].
- Step 2 says that the stories of the earlier team leave out the loss. The Thirteenth Bell can be lost, and Mina can be lost with it [code].
- Step 5 says that the shop study keeps the customers free of harm. The quoted sentence covers only choices that a story does not name. The same study has endings with a price: "Dibbet is gone." and "Wenna buys no more charge." [desk].
- Step 3 tells what a person feels who has played every game. No such person is on record.

**More than the evidence can carry.** Step 3 states a feeling as a fact. The proposal for the shop is a hypothesis.

**Sources.** Level 8 is listed as read whole. The feeling in the heading is the writer's own. "Naches" in the source is pride in the success of a child or a student, and it holds no fear of loss.

## P2. The chair of the experimenter in Tom's Notebook

**Verdict: partly supported.**

**Quotes.** All exact, the MDA sentence included. The three buttons, "Nothing fades away while you think." and the test by the button or Enter are in the code, and no timer or clock stands anywhere in `game/src`. The count of about 77 words is right when the title lines are counted with the story and the task.

**The part that holds.** The page runs in three steps: draw, press, read the verdict [code]. The task line gives the answer before the first line is drawn [code]. Depth in the picture changes none of these steps, so a book in 3D alone would keep the order. `SOURCE-CLASSICS.md` reaches the same point by another way.

**The part that does not hold.**

- "The owner's word 'experiment' describes the order of the acts" is one reading of one sentence after one round. The top of the page reads "Ink experiment · 0.3.1" and the foot reads "Development experiment" [code], so the owner may have repeated a word of the screen. The view leaves this out of its evidence, although `SOURCE-CLASSICS.md` and `DEMOS.md` both name it.
- Step 2 gives the question "when will it burst, and on whom?" to both games of the evening. Only Same Potato has it.
- The answers on the older sample, "keep waiting for the ink appearance" and "No second line in either", speak of waiting and of two pictures of a line. That they are "the same answer" is the writer's reading.

**More than the evidence can carry.** The claim on the owner's word should carry the mark [hypothesis]. Step 4 carries it already.

## P3. The competition may have come from the two friends

**Verdict: supported.**

**Quotes.** All exact. The numbers hold: at most 4 minutes for eight rounds of Spark and at most 6 minutes and 15 seconds for five rounds of Same Potato. The sentence "A game that keeps only fellowship is carried by its company" comes from the part of the lens that an agent wrote, and the line on Monopoly comes from the course itself.

**The reasoning.** It follows. The claim is careful: one evening cannot tell the rules from the company, and the report does not name the game. `SOURCE-COURSE.md` and `SOURCE-CLASSICS.md` say the same.

**Three corrections that leave the claim standing.**

- The view says that Spark is probably of the kind that the study of direction calls "two solo games". That study has a test for the name: the score stays within 10% when the rival's acts are switched off. In the model of the other view a collector beside an equal rival scores 72% of what the same collector scores alone (`systems/sample-400.txt`) [model]. By this figure Spark is outside the kind.
- Step 5, that a game for one works on the same evening with the same people, has no evidence yet [hypothesis]. The report praised "multiplayer's mod", which speaks against it a little.
- "Too early to demand contact in every demo" is a judgement. The records allow it and do not prove it.

## P4. Two people on one side

**Verdict: partly supported.**

**Quotes.** All exact. The figures of the study of 50 pairs match card G-32.

**The part that holds.** Both games of the evening were contests, so the evening says nothing about cooperation. All ten duels are "2, against each other" [code]. The twelve candidate games in `SLATE-1.md` and `SLATE-2.md` are duels as well [desk]. The study of direction does count the friends' praise against cooperation: "this genre gives up the one attraction that has a human witness" [desk]. The pitch sheet has no reading for two people on one side at the same time.

**The part that does not hold.**

- The reason in the heading, "because nobody praised them", does not fit the dates. The limit "Two people act on each other" entered the pitch sheet on 22 December, and all ten duels were built or stopped without any use of the friends' words, which reached the team on 29 December. The praise can explain one sentence of one study.
- "Never been offered to anybody" is too wide. In Small Hours two people make something together, and the result screen of Spark showed the friends the line "Together" with their sum [code].
- "Permanent" is too strong for step 3. The value study describes cooperation and gives it a place in the choice of three.
- The value study is told wrongly in one place. Its third place goes to a demo with another relation between the players, and a shared stake is one of three such relations.
- Step 5, that cooperation "ends well for the weaker friend", has no evidence.

**Sources.** MDA is listed as read whole. The study of laughter stands outside the three source files and is listed as read in full in card G-32.

## P5. The team's test can recognise one feeling only

**Verdict: partly supported.**

**Quotes.** All exact. The 25 of 100 points, the choice by the friends' favourites and the rule for a tie are told correctly.

**The part that holds.** The pitch sheet asks what is seen, done, shouted, counted and drawn, and nowhere what a player should feel. The laugh stands first in the playbook's test, and its absence alone starts repairs. No game named its feeling in one word before it was played, so nobody can compare the aim with the evening.

**The part that does not hold.**

- "One feeling only" contradicts the view's own evidence. The second sign of the playbook is another round unasked, and the third is the name of the game a day later. A quiet game can earn both.
- In the value study 75 of the 100 points rest on other things than a laugh: a rule that is read quickly, another round, the name on the next day and a surprise theme.
- That "a shop game that works would lose these 25 points" is a hypothesis without its mark.
- "The first people who played reported other things" is true of the report. Whether anybody laughed is not on record, as the view itself says, so the evening is no evidence against the sign.

**Sources.** Level 8 and the MDA paper are listed as read whole.

## P6. The hand and the ear come before the verdict on the verb

**Verdict: partly supported.**

**Quotes.** All exact. A search of the pitch sheet for "sound", "ear", "hear", "feel" and "enjoy" as whole words finds nothing, as the view says.

**The part that holds.** One friend singled out the sound of Same Potato, and no other pleasure in a named game is on record [session]. By the kickoff, sounds are worked out in the wave, which comes after gate 4 [desk]. So the owner judges the verb before its sound has been worked out.

**The part that does not hold.**

- The friend spoke of listening. "In the hand" is added by the view.
- The first playable is not silent. The kickoff gives each event a sound from the start, and the engineer writes the entries for them. The missing part is the work of the audio designer.
- The view leaves out what the lead already has: "Feel before content. Sound, a visible response and a number on every action come before a second level" in the playbook, and principle 10 of `STUDY-DIRECTION.md`, which gives the most frequent act the first hour of sound work.
- Step 4, that an answer at hour 6 can be wrong because of the sound, is a hypothesis without its mark. No gate has been seen to fail in this way.

**More than the evidence can carry.** One sentence of one friend can suggest a trial. It cannot carry a new order for the jam day. The view admits the single sentence, and its test with the sound off and on is a sound way to find out.

---

# The view of the systems

## S1. In Same Potato the rival never changes what I should do

**Verdict: partly supported.**

**Quotes and numbers.** The quotes of the friends and of the lenses are exact. The plan from `SOURCE-BALANCE.md` stands in quotation marks with changed words; the file says "Buy it back while it costs less than about 170 to 300, sell it at about 370 to 430." The numbers of the ten plans, 8.7 potatoes and 67 to 75 trades match the output files.

**The part that holds.** Nothing about the rival is secret, and the range of the hidden price is the same for every potato [code]. One small region of prices does well against all tried plans [model]. Three groups of agents found that region with separate programs. More tables or pictures would leave it in place.

**The part that does not hold.**

- "Never" goes against the tables. Against a rival who presses at every chance, never pressing wins 91% of the rounds, and the strong plans win 74% to 82% (`run-600-close.txt`). Against the plan that waits for the last coin, "trade 90/250" leads by about 77 points and "trade 250/430" by about 65 (`changes-600.txt`). The best answer does change with the rival.
- The ten plans that watch the rival played against the best plan only. Against a plan that is close to the best, watching cannot gain much by the nature of such a plan. Whether watching gains against a person with a habit was not tried, and that is the case of two friends.
- Step 1 says that the two never choose at the same moment. In the rules both keys work at every instant while the potato lies in a hand [code].
- "The friends met its one lesson about forty times" is an estimate from programs. Nobody counted the potatoes of that evening.
- The view's own search found a plan outside the named region, "buy below 400, sell from 430", that beats "250/430" by 56 to 44.

**More than the evidence can carry.** The friends' "simple winning strategies" may mean either game. The view says this at its start, and its section on the difference then ties the words to Same Potato's rules.

## S2. The sample rewards staying away from the rival

**Verdict: partly supported.**

**Quotes and numbers.** The quotes are exact and the numbers match the output files.

**The part that holds.** No press changes the other player's points, lives or place [code]. Running after the rival and hunting shades both lose clearly [model]. The two get in each other's way: 72% of the lone score beside an equal rival [model]. A dash that takes over the rival's row makes a strike pay in the model, by about 20 points.

**The part that does not hold.**

- Step 1 says that plain collecting beats or equals every other plan. The own table has "collect on the own side" ahead by about 12 points in 600 rounds, and the view gives 8 points as the reach of chance for 600 rounds.
- The heading leaves out a plan of the view's own table. "Take the rival's light" stands level with collecting, 53% to 52% (`sample-400.txt`), and it lowers the rival's score most, to 67%. So going for what the rival wants is not punished.
- The view says that `SOURCE-BALANCE.md` stops at "no press against each other". The next lines of that file name both ways in which the players touch each other's round: the dots and the shades that are led to the rival.
- "Most exciting act" is a feeling, and nobody has said it.

**More than the evidence can carry.** The movement is the writer's own calculation, and its programs steer better than people. "Is won like a harvest" is therefore true of programs.

## S3. One changed number between two rounds

**Verdict: partly supported.**

**Quotes and numbers.** The quotes are exact. The numbers of the table match the output files, with one line missing.

**The part that holds.** The limit of 20 to 200 makes the old plan lose 2.5% to 97.5% [model]. No changed number that was tried made a circle of counters [model]. No game of the list has "a named change for a later round" [code].

**The part that does not hold.**

- The output file holds a line that the table leaves out: in the unchanged build the best answer to the old plan already wins 56.0% to 43.7%. Beside this start, the higher fee moves the lead by about 16 points and the faster growth by about 13. The view's text gives these two as large effects.
- Step 3 says that three kinds of potato "moved the result far less". The table compares two different things. For the numbers it shows how the old plan does, and for the three kinds it shows how the best single price does. The old plan itself loses to "a price for each kind" by about 30 points (`changes-600.txt`), which is about as much as under the fee or the growth. Only the limit of 200 does clearly more.
- With a limit of 200, a program that sells from 430 never sells in time. A person sees potatoes burst below 200 and can lower the price at once. How long the new round lasts for people is unknown [hypothesis].
- The heading calls this "depth". The view itself says that every number leaves one best plan, so a pair learns a second price and the ladder grows by one step.
- The difference from the lead is smaller than told. Card G-47 asks each pitch what differs between its first and its seventh round, condition C5 asks the same of the demos, and principle 2 of `STUDY-DIRECTION.md` already puts seven named rounds in a list in `src/tuning.js`, with a test on the change of the best plan.

## S4. The new test for depth would have passed both games

**Verdict: supported.**

**Quotes and numbers.** The two sentences of card G-47 are exact, and so are the sentences of the check of 22 December. The model numbers match: 95 and 96 points against a player who never presses, a lead of 11 points between the two plans, and 53% to 52% in the sample.

**The reasoning.** It follows. Two neighbouring prices, or two ways of collecting, pass the words of the card. The card says that its line decides no gate, so a fault can be written down and still go on. This rests on the text of a rule and on models, and it needs no statement about fun.

**Three limits.**

- The check of 22 December measured the pitch with other numbers. After the four numbers were changed, "grab below 30, sell from 60" wins 28.7% against the build's planner (`classics/potato-plans.txt`) [model]. The kind of fault came back with another price, and no record of that day shows a new table. "The measurement was right" is true of the pitch alone.
- The demos of this week already have a stricter rule: condition C4 and principle 1 ask for an answer to each of the two ways. The view names principle 1. The gap is in the pitch step of the jam.
- "The next game with one plan will reach people in the same way" is a forecast. "In different words" needs a person's judgement, so the stricter question can be answered with a yes too easily.

## S5. Two new genres and a second version of two known games

**Verdict: partly supported.**

**Quotes and numbers.** All exact. The rounds of the evening last at most 10 minutes and 15 seconds. The branch of Same Potato ends on 22 December, and `rules.js` and `tuning.js` of the starter are the same on `main` as at `79aa0ff`.

**The part that holds.** No rule of a starter game has been changed because a person played it, and no game was then played again. This fact rests on the history of the repository. The two friends are the only people who could compare a first with a second version of a starter game.

**The part that does not hold.**

- "Six demos get about two rounds each" assumes an evening of thirteen rounds. The value study plans up to eight rounds for each demo and 48 to 84 minutes for six demos with one pair [desk]. The owner wants to "gather more friends", so more than one evening is likely.
- "The chance comes on 2 January" passes over the plan of that day. It is the rehearsal with a new game, and the value study keeps the demos apart from it because the pair's first look is needed there. The pair may choose Same Potato on that day, and the view names no place in the day for a comparison of two versions.
- The quoted sentence on "a thirteenth game of the same form" speaks against more games of that form. It supports trying other forms, which is the owner's wish.
- "They cannot show which game is worth keeping" is too strong. The value study counts the rounds that a pair plays before it stops.

**More than the evidence can carry.** "Would teach the team more" is a forecast by desk work. The records support adding a second version. They do not show that four genres should be given up for it.

## S6. A count that runs all evening will discourage the weaker friend

**Verdict: unsupported.**

**Quotes and numbers.** All exact, and the arithmetic is right: 17%, 20% and 28% with 5.6 and 2.5 rounds, and 63% for at least one of three sets.

**Why the claim does not stand.**

- No record says that a running count discouraged anybody, or that one of the friends is weaker. The friends missed a board. The heading states the feeling as a fact, and only one step of the reasoning carries the mark [hypothesis].
- The comparison sets two unlike things side by side. 17% is the chance to be ahead after nine rounds. 63% is the chance to win at least one set of three. The weaker friend also wins at least one of nine rounds in 98% of evenings. The chance to win at least two of three sets is 19% (a check by the same arithmetic), about the same as the 17% of the running count.
- The proposal keeps "a small sign" for each set won until the evening ends. That is a running count of sets, which is the thing that the heading warns of.
- "The evening is then decided long before it stops" has no calculation behind it.
- A set of three rounds of 40 seconds fills the two minutes on the large screen without a second for the result screens. The demos are planned with rounds of 45 to 90 seconds.

**What can still be used.** The table is correct arithmetic. A set ends after 2.5 rounds on average, so it gives an end to play for more often. That is a reason to try both boards with people, and the view's own test for this is good. `SLATE-1.md` already lets the count begin again after four wins, so the length of a set is the open question.

---

# Where the two views meet or contradict each other

- **Contact in the sample.** P3 places the sample near "two solo games". S2 measures a loss of 28% beside an equal rival. Both agree that no press hits the other player [code]. The measurement is the better guide on this point.
- **The friends' praise.** P3 and S1 both say that the competition came mostly from the people. S1 speaks of Same Potato and P3 speaks of Spark, and the record names neither game.
- **What to build this week.** P1 and P4 ask for new things in the new demos, and S5 asks for four genres fewer. The records decide nothing between them.

---

# Part 2. Verdicts on `VIEW-PROCESS.md` and `VIEW-OUTSIDER.md`

Written on 29 December 2026 by an agent that took no part in the two views. Class of this whole part: desk work by an agent. No game was started, except that one small model was run again. No picture was opened.

**How the quotes were checked.** A small program (`verdict-tools/find-quotes.mjs`) looked for 67 phrases, most of them quotes, in the step back files, the study files, `main` at `692c394`, the lead's branch and the branches of the practice games. Line breaks, bold marks and the shape of quotation marks were left out of the comparison. The rows behind the figures were then read by eye.

**Read whole for this check:** the two views, the six record files, `PLAYBOOK.md` from its gates on, and `sheets/pitch-table-questions.md`. **Read in part:** `REHEARSAL-2.md`, `REHEARSAL-3.md`, `RESEARCH.md`, `SHOWING.md` (findings 1, 3, 10, 11 and 12), the plans of 22 and 23 December, `RESTART.md`, `play-notes.md`, the design cards, `/jam-kickoff`, the role of the game master, `STUDY-VALUE.md`, `STUDY-SOLO.md`, and the records of the pitch drill, of Bless You! and of pick by playing.

## The table

| Finding | Verdict | The part that holds, or the reason |
|---|---|---|
| R1 | Partly supported | Runs without people cannot say whether anybody wants another round. That their question is answered is too strong. |
| R2 | Partly supported | One person cannot try the rivalry in ten of the twelve starter games. That this kind of game made people rare is contradicted by With Interest. |
| R3 | Partly supported | One round fits on the stage, and a tally is of no use there. That the plan prepares the seventh round is wrong for most of the plan. |
| R4 | Supported | The plan was on paper on 22 December, and the pitch sheet passes a rule with one best plan. The proposed test cannot separate the two causes. |
| R5 | Partly supported | New pairs and written lines are missing. That more demos bring no more answers has no evidence. |
| R6 | Partly supported | No turn from play to change to play is on record, and outsiders come after the art. One time is given too low, and the owner's own turn at hour 6 to 8 is left out. |
| O1 | Partly supported | Play by other people is ten minutes at most. The comparison with 38 hours and the sentence on missing aims do not hold as written. |
| O2 | Partly supported | The ten rules exist and share one form. That they answer round seven is a hypothesis with no play behind it. |
| O3 | Partly supported | Six themes gave one form, and the sheet asks for that form. The order of events and the cause are wrong. |
| O4 | Partly supported | The owner's words point to a shop and to growth, and no wish to play again is on record. The lost permanent player is a guess. |
| O5 | Unsupported | The facts are right. The claim that a personal style cannot be picked has nothing behind it. |
| O6 | Unsupported | No source, session or measurement stands behind "the best use", as the view itself says. |

## Quotes and sources in both views

- Every quote that was looked up was found word for word, apart from the shape of quotation marks. A few short quotes of single words were read in their files without the program. Shortened quotes are named at their finding.
- Both views quote the plan with "5 to 7 January stay free for a second run on the repaired files". `CLAUDE.md` still says this. The plan on `main` changed on 29 December at 18:25 UTC. It now reads: "A second run on 5 to 7 January takes the parts that have no figure yet." The lead decides on it before 5 January and waits for the report of this step back (`RESTART.md`, 18:25 UTC). The disagreement of R1 and O1 with the plan is therefore still open, and it is larger than the quote shows.
- Every outside source that a lens names is listed as read whole in its `SOURCE-…` file: all twenty levels of "Game Design Concepts", levels 6 and 9 of "Game Balance Concepts", "MDA", "Formal Abstract Design Tools" and "Loops and Arcs". No view cites level 4 of the balance course, which was not read.
- Two passages that a reader could take for the course are the team's own. "Write what a newcomer sees and hears in the opening ten seconds" (R3) and the words on "75 seconds" and "two players" that came about "by habit" (O3) stand under "Method" in `SOURCE-COURSE.md`. That class is desk work by an agent. Neither view says so.
- Some files are cited and missing from the views' lists of what was read. `VIEW-OUTSIDER.md`: `CLAUDE.md`, `/jam-kickoff` and the plan of 22 December. `VIEW-PROCESS.md`: `STUDY-VALUE.md`, `/jam-kickoff`, the role of the game master and the design cards.

---

# `VIEW-PROCESS.md`

## R1. The runs without people have answered their question. Partly supported

**Evidence.** The quotes are exact. Seven runs, 24 days, 79 merges with 14 and 65: all in `DECISIONS.md`. The count was run again and gives 127 findings, 126 of them in files of the team. The 43 minutes stand on two days. The 4.8 and 5.2 minutes and the list of missing figures stand in `RESTART.md`. The early end of the run for the owner's new priority is in the plan.

**What is wrong.**

- "The last four runs" are four of the last five. The run left out is Practice 4 of 26 December, whose new findings read "2 on the games" (`DECISIONS.md`). It is the one run whose findings were about games.
- A run did find a fault in a rule. In finding F-6 of the last run a step to the side beat the strongest plan by 89.9 to 8.4. The count files it under a sheet of the team.
- The report of 28 December says that keyboard and sound worked. It says nothing on whether the friends lost time, so "this did not happen" is more than the report gives.

**Reasoning.** Steps 1, 2 and 5 follow. Step 4 follows for the freeze, the package and the last day. The plan on `main` names further parts without a figure that rehearsal 3 does not hold: a takeover that the watcher opens by itself, a stop by the usage rule, and the second rest. The last run still brought 22 new findings and a standstill of 132 minutes. "Have answered" is therefore too strong.

**What holds.** Another run without people cannot tell whether anybody wants another round. Whether three days with people are worth more than the missing figures is a decision for the lead and the owner.

## R2. A kind of game that its only human tester cannot test alone. Partly supported

**Evidence.** Exact: ten of the twelve games, bots without a place on a title, the row of gate 4, question G with the answer "no" in force, the sentence of `/jam-kickoff`, card G-12. The course names real-time games for several players among the things the maker can hardly test alone (Level 12).

**What is wrong.**

- "The one praise on record for a game for two is about the rival." The same report also praises the rule that is easy to recognise, the use as a small game for passing time with friends, and a sound. Which game the word "competition" belongs to is open. By the team's reading it is probably the sample, in which the players cannot touch each other.
- Step 5 meets a counterexample that the view leaves out. With Interest is for one player, has been ready since 15 December, and "By the records nobody has played it" (`DECISIONS.md`). A game that the owner could test alone waited longest of all.
- The ten games came out of practice runs on branches of their own, and nobody asked the owner to test them there. "Had to wait for a second person" gives one cause where the records show at least two.

**What holds.** Gate 4, played by one person with both hands, cannot show what a rival brings. This follows from the code and from the course, without any help from the session. A "yes" there says little about the worth of a duel.

## R3. The stage shows the first round, and the plan prepares the seventh. Partly supported

**Evidence.** Exact: second 45 and 1:45, the count board as "the first feature that comes from a play with people", question R left out without an answer, the platform moved by noise (one source for the award), and both agents' sentences. No note on a first round of 28 December is on record.

**What is wrong.**

- Most of the plan is about the opening. The pitch sheet asks for the pictures at seconds 3, 6 and 10 (Q1), an act within 15 seconds (Q2 and N2), what the room notices (Q7) and a lead that can change in the last ten seconds (E2). The playbook asks for a laugh within 30 seconds. Measure M7 of 2 January times the first laugh of round one. One package of the plan, the count board, serves the later rounds.
- Two of the "three things" that the view wants before a count board are already asked for in that sheet, as Q2 with N2 and as E2. The view does not say so.
- `FEEDBACK.md` says the opposite of the title about the team's own reports: they are "mostly about the first minute".
- The first of the lead's seven conditions is a rule recognised within ten seconds. `STUDY-VALUE.md` gives the two first-look values the most weight and says of the stage: "It cannot see the seventh round." The distance from the lead is smaller than the view says.

**What holds.** One round fits on the stage, a tally shows nothing there, and a pair has a first round only once. The question to a watcher after ten seconds stands in the lead's draft already and deserves its place.

## R4. The winning plan was on paper six days earlier, and the pitch test lets it pass. Supported

**Evidence.** Exact: the 56 plans and the pair that "needs several rounds to find it" in the drill's check, the conditions of the sheet, finding F-9, the "good sign for a duel", and "decides no gate" in card G-47. The nine plans and the circle stand in `process/bless-you-circle.txt`. The model was run again with 200 rounds a pair: each of the nine plans again loses to another one by 56 points or more, and the same circle comes back (agent model). `DEMOS.md` says that no record of such a circle was found, and the view corrects it rightly.

**Reasoning.** It follows. The sheet asks whether waiting, staying behind or pressing by the clock beats the strongest plan. It asks nowhere for an answer to that plan, and card G-47 reads the sheet in the same way. The view says itself that nobody knows which game the friends meant.

**Three corrections.**

- The test for this week cannot separate "little content" from "simple ways to win". Both games have one place, one act and no new content, and the friends know one of them already. They also differ in rule, clarity, look and sound. A difference between them would have many possible causes.
- The circle depends on details. The check of 26 December says that with one change of the rule "Keep 320" loses to nobody beyond chance, and that the order of the plans depends on hands and time steps. The view leaves this out.
- The rule that stops the search does more than stop it. The game master names all plans of the circle and measures the four conditions with each of them.

Whether people notice a circle is a hypothesis.

## R5. New pairs and written lines are what the team lacks. Partly supported

**Evidence.** The sum is right: 8 × 30 and 5 × 75 seconds are 10 minutes and 15 seconds at most. Exact: "Each person can be new once", the same two friends on 2 January, the slate of six, 48 to 84 minutes, twenty measures M1 to M20. That the sample's file kept a log until a key saves it fits the commands of `REHEARSAL-2.md`.

**What is wrong.**

- "Less than an hour after a pick" holds for three days. In the last run it took 71 minutes, from hour 0:47 to hour 1:58.
- "More demos do not bring more answers" is stated as a result. No session has compared few demos with many. That the last demos meet tired people is a guess without a mark.
- Briar & Barter is called "a finished shop game". `CLAUDE.md` calls it a private prototype. That nobody is on record as having played it is right.
- The new shop game is to wait. That goes against the owner's words of 29 December, which name such a game as the example. The part "Where it differs" does not say so.
- The four lines on a card are already asked for on 2 January by M6, M7, M9 and M16. The lack is real for 28 December.

**What holds.** One pair cannot say which three of six are most valuable. Card G-46 and `STUDY-VALUE.md` agree on the limit of one evening. A second pair and notes during play answer a gap that the records show. How many demos fit on one evening is open.

## R6. No change because of a person was ever shown again, and the schedule leaves room for it once. Partly supported

**Evidence.** Exact: hours 8 to 20 with "rules, art, sound, text", "All of Must", the pair at hour 20 to 24, the day of 2 January with its repairs from 4 to 8 January, the potato test on `main` since 22 December. No record says that anybody played that test. It needs a third person as the caller, which the view leaves out.

**What is wrong.**

- "Four repairs took 20 minutes" is half of the row. The same row of `REHEARSAL-2.md` goes on with a failed full check and with 47 more minutes for two repairs of checks and two more full checks. The figure is no guide for a change in front of guests.
- The playbook has one earlier turn with a person. At hour 6 to 8 the owner plays for ten minutes in plain shapes, and a "no" changes the verb. "Once" holds for outsiders alone.
- One case comes near. The owner complained about the older games, their play was made anew on 2 December, and the owner played Tom's Notebook 0.3.1 on 29 December. No record says that the owner had played the earlier build, so the sentence stands by the records, and this case belongs beside it.

**What holds.** By the records no friend has seen a rule change after a remark, and at the jam the first outsiders meet finished art, sound and texts. The course supports fun before the final look (Levels 11 to 13). That a team repairs only the surface after a late "no" is marked as a hypothesis, and it is one.

---

# `VIEW-OUTSIDER.md`

## O1. The minutes in which a person plays are the scarcest thing. Partly supported

**Evidence.** All quotes are exact. Both sums are right: 10 minutes and 15 seconds, and 38 hours and 47 minutes for the six runs with a length.

**What is wrong.**

- The 38 hours hold waiting: 101 minutes of a pause on 27 December, and in the last run a standstill of 132 minutes and 392 minutes of the night without an agent. That is more than ten hours in which nothing was tried.
- "Changed the plan more than 38 hours of runs did" has no measure. The runs changed the pitch step, the note of the day and the rule of one lead, each through merges. The change of direction after the evening came by the owner's word, and `DECISIONS.md` gives "Little time is left before the rehearsal" as its reason. The evening came before it. That it caused it alone is not on record.
- "No limit or aim is set for the minutes in which people play" is contradicted inside the view's own reading. `play-notes.md`, which it read whole, asks the owner for about 20 minutes of play a week, and O4 quotes this. The plan of 2 January gives the pair 45 minutes with a stopwatch, and rehearsal 3 gives its visitors 100 minutes.

**What holds.** Judgement by other people is rare, and builds wait for it. No count of played minutes is kept. A column for them and a short game by another maker as a measure for "6 or 7" are useful and cost little. The weight rests on one session, as the view says.

## O2. The ten duels are ten rounds of one game. Partly supported

**Evidence.** Exact. Ten rounds together last 719 seconds, which is 12 minutes. Six of the ten stand on the play shelf. The two sketches took 14 points. Rusted Gauntlets has "rules that change during the match".

**Reasoning.** Step 2 follows on paper: another rule asks for another plan. Step 4 does not follow from it. A new rule each round takes away the one thing about rules that the friends praised, the "easy recognition". Agents who played the duels cold often did not know what wins, and sometimes needed a whole round (agent play). The view names this in its limit and still calls the duels the answer that "is already built".

**What is wrong.** They are built as separate games of different finish: two are sketches and one is a first playable. A page that opens them in turn with one tally does not exist. The form for the jam also breaks the team's limit of 60 to 90 seconds and its rule of one verb. The view says this for the verb and leaves out the length.

**What holds.** The team owns ten small rules of nearly one form, and one evening in a row would cost little. The order of free choices would be new evidence. That this cures boredom is a hypothesis, supported by no person and by one game among 42.

## O3. The team's own checks pick the game before the theme arrives. Partly supported

**Evidence.** The four limits, the sentence on hypotheses, the six themes, the row on the ten duels, the game from Malta and the line of `CLAUDE.md` are exact.

**What is wrong.**

- Step 1 has the order wrong. The pitch of Same Potato was recorded on 22 December at 03:01 UTC. The sheet with the five limits was committed at 07:50 UTC that day. The gate that decides by measured conditions came on 23 December at 15:41 UTC, after Lovely Neighbours had been started.
- Six of the nine pitches of that first drill break none of the limits, although the sheet did not exist yet. The form came from an earlier frame: "Two people side by side at one device, a round of one to three minutes" (`PITCH-DRILL-2026-12-22.md`), and before it from the decision of 20 December for two players.
- The practice days copied the day of 2 January, for which all three pitches are for two people. At the jam one of three pitches is free, for one person or for a group. The view names the free pitch and still draws its title from the practice days alone.

**What holds.** Six themes gave one form, and the sheet now fixes that form for every pitch for two. Bots cannot judge a game of talk, lying or drawing. A demo of that kind would reach outside what the team can measure. The cause to name is the frame of two people at one device with short rounds, and the checks keep it in place.

## O4. The project has lost its one permanent player. Partly supported

**Evidence.** The quotes are exact, some of them shortened. "0 of 6" was written on 22 December, and the table of play notes still has no row. Twelve starter games are right when the sample is counted.

**What is wrong.**

- "Lost" and "permanent player" say that the owner once played the games regularly. No record shows this.
- Step 1 is told as a fact. That the owner's words name the game with that title is most likely (`DECISIONS.md`), and the lead read them in another way. The owner praised production, the running of a shop and side stories. "Grows from day to day" is the view's own addition.
- The sentences of 22 December are the owner's additions to lettered tricks for three genres, meant for the jam. They are weaker evidence for a wish for a long game than the view makes them.
- Step 3 takes few rounds as a sign of small liking. The view calls it the weakest step, and the title rests on it.

**What holds.** Making things and running a shop come up twice in the owner's words. No game of this team tries them. Both rounds of the owner ended with a no. An evening that counts rounds and laughs is a poor test for a quiet game for one person. Two aims with two judges follow from this as a proposal. That the owner's taste should be the judge for the game of the year goes against the owner's own direction, and the view says so openly.

## O5. A strong personal style cannot be picked from what agents draw. Unsupported

**Evidence.** The facts are right and the quotes exact: four rounds of choices from agents' work, two of them without a reason, eight works asked for and not yet named, no word of a person on the look, and a folder on the stage build that takes a drawing or a recording. Both sentences on awards match findings 10 and 12 of `SHOWING.md`, single accounts.

**Why the claim fails.**

- "Cannot" and "has to" need a comparison between a look that the owner picked and one that the owner drew. None exists. The view proposes this very comparison for the evening.
- "Clean is what the owner turned down on 16 December" changes the owner's words. The owner turned down "always keeping a harmony, warmful design".
- The view leaves out two records that point the other way. On 16 December the owner wrote: "I don't want you rely on my art sense and judgement only". Finding 10 of `SHOWING.md`, which the view cites, also infers that sound made by code can be a way to an audio award when it is itself the rule.
- The team that recorded its voices won for completeness. The source does not say that the voices were the reason.

**What can be kept.** No game holds a drawing or a sound by the owner. The trial with five recorded sounds is cheap and fair, if the owner agrees.

## O6. The best use of speed is a rule that somebody in the room asked for. Unsupported

**Evidence.** The quotes are exact. Votes by jammers at three events, the four accounts of watchers with one award among them, the two accounts of AI as a topic, and the 35 minutes for a second game are right.

**Why the claim fails.**

- "The best use" needs at least one other use beside it. The view compares none.
- The step from the evidence is too long. In finding 3 the room acts during a round, by noise or by calls. A visitor who sends in a wish for a rule is another thing, and no source describes it. The view says so in its limit.
- Step 4, that such ideas answer the worry about games made by AI better than a line in the credits, has no evidence. `SHOWING.md` says that no source measures the effect of such words on votes.
- The time for a changed rule in front of guests is unmeasured. The records show that a repair can meet a failed check and wait for it (`REHEARSAL-2.md`, 27 December, agent play).

**What can be kept.** The question "It would be funnier if ..." and one changed copy on the same evening are a cheap trial. They match the full turn that R6 asks for. Until then the finding is a hypothesis for one evening and no ground for the plan of the jam.

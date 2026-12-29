# Step back on the project, 29 December 2026

Written in the lead's name by `game-master`, an agent. The owner asked on 29 December: "Get help from structured game design ebook or courses and then step back on all of decisions, feedback and game demos we have built so far, I believe you could find something unique in your view, not all in mine".

**How it was made.** Agents read two courses and four classic texts and wrote down their questions. Three inventories list the decisions, the words of people and the games. Four agents then wrote 24 findings, each from a view of its own, and two other agents checked every finding against the records. The seven findings below keep only what passed that check, and findings that say the same are joined. The letters behind a finding, such as R6, name its parts in [`VIEWS.md`](VIEWS.md) and [`VERDICTS.md`](VERDICTS.md).

**The class of a statement.**

| Mark | Meaning |
|---|---|
| [session] | The evening of 28 December: two friends of the owner, told by the owner. It is the only evening of its kind |
| [owner's round] | The owner played alone |
| [owner's word] | A direction or a remark of the owner |
| [agent play] | Automated demo QA. It shows that a build runs and tells nothing about fun |
| [model] | Programs played the rules. It shows what wins and tells nothing about fun |
| [code] | Read by an agent in the rules or the texts of a build |
| [desk] | Desk work by agents: plans, sheets, counts, records |
| [source] | A text that an agent of the team read in full |
| [hypothesis] | Open until people play. Every sentence on fun is one, also where the mark is missing |

## The chain on one picture

```mermaid
flowchart LR
  subgraph DID["What the team did, 4 to 29 December"]
    direction TB
    D1["11 games on the jam starter.<br/>Ten of them are one short duel for two"]
    D2["A program found one winning plan<br/>in Same Potato on 22 December.<br/>No rule asked anybody to act on it"]
    D3["7 practice runs without people,<br/>1 evening with people"]
    D4["Older games: nothing to lose,<br/>or the danger waits for the player"]
  end
  subgraph SAID["What people said"]
    direction TB
    P1["Two friends: competition, a rule that is<br/>easy to recognise, one satisfying sound"]
    P2["The same friends: little content, simple ways<br/>to win, no count board. They expect<br/>that people are bored after 6 or 7"]
    P3["The owner on Tom's Notebook:<br/>an experiment, no funny part"]
    P4["The owner: several genres, then three,<br/>and a shop game for one player"]
  end
  subgraph SHOWS["What the sources and the records show"]
    direction TB
    F1["1. No rule was changed after a person<br/>played and then shown to a person again"]
    F2["2. The weakness was known,<br/>and nothing followed from it"]
    F3["3. One kind of game was offered,<br/>so only that kind could be praised"]
    F4["4. One person with both hands<br/>cannot judge a contest"]
    F5["5. The stage sees round one,<br/>an evening sees round seven"]
    F6["6. Nobody had something of their own<br/>that could be lost"]
    F7["7. The act is judged before<br/>its sound is worked out"]
  end
  subgraph CHANGES["What changes"]
    direction TB
    C1["A second version of Same Potato on 2 January.<br/>5 to 7 January go to people"]
    C2["Each game names the answer to its best plan,<br/>or gets a changed round"]
    C3["The first three demos differ in how people stand<br/>to each other: alone, same side, against"]
    C4["A seat for the computer on each title.<br/>A neighbour plays before the wave of art"]
    C5["Each game names its feeling.<br/>The first round of a pair is written down"]
    C6["In the shop demo a person with a name<br/>is in danger tonight"]
    C7["The first build of a demo<br/>has its act, its picture and its sound"]
  end
  D3 --> F1 --> C1
  P2 --> F1
  D2 --> F2 --> C2
  P2 --> F2
  D1 --> F3 --> C3
  P4 --> F3
  D1 --> F4 --> C4
  P1 --> F4
  P2 --> F5 --> C5
  D4 --> F6 --> C6
  P3 --> F6
  P4 --> F6
  P1 --> F7 --> C7
```

---

# Seven findings, ranked by how much each changes what the team does

## 1. No rule of ours was ever changed because a person played and then shown to a person again

**The chain** (from R6, S5, R1 and O1)

1. The course gives each turn of design, build, play and judgement one purpose: it lowers "the risk that the game will not be fun and people won't like it". [source] For that risk a turn needs people who play and a change that follows. [desk]
2. Since 4 December the team has built eleven games on the starter. People other than the owner have played one of them and the starter's own sample, for at most 10 minutes and 15 seconds of rounds. [code, session]
3. No rule of either build has changed since that evening. The numbers of the sample are the same on `main`, and the branch of Same Potato ends on 22 December. [code]
4. By the playbook people from outside meet the jam game at hour 20 to 24, after art, sound and texts have been made for it. The owner's own ten minutes come at hour 6 to 8. [desk]
5. Hearing one sentence of a stranger, changing one number and showing the game again is therefore a step that the jam asks for and that nobody here has practised. [hypothesis]

**Class.** The counts rest on the history of the repository. That a second version teaches more than another new game is a hypothesis. One case comes near to a full turn: the older games were made anew on 2 December after the owner's complaint, and the owner played one of them on 29 December. No record says that the owner had played the build before it.

**Where it differs.** From the lead's plan, which sets a second run without people on 5 to 7 January and brings strangers in at hour 20. From the owner by one addition: several genres are right, and one known game in a second version belongs beside them.

**What changes this week.**

- On 2 January the pair plays Same Potato for five minutes as the second game of the evening. That slot takes a second version with one changed number: `highestLimit` in `tuning.js` goes from 1000 to 200, and the round is called "Small Potatoes". Three rounds of 75 seconds fit: two of the new version and one of the old one. These two friends know the old version, so they alone can compare. The old file stays as the standby file, and the pair's choice between the two games of that evening is read with a note on the changed number.
- On the evening with more friends one full turn is made: people play, the owner sends one remark, one number changes, and the same people play again. The numbers for it are prepared and checked beforehand as a short list, because in the one measured case four repairs took 20 minutes and the checks after them 47 more. [agent play]
- 5 to 7 January go to people in place of a second run of 48 hours. A run without people cannot tell whether anybody wants another round. The parts of the first run that still have no figure, such as a watcher that opens the takeover by itself, are tried during the work on the second version. A summary in the night and a second rest then stay without a figure before rehearsal 3, and that is the price of this choice.

**What changes at the jam.** After the owner's yes, two people from a neighbouring table play the game in plain shapes, between hour 6 and hour 9. Later they play it again with one thing changed. The pair at hour 20 to 24 stays.

**What would show it to be wrong.** The friends notice no difference between the two versions, or they like the old one better. Or strangers who see plain shapes talk about nothing else than the plain shapes; the course warns of this. [source]

## 2. The team can see on paper that a game has one winning plan, and nothing in its rules makes anybody act on it

**The chain** (from S4, R4, S1 and S3)

1. On 22 December a program found a plan for the pitch of Same Potato that won at least half of its rounds against each of 55 others. The check added: "A pair needs several rounds to find it". [model]
2. Four numbers were changed because of another fault. The finished build again has one small region of best prices, and three groups of agents found it with separate programs. [model]
3. Six days later the friends spoke of "simple winning strategies". Which of the two games they meant is open. [session]
4. The new test in card G-47 would pass both games. In Same Potato two neighbouring prices beat a player who never presses by 95 and 96 points and stand 11 points apart, so the test reads "two ways to win". The card also says that its line "decides no gate". [model, desk]
5. The pitch sheet looks for the strongest plan and measures everything with it. It never asks what beats that plan. [desk]

**Class.** Models and the text of our own rules. That people tire because of one best plan is a hypothesis.

**Where it differs.** From the friends' sentence, which joins "the lack of content" and "simple winning strategies" as one cause. More potatoes, maps or pictures would leave the best price where it is. From the lead's card G-47, whose test is too easy and has no effect.

**What changes this week.** The table of each demo for two names a plan that beats its strongest plan by at least 10 points in 600 rounds, and a player would describe the two plans in different words. A demo without such an answer gets one changed round with a name before friends see it. The model shows how much one number does in Same Potato: [model]

| Change of one number | Rounds that "buy below 250, sell from 430" wins, and loses, against the best answer that was found |
|---|---|
| None | 43.7% to 56.0% |
| Hidden price up to 200 in place of 1000 | 2.5% to 97.5% |
| Fee of 30% in place of 10% | 36% to 64% |
| Price grows 60% a second in place of 32% | 37.5% to 62.5% |

None of these changes made plans that beat each other in a circle. Each one gives the pair a second price to learn, and how long that lasts for people is unknown.

**What changes at the jam.** Each pitch carries the sentence "The best plan is ..., and it is beaten by ...". When the second half is blank, the owner hears it before the pick, and the last free hour of rule work goes to one named changed round. The pitch stays in the choice, because a voter sees two minutes.

**What would show it to be wrong.** After rounds three and six each friend writes one sentence on how to win. When both sentences agree early and the pair still plays on gladly, one best plan was no problem for them.

## 3. The team built one kind of game ten times, so the evening could praise only that kind

**The chain** (from O3, P4 and O2)

1. The ten practice games are duels of 60 to 80 seconds for two people, with one place and one main act each. They came from six different themes. [code]
2. This form was set before the themes arrived: two people side by side at one device, one to three minutes. It came from a count of awarded jam games on 20 December, and since 22 December the pitch sheet asks for "Two people act on each other". [desk]
3. Both games of 28 December were contests. The evening therefore says that two people liked contests, and it says nothing about a kind that was absent. [session]
4. A study for the new demos already counts the friends' praise against games for two on one side: "this genre gives up the one attraction that has a human witness". [desk]
5. The owner's words name making things and running a shop twice, on 22 and on 29 December. No game of the present team tries them, and Briar & Barter, which does, has no play by a person on record. [owner's word, desk]

**Class.** The first two steps are read from code and records. That another kind would please people more is a hypothesis.

**Where it differs.** From the lead's frame of two people at one device with short rounds, which the checks keep in place. The owner asks for several genres, and the records support it. This finding goes one step further: a new genre can still be the same duel under another name, so what has to differ is how the people stand to each other. Of the 18 candidates for two in the three design lists of this week, 17 are contests. [desk]

**What changes this week.** The first three new demos are chosen by this difference: one for a person alone (the shop), one for two people on the same side (the third list has one worked out, "Lift Your End!"), and one contest whose plans were measured in a circle. The other demos come after people have played these three. A first trial needs no code: the result screen of the sample shows the line "Together" with the sum of both players. After three rounds against each other the owner says: "Now make the number behind Together as high as you can."

**What changes at the jam.** The pitch sheet gets a reading for two people on one side. One of the three pitches may leave out the tables of the model, when two people have tried its rule with paper in the opening two hours. A program cannot judge a game of talking, drawing or lying, so such a game never passes today. Against this change stands one count: in none of the ten awarded games for one screen on our list do two players work together against a clock. [desk]

**What would show it to be wrong.** The friends go back to a contest at once, and they pick a contest when there is time for one more game.

## 4. The owner's yes on the jam day comes from one person with both hands on the keys, and that person cannot feel the contest

**The chain** (from P3 and R2)

1. A friend praised "the competition". The report does not say in which game. Only the sample has a choice between one and two players, so it was probably the sample. [session, desk]
2. In the sample no press changes the points, the lives or the place of the other player. The two meet through the light that both want and through the shades. [code] Beside an equal rival a collector still scores only 72% of what the same collector scores alone. [model]
3. A part of the contest may therefore have come from two friends, one screen and two numbers. [hypothesis] The course says the same of Monopoly: "It is not the game, but the social interaction with family, that people remember fondly from their childhood." [source]
4. At gate 4 the owner plays a full round with both players' keys and answers "Worth building on?". One person with both hands has no rival, so this yes speaks of the keys, the pace and the picture. [desk]
5. Ten of the twelve starter games cannot be played by one person. Programs that could take the second seat stand in the code of each game, and no title offers them. [code]

**Class.** Code, records and one session. How much of the pleasure belongs to the company is open.

**Where it differs.** The owner says that play for several people does not fit every game. This finding gives a second reason, which holds even for a game that suits two: on an ordinary day nobody here can judge it. It also differs from the lead's condition that two players "feel each other at every moment", because the only contest that people have praised probably does not meet it.

**What changes this week.** Each demo for two gets a third choice on its title, play against the computer. It lets the owner learn the game before guests come, and it passes no gate. The two demos for one person are built first, because the owner can play them on any day. Being playable alone is no promise: With Interest is for one person and has waited for its first play since 15 December. [desk] One trial separates the game from the company: each friend plays two rounds of the sample alone while the other one watches, then both play two rounds together, and the owner notes which mode they start next by themselves.

**What changes at the jam.** A yes that the owner gives with both hands is written down as "it runs, its worth is unknown". The two people of finding 1 then answer the open half before the wave of art, sound and texts takes most of the hours.

**What would show it to be wrong.** Before the evening the owner plays each demo for two alone and writes down which one the friends will ask to play again. When the friends' own restarts give the same order, one person can judge a contest, and gate 4 is right as it is.

## 5. The stage shows one first round, an evening shows the seventh, and no game of ours says which feeling it wants in either

**The chain** (from R3, P5 and O4)

1. By the team's stage page the round starts at second 45 and the result shows at 1:45. One round of 60 seconds fits. [desk]
2. A count of rounds has nothing to show there. It serves an evening, and the life of a game after the jam. [desk]
3. A pair has a first round only once. On 28 December the first round of both games passed, and nobody wrote down what happened in it. [session]
4. The playbook looks first for a laugh within 30 seconds. The friends' report names other things: competition, a clear rule, a way to pass time, a sound. Whether somebody laughed is not on record. [desk, session]
5. No game of the project named its feeling in one word before it was played, so nobody can say whether a round reached its aim. [desk]

**Class.** Desk work and one session. That a quiet game shows its worth in other signs than a laugh is a hypothesis.

**Where it differs.** From the lead's order, in which the count board is the first feature after 2 January. Most of the lead's plan is already about the opening of a round, so the order changes and the plan stays. From the weight that the owner's report gives to "maybe 6 or 7": that concern decides which games live on after the jam.

**What changes this week.** The brief of each demo gets one line: the feeling in one word, the second at which it should come, and the sign by which a watcher sees it. The first round of each game is written down. The shop demo is judged in another way, because an evening that counts laughs and rounds is a poor test for a quiet game for one person. The friends try one day of the shop each, and their question is the one of finding 6. The owner also has it alone on two days, and the one thing noted then is whether the owner opened it again.

**What changes at the jam.** Before any count board, three things are finished: an act between the players in the opening seconds, a sign of who is ahead that needs no number, and a lead that can still turn in the last ten seconds. The two minutes on the screen are planned around the second that the feeling line names.

**What would show it to be wrong.** A person who has never seen the game says after ten seconds what wins and who is ahead, in every demo and without help. The first round then needs no more work. Or the friends put the demo with the earliest laugh first on two evenings, also when a quiet one is on the table.

## 6. In no game that a person has spoken about can the player look after something and lose it, and a notebook with depth would leave that as it is

**The chain** (from P1, P2 and O4)

1. In Same Potato and in the sample the coins, the points and the lives are handed out new in every round, and nothing goes on to the next one. [code]
2. In Tom's Notebook nothing can be lost. Water, ash and moth wait until the player presses "Release water", "Send the ash" or "Let it fly", and no clock runs in the code. [code]
3. Each page has the three steps of a test: draw, press, read the verdict. The task line tells the right answer before the first line is drawn. [code] The page also calls itself "Ink experiment", so the owner's word may come from the screen.
4. Depth in the picture changes none of these steps. To the sample with a flat view and a view with depth the owner answered "F: No second line in either". [owner's round]
5. The game that the owner praised has making, selling and people with stories. There a player can come to care for something that is in danger. [hypothesis]

**Class.** Code, two rounds of the owner, and a hypothesis at the end. Three games come near to this feeling: The Thirteenth Bell, Lovely Neighbours and Briar & Barter. No person's word on the play of any of them is on record beyond doubt.

**Where it differs.** The owner looks for "the vivid interaction with a 3D notebook". A page that moves under the hand would please the hand, and it would still ask for a line whose answer is given. The owner's decision to let 3D rest until after the jam stands. When the owner takes the notebook up again, a flat trial comes first: page two alone, where the ash comes by itself after a few seconds and comes again from another side.

**What changes this week.** Nothing in the notebook. In the shop demo one person with a name depends on the player tonight, and the picture shows it. The second design list for one player already holds this: the light in Wenna's hand goes out while she waits, and the window of a neighbour who left in the dark stays dark. The final brief keeps it. Each demo for one person also names what comes toward the player without a press, and at which second.

**What changes at the jam.** The free pitch answers one more line: "What does the player want to bring through safely, and at which second is it in danger?" When the answer is a number, the pitch names the thing behind the number.

**What would show it to be wrong.** After the shop demo the owner asks: "Was there anything you did not want to lose?" The claim is wrong when friends name only coins or nothing and still start a second week unasked. For the notebook it is wrong when a person who plays version 0.3.1 cold draws again after a success, without being asked.

## 7. The jam day judges the main act before its sound has been worked out, although a sound is the one thing that a friend singled out in a game with a name

**The chain** (from P6)

1. One friend found the sound of Same Potato "satisfying to listen". It is the only pleasure on record that belongs to one named game. [session]
2. The main act is what the hands do many times in each round, and its sound is a part of what comes back. [hypothesis]
3. In the kickoff the first build has a simple sound for each event. The `audio-designer` works the sounds out in the wave, which starts after gate 4. [desk]
4. The owner therefore answers "Worth building on?" about an act whose sound is a placeholder. [desk]

**Class.** One sentence of one friend, and nobody knows which sound was meant. This is enough for a trial and too little for a new order of the whole day.

**Where it differs.** Little. The playbook already says that feel comes before content, and the lead asks each demo for one textured sound. The change is the hour at which it comes.

**What changes this week.** The first build of each demo has its act, its picture and its worked-out sound, before the count board and the changed rounds. The owner uses it for one minute and says whether the hand wants to go on.

**What changes at the jam.** The `audio-designer` hands in the sound of the one main act with the first playable. All other sounds stay in the wave.

**What would show it to be wrong.** The friends play one round of Same Potato with the sound off (key M) and one with it on, in an order that a coin decides. The claim is wrong when they press as often and as gladly in silence and neither misses the sound.

---

# What stays as the owner said

| The owner's direction | The evidence for it |
|---|---|
| Several genres, and three of them are enough. | Ten of the twelve starter games share one form. [code] One pair cannot show which three of six are the most valuable, so the three are named after a second pair has played. [desk] |
| Play for several people does not fit every game. | Of the five audience winners of the last three jams whose rule is known, three are for one person. [desk] Ten of our twelve starter games cannot be tried by the owner alone. [code] |
| A shop game with making, selling and side stories. | The owner's words of 22 and of 29 December name nearly the same pair. No game of the present team tries it. [owner's word, desk] |
| More friends play the demos. | All play by other people comes to 10 minutes and 15 seconds at most. [session, code] It gave the team its first words from people on a sound, on later rounds and on a missing count board. |
| Competition and a rule that is easy to recognise. | A friend named both. [session] The contest stays among the first three demos, and the rule that is seen in ten seconds stays the first condition of all of them. |
| A count board. | The friends missed it, and no game of the project has one. [session, code] It gives the evening a story. It adds no new way to win. [hypothesis] |
| A sound like a knife on fruit, rain or a bell in the wind. | It is the owner's description of the friend's word. [owner's word] It stays the aim for the main act. |
| 3D in Tom's Notebook rests until after the jam. | The owner would draw a second line in neither view of the sample. [owner's round] |
| The team looks past the owner's own taste. | The owner asked for it on 16, 22 and 29 December. [owner's word] Of 123 knowledge cards five rest on what people did or said. [desk] |
| "we should work step by step don't we?" (29 December, from the lead's restart note) | A build that plays stood 71 minutes after the pick in the last run, and Same Potato waited six days for two people. [agent play, desk] Three demos at a time fit the people who can play them. |

# Where the lead's own plan was wrong

1. **All three pitches planned for 2 January are for two people, and all ten practice games were as well.** The choice rests on a count of awards. No agent and no person had played the awarded games for that count. The owner's words of 22 December already named "creator and simulated store operation", which needs no second player.
2. **No rule trick of the owner was built before the theme.** The reason was "A sketch built before the theme pulls the pitch towards itself". Nobody tested this reason. When the owner asked for several genres seven days later, none of the three tricks had a game of its own to play.
3. **A known weakness went on without a consequence.** The check of 22 December saw the one winning plan in the pitch of Same Potato. A search of the lead's restart note finds no line that turned it into a change or into a question for the friends.
4. **The new test for depth is too easy.** Card G-47 would have passed both games of the evening, and it decides nothing.
5. **Builds waited while runs went on.** Seven runs without people took place in eight days. In the same time With Interest waited for its first player since 15 December, and Same Potato waited from 22 to 28 December. The runs answered how long the steps take. They could not answer whether anybody wants another round.
6. **The first evening passed without notes.** No record shows that a page for them went to the owner with the two builds. Eight and five rounds are on record. The first round, the first laugh and the person who asked for the next round are missing.
7. **The count board came first because people had named it.** It answers a wish of the friends. It leaves the one best plan in place, and it shows nothing on the stage.
8. **One sheet judges everything.** The value sheet gives a quarter of its points to the first laugh, also for the shop demo, whose worth lies elsewhere.
9. **No game for two offers its owner a seat against the computer,** although the programs exist in the code.

# What follows for the demos that are being designed now

State of the design lists at 18:37 UTC on 29 December: three lists with 18 candidates for two people and two lists with six for one person. No final brief existed at that hour.

| Condition of the lead | What stays | What changes |
|---|---|---|
| A rule seen in ten seconds | The condition, in all demos. | The question goes to a person who has never seen the demo and only watches: "What wins, and who is ahead?" (finding 5) |
| Players who feel each other | In the contests. | "At every moment" goes. Each brief for two says how the people stand to each other: against, on one side, or hiding something. One of the first demos is for two on one side. Each demo for one says what comes toward the player without a press. (findings 3, 4 and 6) |
| A count board | It is built once and copied into all demos. | It comes after the act, its sound and the changed round. On one side the pair counts rounds against the danger. The shop counts its best week. (finding 5) |
| Two ways to win | In the contests, each with an answer. | The answer to the strongest plan wins by at least 10 points in 600 rounds, and a player would call it by another name. "Sorry, Boss!" and "Who Ate That?" have no measured table yet. In "Eat Your Sprouts!" one lead of the circle is 8 points and may be chance. (finding 2) |
| Something that differs by round seven | A named change, listed in `tuning.js`. | One change is enough for the first evening, and it comes in round three. With several demos on one evening a pair may never reach round seven. The model has to show that the best plan of round one loses in the changed round. (findings 1 and 2) |
| One textured sound | One sound for the main act, a little different at each press. | It is in the first build, before the count board. (finding 7) |
| Rounds of 45 to 90 seconds | The range. | A demo that is a candidate for the stage has a round of at most 60 seconds, because the stage page holds one round of that length. (finding 5) |

Three lines are new in every brief.

- **The feeling:** one word, the second at which it comes, and the sign for a watcher.
- **The best plan and its answer:** "The best plan is ..., and it is beaten by ...".
- **The numbers of the second version:** three values that may be changed while the guests are there, each one checked beforehand.

**The order of building.** The shop for one person comes first. The demo for two on one side and one contest follow. These three stand on the table of the first evening together with Same Potato in two versions. By the time table of the value study three demos take one pair 24 to 42 minutes, and three rounds of Same Potato take about five more. The other demos wait for what people say about these three, and the owner still receives several genres before naming three.

**A find that nobody asked for: the paper potato.** Since 22 December the sheet `docs/ggj-2027/sheets/two-tests-with-no-code.md` holds Same Potato as a table game with one potato, thirty coins, six slips of paper and a caller. No record says that anybody has played it. The owner can be the caller for the two friends. Slips with 3, 4 and 6 in place of 3 to 15 are the second version of the rule, and the change takes some seconds and no code. The team could use this for every pitch whose rule fits on slips: a full turn with people inside the opening hour of the jam. Nobody has tried it, so its worth is a hypothesis.

# What the owner watches and counts on the evening with friends

Before people come, the owner writes one line: which demo will they ask to play again?

| When | What to look at or ask | What the answer decides |
|---|---|---|
| Second 10 of the first round, a person who only watches | "What wins, and who is ahead?" Write the words down. | Whether the first round works on a stage (finding 5) |
| During the first round | The second of the first laugh or shout, or a silence with both heads close to the screen | Whether the feeling line of the brief came true (finding 5) |
| Directly after the first round | "How did that round feel?" One word from each | The same, before anybody hears the other's opinion |
| After rounds three and six | Each writes alone: "How do you win?" | Whether the plan is used up, and whether that matters to them (finding 2) |
| Between the rounds | Who asks for the next round, and how many rounds are played | Which demo lasts |
| After the second version of Same Potato | "What was different? Which one do you want to play now?" | Whether a changed number is a new game to them (findings 1 and 2) |
| After the shop demo | "Was there anything you did not want to lose?" | Whether the people in the shop matter (finding 6) |
| At the end | "There is time for one more game. Which one?" Then compare it with the owner's line. | Whether one person can judge a contest alone (finding 4) |
| On the next day | "Which of the games do you remember?" | The name that stays |

Two trials fit when people still want to play, in this order: "Now make the number behind Together as high as you can" in the sample (finding 3), and one round of Same Potato with the sound off and one with it on (finding 7). The owner explains no rule and leaves out the question whether they liked it. One card for each game holds four things: the rounds, who asked for the next one, the second of the first laugh, and one sentence of a player in the exact words with the name of the game.

# Sources read whole

**By the agents who wrote [`SOURCES.md`](SOURCES.md)**

- Ian Schreiber, "Game Design Concepts", 2009, https://gamedesignconcepts.wordpress.com/: all twenty levels.
- Ian Schreiber, "Game Balance Concepts", 2010, https://gamebalanceconcepts.wordpress.com/: levels 1, 2, 3, 5, 6, 7, 8, 9 and 10. Level 4 was not read, and nothing here rests on it.
- Robin Hunicke, Marc LeBlanc and Robert Zubek, "MDA: A Formal Approach to Game Design and Game Research", 2004, https://users.cs.northwestern.edu/~hunicke/MDA.pdf: the whole paper.
- Doug Church, "Formal Abstract Design Tools", 1999, https://www.gamedeveloper.com/design/formal-abstract-design-tools: the whole article.
- Daniel Cook, "The Chemistry of Game Design", 2007, https://www.gamedeveloper.com/design/the-chemistry-of-game-design: the whole article with its notes.
- Daniel Cook, "Loops and Arcs", 2012, https://lostgarden.com/2012/04/30/loops-and-arcs/: the whole article.

Pictures, linked readings and readers' comments were left out in all six.

**By the writer of this report**

- Whole: the four views, both checks, the three files of sources and the three inventories, which stand in this folder as [`VIEWS.md`](VIEWS.md), [`VERDICTS.md`](VERDICTS.md), [`SOURCES.md`](SOURCES.md), [`DECISIONS.md`](DECISIONS.md), [`FEEDBACK.md`](FEEDBACK.md) and [`DEMOS.md`](DEMOS.md); the value study and the first design list of the new demos; the sheet with the two tests that need no code.
- In part: the other design lists and studies of the new demos, the lead's restart note, the plan of 23 December, the playbook, the plan of 2 January, the pitch sheet and the cards G-46 to G-50.
- The writer knows the six outside sources only through the three files of sources and through the views.

# What this report cannot tell

- Everything on what people want rests on one evening with two friends and on two rounds of the owner.
- The programs steer better than people do and never tire. None of them shows how soon a person finds a plan.
- The changed rounds, the seat for the computer in the new demos and the paper potato with three slips have been played by nobody.
- The models named here stand on the working machine under `.scratch/`, and this folder holds only their results.

In the other files of this folder the names `SOURCE-COURSE.md`, `SOURCE-BALANCE.md` and `SOURCE-CLASSICS.md` mean the three parts of [`SOURCES.md`](SOURCES.md), the names that begin with `VIEW-` mean the four parts of [`VIEWS.md`](VIEWS.md), and the names that begin with `STUDY-` or `SLATE-` mean working files for the new demos.

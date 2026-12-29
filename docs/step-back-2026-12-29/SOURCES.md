# The sources and their questions

Three files of lenses, joined. Each part was written by an agent of its own on 29 December 2026 and says which texts were read whole. Inside the parts, `SOURCE-COURSE.md` means part 1, `SOURCE-BALANCE.md` part 2 and `SOURCE-CLASSICS.md` part 3.

---

# Part 1. Fourteen lenses from the course "Game Design Concepts"

Source: Ian Schreiber, "Game Design Concepts", a free course of twenty levels, published from 29 June to 3 September 2009 at https://gamedesignconcepts.wordpress.com/. Written on 29 December 2026.

## What was read

All twenty levels were read whole, in order, as text from the course's own site on 29 December 2026. No web archive was needed.

| Level | Title | Level | Title |
|---|---|---|---|
| 1 | Overview / What is a Game? | 11 | Design Project Overview |
| 2 | Game Design / Iteration and Rapid Prototyping | 12 | Solo Testing |
| 3 | Formal Elements of Games | 13 | Playing With Designers |
| 4 | The Early Stages of the Design Process | 14 | Playing with Non-Designers |
| 5 | Mechanics and Dynamics | 15 | Blindtesting |
| 6 | Games and Art | 16 | Game Balance |
| 7 | Decision-Making and Flow Theory | 17 | User Interfaces |
| 8 | Kinds of Fun, Kinds of Players | 18 | The Final Iteration |
| 9 | Stories and Games | 19 | Game Criticism and Analysis |
| 10 | Nonlinear Storytelling | 20 | Course Summary and Next Steps |

Unread: the readings that the levels link to (the textbook "Challenges for Game Designers", the MDA paper, "A Theory of Fun", "Formal Abstract Design Tools" and others), the comments under the levels, and the pictures. Where a lens names an idea of one of those authors, it gives Schreiber's account of it.

## The class of each statement

- **Course**: a source read in full. It is the teaching of one experienced designer from his classes and his work. The levels report no counts and no experiments of his own, and they were written for board and card games made in one summer.
- **Method**: desk work by an agent. The course seldom says how to answer its questions from code or logs, so the part "How to answer it" is the game master's, and so is every number in it that has no quotation marks. No person has tested these methods.
- **Code**: read by an agent in the starter on `main` or in `same-potato/` on branch `checkpoint/practice-run-same-potato-2026-12-22`.

Three tools appear in the lenses.

- The rules: `src/rules.js` and `src/tuning.js`.
- The bots: `src/bots.js`, or a small model of the rules, with 200 rounds or more for each comparison and the sides exchanged on every second round.
- The session log: `src/session-log.js`, read with `npm run read:session`. It holds keys, touches, scenes, results and pauses in the picture. It holds no event of the rules, such as a refused press or a change of the lead. A lens that needs those events needs a film of the round, or a model that writes them down. (Code)

The course sets the limit of all fourteen lenses in Level 3: "You can read the rules and define all the formal elements of a game, but to truly understand a game you need to play it." Each lens therefore ends with the part that only people can answer.

## The lenses

### 1. The turns of the wheel (Levels 2 and 4)

**Question.** How many full turns of design, build, play and judgement has this game been through, and which step fills the time between two of them?

**Course.** "In general, the more times you iterate, the better your final game will be." The purpose of a turn is to lower the design risk, "the risk that the game will not be fun and people won't like it". A game with new rules needs more turns than a game that borrows proven ones.

**How to answer it (Method).** Make a table from the commit list and the records: each build with its date, who played it, the class of that play, and the rule that changed because of it. A turn counts for the design risk when people played and a change followed. Rounds by bots and by agents find errors and one-sided plans, so they stand in a column of their own. Write the hours of each step beside the turn and mark the longest one.

**Only people can say** whether a turn made the game better.

### 2. The act done again and again (Levels 3, 10 and 11)

**Question.** What is "the one thing you do over and over that represents the main 'fun' part", and does every other rule serve it?

**Course.** Most games have a single strong core (Level 10). Of the first play of a new core, Level 11 says: "If it doesn't start out feeling like there is some magical fun quality to the play, that feeling is unlikely to materialize later".

**How to answer it (Method).** Read in the rules what each key does, and write the act as a verb with its object, for example "sell the potato". Count in the session log the presses for each minute and the longest time without one. Work out the share of the round in which the player only waits. For each other rule write one line on how it changes this act. A rule with no such line belongs to a second game.

**Only people can say** whether the act pleases the hand and the ear.

### 3. The parts and the gaps (Levels 1, 2, 3 and 12)

**Question.** Is every part of the game a decision that somebody made, and is there a moment for which the rules have no answer?

**Course.** The parts are players, objective, rules for the setup, the progress and the end, resources, game state, information, order of play, contact between players, and theme. "When designing a game, give thought to each of these elements, and make sure that each is a deliberate choice." A hole is a case that the rules leave open. A dead end is a state "where there is no way to proceed further, but the game is not resolved".

**How to answer it (Method).** Write one line for each part from the rules and the numbers, with the reason for the choice and one other choice that was possible. A part whose reason nobody can name came about by habit, for example "75 seconds" or "two players". For the gaps, run three odd players: one presses at random, one presses nothing, one presses without pause. List the rounds that end level, that end with no result, or in which nothing changes for ten seconds.

**Only people can say** which unwritten rules they bring along, such as what they call unfair.

### 4. From the rule to the feeling (Levels 5, 6 and 7)

**Question.** Which play does each rule cause, which feeling should that play give, and is it the player or the maker who enjoys the rule?

**Course.** The designer makes only the rules. The play grows out of the rules, and the feeling grows out of the play. The player meets them in the opposite order and sees the surface first. Level 5 quotes Sid Meier: "If the computer or the game designer is having more fun than the player, you have made a terrible mistake."

**How to answer it (Method).** Make three columns for each rule and each important number: the rule, what people do because of it, what they should feel at that second. Read the third column alone. A blank field, or a word such as "interesting", marks a rule that pleases its maker. Then read the game from the other side: write what a newcomer sees and hears in the opening ten seconds, and set the words that real players used beside the third column. Where the two differ, the players' words are the finding.

**Only people can say** what they felt. The table holds the maker's hope.

### 5. The rule that earns its place (Levels 4 and 17)

**Question.** "Is this really necessary right now?"

**Course.** Start with the smallest set of rules that can be played, add one rule, and test again. "If the basic, core rules don't work, then adding extra rules on top of it will generally not make it work." Level 17 adds: automate or remove each task that holds no interesting decision.

**How to answer it (Method).** Copy the rules and switch off one rule at a time, for example by setting its number to zero. Let the same bots play the same 200 seeds. Compare the share of wins of each plan, the number of acts and the length of the round. A rule whose absence changes none of the three is a candidate for removal. Do the same on paper for each number, sign and text on the screen: who reads it, and which act does it change?

**Only people can say** whether a rule that changes no result still gives a laugh.

### 6. The decision and its price (Level 7)

**Question.** Is each choice without meaning, obvious or blind, or does the player give up one good thing for another?

**Course.** A choice without meaning changes nothing. An obvious one has a single right answer. A blind one gives the player nothing to judge by. Interesting ones hold a trade: one resource for another, risk against reward, this act or that act, now or later, honest or dishonest, or which of several things to lose. Their common thread is "the player judging the value of something, where values are shifting, not always certain, and not obvious". Time pressure can turn an obvious choice into a real one.

**How to answer it (Method).** Take twenty different moments of a round from the bots. For each, let a model play every choice from there, waiting included, and write down the result of each one.

| What the table shows | Kind of decision |
|---|---|
| All choices end about the same | Without meaning |
| One choice wins at every moment | Obvious |
| The best choice follows from something that the screen hides and gives no hint of | Blind |
| The best choice changes with something the player can see | A trade; name what is given up |

Write down how many decisions of the last kind come in each minute.

**Only people can say** which choice they agonise over. Level 7 adds that a choice with no effect at all can still matter to them, such as the colour of their piece.

### 7. The plan a player can make (Levels 3 and 5)

**Question.** Can a player form a plan of their own, carry it out, and see that it worked?

**Course.** Level 3 calls this player intention, "the ability of the player to devise and carry out their own plans and goals". Level 5 ties it to emergence: a few simple rules that touch each other give many situations, and a player who understands them can join them into a chain. Such a game costs more testing.

**How to answer it (Method).** Write each rule in a row and in a column, and mark each pair in which one rule changes the use of the other. A table with few marks holds separate tricks and leaves little to plan. Measure for each important event the seconds between the first sign on the screen and the last useful press. Build one bot that answers what it sees and one that looks three acts ahead. When the second wins no more than the first, there is no plan to make.

**Only people can say** whether they had a plan. After a round, ask "What were you trying to do?"

### 8. The one plan that wins (Levels 12 and 16)

**Question.** Is there a single plan that wins against every other one, and is the rest of the game then only noise?

**Course.** Once players find the strongest plan, "Everything in the game that is not part of the dominant strategy becomes extraneous noise." Level 12 asks the designer to look for such a plan alone, before others see the game, and to repair at once one that spoils a test. Level 16 leaves the finer balance until the core has proved itself in play. A symmetric game needs this check as well.

**How to answer it (Method).** Let every plan play every other plan, and add the odd ones: wait, press without pause, copy the rival, do the smallest useful thing all the time. Read the rows. A plan that wins more than half of its rounds against each of the others is the one plan. Write it as one sentence that a player could pass on, and count the rules that this sentence leaves unused.

**Only people can say** how soon they find it. When testers name a winning plan in their own words, set that sentence beside the table.

### 9. The loop behind the lead (Level 5)

**Question.** Does a lead make the next gain easier, make it harder, or change nothing?

**Course.** A loop that strengthens a lead ends a game sooner and gives weight to the start. A loop that weakens a lead makes it last longer and gives weight to the end. A loop has a part that reads the state, a part that compares, and a part that acts. Either kind can annoy players, and what counts is whether they find it fair.

**How to answer it (Method).** Search the rules for every place that reads the score, the money, the lives or the lead, and write the three parts of the loop beside it. With two equal bots and 1000 rounds, write for each tenth second the share of rounds that the leader of that second goes on to win. A share close to 100% early means that the rest of the round is only waiting. A share close to 50% up to the last seconds means that the early play carries little weight.

**Example (Code).** In Same Potato the growth of the price, the hidden limit and the share of the fee are the same for a rich and for a poor player. The purse is read when a player cannot pay and when one has no coins left. One rule does react to a loss: the next potato appears free of charge in the hand where the last one burst, so the player who has just lost money gets something to sell. That is a loop of the second kind, tied to the last burst and blind to the size of the lead. Both purses start again at 1000 coins in each round, and nothing goes from one round into the next.

**Only people can say** whether the one behind still hopes.

### 10. The next thing to learn (Level 7)

**Question.** What does a player know after round ten that they did not know after round three?

**Course.** Schreiber sums up Raph Koster: "the fun of games comes from skill mastery". Tic-Tac-Toe holds interesting decisions until the player sees through it, "at which point the decisions become obvious". A game lasts when it has several layers of understanding.

**How to answer it (Method).** Write a ladder. Each rung is one sentence that a better player knows and a weaker one does not. Build a bot for each rung that knows this sentence and all the ones below. A rung counts when its bot wins at least 15 points more rounds than it loses against the bot below. Count the rungs that count. A game with one or two is used up when they are found, whatever its look.

**Example (Code).** The bots of Same Potato already hold four sentences: keep one coin back when you buy, buy while it is cheap, sell after the price has climbed, and buy nothing in the last five seconds. How many of them count as rungs has not been measured.

**Only people can say** how many rounds a rung takes them. On 28 December 2026 friends of the owner played eight and five rounds and expected boredom "after playing maybe 6 or 7" because of "the lack of content and simple winning strategies" (a session with people, told by the owner). That this comes from a short ladder is a hypothesis.

### 11. The challenge that keeps pace (Levels 5, 7 and 16)

**Question.** What asks more of the player in round eight than in round one, and what happens when one of two players is much better?

**Course.** People are bored when a task is too easy for them and frustrated when it is far beyond them. Level 7 names ways to keep pace: tasks that grow, levels of difficulty and handicaps, a game that adjusts itself, human rivals, challenges made by players, and layers of understanding. A human rival keeps the challenge alive only while both improve together. In Level 5 the author's grandfather gave up chess pieces after each win until the child began to win.

**How to answer it (Method).** Compare in the code the state at the start of round one and of round eight. When they are the same, the rival alone supplies the growth, so a person alone has nothing that keeps pace. Mark in the course's list which ways the build has. For the pair of unequal players, give one bot a reaction of 0.25 seconds and the other 0.5 seconds, and write the share of rounds that the slower one wins.

**Only people can say** at which gap the weaker player stops asking for another round.

### 12. The answer to an act (Levels 3, 7, 14 and 17)

**Question.** Does each act show what it changed, and does the game work the way the player believes it works?

**Course.** "if the game reacts but you don't know how the game state has changed, then you may have difficulty linking your actions to the consequences". Clear goals and feedback are also a condition for the state of full absorption in Level 7. Level 17 separates the player's picture of the rules from the rules themselves. The picture is close to unchangeable, so the game has to be fitted to it. A mistake that every group makes once is a problem of learning. A mistake that the same person makes again and again is a problem of use.

**How to answer it (Method).** List every change of state that the rules can make, and every reason why a press does nothing. Set the line of `src/events.js` beside each one, with its sound and its picture. A change or a reason with no line is the switch on the wall of Level 3 that seems to do nothing. From a film of the round, count for each player and each round the presses without effect. A number that sinks from round to round points to learning, and one that stays points to use.

**Only people can say** what they believed the rule was. The course's question for that moment comes from Level 14: "If I weren't here, and you had to make a judgment call on your own, what would you think?"

### 13. Whose fun it is (Levels 6 and 8)

**Question.** Which kinds of fun does the game offer, and what supplies each one: the rules, the look and the sound, or the people in the room?

**Course.** The eight kinds are sensation, fantasy, story, challenge, fellowship, discovery, expression, and play as a regular habit. Of Monopoly, with its "uninteresting decisions and dull mechanics", Schreiber writes: "It is not the game, but the social interaction with family, that people remember fondly from their childhood." Pleasure in a rival's mishap stands on his list of further emotions. A game may also aim at a feeling or an idea in place of fun, and then it is judged by that aim.

**How to answer it (Method).** Make a table with the eight kinds as rows. Write in each row the rule, the picture, the sound or the person that supplies it, with the second of the round at which it happens. Then cross out one supplier at a time: put a bot in the place of the rival, switch off the sound, replace the figures by plain circles. What is still on the table belongs to the rules. A game that keeps only fellowship is carried by its company, and another game could serve the same company as well.

**Only people can say** which kind they came for. A session among friends cannot separate the game from the company by itself. Two different games in the hands of the same people on the same evening can begin to.

### 14. The story told afterwards (Levels 3, 9 and 10)

**Question.** What would a player tell a friend about this round, and would the next round give a different story?

**Course.** The course separates the story that the designer writes from the one that the players make by playing. A good chain reads "X happens, and because of that Y happens". "Every scene should change something, or have something unexpected happen." The tension of a game rises to a peak near its end, and a peak in the wrong place leaves people cold.

**How to answer it (Method).** Let a model of the rules write down the events of twenty rounds. Turn each round into three sentences joined by "because of that". Count how many different stories there are. Write the number of changes of the lead, the longest time in which nothing changed, and the second of the event that decided the round as a share of its length. Twenty rounds with one story predict the sentence "it is always the same".

**Only people can say** which story they really tell. Write down their first sentence after the round, word for word.

## The course's own advice: how often and how early to put a game in front of people

Everything in this section is of the class Course.

**How early.** At once, for the maker's own hands: "If it takes you more than a few minutes to make your first prototype of a new idea, it is taking too long" (Level 1). "You want to have a playable prototype of your game as early in development as possible" (Level 2). "a 15-minute paper prototype and an hour-long playtest session can save you months of programming work" (Level 2). Other people come as soon as the game can be played to its end without large changes. Levels 11 to 13 put this step before the balance and before the final look, and its purpose is to find out whether the core is fun. When it is not, "it is far better to abandon an idea early and try again than to waste a large amount of time on something that is just not going to work" (Level 11).

**How often.** As often as the time allows, with one change between two tests: "keep doing this dozens (or even hundreds) of times" (Level 4). With the same amount of time, a short and simple game gives a better experience than a long one, because it can be tested more often (Level 2). When a prototype takes long to build, the time is saved in the building, because play and thought cannot be rushed (Level 4). New people are needed throughout: the maker, and any group of testers that stays the same, stop seeing the flaws (Level 12).

**The calendar of the course's own project of four weeks**, from the tasks of Levels 11 to 18:

| Days after the start | Who plays | What the test is for |
|---|---|---|
| 7 | The maker, alone | Does it work, are there holes, does it please at least the maker |
| 14 | Other designers | Is the core fun |
| 17 | People who are no designers, with the maker watching in silence | Does the play meet its aim |
| 24 | A group with the maker absent | Do people manage alone |
| 28 | | The final version is finished |

**The order of the questions.** Fun comes first, then complete rules, then balance, then ease of use (Level 12). Of the balance, Level 16 says: "Balancing a game that is simply not meeting its design goals is a waste of time, and when you change the core mechanics you'll just have to balance the game again." The exception is a winning plan so strong that it spoils the test (Level 12).

**The order of the people.** From close to distant: the maker, close friends, useful acquaintances, strangers (Level 12). Strangers are "absolutely critical when testing for fun", and a build that is too rough makes them talk about its roughness. Real-time games for several players are among the things that the maker can hardly test alone. For these the course gives two answers: leave out what you cannot test yourself, or "bring in another player or two early on", once you have gone as far as you can alone (Level 12).

**How to watch.** Stay out of the game and take notes on posture, eyes, moves and wrong play. Avoid the question whether it is fun (Level 14). Let people play it wrong, because this is how they would play it without the maker. When they ask, ask back what they would think. Friends "are far less likely to give strongly negative criticism" (Level 14), so what they do weighs more than their praise. Stop a session when it teaches nothing new (Level 13). For a test with the maker absent, plan for three groups, because some never report back (Level 15).

---

# Part 2. Lenses from "Game Balance Concepts" (Ian Schreiber, 2010)

Source: https://gamebalanceconcepts.wordpress.com/, ten levels (posts), read on 29 December 2026.

| Level | Read |
|---|---|
| 1 Intro to Game Balance (the introduction), 2 Numeric Relationships, 3 Transitive Mechanics and Cost Curves, 5 Probability and Randomness Gone Horribly Wrong, 6 Situational Balance, 7 Advancement, Progression and Pacing, 8 Metrics and Statistics, 9 Intransitive Mechanics, 10 Final Boss | Whole, as text |
| 4 Probability and Randomness | Not read |
| The introduction video, the readers' comments, the pages that the course links to | Not seen |

The course has no level of its own on dominant strategies or on feedback loops. Dominant strategies stand in levels 1, 3, 8 and 9. Feedback loops stand in level 7, with parts in 2 and 10; level 7 sends the reader to the author's earlier course for the full treatment, which was not read here.

**Evidence classes used below.** *Course*: a source read in full, one designer's teaching with few studies behind it. *Rules read*: an agent read the code. *Agent model*: programs played the rules; this tells what wins and tells nothing about fun. *Friends*: the session of 28 December 2026, told by the owner. *Inference*: the writer's own step.

## The two builds behind the examples

- The starter's sample at commit `79aa0ff` (eight rounds by the friends). Rules read only.
- Same Potato at commit `6742fce` (five rounds). Rules read, and an agent model on its own `rules.js` and `tuning.js`: 21 plans, every pair 600 rounds, then 19 plans close to the best one, every pair 600 rounds, 0.4 seconds from seeing to pressing, steps of 1/60 second. With 600 rounds, chance moves a lead by up to about 8 points. The plans use the price, the clock and the player's own purse; none of them studies the habits of the rival. Script and output: `.scratch/step-back/balance-model/` (`payoff-table.mjs`, `run-600.txt`, `run-600-close.txt`).

## Twelve lenses

### 1. The one-sentence plan (level 1)

**Question.** Can a player say, in one sentence, what to do at every moment, and does that sentence win?

Course: a game is "trivially solvable" when "the human mind can completely solve the game in real-time". Children find Tic-Tac-Toe fascinating until they have solved it.

**From the rules.** Write ten to twenty plans of one sentence each as small bots. Let every pair play 600 rounds. The answer is yes when one plan loses to none of the others.
**From a play log.** Ask each player after the last round: "What do you do to win?" Two players with the same sentence have solved the game as far as they care to.

**Same Potato** (agent model): yes. "Buy it back while it costs less than about 170 to 300, sell it at about 370 to 430." In the first table the plan 170/370 leads or draws level with all 20 others. In the second, the plans of this range lie within 13 points of each other. A sum agrees with it: the hidden limit lies between 20 and 1000 on a logarithmic scale, so the best price at which to sell, with the clock and the rival left out, is 1000 divided by 2.718. That is 368, for every potato of every round.

### 2. The choice that nobody should take (level 9; a rule of thumb in level 3)

**Question.** Is there an act that another act equals or beats in every case?

Course: list every choice against every choice and cross out each one that is never better than another. Then look again, because crossing one out can expose the next. Level 3 adds: when a guess is needed, "it's better to make an object too weak than to make it too strong", because one act that is too strong removes all the others from play.

**From the rules.** Read the table of lens 1 by rows. A row that is lower than another row in every column is a dead choice.
**From a play log.** Two counts for each act: how often it is used, and how often its user wins (level 8). They can differ: a showy act may be popular and lose. The present session log keeps keys and times, and no price or place at the moment of the press, so for Same Potato one more field is needed: the price at each press.

### 3. The chain of best answers (level 9)

**Question.** Start with any plan and ask what beats it, then what beats that. Does the chain come back to its start, or does it stop?

Course: a chain that comes back is an intransitive loop, the owner's "circle of counters". It works as an "emergency brake": even when the designer has the numbers wrong, no plan can remove all others.

**From the rules.** Take the best row for each column of the table and follow it.
**From a play log.** In a run of rounds between the same two people, mark when each one changes the plan, and whether the change came after a loss. A living circle shows changes in both directions.

**Same Potato** (agent model): the chain stops. From pressing all the time it goes to never pressing, then to buying cheap, then to the plan of lens 1, and stays there.
**The sample** (rules read): no chain can exist. Every press in `rules.js` changes the state of the player who pressed and of nobody else. The two players share the dots and the chasers. Taking a dot first and leading a chaser toward the rival are the only ways in which one of them touches the other's round.

### 4. The weights on the circle (levels 1 and 9)

**Question.** When A beats B, B beats C and C beats A, does each win pay the same?

Course: with equal pay the long-run use is 1:1:1. When a win with Rock counts double, Paper becomes the common choice with one half, and Rock and Scissors have one quarter each. So a stronger Rock brings out more Paper. The calculation tells the designer which act will be the rare and special one.

**From the rules.** Write the pay for each pair of acts, set all expected pays equal, and solve for the shares.
**From a play log.** Compare the shares in play with the solved shares. A player far away from them can be beaten, and the course calls the circle "very fragile" for this reason: a small habit of one player gives the other one a best answer. Among people that habit is the game.

### 5. The blind guess (level 6, with levels 1, 5 and 9)

**Question.** What does a player know about the rival at the moment of choosing?

Course: a choice made with no knowledge, which then decides the round, is "actually not very interesting" and "a random guess". With partial knowledge the choice gets its worth: "versatility has value in direct proportion to uncertainty".

There is a second source of knowledge, and it needs repeated rounds: the rival's habits. People are poor at being random. Asked to invent coin throws, they change side about 60% of the time (level 5). Level 9 says that reading and hiding such patterns is "where the skill of the game comes in".

**From the rules.** List what the screen shows about the other side before the last moment of choice. Count the seconds between the sign and the last useful press.
**From a play log.** Does a player repeat a choice after a loss, or change it? A share far from chance is something that a rival can learn.

This adds to card G-14, which calls an unseen circle chance. That holds for one round between strangers. Over many rounds between two friends the course gives a reason to expect more than chance. For our games that is a hypothesis.

### 6. The price of changing your mind (level 6)

**Question.** What does it cost to go from one plan to another in the middle of a round?

Course: with free changes, only the sum of all tools counts, and the weakness of each tool disappears. With a costly change, one all-round tool may beat a set of special ones. The cost of the change is a number that the designer can turn.

**From the rules.** Find every wait, walk and recovery time between two acts, in seconds.
**From a play log.** Count changes of act inside a round. None at all means that the change costs too much, or that one plan is enough (lens 1).

### 7. The mix of situations (level 6)

**Question.** Which situations make the best act a different one, and how often does each of them come?

Course: an act is worth its gain in each situation, times the share of that situation. A designer can leave the act as it is and change how often the situation comes. The course names a mixed set of situations as something that "adds some replay value".

**From the rules.** Run the table of lens 1 once for each situation: early and late, ahead and behind, each map or start. Count how many different best rows there are.
**From a play log.** Compare the same player's acts at the start and at the end, and when ahead and when behind.

**Same Potato** (rules read): one situation. The range of the hidden limit, the growth and the fee are the same for every potato of a round. The last seconds are the exception, because the bell always bursts the potato.

### 8. The direction of the lead (level 7, with levels 2 and 10)

**Question.** Does being ahead make it easier or more difficult to get further ahead?

Course: a loop that helps the leader exists to end a game quickly. A loop that helps the one behind exists so that nobody feels lost, and for that the rules have to know who is behind. A usual pattern: help for the one behind in the early part, help for the leader at the end. Help feels fair when the players themselves bring it about, as in Catan, and arbitrary when the program hands it out, as in many racing games.

**From the rules.** Follow each resource around: does it come back larger? In the sample, a chain of dots multiplies the pay by up to five, a hit resets it.
**From a play log or model.** Between two equal players, in what share of rounds does the leader at one third, at two thirds and near the end win? 50% means that the early part did not matter. A share near 100% early means that the rest is waiting.

**Same Potato** (agent model, equal strong plans): the leader at second 25 of 75 wins 67% of the rounds, at second 50 78%, at second 65 87%. The round stays open. The lead is no cause of the boredom that the friends expect, as far as a model can tell.

### 9. The dead stretch at the end (level 7)

**Question.** How many seconds lie between the moment at which the round is decided and the moment at which it stops?

Course: the two moments should lie close together. In many prototypes the last part is "going through the motions". Two cures: a stronger loop for the leader in the last part, or a shorter last part.

**From the rules.** In the model, find for each round the last change of the leader, and take the median of the seconds after it.
**From a play log.** Look for the second at which one player's presses become rare.

### 10. The ladder of discoveries (level 7; the ladder itself is an inference)

**Question.** After a player has found the first good plan, how many better ones are left to find?

Course: a shallow game shows a short rise of skill and then a plateau. The course calls this a valid choice and gives it a name: "A minute to learn, a minute to master." A deep game keeps opening new ways to look at it. The more skill the players have, the easier an unchanged game feels.

**From the rules.** Order the plans so that each one clearly beats the one before it. Count the steps that a person could discover.
**From a play log.** Play ten rounds with the same pair and note the round in which each player last changed the plan. The rounds after it run on the pleasure of company and of the hands alone.

**Same Potato** (agent model): pressing all the time loses to never pressing (9 to 91), which loses to "buy below 30, sell at 60" (0 to 100), which loses to "buy below 90, sell at 250" (32 to 68), which loses to "buy below 170, sell at 370" (40 to 60). That is four steps, and the last one is small. The friends played five rounds. Whether they reached the top is unknown, because no log was kept.

### 11. The place of chance (levels 1 and 5)

**Question.** Where does chance enter, and does a player answer it or only receive it?

Course: Pac-Man behaved the same way every time, and players learned patterns by heart. Its sequel let the ghosts choose at random now and then, and the game went back to quick thinking. Chance before the choice gives the player something to answer; a loss by chance after a good choice is felt as robbery. Players credit good luck to themselves and blame bad luck on the game. In action games a rare lucky strike gives the weaker player some wins.

**From the rules.** List every call of the random function. Write beside each: before or after the choice, seen or hidden, good or bad for whom.
**From a play log.** How many of ten rounds does the weaker player of a pair win? None in ten means that this person has little reason to go on.

### 12. The thread between the rounds (levels 1, 5 and 10)

**Question.** What does round five know about round four?

Course, level 1: the "metagame" is what happens between rounds and still changes the next one. Level 10 gives the strongest example for our case, a card game known as Landlord or The Great Dalmuti. The result of each hand decides who sits in the strong seat and who sits in the weak seat next time, and the weak seat hands its best cards to the strong one. It is unfair, "the unfairness is the whole point", and the author and his friends played it "for hours at a time". He gives two reasons: everybody knows about the unfairness from the start, and toppling the person on top is a story.

Level 5 adds that people overrate how often they win, and that showing wins and losses corrects this. It also warns about streaks: a display that praises a long streak is followed by a felt punishment when the streak ends.

**From the rules.** Name every value that lives longer than one round. In both builds the friends played, a new round starts from fixed values and a fresh random draw; no score, seat or right goes from one round to the next.
**From a play log.** Count the rounds from one title screen to the next, and who asked for the last one. The session log already holds each result, so a tally of rounds can be read from it.

## What keeps a small game for two alive over many rounds

The course never speaks of a party game of 60 seconds. Its examples are card, board and strategy games. The reading for our case is an inference, and every statement about fun stays a hypothesis until people play.

1. **The best act must depend on something that changes** (levels 1, 6, 9). It can be the rival's act, the rival's habits, the situation or a random start. When it depends on nothing, the game is over at the moment when the plan is found, however many rounds follow.
2. **The other person is the content that never runs out** (levels 1, 5, 9). Poker's odds can be calculated, and it lives because people bluff. A rule profits from this only when one player's choice changes the other player's right answer.
3. **The round has to stay open and then stop** (level 7).
4. **Something may pass from one round to the next** (levels 1 and 10), as long as everybody knows it from the start.
5. **A short life is a legitimate design** (level 7). The author sees no shame in a short game. Of casual players he says that they may "prefer to think less" and keep their attention for "chatting with their friends" (level 5).

### Where this parts from what has been said

- **"Lack of content" and "simple winning strategies" are two different faults.** The friends named both in one sentence. More potatoes, looks or maps do not touch a plan that is right for all of them. By this course the plan comes first, and content helps only when it changes the best act (lens 7).
- **The two games have different faults.** Same Potato has a plan without a counter. The sample gives the players no press against each other. One shared remedy would miss one of them.
- **A circle of counters is a strong remedy with a limit.** It needs a readable sign or many rounds with the same rival (lens 5), and unequal pay changes it in ways that nobody guesses without the calculation (lens 4).
- **A count board answers the friends' wish and leaves the plan as it is.** It makes the sixth round matter to the fifth. It does not make the sixth round a different one. A seat or a right that the last round decides would do both, at nearly the same cost.
- **A jam entry shown for two minutes may not need twelve rounds.** The friends' six or seven, read as rounds of about a minute, already outlast the showing. For the jam, lenses 1, 3 and 8 matter because a dull plan shows within two minutes as well. The depth for ten rounds matters for a game that lives on after the jam. The owner should decide which of the two is wanted before anybody builds for it.
- **Two friends and 13 rounds are a small sample** (level 8). Their words name what to look at. They prove no cause.

### What a designer can add most cheaply

The course gives no list of costs. It says that changing numbers is easier than changing a story, that a more skilled computer opponent is expensive, and that fresh combinations from deep rules are "really hard to do in practice". The order below, from the lowest cost, is an inference for our code.

| | Addition | Level | What it changes in code | Lens that tests it |
|---|---|---|---|---|
| 1 | Other pay for one of the existing acts | 3, 9 | One number in `tuning.js` | 1, 4 |
| 2 | A tally of rounds won, without praise for streaks | 5 | One value beside the round, one line on the result screen | 12 |
| 3 | The last result decides the next start: the loser chooses the start or the special right, and the screen says so | 1, 10 | One value that outlives the round | 8, 12 |
| 4 | A visible random start that changes the best act, such as a potato whose colour tells its range | 1, 6 | One draw and one sign on the screen | 1, 7, 11 |
| 5 | Another cost for changing the plan in the middle of a round | 6 | One time value | 6 |
| 6 | Two or three phases in a round with different pay | 7 | A table of values by second | 7, 9 |
| 7 | One new act that beats the present best plan and loses to a present weak one | 9 | A rule, a sign, a sound and a lesson | 2, 3, 5 |

Number 7 costs most and is the only one that gives the circle of lens 3. Number 4 is the cheapest one that can break the single plan of Same Potato: with a range that can be seen, the right price differs from potato to potato. A player could still learn one price for each colour, so it lengthens the ladder of lens 10 and builds no circle. Neither has been modelled or played.

**A check of one evening** (inference): the same pair plays ten rounds of one game, and after rounds three, six and ten each writes one sentence on how to win. When both sentences agree by round six and the wish to go on fades after it, the plan is the cause. When the sentences agree early and the pair plays on gladly, the plan was no problem for them, and the work belongs elsewhere.

---

# Part 3. Four classic texts on game design, as lenses

Written on 29 December 2026 by `game-master`.

## What was read

| Text | Read | Left out |
|---|---|---|
| Robin Hunicke, Marc LeBlanc, Robert Zubek, "MDA: A Formal Approach to Game Design and Game Research", 2004, https://users.cs.northwestern.edu/~hunicke/MDA.pdf | The whole paper, all 5 pages, as text | The drawings, of which only the words inside them were read |
| Doug Church, "Formal Abstract Design Tools", 16 July 1999, https://www.gamedeveloper.com/design/formal-abstract-design-tools | The whole article, from the first line to the note on the author | The pictures |
| Daniel Cook, "The Chemistry of Game Design", 19 July 2007, https://www.gamedeveloper.com/design/the-chemistry-of-game-design | The whole article with its notes | The 15 diagrams, and the linked file with the Tetris chain. The author's own site holds only an announcement of this article |
| Daniel Cook, "Loops and Arcs", 30 April 2012, https://lostgarden.com/2012/04/30/loops-and-arcs/ | The whole article | The drawings and the readers' comments below it |

Labels used below:

- **[source]** The text says it.
- **[code]** An agent read it in the rules or the words of a build.
- **[model]** An agent let simple plans play the build's own rules. No person was involved.
- **[session]** The play with two friends on 28 December 2026, told by the owner and without a recording.
- **[owner's round]** The owner played alone.
- **[hypothesis]** The team's reading. It stays open until people play.

Builds: the starter's sample at commit `79aa0ff`, Same Potato at `6742fce`, and Tom's Notebook 0.3.1. The models and their output are in `.scratch/step-back/classics/`.

**What a play log can answer today [code].** `src/session-log.js` of the starter keeps every key, every change of screen and every round result. It keeps no event of the rules, such as a sale, a smash or a refused press. In the starter each of these events passes through one function, `happen` in `src/feel.js`. One log entry in that function, with the name of the event and the player where there is one, would let a log answer most of the questions below. No key log of the session of 28 December is on record.

---

## 1. MDA

The paper looks at a game in three layers. Mechanics are the rules and data. Dynamics are what happens when the rules run and people act. Aesthetics are the feelings that the player gets. A designer starts at the rules, and a player starts at the feeling [source].

| Lens | The question it asks | From the build | From the rules code | From a play log |
|---|---|---|---|---|
| **M1. Name the fun** | Which of the eight kinds is this game for, in order: sensation, fantasy, narrative, challenge, fellowship, discovery, expression, submission (play as a pastime)? | One person writes the first two kinds before play. A player says afterwards what they enjoyed. The two answers are compared. | The code cannot answer this. | Exact words, laughs and shouts, with the minute at which they came. |
| **M2. Find the behaviour that makes it** | What happens again and again in play that produces this kind of fun? | Watch one round and write down what the players do to each other or to the world. | For each kind named in M1, point at the rule that causes the behaviour. A kind with no rule behind it is only a promise in the words. | Count that behaviour in each round. |
| **M3. Follow the lead** | Does being ahead make a player further ahead? When is the round decided? | Ask both players in mid-round who will win. | Look for every number that grows with score, money or lives. Let two equal plans play and note the last second at which the lead changes hands. | Time of the last change of lead, for each round. |
| **M4. See the win, and believe in it** | Can both players see who is winning, and does the one behind still think that they can win? | Cover the result screen and ask who is ahead. | Find what the screen shows about the score during the round. | Presses in the last ten seconds by the player who is behind. |

**Tried on our games**

- **M2, Tom's Notebook.** The page says "A small world, made by your hand", which promises expression. The rule asks whether two points are joined, or whether a line is closed. A short bent line and a long detour along the edge of the page both get the same "yes" [model, six drawings]. The care that a player puts into a drawing changes nothing in the answer.
- **M2, the starter's sample.** Two players cannot touch each other. They meet only through the light that both want and through the shades, which chase the nearer player [code]. The friend praised "the competition" [session], and the report does not say in which game. If it was this one, the competition lived mostly between the people at the table [hypothesis].

---

## 2. Formal Abstract Design Tools

Church wants words that work for every kind of game, so that a lesson from one kind can help another. He takes three such "tools" out of Super Mario 64 and tests them on role-playing, sports and fighting games [source].

| Lens | The question it asks | From the build | From the rules code | From a play log |
|---|---|---|---|---|
| **C1. Intention** | Can the player make a plan of their own from what they see and what they know? | Stop the game and ask: "What are you about to do, and why?" Two players who give two different good answers are a yes. | List the choices open at one moment. Let a different plan for each choice play against the others. When one plan wins everywhere, only one plan is worth making. | Do the players act differently from each other, and differently after a loss? |
| **C2. Perceivable consequence** | When something happens, does the player see it and know which act of theirs caused it? | After each loss ask: "Why did that happen?" "Bad luck" and "I do not know" are findings. | List every hidden number and every use of chance. For each one, find what the player sees before it decides something, and after. | The act after a loss: does it change what caused the loss? |
| **C3. Whose story** | What can a player tell afterwards, and did the player or the designer make it? | Ask on the next day: "What happened?" | List what the game says about a round when it ends, and what it carries into the next round. | The sentences that players say between two rounds. |
| **C4. Tools that work together or against each other** | Where do plan and result meet, and where does one take room from the other? | Find the moment when a player made a choice and saw what came of it. Then find a moment when something was simply shown. | Mark each part of the game with C1, C2 or C3. A part with no mark needs a reason to stay. | Time spent acting, beside time spent reading or watching. |

**Tried on our games**

- **C1, Same Potato.** 56 plans of one kind were tried: buy below one price, sell from another. Each played 600 rounds against the build's own planner. The 15 plans that buy up to a price of 90 or more and keep the potato until 250 or more won between 48% and 60%. All the other 41 won 41% or less [model]. So one sentence covers good play: "Buy it while it is cheap and keep it until it is dear." Plans that read the rival were not tried. This agrees with the friends' "simple winning strategies" [session], although nobody wrote down how the friends played.
- **C2, Same Potato.** The price at which the potato bursts is hidden, and the code forbids any picture or sound to hint at it. After a burst the player sees what they paid, and never learns the limit [code]. The player sees the result and cannot see the cause. For a dare this can be right. It also means that a loss teaches little [hypothesis].
- **C3, both games of 28 December.** The next round receives the number of players and their controls, and nothing else [code]. The game itself holds no story longer than one round.

---

## 3. The Chemistry of Game Design

Cook describes the player as someone who is driven to learn skills that seem useful, and who enjoys the moment of learning. A game is a chain of small skills, and each one opens the next. His statements about the brain are his own reading of other work, and this study did not check them [source].

| Lens | The question it asks | From the build | From the rules code | From a play log |
|---|---|---|---|---|
| **S1. The whole atom** | Does each skill have its four parts: an act, a change in the game, a sign of that change, and a new idea in the player's head? | For each key ask a newcomer: "What does this do, and when is it good?" | For each act find the change and the sign. An act with no sign is a gap. | How many presses pass before the act is used on purpose for the first time? |
| **S2. The next link** | What is the next thing to learn, and can the player already sense that it is worth learning? Cook says that players look only about two skills ahead. | After each round ask: "What will you try next?" No answer means that the chain has ended. | Draw the chain: what the player can already do, then each skill and the skill it opens. Count the links. | The round in which each skill is used for the first time. The last such round is where learning stopped. |
| **S3. Burnout** | Which skill does the player stop using, and what does that take down with it? A skill with no further use goes out, and the skills before it lose their purpose. | Watch for a key that is used in round two and left alone in round five. | Find the acts that a good plan never needs. | Uses of each act in each round, for each player. A longer wait before the next round is a second sign. The starter already measures that wait as M6, and the presses of each player. |
| **S4. What the player brings, and what only decorates** | What must a player already know? What does the game teach them that they did not know? What pleases them once and has no use? | Before play, list the skills that this person has. Then ask what was new. | Sort all pictures, sounds and words into "tells me about my act" and "sets a mood". | Do players go back to the mood parts after the first time? |

**Tried on our games**

- **S2, the starter's sample.** The chain is: move, gather light, gather it without a pause so that the points multiply, dash away from a shade, dash through a shade, and save that dash for a high multiplier. A smash is worth 50 points at the start and 250 at the highest multiplier, which needs 12 lights in a row with no gap longer than 1.6 seconds [code]. After that link the code opens no new one.
- **S2, Same Potato.** The chain is: sell, buy back, keep it while it grows, and stop buying near the bell, because the potato always bursts then [code]. This is four links on one key, and the third one wins (C1).
- **S4, Tom's Notebook.** The task on page 1 reads: "Draw a continuous ink line from the water drop to the seed. Go around the dark blot, then release the water." The words give away the whole answer before the first line is drawn. What remains is drawing a line, which every player brings along [code]. By Cook's model there is nothing left to learn, so there is nothing left to enjoy [hypothesis].

---

## 4. Loops and Arcs

A loop is something the player does again with a better idea in mind each time. An arc is something that gives its whole gift once, such as a story, a solved puzzle or a beaten level. Both change what the player knows. Cook wants a mix that fits the game, and he asks readers to avoid taking sides [source].

| Lens | The question it asks | From the build | From the rules code | From a play log |
|---|---|---|---|---|
| **L1. What repeats, and what does not?** | Which parts come back, and which are used up? | Play twice and mark every moment that was the same and gave nothing the second time. | Two columns: parts that a rule makes again, and parts that somebody wrote once. | How many new things does each round show? |
| **L2. What does the player know after a pass?** | Does the player start the next pass with a better idea of how the game works? | Ask after rounds 1, 3 and 7: "How do you win?" The same answer three times means that the loop has stopped teaching. | How many different situations can the rule produce, and do they ask for different answers? | Does the way of playing still change between rounds 3 and 7? |
| **L3. Take away what can be used up** | Remove the story, the levels and the puzzles. Is there still a game? | Play the build with those parts switched off, or on paper. | List what is left when all fixed content is gone. | The time that players spend in the part that is left. |
| **L4. Loops inside loops** | Do short loops feed longer ones: a press, a round, an evening? | Ask in round five: "Does it matter who won the earlier rounds?" | Write down the length of each loop and what it hands to the next longer one. | Do players change their play because of an earlier round? |

**Tried on our games**

- **L3, Tom's Notebook.** It has three pages. Every start point, goal and blot stands at a fixed place, and no chance is used. Page 1 can be solved with one line, page 2 with one closed line and page 3 with one stroke of the eraser [model]. The game is three arcs. Without them no loop is left.
- **L4, both games of 28 December.** There is a loop of a press and a loop of a round. The round hands nothing on, so the evening has no loop of its own inside the game [code].

---

## The four beside each other

### "People may get bored after six or seven rounds"

This is what the two friends expect [session]. The report does not say that anybody was bored. It helps to turn the rounds into minutes. A round of the sample lasts at most 30 seconds, and one of Same Potato at most 75 [code]. Seven rounds are therefore at most three and a half minutes, or at most eight minutes and 45 seconds.

| Text | What it would say first | The first test |
|---|---|---|
| MDA | Ask what the seven rounds were for. The friends praised a small game for passing time together, which is fellowship and pastime. For that, a few good minutes may be enough. Then look for the round in which the tension went away. | Ask both players in the middle of rounds 2 and 7 who will win. |
| Church | The players have found the one plan that is worth making. After that they carry it out and no longer choose. | Ask "What are you about to do?" in rounds 2 and 7, and compare the answers. |
| Chemistry | The last skill has been learned and opens nothing further. Find that skill and give it a use. | Write down the round in which something is tried for the last first time. |
| Loops and Arcs | Look at the loop before adding content. A new level or picture is used up in its turn, and then the next one has to be made. | Ask "How do you win?" after rounds 1, 3 and 7. |

### "More like a scientific experiment than a game"

These are the owner's words on Tom's Notebook 0.3.1, shortened [owner's round].

| Text | What it would say first | The first test |
|---|---|---|
| MDA | Nobody has named the kind of fun. The words promise expression, and the rule gives a "yes" or a "no". | Two people write down which of the eight kinds it is for, without seeing each other's answer. |
| Church | Results are clear, and that part works. The goal belongs to the designer, and so does the plan. An experiment that somebody else wrote has results without a wish of one's own. | Ask before the first line: "What do you want to happen?" |
| Chemistry | Trying things out is what play is, so an experiment is close to play. This one tells its answer first. The joy of finding out is gone before the hand moves. | Hide the task line for one person and see what they try. |
| Loops and Arcs | Three arcs, each used once. After a "yes" there is no reason to draw again. | Count the lines that are drawn after a success. |

The owner's word also stands in the game. The top of every page shows "Ink experiment · 0.3.1", and the text at the foot begins with "Development experiment" [code]. The page then runs like an experiment: set it up, press a button to test it, read the verdict. Changing the label would leave that order of steps in place.

### Where the four part ways

- **On the cure.** MDA would change the balance between the one ahead and the one behind. Church would add a second plan that is worth making. Chemistry would add a skill. Loops and Arcs would make the rounds feed something longer.
- **On proof.** Cook writes that MDA gives nothing that can be tested, while a log can show which skills light up and which go out [source]. MDA alone asks which feeling the game is for, and a log cannot tell that.
- **What all four leave open.** None names a number of rounds that a small game should last. None studies two people at one laptop. MDA lists fellowship, and Cook names charades as a loop that people can play for life. For the talk at the table, the team's cards G-9 to G-12 say more.

### Where this points away from the friends' words, the owner's words or the present plan

1. **The count board will probably not cure round seven [hypothesis].** The plan makes it the first new feature after 2 January. It gives the evening a story (C3) and shows who is winning (M4), so it is worth having. It adds no plan, no skill and no new situation (C1, S2, L2). To test it, the two friends can play the same game on 2 January with a tally on paper and be asked "How do you win?" after rounds 1, 3 and 7. If the answer stops changing while they still want to go on, the tally carries the evening and this point is wrong.
2. **"Lack of content" may be the wrong name for a true feeling [hypothesis].** The friends feel that something runs out. Cook's two texts would call it the end of learning. More levels would cost a jam team its hours and would each be used up once. A second plan that beats the first one, and loses to a third, costs one rule. This is the owner's own rule trick for strategy games, the circle of counters (card G-14).
3. **Round seven matters less on the jam's screen than it does later.** A demo of two minutes ends before seven rounds of 30 seconds have passed. For the jam, the first round has to be read at once, and that is what the friends praised. The question of round seven decides which games are worth keeping after the jam. The two aims need two separate tests.
4. **A book in 3D would not answer the owner's complaint about the notebook by itself [hypothesis].** The owner looks for "vivid interaction with a 3D notebook". A page that moves under the hand gives sensation, which is a real kind of fun (M1). If the page still gives the answer first and then says "yes" or "no", the new look pleases a few times and is then used up (S4, L1). The rule needs a wish, a surprise or a loss before it needs depth.

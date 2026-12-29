# Four views on the project

Written on 29 December 2026 by four agents, each without the results of the others. [`VERDICTS.md`](VERDICTS.md) holds the check of every finding: some findings hold in part, and three hold not at all. [`README.md`](README.md) uses only what the check supports.

| Part | View | Findings |
|---|---|---|
| 1 | The player (`VIEW-PLAYER.md`) | P1 to P6 |
| 2 | The systems (`VIEW-SYSTEMS.md`) | S1 to S6 |
| 3 | The process (`VIEW-PROCESS.md`) | R1 to R6 |
| 4 | The outsider (`VIEW-OUTSIDER.md`) | O1 to O6 |

---

# Part 1. The view of the player: six findings

Written by `game-master` on 29 December 2026. One of four independent views.

## What this view rests on

**Classes.** [session] the evening of 28 December, two friends, told by the owner. [owner's round] the owner alone. [owner's word] a direction or a remark. [agent play] automated demo QA, which shows that a build runs and tells nothing about fun. [code] read by an agent. [model] programs played the build's own rules. [design] a record that agents wrote before anybody played. [source] a text read in full. [hypothesis] open until people play. Every sentence below about a feeling is a hypothesis unless it quotes a person.

**Sources.** For this file I read Level 8 of Ian Schreiber's course "Game Design Concepts" and the paper "MDA" by Hunicke, LeBlanc and Zubek, both whole, as text. Every other lens comes from the three files `SOURCE-COURSE.md`, `SOURCE-BALANCE.md` and `SOURCE-CLASSICS.md`, whose writers read their sources in full.

**The lead's plan.** The six new demos are in the design step on this day. The files in `.scratch/genre-demos/` are studies, and the final briefs do not exist yet. Where I quote a study, a brief may still differ.

## The games through their player

| Game | Feeling it aims at (words of the design record, or a reading in `DEMOS.md`) | What a person said | What comes by itself, before any act of the player | What the player can lose |
|---|---|---|---|---|
| Spark, for two | Hurry [reading]; its own brief is a blank form [code] | "competition", "easy recognition on game ruler", in one report on both games [session] | A shade enters after 2 seconds [code] | One of three lives |
| Same Potato | Greed [reading]; "two people at one device who enjoy a dare" [design] | The same report, and for this game alone "satisfying to listen" [session] | The price climbs from the opening second. If nobody presses, the first potato bursts at second 9.5, and 7.3 of them burst in a round (medians and means of 600 rounds) [model] | Coins that everybody gets again in the next round |
| Nine more duels | Mischief, glee, suspense, mayhem, blame, doubt, revenge, possession, indignation [readings and design] | Nothing | In most of them a clock, a rock, a lamp or the rival [code] | Points, eggs, lawn, pieces, all given again in the next round |
| With Interest | Regret: "I did this to myself" [design] | Nothing | Chasers [code] | Three lives |
| Tom's Notebook 0.3.1 | Calm, care: "The page kept the shape of your care" [text of the game] | "more like a scientific experiment", "not understand what's the funny part" [owner's round] | Nothing [code] | Nothing [code] |
| Small Hours, Keeper's Frame | Closeness, care [readings] | The complaint of November, kept in the team's words only | Nothing; the player sets the pace [code] | Nothing: "Nothing is lost; you can try again." (Keeper's Frame) [code] |
| The Thirteenth Bell | Remembrance [reading] | The same | Nothing; the clock moves when the player acts [code] | The town after three loops, and Mina, who can be saved [code] |
| Briar & Barter | Livelihood [reading] | Nothing | Nothing; the game waits for the player [code] | Everything in the pack after a defeat [code] |

---

## P1. The team has never offered the feeling "this is mine, I was afraid for it, and I brought it home"

**Claim.** The team built games in which something can be cared for and games in which something can be lost, and no game that a person has reported on joins the two.

**Lens.** Course, Level 8 [source, read whole for this file]. Schreiber lists pleasures beside fun: "Fiero, the triumphant feeling of completing a significant, challenging task", "Schadenfreude, the gloating feeling you get when a rival fails at something", and "Naches, the warm feeling of self-worth that you get when your child, student, or other person you are mentoring succeeds." With this list in hand, the ten duels supply the second pleasure. No game in the records supplies the third under pressure.

**Evidence.**
- "Nothing is lost; you can try again." Text of Keeper's Frame (`src/stories/iona/catalogs.js`, branch `vivid-2.5d-photo-game`) [code].
- "A mistake costs nothing, except in The Thirteenth Bell." `DEMOS.md`, table "What all of them share" [code].
- "The next round receives the mode and the input of each player and nothing else." The same table, about the twelve starter games [code].
- Three games come near. In Lovely Neighbours the player hangs a sock and the rival steals it. In The Thirteenth Bell a girl named Mina can be saved. In Briar & Barter a defeat takes the pack. No person's word on the play of any of them is on record beyond doubt (`DEMOS.md`, `FEEDBACK.md` part D) [records].
- The planned shop game has the danger in its money and the care in its stories. The study says of the stories: "Any choice that a story does not name works as "come back tomorrow". This holds when time runs out, when the goods have run out, and when Wenna or Dibbet is refused." (`.scratch/genre-demos/solo/STUDY-STORIES.md`) [design].

**Reasoning.**
1. A thing matters to a player when the player made it, chose it or looks after it. It frightens when it can go away. [hypothesis]
2. The stories of the earlier team have the first part and leave out the second. The starter games have the second part, and what they put in danger was handed out one minute before.
3. So a person who has played every game of the team has gloated, hurried and been calm, and has had no reason to be afraid for something.
4. The game that the owner praised by name is about a shop of one's own.
5. The shop study is about to repeat the old division: coins can be lost, and a customer whom the player likes waits until tomorrow without harm.

**Where it differs.** The owner names missing kinds of game: "help me out to roll out several game genres" [owner's word]. A new genre can repeat the same gap. The lead's condition S2 for the solo demos reads "Something at stake at every moment" and is met by "the patience of each customer" and "the rent" (`STUDY-SOLO.md`) [design]. I accept the condition and doubt that rent is enough, because rent is a number.

**This week.** In the shop demo, one customer whom the player knows by name depends on the player tonight, and the picture shows it: Wenna's hand goes dark when she leaves without a charge, and it stays dark for the next day. This costs one rule and one sign, and it takes the place of "come back tomorrow" for one story. **At the jam**, the free pitch answers one more line: "What does the player want to bring through safely, and at which second is it in danger?" When the answer is a number, the pitch names the thing behind the number.

**What would show it to be wrong.** After the solo demo the owner asks: "Was there anything you did not want to lose?" The claim is wrong when the friends name only coins or nothing, and still start a second week unasked. Then money alone carries the game.

---

## P2. In Tom's Notebook the player sits in the chair of the experimenter, because the danger waits for the player's permission

**Claim.** The owner's word "experiment" describes the order of the acts, and a book in 3D would leave that order in place.

**Lens.** MDA [source, read whole for this file]: "Dramatic tension comes from dynamics that encourage a rising tension, a release, and a denouement." Beside it stands lens L3 of `SOURCE-CLASSICS.md` (Cook, "Loops and Arcs"): take away what can be used up and ask whether a game is left.

**Evidence.**
- "seem more like a scientific experiment rather than a game demo for me, not understand what's the funny part sadly" [owner's round, 29 December, one play].
- The three buttons read "Release water", "Send the ash" and "Let it fly" (`game/src/ink/content.ts`, branch `toms_notebook`) [code]. On page two the player protects two shoots and then sends the ash onto them.
- A page is judged only when the player presses that button or Enter, and the file `game/src/main.ts` holds no timer and no clock [code]. A text of the game promises: "Nothing fades away while you think."
- About 77 words of story and task stand on page one before the first line is drawn (my count of the English text) [code].
- The older sample got the same answer: "keep waiting for the ink appearance" and "No second line in either" [owner's round, 24 December].

**Reasoning.**
1. An experiment has three steps: I set it up, I start it, I read the result. The notebook has the same three steps on every page.
2. In the two games that the friends played, the world starts by itself, and the question "when will it burst, and on whom?" is open before anybody presses.
3. In the notebook the only open question is whether the line is right, and the task line has already said which line is right.
4. The person who sends the danger cannot be afraid of it. So the story of a fading garden cannot reach the player. [hypothesis]
5. Another label, another look or a book with depth changes none of the three steps.

A limit of this claim: many good games wait for the player, for example every board game. They have an opponent with a will of its own. The notebook has neither a clock nor an opponent.

**Where it differs.** The owner looks for "the vivid interaction with a 3D notebook, just acting like interact book with a real people's hand" [owner's word]. The lead's plan keeps two openings for the time after the jam, "a new sample of a book that answers the hand, and a flat change that gives the line something to lose" (`CLAUDE.md`). I would try the second one first. A book that answers the hand gives pleasure to the hand, and it still asks for a result.

**This week.** Nothing changes in the notebook; the owner has closed it until after the jam. Each solo demo gets one check on paper: name what comes toward the player without a press, and the second at which it comes. The shop study already has this ("One customer stands at the counter from second 1"). **At the jam**, the same line stands beside the free pitch. **After the jam**, the cheapest trial is page two alone, flat, where the ash comes by itself after a few seconds and comes again from another edge.

**What would show it to be wrong.** A friend plays version 0.3.1 cold for five minutes, as already planned. The claim is wrong when this friend draws again after a success without being asked, or says a word of pleasure about the pages as they are.

---

## P3. The competition that the friends praised may have come from the two friends more than from the rules

**Claim.** The evening shows that two friends enjoyed competing, and it does not show that our rules make competition, so it is too early to demand contact between the players in every demo for two.

**Lens.** `SOURCE-COURSE.md`, lens 13, "Whose fun it is": "A game that keeps only fellowship is carried by its company, and another game could serve the same company as well." Level 8 [source, read whole] says the same of Monopoly: "It is not the game, but the social interaction with family, that people remember fondly from their childhood."

**Evidence.**
- "it was so attractive in multiplayer's mod due to the competition and easy recognition on game ruler" [session, one evening].
- "The two players cannot touch, block or push each other." `DEMOS.md` on Spark [code].
- "Only this game of the two offers a choice between one and two players on its title, so "multiplayer's mod" probably means this one." `DEMOS.md` [reading]. The record leaves the question open.
- Spark got eight rounds and Same Potato, in which every press hits the other player's purse, got five [session]. In minutes the order is the other way: at most 4 minutes against at most 6 minutes and 15 seconds [code, arithmetic]. Who chose the order and the end is unknown.
- An agent asked of Spark with two players: "Are we a team or rivals?" [agent play].

**Reasoning.**
1. If the praise belongs to Spark, people felt competition in a game whose rules give them no act against each other.
2. Then the rivalry was supplied by two people, one screen and two numbers side by side.
3. The longer row of rounds also belongs to the game without contact, although the minutes say the opposite. So this evening cannot rank the two games.
4. A game for one person puts the same things on the table when friends take turns and compare results.
5. So the demos for one player can be tried on the same evening, with the same people, and nobody needs a second kind of evening for them.

**Where it differs.** The lead's condition C2 for the demos reads: "two players at one keyboard feel each other at every moment" (`RESTART.md`, "The owner's new priority") [design]. The study of game direction calls a game in which the rival's acts change little "two solo games" and treats this as a fault. The only game with a person's praise for competition is probably of that kind. The owner says "the multiplayer mod is not always right for different game" [owner's word]. I go one step further: a game for one can be the game of the evening.

**This week.** One trial needs no code, because Spark has both modes. Each friend plays two rounds of "1 player" while the other one watches, and then both play two rounds of "2 players". The owner writes down which mode they start next when nobody tells them. The shop demo is played in turns, one day for each hand. **At the jam**, contact between the players stays in the pitches for two, because a room can probably see it from afar [hypothesis].

**What would show it to be wrong.** The friends go back to "2 players" at once, talk less and look away during the turns for one, or say of a demo with contact that it feels more like a contest than Spark. Then the rules do make the competition.

---

## P4. Two people on one side have never been offered to anybody, and the team is leaving them out because nobody praised them

**Claim.** The friends could praise only what stood in front of them, and both games in front of them were contests.

**Lens.** MDA [source, read whole]: "Fellowship can be encouraged by sharing information across certain members of a session (a team) or supplying winning conditions that are more difficult to achieve alone". The paper names competition and fellowship as different aims.

**Evidence.**
- All ten duels are "2, against each other" (`DEMOS.md`, table "The games by kind") [code].
- "Two people on one side against a danger" stands in the table "What none of them has" (`DEMOS.md`) [code].
- The study of game direction says of cooperation: "this genre gives up the one attraction that has a human witness" [design].
- The first limit of the pitch sheet reads "Two people act on each other", and its table counts rounds won against a rival (`docs/ggj-2027/sheets/pitch-table-questions.md`). The free pitch is for "one person, or a group that hands one device around" (`.claude/skills/jam-kickoff/SKILL.md`). Two people on one side at the same time have a place in neither [design].
- The notes in the program of 2022 ask for "Two people through stages (?) + climbing a tower." [owner's word, translated by an agent; who wrote the program around them is open].
- In a study of 50 pairs, rivals laughed more in a game of touch (1.68 against 1.25 times a minute) and teams laughed more in a quiz (1.59 against 1.26). Card G-32 [source read by the team].

**Reasoning.**
1. An evening with two contests can tell that people like contests. It can tell nothing about a game that was absent.
2. The study counts this silence as a point against cooperation.
3. The forms of the kickoff then make the silence permanent, because such a pitch has no row to be measured in.
4. In each of the ten duels one of two friends loses every minute. Nobody has asked the loser anything.
5. So the team knows least about the one relation between two players that also ends well for the weaker friend.

Against my own claim stands one count: among the ten awarded games for one screen in the team's list, "in none" do "two players work together against a clock" (`STUDY-VALUE.md`) [agent measurement on a list that the team collected]. For the prize of January this speaks for contests. For the games that go on after the jam it says nothing.

**Where it differs.** The lead reads the evening as "competition" and builds four demos for two on conditions such as "two ways to win, each with a counter" (C4) [design]. The owner praised the evening in the friends' words, and the same words are the reason for this choice.

**This week.** A first trial needs no code. The result screen of Spark for two already shows "Together" with the sum of both players. After three rounds against each other, the owner says one sentence: "Now make the number behind Together as high as you can", and counts what the two say to each other in three rounds. Of the four demos for two, one puts both players on the same side. The value study already allows this, since its third place goes to a demo in which the players "share one stake". **At the jam**, the kickoff gets a reading of its limits for two people on one side, so that such a pitch can be checked when the theme asks for it.

**What would show it to be wrong.** In the rounds for "Together" the friends grow silent, still ask who had more, or go back to the contest at once. When this happens with Spark and with the new demo, the team can leave this kind out with a reason.

---

## P5. The team's test for a good game can recognise one feeling only

**Claim.** Playbook and evening sheet look for a laugh or a shout, and the first people who played reported other things, so the sheet can miss the game that somebody loves in silence.

**Lens.** `SOURCE-CLASSICS.md`, lens M1, "Name the fun": one person writes the first two kinds of fun before the play, and the player's answer is compared with it. Course, Level 8 [source, read whole]: "Fun is not the only pleasurable emotion."

**Evidence.**
- The playbook's test of success: "The person laughs or shouts within 30 seconds of the first key of the first round." It is one of three parts, and the text calls the whole test "a hypothesis without a source" (`docs/ggj-2027/PLAYBOOK.md`) [design].
- The value study gives "The first laugh or shout" 25 of 100 points (`STUDY-VALUE.md`) [design].
- "It names no laugh." `DEMOS.md` on the report of the friends' evening [reading of the session]. The report names competition, a rule that is quickly understood, passing time, and a sound that is satisfying. Whether anybody laughed is not on record.
- "The feeling in one word is my reading of the design record, because no record names a single word." `DEMOS.md` [reading].
- The three numbers and eight questions of the pitch sheet ask what is seen, done, shouted, counted and drawn. None asks what the player should feel [design, my reading of the sheet].

**Reasoning.**
1. A laugh is the sign of glee and surprise. Tension, pride, care and calm have other signs, such as silence, a held breath or a body that comes closer to the screen. [hypothesis]
2. For the duels the test fits. For the shop game it is the wrong instrument, and a shop game that works would lose these 25 points.
3. The friends' own three favourites come first in the choice, and the points decide only a tie. So the harm this week is limited. The three signs of the playbook have no such guard.
4. Because no game named its feeling before it was played, the evening could not say of any game whether it reached its aim.
5. The team then adjusted to the words that arrived. That is how a team drifts toward the kind of game that it happened to show first.

**Where it differs.** The lead uses one sheet for all six demos. The owner asks for "most valuable three" and says that games differ in what suits them. I would keep the sheet for the two demos that aim at laughter and measure the others by their own aim.

**This week.** Before a demo is built, its brief gets one line: the feeling in one word, the second of the round at which it should come, and the sign by which a watcher sees it. After the play each friend says one word for the question "How did that round feel?", before any other question. The owner writes both words side by side. **At the jam**, the same line stands beside each pitch, and the two minutes on the large screen are planned around that second.

**What would show it to be wrong.** The friends' first place goes, on two evenings, to the demo with the earliest laugh, also when a quiet demo is on the table. Then the laugh is a good enough sign for all of them. The claim about the sheet is also weakened when friends cannot find a word for a feeling, because then the comparison gives nothing.

---

## P6. The only pleasure that a person tied to one of our games by name was in the hand and the ear, and our jam day judges a verb before it has that

**Claim.** The team decides whether a verb is worth building on at a point where its sound has not been worked out, although a sound is the one thing that a friend singled out in one of our games.

**Lens.** `SOURCE-COURSE.md`, lens 2, from Level 11: "If it doesn't start out feeling like there is some magical fun quality to the play, that feeling is unlikely to materialize later". "Sensation" is the first of the eight kinds in MDA [source, read whole].

**Evidence.**
- "one of them think it is satisfying to listen the sound on game 4, saying near the experience of AMSR" [session, one friend, one evening].
- The owner's complaint about the ink sample was also about the answer to the hand: "keep waiting for the ink appearance" [owner's round, 24 December].
- "The owner plays for ten minutes. Is the verb worth building on with no art?" This is hour 6 to 8 of the playbook. The kickoff says of the first build that the engineer adds the entries for pictures and sounds, "and their owners work them out in the wave", which comes after that answer [design].
- The pitch sheet holds no question on sound or touch: a search for "sound", "ear", "feel" and "enjoy" finds nothing among its questions [my search].
- "Every sound starts 0.1 seconds after the press", in both builds that the friends played, because of a setting of the sound library that no file changes (`STUDY-SOUND.md`) [code]. No person has complained about it.

**Reasoning.**
1. A verb is what a player does some hundred times in an evening. What the hand and the ear get back is a part of the verb.
2. The friend's remark was about that answer, and rules, theme and goal are absent from it.
3. A press without its worked-out sound is therefore a different verb from the one that people will meet.
4. A "no" at hour 6 can then reject a good verb, and a "yes" can accept a dull one.

This rests on one sentence of one friend, and nobody knows which sound was meant.

**Where it differs.** The lead already asks each demo for "one textured sound for the main action" (C6) and plans a function for the starter after 4 January (card G-49) [design]. There the sound is one condition of seven. I put it ahead of the rules: the act with its sound is the first thing to try, and the first reason to stop.

**This week.** Each demo begins with a build that has the act, its picture and its sound, without score, rival or clock. The owner uses it for one minute and stops when they like. When the hand has stopped after ten seconds, the act is changed before any rule is written. **At the jam**, the `audio-designer` delivers the sound of the one act together with the first playable, before gate 4, and leaves all other sounds to the wave.

**What would show it to be wrong.** The two friends play two rounds of Same Potato with the sound off (key M) and two with it on, in an order that a coin decides. The claim is wrong when they press as often and as gladly in silence, and when neither misses the sound.

---

# Part 2. The systems: what the rules themselves say

One independent view on the project, written by an agent on 29 December 2026. It looks at plans that win, at loops, at counters and at the length of a sitting.

## How to read this part

| Mark | Class |
|---|---|
| [people] | A session with people, told by the owner: one evening, two friends, 28 December 2026 |
| [owner] | The owner's own words |
| [code] | Read by an agent in the rules of a build |
| [model] | Programs play the rules of a build. This shows what wins and tells nothing about fun |
| [desk] | Desk work by agents: plans, cards, records, arithmetic |
| [lens] | A question from a course or an article, taken from the three `SOURCE-…` files of this folder. I read those three files whole. I did not read the courses and articles behind them |
| [hypothesis] | Open until people play |

**The builds.** The starter's sample is commit `79aa0ff`, Same Potato is `6742fce`. I read `rules.js`, `tuning.js` and `bots.js` of both in full, and `play-scene.js` of the sample.

**My own models** stand in `.scratch/step-back/systems/` with their output. "Points" means the share of rounds that a plan wins minus the share that it loses. Chance moves this by about 8 points with 600 rounds and by about 11 with 300. The movement in the sample's model is my own simple calculation with the game's numbers, and its programs steer better than people do.

**What the friends said about boredom is an expectation.** The words are "people may get bored after playing maybe 6 or 7" [people]. Nobody is reported as bored, and the record leaves open which game was meant. S1 and S2 therefore explain why the rules of each game could cause it. They do not prove that this was the cause.

---

## S1. In Same Potato the rival never changes what I should do, so the game is learned once, and the friends met its one lesson about forty times

**Lens.** "What does a player know about the rival at the moment of choosing?" and "Start with any plan and ask what beats it" (`SOURCE-BALANCE.md`, lenses 5 and 3, after Schreiber's Game Balance Concepts) [lens].

**Evidence**

- "due to the lack of content and simple winning strategies, people may get bored after playing maybe 6 or 7" (`FEEDBACK.md`, part A) [people, one session].
- Every potato starts at 10 coins, grows by 32% a second and bursts at a hidden price drawn from the same range of 20 to 1,000 (`tuning.js`, `createPotato` in `rules.js`). Price, holder, clock and both purses are on the screen. The one secret, the limit, is hidden from both players equally [code].
- The plan "buy it back below about 170 to 300, sell it at about 370 to 430" is beaten clearly by no other plan of two prices (`SOURCE-BALANCE.md`, lens 1) [model].
- I gave this plan eyes for the rival. Five versions look for the moment at which a sale takes the rival's last coin, and four of these wait for it. Five others sell earlier or later when they lead or trail by 400 coins. In 600 rounds each, the ten won between 45.3% and 48.7%. The plan without eyes won 48.5% against itself (`potato-600.txt`) [model].
- A round holds about 8.7 potatoes and 67 to 75 trades between two good programs (`repeats-600.txt`) [model]. Five rounds are then about 44 potatoes.

**From the evidence to the claim**

1. Neither player owns a secret, and the two never choose at the same moment. All that is unknown is the same for both.
2. A best price therefore exists that can be known before the round, and the model finds it in one place for every potato.
3. Watching the rival brought no gain in any of the ten versions I tried.
4. The thing that repeats is the potato, and it repeats about nine times in each round.
5. A pair that has found the price has nothing further to find, whatever round it is in. How soon people find it is unknown. [hypothesis]

**Where it differs.** The friends name two causes, "lack of content and simple winning strategies". The rules support the second one. More tables, pictures or potatoes that look different would leave the best price where it is. It also differs from the praise that the owner passed on, "so attractive in multiplayer's mod due to the competition": in this game the competition comes from the person in the next chair, and the best plan does not need to know who sits there.

**This week.** Each demo for two gets one more program, a plan that looks at the rival. When it wins no more than the same plan with closed eyes, the demo is a race beside each other, and its brief says so.

**At the jam.** The pitch says in one line what I learn about you in round one that I use in round two. A choice that both make at the same moment is one way to get there. It costs some of the "easy recognition" that a friend praised, so it needs a sign that a newcomer reads at once. [hypothesis]

**What would show it to be wrong.** After rounds two, five and eight, each friend writes one line: "How do you win?" The claim is wrong when the lines still change after round five, or when they speak of the other person, such as "he always sells at 200, so I grab at 180", and that person then wins more.

---

## S2. The sample rewards staying away from the rival and punishes its most exciting act, so it looks like a contest and is won like a harvest

**Lens.** "Is there an act that another act equals or beats in every case?" (`SOURCE-BALANCE.md`, lens 2) and "Find the acts that a good plan never needs" (`SOURCE-CLASSICS.md`, S3, after Cook) [lens].

**Evidence**

- No press of a player changes the other player's points, lives or place. A dash passes through the rival with no effect. The two meet through the light that both want and through the shades, which chase the nearer player (`rules.js`, `play-scene.js`) [code].
- The contact is real and unplanned: beside an equal rival a collector scores 72% of what the same collector scores alone (`sample-400.txt`) [model].
- Looking for contact loses. In the unchanged rules a player who runs after the rival loses to a plain collector by about 89 points. A player who takes light on the own side leads that collector by about 12 points, which is at the edge of chance (`sample-changes-300.txt`) [model].
- The showy act loses as well. A plan that hunts shades, which are worth 50 points against 10 for a light, loses to the collector by about 97 points. With 200 points for a shade it still loses, by about 38 [model].
- "With two players it says both Together 170 and Player 1 wins. Are we a team or rivals?" (`DEMOS.md`, entry 1) [play by an agent].

**From the evidence to the claim**

1. Going to the nearest light and dashing only at a near shade beats or equals every other plan I tried.
2. The row of catches multiplies points up to five times and ends after 1.6 seconds without a light, so every trip toward a shade or a rival costs more than it brings.
3. Once a player feels this, the big act is left alone and the rival is somebody to avoid.
4. What remains is steering well, and round eight asks for the same steering as round one.

**Where it differs.** The owner passed on "attractive … due to the competition", and the team's reading gives this remark to the sample. I take the feeling as true and say that the rules do little for it. It also differs from `SOURCE-BALANCE.md`, which says that the sample gives the players "no press against each other" and stops there: they do get in each other's way, by more than a quarter of the score, and no plan can use it.

**This week.** One rule in the sample: a dash into the rival takes over the rival's row. In the model this is the only change of four in which seeking the rival paid. A collector who strikes when the rival is near then leads the plain collector by about 20 points and the one who stays away by 7 to 20. When the dash only ended the rival's row, or when a shade gave 100 or 200 points, looking for contact brought nothing. The change gives one new reason to act and builds no circle, because striking is then the best plan. Whether it feels like fun or like theft is for people. [hypothesis]

**At the jam.** Before the look is drawn, the game master writes down how the winner of 200 model rounds spent the round. When the act that the title promises is missing there, the points change until it is present.

**What would show it to be wrong.** A friend counts for three rounds of the unchanged sample how often somebody steers toward the other person on purpose. The claim is wrong when this happens several times in each round and the one who does it wins at least as often. It is of no use when nobody does it and both still want a ninth round for the steering alone.

---

## S3. The cheapest depth is one changed number between two rounds, announced by name, and no change of a number that I tried makes a circle of counters

**Lens.** "Which situations make the best act a different one, and how often does each of them come?" (`SOURCE-BALANCE.md`, lens 7) and the ladder of things to learn (`SOURCE-COURSE.md`, lens 10, after Koster) [lens].

**Evidence.** Same Potato, 600 rounds for each line (`potato-600.txt`, `changes-600.txt`) [model]. The "old plan" is buy below 250, sell from 430. For the four lines marked with a star, 37 plans of two prices were tried and the best one is shown, which flatters it a little.

| Change | What it costs | What happens to the old plan |
|---|---|---|
| Hidden limit 20 to 200 in place of 20 to 1,000 * | One number | It loses 2.5% to 97.5% against "buy below 60, sell from 90" |
| Fee of 30% in place of 10% * | One number | It loses 36% to 64% against "buy below 170, sell from 800" |
| Price grows 60% a second in place of 32% * | One number | It loses 37.5% to 62.5% against "buy below 250, sell from 600" |
| Hidden limit 200 to 1,000 * | One number | Nearly nothing: 45% to 55% |
| Purse of 300 coins in place of 1,000 | One number | It loses by about 18 points to a plan that waits for the last-coin sale. 88% of rounds end when a player has no coins, after 38 seconds on average |
| Three kinds of potato that both can see, with limits up to 100, 300 and 1,000 | A draw, three signs, three sounds | A price for each kind leads the best single price that I tried by about 14 points |

- In each of these tables with plans that watch the purse, the strongest plan was its own best answer, or drew level with the next one. None came back to its start as a circle does [model].
- All 19 games lack "a named change for a later round" (`DEMOS.md`, "What none of them has") [code].

**From the evidence to the claim**

1. A learned plan wears out the game, so depth here means that a learned plan stops working.
2. A lower limit does this almost completely, and it is one value in `tuning.js` and one name on the screen.
3. A new kind of potato inside the round costs drawing and sound and moved the result far less.
4. The one-number change needs no new key and no new rule, so the friend's "easy recognition" can stay. [hypothesis]
5. Every number moved the best price to another place and left one best plan. A circle needs another kind of rule: an act whose value depends on what the rival has just chosen.

**Where it differs.** The friends ask for content, and the lead's card G-47 asks for "two ways to win" in every pitch. I would build the changed round before either of them. It also corrects this step back's own source: `SOURCE-BALANCE.md` calls the potato "whose colour tells its range" the cheapest change that can break the single plan, "Neither has been modelled". Now it has been, and the change between rounds does more for less.

**This week.** Same Potato gets three named rounds from a list in `tuning.js`: "Plain", "Small potatoes" (limit to 200) and "Pocket money" (300 coins). The name stands on the screen before the round.

**At the jam.** The last free hour of rules goes to one named changed round. The model proves beforehand that the plan of round one loses in it by 15 points or more. A change that fails this is decoration and is left out.

**What would show it to be wrong.** The friends play three plain rounds, then "Small potatoes". The claim is wrong when they go on selling at the same price and do not mind, when they say that the new round is the same game, or when they ask to go back to the plain one.

---

## S4. The team's new test for depth would have passed both games that the friends saw, and by the plan it has no effect when it fails

**Lens.** "Does the chain come back to its start, or does it stop?" (`SOURCE-BALANCE.md`, lens 3) and the one plan that wins (`SOURCE-COURSE.md`, lens 8) [lens].

**Evidence**

- The test, card G-47 on the branch `research/first-play-with-friends-2026-12-29`: "Two ways count when each beats "Wait" by at least 15 points and neither wins at least 15 points more rounds against the other than it loses." And: "This line stands beside the pitch and decides no gate." [desk]
- Same Potato: "buy below 170, sell from 370" and "buy below 250, sell from 430" beat a player who never presses by 95 and 96 points. Against each other they stand at 45% to 56%, a lead of 11 points (`balance-model/run-600-close.txt`) [model]. The test reads: two ways to win.
- The sample: "collect" and "take the rival's light" each win 100% of 400 rounds, as a rounded figure, against a player who stands still, and 53% to 52% against each other (`sample-400.txt`) [model]. The test reads: two ways to win.
- The warning on Same Potato is six days older than the friends' evening. The check of the pitch on 22 December says: "Of 56 plans made of two price limits, "grab below 30, sell from 60" wins 50% or more against every other", and "A pair needs several rounds to find it" (`pitch-drill-2025-check.md` on the lead's branch) [desk, model]. The same check ranks the pitch first, and its four changed numbers aim at another fault. I read lines 8 to 66 of that file.

**From the evidence to the claim**

1. Two neighbours on the same scale pass the test, although a player would describe both with the same words.
2. So the test cannot see the fault that it was written for.
3. On 22 December the fault was seen, written down and passed on, because nothing in the routine makes anybody act on it.
4. The new line keeps this property: it "decides no gate".
5. The next game with one plan will therefore reach people in the same way.

**Where it differs.** This contradicts the lead's plan for the pitch step (card G-47, package Q19). It also contradicts the lead's trust in more measuring: the measurement was right, and the missing part was a consequence.

**This week.** The table of each demo names, for its strongest plan, another plan that beats it by at least 10 points and that a player would describe in different words. `STUDY-DIRECTION.md`, principle 1, already asks for the first half of this for the demos. When there is no such plan, the demo gets a changed round as in S3 before friends see it.

**At the jam.** The same question replaces the 15-point test on the pitch sheet. A "no" keeps the pitch in the choice, since a voter sees two minutes, and adds the changed round to the list of work.

**What would show it to be wrong.** The friends play two demos, one that passes the stricter question and one that passes only G-47. The claim about the consequence is wrong when they ask for more rounds of the second one, or when their sentences on how to win are equally short and equally alike for both.

---

## S5. Two new genres and a second version of two known games would teach the team more before the jam than six new genres

**Lens.** "How many full turns of design, build, play and judgement has this game been through?" A turn counts when "people played and a change followed" (`SOURCE-COURSE.md`, lens 1, after Schreiber) [lens].

**Evidence**

- "Pitches written: 36." "Games built from the starter: 11". "Games of these that people other than the owner have played: 2" (`DECISIONS.md`, Counts; the two are the starter's own sample and one of the eleven) [desk].
- Rules changed in a starter game because a person had played it: none. The branch of Same Potato ends on 22 December, and `rules.js` and `tuning.js` of the starter on `main` are unchanged since `79aa0ff` [code].
- "A thirteenth game of the same form can have a better verb and will probably meet the same remark" (`DEMOS.md`, last paragraph) [desk].
- The whole evening of the friends was at most 10 minutes and 15 seconds of rounds: eight of at most 30 seconds and five of at most 75 [people, code].
- "Yes, the same two friends come on 2 January" (play log on the research branch) [owner].

**From the evidence to the claim**

1. The team has practised the opening of a game eleven times and has never turned a person's remark into a rule and asked again.
2. The friends' remark is about the rounds after the sixth. With thirteen rounds in an evening, six demos get about two rounds each, so nobody reaches the place that the remark is about.
3. These two friends are the only people who know version one of anything the team made. They alone can compare it with version two, and the chance comes on 2 January.
4. At the jam there will be an evening on which a stranger says one sentence and the team has a day left. This is the skill without practice.

**Where it differs.** The owner asked on 29 December: "help me out to roll out several game genres and finally focusing on most valuable three is enough". The lead's record plans "four demos for two players and two for one". I agree with the owner's end point of three and disagree with the way there. Six new demos sort first impressions. They cannot show which game is worth keeping, because value in the friends' words was about lasting.

**What my way gives up.** Four genres stay untried before the jam, and a genre that would have delighted the friends may be among them. The surprise theme will also ask for a new game, and breadth trains that. I judge that eleven first builds have already trained it, and that four more would add little beside one second version.

**This week.** Four files for the evening: Same Potato with the named rounds of S3, the sample with the stolen row of S2, one new game for two in which the best answer depends on the rival, and one new game for one person, for which the shop is the natural choice after the owner's words of 29 December. The friends play the old and the new version of one game in the same sitting and are told only that two versions exist.

**At the jam.** The timetable holds one hour with the name "change after people": people play, one rule changes, the same people play again. For the two minutes on the large screen the first round matters most, so this hour comes after the first round is clear.

**What would show it to be wrong.** The friends notice no difference between the two versions, or they prefer version one, while a new genre makes them ask for another round unasked. Then breadth found what a second version could not, and the other four genres should be built.

---

## S6. A count that runs all evening will discourage the weaker friend, so the board should count short sets of two wins and begin again

**Lens.** "Does being ahead make it easier or more difficult to get further ahead?" and "How many seconds lie between the moment at which the round is decided and the moment at which it stops?" (`SOURCE-BALANCE.md`, lenses 8 and 9), used here for the evening in place of the round [lens].

**Evidence**

- "It was also strange there was not a count board, which was common on party game" (`FEEDBACK.md`, part A) [people, one session].
- The plan for the first new feature, package Q15 on the research branch: "the rounds that each player has won, on the result screen, kept across the rounds of a sitting" [desk].
- Inside a round of Same Potato the lead stays open: between equal plans the player ahead at second 25 of 75 wins 67% of the rounds, at second 50 78% (`SOURCE-BALANCE.md`, lens 8) [model].
- Exact arithmetic for a friend who wins 35% of the rounds, with no draws (`sitting.txt`) [desk]:

| Board | Chance of the weaker friend |
|---|---|
| Running count, after nine rounds | Ahead in 17% of evenings |
| One match, first to four wins | Wins it in 20%, after 5.6 rounds on average |
| Sets, first to two wins | Wins each one in 28%, after 2.5 rounds on average, and wins at least one of three in 63% |

**From the evidence to the claim**

1. In both games every round starts fresh, so today a lost round costs nothing afterwards.
2. A running count adds the first thing that lasts, and between unequal friends it grows in one direction.
3. The evening is then decided long before it stops, which is the dead stretch of lens 9 at the size of an evening.
4. A set gives an end to play for every two or three rounds. Three sets are about seven or eight rounds, close to the eight that the friends played of the sample.
5. Nobody knows how unequal the two friends are. For equal friends the kinds of board are equally fair, and the set still gives an end. [hypothesis]

**Where it differs.** The lead's plan builds the running count. `STUDY-DIRECTION.md`, principle 7, proposes "first to four wins". The friends asked for a board and named no kind, so a short set also answers them. It does not repair S1 or S2: a board makes a round matter and leaves the best plan as it is.

**This week.** Two marks under each player's name, filled by wins. After the second one the set is won, a small sign stays for the evening, and the marks begin again. The loser of a set chooses the named round of S3 that opens the next set.

**At the jam.** One rule serves the table and the large screen. A whole set of up to three rounds fits into two minutes when a round lasts 40 seconds or less. With longer rounds the demo shows one round, and the marks show that there is more.

**What would show it to be wrong.** On one evening the friends play one game with a running count on paper and another with sets, in either order. The claim is wrong when the one who is behind in the running count asks for the next round as gladly as before, or when both forget the sets and count all rounds themselves.

---

## What this view cannot tell

- One evening with two friends, told by the owner, is the only record of people playing the present team's games together. S1, S2, S5 and S6 all rest on it for what people want.
- No program was a newcomer with slow hands. The step from "this plan wins" to "people find this plan by round five" has no measurement.
- A circle of counters was looked for among the plans I could write. A plan that I did not think of may exist.
- The stolen row, the named rounds and the sets are models and arithmetic. None has been built or played.

---

# Part 3. The process: how the team spent its weeks

Written on 29 December 2026 by `producer`, as one of four independent views.

**Read whole for this view:** the six files of this folder (`SOURCE-COURSE.md`, `SOURCE-BALANCE.md`, `SOURCE-CLASSICS.md`, `DECISIONS.md`, `FEEDBACK.md`, `DEMOS.md`), and `PLAYBOOK.md`, `SWARM.md`, `REHEARSAL-2.md`, `RESEARCH.md`, `SHOWING.md` and `team-craft.md` on `main`. **Read in part:** the plan of 23 December, the sheets, the lead's `RESTART.md`, and the records of the practice runs. The course and the four classic texts were read by other agents. This view quotes them from their files and read no page of them itself.

**Classes.** [session] two friends on 28 December, told by the owner. [owner's round] the owner played alone. [owner's word]. [agent play] automated demo QA, which tells nothing about fun. [model] programs played the rules. [record] a count or a sentence in the project's files. [course] the teaching of one designer, read in full by an agent. [hypothesis] this view's own step, open until people play.

---

## R1. The runs without people have answered their question, so the second run of 48 hours should be dropped and its days given to people

**Lens.** The turns of the wheel (`SOURCE-COURSE.md`, lens 1; Schreiber, "Game Design Concepts", Levels 2 and 4). A turn lowers the risk "that the game will not be fun and people won't like it" when people played and a change followed.

**Evidence.**

- Seven practice runs without people in eight days, and one evening with people, 24 days after the takeover (`DECISIONS.md`, "Counts") [record].
- Of the 79 merges into `main`, 14 changed the code of the starter or a published build. The other 65 changed plans, cards, sheets, routines, checks or pages (the same file) [record].
- The last four runs wrote down 127 new findings. In 126 of them the column for the place of the fault names a file of the team: a plan, a sheet, a routine, the starter, a script or a note. One names the design record of a game (counted with `process/count-findings.mjs`) [record]. These tables were made for faults of the process. Faults of a game stand in other reports.
- What was asked is known. From the pick to a full round took 43 minutes on two of the days (`REHEARSAL-2.md`). The last run made its packages in 4.8 and 5.2 minutes (`RESTART.md`) [agent play].

**Reasoning.**

1. A run without people can show how long a step takes and where a routine is unclear.
2. Those times are measured, several of them three times.
3. The figures still missing are a summary in the night, a second full playtest with its cuts, the freeze, a second rest and the last day (`RESTART.md`). Rehearsal 3 on 9 and 10 January already holds a night, a freeze, a package, a link and an upload, with the owner and with visitors. The drill of 13 and 14 January repairs one defect against the clock.
4. Rehearsal 3 therefore gives most of these figures, and it gives them with people. The second rest stays without one.
5. The question whether anybody wants another round gets no answer from either kind of run without people.

**Where it differs.** From the lead's plan: "5 to 7 January stay free for a second run on the repaired files" (`PLAN.md` of 23 December, row Practice 6). Also from the owner's word of 28 December on the 48 hours: "Go ahead with the run, show me the play shelf when ready: swarm it, crush it and then win it." One day later the lead ended that run early, because the owner asked for more play with friends. This view asks for no second one.

**This week.** No new practice day and no new measure. The team's hours go to the builds that friends will touch.

**At the jam.** Rehearsal 3 and the drill of the last day stay. 5 to 7 January become days on which one more pair plays, or on which a remark of the pair of 2 January is repaired and shown again.

**What would show it wrong.** On an evening, the friends lose more time to the process than to the game: a file that does not open, a round that does not start, a missing key. On 28 December this did not happen: "The keyboard and sound worked normally for those two games" [session].

---

## R2. The team chose a kind of game that its only human tester cannot test alone

**Lens.** Who can test what (`SOURCE-COURSE.md`, "The order of the people"; Level 12). Real-time games for several players are among the things that the maker can hardly test alone. The course gives two answers: leave out what you cannot test yourself, or "bring in another player or two early on".

**Evidence.**

- Ten of the twelve games built on the starter cannot be played by one person. Bots that could take the second seat exist in the code of each game, and no title offers them (`DEMOS.md`, Part 3) [record].
- Gate 4 asks "Worth building on?" while the owner plays "a full round, start to restart, working both players' keys" (`REHEARSAL-2.md`, the row of hour 3) [record].
- The team's own card G-12 says that a game for people together is judged by playing it as a player, with a second person. The plan asks the owner whether a fourth person comes for this, and without an answer the choice is "no" (`REHEARSAL-2.md`, question G) [record].
- Both rounds of the owner on record are of Tom's Notebook, a game for one. The owner gave no opinion of their own on the two games of 28 December (`FEEDBACK.md`) [owner's round, record].
- The friend named "the competition" as the attraction [session].

**Reasoning.**

1. The one praise on record for a game for two is about the rival.
2. One person with both hands on the keys has no rival.
3. Gate 4 therefore judges the keys, the pace and the picture, and it cannot judge the thing that was praised.
4. The project has one human tester on ordinary days, so ten games had to wait for a second person. Nine of the ten still have no play by a person on record.
5. The kind of game made people rare in the process. [hypothesis]

**Where it differs.** The owner said "the multiplayer mod is not always right for different game" and thought of the genre. This view gives another reason, which holds even for a genre that suits two people: nobody on the team can feel the game on an ordinary day. The lead's plan makes the problem larger: "For rehearsal 2 all three pitches are for two people at one device" (`/jam-kickoff`).

**This week.** Each demo for two gets one more line on its title: play against the computer, with the bot that its code already holds. It lets the owner learn the game before friends come, and it passes no gate. The two demos for one player come first in the order of building, because the owner can play them on any day.

**At the jam.** A "yes" that the owner gives with both hands is written as "runs, worth unknown". For a game for two, one person from a neighbouring table plays five minutes against the owner before the wave of art, sound and texts starts.

**What would show it wrong.** Before the evening the owner plays each demo for two with both hands and writes down which one friends will ask to play again. When the friends' own restarts give the same order, one person can judge a game for two, and gate 4 is right as it is.

---

## R3. The stage shows one round, the first round of people who do not know the game, and the plan prepares the seventh

**Lens.** From the rule to the feeling (`SOURCE-COURSE.md`, lens 4: write what a newcomer sees and hears in the opening ten seconds), and "See the win, and believe in it" (`SOURCE-CLASSICS.md`, M4; Hunicke, LeBlanc and Zubek, "MDA").

**Evidence.**

- By the team's stage page the round starts at second 45, and the result shows at 1:45. One round of 60 seconds fits, played by guests from the room or by one guest and one practised player (`sheets/stage-and-bag.md`, `REHEARSAL-3.md`) [record].
- The first new feature after 2 January is a count board for the rounds of a sitting (`PLAN.md` on branch `research/first-play-with-friends-2026-12-29`, row Q15) [record].
- One round with a watcher who calls is possible on 2 January, and without an answer of the owner it is left out (`REHEARSAL-2.md`, question R) [record]. The first watchers with a fixed place in the plan come on 10 January, or on 17 January if that part moves.
- The game that won a room at one jam let the room's noise move a platform (`SHOWING.md`, finding 3) [one source, read in full by an agent].
- The friends praised "easy recognition on game ruler" [session]. An agent wrote of Same Potato "Once the round starts there are only numbers", and of the sample "Are we a team or rivals?" (`DEMOS.md`) [agent play]. The two reports point in opposite directions, and nobody noted how the friends' first round went.

**Reasoning.**

1. On the stage two people play and everybody else watches.
2. The watchers press nothing, so they judge what they can read: who acts, on whom, and who is ahead.
3. A tally of rounds shows nothing of use when only one round is played.
4. A pair has a first round only once, and on 28 December two first rounds went by without a note.
5. So the most useful reading of an evening is the first round of each game, seen by somebody who does not play. [hypothesis]

**Limit.** The site has not said who votes. When jammers play at the tables before the vote, later rounds count too, and the board helps there.

**Where it differs.** From the lead's order, in which the count board is "the first feature that comes from a play with people". From the weight that both the owner's report and the lead's seven conditions for the demos give to "maybe 6 or 7". The friends' wish is real and belongs to a game that lives on after the jam.

**This week.** One friend plays against the owner while the other stands behind and has never seen that game. After ten seconds the watcher is asked "Who is winning, and why?". In the next game the two friends change places. The draft for the evening holds nearly the same question (`.scratch/genre-demos/STUDY-VALUE.md`, V1), and it comes ahead of the count of rounds. A tally on paper serves the evening.

**At the jam.** Three things are finished before any count board: one act between the two players in the opening seconds, a sign of who is ahead that is no number, and a lead that a player can still turn in the last ten seconds. The question R on 2 January is answered with R1, if both guests agree.

**What would show it wrong.** The watcher answers right after ten seconds in every demo, without help, and laughs or calls out in the first round. Then the first round needs no more work, and the later rounds deserve the hours.

---

## R4. The single winning plan was on paper six days before friends spoke of simple ways to win, and the team's pitch test is made so that it passes

**Lens.** The chain of best answers (`SOURCE-BALANCE.md`, lens 3; Schreiber, "Game Balance Concepts", level 9) and the one plan that wins (`SOURCE-COURSE.md`, lens 8; Levels 12 and 16).

**Evidence.**

- The check of Same Potato on 22 December: "Of 56 plans made of two price limits, 'grab below 30, sell from 60' wins 50% or more against every other", and "A pair needs several rounds to find it" (`jam-readiness-2026-12-22/pitch-drill-2025-check.md`) [model]. Four numbers were changed, and the build still has one group of best plans (`SOURCE-BALANCE.md`) [model].
- Six days later friends spoke of "simple winning strategies" [session]. Which of the two games they meant is not on record.
- The pitch test passes a rule when nothing in its table beats the strongest plan, "Act": the staying plan and the pressing by the clock may win "no more rounds against 'Act' than 'Act' wins against itself" (`sheets/pitch-table-questions.md`). It asks nowhere for a plan that beats "Act" [record].
- In Bless You! three plans beat each other in a circle. The process took this down as a fault, because the search for "Act" then "has no end" (finding F-9 of 26 December). The game master of that day also wrote: "Such a circle is also a good sign for a duel". The routine kept the rule that stops the search (`.claude/agents/game-master.md`) [record].
- For this view nine plans played the finished rules of Bless You!, 400 rounds a pair. Each of the nine loses to another one by more than 50 points. "Walk in, but breathe only when it is safe" beats "keep 320 away" by 56 points, that one beats "keep 380 away" by 52.5, and that one beats the walker by 99.5 (`process/bless-you-circle.txt`) [model]. `DEMOS.md` found no record of such a circle. The check of 26 December holds one, and this run finds it again on the finished rules, with one of the three plans changed: the walker of 26 December breathed at every chance and only draws level with "keep 320 away" here.

**Reasoning.**

1. The test was built to throw out rules in which waiting wins, and it does that.
2. A rule with one unbeatable good plan passes the same test without a remark.
3. So the pitch step can hand on the very thing that the friends expect to tire of.
4. The evening added weight to a number that was already written. What the desk could not have known was the pleasure in a sound, the missing tally and the thought of round seven.
5. A measured doubt therefore needs a way to the table: it has to become the question that people are asked.

**Where it differs.** From the lead's plan (card G-47). Each pitch of 2 January names two ways to win, and the measurement of the two against each other enters the pitch step from 18 to 20 January, where it "decides no gate". The card asks that two plans stand level. This view asks for the answer to the best plan, on 2 January already. From the friends' sentence as the owner passed it on, which joins "the lack of content" and "simple winning strategies" as one cause.

**This week.** Two finished games can take the two causes apart without a line of new code. Both last 75 seconds, and both have one act.

| Game | Plans [model] | What is new in the next round [code] |
|---|---|---|
| Same Potato | One group of best plans | A hidden price drawn anew |
| Bless You! | A circle | Nothing: the rules use no chance |

The two friends play both on one evening, as often as they like, and after rounds three and six each writes one sentence on how to win. They know Same Potato already, which belongs in the note.

**At the jam.** Each pitch brings the sentence "the best plan is ..., and it is beaten by ...". When the second half is blank, the owner hears it before the pick. The known doubt of each build goes to the table as one question.

**What would show it wrong.** The friends write the same winning sentence for Bless You! by round six, or they leave it sooner than Same Potato. Then a circle among programs means little to people. This finding rests on one session and on programs that never tire.

---

## R5. New pairs and written lines are what the team lacks, and this week's plan adds demos

**Lens.** How often and with whom (`SOURCE-COURSE.md`, "The course's own advice"; Levels 12 to 15). Any group of testers that stays the same stops seeing the flaws, and what friends do weighs more than their praise.

**Evidence.**

- The whole human play of games built on the starter is 8 rounds of at most 30 seconds and 5 of at most 75. That is at most 10 minutes and 15 seconds of play [session, reckoned from the code].
- After it the direction changed within a day (`DECISIONS.md`, rows 44 to 46) [record].
- For 2 January the team has twenty measures, M1 to M20. Of 28 December no laugh, no unasked restart and no first round is on record, and it is open which game most of the words are about (`FEEDBACK.md`) [record]. The sample's file was the build that keeps a log until a key saves it, and no log is on record.
- "Yes, the same two friends come on 2 January" [owner's word]. The team's own sheet says "Each person can be new once" (`sheets/people.md`) [record].
- Ten of the twelve starter games have never been played by a person on record, and the lead's step 2 is six more demos (`DEMOS.md`, `RESTART.md`) [record].
- Six demos take one pair 48 to 84 minutes (`.scratch/genre-demos/STUDY-VALUE.md`) [desk work].

**Reasoning.**

1. A build that plays stands less than an hour after a pick. A pair that is new to a game sat down once in 24 days.
2. What is rare sets the pace, so more demos do not bring more answers.
3. With six demos in one evening the last ones meet tired people, and with the same pair every demo is judged by the same two tastes.
4. One pair can show that something is wrong. It cannot say which three of six are the most valuable.

**Where it differs.** From the owner's order "roll out several game genres and finally focusing on most valuable three is enough", as far as the choice is expected from this week. From the lead's slate of "four demos for two players and two for one". The wish for several genres is right by the records, since ten of the twelve are the same short duel. The dispute is about how many at a time, and about who chooses after how much play.

**This week.**

- Three games on one evening: Bless You!, Same Potato, and one new demo of another genre. The other briefs wait for a second pair.
- The new shop game waits until a person has played Briar & Barter for a quarter of an hour. It is a finished shop game that nobody is on record as having played. The owner stopped its preview on 3 December, so only the owner can open it again.
- One card for each game with four lines, filled in during play: rounds played; who asked for the next one; the second of the first laugh; one sentence of a player, word for word, with the name of the game.
- The three are named after two different pairs have played, at the earliest on 10 January.

**At the jam.** The entry is a new game from the theme, so the three chosen games do not enter it. What carries over is what people did with a kind of rule. The same card of four lines goes to every table.

**What would show it wrong.** The same two friends play six demos in one evening, give a different remark on each that names its game, and a second pair later puts the same three on top. Then more demos for one pair was the better way. This finding rests on one session.

---

## R6. The team has never changed a rule because of a person and shown it again, and the jam's schedule leaves room for this once, after art, sound and texts are made

**Lens.** The order of the questions (`SOURCE-COURSE.md`; Levels 11, 12 and 16): fun first, then complete rules, then balance, then ease of use, with other people before the final look.

**Evidence.**

- No build on record was played by a person, changed for that reason and played again by a person (`DECISIONS.md`, `DEMOS.md`) [record].
- In the playbook the outside pair comes at hour 20 to 24. Before it, hours 8 to 20 build "rules, art, sound, text", and the row ends with "All of Must" (`PLAYBOOK.md`, "Schedule") [record].
- On 2 January the pair plays the new game once, at the end of a day of eight hours. The repairs follow from 4 to 8 January, and other people see them on 10 January (`REHEARSAL-2.md`, `PLAN.md`) [record].
- A test of Same Potato with a potato, thirty coins and six slips of paper has been on `main` since 22 December (`sheets/two-tests-with-no-code.md`). No record says that anybody played it [record].
- Four repairs took 20 minutes on the practice day of 27 December (`REHEARSAL-2.md`) [agent play].

**Reasoning.**

1. The course counts a turn from one play by people to the next, and the team stands at the first half of its first turn.
2. By the share of the time the playbook meets outsiders a little earlier than the course's own calendar: hour 20 of 48 against day 14 of 28.
3. The order is the trouble: by hour 20 the art, the sound and the texts in three languages are made for a rule that only the owner has tried, and for two players with both hands (R2).
4. A "no" from strangers at that hour costs twelve hours of finished work, so the team will be inclined to repair the surface. [hypothesis]

**Where it differs.** From the playbook, in which the owner alone says "worth building on" before the wave. From the plan of 2 January, which practises every step from the draw to the package and leaves out the step after the play.

**This week.** One full turn on one evening. The friends play, the owner sends the team one remark, one number or one rule is changed, and the friends play again before they leave. Bless You! or Same Potato serves, because both exist. The evening's new build is a trial for this table and is published nowhere.

**On 2 January.** The same turn takes the place of the second game in the 45 minutes, when a remark names something that one number can change.

**At the jam.** Outsiders play in plain shapes between hour 4 and hour 8, before the look is chosen, again at about hour 14, and at hour 20 to 24 as planned. Jammers at the next tables are the people for it, for three minutes each.

**What would show it wrong.** The friends notice no difference after the change, or in plain shapes they speak only about the plain shapes. The course itself warns that a rough build makes strangers talk about its roughness. Then the first outside play belongs behind the first wave, where the playbook has it.

---

# Part 4. The outsider: six findings against the beliefs of the owner and of the lead

Written by an agent on 29 December 2026.

**What was read.** Whole: the six files of `.scratch/step-back/` named in the task, `RESEARCH.md` and `PLAYBOOK.md` of `docs/ggj-2027/`, `docs/knowledge/play-notes.md`, and the three studies `STUDY-DIRECTION.md`, `STUDY-VALUE.md` and `solo/STUDY-SOLO.md` of `.scratch/genre-demos/`. In part: the plan of 23 December, `SHOWING.md` (findings 1 to 12), the pitch sheet, the record of Practice 4, the lead's `RESTART.md` and the text on drawings and voices in the stage build. The sources of the lenses are known to this file only through the three `SOURCE-…` files and the studies named here. No game was started and no picture was opened.

**Classes.** [people] a session with people, told by the owner. [owner] the owner's words or own round. [agent play] automated demo QA, which shows that a build runs and tells nothing about fun. [model] programs or arithmetic of agents. [desk] desk work by agents. [code] rules or texts of a build, read by an agent. [source] a source read in full by the file that is named. [reading] a step of this file. Every sentence about fun is a hypothesis until people play.

## What sets this team apart

| Fact | Evidence | Findings |
|---|---|---|
| A build is cheap here, and a person's judgement is rare. In a jam team of four, four people play every build all weekend. This team has one person who can laugh, hear a sound or be bored. | Two sketches were built side by side and passed the full check 37.3 minutes after the start (`PICK-BY-PLAYING.md`, [agent play]). "Games of these that people other than the owner have played: 2" (`DECISIONS.md`, [desk]) | O1, O4 |
| Many small rules can be written at the same time by hands that never tire and never need to agree with each other. | Seven practice runs in eight days gave ten games for two (`DECISIONS.md`, [desk]) | O2 |
| The makers choose with instruments. What a program can measure gets through, and the rest has nobody to speak for it. | The pitch sheet: four conditions, "all measured" ([desk]) | O3 |
| None of the hands that make the game belongs to a person, so nothing in it carries a personal hand by itself. | "Every look since then is checked by numbers" (`DECISIONS.md`, row 9, [desk]) | O5 |
| The one person is free to talk with the room while the work goes on. | The owner "Talks to other jammers" (`PLAYBOOK.md`, "Roles", [desk]) | O6 |

Other teams at the jam may work with agents too. That these facts are rare there is a [reading].

---

## O1. The scarcest thing in this team is the minutes in which a person plays, and the plan sets its limits for everything else

**Lens.** The turns of the wheel (`SOURCE-COURSE.md`, lens 1, from Levels 2 and 4 of Ian Schreiber's "Game Design Concepts"): a turn counts against the risk that a game is no fun when people played and a change followed.

**Evidence.**

- Other people have played the team's games for at most 10 minutes and 15 seconds: eight rounds of at most 30 seconds and five of at most 75. (`FEEDBACK.md`, part A, [people]; the lengths from `SOURCE-CLASSICS.md`, [code]; the sum is mine.)
- Six of the seven practice runs without people have a length on record, and together they lasted 38 hours and 47 minutes. (`DECISIONS.md`, "Practice runs without people", [agent play]; the sum is mine.)
- "One day after the evening the owner had changed the direction of the project." (`DECISIONS.md`, "The times between", [desk])
- "The reports of the agents are mostly about the first minute: goal, keys, labels, numbers. The friends' concerns are about the rounds after that." (`FEEDBACK.md`, C3, [desk])
- "A person alone cannot play" ten of the twelve starter games. "The bots that could take the second seat exist in the code of each game, and no title offers them." (`DEMOS.md`, Part 3, [code])

**From the evidence to the claim.**

1. The runs were made to show whether an entry can be finished in time. They have shown it: full rounds, packages, a night and a change of lead all have their minutes now.
2. Each further run finds faults of the routine. None can find out whether a game is worth an eighth round.
3. Ten minutes with two friends changed the plan more than 38 hours of runs did.
4. The plan sets limits for briefs, points of usage and minutes of the clock. In what I read of it, no limit or aim is set for the minutes in which people play.
5. So more of the scarce thing has to be made, and the work of the agents has to be arranged around it.

**Where it differs.** From the lead: "Four more practice days without people are added" (`DECISIONS.md`, row 33), and "5 to 7 January stay free for a second run on the repaired files" (plan of 23 December, Practice 6). From the playbook, which brings in outside people at hours 20 to 24. From the owner, who asks for more demos: "roll out several game genres". Several builds wait for a player already, and a part of that waiting belongs to the owner. With Interest has been ready since 15 December, and "By the records nobody has played it."

**This week.** The page for the evening gets one more column, the minutes played. Each game for two gets a seat for the existing bot, so that the owner can play it alone on the day before. One short game for two by another maker is played as well. Without it nobody knows whether "6 or 7" rounds is a low or a high number for these friends.

**At the jam.** A person from the next table plays at the hour of the first playable, about hour 3 to 6, and somebody new plays every few hours after that. The producer's card begins with the question "Who plays next, and when?" The second run of 5 to 7 January is replaced by one person at the keys on each of the three days.

**What would show it to be wrong.** The friends stop mostly because of faults that an agent run would have found, such as a key without effect or a text over a figure. Or the second evening brings no remark that the first one had not brought.

**Limit.** The weight of ten minutes rests on one session.

---

## O2. The ten duels are ten rounds of one game, so the cheapest answer to round seven is already built

**Lens.** The mix of situations (`SOURCE-BALANCE.md`, lens 7, from Level 6 of "Game Balance Concepts"): a game wears out when the best act stays the same, and a designer can change how often each situation comes. Beside it, "What repeats, and what does not?" (`SOURCE-CLASSICS.md`, lens L1, from Daniel Cook's "Loops and Arcs").

**Evidence.**

- "due to the lack of content and simple winning strategies, people may get bored after playing maybe 6 or 7", and it was "strange there was not a count board". (`FEEDBACK.md`, part A, [people])
- All starter games have "One place, one main act on one key, one clock. The seventh round holds the same things as the first." (`DEMOS.md`, Part 3, [code])
- The ten duels last 60 to 80 seconds each. One round of every one of them takes 12 minutes. (`DEMOS.md`, [code]; the sum is mine.)
- "A thirteenth game of the same form can have a better verb and will probably meet the same remark." (`DEMOS.md`, last paragraph, [reading] of that file)
- Building two sketches at the same time took 14 points of a 5-hour window, 7 for each. (`PICK-BY-PLAYING.md`, [agent play], measured by an agent)

**From the evidence to the claim.**

1. The friends named two causes: little content, and one simple way to win.
2. The same rule in a new map leaves the way to win as it was (`SOURCE-BALANCE.md`). Another rule has another way to win, so what a player worked out in round one no longer decides round two.
3. The ten duels have ten rules and nearly the same form: two people, one laptop, one main key each, about a minute.
4. Played one after the other with one tally, they give an evening in which round seven is new, and the board that the friends missed has something to count.
5. A few people who build by hand would seldom make ten rules for one weekend. For this team it is the work it has already done, and one rule that nobody enjoys can be taken out without harm to the others.

**Where it differs.** From the owner: "help me out to roll out several game genres and finally focusing on most valuable three is enough". This finding builds no new genre for the first evening and keeps many small rules in place of three games. From the lead: rule 2 of the playbook, "One verb. A second mechanic enters once the first is worth playing", and the next step of `RESTART.md`, "four demos for two players and two for one". From the classic texts as well: `SOURCE-CLASSICS.md` says that content is used up. My answer is that a new rule is more than a new picture of the old one.

**This week.** One page opens the ten duels in turn, and a tally on paper runs across all of them. Six of them stand on the play shelf already. The pair plays one round of each. Then the pair may choose freely, and every choice is written down. That order of choices says more about value than a vote does, and it exists before any new demo does. The shop game for one person can be built at the same time.

**At the jam.** One premise and one pair of figures, and a new small rule every 20 to 30 seconds, for example "the same two neighbours, a new quarrel each time". Each rule is one agent's file. The owner plays eight of them in about four minutes and strikes out the weak ones. The premise stays one sentence, as gate 1 asks.

**What would show it to be wrong.** The pair stays with one duel and asks to play it again in place of the next one. Or most rounds begin with "What do I have to do?" and the round is over before the answer is found. Or, on the next day, the friends remember a pile of small things and no name.

**Limit.** The need for round seven rests on one session, and it was an expectation: "Nobody is reported as bored." Among the 42 awarded games one is described with "rules that change during the match" (Rusted Gauntlets, `RESEARCH.md`, [source]), so the jam gives little support for this form. Agents who played the duels cold were often unsure what wins ([agent play]), and shorter rounds make that worse.

---

## O3. The surprise theme no longer surprises this team, because its own checks pick the game before the theme arrives

**Lens.** The parts and the gaps (`SOURCE-COURSE.md`, lens 3): a part whose reason nobody can name "came about by habit, for example '75 seconds' or 'two players'".

**Evidence.**

- The pitch sheet has five limits. Four of them read: "Two people act on each other." "Both act at the same time from the opening second." "A round lasts 60 to 90 seconds." "Each player has one action key beside steering". (`sheets/pitch-table-questions.md`, [desk])
- The same sheet says of itself: "The limits and questions are the team's hypotheses: people have played no build of this project yet."
- Six themes, namely Bubble, Duality, Transmission, Extinction, Repair and Home, gave ten games of one kind: "Short duel in real time, one screen, 60 to 80 seconds, one main act". (`DEMOS.md`, Part 3, [code])
- The winner of the popular vote at Malta in 2026 lets one player hide in a crowd while "a guard with the mouse looks for the thief". (`RESEARCH.md`, [source]) Two players with different acts, one of them on the mouse, break limit 4 of our sheet.
- "Laughter that somebody has seen" stands on the list of what no game of the project has. (`DEMOS.md`, [people] and [desk])

**From the evidence to the claim.**

1. The sheet stood in the repository since 22 December, before the first practice game was drawn.
2. A pitch for two that breaks a limit is changed until it keeps it.
3. The conditions behind the limits are shares of rounds won by bots. A bot can play a duel for points. It cannot play a game of talk, lying, drawing or giggling.
4. So the kinds of game in which people do the work were taken out before a person could try them, and six themes came out in one form.
5. The checks are useful for finding a dead rule. They have also become the taste of the team, and nobody chose that.

**Where it differs.** From the lead: "the gate for a pitch rests on the measured conditions of the pitch sheet and on a second verdict above 'weak'" (`CLAUDE.md`, "Jam, the plan"). The third pitch of a jam kickoff is called free and still has to keep limits 3 and 5 and most of the measured conditions (`/jam-kickoff`, step 1). From the owner: several genres on the same starter will differ in name, and the same sheet will pull them towards the same form.

**This week.** One demo in which the screen only gives the task and the time, and the two people decide who did better. No bot test is written for it. Two people try it with paper for five minutes before any code exists. An example of the kind: both see one odd thing for three seconds, both draw it, and the other one has to guess.

**At the jam.** One of the three pitches skips the measured conditions. Its only test is two people with paper within the opening two hours. The other two pitches keep the sheet.

**What would show it to be wrong.** The friends try the talking or drawing demo once, and choose a duel for the last game of the evening. Or they ask the screen to decide who won.

**Limit.** That bots cannot judge such games follows from how the checks are built. That such games are more fun is a hypothesis with no session behind it.

---

## O4. The project has lost its one permanent player: the owner is making short duels for others and wants a game that grows

**Lens.** Name the fun (`SOURCE-CLASSICS.md`, lens M1, from the paper "MDA"): say which kind of fun a game is for, and compare it with what the player enjoys. Beside it, "Whose fun it is" (`SOURCE-COURSE.md`, lens 13).

**Evidence.**

- On the two games of 28 December: "The owner gave no opinion of their own on either game." (`FEEDBACK.md`, part A, [desk], on the owner's report)
- "The owner's two rounds on record are both of Tom's Notebook, and both answers are a no." (`FEEDBACK.md`, B3)
- The role "Source and player" asks for 20 minutes of play a week, and the table of play notes has no row; the first test of it reads "0 of 6". (`play-notes.md`, [desk])
- "the day and night could represent different playing mode like creator and simulated store operation", "rouge-like with a well designed progression and finincial system", and on the shop game of another maker "it has a great game built production and shop operation system with different side stories". (`FEEDBACK.md`, B2, [owner])
- The design notes of 2022 name professions, floors to climb and three endings. (`DEMOS.md`, entry 19, [owner], translated by an agent)

**From the evidence to the claim.**

1. The owner has praised by name one newly released game, and it is a game for one person that grows from day to day.
2. Since the takeover the team has built twelve small games that forget everything after a round.
3. People return by themselves to what they like. The owner's own rounds are few, and the records hold no wish to play again.
4. In a team of one person, the owner's wish to open the build again is the only daily test there is. A game that the owner does not open takes this test away.
5. A game for a room and a game for the owner's year are therefore two projects with two judges: friends for the one, the owner alone for the other.

**Where it differs.** From the owner: "finally focusing on most valuable three is enough". I read two in place of three, chosen by different people. The owner also asks the team to look past the owner's taste, and for the game of the year I think that is wrong: there the owner's taste is the best instrument the team has. From the lead: the shop demo stands in one row with four duels on the same half page, and "The friends decide first" (`STUDY-VALUE.md`). An evening with friends counts rounds, laughs and watchers, and a quiet game for one person loses on all three, whatever it is worth.

**This week.** The shop demo stays off the evening's page. The owner gets it alone, on two different days, and the lead asks nothing. The only thing written down is whether the owner opened it on the second day. Briar & Barter already holds a day of gathering and selling and has no play by a person on record. Its preview stays stopped until the owner asks for it.

**At the jam.** The growing game stays out of the jam. It needs days to show its worth, and the room has two minutes. This goes against the owner's trick of progression and money for that weekend. Beside each jam pitch the owner writes one word, "mine" or "theirs", so that everybody knows whose laugh counts.

**What would show it to be wrong.** The owner starts one of the duels again on a later day without a reason from work. Or the friends choose the shop game when there is time for one more, so that one game serves both.

**Limit.** The owner may have played little for lack of time, and no record gives the reason. Step 3 is the weakest step.

---

## O5. A strong personal style cannot be picked from what agents draw; it has to come from the owner's own hand or mouth

**Lens.** Whose fun it is (`SOURCE-COURSE.md`, lens 13): name who supplies each pleasure of the game, the rules, the look, the sound or the people in the room.

**Evidence.**

- "I would like to experience those games with strong sense of personal art style". (`FEEDBACK.md`, B2, 16 December, [owner])
- Since then the owner has chosen from twelve drawings, four starting points, fifteen families and twelve moving samples, all made or gathered by agents. For two of the four choices the file notes "No reason given". (`FEEDBACK.md`, B2, [owner])
- The five loved and three disliked works were asked for on 20 December and have not come. (`play-notes.md`, "The three inputs", [desk])
- "No person's word is on record about the look of the starter's sample or of Same Potato". The one thing for the senses that a friend praised was a sound. (`FEEDBACK.md`, parts A and D, [people])
- An award for completeness went to a team that recorded its own voices as sounds, and the same organisers praised an art award for work without AI. (`SHOWING.md`, findings 10 and 12, [source], single accounts)

**From the evidence to the claim.**

1. A personal style shows one person. For two weeks the owner has been asked to choose. In the records that I read, no drawing and no sound made by the owner is in a game.
2. The sketches and samples come from agents, so each choice gives the owner's taste in agents' work.
3. Better sight for the agents would let them check a look. The look would still be theirs.
4. Five sounds made with the mouth, or two figures drawn with a pen and photographed, take the owner minutes and look or sound like nobody else.
5. The door for this exists: a drawing or a recording in one folder takes the place of the agents' version, by its file name (`src/assets/README.md` on branch `plan/starter-demo-build-2026-12-23`, [code]).

**Where it differs.** From the owner, who sees the lack as "no professional game art director and game master" and gives the team the task to improve in art design. More study will make the agents' work cleaner, and clean is what the owner turned down on 16 December. From the lead by weight and by order: the plan of 22 December lists "The owner's voice and pen in the game, when the owner says yes" among the things after rehearsal 2, and package Q9 waits for the merge of 3 January, while two looks written in code, Slant and House lights, came first. This finding puts the owner's hand first and lets the code follow it.

**This week.** The starter's sample, which the friends know, is played in two versions made from the stage build: with the sounds made by code, and with five sounds from the owner's mouth. The friends hear both without being told which is which, and choose the one for the next round. A recording leaves the laptop only when the owner agrees, because everything on `main` is public.

**At the jam.** At hour 6, when the look is chosen, the owner draws the two figures and records the five most frequent sounds, half an hour in all. The agents fit colours, letters and movement to these drawings. The credits then say with truth what a person made by hand.

**What would show it to be wrong.** The friends choose the version made by code. Or nobody notices a difference. Or the owner does not want to draw or record, which would end this way of working at once.

**Limit.** That the friends care about the look or the sound at all rests on one remark by one friend in one session.

---

## O6. The best use of agents' speed at the jam is a rule that somebody in the room asked for an hour ago

**Lens.** Whose story (`SOURCE-CLASSICS.md`, lens C3, from Doug Church's "Formal Abstract Design Tools"): what can a player tell afterwards, and did the player or the designer make it?

**Evidence.**

- At three events that the team studied, the jammers themselves voted. The owner's site has not said who votes there. (`SHOWING.md`, finding 1, [source]; plan, reason A, [desk])
- "The game that won a room put the room into the game." (`SHOWING.md`, finding 3, [source], four accounts, one of them with an award)
- "I am worried about the reaction to the game due to the big gang of ai made games in steam". (`FEEDBACK.md`, B1, [owner]) Peers do ask about AI at such events. (`SHOWING.md`, finding 12, [source], two accounts)
- A second game was playable 35 minutes after its start. (plan, Practice 5, [agent play]) A changed rule is less work than a game, and no record gives its minutes.
- "nobody outside the team judges an idea before it is built". (`DECISIONS.md`, row 36, [desk])

**From the evidence to the claim.**

1. In most teams the person who listens to a player is also the person who has to write the change, so a wish waits. Here the owner can go on talking while an agent writes it.
2. A visitor who says "it would be funnier if ..." and plays it within the hour has seen something that few tables can offer.
3. That visitor has a story to tell with their own idea in it, and may bring others to see it.
4. The ideas in the game then come from people in the room. That answers the worry about games made by AI better than a line in the credits.
5. It also gives the team what it lacks: people who judge, early and often.

**Where it differs.** From the lead: the feature freeze stands twenty hours before the demos, and visitors come in as testers and voters, whose words become "repairs". From the owner, whose worry leads towards a better look so that the game seems less made by AI. This finding would show the speed openly and give the authorship to the room.

**This week.** After three rounds each friend ends the sentence "It would be funnier if ...". The lead takes one sentence, an agent changes that one rule in a copy, and the pair plays the copy later on the same evening. The minutes from the sentence to the first round are written down, because nobody has measured them. This also tries the form of O2, in which each rule has a file of its own.

**At the jam.** From hour 6 to the freeze, one rule from a visitor enters at a time, in a copy beside the main build, with the visitor's first name in the credits when they agree. The owner takes over the ones that made people laugh. After the freeze only repairs and numbers change, as the playbook says. The owner asks the organisers beforehand whether ideas from other jammers are welcome in an entry, and says openly that agents write the code.

**What would show it to be wrong.** The friends do not ask to see their own rule, or play it once and go back to the old one. Or the change takes more than an hour, or breaks the game in front of them. Or only the person who had the idea enjoys it.

**Limit.** No source here describes a team that did this, and nothing shows that a voter favours a game that holds their idea. It is a hypothesis to try on one evening.

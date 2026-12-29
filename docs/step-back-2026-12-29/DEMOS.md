# Every game and demo of the project, described the way a designer would

State of 29 December 2026. Written by an agent from the remote branches after `git fetch origin`. For each game the rules code and the `DESIGN.md` or `README.md` were read. Three were read in part: the engine of The Thirteenth Bell and its scene texts, the state code of Borrowed Words, and the battle program of 2022. No game was started and no picture was opened.

## How to read this file

**Classes.** Every statement carries one of these marks.

| Mark | Meaning |
|---|---|
| [people] | A session with people, told by the owner |
| [owner] | The owner's own round, or the owner's own words |
| [agent play] | A play by an agent, "automated demo QA". It shows that a build runs and tells nothing about fun |
| [model] | Bots of agents on the game's own rules, or an agent's arithmetic. It shows what the numbers allow and tells nothing about people |
| [code] | Read in the rules code or the texts of the game by an agent |
| [design] | A sentence of the design record, written by agents before anybody played. Every such sentence about fun is a hypothesis |
| [reading] | My own reading for this file. It is a hypothesis |

**Decisions.** A minute of these games holds many key presses and few decisions. The files count presses, so the presses are given, and beside them I name the choices that change the result. Presses by bots come from three small programs in `.scratch/step-back/src/` (`presses.mjs`, `same-potato-plans.mjs` and `same-potato-grid.mjs`, `briar-journey.mjs`) and from the measuring scripts of the games [model]. How often a person presses is known for no game.

**The feeling in one word** is my reading of the design record, because no record names a single word.

**The list.** Nineteen entries: twelve games built on the jam starter since December 2026, six games and versions of the earlier team, and one battle program of 2022. The inventory of the other group (`.scratch/genre-demos/INVENTORY.md`) holds seventeen of them. The two that it lacks are "Borrowed Words", the first notebook game, and the battle program on `master`.

---

# Part 1. The twelve games built on the starter

## 1. Spark, the starter's sample

`main`, `templates/game-starter/`. The friends played commit `79aa0ff`. For one player, or two at one device.

| | |
|---|---|
| **Every few seconds** | The player steers a figure to the nearest light mote and dashes through a dark shade when one comes near. A dash breaks the shade. [code] |
| **Goal, and what can be lost** | The higher score wins, with one player as high a score as possible. A mote gives 10 points, a broken shade 50, both multiplied up to five times by an unbroken row of catches. A shade that touches a figure takes one of three lives and ends the row. A player without lives leaves the field while the other one plays on. [code] |
| **Decisions that matter** | Which mote is next, and whether to hunt a shade for 50 points or to run from it. The dash is ready again after 0.7 seconds, so there is a choice every second or two, about 30 to 40 a minute. [reading of the numbers] The two players cannot touch, block or push each other. They compete only for the same motes and shades. [code] |
| **From one round to the next** | The places of the motes and the shades. Inside a round the shades get faster and come more often. Nothing else changes. [code] |
| **Content** | One arena, one kind of thing to collect, one enemy, 30 seconds. [code] |
| **Feeling** | Hurry. [reading] |

**What has been said**

- [people] Two friends played eight rounds on 28 December. The owner's report covers this game and Same Potato together, and it does not say which game each remark means: "so attractive in multiplayer's mod due to the competition and easy recognition on game ruler", "prefectlyserved as mini casual game for killing time with friends", "due to the lack of content and simple winning strategies, people may get bored after playing maybe 6 or 7", "It was also strange there was not a count board, which was common on party game".
- [owner] "The concern is exactly from my friends not me". "The keyboard and sound worked normally for those two games".
- [reading] Only this game of the two offers a choice between one and two players on its title, so "multiplayer's mod" probably means this one.
- [agent play, 28 December] "With two players it says both Together 170 and Player 1 wins. Are we a team or rivals?" No text says how many contacts are left. Rounds without a plan ended after 13 to 26 seconds.

## 2. With Interest

Branch `with-interest`. For one player. The first rehearsal game, theme "Borrowed". The owner picked it from three pitches on 14 December.

| | |
|---|---|
| **Every few seconds** | The player collects motes and presses the key to borrow the speed of the nearest chaser. That chaser stands still for two seconds, then wakes up faster for the rest of the round and carries a mark for each loan. [code] |
| **Goal, and what can be lost** | A high score in 45 seconds. The player has three lives. [code] |
| **Decisions that matter** | When to borrow, and from whom, because the nearest one always lends. Bots took 16 to 18 loans in 45 seconds, about 23 a minute. [model] |
| **From one round to the next** | The places of the motes and of the chasers. No best score is kept. [code] |
| **Content** | One arena, one enemy, one verb. [code] |
| **Feeling** | Regret. The design record hopes for the sentence "I did this to myself". [design] |

**What has been said**

- [model] A player who borrows at every chance outscored one who never borrows in four of four measurements, by 1.18 to 1.78 times, and both survived the round. The design record had written before the test that this result means "Pressing Space at every chance is the best play". The debt, which is the idea of the game, was almost never collected: 0.3 lives a round.
- [agent play, 28 December] "The dark caught you" came after 8 and 16 seconds, and no text said beforehand that touching the dark ends the round. "I was still tapping when I lost, and the score was gone after about a second."
- [people], [owner] Nothing. The play by the owner has been "the next step" since 15 December.

## 3. Same Potato

Branch `checkpoint/practice-run-same-potato-2026-12-22`. The friends played commit `6742fce`. For two players only, one key each. Theme "Bubble".

| | |
|---|---|
| **Every few seconds** | Either player presses the key, and the potato changes hands. The one who takes it pays the price that is written on it, and the presser gives up a tenth of the price. The price grows by 32 percent a second. [code] |
| **Goal, and what can be lost** | More coins than the other one after 75 seconds. Both start with 1,000. The potato bursts at a hidden price between 20 and 1,000, and its holder has already paid. A player without coins ends the round. [code] |
| **Decisions that matter** | Hold or sell while the potato is mine; let it pass or grab it while it is yours. Two planning bots trade about 50 times a minute between them. When one of the two only sells and never grabs, 5 to 16 trades a minute remain. [model] |
| **From one round to the next** | The hidden price of each potato, drawn anew every time from the same range. Every potato is the same potato in every other way. [code] |
| **Content** | One table, one potato, three ground colours for the price, 75 seconds. [code] |
| **Feeling** | Greed. [reading] |

**The simple winning strategy is there, and it can be written in one line.** [model] My test let 36 plans of the form "buy below this price, sell from that price" play each other. The plan "buy it back below 250, hold it until 450" beat all 35 others. In a second test with 30 plans and higher prices the best one was "buy below 400, sell from 450", which beat 28 of 29. Each pair played 200 rounds, so chance moves a result by about 7 points, and the exact prices stay open. Another group of this step back found the same place on its own: buy below about 170 to 300, sell at about 370 to 430 (`SOURCE-BALANCE.md`). In both tests only plans close to these held them level, so the best answer to the plan is to play it too. The friends' words "simple winning strategies" fit this game well. The record leaves open which game they meant.

**What has been said**

- [people] Five rounds on 28 December, with the shared remarks under Spark. One remark belongs to this game alone: "one of them think it is satisfying to listen the sound on game 4, saying near the experience of AMSR, which is famous used in fruit ninja".
- [owner] "the ASMR sound is likely referring to white noise such as knife cutting on the fruit, raining, bell singing while the wind blowing and so on".
- [agent play, 27 December, one agent in both seats] "The line under the name told me the whole game, and after one sale I knew what I had done right and what I had done wrong." The other seat: "In the potato game we only press one key in turn."
- [agent play, 28 December] "Once the round starts there are only numbers: 10, then 1000 and 1000, then +12 and -12. No words tell me when to press."
- [design, 22 December] The game master put it first of its three pitches: "one key per person works on any laptop, the picture tells the rule from across a room".

## 4. Lovely Neighbours

Branch `checkpoint/practice-run-lovely-neighbours-2026-12-23`. For two players only. Theme "Duality".

| | |
|---|---|
| **Every few seconds** | By day (8 seconds) each player fetches socks from a shared cart and hangs them in the own yard. By night (12 seconds) each one steals socks from the other yard and catches the thief in the own yard. One key does four things, by place and hour: catch, hang, snatch, lunge. [code] |
| **Goal, and what can be lost** | The higher sum after four mornings. A sock far from the fence counts 3 points at every dawn, a near one 1. Socks are stolen, and a caught thief loses the load. [code] |
| **Decisions that matter** | Where to hang: far pays more. By night: guard or steal, how many socks to carry, when to go home. A bot presses 71 times a minute, and 28 of these are the lunge that changes little. The other 43 hang, take or catch. [model] |
| **From one round to the next** | Nothing. The rules use no chance, and every round begins with the same picture. [code] Inside a round the socks of earlier days stay, so the fourth day looks different from the first. |
| **Content** | One place in two modes, four days, 80 seconds. [code] |
| **Feeling** | Mischief. "Eight seconds of politeness and twelve seconds of betrayal". [design] |

**What has been said**

- [agent play, 23 December] The agent worked out the cart, hanging, snatching and catching. It never learned what the lunge is for. It lost the thread at the first dusk and at the first morning, which ended 0 to 0 with nothing on the screen that says how to score.
- [agent play, 28 December] "I hung socks and the score stayed 0 until morning." Without a plan the rounds ended 0 to 0 and 1 to 1. The numbers 1, 2 and 3 over the yards have no explanation in text.
- [people], [owner] Nothing on the game. The rule grew from the owner's trick of 22 December, "c for S (the day and night could represent different playing mode like creator and simulated store operation)". The team built a fight between two people from it. The owner's words name a creator and a store. [reading]

## 5. Bless You!

Branch `checkpoint/practice-run-bless-you-2026-12-26`; its earlier sketch stands on `checkpoint/pick-by-playing-2026-12-26` at `682e3f4`. For two players only. Theme "Transmission".

| | |
|---|---|
| **Every few seconds** | The player holds the key to breathe in, walks slowly closer and lets go to sneeze. A full breath takes 2.5 seconds and hands over 5 germs, a short one hands over 1. [code] |
| **Goal, and what can be lost** | Fewer germs than the other one after 75 seconds. Both start with 10, and both grow one more every five seconds. The one who is hit tumbles for 0.8 seconds. [code] |
| **Decisions that matter** | Begin a breath now or keep away; let go or hold on for up to 1.5 seconds; run or sneeze first when the other face turns purple. Two bots let go about 9 full sneezes a minute each, and about two in five miss. [model] |
| **From one round to the next** | Nothing. The rules use no chance. [code] |
| **Content** | One field, one act with two strengths, 75 seconds. [code] |
| **Feeling** | Glee over something disgusting. [reading] |

**What has been said**

- [agent play, 26 December] "Is a high germ number good or bad?" One agent ended round one in a draw and did not know what wins.
- [agent play, 26 December] Of three sketches the agent would start this one again: "Each change of plan changed its result, the long breath has a visible price and a visible gain (5 germs against 1), and both players could act for the whole round." It adds that the order of play may have helped.
- [agent play, 28 December] "I blew on the other one all round. Every sneeze moved a germ from me to them, and it ended 1 germ to 47. The result still says Hits 0."
- [design] The game master's order from the text put it first as well.
- [people], [owner] Nothing.

## 6. Get Off My Line! (sketch)

Branch `checkpoint/pick-by-playing-2026-12-26`. For two players only. Theme "Transmission".

| | |
|---|---|
| **Every few seconds** | Two cats on one washing line hop. Each landing sends a bump along the line that throws the other cat off, turns round at the post and comes back for its sender. [code] |
| **Goal, and what can be lost** | More points after 60 seconds: 2 for a throw by the own bump, 1 when the other one is thrown by its own. A thrown cat hangs for 0.5 to 1.2 seconds. [code] |
| **Decisions that matter** | Every hop has two uses: get over what comes, and send the next one. The choice is when to do both with one press. A bot hops 48 times a minute. [model] |
| **From one round to the next** | Nothing. The rules use no chance. [code] |
| **Content** | One line, one act, 60 seconds. [code] |
| **Feeling** | Suspense, because the own attack comes home. [reading] |

**What has been said**

- [agent play, 26 December] "Two players who jump over every bump score nothing." Rounds between careful programs ended 0 to 0, 1 to 0 and 0 to 0. The agent did not understand why one throw gives 2 and another 1.
- [agent play, 28 December] "The first bump moves someone before I know what I did."
- [people], [owner] Nothing.

## 7. Who Put Me in Reverse? (sketch)

Branch `checkpoint/pick-by-playing-2026-12-26`. For two players only. Theme "Transmission".

| | |
|---|---|
| **Every few seconds** | Two cars that never stop turn left and right on a round island. Either player pulls one shared lever, and both cars change between forward and reverse at once. A pull costs a duck, and a new duck lies on the island. [code] |
| **Goal, and what can be lost** | More points after 75 seconds. A car in the water gives the other player a point. [code] |
| **Decisions that matter** | Pull now, when the other one has the water behind and I have room, or save the duck. Then pull back in time. A bot pulls 20 times a minute, and the key has no effect for about 48 of 75 seconds because no duck is left. [model] |
| **From one round to the next** | The places of the ducks and the direction after a splash. [code] |
| **Content** | One island, one lever, 75 seconds. [code] |
| **Feeling** | Mayhem. [reading] |

**What has been said**

- [agent play, 26 December] With no key pressed both cars were in the water after 1.0 second. In round two the score rose from 1 : 1 to 14 : 11. About half of the points followed a pull.
- [agent play, 28 December] "Each of us got a point within the first seconds, before we had done anything on purpose."
- [people], [owner] Nothing.

## 8. Yours, I Think

Branch `checkpoint/practice-run-no-bread-sorry-2026-12-27`. For two players only. Theme "Extinction".

| | |
|---|---|
| **Every few seconds** | A rock comes down every six seconds onto the player who has its shadow. That player runs after the other one and slaps, and the shadow changes its owner. The other one runs away. [code] |
| **Goal, and what can be lost** | More eggs left after twelve rocks in 72 seconds. Both start with 14. A rock takes one egg, the last one three. [code] |
| **Decisions that matter** | With the shadow: when to run in. Without it: where to run. Ten rocks come down in a minute, so about ten moments decide. A bot slaps 7 to 8 times a minute. [model] |
| **From one round to the next** | Who has the first shadow. [code] |
| **Content** | One field, twelve equal rocks and one larger one. [code] |
| **Feeling** | Blame. [reading] |

**What has been said**

- [agent play, 27 December] The words for the theme in three plays: "passing the blame", "shadow", "Passing your problem on to somebody else", "Hot potato". One rock can take an egg from both, and no text says so.
- [model] The roles seldom change between two good players: in 512 of 1000 rounds the same one hunts under the first four rocks, in 180 under all twelve.
- [people], [owner] Nothing.

## 9. No Bread, Sorry

The same branch. For two players only. Theme "Extinction". The answer "Gate 4: no" stood in the brief of the practice day before the game was built, so it says nothing about the game.

| | |
|---|---|
| **Every few seconds** | A lamp goes on, and a camera will take a photo in about two seconds. The player whistles, and pigeons fly from the other hat to the own one. A whistle without bread makes a third of the birds stop believing. [code] |
| **Goal, and what can be lost** | More of 17 photos in 72 seconds. A photo belongs to the hat with more birds. Belief is what a player spends. [code] |
| **Decisions that matter** | Whistle now, whistle late, or save the belief; fetch the bread or stay near the camera. 14 photos a minute give 14 moments. A bot whistles about 9 times a minute. [model] |
| **From one round to the next** | The times of the photos and of the lamp, and the places of the bread. [code] |
| **Content** | One square, twelve birds, one bread. [code] |
| **Feeling** | Doubt. [reading] |

**What has been said**

- [design, second verdict by an agent] "The rule is original and complete", and "the meaning is optional": a careful plan that never lets a bird refuse does as well as the bluff. The two plans stand at 54.5 to 45.5. [model]
- [agent play, the round of gate 4, 27 December] The number over a whistle reads "12/12" while no bird flies, figures walk under the goal line, and numbers cover each other.
- [people], [owner] Nothing.

## 10. Half of Your Teapot (first playable)

Branch `checkpoint/practice-run-half-of-your-teapot-2026-12-27`. For two players only. Theme "Repair".

| | |
|---|---|
| **Every few seconds** | A teapot gathers honey drops and bumps into the other one. With three drops and 1.7 seconds of waiting the bump takes eight pieces, with one or two drops it takes one or two. [code] |
| **Goal, and what can be lost** | More of the 24 pieces after 75 seconds. A pot can lose all its pieces and plays on. [code] |
| **Decisions that matter** | Go on filling up, or bump early. Step aside or strike first when the other lid rattles. A bot bumps 29 times a minute, most of them small or for speed. About 9 full hits come in a round. [model] |
| **From one round to the next** | The places of the honey. [code] |
| **Content** | One table, one act with four strengths. [code] |
| **Feeling** | Revenge, because each one wears the pieces of the other. [reading] |

**What has been said**

- [agent play, 27 December] "The impatient player is out after nine seconds": a round in which one side never waited ended 24 to 0. In the other round the lead changed three times. A press while the lid rattles costs a drop, and no text gives the reason.
- "Gate 4: no", said by a session in the owner's place. No person has played.
- [people], [owner] Nothing on the game. Its rule uses a part of the owner's trick for role-playing games, preparation before one big hit. The run, the growth and the money of the owner's sentence are absent. [design]

## 11. Get Off My Lawn

Branch `checkpoint/practice-run-get-off-my-lawn-2026-12-27`. For two players only. Theme "Repair".

| | |
|---|---|
| **Every few seconds** | A gardener rips a hole in the lawn. After 1.8 seconds it closes in the colour that has more lawn around its edge, whoever ripped it. [code] |
| **Goal, and what can be lost** | More of the 280 cells after 75 seconds. A hole under the other gardener throws that one out for 0.9 seconds. [code] |
| **Decisions that matter** | Where to rip, so that my colour surrounds the hole, and whether to bite into a hole of the other one before it closes. A bot rips 37 times a minute, and 38 of 100 holes change nothing. [model] |
| **From one round to the next** | Nothing. The rules use no chance, and the border begins in the same place. [code] |
| **Content** | One lawn, one act. [code] |
| **Feeling** | Possession. [reading] |

**What has been said**

- [agent play, 27 December, one agent in both seats] "I won three times and I could not tell you exactly why." The other seat: "I threw the other one out all the time and lost anyway. My own holes gave lawn to the other one." This seat would still show this game to a friend: "I do something to the other player and see them fly."
- [agent play, 27 December] "I dug 31 holes and gave my lawn to someone who did nothing."
- [agent play, 28 December] "I kept pressing and it kept saying: That lawn was yours already!" 61 holes by two aimless players moved the score by one point.
- [people], [owner] Nothing on the game. Its look, House lights, was chosen by the answer "2" in the chat of the practice day. The design record calls the answer the owner's, and in that run a session answered in the owner's place.

## 12. Out You Go!

Branch `checkpoint/practice-run-out-you-go-2026-12-29`, stopped on 29 December after 17 and a half of its 48 hours. For two players only. Theme "What home means to you".

| | |
|---|---|
| **Every few seconds** | The player holds the key until the face is red, lets go and throws the other one through the cabin wall. The thrown one digs out of the snow and comes back in through the hole. [code] |
| **Goal, and what can be lost** | More warmth after 60 seconds. Warmth grows only for a player who is alone inside, and the last ten seconds count double. What is lost is time. [code] |
| **Decisions that matter** | Hold longer, let go now, or step aside. When both faces are red, the longer hold throws the other one. A bot dashes 13 to 15 times a minute. [model] |
| **From one round to the next** | Nothing at the start, because the rules use no chance. Inside a round about nine new holes change the walls. [code, model] |
| **Content** | One cabin, one act with two strengths, 60 seconds. [code] |
| **Feeling** | Indignation: "Out you go!" [reading] |

**What has been said**

- [agent play, 29 December, first build] One seat lost 18 clashes in a row with a red face, "and the screen never said why". The agent asks: "Is being thrown out and walking back again fun for the one who loses, or does he give up?"
- [agent play, a round in the owner's place] With one player who finds no answer the round ended 0.0 to 47.8. When both changed their plan, the leader changed four times.
- [agent play, 29 December, version 0.3.0] "The lead was already about 10 to 1 in all three rounds, so nothing turned" in the doubled last seconds.
- [model] The plan "step aside" beats the plan "hold longer" by 69.9 to 27.9, so the build has two plans, and no answer to the stronger one is on record.
- [people], [owner] Nothing.

---

# Part 2. The games of the earlier team

## 13. Small Hours (also called Memorable Moments)

Branch `memorable-moments-game`, version 0.4.0. For two people who pass one screen, or one person who rehearses both parts.

| | |
|---|---|
| **Every few seconds** | Person A names an object. Person B names a second one and puts it above, beside or below the first. A sentence tells what the pair has made, such as a lantern, a bridge or a lift. Both agree, act it out away from the screen and may add one line of memory each. [code] |
| **Goal, and what can be lost** | A shared card to keep. Nothing can be lost. The screen says "No perfect answers." [code] |
| **Decisions that matter** | Two names, one of three places, one of three scenes. An agent reached the end with 15 inputs over 13 screens. [agent play] The texts promise about five minutes, so that is about three inputs a minute, and one of them, the place, changes the result. [reading] |
| **From one play to the next** | The scene and the names. There are nine results in all, three for each scene. The name that a person types stands in the sentence and never changes what happens: a teaspoon and a mountain make the same bridge. [code] |
| **Content** | Three scenes, nine sentences, three optional private choices for each scene. [code] |
| **Feeling** | Closeness. [reading] |

**What has been said**

- Records of 28 October. Their text calls them an "AGENT session, not a human session", with one operator in both seats. On 6 November the owner said that these records describe human play and that the label was a mistake of a tool. Both statements stand. "The reveal's kindness ("A little room for surprise") is the game's best line — it makes a mismatch feel like a gift, not a failure." "The pair dynamic is entirely unproven — one operator cannot be surprised by the other operator's guess." That build began with private guesses; today's build puts the two objects first.
- [owner, handed down in the team's words] The complaint about the games of that time: it is unclear how to play or why the goal matters, loops repeat, interactions are ordinary. No sentence of the owner is on record for it.
- [owner, 18 December] A pick of its look, Shadow Screen, with no reason.

## 14. Keeper's Frame (also called Vivid)

Branch `vivid-2.5d-photo-game`, version 0.4.0. For one player. Two stories.

| | |
|---|---|
| **Every few seconds** | Iona: the player leans left or right around a painted frame, reads two marks, sets a lamp by them and calls a ferry; then helps in a memory and decides about a letter. Mara: the player reads three objects, moves a drawing until its lines meet, then places a table and a tea bench and invites a neighbour to try the room. [code] |
| **Goal, and what can be lost** | To bring the ferry home and find a place for the letter; to open the room on Saturday. Nothing can be lost: "Nothing is lost; you can try again." [code] |
| **Decisions that matter** | Iona: read the private letter without asking, or wait; keep it between the two, or put a dedication up in public. The lamp has one right answer, and the marks give it away. Mara: where the two pieces stand; the same rule gives five answers of the neighbour. Agents needed 18 and 14 inputs to the end. [code, agent play] By its own texts that is 5 to 8 and 2 to 4 minutes, so two to five inputs a minute and one or two real decisions in a story. [reading] |
| **From one play to the next** | Iona remembers the choice and the peek, and a second visit adds one thing to put in place. Mara's room can be arranged again. [code] |
| **Content** | Two stories. [code] |
| **Feeling** | Care. [reading] |

**What has been said**

- Records of 28 October, with the same open question about who played: the letter's line "That was my letter. You could have asked." is called "the most human moment in any of the three demos". It was unclear whether the player or the game sets the wedge.
- [owner, handed down] The complaint named under Small Hours. The plan of 2 December adds in the team's words: "Story progress feels flat; intervention has weak visible consequences."
- [owner, 18 December] A pick of its look, Daymark, with no reason.

## 15. The Thirteenth Bell

Branch `the-thirteenth-bell`, version 0.5.0. For one player.

| | |
|---|---|
| **Every few seconds** | The player picks one of six districts, reads a short scene, picks one of two actions and moves the clock on: dawn, noon, dusk, midnight. At midnight one bond and one object come along into the same day again. [code] |
| **Goal, and what can be lost** | To anchor three memories (route, song, lens) and release the day within three loops. Each action strains the town by 1 or 2; at 4 the day ends early. After the third loop without the three memories the game is lost. [code] |
| **Decisions that matter** | Three visits a loop, so nine or ten in the game, each with two actions, and a guess at the next event before each bell. An agent finished in 4 minutes and 35 seconds with ten visits, which is about two decisions a minute; the rest is reading. [agent play] |
| **From one loop to the next** | The scenes, the memories, and whether Mina reaches the well: a thing seen in one loop can be prevented in the next. [code] From one game to the next nothing changes. The three guesses have the same right answers every time. [code] |
| **Content** | 36 district actions in three worlds, seven more at Bell Square, one rescue, one good ending. [code] |
| **Feeling** | Remembrance. [reading] |

**What has been said**

- Records of 28 October, with the same open question about who played: "What felt repetitive: the Dawn predict → visit → resolve loop is the same shape every phase; the variety is in the scenes, not the verbs." The rule that moves the day on stood nowhere in that build, and five runs stopped at it. The later rescue of Mina is called "the game's thesis stated as a result, not a claim".
- [owner, handed down in the handover of this game] "unclear purpose, a flat narrative loop and ordinary interaction".
- [agent play, 16 December] 34 and 43 inputs to the losing end. The opening dialog has 135 words before the first input.
- [owner, 28 December] On its first town map, a picture: "keep the outdated town map as archived instead of deletion, it worth to be seen with us".
- [owner, 18 December] A pick of its look, Leaded Glass, with no reason.

## 16. Tom's Notebook: Margin Garden

Branch `toms_notebook`, folder `game/`, version 0.3.1. For one player.

| | |
|---|---|
| **Every few seconds** | The player draws or rubs out an ink line, presses a button and sees whether the line did its work: lead water around a blot, close out ash, open two walls for a moth. [code] |
| **Goal, and what can be lost** | One task on each of three pages. Nothing can be lost; every mark stays and can be repaired. [code] |
| **Decisions that matter** | The course of one line on each page. An agent finished with nine inputs, three on each page: a stroke, the test, the next page. [agent play] A wide line and a forgiving rule leave about one decision for a page. [reading] |
| **From one play to the next** | Nothing changes on the pages. The player may draw another shape for the same result. [code] |
| **Content** | Three pages. [code] |
| **Feeling** | Calm. [reading] |

**What has been said**

- [owner, own round, 29 December] "The demo of toms notebook seem more like a scientific experiment rather than a game demo for me, not understand what's the funny part sadly".
- [code] The game says the same of itself. Its label on the screen reads "Ink experiment", and its README calls the pages "three short spatial ink experiments".
- [design, desk study of 24 to 26 December] "After a success nothing on the page asks for a second line."
- [agent play, 2 December] "A correct path is easy to infer after explanation"; "This demonstrates a different spatial rule, not that the puzzle is interesting".
- [owner, 18 December] A pick of its look, Overprint, with no reason. On 23 December the owner named this game first for "more 3D art design".

**The sample "Print and Furrow"** of 23 December (branch `design/notebook-furrow-sample-2026-12-23`) drew the same line flat and as a groove that takes light. [owner, own round, 24 December] "F: No second line in either"; "This the sample is bored for me and hard to understand the reason why it is chosen"; what the owner looks for is "the vivid interaction with a 3D notebook, just acting like interact book with a real people's hand. Thats much more funny than write in a flat notebook and keep waiting for the ink appearance".

## 17. Borrowed Words, the first notebook game

Version 0.1.0 of Tom's Notebook, public at `development/toms-notebook/0.1.0/`, source in `game/legacy/0.1.0/`. For one player.

| | |
|---|---|
| **Every few seconds** | The player marks one of two given phrases, sends it, reads how the notebook answers with a twisted version, and either lets that version stand or keeps the own meaning. [code] |
| **Goal, and what can be lost** | To reach the last page. The own meaning can be given away; no failure ends the story. [code] |
| **Decisions that matter** | Two for each exchange: the phrase, and whose account stands. The pace is the reader's. [code] |
| **From one play to the next** | Other phrases and other choices lead to other replies and to the other ending. [code] |
| **Content** | One chapter of three exchanges, two endings, each with four versions of its text. [code] |
| **Feeling** | Unease. The game calls itself "a quiet psychological mystery about unreliable words". [design] |

**What has been said**

- [design, plan of 2 December, team's words] "A choice-driven story duplicates Bell and loses original ink." It was replaced for this reason.
- [people], [owner] No remark on the play is on record.
- [reading] This is the one game of the project in which something other than a rival or a clock works against the player: the notebook lies. It was dropped before anybody is on record as having played it.

## 18. Briar & Barter

Branch `shopkeeper-wilderness-rpg`, version 0.1.0, private, in English. For one player.

| | |
|---|---|
| **Every few seconds** | In the forest the player picks a path, fights by commands with two action points a turn, reads what each enemy will do next, and picks one of two blessings after a win. At home the player turns goods into better ones, fills three displays, sets one of three prices and serves six customers with needs of their own. [code] |
| **Goal, and what can be lost** | To bring home the guardian's seed and to sell for 150 coins in all. A defeat takes everything in the pack; the shop, the coins and the gear stay. There is no rent and no end to the days. [code] |
| **Decisions that matter** | Fight or gather, go on or go home, sell the herb or carry it as medicine, which price for whom, which gear first. The game waits for the player. A fixed plan of mine reached the ending on day three with 76 to 142 commands. [model] Against the planned 15 to 20 minutes that is about four to ten commands a minute. [reading] |
| **From one day to the next** | Everything that the other games lack: coins, stock, gear, a larger pack, another demand each day, other paths, three professions. [code] |
| **Content** | Three professions, six goods, six pieces of gear, six blessings, four enemies, three customers, one forest. [code] |
| **Feeling** | Livelihood: today's find pays for tomorrow. [reading] |

**A weakness in the rules that no record names.** [model] With two of three professions, a plan that gathers on every safe path, fights only the guardian, buys gear with the sales and uses one skill every turn wins on day three without a defeat (one fixed seed). It needs fewer commands (76 against 135 for the Apothecary) than the plan that fights at every chance. The central question of the game, whether the risk outside and the shop belong together, therefore has a safe way around it. My plan was too crude for the third profession, the Relic Broker, and says nothing about it.

**What has been said**

- [design] The plan was approved on 3 December and names Probably Stolen as the first game of its comparison. Its test sheet asks whether "outdoor risk and shop decisions feel connected".
- [agent play, 3 December] One whole journey in the browser reached the ending on day three. It shows that the game runs.
- [owner] The preview was stopped on 3 December at the owner's request, and the record gives no reason. The session with the owner that the test sheet prepares is marked "Not run" in every row.
- [owner, 29 December, about another maker's game] "probably stolen: cyberpunk shopkeeper sim, it has a great game built production and shop operation system with different side stories".

## 19. The battle program of 2022

Branch `master`, `main.py` and `xiaor_battle_system/`, one commit of 6 November 2022 by PaperStrange. A Python program that writes a log; it has no screen and no input during a fight.

| | |
|---|---|
| **Every few seconds** | Two creatures fight by themselves, turn by turn, with skills chosen beforehand: claws, poison, counter-attack, double strike, healing, growth. Skills act on each other through one shared system of events. [code] |
| **Goal, and what can be lost** | To win a fight. The choice lies before it, in the set of skills. [code] |
| **Decisions, change, content** | No game is built around it. 18 skills are finished, and its README says it suits an idle game. [code] |
| **Feeling** | None is stated. |

**What has been said**

- [owner, design notes in `main.py`, translated from Chinese by an agent] Two characters. Five professions that can be unlocked and changed. "Two people through stages (?) + climbing a tower." The world is a dungeon. Five maps. Three endings.
- Who wrote the battle system is open: the readme carries another name, "小r". The notes stand in the same commit.
- [reading] These are the oldest design words in the repository, and no design card names them. They ask for two people on the same side, professions, growth and more than one ending. Together with the owner's sentences of 22 and 29 December they point to a game that lasts and grows.

---

# Part 3. Three tables

## The games by kind

| Kind | Games | Players | What a person has said |
|---|---|---|---|
| Short duel in real time, one screen, 60 to 80 seconds, one main act | Same Potato, Lovely Neighbours, Bless You!, Get Off My Line!, Who Put Me in Reverse?, Yours, I Think, No Bread, Sorry, Half of Your Teapot, Get Off My Lawn, Out You Go! (ten) | 2, against each other | One evening with two friends for one of the ten |
| Arena with a score, 30 to 45 seconds | Spark, With Interest (two) | 1, and in Spark also 2 | The same evening for Spark; nothing for With Interest |
| Story to read and touch, 2 to 8 minutes, one time through | Keeper's Frame, The Thirteenth Bell, Borrowed Words (three) | 1 | A complaint of the owner about the games of that time, in the team's words. The player of the October records is disputed |
| Making toy | Small Hours | 2, together, in turns | The same |
| Drawing puzzle | Tom's Notebook: Margin Garden | 1 | The owner: "a scientific experiment rather than a game demo" |
| Game that grows from day to day | Briar & Barter | 1 | Nothing |
| Battle program without a screen | The program of 2022 | None yet; its notes speak of two | The notes themselves |

## What all of them share

| Shared by | What | Class |
|---|---|---|
| All nineteen | No game keeps a list of results, a best score or a count of wins. | code |
| All nineteen | At most two people play. | code |
| All eighteen browser games | A program checked them before a person played, and for fifteen of them no play by a person is on record beyond doubt. The three others are Margin Garden (the owner's round), Spark and Same Potato (the friends' evening). The disputed records of 28 October concern Small Hours, Keeper's Frame and The Thirteenth Bell. | records |
| All eighteen browser games | One finished way through is short: 30 seconds to 80 seconds for the duels, a few minutes for the stories, 15 to 20 planned minutes for Briar & Barter. | code, design |
| The twelve starter games | One place, one main act on one key, one clock. The seventh round holds the same things as the first. | code |
| The twelve starter games | The next round receives the mode and the input of each player and nothing else. | code |
| Five of the twelve: Lovely Neighbours, Bless You!, Get Off My Line!, Get Off My Lawn, Out You Go! | The rules use no chance at all, so every round begins exactly like the last one. Only the rival brings something new. | code |
| Ten of the twelve | A person alone cannot play. The bots that could take the second seat exist in the code of each game, and no title offers them. | code |
| The four dashboard games and Borrowed Words | The player sets the pace. Where a length is known, about five inputs a minute or fewer. A mistake costs nothing, except in The Thirteenth Bell. | code, agent play, reading |
| The records of the practice games | They test the first minute: does it start, is the goal clear, does an act come by second 15. In the design records and plays that I read, no line asks what round seven brings. | records |

## What none of them has

| None has | How near the project came | Class |
|---|---|---|
| Quick hands and lasting growth in one game | The twelve starter games answer the hand at once and forget everything. Briar & Barter remembers everything and is played by buttons. | code |
| A count of rounds won | The friends asked for it. | people, code |
| A second place, a second set of rules or a named change for a later round | Inside a round Lovely Neighbours changes between day and night, and Out You Go! breaks its walls. | code |
| A choice before the round, such as a figure, a skill or a tool, in a game in real time | Briar & Barter offers three professions; the notes of 2022 speak of five. | code |
| Two people on one side against a danger | Small Hours is played together and has no danger. The notes of 2022 speak of two people climbing together. | code, owner |
| A plan with an answer to it, and an answer to that answer, shown by a measurement | No record that I read shows one. Out You Go! has two plans, and one beats the other. No Bread, Sorry has two that stand close to level. Same Potato has one group of plans that beats the rest. | model |
| Growth that a player earns and keeps, outside Briar & Barter | With Interest makes the enemy grow. | code |
| Characters whose story moves on while the player runs something | Keeper's Frame and The Thirteenth Bell have people and nothing to run. Briar & Barter has a shop and three customers who say the same request every day. This is the owner's third point about Probably Stolen, "different side stories". | code, owner |
| An answer that differs on the second play, in a story or a puzzle | Tom's Notebook, Keeper's Frame and The Thirteenth Bell ask for the same right answers every time. | code |
| Laughter that somebody has seen | The design records hope for it in several games, such as Lovely Neighbours, No Bread, Sorry and Out You Go!. The report of the friends' evening names competition, clear rules, passing time and a sound. It names no laugh. | people, design |
| A word from a person on the shop game | It is the one that lies nearest to what the owner praised on 29 December, and it has rested since 3 December. | owner, records |

**One pattern across the tables.** [reading] The team built its twelve newest games to one length, one place and one act, for a jam that shows a game for two minutes. The friends expect boredom after "6 or 7" for two reasons, little content and simple ways to win. This form leaves out the first, and the build of Same Potato lacks the second by measurement. A thirteenth game of the same form can have a better verb and will probably meet the same remark. The records hold one game of another form, Briar & Barter, and no play of it by a person is on record.

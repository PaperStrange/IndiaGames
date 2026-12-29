# Study: games for one player that a small demo can carry

Written by the game master on 29 December 2026.

**How to read the marks.** [H] marks a hypothesis: a statement about fun, boredom or understanding that nobody has tested with people. [M] marks an agent model or arithmetic. [S1] to [S17] are outside sources, listed at the end; an agent read the full text of each. [B] marks the records or the code of the team's shopkeeper prototype. G-numbers are cards of `docs/knowledge/game-design.md`. "Team's figure" marks a number that the game master chose and that waits for people. The games named here show how a structure works or fails. Their names, characters, stories, places, looks and music stay with them.

The values of the shop in this study are those of the study's own model. The values for a build stand in `BRIEFS-SOLO.md`.

## The loop of one day

A shop game lives from two systems that feed each other. One critic writes that what you do in one system has to change your options in the other, and that a shop where you build something and then wait for a timer feels hollow [S1]. In a demo of three hours, both systems have to fit on one counter:

- **The production system** is one bench. A piece of raw material becomes a product in one to four steps of work. Later a machine does one of the steps.
- **The system for running the shop** is the sign on the door, the three places at the counter, the question who is served first, and the rent.

Both systems spend the same thing, which is the player's seconds. Each step of work makes the piece worth more and makes the others wait longer. The player therefore reads every price in one place (G-44).

| Part | Length | What the player does | What it decides |
|---|---|---|---|
| Morning, the clock stands still | up to 10 s | Reads one line of news, turns the door sign to "cheap" or "dear", buys one thing or nothing | Who will come, and how much work each piece takes |
| Day | 60 s | Looks who waits, holds the key to work the piece, lets go to hand it over | Every coin of the day |
| Evening | up to 6 s | Watches the rent leave the till, sees the new line in the ledger, reads one line of a side story | Whether the shop opens tomorrow |

A customer takes a practised hand about 2.5 seconds under the cheap sign and 5.5 seconds under the dear sign. A newcomer needs about 3.5 and 7.5 seconds. That gives 8 to 23 sales a day. [M] Seven days with their mornings and evenings take about nine minutes. [M]

**What stays out of the demo:** haggling with each customer, shelves to fill, walking through the shop, staff, furniture, recipes with several materials, a second room. One reviewer calls pressing a button at the right moment to haggle "mindless" and would have preferred to lose the money [S2]. The door sign sets the price for the whole day with one decision.

**What the team's own prototype teaches.** Briar & Barter planned eight steps for one day, with a target of under six minutes for the first full loop, no clock and no rent [B]. No person has played it on record [B]. Two of its rules must not return in a demo of 60 seconds:

- Nothing can be lost for good in the shop: "No rent deadline or terminal economy failure" [B]. This misses condition S2.
- A refused offer can be changed and made again. In the code (`SELL` in `src/engine.js` at `f563311`) a refusal costs nothing and the customer stays. The best plan is therefore always the same: ask the highest price first and go down. The three price levels hold no decision. [M]

Three of its ideas are worth keeping: the demand of the day is shown before the player decides, the customer says what they need, and a profession changes how goods are made.

## The loop in numbers

The model stands in the folder `study-model/` of the lead's working folder, which git leaves out. `node shop-week.mjs settings-6.json` prints the tables for the values below, and `run-6.txt` holds them. Three more files change one value each: a machine for 40 coins (`run-5.txt`), a machine for dear goods that does two steps (`run-7.txt`), and customers who lose patience while they are served (`run-8.txt`). The model plays 400 rounds for each cell, in steps of 1/60 of a second. Two bots play: a practised hand that needs 1 second to look and spoils 5% of the pieces, and a newcomer who needs 2 seconds and spoils 20%. Both sets of figures are assumptions. A brief can start from these values:

| Value | Cheap sign | Dear sign |
|---|---|---|
| A customer comes about every | 2.1 s | 3.6 s |
| Patience at the counter | 8 s | 14 s |
| Steps of work, 1 s each | 1 | 4 |
| Pay; the raw piece costs 1 | 4 | 8 |
| Income of a plain day, practised hand | 66 | 68 |
| Income of a plain day, newcomer | 43 | 52 |

The rent is 25 on day 1 and rises by 5 each day. The player starts with 10 coins. A machine costs 25 and does one step.

| Day | News | Better sign for a practised hand without a machine, and its lead |
|---|---|---|
| 1 | None | About equal (dear by 2%) |
| 2 | A rival opens next door: cheap pays 1 less | Dear by 55% |
| 3 | Weak power: every step takes twice as long | Cheap by 18% |
| 4 | Pay day: dear pays 3 more | Dear by 47% |
| 5 | The rich are away: dear pays 3 less | Cheap by 73% |
| 6 | Rain: half as many come | Dear by 33% |
| 7 | Festival: cheap pays 2 more | Cheap by 64% |

A practised player who reads the news and buys the machine for cheap goods ends the week with 292 coins. The best plan that never turns the sign ends with 251. A newcomer gets 140 and 97. [M]

The model showed five things that a designer would have to find out in the build otherwise. All of them are [M].

1. **A machine that is a little too strong takes the daily choice away.** When the machine for dear goods does two steps, a player who never turns the sign again gets 95% of the coins of one who reads the news every day (309 and 325), and the cheap sign leads on two days by 12% and 8% only. With a machine of one step the same player gets 82% (214 and 260), and each sign leads on at least two days by 25% or more. The machine must change a day less than the news does.
2. **A customer who is being served stops losing patience.** Without this rule a newcomer serves 8 customers on a plain cheap day, and 10 leave while their piece is on the bench. With the rule the newcomer serves 15, and fewer than 1 leaves.
3. **The first machine has a price that a newcomer can pay on the morning of day 2.** At 40 coins, a newcomer with the cheap sign ends the week with 32 coins, the same as without a machine. At 25 coins it is 97.
4. **The rent comes from the newcomer's day.** With the rent above, a newcomer who picks the wrong sign every day stays open to the end in 22% of the weeks, and one who reads the news in all of them. A practised hand closes with none of the nine plans of the model, so a good player needs a second thing to beat: the best week in the ledger.
5. **Few customers make an idle day.** In the rain the cheap sign leaves the practised hand 23 of 60 seconds with nothing to do. A quiet day needs a use for the seconds, such as working pieces ahead for the shelf.

**What the model leaves open.** The machine for cheap goods beats the one for dear goods in the week, so the choice between the two still needs work on their prices. The news also gives its answer away: "the rich are away" tells the player which sign to turn. On at least two of the seven days, two pieces of news should pull in opposite directions. The model holds no side story and no working ahead.

## The seven conditions in this loop

The bots that count these things are new functions in `src/bots.js` of the demo. "Wait" is a bot that presses nothing.

| Condition | How the shop meets it | What a test or a count checks in the build |
|---|---|---|
| **S1.** Clear within ten seconds | Day 1 opens with the cheap sign already turned, because its first sale comes sooner. One customer stands at the counter from second 1. The till and tonight's rent stand side by side: "18 of 25". | In 90% of 200 rounds the newcomer bot has its first coin by second 6 (in the model it does so on every day under the cheap sign and on none under the dear one). Every object on the screen at second 10 is a customer, the work, money or the clock. For a person: "What can you lose?" is answered with the customer or the rent. |
| **S2.** Something at stake at every moment | The patience of each customer runs, and the rent waits at closing time. | "Wait" closes on day 1 (10 − 25 is below zero). The longest span of a day without a customer who comes, pays or leaves is 5 seconds or less on average (2.5 s for the cheap and 4.5 s for the dear sign on a plain day of the model; the rain day has 6.2 s with the dear sign and needs a change). In 90% of the seconds a customer waits or a piece is on the bench. |
| **S3.** A ledger across the sitting | The ledger is a page with seven lines: the name of the day, the sign, the income, the rent, what is left. The title shows the best week. | After three days there are three lines, and the last sum equals the coins in the till. Back on the title, the best week shows the same number. A second week starts new lines and keeps the best one. The starter's result screen shows one round only, so this is new work for the first hour. |
| **S4.** Two ways, each with a counter | Many quick pieces, or few that take long. The rival is the counter to the first, and a day without rich customers to the second. | Each sign is the better one by at least 20% on two or more of the seven days, with every machine and without one. The bot that reads the news ends the week at least 10% above the best bot that never turns the sign (16% in the model). A bot that turns the sign by the length of the queue stays below the better sign on every day; turning takes 1.5 s in the model. |
| **S5.** The seventh day differs from the first | Each day has a name and a piece of news. Two or three side stories have three steps each, and every step changes one number of the day: a regular brings friends, a debt collector takes the first five coins, a neighbour lends a machine. | Day 7 differs from day 1 in at least three named things. At least four of the seven days change the better sign or move the income of an unchanged plan by 20% or more. A story step that changes no number is cut or gets one. |
| **S6.** One textured sound for the main action | Every step of work at the bench sounds: a cut, a scrape, a pour or a file on metal. It comes 23 to 41 times a day, and the coins and the leaving customer are rarer and louder. | Ten steps in a row are rendered with the tools of `tests/sound-render.js`: the attack takes 5 ms or less, a layer of filtered noise is present, and no two neighbours are equal (G-49). The machine's own sound is quieter than the hand's. A person is asked: "Would you leave the sound on, and why?" |
| **S7.** A day lasts 45 to 90 seconds | The day is 60 seconds. | `roundSeconds` in `src/tuning.js` is 60 (the starter has 30). From closing time to the first customer of the next day it takes at most 16 seconds, and one press skips the evening. |

## What makes it a game, and what makes it a spreadsheet or an experiment

The owner wrote about Tom's Notebook 0.3.1: "seem more like a scientific experiment rather than a game demo for me, not understand what's the funny part sadly" (G-50). An experiment shows a cause and its effect, and then it is over. The player of that game draws a line, the water follows, and nothing on the page asks for a second line (G-50). A shop sim can make the same mistake with money: a price goes up, a number follows, and nobody minds. [H]

- **The result comes from the hands, and the plan only helps.** A spreadsheet can be filled in during the morning and then watched. In a game the 60 seconds decide. *Check:* with the same sign and the same news, the practised bot earns at least a quarter more than the newcomer (68 to 52 for the dear sign in the model, 30% more). A person who plays day 1 again earns more.
- **Somebody stands on the other side.** Two researchers show that a game with countdowns is read as serving only when customer, server and goods can be recognised, and that serving gives the player a feeling of responsibility that dodging enemies does not [S3]. One critic could not love a well-made shop sim because its customers were nameless and an older one had regulars with personalities [S4]. *Check:* at least three customers come back in the week, and a person can describe one of them after playing.
- **Good and bad days are far apart.** A designer of management games writes that moving between 50% and 80% satisfaction is not interesting: "Rises and falls are interesting" [S5]. *Check:* for a plan that never changes, the best day brings at least twice the worst day (97 and 38 for the dear sign in the model).
- **Each coin has a reason that shows.** One critic of a business sim could not tell which of five hidden causes had given him poor reviews, and says that hidden numbers make a simulation feel unfair, while full knowledge turns it into bookkeeping [S6]. *Check:* list every way to lose a coin or a customer. Each has its own sign on the screen at the moment it happens (G-40). During the day at most three numbers are on the screen: the till, the rent and the clock (team's figure).
- **A solution wears out in a few days.** The same designer lost interest in building districts in a city game, because a solution found once worked every time [S5]. *Check:* condition S4.
- **Something can be lost, and something can surprise.** The makers of a calm puzzle game about tidying brought in a cat that undoes the player's work, because they "wanted some sort of subtle conflict" [S7]. *Check:* the designer finishes two sentences before any code: "The player can lose ... " and "The player did not expect ... ". Without both, the pitch goes back.
- **The basic act pleases before the money counts.** The maker of a border-control game noticed that moving documents on a desk was fun, and only then built the game on it [S8]. In his game the stamp and the small things on the desk have sounds that an interviewer calls "really tactile" [S9]. *Check:* by minute 30 the bench works alone, with its sound and no money, and a person works ten pieces and says whether they want to go on.

The spreadsheet has its place on the designer's side. The makers of a town-building sim set all their numbers in one sheet before they tuned by play [S10], and a designer of restaurant games says that the player has to see "a series of meaningful choices" where the designer sees growth curves [S11].

## Four other kinds of game for one player

**The desk with papers to check.** People come with things that may be false: a pass, a coin, a repaired part. The player compares them with today's rules and says yes or no before the queue runs out of patience. Each case takes 4 to 8 seconds, so a shift of 60 seconds holds 8 to 15 cases (team's figure). Depth comes from rules that add up: day 1 has one rule and day 7 has four, two of which touch each other, and speed pays while a mistake costs. A person with false papers and a good reason makes a decision out of a check. In the known example of this kind, two or three people a day were written by hand, most others were built from the rules of the day, and the maker found it difficult to fill 30 days without dry spots [S9]. It goes stale as "find the difference", the maker's own fear [S8]: once the rules are known, only reading speed is left. *Check:* a bot that is quick and misses a third of the errors, and a bot that is slow and finds all, each win at least two of seven shifts. Of all four kinds this one is nearest to the shop and can lend it a day with a false coin.

**A run with a rising target.** The player plays a hand of parts, the parts score together, and the score has to pass a target that climbs each round. Between rounds one new part is chosen out of three. The maker of a famous example calls it his "take on solitaire" and names the core: score as much as possible "to defeat an ever rising required score" [S12]. Depth comes from parts that multiply each other, so that the order and the choice count. It carries the owner's trick for the JRPG, preparation before one big hit inside a short run with money (G-15). Twelve parts and seven rounds are enough for a demo (team's figure), and drawing asks for little. It goes stale when one part is so good that it "cannibalises" the plans around it [S12], and a newcomer meets it as reading. *Check:* over 1000 runs of a bot that chooses at random, no single part stands in more than half of the winning runs, and a bot with a plan reaches at least two rounds more. Its weak point is condition S2: without a clock the stake is felt only at the end of each round, so the target stays in sight beside the score.

**The network that fills up.** Points appear on a map, things wait at them, and the player draws and redraws a few lines so that no point overflows. The end comes when one place has been too full for too long. Depth comes from the same few lines having to serve a map that keeps growing, so yesterday's good answer becomes today's problem. [H] The makers of the known example built it for a jam in one weekend, with the limits "no hand-built levels", "nothing art-heavy" and no need for prepared sound, and say that somebody who knows transit maps will likely understand it from one picture [S13]. That is close to a team that draws everything in code. The same makers found the balance more complex than expected [S13], and a run has to reach its trouble by second 30 to end within 90. It goes stale when one shape of network always works. *Check:* the bot that never redraws a line loses before second 60 in 90% of runs; the bot that redraws lasts at least 20 seconds longer; two shapes, a ring and a star, each win on at least two of seven maps. Condition S6 suits it well, since each arrival can ring.

**The one-breath dive.** The player goes down for things to bring back and has to turn around before the air runs out. Every second deeper brings better finds, and what is in the bag is lost when the air ends. Depth comes from one repeated decision with a price that everybody sees: one more, or up now. An essay on blackjack puts it this way: a risk is felt when the cost of failing is clear and the success tempts, and the player has to understand afterwards why it went wrong [S14]. A board-game designer adds that tension lives in the time between the decision and its result [S15]; here this is the way back up. The makers of a game of one-minute lives let the player keep every important find and built the world around how far one can walk in a minute [S16], which gives this kind its ledger and its progress. It goes stale when one depth is always the right one, or when the places of the finds are known. *Check:* bots that turn at a third, half and two thirds of the air each win at least one of seven dives, because the current, the bag or the finds change; and the best fixed depth stays at least 10% below a bot that looks at what it has in the bag. It carries S1 and S2 with the least text of the four. [H]

## Five mistakes of the first hour

1. **The day gets a list of duties before one customer is fun.** The team orders stock, shelves, prices, staff and stories, and at minute 60 nobody has served anyone. By minute 30 one customer comes, waits, pays and leaves, with the sound of the bench. By minute 45 a day of 60 seconds closes with the rent. By minute 60 the ledger has a second line.
2. **Nothing can go wrong.** Rent, impatience and lost goods are left for later so that the build stays friendly. The result risks the owner's word on Tom's Notebook. [H] "Wait" has to lose on day 1 from the first build that has a clock.
3. **The machine is built as a present.** A machine that is too strong takes the choice away (finding 1 of the model), and one that costs too much gives a newcomer nothing (finding 3). Before any machine is drawn, the table of the two signs on seven days is run with it and without it.
4. **The stories are written as text and joined on at the end.** The maker of [S8] holds that a mechanic has to arrive together with the story that needs it. Each side story starts as three numbers that it changes, and its three lines are written afterwards. One line has at most twelve words (team's figure), because the player reads it with the next day waiting.
5. **The team tunes to its own hand.** An agent or a maker plays day 1 forty times and then sets the rent. In the model the wrong sign every day leaves a practised hand open to the end, while a newcomer closes in 78% of the weeks. The rent, the price of the first machine and the first day are set with the newcomer bot. The restart belongs to the same hour: the maker of a very short survival game credits its quick restart, and music that starts at a random place, for the feeling that a lost run is no loss [S17].

## Open

- **The question for the owner's play:** after day 3, does the owner open day 4 without being asked, and what does the owner name as the reason: a customer, the money, the next machine or the story?
- **A find that nobody asked for:** let somebody undo the work. The cat of [S7] walks through a calm game and makes its makers' rules look less serious. In a shop it could be one regular with bad manners who takes a finished piece from the counter unless the player looks up. It gives a quiet moment a stake (S2) and may give the game a "funny part". Whether it amuses or annoys is open. [H]
- **The next study:** how a small game writes a character in three lines that a player remembers. The sources here praise regulars with names and say little about how they are made.

## Limits

- The only words from players are those of one evening with games for two and of the owner's own round with Tom's Notebook. No person has played a shop of this team. Every statement about fun in this file is a hypothesis.
- The model decides many things that a brief may decide otherwise. The two hands are guesses, and the first person at the keys gives better ones: count the seconds per sale on day 1.
- [S1], [S4], [S5], [S6], [S14] and [S15] are the views of single writers. No source here counted how many days or runs people play before they stop. For the dive no maker's account of a game of that kind was read.
- On the owner's example of a cyberpunk shop, only its store page was read (https://store.steampowered.com/app/4348910/, 29 December 2026). It promises that every line of goods has "its own way of ruining you". The general idea, goods that differ in the trouble they bring, is a better second axis for a shop than goods that differ in price alone. [H] Everything specific to that game stays out of the briefs.

## Sources

All read on 29 December 2026.

- [S1] Josh Bycer, "The Appeal of the Shop Simulator Genre", Game Developer, 20 July 2018, https://www.gamedeveloper.com/design/the-appeal-of-the-shop-simulator-genre
- [S2] Fraser Brown, "Potion Craft has finally given me a crafting system I don't hate", PC Gamer, 11 February 2021, https://www.pcgamer.com/potion-craft-has-finally-given-me-a-crafting-system-i-dont-hate
- [S3] Mike Treanor and Mark J. Nelson, "Order-Fulfillment Games: An Analysis of Games About Serving Customers", FDG 2019, 7 pages, https://www.kmjn.org/publications/OrderFulfillment_FDG19.pdf
- [S4] Jody Macgregor, "Legally distinct Pokémon and stinky customers: what keeps people coming back to the latest shop sim hit?", PC Gamer, 16 November 2024, https://www.pcgamer.com/games/sim/legally-distinct-pokemon-and-stinky-customers-what-keeps-people-coming-back-to-the-latest-shop-sim-hit
- [S5] Oleg Bobrov, "What should we do with mediocre gameplay depth in management games?", Game Developer, 3 January 2024, https://www.gamedeveloper.com/design/what-should-we-do-with-mediocre-gameplay-depth-in-management-games-
- [S6] "Clarity In Game Dev Tycoon", a personal blog, https://dshen6.github.io/posts/clarity-in-game-dev-tycoon
- [S7] Chris Kerr, "The methodical catharsis of tidying in A Little to the Left", an interview with the makers, Game Developer, 15 February 2022, https://www.gamedeveloper.com/design/the-methodical-catharsis-of-tidying-in-a-little-to-the-left
- [S8] "Lucas Pope on Making Games Out of Restrictions", 80 Level, a report in English on an interview in Japanese that was not read, https://80.lv/articles/lucas-pope-on-making-games-out-of-restrictions/
- [S9] Leigh Alexander, "Road to the IGF: Lucas Pope's Papers, Please", Game Developer, 4 February 2014, https://www.gamedeveloper.com/design/road-to-the-igf-lucas-pope-s-i-papers-please-i-
- [S10] Robert Zubek, "How to Tune a Simulation Game", Game Developer, 24 April 2015, https://www.gamedeveloper.com/design/how-to-tune-a-simulation-game
- [S11] "Let's Build a Restaurant", Kolibri Games, 10 December 2020, https://kolibrigames.com/blog/lets-build-a-restaurant/
- [S12] Mike Holmes, "Balatro Interview", Rogueliker, 7 March 2024, https://rogueliker.com/balatro-interview/
- [S13] "Postmortem: Dinosaur Polo Club's Mini Metro", by its makers, Game Developer, 15 June 2016, https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-
- [S14] "Hit or Stand: What Blackjack Teaches Us About Game Design", js13kGames, https://js13kgames.com/p/hit-or-stand.html
- [S15] Filip Wiltgren, "Creating tension through Decision-Resolution cycles", Game Developer, 7 October 2014, https://www.gamedeveloper.com/design/creating-tension-through-decision-resolution-cycles
- [S16] Alex Wiltshire, "In It To Minit: Designing a world of one-minute adventures", Game Developer, 12 April 2018, https://www.gamedeveloper.com/design/in-it-to-i-minit-i-designing-a-world-of-one-minute-adventures; and Joel Couture, "Road to the IGF: Calis, Nijman, Kallio, and Johann's Minit", Game Developer, 6 March 2019, https://www.gamedeveloper.com/disciplines/road-to-the-igf-calis-nijman-kallio-and-johann-s-i-minit-i-
- [S17] "Terry Cavanagh goes inside Super Hexagon", Engadget, 21 September 2012, https://www.engadget.com/2012-09-21-terry-cavanagh-goes-inside-super-hexagon.html
- [B] `PLAN.md`, `CONTRACT.md`, `VERIFICATION.md` and `PLAYTEST.md` in `shopkeeper-wilderness-rpg/docs/`, and `src/engine.js`, on branch `shopkeeper-wilderness-rpg` at `f563311`

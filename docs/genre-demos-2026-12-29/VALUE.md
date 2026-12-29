# What "most valuable" can mean for three of the demos

Written by the market scout on 29 December 2026. Every outside page named here was read in full on that day. No agent and no person played a game for this study. The weights, the thresholds and the readings of the nine genres are hypotheses until friends have played. Cards such as G-46 stand in `docs/knowledge/game-design.md`.

## What the pages show

### Which small games for two get played again

| What was seen | Source | Evidence and its limit |
|---|---|---|
| Two friends played eight rounds of the starter's sample and five rounds of Same Potato. They praised the competition and the rule that is easy to recognise, and they expected to be bored after "6 or 7". | The owner's log, cards G-46 to G-48 | Human session, told by the owner. One evening. |
| Students played two games twice each. One game ended in two easy wins and the other in two close wins. Then they were told that there was time for one more game, and 69% chose the game with the close wins. | [Research Digest of the British Psychological Society](https://www.bps.org.uk/research-digest/why-risk-losing-more-fun-easy-win), 23 January 2015 | Desk research, a report on a study. The study itself refused the request and is unread. A hidden researcher controlled the scores. |
| A writer saw dozens, perhaps hundreds, of people play the fencing duel Nidhogg at events. First matches last a minute or less, then two minutes, and later ten. People go on playing "whether they win or lose", and a list of variants lengthens the life of the game. | [Tim Rogers, The A.V. Club](https://www.avclub.com/nidhogg-review-pc) | Desk research. One critic, who was making a rival game himself. |
| The maker of Nidhogg says that competitive players rarely change a plan that wins. His team gave every move several counters, so that even a new player can resist a plan once it is known. | [Engadget, nine developers](https://www.engadget.com/2015/03/26/making-multiplayer-magic/), 26 March 2015 | Desk research, a maker's words. |
| In the race game SpeedRunners a wheel changes one rule from about the fourth match on. The team says that levels take most of its time, and it measures a new level by "the amount of cursing during local playtesting". | [Casper van Est, Game Developer](https://www.gamedeveloper.com/design/designing-a-game-that-breaks-friendships-speedrunners-), 12 November 2013 | Desk research, a maker's words. |
| The makers of the kitchen game Overcooked knew that the game was right when friends "still wanted to play the game without us having to bribe them with pizza". | [Game Developer](https://www.gamedeveloper.com/design/road-to-the-igf-ghost-town-games-i-overcooked-i-), 10 February 2017 | Desk research, a maker's words. |

### Which ones a room watches

- **A ball and a goal.** The maker of Bombball understood the ball game Hokra from across a room at a party, and enjoyed watching as much as playing. For his own game he lists an obvious score, chances to come back, a clear picture and close calls. He never tested it with a room ([Edward McNeill](https://www.gamedeveloper.com/design/designing-a-new-esport), 25 January 2013).
- **A mishap that everybody sees.** Tim Rogers writes that almost nothing in Nidhogg is funnier for the watchers than a player who runs into the other one's sword.
- **A shout in the action.** Laughter was counted in a study of 50 pairs of strangers: 1.68 laughs a minute as rivals and 1.25 as a team in a game of searching by hand (card G-32). In a quiz the team laughed more than the rivals. The kind of task decides, so cooperation can be as loud as rivalry.

### Which ones get noticed at a jam

- **Games for one screen are rare among the entries and more frequent among the awarded ones.** In the team's stored list of 31,918 entries of Global Game Jam 2024 to 2026, 3.6% say in their description that people share one screen or that two people play. By the same search phrases it is 5 of the 37 awarded games that the list holds by name, about 13.5%. Limits: many entries leave the number of players out, some that name two players are played online or on a table, longer descriptions name it more often (7.3% of the entries with 1,200 characters or more), and the awarded games were collected by us from sites whose results can be read. (Agent measurement, `value-sources/count-shared-screen.py` in the lead's working folder, `.scratch/genre-demos/`, which git leaves out.)
- **Four of the awarded games for one screen are about pushing or hitting in an arena**: Chromask, Super Sumo Bubble Battle, Bubble Bash and Rusted Gauntlets. The six others are a thief in a dancing crowd, a race for words, one defender against attackers, two jesters who press combinations, a shooting game with phones, and a party game with a slot machine. No race to a finish, no shared clock against the game and no day and night stand among the ten (`docs/ggj-2027/RESEARCH.md`).
- **Audience votes go to both kinds.** Of the five audience winners of 2024 to 2026 whose rule is known, two are for two people at one computer and three are for one person. At [Malta in 2026](https://www.um.edu.mt/newspoint/learn/2026/ninegamescreatedin48hoursatmaltaglobalgamejam.html) everybody played nine games and voted for a two-player game, Ballroom Break-in. An older case: Cuddly Crown Chaos, where princes push each other from a tower, was the audience's favourite at [New York in 2015](https://gamecenter.nyu.edu/?p=10137).
- **One vote can decide.** At Nordic Game Jam 2015 each group held 14 or 15 games. One team had 11 votes, and the game with 12 went to the final ([Arda Cevik](https://www.gamedeveloper.com/production/nordic-game-jam-2015-how-i-survived-the-biggest-game-jam-in-the-world), 17 February 2015). A game has to be remembered after a dozen others.

## The five criteria

Each criterion gives a demo 0, 1 or 2 points. The points are multiplied by the weight, so the highest sum is 200.

| Criterion | What the owner counts on the evening | 2 points | 1 point | 0 points | Weight for the jam |
|---|---|---|---|---|---|
| **V1. The room reads it** | A friend who watches and has never seen the demo says after about ten seconds what wins. | Right after ten seconds | Right by the end of round one | Later, or wrong | 25 |
| **V2. The first laugh or shout** | The round in which somebody laughs or shouts for the first time, and whether it was a player or a watcher. | In round one | In round two or three | Later, or never | 25 |
| **V3. Another round** | The rounds played before somebody asks to stop. At the end of the evening: the demo that a pair picks when there is time for one more. | 8 or more | 5 to 7 | 4 or fewer | 20 |
| **V4. Named the next day** | The owner asks one question the next day: "Which of the games do you remember?" The owner writes the names in the order in which they come, and the words the friend uses. | More than half of the friends name it | At least one friend names it | Nobody names it | 15 |
| **V5. It takes a surprise theme** | After the last demo the owner reads two words aloud, for example "Repair" and "Transmission". For each demo a friend says what the game would be about under that word, within 30 seconds. | An answer for both words | An answer for one word | No answer | 15 |

### Why these weights

- **V1 and V2 weigh most.** On the large screen the game has two minutes, which is one or two rounds. In that time a room can see what wins, and it can laugh. It cannot see the seventh round.
- **V3 comes next.** Where people play the games before they vote, the wish for another round reaches the vote. It also answers the friends' concern directly. The 8 and the 5 in the table are the two counts of 28 December, the only ones the team has. On that evening there were two games. With six the counts may be lower, and the order of the demos then says more than the number.
- **V4 stands for the vote after many other games.** A friend who tells the game in one amusing sentence gives the team the sentence for the stage (card G-1).
- **V5 stands for the surprise.** The game of January is new, so what the demos hand on is a kind of game. In 2026 the awarded readings of "Mask" were rules (card G-2). A kind of game that takes any word saves hours on the opening day.

### How to keep the counts honest

- **A choice says more than a compliment.** In a study of how children rate games, almost half of the younger ones gave every game the best mark, and the authors call yes-or-no questions "rather flawed", because people like to agree. "Would you do it again?" gave the same picture as a ranking by fun ([Read and MacFarlane, 2006](https://typeset.io/pdf/using-the-fun-toolkit-and-other-survey-methods-to-gather-2dva4elf7s.pdf)). That adults who are friends of the maker are polite in the same way is our inference. The owner therefore asks for an order and for one more game, and leaves out "Did you like it?".
- **Funny people make every game funny.** The head of Jackbox Games says that testing among the studio's comedy writers gives "a lot of false positives", so the studio brings in groups from outside ([PC Gamer](https://www.pcgamer.com/games/is-the-game-funny-or-just-the-players-jackbox-ceo-says-they-get-a-lot-of-false-positives-with-a-staff-of-comedy-writers/), 14 November 2026). The counts compare the demos with each other among the same friends. They say little about other people.
- **Only the first look is fresh.** V1 counts for friends who have never seen the demo. Somebody who watched the first pair already knows the rule when the places change. With two friends and no watcher, each of the two says what wins after round one, and the best possible mark for V1 is then 1.
- **The order changes the result.** People are fresh at the first demo and tired at the last. A second evening begins with the fourth demo of the list. With two pairs, pair 1 plays the first three demos for as long as it likes while pair 2 watches, and pair 2 then plays three rounds of each. For the last three demos the pairs change these parts, so every demo has watchers who see it for the first time.
- **The count board does the counting.** Each demo shows on its result screen the rounds won by each player and the number of rounds played, draws included. The owner copies the last screen of a sitting. A board that shows 7 to 0 also tells why a pair stopped, and one that shows 4 to 3 fits the study of the close wins.
- **Time.** Eight rounds take 8 minutes with rounds of 45 seconds and 14 minutes with rounds of 90 seconds, when the result screen takes 15 seconds (our assumption). Six demos for one pair take 48 to 84 minutes. The three rounds of a second pair bring this to 66 to 116 minutes, and these three rounds stay out of the column "Rounds played".

## The nine genres on the five criteria

All of this table is a hypothesis of the market scout. "Sum" is the points multiplied by the weights. The points of each demo stand in `BRIEFS.md`.

| Genre | V1 room | V2 laugh | V3 again | V4 named | V5 theme | Sum |
|---|---|---|---|---|---|---|
| Bluff and simultaneous choice | 1 | 2 | 2 | 2 | 2 | 175 |
| Physics sport | 2 | 2 | 2 | 1 | 1 | 170 |
| Duel with counters | 1 | 2 | 2 | 1 | 2 | 160 |
| Buff and one big hit | 2 | 2 | 1 | 1 | 1 | 150 |
| Race or chase | 2 | 2 | 1 | 1 | 1 | 150 |
| Cooperation against the clock | 1 | 2 | 1 | 1 | 2 | 140 |
| Territory or puzzle versus | 2 | 1 | 1 | 1 | 1 | 125 |
| Day and night strategy | 1 | 1 | 2 | 1 | 1 | 120 |
| Rhythm or timing | 1 | 1 | 1 | 2 | 1 | 115 |

One step on V1 or V2 moves a sum by 25. Genres whose sums lie within 25 of each other are level for this table, and one evening can turn their order round. With five equal weights the same three genres stand at the top.

**Bluff and simultaneous choice.** The moment of discovery is one picture that players and room see together. Ballroom Break-in won the popular vote at Malta with a thief in a crowd. Such games are rare: about 2% of the one-screen entries use words such as "disguise", "bluff" or "guess" (a rough count by keywords). The designer of the betting game Cordial Minuet wants a rule where two players cannot "settle into an optimal rut" ([Game Developer](https://www.gamedeveloper.com/design/a-dance-with-the-devil-jason-rohrer-s-i-cordial-minuet-i-), 21 October 2014). Doubt: at one keyboard the rival sees the hands. A figure that hides among others keeps the secret better than a secret key press. A person who stands behind the players needs more than ten seconds when the rule has a hidden part.

**Physics sport.** A ball, a goal or an edge explains itself to a room. In three awarded games the players push each other: Super Sumo Bubble Battle, Bubble Bash and Cuddly Crown Chaos. A reporter wanted "just one more round" of the ball game Videoball ([PC Gamer](https://www.pcgamer.com/hands-on-with-videoball-a-local-multiplayer-electronic-sport-for-the-living-room/), 25 February 2014, both pages read; he played with four people). Doubt: pushing in an arena is common among jam games, so the object that is pushed has to be the joke. The team has two games near it, `who-put-me-in-reverse` and `out-you-go`.

**Duel with counters.** Nidhogg shows a duel that people watch and that grows with its players. Two awarded games of 2026 read "Mask" as powers that beat each other, Chromask and S.A.M. (S.A.M. is played online). This genre carries the owner's circle of counters. Doubt: a circle of three has to be learned, and a room does not learn it in ten seconds unless the pictures explain it. About a third of the one-screen entries call themselves a fight, a duel or a battle, so a friend may mix it up with others the next day.

**Buff and one big hit.** One thing that grows and one hit that everybody waits for make a picture that a room reads, and the hit is the place for a shout. It carries the owner's third trick. No page read for this study shows such a game for two that was played again or awarded. Doubt: once the players know the best number of preparations, every round looks the same (card G-15), and the game then depends on what interrupts the preparation. `bless-you` and `half-of-your-teapot` are near it.

**Race or chase.** Who is ahead is visible without words, and SpeedRunners shows the shouting. Doubt: its makers put most of their time into levels, and three hours give room for one or two. A change of one rule from the fourth round on is the cheaper way to a seventh round that differs. No race stands among the ten awarded one-screen games.

**Cooperation against the clock.** Two people who shout orders are a show of their own, and Overcooked grew from that idea. A shared stake takes almost any theme. It is also the reading that differs most from what the friends praised, which was competition. Doubt: a tally of rounds won means little when both win or lose together, so the count board needs another number, such as the best night of the pair. About 18% of the one-screen entries use words such as "together" or "co-op", and in none of the ten awarded games do two players work together against a clock.

**Territory or puzzle versus.** Two colours on one field show the score as a picture. Doubt: the gains are small and steady, so there is seldom one moment to shout about. MasquePaint, a game of filling the space, stood beside Ballroom Break-in at Malta, and the vote went to the thief. The team has `get-off-my-lawn`.

**Day and night strategy.** What a player builds by day makes each night different, which is a good reason for another round, and it is the owner's first trick. Doubt: a round of 45 to 90 seconds holds two kinds of play, so a room has to understand two rules in two minutes, and the day is quiet. The team has `lovely-neighbours` with the same clock. This genre may serve an evening among friends better than two minutes on a stage.

**Rhythm or timing.** A friend praised a sound on 28 December, and this genre makes the sound the reason to play. Only 3% of the one-screen entries name rhythm or a beat, so a friend may remember it for being different. Clash of Clowns, with dancing and key combinations, took second place at its site. Doubt: the makers of the rhythm fight God of Rock found that the players "were still facing off against the track", until special moves let them disturb each other ([Game Developer](https://www.gamedeveloper.com/design/deep-dive-balancing-the-genre-bending-rhythm-and-fighting-in-god-of-rock), 11 May 2023). A demo of this kind needs an act against the rival from the first bar. The loudspeaker and the delay of the laptop decide part of the result.

## How six demos become three

1. The friends decide first. Each friend's first place gives 3 points, the second 2 and the third 1. The two demos with the most points are in.
2. The third place goes to the next demo in which the two players stand to each other in another way than in the first two. There are three such ways here: they act against each other in the open, they hide something from each other, or they share one stake. Three demos of one way would teach the team one thing for a theme that nobody knows yet.
3. The sum of V1 to V5 decides a tie. When a demo leads the sum and is missing among the three, the lead shows the owner both lists, and the owner picks.

The two friends of 28 December come again on 2 January, and that day needs their first look. What is made for 2 January therefore stays out of the evening with the demos.

## A find that nobody asked for

People expect a repeated pleasure to be duller than it turns out to be. In three of seven experiments by Ed O'Brien, people visited an exhibition, watched a film or played a small game, and then either predicted a second time or lived it. The prediction was too dark in all three. In the game, people played five times in a row and expected each round to be less fun than it was. The fun still went down from round to round. This rests on two reports read in full, [Chicago Booth Review](https://www.chicagobooth.edu/review/why-repeat-experiences-are-underrated), 25 September 2019, and [Everyday Psychology](https://everydaypsych.com/repeat/). The study itself is unread. Its people played alone, and that it holds for two friends at one keyboard is our inference.

The friends' "maybe 6 or 7" is such a prediction, so the count can come out higher. A small trial for the last demo of the evening: after round one the owner asks each friend how many more rounds they would play, writes the number down and says nothing more. The rounds that they then play stand beside it. When the count is higher than the number in most cases, the team listens to the count.

## The half page for the evening

It stands in `EVENING.md`.

## Pages the owner can open

itch.io refused the requests on 29 December, so its lists of browser games for two at one keyboard are unread. They show what players rate highest: https://itch.io/games/top-rated/free/html5/input-keyboard/platform-web/tag-local-multiplayer

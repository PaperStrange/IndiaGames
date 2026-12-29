# Six demos in six genres: why these briefs exist

Written by the game master on 29 December 2026. This folder stands on the checkpoint branch `checkpoint/genre-demos-direction-2026-12-29` and stays out of `main`.

| File | What it holds |
|---|---|
| `README.md` | The reason, the seven conditions, the six demos in one table, how three of them are chosen, the evidence |
| `BRIEFS.md` | The parts that all six share, the six briefs, two reserves, and what was measured |
| `EVENING.md` | The half page that the owner fills in on an evening with friends |
| `VALUE.md` | A study of what "most valuable" can mean, with five criteria to count |
| `DIRECTION.md` | A study of game direction: what keeps a small game for two alive past its seventh round |
| `LOOKS.md` | A study of the look: six looks, ten rules with numbers |
| `SOUND.md` | A study of the sound: five textures, rules for the sound of the main action |
| `INVENTORY.md` | All playable games of the team, with their rules and genres |

Two demos for one player have briefs of their own on the branch `checkpoint/genre-demos-solo-2026-12-29`.

## The owner's request

On 29 December 2026 the owner wrote:

> There are not much time ahead the rehearsal, I would try to gather more friends to play on our demos and I need you to self improve on game director and art design, then help me out to roll out several game genres and finally focusing on most valuable three is enough

The rehearsal is on 2 January 2027. Global Game Jam 2027 follows at the end of January: a new browser game from a surprise theme in 48 hours, shown for two minutes on a large screen.

## What people said

On 28 December 2026 two friends of the owner played the starter's sample for eight rounds and Same Potato for five rounds, at the owner's laptop. The owner told the team about it:

> my friend told me it was so attractive in multiplayer's mod due to the competition and easy recognition on game ruler and it was prefectlyserved as mini casual game for killing time with friends. However, due to the lack of content and simple winning strategies, people may get bored after playing maybe 6 or 7 (It was also strange there was not a count board, which was common on party game)

On the sound:

> one of them think it is satisfying to listen the sound on game 4, saying near the experience of AMSR, which is famous used in fruit ninja

> the ASMR sound is likely referring to white noise such as knife cutting on the fruit, raining, bell singing while the wind blowing and so on

The first sentence on the sound is a friend's word about Same Potato, and the second one is the owner's description. The words of 28 December stand unchanged in `docs/knowledge/play-notes.md` under "Play logs".

## The seven conditions

They are the lead's translation of those words, and every demo has to meet them.

| Condition | Text |
|---|---|
| C1 | The rule is recognised within ten seconds: a picture of the tenth second shows what can be won or lost. |
| C2 | Two players at one keyboard feel each other at every moment: competition, or a stake that both share. |
| C3 | A count board: a tally of rounds won across the sitting, on the result screen and on the title. |
| C4 | Two ways to win, and each has a counter, so that no single strategy wins every round. |
| C5 | Something named differs between the first and the seventh round. |
| C6 | The main action has one textured sound that pleases by itself and differs a little each time. |
| C7 | A round lasts 45 to 90 seconds. |

## The six demos

| | Demo | Genre | What the two do | Two ways to win [M] | Round seven | Look | Sound of the main action | Hours of agents |
|---|---|---|---|---|---|---|---|---|
| 1 | Was That Your Hand? | Bluff | Reach for the cake, for the other plate, or guard with a fork, all in the dark | Eat or steal, level at 48 : 47 | "Half of Everything" | House lights | A hand over cloth and crumbs | 2 h 40 |
| 2 | Mind the Piano! | Ball sport | Strike one grand piano back and forth over a wall | Far or short, level at 49 : 44 | "Goodnight: a feather bed" | Warning sign | Piano strings | 3 h 25 |
| 3 | I Said Half! | Slicing | Cut a fruit, and jump onto the piece that the other one cuts | The knife or the rider; small quick cuts answer the rider | "Golden Crust" | One unbroken line | A blade through fruit | 3 h 20 |
| 4 | Now YOU Run! | Chase | Become mouse, cat or elephant, and catch the one who fears you | Eat or guard; speed answers the guard | "One Pad" | Slant | Claws on wood | 2 h 35 |
| 5 | That's My Chair! | Race | Sit down first when the music stops | Keep your place or hunt; walking round the chair answers the hunt | "Quick Hands" | Lit window | Glass bells under the feet | 2 h 45, unchecked |
| 6 | The Last Bite Is Mine! | Duel by command | Let a tooth grow or bite, and take the last layer | Small bites or the long tooth, level at 41 : 47 | "The Whole Ham" | Bite | Teeth through a crust | 2 h 50 |

The part that all six share takes 1 hour 15 minutes before the six begin. A first playable stands at minute 90 at the latest.

Demo 4 carries the owner's trick "Circle of counters" and demo 6 "Stack, then strike". "Build by day, hold by night" is playable in `lovely-neighbours`, and `BRIEFS.md` says why no demo of this slate carries it. The look of demo 2 and the rules of demos 1, 2 and 5 come from outside what the owner has asked for.

**The two reserves** are Don't You Dare! (`dont-you-dare`), a cat who pushes china off a shelf against a butler who saves it, and Pull, Don't Push! (`pull-dont-push`), a duel with one long saw.

## How six become three

People decide, after they have played. `EVENING.md` is the sheet.

1. Each friend writes a first, a second and a third place, alone. They give 3, 2 and 1 points. The two demos with the most points are in.
2. The third place goes to the next demo in which the two players stand to each other in another way than in the first two: they act against each other in the open, they hide something from each other, or they share one stake. On this slate only Was That Your Hand? is of the second kind, and none is of the third.
3. The sum of the five criteria in `VALUE.md` decides a tie. When a demo leads the sum and is missing among the three, the lead shows the owner both lists, and the owner picks.

Two limits come from the briefs. At most one of Now YOU Run! and The Last Bite Is Mine! keeps its look, because Slant and Bite are one family. Mind the Piano! and the team's `yours-i-think` count as one kind of game.

**Who plays.** The two friends of 28 December come again on 2 January and need a first look at what is made that day. That game stays out of the evening with the demos. They already know the starter's sample, which is the nearest game to Now YOU Run!.

## The evidence class of every statement

| Statement | Class | Limits |
|---|---|---|
| The words of the owner and of the friends | Human session, told by the owner (28 December), and the owner's direction (29 December) | One session, two games, nothing recorded, not watched by the team. Cards G-46 to G-49 and M-9 |
| The conditions C1 to C7 | The lead's translation of those words | The owner has not confirmed it |
| Every pair such as 48 : 47 and every number with the mark [M] | Agent model | Bots with one fixed plan each. A model shows which plan beats which, and says nothing on fun |
| Hours | An engineer's estimate, from the times of five first playables on this starter. The game master's own estimate for That's My Chair! | No demo of this slate has been built |
| Look numbers and loudness | Agent measurement, on samples, trial files and rendered sounds | Measured on drawings and sounds of trials; no demo exists yet |
| Every sentence on fun, laughter, understanding, a pleasing sound, or how a look is felt | Hypothesis, also where the mark [H] is missing | Nobody has played any of the eight games |
| The points V1 to V5 of the six demos | Hypothesis of the game master | They wait for the evening |
| What an outside source says | Desk research. Each study names its sources and what of them was read | Mostly makers about their own games |
| A number called a team's figure | Chosen by the team | It waits for people |

## What is open

- A person's ear for the blade of I Said Half!, before or during its build.
- Two people with fifteen nights of Was That Your Hand? on paper: how often does one see the other one's choice?
- The keys of the laptop with three keys held by each player (`docs/ggj-2027/sheets/laptop-check.md`, step 1).
- An engineer's look at the hours of That's My Chair!.
- Titles are searched by a person before a name goes public.

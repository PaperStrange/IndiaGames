# Open After Ten

**The feeling: worry.** It comes at about second 6 of the first night, when a waiting neighbour is down to two blocks of light and the machine part begins to blink. The sign that a watcher sees: the player leaves the person in front of them half served, turns to the one who blinks, or says "wait, wait". (A hypothesis until people play.)

**The best plan is** to read both lines of the morning news, hang the sign that they favour, and on night 7 the sign that the neighbours' gifts favour: 481 coins at the end of the week with a practised hand and 148 with a newcomer's. The plans that keep one sign end lower: always WILD with 406 and 82, always SEALED with 274 and 6. **It is beaten by** the same plan with a second blade bought on the way: 502 and 198. Inside a night the best plan under WILD is one wild cut after another, and it is beaten by turning away from the moths, which come after a counted number of wild cuts: on night 7 a player who turns away earns 147, and one who cuts on earns 134. (Agent model, 200 nights and 100 weeks a cell, `node tests/measure-week.mjs 200 100`.)

**Three numbers of a second version**, to change while guests are there. They stand in `SECOND_VERSION` at the end of `src/tuning.js`, and `node tests/measure-second.mjs` measured each one alone (100 nights, 60 weeks a cell).

| Number | From → to | Change it when | The best plan and the best other plan, practised | The same, newcomer | Newcomer's weeks that stay open |
|---|---|---|---|---|---|
| none | | | 480 / 413 | 151 / 97 | 100% |
| `knife.cleanSeconds` | 0.15 → 0.2 | three presses in a row miss the glow | 487 / 416 | 155 / 97 | 100% |
| `moths.arriveSeconds` | 2 to 4 → 3 to 5 | nobody turns away from the moths | 467 / 403 | 144 / 93 | 100% |
| `rents` | 40 … 150 → 45, 70, 90, 110, 130, 150, 165 | the rent is paid every night without a worry | 410 / 343 | 81 / 32 | 100% |

The question for people: **"Was there anything you did not want to lose?"**

## Brief

- Theme or brief: a shop in which the player looks after something and can lose it. The first of three genre demos for friends of the owner.
- Who plays: one person, with a keyboard, a mouse, a finger or a gamepad. A week takes about nine minutes.
- What the player does: cut glowing fruit for neighbours whose machine hands, eyes and legs run out of light, before the light goes out and before the rent is due.
- The verb: cut in the moment in which the glow passes under the knife.
- Why they would play it: each waiting person is a small clock, and one look decides who comes next. (Hypothesis.)
- Why this over the alternatives: one key cuts, the shop gives a reason to change the plan every morning, and a week ends within one sitting. (Hypothesis.)
- The distinctive experience: the neighbours' light is the score, the clock and the lamp of the street at once. (Hypothesis.)
- The one strength visitors should remember: open, the owner names it.

## The world

In the city of Pellmoor the power company Tollbright switches the lower streets off at ten. Many people there have a machine part, and it stops when its light is gone. One kind of fruit holds light. **Sealed** fruit comes from the company and takes work. **Wild** fruit grows on the roofs, is quick to cut and is forbidden. Light leaks out of a cut wild fruit, and the moths of the dark streets come to it. The counter stands on Sconce Street and opens after ten.

Every person, line, drawing, sound and rule text is the team's own.

- **Wenna**, a baker with one machine hand. It was her mother's hand. Sealed light keeps it steady and lets it forget; wild light wakes what it remembers. She comes on the nights 1, 2 and 3.
- **Osric**, the lamplighter, who lights his street from the lamp in his own chest and cannot pay. He comes on the nights 2, 4 and 5.
- **Mirrin**, who sells old parts, and **Lorcan**, a performer who has retired, are regulars with one line each.

## The night, 60 seconds

| Value | Wild | Sealed |
|---|---|---|
| Clean cuts for one piece | 1 | 3 |
| The raw piece costs, at the first clean cut | 0 | 3 |
| The customer pays | 3 | 10 |
| The customer's light lasts | 8 s | 14 s |
| One comes about every | 2.4 s under WILD | 3.6 s under SEALED |

1. The glow passes under the knife once a second. A press within 0.15 seconds of that moment is a clean cut. Another press is dull, and the knife sticks for 0.6 seconds. After a clean cut the knife rests for 0.5 seconds, and a press is refused without a cost.
2. The light of every waiting person goes down, the one in front of the knife included. It is drawn as eight blocks on the machine part, which blinks at the last two.
3. A person who is served with more than half of the light left pays 2 more. A person whose light goes out leaves, and the shop loses 2.
4. The player turns with Left and Right or by a tap. A begun piece waits in front of its owner. At the left end is the shelf, where two pieces can be cut ahead; any press hands a ready piece over.
5. **The moths.** Each finished wild cut brings one moth to the lamp, and each finished sealed piece sends one away. The places at the lamp can be counted: six on a usual night. When they are full, the swarm arrives within 2 to 4 seconds. One moth before that, a line warns: "One more wild cut calls the moths". With a wild piece under the knife the moths drink 5 blocks of light from every waiting person and cover the board for 6 seconds. In front of a sealed customer or at the shelf the player is safe, and the swarm passes.
6. From second 36 people come faster.
7. At the end the rent is due: 40, 65, 80, 100, 120, 135, 150. When the till cannot pay, the shop closes and the week is over.
8. Every change of the till has its words: "Stock −3" at the first cut of a sealed piece, "Gone −2" at a person who leaves, "+5" at a sale. The ledger gives each night four sums: tools, profit, rent and what is left.

## The morning, up to 25 seconds

From night 2 on: two lines of news, the sign on the door, and at most one tool. When the time is up the shop opens by itself and buys nothing. The first night starts at once.

| Night | Money line | Other line | What changes |
|---|---|---|---|
| 1 `opening` | | | |
| 2 `moth-week` | Sealed fruit costs you 2 less. | Moth week: they swarm after 3 wild cuts. | sealed cost 1, 3 places at the lamp |
| 3 `weak-power` | Wild pays 3 more. | Weak power: slow glow, slow maker. Moths drink nothing. | a pass every 2 seconds, the maker takes twice as long |
| 4 `swarm-night` | Wild pays 1 more. | Swarm night: moths swarm after very few wild cuts. | 1 place |
| 5 `pay-day` | Sealed pays 6 more. | Cold wind: they swarm only after many wild cuts. | 8 places |
| 6 `rain` | Sealed pays 1 more. | Rain: under a SEALED sign, few people come. | under SEALED people come 4 times as slowly, 4 places |
| 7 `lights-out` | Wild pays 1 more. | All lamps are off. Moths swarm soon and drink all the light. | 2 places, 8 blocks, the board is covered for 8 seconds |

| Tool | What it does | Price |
|---|---|---|
| `maker` | puts a piece of the sign's fruit on the shelf, wild every 6 seconds, sealed every 10 seconds for its cost | 30 |
| `second-blade` | a sealed piece needs two cuts | 80 |
| `basket` | one wild cut gives a second wild piece for the shelf, when it has room | 20 |

| Story | The second answer | What stays in the shop |
|---|---|---|
| `hand`, Wenna | SEALED | `vine`: nine ready wild pieces a night |
| | WILD | `cutting-hand`: fifteen times a night a hand joins the first cut of a sealed piece |
| `lamp`, Osric | GIVE IT | `street-lamp`: two more places at the lamp |
| | SAY NO | `dark-street`: sealed pays 2 more, wild 1 less |

A missed visit comes back on the next night. Four endings can be found over several weeks. After a week the best week and the endings stay, and the nights 3 to 6 change their order. A week that ends with 250 coins or more raises the next rents by half.

## The model

Bots play the build's own rules. "Practised": looks 0.5 seconds at a person and misses 3% of the glows. "Newcomer": 2 seconds and 20%. Both hands are guesses. No figure here says anything about fun.

| Night, no tools | Practised, wild / sealed | Lead | Newcomer, wild / sealed | Lead |
|---|---|---|---|---|
| opening | 149 / 142 | wild 4% | 98 / 101 | sealed 4% |
| moth-week | 150 / 172 | sealed 15% | 97 / 124 | sealed 28% |
| weak-power | 138 / 70 | wild 99% | 123 / 52 | wild 137% |
| swarm-night | 106 / 143 | sealed 35% | 65 / 101 | sealed 54% |
| pay-day | 178 / 227 | sealed 27% | 124 / 168 | sealed 35% |
| rain | 150 / 39 | wild 281% | 98 / 38 | wild 160% |
| lights-out | 147 / 145 | wild 1% | 90 / 104 | sealed 15% |

| The week, no tools | Practised, coins (weeks that stay open) | Newcomer |
|---|---|---|
| reads both lines and the own shop | 481 (100%) | 148 (100%) |
| follows the money line | 355 (100%) | 71 (97%) |
| follows the other line | 417 (100%) | 95 (100%) |
| always wild | 406 (100%) | 82 (99%) |
| always sealed | 274 (100%) | 6 (33%) |
| turns every night, sealed first | 359 (100%) | 33 (87%) |
| turns every night, wild first | 324 (100%) | 44 (90%) |
| the wrong sign every night | 199 (100%) | 0 (0%) |

| Night 7 with two gifts | Practised, wild / sealed | Newcomer, wild / sealed |
|---|---|---|
| vine and street-lamp | 166 / 146 | 119 / 104 |
| cutting-hand and dark-street | 137 / 181 | 84 / 155 |
| cutting-hand and street-lamp | 166 / 155 | 109 / 132 |
| vine and dark-street | 143 / 170 | 104 / 123 |

| One tool in the week, coins | none | maker | second-blade | basket |
|---|---|---|---|---|
| practised, always wild | 406 | 428 | 400 | 452 |
| practised, reads both lines and the own shop | 481 | 493 | 502 | 492 |
| newcomer, reads both lines and the own shop | 148 | 184 | 198 | 128 |

Two places where the model shows a weak rule: on `swarm-night` a practised hand that cuts on under WILD earns 133, and one that turns away 106, so there the moths are a bet that pays; and a basket costs a newcomer more than it brings within one week.

`npm test` stops when one of these no longer holds: each sign leads by 15% on two or more of the nights 2 to 6; the best plan ends the week 10% above every other plan; the gifts decide the sign of night 7; turning away from the swarm pays on night 7; a newcomer has the first coin by second 7.5 on nine nights of ten; a player who does nothing closes on night 1.

## Scope

- Must: the bench, the counter with three people, the rent, end and next night. Built.
- Should: the sign, the news, the moths, the tools, two stories, the ledger of the best week. Built.
- Left out: the brief's third story (`parcel`).
- Cut first: the lamplighter's story, then the basket, then the work at the shelf.

## Look

House lights: a dark street, a counter of dark warm wood as the one warm surface, coral for wild and mint for sealed. The eye should meet the person in trouble first: at two blocks of light or fewer a bright ring blinks round the machine part, and the face gets wide eyes and an open mouth. With reduced motion the ring stays on. On the title Wenna stands with full light beside Osric, whose light blinks. The street shows again on the ledger page of the nights 1 to 4, lit after a paid rent and dark after a closed shop. Each served person lights a window behind the counter in the colour of the fruit, and a person who leaves in the dark turns one off. When the rent is paid, every window is lit; when the shop closes, all are dark. Shape carries what colour carries: a wild piece is round with a leaf, a sealed one is a square with a label.

## Evidence

- Agent checks: see `CHECKPOINT.md` for the commit of the last full check. All of it is automated demo QA.
- Human sessions: none yet.
- Open for people: whether the worry comes, the sound, the look, the Japanese and Chinese texts (agent drafts), a phone or tablet in a hand, a gamepad.

## Gates

The owner writes each row, with the date, the build and what happened.

| Gate | Passed when | Result, written by the owner |
|---|---|---|
| 1. A premise that fits one sentence | A stranger hears the sentence once and says it back. | not tested |
| 2. The theme is the rule | A player names the theme after playing, with no hint. | not tested |
| 3. Two players at one screen (a pitch for two players) | Two people finish a round on one laptop with no help. | does not apply |
| 4. Small, and finished | A full round, from start to restart, plays by hour 3. | not tested |
| 5. One strength people remember | Visitors name what stood out, and it is the one strength the owner named in the brief. | not tested |
| 6. Ready for the booth | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. | not tested |

## Credits and tools

- People: PaperStrange (owner), who asked for the demos and picked the look.
- AI tools: the design, the texts, the code, the drawings in code and the sounds in code were made by the agent team with Claude.
- Third-party assets: none.
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for the versions and each package for its licence).

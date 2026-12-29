# Briefs: two demos for one player, and one reserve

Written by the game master on 29 December 2026.

| | Id | Title | Genre | Look | Sound of the main action | Hours, estimated |
|---|---|---|---|---|---|---|
| Demo 1 | `open-after-ten` | Open After Ten | Shopkeeper sim with a workbench and side stories | House lights | A blade through fruit | About 4, with two engineers |
| Demo 2 | `mind-the-neighbours` | Mind the Neighbours | Balancing and demolition | Slant | A chisel in old brick | 3 to 3.75, with one engineer |
| Reserve | `the-hill-is-asleep` | The Hill Is Asleep | A run with a rising target | One unbroken line | Chimes in the wind | 3.5 to 4.25, with one engineer |

**Why this order.** Open After Ten is the kind of game that the owner named. Mind the Neighbours gives the hands something to do in every second, and its danger can be read without a text. [H] The Hill Is Asleep needs a new look file and more reading, so it waits as the reserve.

**How to read the marks.** [M] is an agent model or a measurement by an agent. [H] is a hypothesis about fun, sound or understanding. [E] is the estimate of a gameplay engineer, made from the measured times of four games on the same starter. No person has played any of the three, so each sentence on what a player feels is a hypothesis. "Practised" and "newcomer" are two bots whose speed is a guess. A number without a mark is a starting value. G-numbers are cards of `docs/knowledge/game-design.md`.

**Where the numbers come from.** Three models play the rules: the shop and the wall in steps of 1/60 of a second, the hill gust by gust. They lie in the lead's working folder, `.scratch/genre-demos/solo/final-model/`, which git leaves out:

| Command | Cells | Output |
|---|---|---|
| `node shop-week.mjs shop.json` | 200 nights | `shop-final.txt` |
| `node wall.mjs wall.json` | 300 days | `wall-final.txt` |
| `node wall.mjs wall-short-pause.json` | 300 days | `wall-short-pause.txt` |
| `node hill.mjs hill.json` | 400 nights | `hill-final.txt` |

This file holds every rule value, so a team can build from it alone. With the model at hand, `src/tuning.js` starts from the `.json` file.

## What all three demos share

| Question | Answer |
|---|---|
| Players | `OFFERED_MODES = ['solo']` in `src/modes.js` |
| Rounds | One night or day is one round of the starter. The number of the night is read from the ledger when the play scene is created, so `over-scene.js` still hands over only `mode` and `inputs`, and the road from title to round to result stays as the browser suites walk it. |
| Ledger | `src/ledger.js`, about 40 lines, with the pure functions `createLedger()`, `addLine(ledger, line)`, `startWeek(ledger)` and `bestWeek(ledger)`. The value lies in the registry of the Phaser game, so a browser check reads `window.game.registry.get('ledger')`. A reload of the page clears it, and the title says "This sitting" above it. The first team writes it by minute 60 and hands it to the others. |
| Result screen | It becomes the page of the ledger. It keeps the hold of 2 seconds (`input.resultHoldSeconds`), and one press after the hold skips it. |
| Random choice of a sound | It uses a generator of its own. Drawn from `Phaser.Math.RND`, it would change who comes next, and only when the sound is on. |
| Delay of the sound | `playSound` in `src/sounds.js` hands over `Tone.now()`, which lies 0.1 seconds ahead. `Tone.immediate()` runs in its place; the quick, the session, the layout and the main check passed with it. [M] The sound check gives the same answer with both, so a hand and an ear judge the delay. |
| A press without effect | It gives the sound and the mark `refused`. |
| A bot that steps with the arrow keys | It lets go between two equal steps, because one press is one step and `playToEnd` holds a key as long as the bot asks for it. |
| Reduced motion | Every effect has a form at rest. Nothing shakes. |
| Tests of whole weeks | The table of condition S4 runs in `npm test`. The larger tables go into `tests/measure-week.mjs`, which somebody starts by hand. |

**English alone needs four small changes before minute 0.** With `en` as the only entry of `LOCALES`, the title never shows in a browser set to Chinese or Japanese. [M] The changes were tried in a copy of the starter: the title shows in browsers set to all three languages, 61 unit tests pass, and the layout check and the 42 checks of the main suite for one player pass. [M]

| Place | Change |
|---|---|
| `toSupportedLocale` in `src/i18n.js` | `return LOCALES.find((locale) => detected.startsWith(locale.slice(0, 2))) ?? 'en';` |
| `tests/i18n.test.mjs`, last test | It goes through `LOCALES.filter((name) => name !== 'en')` |
| `buildLongNames` in `tests/layout-browser.mjs` | It keeps only the names whose language is in `LOCALES` |
| The walk through the languages in `tests/browser.mjs` | It goes through `[...LOCALES.slice(1), LOCALES[0]]` |

The first test of `tests/locales.test.mjs` then expects `['en']`. Japanese and Simplified Chinese are due before a demo is released. The lead says yes or no to English alone before minute 0.

---

# Demo 1: Open After Ten

**Id:** `open-after-ten`. **Genre:** shopkeeper sim with a workbench, in a cyberpunk city of the team's own.

**What the player does, in one sentence.** You cut glowing fruit for neighbours whose machine hands, eyes and legs are running out of light, and you serve them before the light goes out and before the rent is due.

**The fun part.** Your own sale gives somebody away, and you see it on the next night. [H]

**The setting.** In the city of Pellmoor the power company Tollbright switches the lower streets off at ten every night. Many people there have a machine part, and it stops when its light is gone. One kind of fruit holds light. **Sealed** fruit comes from the company, is legal and takes work. **Wild** fruit grows on the roofs, is quick to cut and is forbidden. Your counter stands on Sconce Street and opens after ten.

## The picture of the tenth second

It is dark, and only the counter is lit. A knife hangs over a cut fruit, and a bright line of light slides through the fruit towards the blade. Three neighbours stand behind the counter. An old man's machine hand is still bright to the wrist. The leg of the woman in the middle is lit up to the ankle. The eye of the boy at the right blinks. Beside each of them hangs what they want: a leaf or a square label. Six coins of the first sale still turn on the counter. The till reads 16, and beside it stands "Rent 25".

**To win:** nine more coins, and the shop opens tomorrow. **To lose:** the boy, whose light is nearly gone, and two coins with him.

## The rule

**A sale.**

| Value | Wild | Sealed |
|---|---|---|
| Clean cuts for one piece | 1 | 3 |
| The raw piece costs, at the first clean cut | 0 | 3 |
| The customer pays | 4 | 10 |
| The customer's light lasts | 8 s | 14 s |
| One comes about every | 2.1 s under the wild sign | 3.6 s under the sealed sign |

1. The light of each waiting customer goes down. It is drawn as eight blocks on the machine part. The light of the customer whom the player has turned to stands still.
2. The glow passes under the knife once a second, for the first time one second after the piece lies on the board. A press within 0.15 seconds of that moment is a **clean cut**. A press at another moment is a **dull cut**: it does not count, and the knife sticks for 0.6 seconds.
3. **One pass gives at most one clean cut.** For 0.5 seconds after a clean cut the knife rests, and a press is refused without a cost.
4. The last cut hands the piece over. The hand is free again after 0.5 seconds.
5. The player may turn to somebody else in the middle of a piece. Every cut stays, and the piece waits in front of its customer.
6. A customer who is served while more than half of the light is left adds **2 thank-you coins**.
7. A customer whose light goes out leaves, and the shop loses **2 coins**. A piece that was begun for this customer is lost.

**Who comes.** Three places stand at the counter. The first customer comes at 0.8 seconds. The time to the next one lies between 0.6 and 1.4 times the value in the table. Until second 36 the times are 1.15 times as long, and from then on 0.6 times: this is the rush. Four in five customers want the fruit of the sign on the door. When all places are taken, the newcomer walks on, and this costs nothing.

**The meter and the check.** The meter has dots, six on a usual night, and a tag with the price of being caught, 10 coins on a usual night. Each wild sale lights a dot, and each sealed sale puts one out. When the last dot is lit, the word CHECK! appears, and between 1 and 6 seconds later the company's search light sweeps over the counter. A wild piece under the knife is taken, and the price on the tag is paid; the customer stays. Wild pieces on the shelf are taken and cost nothing more. The meter then starts at zero. The player can turn to a sealed customer, turn to the shelf, or risk one more wild cut.

**The shelf.** It has two places and stands left of the first customer. A player who turns to it cuts pieces of the sign's fruit ahead. When the player turns to a customer who wants a piece that lies ready, it slides onto the board, and any press hands it over.

**The workshop.** From night 2 on, one thing can be bought each morning, and the counter has room for two of the three. So the player builds a shop for wild fruit, for sealed fruit, or for both.

| Tool id | What it does | Price | An average night with it, wild and sealed sign [M] |
|---|---|---|---|
| `maker` | A machine that puts a piece of the sign's fruit on the shelf: wild every 8 seconds, sealed every 18 seconds for the 3 coins of the raw piece. It stands still while the shelf is full | 35 | +10%, +14% |
| `second-blade` | A sealed piece needs two cuts in place of three | 45 | +9%, +20% |
| `basket` | One clean cut gives two wild pieces: one for the customer and one for the shelf, when it has room | 20 | +12%, +1% |

**The week.** The player starts with 10 coins. The rent is due at the end of each night: 25, 45, 55, 65, 80, 90, 100. When the till cannot pay, the shop closes and the week is over. One press opens a new week on night 1.

| Night | Money line | Other line | What changes |
|---|---|---|---|
| 1. Opening | None. The sign is already on WILD, and the night starts at once | | |
| 2. Meter week | "Sealed fruit costs 2 less." | "The check comes after 3 wild." | Sealed raw piece costs 1, meter 3 dots |
| 3. Weak power | "Wild pays 3 more." | "Weak power: the glow is slow." | The glow passes every 2 seconds, the maker takes twice as long. Meter 2 dots, being caught costs 0 |
| 4. Inspection | "Wild pays 1 more." | "The check comes after every wild sale." | Meter 1 dot |
| 5. Pay day | "Sealed pays 6 more." | "The check comes only after 8 wild." | Meter 8 dots |
| 6. Rain | "Sealed pays 1 more." | "Rain: few people want sealed fruit." | Under the sealed sign customers come 4 times as slowly. Meter 4 dots |
| 7. Lights Out | "Wild pays 2 more." | "The check comes after 2 wild and costs 25." | Meter 2 dots, being caught costs 25 |

On night 4 and night 6 the two lines pull in opposite directions, and the other line weighs more. On night 5 they pull in opposite directions too, and the money line weighs more. The better sign of night 7 depends on what the player's own neighbours have left in the shop.

**The second week.** The nights 3 to 6 come in a shuffled order, and an order in which the better sign changes on every night is drawn again. When the week before ended with 250 coins or more, each rent is 1.5 times as high, rounded up: 38, 68, 83, 98, 120, 135, 150. The gifts of the stories and the tools start again from nothing. The best week so far stands beside the till as the thing to beat.

## The input

| Key | Finger or mouse | In the night | In the morning |
|---|---|---|---|
| Left, Right | Tap a person, the shelf, or a side of the door sign | Turns to that place | Turns the sign to WILD or SEALED |
| Up, Down | Tap one of the two signs, or a tool | Answers a story customer | Goes through "nothing" and the tools for sale |
| Space | Tap the board, or the door | Cuts | Opens the shop and pays for the marked tool |

Left and Right go from place to place and skip a place where nobody stands. The first customer of night 1 is chosen from the start. After each sale nobody is chosen until the player turns. A press of Space with a bare board is refused, and the waiting people light up for a moment. The morning opens the shop by itself after 15 seconds and then buys nothing.

## The seven conditions

**S1. Clear within ten seconds.** Night 1 starts without a morning. Three lines teach it, one after the other in the same place:

1. "Cut when the glow is under the knife", until the first sale.
2. "Turn to the next person, before the light goes out", until the first turn.
3. "Pay the rent to open tomorrow", which stays under the clock.

*Test:* over 200 nights the newcomer bot has its first coin by second 7.5 in 90% of them (by second 6.7 in the model, and at 4.7 on average [M]). *Count:* each object on the screen at second 10 is a customer, the fruit, the knife, the shelf, the money, the meter or the clock. *Person:* "What can you lose?" is answered with a customer, coins or the shop.

**S2. Something at stake at every moment.** Lights go down, the meter fills, the rent waits. *Test:* the bot that presses nothing closes on night 1 (it loses 30 coins on customers who leave [M]). The longest time on night 1 without a customer who comes, pays or leaves is 5 seconds or less on average (2.8 under the wild sign and 4.3 under the sealed sign [M]). The rain with the sealed sign has a gap of 18 seconds [M]: this is the price of the wrong sign, and the player sees the street stay dark.

**S3. A ledger across the sitting.** After each night one line is added: the sign, the income, the rent, what is left, and a knot for each story that moved. Above the lines stand twenty-four windows of the street in two rows. Each served customer lights one, coral for wild and mint for sealed, and a customer who left in the dark turns one off. A practised hand serves 19 people on night 1 [M], so the rows have room. The title shows the best week and "Endings found: 3 / 4". *Test:* after three nights the ledger has three lines, and the last sum equals the till. Back on the title the best week shows the same number. A new week starts new lines and keeps the best week and the endings.

**S4. Two ways, each with a counter.** The first way is **wild**: many quick sales. Its counters are the check and pay day. The second way is **sealed**: few sales that take long. Its counters are weak power and the rain.

| Night, without tools | Practised hand, wild / sealed [M] | Better sign and its lead | Newcomer, better sign and its lead [M] |
|---|---|---|---|
| 1 | 112 / 106 | About level | Sealed, 12% |
| 2 | 108 / 130 | Sealed, 20% | Sealed, 32% |
| 3 | 83 / 65 | Wild, 28% | Wild, 29% |
| 4 | 78 / 108 | Sealed, 38% | Sealed, 33% |
| 5 | 135 / 171 | Sealed, 26% | Sealed, 47% |
| 6 | 111 / 38 | Wild, nearly 3 times | Wild, 56% |
| 7, before the gifts of the stories | 116 / 112 | About level | Level |

| The week without tools [M] | Practised hand, coins at the end | Newcomer, shop still open after night 7, with the coins of those weeks |
|---|---|---|
| Knows the better sign of each night, with the own shop in mind | 391 | 98%, 58 |
| Weighs both lines and forgets the own shop | 383 | 97%, 47 |
| Follows the other line alone | 346 | 75%, 24 |
| Turns the sign every night, sealed first | 318 | 72%, 28 |
| Always wild | 303 | 25%, 19 |
| Always sealed | 288 | 77%, 41 |
| Follows the money line alone | 285 | 57%, 21 |
| Turns the sign every night, wild first | 273 | 22%, 14 |
| The wrong sign every night | 200 | 2%, 8 |

*Test, in a new `tests/week.test.mjs` with the rules and the bots of the build, 200 nights a cell, for both hands and without tools:* each sign leads by 15% or more on at least two of the nights 2 to 6. The bot that knows the better sign ends the week at least 10% above each plan that follows one line alone, turns every night or never turns.

**The three tools.** Each tool is the best first purchase for somebody: the basket for a player who always sells wild (352 coins at the end, against 320 and 319), the second blade for a practised hand that knows the better sign (473, against 451 and 412), and the maker for a newcomer (98% of the shops stay open, 108 coins). [M] With the second blade the wild lead of night 3 shrinks to 3%, so a purchase changes later choices. [M] The nights 4, 5 and 6 keep their better sign with every pair of tools and every set of gifts; the smallest lead is 8%, for sealed on pay day beside the basket and the roof box. [M]

**The search light is a decision.** On night 3 being caught costs nothing, and a bot that cuts on earns 13% more than one that turns away (94 to 83). On night 7 it costs 25, and the one that turns away earns 10% more (116 to 105). [M] The tag on the meter tells the player which night it is. *Test:* these two leads, with their signs.

**Choosing the next customer.** A bot that takes the one who is about to lose the thank-you coins earns 5% to 11% more under the wild sign than one that serves in the order of arrival, and up to 14% more under the sealed sign. Always taking the newest customer stays within about 3% of it, so this choice is a small one. [M] A bot that presses without looking gets 72 on night 1, against 112. [M] A bot that presses twice at each pass gains 2 coins a night at most. [M]

**A practised hand and the rent.** In the first week the rent does not threaten a practised hand: also the wrong sign every night stays open. [M] The best week beside the till is the goal there, and the higher rent of the second week brings the danger back: the wrong sign every night then stays open in 16% of the weeks, and the best plan ends with 161 coins. [M]

**S5. The seventh night differs from the first.** Every night has a name and news. On night 7 two gifts of the neighbours and up to two tools stand in the shop that were not there on night 1, and the player's own answers and purchases picked them. The gifts also decide the best sign of night 7, which no line of news says:

| Gifts, no tools | Practised hand, wild / sealed [M] | Better sign of night 7 |
|---|---|---|
| `roof-box` and `warning-bell` | 136 / 112 | Wild, 22% |
| `cutting-hand` and `rival-stall` | 108 / 133 | Sealed, 23% |
| `cutting-hand` and `warning-bell` | 123 / 124 | Level |
| `roof-box` and `rival-stall` | 119 / 120 | Level |

*Test:* each gift changes exactly the values named in the story table. Without tools, the first row leads for wild by 15% or more and the second row for sealed by 15% or more, for both hands (24% and 48% for the newcomer [M]).

**S6. One textured sound for the main action.** The cut, 27 times on a wild night and 37 times on a sealed one [M]. The recipe and its tests stand under "The sound".

**S7. The length.** A night has 60 seconds: `roundSeconds: 60`. The morning takes up to 15 seconds and the ledger page up to 6. The week takes about nine minutes. *Test:* the longest round in `tests/game.mjs` is 76 seconds, which is 15 for the morning, 60 for the night and 1 to spare.

## The cast

| Customer id | Name | Machine part | Want | Secret |
|---|---|---|---|---|
| `baker` | Wenna Strake, night baker | A hand | Light for her hand, so that she can bake after ten | The hand belongs to somebody else |
| `reader` | Osric Thimm, meter reader of Tollbright | An ear | One fruit that stays off the list | The company has switched off the power in his own flat |
| `reseller` | Mirrin Coop, eleven years old | None; she carries a lamp | The smallest piece in the shop | She lights a stairwell, so that the other children can do their homework |
| `poster` | Lorcan Plume, the face on Tollbright's posters | An eye | Sealed fruit, with the label to the street | His own eye runs on wild fruit |

Mirrin and Lorcan come every night. From second 20 on the first customer who wants wild fruit is Mirrin, and the first who wants sealed fruit is Lorcan. One more window behind Mirrin is lit each night. From night 4 a leaf of wild fruit sticks out of Lorcan's pocket. All other customers are put together from four bodies and three machine parts and have no name.

## The beats of the side stories

One piece of code plays both stories. Each has the beats Ask, Turn and End.

| Night | Second 15 | Second 35 |
|---|---|---|
| 1 | | `hand` Ask |
| 2 | `hand` Turn | `meter` Ask |
| 3 | `hand` End | |
| 4 | `meter` Turn | |
| 5 | `meter` End | |

- **Ask and Turn.** The customer takes the next free place before everybody else, with a bell of two notes and a small light above the head. The line stands beside the head; for the right place the line moves to the left, because it can be 540 pixels wide. When the player turns to this customer, two signs hang above the counter, one over the other. Up takes the upper one, Down the lower one, and then the piece lies on the board. The reply stands for 2.5 seconds while the next customer is served. A knot appears on the name tag.
- **End.** The customer stands at the hatch beside the counter, says one line, leaves a thing behind and goes after 4 seconds. The player has nothing to do.
- **The answer of the Turn decides the ending.** The answer of the Ask decides the reply and which of two lines opens the Turn.
- **Light.** A story customer waits 20 seconds, pays like everybody else and adds thank-you coins in the same way. When the light runs out, no coins are lost.
- **What counts as told.** The beat counts as soon as the player has given the answer, also when the night ends before the last cut. A visitor without an answer comes back on the next night with the same beat.
- **When a place is missing.** The visit waits for a free place until second 42. After that it comes on the next night. One story has at most one beat a night, and a night has at most two visits, in the order `hand`, `meter`.
- **Two story lines never stand on the screen together.** An ordinary customer says nothing.

| Story id | Upper sign | Lower sign |
|---|---|---|
| `hand` | `sealed`: three cuts, costs 3, pays 10 | `wild`: one cut, pays 4 |
| `meter` | `serve`: one wild cut, pays nothing. The meter goes back to zero, and a check that was called stays away | `refuse`: he leaves at once |

Each ending helps one of the two signs. In the table, "coins" are the sum over the nights on which the gift works, for a practised hand without tools. [M]

| Ending | Change id | What it does | From night | Coins, wild sign | Coins, sealed sign |
|---|---|---|---|---|---|
| `hand`, sealed | `roof-box` | Under the WILD sign six wild pieces lie ready in a box below the counter. The search light does not see them | 4 | **+43** | 0 |
| `hand`, wild | `cutting-hand` | Under the SEALED sign the hand makes the first cut on eight pieces each night | 4 | 0 | **+42** |
| `meter`, serve | `warning-bell` | A bell rings 3 seconds before each search light | 6 | **+9** | 0 |
| `meter`, refuse | `rival-stall` | Osric's stall opens opposite. Wild pays 1 less, and sealed pays 1 more, because he praises your seal | 6 | −19 | **+11** |

*Test:* for each story, each answer leads the other one by 10 coins or more under one of the two signs. A night with its visits brings up to 15 coins less than the same night without them [M], and the tables of the week hold this cost.

**A third story waits.** `parcel`, the story of the delivery drone Dibbet, stands complete in `STORIES.md`. It asks for a piece of six cuts, a third kind of fruit and a customer outside the queue, so it comes after the exit test, on the nights 3, 4 and 6.

### All story texts, with their content ids

| Text id | English |
|---|---|
| `handAsk` | My hand stops at ten. Sealed or wild? |
| `handReplySealed` | Odd. It just said my full name. |
| `handReplyWild` | Oh! It can feel the dough. |
| `handTurnSealed` | It is not mine. Sealed fruit told them! |
| `handTurnWild` | It is not mine. Sealed would tell them. |
| `handEndSealed` | They took it. Have my roof fruit. |
| `handEndWild` | It wants work. Sealed fruit only! |
| `handLedgerSealed` | {{name}} lost the hand. Her roof fruit helps under WILD. |
| `handLedgerWild` | {{name}} kept the hand. It helps you under SEALED. |
| `meterAsk` | Meter check. One fruit. I pay later. |
| `meterReplyServe` | I saw nothing here. Nice shop. |
| `meterReplyRefuse` | Noted. In pencil. |
| `meterTurnServe` | One more? They cut my own power. |
| `meterTurnRefuse` | They cut my own power. One fruit? |
| `meterEndServe` | Hear that bell? Then hide the wild ones. |
| `meterEndRefuse` | I quit. I sell wild now. Over there. |
| `meterLedgerServe` | {{name}} rings a bell before each check. |
| `meterLedgerRefuse` | {{name}} sells wild opposite. He praises your seal. |
| `regularReseller` | The smallest one. No. Smaller. |
| `regularPoster` | Sealed, please. Label to the street. |
| `nameBaker`, `nameReader`, `nameReseller`, `namePoster` | Wenna, Osric, Mirrin, Lorcan |
| `storyReturn` | {{name}} will be back tomorrow. |
| `storyTally` | Stories finished: {{done}} / {{all}} |

The ledger page shows one story line: an ending, or `storyReturn` when no ending is due.

### The other texts

| Text id | English |
|---|---|
| `tagline` | Cut when it glows. Serve them before their light goes out. |
| `goalSolo` | Pay the rent to open tomorrow |
| `lessonCut` | {{control}}: cut when the glow is under the knife |
| `lessonTurn` | {{control}}: turn to the next person, before the light goes out |
| `signWild`, `signSealed` | WILD, SEALED |
| `rentDue` | Rent {{coins}} |
| `caughtTag` | Caught: {{coins}} |
| `toolNone` | Buy nothing |
| `toolMaker` | Maker: makes the fruit on your sign. {{coins}} |
| `toolBlade` | Second blade: two cuts for sealed. {{coins}} |
| `toolBasket` | Basket: one cut, two wild pieces. {{coins}} |
| `checkWarning` | CHECK! |
| `rentPaid` | Rent paid. Open tomorrow. |
| `shopClosed` | Closed on night {{number}}. |
| `rentHigher` | The landlord saw your till. Rent goes up. |
| `ledgerTitle` | This sitting |
| `bestWeek` | Best week: {{coins}} |
| `endingsFound` | Endings found: {{done}} / {{all}} |

The news has the ids `newsMeterMoney`, `newsMeterOther`, `newsWeakMoney`, `newsWeakOther`, `newsInspectionMoney`, `newsInspectionOther`, `newsPayMoney`, `newsPayOther`, `newsRainMoney`, `newsRainOther`, `newsLightsMoney` and `newsLightsOther`, with the lines of the week table.

## The look: House lights, the owner's pick 8

The look file `src/looks/house-lights.js` exists, and the demo is built in it from minute 0, with squares in its five colours until the drawings come. The board of 16 × 9 squares becomes the street: two rows of twelve windows above, the counter with its three places in the middle, the shelf at the left. The person whom the player has turned to and the two neighbouring places are lit, and everything else stays dark. So the light says what the next press can reach.

- **Colours.** Navy `#101a3a` for the ground, coral `#ff7a59` for wild, mint `#b9f5dc` for sealed, cream `#fff0c2` for words, money, the glow and the search light, `#424b72` for unlit squares. A leaf and a square label carry the difference without colour.
- **Drawn with care:** the cut fruit and the machine parts. Everything else is square tiles. This is the balance of delicate and plain parts that the owner asked for.
- **"Decide":** when the rent is paid, every window goes on and the ground turns cream for half a second. When the shop closes, every light goes out.

Three measured rules, read with `npm run check:look`:

1. **Colours:** five in the look file, and at most ten that fill 0.3% of the picture or more. The sample of the look has 5.0 [M].
2. **Seen in the dark:** the lit blocks of a machine part reach 3 to 1 against the ground around them. Coral on navy reaches 6.65 and mint 13.94 [M].
3. **The decisive moment:** at "rent paid" at least 15% of the picture changes within 0.2 seconds, and at least twice as much as in a usual second.

## The sound: a blade through fruit

- **Four moments in 0.1 seconds:** the blade in the air (white noise through a bandpass that slides from 2,600 to 6,200 Hz in 50 ms), the skin (one to four bursts of 6 ms above 3,800 Hz), the juice (pink noise through a bandpass that slides down to less than half its pitch in 50 to 130 ms), and the board (a low knock at 150 to 240 Hz).
- **Different each time:** four fruits as variations, never the same one twice in a row, and up to 1.5 semitones up or down for each cut.
- **Wild and sealed:** a wild cut lies three semitones higher. A sealed cut lies three semitones lower, and the second and third cut of a piece rise by one semitone each, so that the ear counts.
- **A dull cut** has the blade in the air and the knock, and no skin and no juice.
- **Rare and louder, at least 4 dB above the cut:** the coins of a sale, the sinking tone of a light that goes out, the horn of the check, and the rent. The maker is quieter than the hand.
- **Background:** quiet rain on night 6, and one more drum from second 36 on, so that the rush can be heard.

*Test:* over 1,000 presses the same fruit never comes twice in a row, no two neighbours are equal in every number, the first noise starts with a rise of 5 ms or less, wild lies above sealed, and the second and third cut rise. In the browser the cut is 4 to 9 dB above the music and lasts at most 0.3 seconds.

## The files and the people

Two engineers work side by side, and an artist and an audio designer beside them.

| Who | From minute | Files |
|---|---|---|
| Engineer A | 0 | `src/rules.js`, `src/nights.js`, `src/tuning.js`, the three scenes, `src/controls.js`, `src/feel.js` |
| Engineer B | 30 | `src/ledger.js`, `src/stories.js`, `src/workshop.js`, `src/bots.js`, `src/lessons.js`, `src/events.js`, `src/modes.js`, `src/locales.js`, `tests/` |
| Artist | 15 | `src/art.js`, `src/looks/house-lights.js`: about 30 drawings and the street as the ground |
| Audio designer | 15 | `src/sounds.js`, new `src/sound-plans.js` |

The rules come down to one step, `advanceRound(round, seconds, rules, random)`, which returns the round and a list of what happened. The morning is the first phase of the play scene, `phase: 'morning'` in the round state. `END_REASONS = ['rentPaid', 'shopClosed']`. The marker at the chosen place takes the part of the player's figure in `tests/game.mjs`.

## The build order

**Step 1, minute 0 to 90: the first playable.**

- By minute 30 one customer comes, waits, is served with a cut that sounds, pays and leaves. A person or the lead cuts ten pieces and says whether they want to go on.
- By minute 60 one night of 60 seconds runs with both fruits, three places, lights that go down, the thank-you coins, the meter with the check, the rent and the restart. `npm run check:layout -- house-lights` runs from here on.
- By minute 90 the nights 1 to 3 run with their news and the sign, the ledger has three lines, Wenna's two visits run in plain form, and `npm run check:quick` passes with a bot that plays the night. The visits belong here because the fun part is named there.

**Step 2, minute 90 to 155: depth.** The nights 4 to 7, the shelf, the three tools, the rent of the whole week, the second week, the best week on the title. Engineer B brings the gifts of `hand`, then `meter`, and `tests/week.test.mjs`.

**Step 3, minute 155 to 230: look, sound and checks.** The drawings go into the scene and the texts find their room (45 minutes), then two full checks and a last repair (30 minutes).

**The hours.** Four hours, with no time to spare. [E, with the three tools counted by the game master in place of one machine] The review and its repairs come on top, about 40 minutes in an earlier game on this starter. [M]

**Where the week leaves room to cut.** At minute 150 the lead reads the clock. When the week does not run, `meter` leaves first, then the basket, then the hand work at the shelf, which changes a night by 3 coins or less [M]. When a story leaves, the table of night 7 is measured again.

## The exit test

1. `npm run check` passes, with `tests/week.test.mjs`, `tests/stories.test.mjs`, `tests/ledger.test.mjs`, the sound rules and the look check.
2. A bot plays a whole week by real keys. The texts of the result screen carry the numbers of the ledger, and both gifts stand in the shop on night 7. One night closes the shop, and the next press opens night 1 with 10 coins.
3. The single file opens by double click without a network, in browsers set to English, Japanese and Chinese, and night 1 starts with one press.
4. One person who has not seen the game plays three nights. Five answers are written down: what they could lose, what they chose in the morning and why, what Wenna wanted and what they did for her, whether something made them laugh or wince, and whether they opened night 4 without being asked.

## The largest risk and its way out

**The parts fill all four hours, with no reserve of time.** The ledger, the morning, the workshop and the stories are new to the starter. The way out is the cut order above. The week stays whole with one story and two tools.

Three values wait for the first person. The newcomer bot looks at a customer for 2 seconds; count the seconds between two sales on night 1 and put the real number into the model before the rent is changed. The glow counts within 0.15 seconds on each side; when more than one cut in three is dull for a person, it goes to 0.2. The bots need 1.5 and 3 seconds more to read a story line; a person shows the real time.

**What the model leaves out:** the time a hand needs to turn, how well a person sees three lights at once, a missed visit that comes back on the next night, and whether a person can weigh two lines of news in 15 seconds.

**Beside the owner's example.** The store page of the owner's example was read, and nobody of the team has played it. The page names rent that rises, legal gray zones, contraband that brings raids, stolen goods hidden from the authorities, and a customer who may be an agent. This demo has a rent that rises, a legal and a forbidden ware, a search that takes the forbidden one, a box that the search does not see, and a customer who works for the company. The genre and the setting are open to everybody; the five structures together are what a player of that game may recognise. [H] The title, the first screen and every text about the demo therefore lead with what is the team's own: light in the neighbours' bodies, and fruit that holds it. The record of origin names the example and this list, and the owner decides with it in sight.

---

# Demo 2: Mind the Neighbours

**Id:** `mind-the-neighbours`. **Genre:** balancing and demolition, in a week of seven days with one kind of money.

**What the player does, in one sentence.** You chip at the foot of a crooked wall, left and right, to loosen its bricks while it sways worse and worse, and you bring it down with one hammer blow before it comes down by itself on the house next door.

**The fun part.** You cause the danger yourself, you watch it grow, and you take one more brick. [H]

## The picture of the tenth second

The screen is yellow. A black wall as high as the screen leans to the right, with four white notches in its foot. The number on the hammer has gone from "4" to "5". Under the edge of the wall lies a small roof, and at its window a cup of tea slides across the sill. The wall speeds up. Beside the clock stand the bricks of the day.

**To win:** five bricks now, or nine when all eight are loose. **To lose:** the five, and eight more for the roof.

## The rule

1. Each wall stands still and leans to one side by 3.5 to 6.5 degrees, until the first chip.
2. A chip on the left pushes it to the left, and a chip on the right to the right. **No two bricks are alike:** the push is 8 degrees a second, up to 70% more or less by chance.
3. Two chips lie at least **0.5 seconds** apart. A press before that is refused, with its mark and its sound.
4. Each chip loosens one brick, and each loose brick makes the wall tilt faster. A **high wall** gains 0.3 for each brick, in 1/s², and a **low wall** 0.15.
5. The hammer needs three loose bricks and 0.4 seconds. It brings one brick for the wall and one for each loose brick, up to eight. "A full eight" is a wall with all eight loose.
6. At 12 degrees the wall comes down alone, and mending the roof costs 8 bricks.
7. After a wall the dust takes 1 second and the walk to the next one 2. The bricks of a wall that still stands at closing time are not counted.
8. The player starts with 20 bricks, and the crew takes 7 each evening. When the crew cannot be paid, the week is over. The bricks that are left on day 7 become the new house of Tobit Larch, who watches from the last house of the row.

| Day | Name | News | What changes |
|---|---|---|---|
| 1 | A plain row | None. The day starts at once | Low walls |
| 2 | The long street | "Low walls, far apart." | Low walls, 9 seconds of walking |
| 3 | Town money | "High walls. The town adds 3 for every wall." | |
| 4 | The builder | "Low walls. A full eight brings 8 more." | Low walls |
| 5 | New roofs | "A broken roof costs 16. The town adds 3 for every wall." | |
| 6 | Wind | "Wind! The town adds 2 for every wall." | A gust of up to 6 degrees/s², drawn anew every 0.75 seconds |
| 7 | Tobit's own house | "The last wall is Tobit's. A full eight brings 9 more." | |

The news stands over the first wall. The clock starts with the first chip, or after 5 seconds.

## The input

| Key | Finger or mouse | What it does |
|---|---|---|
| Left arrow | Tap the left foot of the wall | Chips on the left, and the wall goes left |
| Right arrow | Tap the right foot of the wall | Chips on the right, and the wall goes right |
| Space | Tap the hammer | Swings the hammer |

A swing with fewer than three loose bricks is refused, and the three places beside the hammer blink.

## The seven conditions

**S1. Clear within ten seconds.** The first wall leans at second 1, and the number stands on the hammer. Two lessons follow each other: the chip until the player has pushed the wall against its lean, and the hammer until the first wall is down. *Test:* the newcomer bot has its first bricks by second 10 in 80% of the days (9.1 in the model [M]). *Person:* "What happens if you do nothing after the first chip?" is answered with the wall and the house next door.

**S2. Something at stake at every moment.** From the first chip on the wall never stands still. *Test:* a player who presses nothing pays the crew twice and is out on the evening of day 3.

**S3. A ledger across the sitting.** The title shows Tobit's new house, one row of bricks for each day, beside the best house. *Test:* the bricks of the ledger lines add up to the house, on the result screen and on the title.

**S4. Two ways, each with a counter.** The first way is **quick**: three chips, then the hammer. Its counters are the long street and the builder. The second way is **full**: all eight, with an early blow when the wall is nearly lost. Its counters are the pay for every wall, the dear roofs and the wind.

| Day | Practised, quick / full [M] | Better way | Newcomer, quick / full [M] | One look, then the beat with closed eyes [M] |
|---|---|---|---|---|
| 1 | 28 / 25 | About level | 16 / 11 | 1 |
| 2 | 15 / 18 | Full, 20% | 9 / 8 | 1 |
| 3 | 51 / 41 | Quick, 24% | 32 / 23 | 17 |
| 4 | 29 / 53 | Full, 83% | 16 / 22 | 4 |
| 5 | 45 / 33 | Quick, 36% | 20 / 6 | −24 |
| 6 | 41 / 31 | Quick, 32% | 24 / 12 | 3 |
| 7 | 26 / 58 | Full, more than double | 12 / 9 | −7 |

"Full" is the better of two bots: one waits for all eight, and one strikes early when the wall is nearly lost. "Closed eyes" is the best of nineteen plans that press on a beat, with one look at the first lean or with none.

| The week [M] | Practised hand | Newcomer |
|---|---|---|
| Picks the better way each day | Reaches the end in 100%, with 264 bricks | 91%, with 110 |
| Always full, with the early blow | 99%, 226 | 76%, 67 |
| Always quick | 100%, 205 | 92%, 103 |
| Best plan with closed eyes, picked anew each day | 18%, 43 | 18%, 43 |

*Test, in `tests/week.test.mjs`, 300 days a cell:* for the practised hand each way leads by 20% or more on at least two days. **For both hands** the better way beats every plan with closed eyes on every day. For the newcomer the full wall leads by 20% or more on day 4, where the walls are low, and no day takes bricks from the better way.

The pause of 0.5 seconds between two chips carries this table. With 0.35 seconds, a newcomer who looks once and then presses left and right as fast as possible beats a newcomer who watches the wall on every day, and ends the week with 201 bricks against 110. [M, `wall-short-pause.txt`] That the low walls of the days 1, 2 and 4 teach the full wall is a hope about learning. [H]

**S5. The seventh day differs from the first.** Each day has a name and news. On day 7 the last wall of the row is Tobit's own house. He carries his cup out before the first chip, and the bricks of the week have been building his new house. *Test:* each day changes exactly the values of its row, and the last wall of day 7 belongs to Tobit.

**S6. One textured sound for the main action.** The chip, 27 times a day for the quick way and up to 40 times for the full way [M]. The recipe stands under "The sound".

**S7. The length.** A day has 60 seconds: `roundSeconds: 60`. *Test:* the longest round is 66 seconds, with 5 for the news and 1 to spare.

## The texts

| Text id | English |
|---|---|
| `tagline` | One more brick. Mind the neighbours. |
| `goalSolo` | Bring the wall down before it comes down on that house |
| `lessonChip` | {{control}}: chip a side, and the wall goes that way |
| `lessonHammer` | {{control}}: swing the hammer when three bricks are loose |
| `newsLongStreet` | Low walls, far apart. |
| `newsTown` | High walls. The town adds 3 for every wall. |
| `newsBuilder` | Low walls. A full eight brings 8 more. |
| `newsRoofs` | A broken roof costs 16. The town adds 3 for every wall. |
| `newsWind` | Wind! The town adds 2 for every wall. |
| `newsTobit` | The last wall is Tobit's. A full eight brings 9 more. |
| `dayPlain`, `dayLong`, `dayTown`, `dayBuilder`, `dayRoofs`, `dayWind`, `dayTobit` | The names in the table of days |
| `roofBroken` | Sorry about the roof. −{{bricks}} |
| `fullEight` | A full eight! |
| `crewPaid` | The crew is paid. Bricks: {{bricks}} |
| `crewLeft` | The crew has gone home. For good. |
| `tobitMove` | Go on, then. I have my cup. |
| `tobitHouse` | Tobit's new house: {{bricks}} bricks |
| `ledgerTitle` | This sitting |
| `bestHouse` | Best house: {{bricks}} |

## The look: Slant, the owner's pick 7

The look file `src/looks/slant.js` exists. Yellow ground `#ffd21a`, black walls `#0c0c0c` with a white edge, `#f8c60f` for the stripes, which are the scale of the tilt. The ground of the round is drawn anew, because today it follows a player who moves.

- **Drawn with care:** Tobit, his window and his cup. Everything else is large plain slabs.
- **"Decide":** when a wall comes down on the roof, the yellow turns white, and the wall breaks into six large slabs.

Three measured rules: four colours in the file; no edge of a wall, stripe or plate is level; at the collapse at least 15% of the picture changes within 0.2 seconds, twice as much as in a usual second. Yellow and white are weak on a screen in a bright room, so the danger is always black.

## The sound: a chisel in old brick

The texture is built and heard within the first 30 minutes, together with the tilt.

- **The parts:** a metal tick of 4 ms, two to five grains of noise with random gaps within 0.12 seconds, and a knock from inside the wall.
- **Different each time:** four kinds of brick as variations with their own number and pitch of grains, never the same one twice in a row, and up to 1.5 semitones up or down for each chip.
- **The count can be heard:** the knock sinks by one semitone with each loose brick, and from the fifth brick on the wall creaks.
- **Rare and louder:** the hammer, the collapse as one deep thud with a patter of bricks, the coins of the crew. The cup rattles quietly when the wall leans more than 8 degrees.

*Test:* the rules of the blade in Demo 1 over 1,000 chips. The knock sinks with each loose brick. Eight chips by real keys give eight different plans.

## The files

One engineer owns `src/rules.js`, `src/days.js`, `src/ledger.js`, `src/tuning.js`, the scenes and the tests. `END_REASONS = ['crewPaid', 'crewLeft']`. The wall moves in steps of 1/60 of a second in the rules, and the physics of Phaser stays out, so that a wall comes down in the same way at every frame rate. An artist draws from minute 15 on, and an audio designer builds the chip from minute 0 on.

## The build order

**Step 1, minute 0 to 60: the first playable.** By minute 30 one wall leans, takes chips that sound, and comes down by the hammer or alone. A person plays ten walls and says whether they want to go on. By minute 60 the days 1 to 3 run in the look Slant with plain slabs: one wall after another, the hammer with its number, the roof, the brick count, the crew and three lines of the ledger, and `npm run check:quick` passes.

**Step 2, minute 60 to 105: depth.** The days 4 to 7, the wind, the house on the title, `tests/week.test.mjs`.

**Step 3, minute 105 to 220: look, sound and checks.** Tobit and his cup, the collapse in slabs, the browser suites, the places of the texts, two full checks.

**The hours.** Three hours to three hours and 45 minutes. [E, with ten minutes added by the game master for the texts] When minute 105 has no whole week, the wind leaves, and day 6 becomes a second Town money.

## The exit test

1. `npm run check` passes, with `tests/week.test.mjs` for both hands, the sound rules and the look check.
2. A bot plays seven days by real keys, and the bricks of the seven lines add up to Tobit's house.
3. The single file opens by double click without a network.
4. One person who has not seen the game plays three days. Three answers are written down: "What happens if you do nothing after the first chip?", "When did you know that it was one chip too many?", and whether they started day 4 without being asked.

## The largest risk and its way out

**Everything rests on the feel of one tilt, and no agent has felt it.** When the first person finds the wall boring or impossible at minute 30, the push of a chip (8), the speed of the tilt (0.3 and 0.15) and the pause between two chips (0.5) change in the model first, and the table above is made again before anything is drawn. When the person at minute 30 does not want an eleventh wall after two such changes, the team stops and builds the reserve.

**What the model leaves out:** how well a person reads the speed of a wall, and whether a pause of half a second feels like weight or like waiting.

---

# Reserve: The Hill Is Asleep

**Id:** `the-hill-is-asleep`. **Genre:** a run with a rising target. It carries the owner's rule trick for the JRPG: prepare, then one big hit, in a short run with money (G-15).

It is built when the first hour of Mind the Neighbours fails, or when the lead wants a demo in which the player builds something that then works.

**What the player does, in one sentence.** You hang chimes on a line in the wind, and you pull the line as the wind goes through, to keep a sleeping giant asleep, because your village is built on his belly.

**The fun part.** The one pull at the right moment that makes the bell ring twice and saves the village. [H]

**The picture of the tenth second.** One cream line on a dark red ground draws six small roofs, a round belly, a chin, a nose and a closed eyelid. Two wooden chimes hang on it. At second 3 the wind went through them, a number climbed to 6, the hill said 4, and he slept on. At second 8 the second wind said 9. One line of text told the player to pull as the wind hits a chime. The pull came late, so the eyelid has opened by a third. Now three chimes lie below with their prices, and the third hill says 14. **To win:** a quiet gust, and coins for the next chime. **To lose:** a second third of the eyelid, and at the third time a roof.

**The rule.** One round is one night with seven gusts, at the seconds 3, 8, 20, 32, 44, 56 and 68 on night 1, and at 8, 18, 28, 38, 48, 58 and 68 on the later nights.

1. Before each gust three different chimes are for sale. The player buys one or none and hangs it on one of six hooks. A new chime may take the hook of an old one, which is then gone. On night 1 the sale starts after the second gust.
2. The wind goes along the line from one side and meets a hook every 0.4 seconds. Each chime changes the **hush** in turn.
3. **The pull.** Once in each gust the player may press Space. Within 0.12 seconds of the moment when the wind meets a chime, that chime rings **twice**. At another moment the nearest chime stays silent for this gust.
4. When the hush reaches the **noise** of the gust, the gust is quiet. It pays 3 coins and one more for every 4 points above the noise, up to 6 in all. When it stays below, the eye opens by a third, and the gust pays 2 coins.
5. When the eye has opened three times, he wakes, the night ends, and **one roof slides off and stays off for the week**. The village has six roofs. The week ends when the last one is gone.
6. The player starts each night with 4 coins and bare hooks. On night 1 two wooden chimes already hang on hooks 1 and 2.

| Chime id | What it does when the wind reaches it | Price | For sale |
|---|---|---|---|
| `wood` | +3 | 1 | Nights 1 to 4 |
| `tin` | +5 | 2 | Nights 1 and 2 |
| `paper` | +10, and it tears after two gusts | 2 | Every night |
| `vine` | +1, and 3 more for each gust that it has hung | 2 | Every night |
| `pot` | +2, or +10 when it is the first chime that the wind meets | 2 | Every night |
| `bell` | Doubles the hush so far | 8 | Every night |
| `ice` | +16, once | 2 | From night 3 |
| `twin` | +4, and 4 more for each other twin on the line | 2 | From night 5 |

So six kinds are for sale on every night. Their outlines share 0.6 or less of their area, because small signs drawn in one line look alike.

| Night | Name | Noise of the seven gusts | What changes |
|---|---|---|---|
| 1 | Crickets | 4, 9, 14, 20, 28, 38, 50 | |
| 2 | The baker's dog | 12, 20, 28, 30, 30, 32, 36 | Loud first |
| 3 | East wind | 4, 8, 14, 22, 32, 44, 58 | Gusts 3, 5 and 7 blow from the right |
| 4 | Hail | 4, 8, 14, 24, 38, 60, 90 | Loud last |
| 5 | Thunder walks in | 3, 4, 8, 16, 36, 80, 130 | Quiet for long, then very loud |
| 6 | Wedding next door | 6, 18, 34, 42, 34, 30, 36 | Loud in the middle |
| 7 | He turns over | 4, 9, 16, 26, 42, 70, 100 | Before the last gust the chimes on hook 1 and hook 6 change places |

The seven numbers stand on the screen from the start, as seven hills with an arrow for the side of the wind. While a chime is over a hook, an arrow at the hill shows whether the line would be above or below the noise without a pull. The number itself shows only when the wind has gone through.

**The input.** Up and Down take one of the three chimes, Left and Right move the hand along the hooks, and Space hangs the chime. While the wind blows, Space pulls. By finger: tap a chime, tap a hook, and tap the line while the wind blows.

| Condition | How it is met, and the test |
|---|---|
| S1 | Two gusts pass before anything is for sale, so the player has seen a quiet and a loud one by second 12. *Test:* the first gust of night 1 is quiet without a press, and the second one is loud without a pull. *Person:* "Why did he stay asleep?" is answered with the chimes or the two numbers |
| S2 | The vane turns towards the next gust in every second. *Test:* the bot that buys nothing wakes him on every night, with and without the pull [M] |
| S3 | A line for each night: its name, seven dots, the largest hush. The six roofs are the ledger that the player sees during play. The title shows the roofs left, the best week and the largest hush |
| S4 | Two families of chimes, in the table below. *Test:* in the hand of the same good player each family leads by 10 points or more on at least two of the nights 2 to 7 |
| S5 | New chimes on the nights 3 and 5. On night 7 he turns over, and two hooks change places before the last gust. This is announced at the start of the night. *Test:* the last gust of night 7 meets the chime of hook 6 at hook 1 |
| S6 | Each gust plays the line that the player has built, and the pull is a strike of the player's own. *Test:* two neighbouring gusts never use the same of five winds, and one more chime gives more tones |
| S7 | The last gust starts at second 68 and lasts 2.4 seconds: `roundSeconds: 72`. A night that he does not sleep through ends sooner |

The numbers are the share of nights in which he sleeps to the end. [M]

| Night | Newcomer | Strong now: paper, ice, pot, tin, wood | Grows later: vine, bell, twin, wood | Every chime | Every chime, never pulls |
|---|---|---|---|---|---|
| 1 | 52% | 87% | 81% | 100% | 50% |
| 2 | 26% | 81% | 0% | 89% | 2% |
| 3 | 26% | 73% | 53% | 94% | 39% |
| 4 | 23% | 52% | 56% | 97% | 67% |
| 5 | 29% | 56% | 87% | 99% | 90% |
| 6 | 26% | 60% | 17% | 93% | 28% |
| 7 | 24% | 37% | 73% | 97% | 53% |

A newcomer reaches night 7 in 92% of the weeks and keeps a roof to the end in 67%. A good player who pulls keeps one in all weeks. [M] The newcomer lands the pull in 68% of the tries and the practised hand in 96%. [M] The bell is bought in 85% of the nights that the best bot wins, and the pot in 81%; a good player who never buys a bell still wins 70% to 91% of the nights. [M] When the reserve is built, the price of these two is the first thing to look at, with 80% as the limit.

**The texts.** `tagline`: "Keep him asleep. Your village is on his belly." `goalSolo`: "Hush must reach the noise, or he opens his eye". `lessonPull`: "{{control}}: pull as the wind hits a chime. It rings twice." `lessonTake`: "{{control}}: take a chime". `lessonHang`: "{{control}}: hang it on the line". `nightWon`: "He slept through." `nightLost`: "Good morning, giant. One roof less." `roofsLeft`: "Roofs: {{done}} / {{all}}". `ledgerLargest`: "Largest hush: {{hush}}". The names of the nights and the eight chime lines are those of the tables.

**The look: One unbroken line, the owner's pick 2.** The village, the giant, the line and the chimes are one line that never lifts: ground `#9c120b`, line and words `#fff1d6`, and `#0a0202` for the pupil, which is the one filled shape. It needs a new file, about 1.5 hours of an agent beside the rules. Three measured rules: one width of 10 units for the line and 14 for the chimes; line on ground 7.51 to 1 [M]; the colour of the pupil appears nowhere else. When he wakes, the ground turns cream and the line red for half a second. One light line on a ground of one colour is also the picture of an Italian cartoon series, La Linea, as far as the team knows; its page was not read. A person compares the two before the look file is drawn.

**The sound: chimes in the wind.** The wind is pink noise through a bandpass near 650 Hz, in five named winds whose middles lie two semitones apart, never the same one twice in a row. It comes from the side of the arrow. The pitch belongs to the hook (C6, D6, E6, G6, A6, C7), so a wind from the right goes down. The colour belongs to the chime. Each strike is an event of its own in the step in which the wind reaches the hook, so that a pause also stops the sound. A chime that rings twice rings the second time one octave higher. A loud gust is a low snort, and a roof that slides off clatters for one second.

**The build order.** Minute 0 to 75: six hooks, wood, tin and bell, the wind and the pull, heard by a person at minute 30, then the nights 1, 2 and 4 with the sale, the hills and the eye. Minute 75 to 120: the other nights, the roofs, `tests/week.test.mjs`. Minute 120 to 230: the look, the voices, the browser suites and two full checks. The demo runs in `plain` until the new look passes its check. The hours are 3.5 to 4.25. [E, with 15 minutes added by the game master for the pull]

**The exit test.** The checks pass, a bot plays seven nights by real keys, the single file opens without a network, and one person plays three nights and answers why he stayed asleep or woke, what the pull did, and whether they would leave the sound on.

**The largest risk and its way out.** A person reads three signs, six hooks and seven hills in ten seconds, and the bots read all of it at once. When the first person buys nothing because the wind came first, the next gust waits for the player on nights 1 and 2, and then two chimes are for sale in place of three. When the person at minute 30 does not want to pull an eleventh time, the demo is stopped.

---

# For the knowledge base

Proposed cards, evidence class agent model. `docs/knowledge/` stays as it is until the lead takes them over.

1. **A line of news is a decision only when a player who follows it blindly loses.** In a trial of the shop, a plan that read nothing but the line about pay ended level with the bot that knew the better sign (408 coins each). With two nights on which the other line weighs more, the same plan ends 27% below it (285 to 391). *Use:* for a game with daily news, each single line is a plan of its own in the model, and each has to stay at least 10% behind (team's figure).
2. **A gift that helps every plan changes no choice.** Six endings that only added coins had one best answer in each story. Tied to one of the two signs, each answer is the better one for somebody, and the gifts decide the best sign of the last night. *Use:* for each reward of a story, the model names the plan that it helps and the plan that it leaves alone.
3. **One look and then the fastest beat belongs to the odd plans of card G-36.** At the crooked wall it beat a careful newcomer on all seven days when two chips could lie 0.35 seconds apart, and on none with 0.5 seconds. *Use:* row b of the kickoff, for each rule that moves by itself, played for the newcomer as well as for the practised hand.
4. **A plan that ignores the news can match a player who reads it.** When the better of two ways changes on every day, turning the choice every day is the best plan of the week. *Use:* the order of the days holds two equal days in a row, and "turn every day" is a row of the model.

**The question for the owner's play:** after night 3 of Open After Ten, does the owner open night 4 without being asked, and what does the owner name as the reason: a person, the money, the workshop or the story?

**The next study:** how a small game makes a character known in three lines, because both stories of Demo 1 rest on it.

# Limits

- All numbers rest on bots. People will be slower, and they will find plans that no bot has tried.
- Whether the cut, the chisel and the chimes please, only an ear can say.
- The hours are estimates. The first of the demos that is built gives the first measured time for a game with a week on this starter.
- The titles and names were looked up in a few catalogues on 29 December 2026. A person makes a full search before a name goes public.

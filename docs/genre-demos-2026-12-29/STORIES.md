# Study: side stories in a small shop sim

Written by the writer on 29 December 2026 for the demos for one player.

**How to read the marks.** [H] marks a hypothesis about fun, boredom or understanding that nobody has tested with people. [M] marks a count from a small model or a measurement by an agent. [W1] to [W8] are outside sources, listed at the end. "Team's figure" marks a number that the writer chose and that waits for people. The day of 60 seconds, the three places at the counter, the cheap and the dear sign and the evening page come from `SOLO.md` in this folder.

This study holds three stories. `BRIEFS-SOLO.md` builds the first two, `hand` and `meter`, and sets their calendar, their effects and the wording of a few lines for the build. The third one, `parcel`, stands complete here for a later step.

## The setting

The setting is new, and the names in it are the team's own.

In the city of **Pellmoor**, the power company **Tollbright** sells light by the minute and switches the lower streets off at ten every night. Many people there wear machine parts, such as a hand or an eye, and the parts stop when their charge is gone. One kind of fruit holds a charge. Tollbright sells it with a seal, and the seal reports where the fruit is used. The same fruit grows wild on the roofs, and selling it is against the company's rules.

The player runs a fruit counter on **Sconce Street**, a street of stairs. The knife goes through charged fruit, and somebody's hand works for one more night.

- **Sealed fruit** is the dear way: more work, more pay, and the company sees each piece.
- **Wild fruit** is the cheap way: little work, little pay, and the company may check the shop.
- **A double** is two pieces pressed into one. It takes longer and lasts longer.

If the designer picks another shop, the stories need three things from it: two kinds of goods of which one is watched, the right to refuse a customer, and one product that takes extra work.

## Five customers

| Customer id | Name | Want | Secret | How the secret shows | One line of speech | Use in the shop |
|---|---|---|---|---|---|---|
| `baker` | Wenna Strake, night baker | Charge for her hand, so that she can bake after ten | The hand belongs to somebody else, and she never gave it back | She says it on her second visit | "My hand stops at ten. Sealed or wild?" | Story `hand` |
| `reader` | Osric Thimm, meter reader of Tollbright | One fruit that stays off the list | The company has switched off the power in his own flat | He says it on his second visit | "Meter check. One fruit. I pay later." | Story `meter` |
| `courier` | Dibbet, a delivery drone | A double for a far trip | It was written off a year ago, and its parcel has no address | The picture shows the parcel from all sides, with no label | "Far trip today. Can you make a double?" | Story `parcel` |
| `reseller` | Mirrin Coop, eleven years old | The smallest piece in the shop | She lights a whole stairwell with it, so that the other children can do their homework | The windows behind her light up, one more each day | "The smallest one. No. Smaller." | A cheap customer in a hurry |
| `poster` | Lorcan Plume, the face on Tollbright's posters | Sealed fruit, with the label where people can see it | His own eye runs on wild fruit | A leaf of wild fruit sticks out of his pocket from day 4 | "Sealed, please. Label to the street." | A dear customer who waits long |

Wenna, Osric and Dibbet carry one story each. Mirrin and Lorcan come every day and make the street feel known. [H] Their secrets need no words. When Osric opens a stall of his own, Mirrin stands in front of it on some days.

## The structure: three stories, three beats

Each story uses one verb of the shop.

| Story id | The question | Verb | Left choice | Right choice |
|---|---|---|---|---|
| `hand` | Does Wenna keep a hand that is not hers? | What the player **sells** | `sealed` | `wild` |
| `meter` | Do you help the man who checks you? | Whom the player **refuses** | `serve` | `refuse` |
| `parcel` | Does Dibbet fly away or stay? | What the player **makes** | `double` | `plain` |

Every story has the same three beats, so one piece of code plays all three.

1. **Ask.** The customer names a want, and the line names the choice. The player answers with a normal sale, a refusal or a product. The customer replies with one line.
2. **Turn.** The customer comes back, remembers the earlier answer and tells the secret. The player chooses again. This choice decides the ending.
3. **End.** The customer comes by, says one line and leaves something behind. The player has nothing to do here, so this beat cannot be missed. From that second on, one rule of the shop has changed.

The first choice changes the money of that day, the reply and the opening of the second beat. The second choice changes the shop for the rest of the week. Each story therefore has four paths and two endings, and nothing has to be written for combinations of stories.

**Why this form.**

- A small piece of story with a condition before it and an effect after it is easy to add, move and remove. [W1] The six visits and three endings here are such pieces, with the day and the last answer as the condition.
- A game can let the play itself be the choice and answer it in the next piece of story. The same writer warns with a game of her own: the way a player solved puzzles changed the text about the hero, and "No one noticed", because nothing had framed it as a choice. [W2] For this reason the line of every ask names the choice.
- In a known game about tending a bar, the drinks take the place of dialogue choices. One critic praises this and finds it difficult to see where a serving becomes a clear choice. [W3] Here each choice has two sides, and the reply follows at once.

**What the player may do instead.** Any choice that a story does not name works as "come back tomorrow". This holds when time runs out, when the goods have run out, and when Wenna or Dibbet is refused. The same beat returns on the next day. A refusal counts as an answer only in the story `meter`.

## The week

| Day | Visits | Named thing that is new on this day |
|---|---|---|
| 1 | `hand` ask | Wenna |
| 2 | `hand` turn, `meter` ask | Osric and the first meter check |
| 3 | `hand` end, `parcel` ask | The first change of the shop: the hand at the bench, or the box of roof fruit |
| 4 | `meter` turn, `parcel` turn | Lorcan's leaf of wild fruit |
| 5 | `meter` end | The second change: Osric's bell, or his stall |
| 6 | `parcel` end | The third change: salt fruit, or orders by air |
| 7 | None | All three changes work together, and the evening counts the stories |

The rules of the calendar are short. A beat is due from its day on. One story has at most one beat a day. A day has at most two visits, in the order `hand`, `meter`, `parcel`. The maker of a known game about a border desk worked with a similar share: two or three people a day were written by hand, and most others were built from the rules of the day. [W4]

A model of the calendar played all 64 patterns of choices, and it played every set of missed visits. [M]

- One week shows 15 of the 27 story lines, whatever the player chooses.
- A day shows at most three lines in the shop. When visits were missed, it can be four.
- With up to two missed visits, all three stories always end by day 7. With three missed visits this holds in 10 of 20 cases.
- Every line can be reached.

A story that is still open after day 7 stays open. The evening page then counts two of three, which gives the next week a goal. [H]

## How a beat shows inside a day of 60 seconds

The clock, the other customers and the knife keep going. A story customer behaves like every other one: this person takes one of the three places, waits, pays and leaves. No window opens, and no key is added for the story except the choice itself.

| Moment | What the player sees and hears |
|---|---|
| Second 0 to 3 | The thing that yesterday's story left behind stands in its place and moves once. |
| Second 15 | First visit. A bell with two notes rings, and a small light above the customer goes on. The line stands beside the head and stays until the sale. |
| Second 15 to 29 | The customer waits 14 seconds, as long as a customer under the dear sign. The time stops while the piece is on the bench. |
| At the sale | The coin sounds as always. The reply stands above the leaving customer for 2.5 seconds, while the next customer is already at the counter. A knot appears on the string of the customer's name tag. |
| Second 35 | Second visit, on days that have one. |
| Second 42 | No visit starts after this. The last part of the day belongs to the rush. |
| Evening | One line under the income of the day: the ending of a story, or who will be back tomorrow. When both are due, the ending is shown. |

All seconds are the team's figures. In a day of 45 or 90 seconds they shrink or grow with the day. A customer who waits to the end is gone by second 31.5, with the reply. When the bench holds the first visit longer than that, the second one starts after its reply has ended, and when second 42 has passed, it comes on the next day.

- **The first ten seconds hold no story.** They show the counter, the knife and the money (condition S1).
- **Two story lines are never on the screen together.** An ordinary customer says nothing while a story customer speaks.
- **Both choices stay open under each door sign.** A story customer can be given sealed or wild fruit on a cheap day and on a dear day.
- **A line is chosen at the moment it is spoken.** The makers of a zombie game look up each reply when the line before it has ended, because the situation may have changed by then. [W5] For the shop this means: a customer who has left sends no reply.
- **The knots are the memory.** A tag with one knot has asked, and a tag with two knots has told the secret. The player reads the state of a story without a menu. [H]
- **The bell is also a light**, so that a player without sound misses nothing.

## How the stories meet condition S5

S5 asks that something named differs between the first and the seventh day. Each ending puts one thing with a name into the shop and changes one rule. After three endings the shop of day 7 is one of eight different shops. A postmortem about a bartending game shows why the change has to reach the shop itself: that game consisted entirely of characters who approach the bar, wait, order, talk and leave, reviewers found that it lacked scope, and its maker agreed and wished for more activities and level goals. [W6]

| Ending | Change id | What it does | What it costs |
|---|---|---|---|
| `hand`, sealed | `roof-box` | The first three wild pieces of each day are ready to sell. | Wenna buys no more charge. |
| `hand`, wild | `cutting-hand` | The hand does one step of work on each sealed piece. It refuses to touch wild fruit. | The hand needs one sealed fruit a day. |
| `meter`, serve | `warning-bell` | A bell rings three seconds before each meter check, long enough to put the wild fruit away. | Osric takes one fruit a day without paying. |
| `meter`, refuse | `rival-stall` | The meter checks end. | Osric's stall opens opposite, and a cheap sale pays 1 coin less. |
| `parcel`, double | `salt-fruit` | Three pieces of salt fruit a day count as doubles without the extra work. | Dibbet is gone. |
| `parcel`, plain | `air-courier` | Once a day Dibbet takes a finished piece to a far customer, at the price of a dear sale. | Dibbet needs one fruit a day. |

- **An ending also serves condition S4.** In the story `hand`, the player who chose sealed fruit gets help with wild fruit, and the player who chose wild fruit gets help with sealed fruit. The gift strengthens the way that this player used less, so both ways stay worth a look. [H]
- **The numbers are starting values.** The designer runs them through a shop model before they are built. The model of `SOLO.md` showed that a machine which does two steps ends the choice between the two signs. The hand therefore does one.
- **`rival-stall` replaces the rival in the news of day 2** in `SOLO.md`. The rival then has a face and a reason, and the player caused it.
- **Each change is one value or one timer** in `src/tuning.js`, and the story code only switches it on.

A writer on short lines in games holds that a character's line grips more the more it concerns the player's own actions. [W7] The endings follow this: each speaks of the thing that the player sold, refused or made. The makers of a well-known village game put first among the things their game needed a place "in which the results of player actions remain". [W8] The hand, the bell, the stall and the salt fruit stay in the picture for the rest of the week for the same reason.

## All texts, with their ids

There are 36 texts: 23 spoken lines, 8 for the evening page and 5 names. Four places of the 40 stay free. The id in the first column is the key in `src/locales.js`.

### Story `hand`

| Text id | When | English |
|---|---|---|
| `handAsk` | Day 1 | My hand stops at ten. Sealed or wild? |
| `handReplySealed` | After sealed | Odd. It just said my full name. |
| `handReplyWild` | After wild | Oh! It can feel the dough. |
| `handTurnSealed` | Day 2, first answer was sealed | It is not mine. Sealed fruit told them! |
| `handTurnWild` | Day 2, first answer was wild | It is not mine. Sealed would tell them. |
| `handEndSealed` | Day 3, second answer was sealed | They took it. Have my roof fruit. |
| `handEndWild` | Day 3, second answer was wild | It wants day work. Sealed fruit only! |
| `handLedgerSealed` | Evening | {{name}} lost the hand. Wild fruit comes every morning. |
| `handLedgerWild` | Evening | {{name}} kept the hand. It cuts sealed fruit for you. |

### Story `meter`

| Text id | When | English |
|---|---|---|
| `meterAsk` | Day 2 | Meter check. One fruit. I pay later. |
| `meterReplyServe` | After serving | I saw nothing here. Nice shop. |
| `meterReplyRefuse` | After refusing | Noted. In pencil. |
| `meterTurnServe` | Day 4, was served | One more? They cut my own power. |
| `meterTurnRefuse` | Day 4, was refused | They cut my own power. One fruit? |
| `meterEndServe` | Day 5, was served the second time | Hear that bell? Then hide the wild ones. |
| `meterEndRefuse` | Day 5, was refused the second time | I quit. My stall opens over there. |
| `meterLedgerServe` | Evening | {{name}} rings before each check. He takes 1 fruit a day. |
| `meterLedgerRefuse` | Evening | {{name}} quit. No more checks, and a new stall opposite. |

### Story `parcel`

| Text id | When | English |
|---|---|---|
| `parcelAsk` | Day 3 | Far trip today. Can you make a double? |
| `parcelReplyDouble` | After a double | Far, far! I will wave. |
| `parcelReplyPlain` | After a plain piece | Then a near trip. Round the block. |
| `parcelTurnDouble` | Day 4, first answer was a double | I saw the sea! Nobody signed. Double? |
| `parcelTurnPlain` | Day 4, first answer was plain | Nobody signed. Again. A double? |
| `parcelEndDouble` | Day 6, a card comes through the hatch | I live by the sea now. Plant these! |
| `parcelEndPlain` | Day 6, second answer was plain | There is no address. May I work here? |
| `parcelLedgerDouble` | Evening | {{name}} found the sea. Salt fruit grows on your roof. |
| `parcelLedgerPlain` | Evening | {{name}} stays. One order a day goes out by air. |

### Regulars, names and shared lines

| Text id | When | English |
|---|---|---|
| `regularReseller` | Once a day | The smallest one. No. Smaller. |
| `regularPoster` | Once a day | Sealed, please. Label to the street. |
| `nameBaker` | Name tag | Wenna |
| `nameReader` | Name tag | Osric |
| `nameCourier` | Name tag | Dibbet |
| `nameReseller` | Name tag | Mirrin |
| `namePoster` | Name tag | Lorcan |
| `storyReturn` | Evening, after a missed visit | {{name}} will be back tomorrow. |
| `storyTally` | Last evening and title | Stories finished: {{done}} / {{all}} |

## Rules for the ids

- **A text id is built from the story, the beat and the answer**: `hand` + `Turn` + `Wild`. It holds no name of a person and no word of the line, so both can change while the id stays.
- **The id is written in full in the story table of the code**, as `textKey` in `src/lessons.js` of the starter. A search for `handTurnWild` then finds the text and the place that uses it.
- **Ids use letters only.** In i18next, the text library of the starter, the characters `.`, `:` and `_` have a meaning of their own inside a key.
- **A number in a text is called `number`, `done` or `all`.** The name `count` switches on the plural forms of i18next.
- **The save holds ids and no text**: the story id, the beat, the two answers and the change ids. All are lower-case, such as `hand`, `wild` and `cutting-hand`. The language can change in the middle of a week.
- **A person's name stands once**, under its `name` id. Every other line takes it through `{{name}}`.

One entry of the story table looks like this:

```js
{ id: 'hand', customer: 'baker', ways: ['sealed', 'wild'], dueDays: [1, 2, 3], changes: ['roof-box', 'cutting-hand'] }
```

**One thing to settle before the texts enter the build.** `tests/locales.test.mjs` of the starter asks for every key in `en`, `ja` and `zh-Hans`. The quick check therefore fails while these lines exist in English alone. The Japanese and Chinese drafts are due in the same step in which the lines enter `src/locales.js`, after a person has read the English. For a private demo in English alone, `BRIEFS-SOLO.md` lists the changes that the starter needs.

## Length on the screen

The lines were measured in Chromium with the font list of the starter, in pixels of its picture of 1280 × 720. The font found on this machine was Inter. [M]

| Group | Size | Widest line | Normal | Bold | Slanted and extra bold |
|---|---|---|---|---|---|
| Spoken lines | 32 px | `meterEndServe` | 598 | 616 | 633 |
| Evening page, with the longest name | 28 px | `meterLedgerRefuse` | 721 | 741 | 761 |

A plate for a spoken line that is 680 pixels wide holds every line in one row, with 14 pixels at each side. It covers a little more than half of the picture, so it stands above the counter, where no goods and no customers' hands are. No line has more than 11 words.

## For the translation

- `sealed` and `wild` are the two signs on the shelves. Each language uses one word for each of them everywhere, because the choice depends on it.
- `double` is a thing that is made. It carries no meaning of "twice the price".
- "In pencil" means that Osric can rub the note out. A language without this picture says that he may forget it.
- Dibbet is a machine and speaks in very short sentences. Wenna is warm and quick, Osric is dry, Mirrin is strict, and Lorcan is polite and vain.
- "They" in Wenna's lines is the owner of the hand. The line may name an owner and may not name the company, because the player can guess it.

## What to ask people

The stories work when a person can tell them again. After one week, one question is enough: "Who came back, and what did you do for them?" The answer is good when it names two of the three customers and, for one of them, the player's own act and what it changed in the shop (team's figure). When nobody can name an act, the choice was not seen, and the ask line or the sign on the shelf changes first.

## Limits

- Every statement about what players notice, remember or enjoy is a hypothesis. No person has read these lines in a game.
- The first story ends on day 3, about four minutes into the sitting. A player who stops earlier sees no ending.
- The names were looked up in four public catalogues, and not every request was answered. The suggestion list of IMDb offered none of the eight. The Steam store gave no game for any of the eight names of the cast and the setting. Open Library gave no book for Wenna Strake, Lorcan Plume, Mirrin Coop, Pellmoor, Tollbright and Sconce Street. It gave no answer for Osric Thimm. For Dibbet it listed 42 entries, and the ones shown were about a person called Dibbets. Wikipedia answered for Dibbet and Mirrin Coop, with no hit, and for Sconce Street, with pages about lamps among the first hits. A person makes a full web search before the names go public.
- The effects of the six endings as written here have not been run through a shop model. The four that `BRIEFS-SOLO.md` builds were measured with the values of that file.

## Sources

All read on 29 December 2026. For [W1] and [W2] the text of the article was read, and the diagrams and the readers' comments were left out. For [W5] all text of the slides and notes was read, and the films were not seen.

- [W1] Emily Short, "Storylets: You Want Them", 29 November 2019, https://emshort.blog/2019/11/29/storylets-you-want-them/
- [W2] Emily Short, "Casual Games and Storylets: Or, How to Make Game Mechanics Express Choice", 9 January 2020, https://emshort.blog/2020/01/09/casual-games-and-storylets-or-how-to-make-game-mechanics-express-choice/
- [W3] Katherine Cross, "Sukeban Games' beguiling VA-11 Hall-A makes cyberpunk sexy", Game Developer, 22 June 2016, https://www.gamedeveloper.com/design/sukeban-games-beguiling-i-va-11-hall-a-i-makes-cyberpunk-sexy
- [W4] Leigh Alexander, "Road to the IGF: Lucas Pope's Papers, Please", Game Developer, 4 February 2014, https://www.gamedeveloper.com/design/road-to-the-igf-lucas-pope-s-i-papers-please-i-
- [W5] Elan Ruskin, a talk on dynamic dialogue at the Game Developers Conference 2012, slides with speaker notes, https://steamcdn-a.akamaihd.net/apps/valve/2012/GDC2012_Ruskin_Elan_DynamicDialog.pdf
- [W6] John Cutler, "Postmortem: Cutler Creative's Last Call", Game Developer, 11 May 2001, https://www.gamedeveloper.com/design/postmortem-cutler-creative-s-i-last-call-i-
- [W7] Natalie Mikkelson, "Adding Life To Worlds With Dialogue Barks", Game Developer, 18 May 2020, https://www.gamedeveloper.com/design/adding-life-to-worlds-with-dialogue-barks
- [W8] Kelsey Lewin, "Book Excerpt: Animal Crossing tracks the rise of the original cozy life sim", Game Developer, 27 August 2024, https://www.gamedeveloper.com/design/book-excerpt-animal-crossing

The lines as data, the calendar model and the measurement stand in the folder `story-tools/` of the lead's working folder, which git leaves out: `story-lines.json`, `story-week.mjs` and `measure-lines.mjs`.

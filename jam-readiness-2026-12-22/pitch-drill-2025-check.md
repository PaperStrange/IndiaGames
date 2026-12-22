# Check of the three 2025 pitches, theme "Bubble"

| | |
|---|---|
| By | `game-master`, 22 December 2026 |
| Checked | `pitches.md` in this folder, against `docs/knowledge/game-design.md`, `docs/knowledge/play-notes.md` and `docs/ggj-2027/RESEARCH.md` on `origin/main` |
| Evidence class | Agent model (numbers from the scripts in `game-master/` and the designer's three scripts), agent reasoning on the pitch text, desk research for the neighbouring games. Nobody has played any of the three. Every statement about what a stranger says, understands or enjoys is a hypothesis. |

| Pitch | Verdict | Weakest point | Repair |
|---|---|---|---|
| 2025-1 Same Potato | repairable | A dear potato reaches the loser by the neighbour's key, so nobody is tempted at 118 | Four numbers in `src/tuning.js` |
| 2025-3 All Is Well | repairable | Nothing on the screen is a bubble, so the stranger names a spotlight | The disc becomes the soap bubble the King floats in |
| 2025-2 Too Close! | weak | The keyboard reports a key and never whose finger pressed it, so an owner can shield their own bubble for a whole round | One lit letter per bubble; a second fixed habit and the keyboard risk remain |

**Ranking:** 2025-1, 2025-3, 2025-2.

**For the owner:** Same Potato. Its verb is one key per person, its picture tells the rule from across a room, and its one fault is repaired by four numbers before any code is written. The question for the owner's hands comes from a real potato and a caller with drawn limits: does your finger take it at a price you had sworn to refuse?

## 2025-1 Same Potato

**Say back.** Yes, reshaped: "It's hot potato, only you sell it and it gets dearer." The word that goes missing is "sell", which turns into "pass", and with it goes the market. The price printed on the potato has to give it back.

**Theme in the rule.** Probably, with help. A price that climbs, a skin that swells and a bang lead to "a bubble" at a booth where the theme hangs on the wall. The name that comes to mind earlier is "hot potato", because the object is a potato. The screen tells it through the price on the potato, its size, the ground colour and the bang. One part of the rule works against the theme: the holder can force the neighbour to buy, while a price bubble lives on a buyer who wants the thing.

**Second 5 and second 60.** Second 5: one player holds the potato at about 40 and decides when to sell; the other decides whether to grab. Second 60: the same two decisions, around the eighth potato, with purses near 410 and 190. Neither waits longer than about 3.5 seconds, which is the time the price needs from 30 to 60 when nobody presses.

**A round with the pitch's numbers.** Assumed: price 10, growth 22% a second, 8% per sale, limit spread evenly on a logarithmic scale from 20 to 240, fee one fifth, 0.35 s of flight, 0.35 s reaction, 1.5 s between potatoes, 300 coins each. A grabs below 30 and sells from 60; B is impulsive, grabs below 120 and sells from 60 (`potato-trace.mjs`).

| Potato | Hidden limit | How it reached the loser | Bang | Coins A : B |
|---|---|---|---|---|
| 1 | 78 | B sells at 65, A pays 52 | 7.3 s, A | 272 : 328 |
| 3 | 129 | sold at 65, 82 and 103 within 1.4 s | 22.2 s, A | 244 : 356 |
| 5 | 212 | sold six times from 65 to 206, one sale every 0.7 s | 40.8 s, B | 354 : 246 |
| 8 | 37 | B grabs at 34 | 60.0 s, B | 411 : 189 |
| 10 | 61 | the bell at price 21 | 75.0 s, B | 350 : 250 |

- **The promised moment.** Above 60 both players sell at once. When a planning player takes part, 94% of the potatoes that end at 60 or more reached the loser by the neighbour's press. The loser pressed nothing.
- A grab at 100 or more followed by a burst within 1.5 s happens 0 times a round between two planners, 0 times between a planner and an impulsive player, and 0.9 times between two impulsive players. The designer's own pair, 60 and 90, never grabs above its limits, so the pitch's 118 never occurs in the designer's model. Its "about 6 of 9" counts cheap grabs.
- **Why.** A grab costs 1.2 times the price and a sale returns 0.8 times, so the grabber has to hold for 1.5 s to break even. On average a grab repays itself only up to price 27.
- **Fixed habit.** Of 56 plans made of two price limits, "grab below 30, sell from 60" wins 50% or more against every other: 58% against the impulsive player, 73% against selling at once, 89% against pressing at every chance. A pair needs several rounds to find it, and luck keeps each round open (median margin about 80 coins of 300).
- **Doing nothing.** Two idle players end 0 to 0. One idle player loses every round to the planner and wins every round against a player who presses at every chance. The designer's own table shows the same 100%, and the pitch's text leaves it out. A shy stranger beside a frantic one is a common booth pair.

**The repair in numbers** (`potato-moment.mjs`, `potato-idle.mjs`). Top of the hidden limit 240 → 1,000, growth 22% → 32% a second, fee one fifth → one tenth, purse 300 → 1,000. The rhythm stays: about 10 potatoes a round, 6.3 s each.

| | Pitch | Repaired |
|---|---|---|
| Highest price at which a grab repays itself on average | 27 | 170 |
| Time a grabber has to hold to break even | 1.5 s | 0.4 s |
| Grab at 100 or more that bursts within 1.5 s: two planners | 0 a round | 1.8 a round |
| The same: planner and impulsive | 0 | 2.8 |
| The same: two impulsive | 0.9 | 4.2 |
| Potatoes ending at 60 or more that came by the neighbour's press, planner in the pair | 94% | 25 to 29% |
| Pressing at every chance, share won against the best plan | 11% | 34% |
| Never pressing, share won against pressing at every chance | 100% | 85% |

**Hour six.** Fits. One key each replaces steering, physics, motes and shades, and the scene chain, clock, pause, mute and languages stay. One item is missing from the list: the bot and the steering checks in `tests/browser.mjs` belong to the sample, and hour six ends with `npm run check`, so the new round needs its own bot. Cut the title screen as a toy; the drawn key under each hand moves into the opening of the round.

**Nearest known.** The playground game Hot Potato. In its market form: crash betting games, where a multiplier climbs to a hidden limit and the player leaves in time. Among the 2025 entries: Market Bubble ("stock market chicken", 30 seconds, several players) and Hot Housing Bubble (click to raise a price, stop before the pop). Distinct here: one object between two people, and the only customer is the person beside you. The picture stays clear of casino signs, so that a site has no reason to read it as a betting game. 159 entries of 2025 mention speculation, so the reading itself is a common one.

**Weakest.** With the pitch's numbers a dear potato reaches its loser by the neighbour's key and the grab at 118 never pays, so the temptation that the pitch sells is missing from a round between people who have understood it.

## 2025-2 Too Close!

**Say back.** Yes, and it is the best sentence of the three: "You grow a bubble on the keyboard and the other one pokes it." The word that goes missing is "across", and nothing is lost with it.

**Theme in the rule.** Yes. A round disc swells and bursts at a touch, and a hand has just come too close. The bubble is on the screen and between the two bodies.

**Second 5 and second 60.** Second 5: each player holds a third small bubble with one hand and aims with the other. Second 60: both hold a bubble that counts three times at the bell, and both poke. Nobody waits.

**A round with numbers.** Assumed: radius 0.5 key widths, growing 0.45 a second, keys at laptop positions, 0.4 s after a collection, 0.8 s after a burst, a stray press protects for 0.6 s as in the designer's model (`keyboard-model.mjs`).

- **The fixed habit.** The rule thickens the skin after "a stray press outside it". The computer hears a key and cannot hear whose finger it was. The left player holds B with one hand and taps Q with the other every 0.5 s. The skin stays thick without a gap until the bubble reaches Q. After 9.4 s the bubble holds 27 letters, 378 points. Six such bubbles fill the round: 2,268 points, no burst possible. The best honest play against an attentive neighbour, a bubble around D let go after 1.4 s, earns about 256. Around D with a tap on Q the habit still earns 1,170.
- **Why the shield cannot simply go.** Without it a constant slapper bursts as well as a player who aims: the holder keeps 231 points against the slapper and 256 against the aimed poke at 1.4 s, 85 against 165 at 1.6 s. One shield per bubble gives the same numbers. Whatever protects against slapping is also in the owner's own reach.
- **The promised moment.** The pitch shows a torn bubble of 78 points, 12 letters after 3.4 s. An attentive neighbour in the model is always in before 2.5 s: the median burst holds 5 letters (15 points), the largest 6 (21 points). The large burst needs a neighbour who looks away for three seconds.
- **Doing nothing** earns 0.

**Hour six.** Fits only without touch. Thirty keys, the moved controls (P, M and L become letters), the count, the torn disc and new browser checks remain. Three cases have to be decided before any code: whose bubble a press in a resting half starts, what happens when a bubble grows over the key that the neighbour is holding, and whether two bubbles may overlap. Cut touch on the drawn letters. On a tablet the hands would cover the letters as well.

**Nearest known.** Blow or Bust and Tavern Bubble (泡泡酒馆), both of 2025, both for two players at one keyboard, both with a key held to blow; the one pokes with a drawn finger, the other fires darts. Distinct here: the fingers are real, and the keyboard is the board.

**Weakest.** The keyboard reports a key and never whose finger pressed it, so the rule that is meant to stop slapping lets each owner shield their own bubble for the whole round.

**Repair.** Strays do nothing. When a bubble takes in its earliest letter, one letter inside lights up, and only that key bursts it. The owner can cover it with a palm, and tapping elsewhere protects nobody. In the model a constant slapper then takes less from the holder than an aimed poke does from 2 s on. A second habit appears: a bubble around D let go after 1.4 s earns 500 a round, because no aimed poke arrives in time.

**What the repair leaves open.** Two held keys and a poke are three letters at once. Many laptop keyboards lose some of these, as far as I know, and card G-9 says that players blame the game when the technology fails. The designer's test settles it on one laptop, and an external keyboard that reports every key would settle it for the booth. Four hands on a letter field about 19 cm wide also ask two strangers to touch each other within ten seconds.

## 2025-3 All Is Well

**Say back.** Yes: "You hide the mess from the king." The words that go missing are "painted boards", which is how the player does it. The theme is absent from the sentence, so it cannot come back either.

**Theme in the rule.** No. After one round the stranger names a king, a spotlight and ugly houses. The disc is a beam of light and it cracks, which glass does. The screen holds no bubble, and the link needs an explanation from the booth.

**Second 5 and second 60.** Second 5: both carriers run freely on an open hill while the King yawns; the opening task arrives at second 6. Second 60: the disc moves at 408 px a second and rests 0.78 s; one carrier stands in front of a ruin, the other stands 150 px beside it and waits for the head turn. One of the two waits at nearly every moment: in the model each player stands still for 71% of the round.

**A round with numbers.** Assumed: the designer's field and speeds, runners at 420 px a second, disc radius 110 px, a board covers 75 px, reaction 0.3 to 0.6 s (`king-model.mjs`).

- **The promised moment.** The double take starts when the disc is 150 px from the ruin. The ruin left the disc at 110 px, so 40 px earlier: 0.2 s at the slow speed, 0.09 s at the fast one. The keeper needs 0.3 to 0.6 s to react to the disc leaving, so the keeper is still in front of the ruin when the King looks back. 10% of the double takes crack the bubble. The collision and the crack that the pitch shows are missing in the other 90%.
- **The fixed habit.** "The nearer one stays until the light has gone, the other goes to the next" reaches the bell in 82% of rounds. The same habit gives 23 or 24 "Lovely!" in every one of them, because the King sets the count. A pair that knows it has seen its last new result.
- **Doing nothing** ends after a median of 8 s, and one active player alone does no better. The rule does need two people.
- **A change to the double take.** The King looks at the next ruin for half a second and then snaps back, once every 20 s: 71% of the double takes crack, the same pair reaches the bell in 29% of rounds, and the median round ends at 66 s. Shorter rests for the disc (0.8 to 0.3 s) bring standing still from 71% to 67% only.

**Hour six.** Fits best of the three: two runners, steering, touch halves, clock and results come from the starter, and the new parts are the disc, eight plain blocks and the cover check. Cut the "Lovely!" count, a number that is the same every round; the spoken word stays.

**Nearest known.** Lovers in a Dangerous Spacetime, as far as I know its rule: two people run between posts to turn a shield toward the next danger. Among the awarded games, Clash of Clowns: Please the King! (2024) has two jesters in front of a king. Distinct here: the danger is a look, and the shield is a lie.

**Weakest.** The theme is absent from the screen and from the sentence: a stranger sees a spotlight, and nothing ever looks or behaves like a bubble.

**Repair.** The disc becomes the soap bubble the King floats in: he drifts over the town inside it, an uncovered ruin makes its skin shiver, and the third one pops it and drops him into the mess. The rule and its numbers stay, and the sentence can say "Keep the King in his bubble". The later double take above belongs to the same hour of tuning.

## What the cards say

| Card | 2025-1 | 2025-2 | 2025-3 |
|---|---|---|---|
| G-1, one amusing sentence | supports | supports | supports |
| G-2, the theme is the rule | supports, weakened by the forced sale | supports | contradicts until the disc is a bubble |
| G-3, people in the room | supports | supports | supports |
| G-4, a failure feels like the player's own doing | contradicts at the pitch's numbers (94% came from the neighbour), supports after the repair | open: a press that the keyboard loses | supports |
| G-6, arithmetic before building | the best grab price is 27, the promise is 118 | 2,268 against 256 | 10% of double takes crack |
| G-9, reliable input, players police the rules | supports: one key each | contradicts on input; which hand pressed would be left to the players | supports |
| G-10 and G-11, a social act | tempt and blame | reach and shield | shout who stays |

**Test T3, the owner's rule tricks.** `docs/knowledge/play-notes.md` names no trick yet, so no pitch builds on one.

## Find nobody asked for

The centipede game of game theory, as far as I know it: two people take turns to take a growing pot or pass it on. Theory says the opening player takes at once; people in experiments pass for several turns, because each trusts the other to pass once more. That trust is what Same Potato wants from its players. The team could test the potato's numbers against this one question: how many times do two strangers pass before one of them stops? A source has to be read in full before it becomes a card.

**Next study item:** 2, games for two at one device. The three pitches raise the same open point: what the second pair of hands does while the other acts, and who caused what.

**The one question for the owner's play:** with a real potato, thirty coins and a caller, do you grab at a price you had sworn to refuse, and can you say afterwards why your coins went?

## Commands

Run in `game-master/`.

| Command | Gives |
|---|---|
| `node potato-habits.mjs 0.2 0 loser 20 240` | 56 plans against each other, the best plan, the idle and the impulsive player |
| `node potato-moment.mjs '{}' '[20,30,45,60,90,130]' 100` | How often a grab at 100 or more bursts, by pair |
| `node potato-moment.mjs '{"limitMax":1000,"growthPerSecond":0.32,"startCoins":1000,"hasteShare":0.1}' '[20,40,70,110,170,260,400]' 100` | The same with the repair |
| `node potato-idle.mjs '{}'` | The player who never presses |
| `node potato-trace.mjs '{}' 30 60 120 60` | The round in the table above, line by line |
| `node keyboard-model.mjs` | The shield habit, burst sizes, slapping, the lit letter |
| `node king-model.mjs '{}'` | Causes of cracks, standing still, the "Lovely!" count |
| `node king-model.mjs '{"doubleTakeWhen":"arrived","doubleTakeEverySeconds":20}'` | The later double take |

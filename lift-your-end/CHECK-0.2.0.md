# Check of the design of "Lift Your End!" 0.2.0

By the game master, 30 December 2026, on `2cc68425`. Figures marked [T] come from tables 8 and 9 of `model/TABLES.md` (600 rounds a value). Figures marked [G] come from a program of the check (200 rounds a value, seed 20261229, a difference of 10 points lies within chance). Both are agent models. [A] is arithmetic on `src/tuning.js`. Every statement on what people feel or understand is a hypothesis.

## Verdict: passes after named repairs

The way for the first pulls and the truck values (450, gaps 1.9 to 2.1) stay. By weight:

1. **The closed lane tells the partner to stand still** (`src/locales.js`). When both hold their keys apart, nothing moves and nothing counts, and no text says so.
   - `pullTaskTwo`: "Player 2: walk!⏎Player 1: hands off!"
   - `pullTaskOne`: "Now player 1: walk!⏎Player 2: hands off!"
2. **Player 1 gets room for the pull** (`src/tuning.js`, `src/rules.js`). After a pull of exactly 60 player 1 has about 70 pixels to the left edge, and any push back takes from it. `closedLane.pullDistance: 60` becomes `closedLane.pullDistances: [40, 60]` (player 1, player 2). Test 2 of the build list then expects `laneOpens` after 40 pixels of player 1.
3. **The words "too tight to wait" go** (`src/locales.js`), because a level pane can pass (answer 4). `newTrucks`: "New: fast trucks! Turn first, then cross". It also says where the turn belongs: on the kerb.
4. **The lesson at the side names the order** (`src/locales.js`). `lessonTurn`: "{{control}}:⏎turn the glass first,⏎then cross together".
5. **Three seconds for the three lines of the Truck Street banner** (`src/tuning.js`, `src/scenes/play-scene.js`). `ROUNDS.truckStreet` gets `intro: { seconds: 3 }`, and `introSecondsLeft` reads `tuning.intro.seconds` of the round.
6. **A shorter line in the closed lane** (`src/locales.js`). `newPulls`: "No cars yet: nothing can break". A newcomer has nothing to compare "New" with, and the title already carries the news.
7. **The record** (`DESIGN.md`, head line 2, "The named rounds"). "A level pane wins 0%" holds for the programs of table 9. Beside it belongs: "a pair that runs right behind the truck with a level pane wins 39% (practised), 12% (strangers), 9% (clumsy strangers) [G]".

When time allows for one alone, repair 1 goes first. Repairs 1, 3, 4 and 6 are text alone.

## 1. The first pulls

Sound. Player 2 first is right: player 2 stands at the front with 270 pixels to walk, player 1 has 1 pixel behind at the start [A]. The pull of player 1 then brings the pair back to the kerb before the cars come.

- *Time:* half of the pairs are through in 9.0 s, nine tenths in 11.2 s, the limit is 20 s [T]. With the banner that is 11 to 13 s of 300, about 4%, and 7% at most. The reading time of 2 to 6 s a person is assumed.
- *Gain:* strangers win the first round in 38% in place of 18%, clumsy strangers in 16% in place of 8% [T]. Most of it rests on the assumed surprise. Certain by the rule: no opening pull can cost a pane.
- *What can stop them:* both walk at once (repair 1), or player 1 runs out of room (repair 2). Neither locks the game, because the lane opens after 20 s.
- *What can bore them:* with 11 s, little. Up to five texts stand there at once: goal, task, line and a lesson at each side. The task has to be the largest.

## 2. Truck Street at 450 with gaps of 1.9 to 2.1 s

It can be won, and skill decides. With the turn, by reaction time and the mistakes of the pair:

| Pair | Reaction | Won | Panes of 2 |
|---|---|---|---|
| practised | 0.30 s | 96% [T] | 1.96 |
| strangers | 0.35 s | 48% [T] | 1.35 |
| strangers, slower | 0.45 s | 31% [G] | 0.99 |
| clumsy strangers, slower | 0.50 s | 19% [G] | 0.70 |

- *The crossing itself is fair.* A turned pair needs 0.6 s from kerb to island [A]. A truck reaches even the upper end of the pane 1.0 s or more after its arrow lights. So the rule for people is short: arrow dark and no truck on its way: go. It leaves about 0.4 s to spare.
- *The turn has a safe place.* A pane is 260 long and the bank 315 wide, so a pair turns there with no truck near. On the way to the second truck lane the turn lies over the car lane, where lifting protects it.
- *A turn begun inside the lane* takes 0.8 s when both walk and 1.5 s when one walks [A], longer than the warning. The pair then runs on or loses the pane; strangers lose 2.5 panes a round to trucks [T]. The painted `glass-fits` stands inside the lane and can invite this. Repairs 3 and 4 answer it.
- *Longer gaps give little:* at 2.2 to 2.4 s strangers win 50%, at 0.45 s 33%, at 0.5 s 19% [G]. The lost rounds come from finding the turn together.
- *If it is too harsh with people:* `ROUNDS.truckStreet.targetPanes` 2 → 1. Strangers then win 87% and clumsy strangers 74% [T, one pane given]. The help after two lost rounds does this already, so the value stays 2 for 2 January.

## 3. Does the picture show it before the first truck?

It is there from the first picture, and trucks are already on the road. It shows "level: no, turned: yes" through crosses, a tick and the actual lengths, without colour. It does not show "too tight to wait": on the car lane a level pane sticks out as far and is right there. The rhythm of the trucks shows the tightness, after two of them. For the choice of the pair "turn it" is enough. Ask the pair on 2 January before the first truck: "How will you two get across?"

## 4. Is there a cheaper plan than turning?

- *Turned the whole way:* 0% practised, 1% strangers [T]. The car lane is free for 0.4 to 0.6 s for a turned pane and the crossing takes 0.6 s [A].
- *Level over all three lanes in one run:* 0% practised and strangers [G].
- *Level, right behind the truck, with a stop on the islands:* 39%, 12% and 9%, against 95%, 48% and 28% to 31% with the turn [G, T]. It needs 1.6 s of a free 1.8 to 2.0 s, and no truck broke a pane of a practised pair. The losses come from the car lane. The program is simple, so a better one can win more.

Turning stays the best plan found, by 56 points practised and 37 strangers. The friends who "would like to wait for chance" keep a way that sometimes works. Tighter gaps close it at the cost of the turn: at 1.7 to 1.8 s the level run falls to 13% and 4%, the turn to 83% and 30% [G]. So 1.9 to 2.1 stays.

## 5. Do people still fail at first?

Yes in the model: strangers lose the first round in 62%, clumsy strangers in 84%, and win 2.75 and 1.93 of the opening five [T]. The two friends won 2 of 5 on 0.1.0. With half the assumed surprise strangers win the first round in 56%, so the failures become fewer when people get used to the pull quickly. In five minutes a pair reaches Truck Street once, at about 2:30 to 3:00 [A], often with a pane given after two losses.

**The question for 2 January:** after which lost pane does one of the two say how to do it better, and is it about the pull, the lift or the turn?

# Waves: three pitches

Evidence class of every number: agent model, 200 rounds for each pair of plans and 1000 for the count of turned rounds (`models/`). The errors of the people in the models are assumptions. Nobody has played any of the three. The models leave these parts out: in pitch 1 the press that is remembered during the rest, in pitch 2 the choice of lane (a bicycle hits in 35% of cases), in pitch 3 a mistake in the decision beat.

## Pitch 1: Bathtub Manners

**The sentence**: "We share one bathtub, and I sit down so hard that my water takes the foam crown off your head."

- **Who plays**: two at one device.
- **Meaning**: the object. Water runs both ways, comes back from the walls and adds up.
- **Origin**: the owner's trick G-15, preparation before one big hit.
- **Verb**: rise and sit down. The hands hold the key to rise out of the tub, let go to drop, and steer along the own half.
- **The 30-second loop**: rise, drop, a hill of water crosses the tub, the rival's crown flies off, the rival tumbles. The same drop comes back from my own wall, so I rise again to let it pass below me, and that rise is already the next preparation.
- **What a bystander sees in ten seconds**: two people with towers of foam on their heads in one tub, one of them rising like a whale, a hill of water, bare feet in the air.

**The rule in numbers**

| Thing | Value |
|---|---|
| Round | 60 s; a tumble of one player gives the other one 1 point; most points win |
| Tub | 1200 px wide; the players sit within 120 to 520 and 680 to 1080; steering 260 px/s while seated |
| Rise | Full height after 0.9 s; above the water from 30% of it (0.27 s); after 1.5 s the bather drops without letting go |
| Drop | One hill of water to each side, as high as the rise (0 to 1); speed 520 px/s; 0.25 s of rest after it, and a press in the rest lifts at its end |
| Obstacles | Each wall and each bather that a hill passes takes a third of its height; below 0.2 it is gone |
| Mishap | All hills within 60 px of a seated bather add up; at 0.6 or more the crown flies and the bather tumbles |
| Tumble | 1 s; one press in its second half kicks up two hills of 0.3; protection ends 1.6 s after the mishap |

A full drop arrives at the rival with 1, and at its own maker from the back wall with 0.67: both can take a crown. A drop from a short rise takes one only together with other water.

**The three numbers**

| | Result | Value asked for |
|---|---|---|
| N1 | "Act" wins 100% and "Wait" 0%, against the player who never presses and against the one who rises only to let water pass | lead of 15 points |
| N2 | A full drop takes the rival's crown within 15 s in 98.5% of rounds; median 4.6 s; 18.3 times a round | 90% |
| N3 | Theme 2 (the running hill, the hill that comes back); act 2 (the bather in the air, the flying crown) | 1 and 1 |

Full preparation against short, quick drops: 100% to 0%. Two acting players: 38.5%, 43.0% and 18.5% draws, 31.6 points a round.

**The eight questions**

- **Q1**: Second 3: two bathers rise, knees dripping. Second 6: one bather feet up, a crown in the air. Second 10: one bather up, a hill runs below them, a second hill comes back from the wall behind the other.
- **Q2**: I take the crown off your head by sitting down. You shout: "My hair!"
- **Q3**: The hill of water that runs, comes back and grows where it meets another.
- **Q4**: At most two: one for steering, one for the action.
- **Q5**: The full drop. It exists from second 1 to the end.
- **Q6**: "Act": at most 21 tumbles for one player, each with about 0.87 s without effect: 18 s, 30%. At 7.5 presses a second: at most 26 tumbles, 23 s, 38%. The key works again at most 1 s after each mishap.
- **Q7**: They see the hill coming back behind a player who watches the rival. The word: "Behind!"
- **Q8**: One tub, one proud bather with a tower of foam, two feet sticking out of the water beside them.

**What the cards ask**

- **Eyes and danger (G-20)**: each player watches the rival's half. The danger comes from the wall behind their own back; every full drop sends one.
- **The call (G-21, G-22)**: from the drop to its return lie 2 × the distance to the wall ÷ 520 px/s: 0.46 s at the wall side of the own half, 1.2 s in its middle, 2.0 s at its inner end, and the last useful press comes 0.27 s earlier. "Behind!" names a place. The answer keeps a choice: a rise too early ends in the forced drop, a rise too late in a tumble.
- **The first person alone (G-30)**: they rise and drop, rock the water and a row of rubber ducks, with no score and no loss. The press of the second one is their first drop into the tub, and its splash starts the round.
- **The loser's part (G-35)**: two feet out of the water for 1 s; the key kicks up water that can still take the rival's crown; both act again after 1 s.
- **Preparation (G-15)**: a rise costs up to 0.9 s, the rival can send a hill in that time, and the prepared state is the height of the body.

**E2**: the act is a full drop in the last ten seconds, or a kick that adds to it. The model counts 154 turned rounds of 1000; the sheet asks for 100.

**The three product questions (hypotheses)**: Why play it: to throw a friend over by sitting down. Why this one: the weapon is one body and shared water, and it endangers its owner. What is distinctive: preparation, attack and escape are the same movement.

**First playable in 135 minutes**: replaced: `src/rules.js` (hills as a list of place, direction and height), `src/tuning.js`, the field of `play-scene.js`, `bots.js`, `lessons.js`, `events.js`, `tests/game.mjs` and the texts. Kept: scenes for title, pause and result, `controls.js` with a hold in place of a press, two-player mode, looks, languages, volume and session log. The water is one curve whose height is the sum of the hills. Minute 45: rise, drop and one hill; minute 90: walls, sums, tumbles and points; minute 135: a full round with sound.

**Riskiest assumption**: people read when a hill arrives and rise in time; the model assumes a spread of 0.12 s and one hill in five overlooked. **One-hour test**: one page with one bather, a hill every 1 to 2 s, first from the front and then also from behind; two people try 40 hills each. It holds when they let half to nine tenths of them pass.

## Pitch 2: Not You

**The sentence**: "I raise my hand to you, you raise yours back, and I was only fixing my hair."

- **Who plays**: two at one device.
- **Meaning**: the social one, a raised hand that greets.
- **Origin**: an embarrassment everybody knows.
- **Verb**: raise the hand. Hold the key to greet, let go early to touch the hair, press while the rival's hand is up to answer. Steering moves between the two lanes of the pavement.
- **The 30-second loop**: my hand goes up; you answer or you stay cold; the end shows which was right; eight onlookers walk over to the one with better manners. I try it again with the other intention.
- **What a bystander sees in ten seconds**: two people on opposite pavements, an arm shoots up, the other one answers with a huge smile, the first one combs their hair, and the onlookers walk away from the smile.

**The rule in numbers**

| Thing | Value |
|---|---|
| Round | 60 s; the player with more points wins; the lead is at most 8, one onlooker for each point |
| Raised hand | Counts after 0.6 s; from 0.4 s on the picture shows whether it is a greeting or the hair |
| Greeting without an answer | 3 points for the greeter: the other one is rude |
| Greeting with an answer in time | 1 point for the one who answered |
| Hair, and the other one answered | 1 point for the pretender |
| Hair, no answer | 0 |
| Busy arm | 0.8 s after a raised hand, 0.6 s after an answer; a hand raised to a busy rival gives nothing; two hands within 0.15 s are a greeting of both, 0 points |
| Bicycle | Two for each player, one between second 12 and 30 and one between 32 and 50, seen for 1.5 s in one lane; a hit keeps the arm busy for 0.8 s |

**The three numbers**

| | Result | Value asked for |
|---|---|---|
| N1 | "Act" wins 100% and "Wait" 0%, against no press, against an answer to every hand, and against an answer after a careful look | lead of 15 points |
| N2 | Somebody answers a hand that only went to the hair within 15 s in 97.5% of rounds; median 3.1 s; 13.0 times a round | 90% |
| N3 | Theme 2 (the raised arm, the answering arm); act 2 (the hand in the hair, the red face) | 1 and 1 |

"Act" greets with one hand in five and answers three in five. Against a player who always greets it wins 45.0% to 49.0%, against one who always pretends 44.0% to 41.5%: the difference is within chance. Two acting players: 54.0% to 39.5%, 22.2 points a round.

**The eight questions**

- **Q1**: Second 3: one arm up, the other one twitches. Second 6: a big answer to a person who combs their hair; red face. Second 10: onlookers cross the street, both arms ready, the next arm goes up.
- **Q2**: I make you answer nobody. You shout: "Oh, come on!" and the room shouts: "Not you!"
- **Q3**: The raised arm itself.
- **Q4**: At most two: one lane key and the action.
- **Q5**: The raised hand, true or pretended. It exists from the first second to 0.6 s before the end.
- **Q6**: "Act": at most 24.0 s, 40%. At 7.5 presses a second: every press pretends, 0.8 s of each 1.4 s are busy, 34 s, 57%. The key works again after 0.8 s at most.
- **Q7**: The room sees the hand at the same moment as the rival, and its share is the surprise at the answer to nobody, readable from the arm in the hair and the red face. It sees the bicycle earlier. The word: "Bike!", after the player's colour.
- **Q8**: One person greets a lamp post with a red face; opposite, the other one combs their hair among eight onlookers.

**What the cards ask**

- **The price of the pretence (G-33)**: an answer to the hair costs 1; an ignored pretence costs 0, times the 1 of an answered greeting, is 0. The price of the jump is higher, so looking on does not pay. The difference shows 0.2 s before the hand counts.
- **Eyes and danger (G-20)**: each player watches the rival's hand. The bicycle comes along their own pavement from the edge of the screen, two for each player.
- **The call (G-21, G-22)**: 1.5 s from the edge to the hit, about 0.3 s of them for the change of lane. "Red, bike!" names a fact; the escape needs the player's own steering, while the rival may choose that second to raise a hand.
- **The first person alone (G-30)**: they raise a hand to people who pass, and these answer, with no score and no loss. The press of the second one raises their arm in answer, and that starts the round.
- **The loser's part (G-35)**: the red player keeps the stupid smile for 0.6 s and may walk away while the hand sinks; the key does nothing in that time, and then both can act. This is the pitch's weak answer to the card.

**E2**: the act is a greeting that stays without an answer, 3 points. The model counts 124 turned rounds of 1000; the sheet asks for 100.

**The three product questions (hypotheses)**: Why play it: to embarrass a friend with a gesture both know. Why this one: a duel of manners in which kindness is the weapon. What is distinctive: the winner is the one who read the other person.

**First playable in 135 minutes**: replaced: `src/rules.js` (states of an arm, the four results), `src/tuning.js`, the field of `play-scene.js`, `bots.js`, `lessons.js`, `events.js`, `tests/game.mjs` and the texts. Kept: scenes for title, pause and result, `controls.js` with a hold, two-player mode, looks, languages, volume and session log. Minute 45: two arms with three states; minute 90: results, onlookers and faces; minute 135: bicycles, sound, a full round.

**Riskiest assumption**: strangers answer at first sight, although they know that a pretence exists. **One-hour test**: two people stand three metres apart with a phone that beeps every three seconds; in turn one raises a hand for a greeting or for the hair, with the points of the table called aloud, 20 hands each. It holds when at least a third of the pretences get an answer.

## Pitch 3: Hold My Dragon

**The sentence**: "Pass round a sleeping dragon: silence every noise by playing its mirror image, and it sneezes fire at whoever slips."

- **Who plays**: a group of four that hands one device around. This is the free pitch, from outside the owner's requests.
- **Meaning**: the technical one. A sound is a line of crests and troughs, and its mirror image makes it flat and silent.
- **Origin**: headphones that remove noise.
- **Verb**: mirror. The noise line goes down, the key goes down and my line goes up; it goes up, I let go.
- **The 30-second loop**: three turns of a line on the beat, the line goes flat, stars drop into my pocket. Then one beat of decision: press to keep the dragon for a richer and faster noise, or leave the key alone and hand it on with my stars safe. A slip: the dragon sneezes, the pocket burns, the next person takes it.
- **What a bystander sees in ten seconds**: one person holds a device like a baby, a jagged line runs at a sleeping dragon and goes flat, then a burst of fire, a sooty face and a hurried handing over.

**The rule in numbers**

| Thing | Value |
|---|---|
| Round | 75 s until the dragon wakes by itself; most stars win; what is in the pocket at that moment counts |
| Noise | Three turns of the line, one on each beat of 0.6 s: down, up, down |
| Mirror | A press or a release counts within 130 ms on each side of the beat; one per beat |
| Look ahead | The line shows 1.2 s ahead for the opening noise of a holder, then 0.9 s, then 0.6 s |
| Stars | 1, 3, 5 and 7 for the first to fourth noise of one holder; from the fifth on 7 each |
| Decision | One silent beat of 0.6 s: a press keeps, no press hands on and saves the pocket |
| Sneeze | At the first missed turn; the pocket is lost and the dragon goes on |
| Handing on | 1.5 s of quiet, then the next noise comes |

**The three numbers**

| | Result | Value asked for |
|---|---|---|
| N1 | One seat of four, the same chance events: two noises for each turn give more stars than no press in 81.0% of rounds, fewer in 0% | lead of 15 points |
| N2 | A sneeze in somebody's hands within 15 s in 90.5% of rounds, 0.5 points above the limit and inside the reach of chance; median 3.6 s; 10.4 times a round | 90% |
| N3 | Theme 2 (the noise line, its mirror line); act 2 (the sneeze, the sooty face) | 1 and 1 |

Stars for one player in a round by the number of noises kept: one 4.0, two 5.6, three 4.8, four 2.5. "Act" keeps two; in the last 12 seconds a holder keeps the dragon until their stars pass the best rival and then hands it on.

**The eight questions**

- **Q1**: Second 3: one line goes down and its mirror goes up, one flat line behind them. Second 6: fire, soot, "next!". Second 10: another person holds it, the next line runs in, one sooty face beside the dragon.
- **Q2**: The rival is the dragon: it burns the holder's stars. The holder shouts: "No no no!", the group: "Hand it over!"
- **Q3**: Two lines that mirror each other and become one flat line.
- **Q4**: One key or one finger.
- **Q5**: Mirror two noises and hand on. It exists in every turn of the round.
- **Q6**: For the holder at most the 1.5 s of each handing on and the silent beat after a decision. The share of a round for one person does not apply: three of the four wait for the device by design.
- **Q7**: The group sees the noise enter at the edge while the holder watches the beat, and knows how full the pocket is. The word: "Keep!" or "Pass!"
- **Q8**: One small dragon in two hands, a burst of fire, a round sooty face with two white eyes.

**What the cards ask**

- **The width (G-25)**: 130 ms at a beat of 600 ms, between the 125 ms and the 150 ms of the card.
- **The silent beat (G-26)**: one bar is three sounding beats and one silent one, the decision; the beat of 600 ms lies between 500 and 800 ms.
- **Eyes and danger (G-20)**: the holder watches the spot where line and mirror meet; the next turn comes in at the edge of the screen.
- **The call (G-21, G-22)**: 1.2, 0.9 and 0.6 s from the edge to the beat. "It is a fast one!" names a fact. "Pass!" leaves the choice while the holder is behind, because the richer noise may be what they need.
- **The first person alone (G-30)**: does not apply, because the card speaks of two at one device. A single person can play the opening noise with no stars.
- **The loser's part (G-35)**: a sooty face stays beside the dragon until that person's next turn; during the 1.5 s of handing on, their key makes the face cough soot. The next person acts after that.

Limits 1, 2 and 4 do not apply: one person acts at a time, against the dragon. Limits 3 and 5 are kept.

**E2**: the act is a kept dragon in the last 12 seconds. The model counts 139 turned rounds of 1000, with the three rivals of the leader silent in the second playing; the sheet asks for 100.

**The three product questions (hypotheses)**: Why play it: to see who loses their nerve. Why this one: the whole table plays with one device and no set of controllers. What is distinctive: silence is made by hand, and the ear hears it happen.

**First playable in 135 minutes**: replaced: `src/rules.js` (turns, pocket, order of players), `src/tuning.js`, the field of `play-scene.js`, `bots.js`, `lessons.js`, `events.js`, `tests/game.mjs`, the sound of the noise and the texts. Kept: one-player mode as the input, scenes for title, pause and result, looks, languages, volume and session log. New: four marks for the players and the times taken from the clock of the sound. Minute 45: line, mirror and the measure of a press; minute 90: pocket, decision and handing on; minute 135: sneeze, sound, a full round.

**Riskiest assumption**: 130 ms suits people who play for the first time; the model assumes a spread of 75 to 105 ms and 5 to 11% of turns misread. **One-hour test**: one page with the line and a click; two people do 60 turns each. It holds when 75 to 90% of the turns count.

## Recommendation

**Bathtub Manners.** The act is one large body that a back row can read, the water shows the theme with no explanation, and the rule makes many situations out of one movement: the hill from the front, the own hill from behind, two small hills that add up. It has the highest count of turned rounds, 154 of 1000, and its trick is the owner's own. I expect the laugh to come from the player whose own water takes the crown. The one thing for the owner's hands: does rising to escape and rising to attack feel like one movement?

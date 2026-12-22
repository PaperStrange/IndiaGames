# Pitch drill of 22 December 2026

| | |
|---|---|
| Purpose | Practise the opening of a jam: read a theme in many ways, write three pitches, check each one before any code |
| Themes | "Mask" (Global Game Jam 2026), "Bubble" (2025), "Make Me Laugh" (2024), as recorded in `docs/ggj-2027/RESEARCH.md` |
| Frame of every pitch | Two people side by side at one device, a round of one to three minutes, a first playable by hour 6 built on `templates/game-starter/` |
| Evidence class | An exercise by agents. Every statement about what a player does, says, understands or enjoys is a hypothesis until people play. Nobody has played any of the nine pitches, and none of them has been built. |

## How the drill ran

For each theme a designer agent listed the meanings of the theme (17 for "Mask", 18 for "Bubble", 16 for "Make Me Laugh") and wrote three pitches from three different meanings. A game master agent then checked each pitch: whether a stranger can repeat the sentence, whether the rule carries the theme, what both players do at second 5 and at second 60, one round worked out in numbers, whether the first playable fits six hours, the nearest known game, the weakest point and its repair. An artist agent drew three storyboard frames per pitch: second 0, second 10 and the moment.

Numbers marked "agent model" come from small scripts that play the rule with simulated players and assumed reaction times. They test the arithmetic of a rule. People will differ from them.

The verdict is one of three words. "Strong": the pitch can be built as written. "Repairable": the check names a change that removes the weakest point. "Weak": problems remain after the repair.

| Pitch | Theme | Verdict | Place in its theme |
|---|---|---|---|
| 2026-1 Half a Smile Each | Mask | repairable | 2 |
| 2026-2 Barefaced | Mask | repairable | 1 |
| 2026-3 Wrong End | Mask | repairable | 3 |
| 2025-1 Same Potato | Bubble | repairable | 1 |
| 2025-2 Too Close! | Bubble | weak | 3 |
| 2025-3 All Is Well | Bubble | repairable | 2 |
| 2024-1 The Last Ha | Make Me Laugh | repairable | 2 |
| 2024-2 Do Sit Down | Make Me Laugh | repairable | 1 |
| 2024-3 Careful With That Smile | Make Me Laugh | repairable | 3 |

## 2026, "Mask"

### 2026-1 Half a Smile Each

**Sentence.** You two share one face. Smile for the photo, whatever it feels.

**Meaning.** The polite face that people hold up over what they feel.

**Rule.** One giant face fills the screen, and each player owns one half of it. What the face feels (a boot on the toe, an onion, a feather, a wasp) keeps pulling brows and mouth out of shape. The polite smile exists only while both players pull their own half into place; a pull on one half moves the other half by a quarter of the distance. A camera flashes every eight seconds. When both halves are polite at the flash, the face closes into a white smiling mask. When a half is off, the mask cracks down the middle and the real face bursts through. A round is 60 seconds.

**Moment.** The third portrait. A sneeze 0.8 seconds before the flash scatters the face, the screen freezes on it in silence, and the players laugh at a face that they made themselves. The round ends with all six portraits on one wall.

**Verdict: repairable.**

- **Weakest point.** The rule never makes the two players need each other's voice: each repairs their own half in silence. The portrait that should make them laugh is lost by rule. In the agent model no pair saves a photo with the late sneeze, so photos three and five are lost for everybody.
- **Repair.** A pull counts in full only while the partner pulls the same feature at the same moment; alone it only holds the feature still. The pair then has to call "mouth, now!". In the agent model two newcomers reach the polite face in 7% of photos in silence and in 34% when they call it. The sneeze comes 2.0 seconds before the flash, so a lost portrait is the pair's own doing.

### 2026-2 Barefaced

**Sentence.** Cake fight: your mask stops cake, but you must lift it to throw.

**Meaning.** The mask as protection that takes away sight and breath.

**Rule.** Each half of the screen shows what one player sees, and what they see is the other player's face. With the mask down, that half is black except for two eye holes, and cake bounces off. Holding the one key lifts the mask: the rival comes into view, a cake grows in the player's glove, and the player's face is bare. Letting go throws the cake and shuts the mask. The air inside lasts three seconds; then the mask pops open with a gasp. A round is 60 seconds.

**Moment.** The stand-off. Both masks are up, both cakes are growing, and the player who lets go gives away the moment. A rival who waits to see a full cake coming is too late, and half the screen turns white with cream.

**Verdict: repairable.**

- **Weakest point.** The blindness costs nothing on a shared screen: the rival's lit half tells a hidden player when to answer. In the agent model the habit "keep the mask down, wait for the rival's half to light up, answer with a quick cake" is never beaten.
- **Repair.** One number: the quick cake flies for 0.8 seconds, up from 0.55. In the agent model every habit then has an opponent that beats it. Before any code, two people look at the picture of second 10 and answer "Whose face is that?". When one of them answers "mine", the pitch stops there.

### 2026-3 Wrong End

**Sentence.** The sheep wears a mask on its bottom; the wolf must guess which end to bite.

**Meaning.** The false face: a mask worn where no face is, so that the bite goes to the wrong place.

**Rule.** The sheep has the same face at both ends: one is real, one is a mask on its bottom. Each tap flips it end for end, and only the real mouth eats grass. A bite on the masked end tears the mask off and shows a pink bottom. A bite on the real end earns a headbutt that sends the wolf off the screen. A turn ends when six tufts are eaten or after 40 seconds; then the players exchange animals. A round is 90 seconds.

**Moment.** Every leap ends in one of two slapstick pictures, the torn mask with a pink bottom or the headbutt with a flying wolf, and the people around the table have made their own guess before it.

**Verdict: repairable.**

- **Weakest point.** The sheep has to eat, and eating tells the wolf the truth in time for a certain bite. In the agent model a wolf that watches the grass takes 7.0 to 9.0 masks in a turn and never meets a headbutt.
- **Repair.** Half-eaten grass stays eaten, so the sheep can take a bite, flip and let the leap meet its real head. A headbutt also costs the wolf one captured mask. The doubt that stays: both players have to discover this inside one turn of 40 seconds.

### Ranking for "Mask"

Barefaced, Half a Smile Each, Wrong End.

The game master would show Barefaced to a player ahead of the other two: a stranger can repeat its sentence with the theme and the rule both inside it, each player acts at once with one key, and one changed number gives the unbeaten habit an opponent.

## 2025, "Bubble"

### 2025-1 Same Potato

**Sentence.** Sell each other the same potato, for more money each time, until it bursts on somebody.

**Meaning.** Speculation: a price that rises because each buyer expects the next one to pay more.

**Rule.** One potato, one key each. Any press moves the potato to the other hand, and the taker pays the price written on it. The price climbs by itself and jumps with every sale. Hurry costs money: whoever presses gives up a fifth of the price to the neighbour. Past a limit that nobody can see, the potato bursts, and its holder has already paid. The bell bursts the last one. A round is 75 seconds.

**Moment.** A player cannot resist, takes the potato at 118, and it bursts in that very second.

**Verdict: repairable.**

- **Weakest point.** With the pitch's numbers a dear potato reaches its loser by the neighbour's key, and a grab repays itself on average only up to price 27. In the agent model 94% of the potatoes that end at 60 or more were pushed onto the loser when a planning player takes part. The temptation that the pitch sells is missing.
- **Repair.** Four numbers: the top of the hidden limit is 1,000 (pitch: 240), growth is 32% a second (22%), the fee is one tenth (one fifth), and each purse holds 1,000 coins (300). In the agent model a grab then repays itself up to price 170, and a grab at 100 or more bursts within 1.5 seconds 1.8 to 4.2 times a round, depending on how impulsive the pair is. One habit stays open: a player who never presses wins 85% of rounds against one who presses at every chance.

### 2025-2 Too Close!

**Sentence.** Grow your bubble across the keyboard before your neighbour pokes a finger into it.

**Meaning.** Personal space: the invisible bubble around a body bursts when someone reaches in.

**Rule.** The screen shows the thirty letter keys, and the players' own fingers are the pieces. A key held on the left half grows the left player's bubble around that finger; the right half belongs to the right player. Letting go collects the letters inside, and each further letter counts one more than the one before it: 1, 3, 6, 10. Any other key pressed inside a bubble bursts it. A stray press outside it thickens its skin for a moment. A round is 60 seconds, and a bubble still whole at the bell counts three times.

**Moment.** The poke that gets through at a large bubble: the disc is torn, a raspberry sounds, and the big number flies off while its owner is still holding the key.

**Verdict: weak.**

- **Weakest point.** The keyboard reports a key and never whose finger pressed it. An owner can tap a key outside their own bubble and keep its skin thick for the whole round. In the agent model this habit earns 2,268 points, where the best honest play against an attentive neighbour earns about 256.
- **Repair.** Stray presses do nothing, and one lit letter inside each bubble is the only key that bursts it. Two problems remain. A bubble let go after 1.4 seconds is collected before any aimed poke arrives. Two held keys and a poke are three letters at once, which many laptop keyboards lose, as far as the game master knows.

### 2025-3 All Is Well

**Sentence.** The King must never see the mess: hide it behind painted boards before he looks.

**Meaning.** Living in a bubble: a powerful man sees only what the people around him allow.

**Rule.** The King's gaze is a bright disc that wanders over a dark town of eight ruins. Each player carries one painted board. A ruin inside the disc has to be behind a board; one that shows for a third of a second cracks the King's bubble, and the third crack bursts it. Every ruin he admires as a painting counts one "Lovely!". A round is 75 seconds.

**Moment.** The double take. The gaze has left, both players let go of the ruin, and the King looks back at it. Both race to the same place and collide, the crown jumps, and a crack crosses the disc.

**Verdict: repairable.**

- **Weakest point.** The theme is absent from the screen and from the sentence: a stranger sees a spotlight, and nothing ever looks or behaves like a bubble. The moment is also rare: in the agent model only 10% of the double takes crack the disc.
- **Repair.** The disc becomes the soap bubble the King floats in. An uncovered ruin makes its skin shiver, and the third one pops it and drops him into the mess. The sentence can then say "Keep the King in his bubble". The double take starts half a second after the disc has arrived at the next ruin; in the agent model 71% of them then crack the bubble.

### Ranking for "Bubble"

Same Potato, All Is Well, Too Close!

The game master would show Same Potato ahead of the other two: one key per person works on any laptop, the picture tells the rule from across a room, and its one fault is removed in the numbers before any code is written. A test without code comes before a build: a real potato, thirty coins and a caller who reads out rising prices.

## 2024, "Make Me Laugh"

### 2024-1 The Last Ha

**Sentence.** Laugh last before the curtain hits the floor, and you win.

**Meaning.** The last laugh: timing decides who laughs at whom.

**Rule.** A curtain comes down on two faces. One key is one "HA". A laugh throws the curtain up a little, makes it come down faster, and turns the light on the face that laughed. The dark face has one way out: laugh back before the hem touches the floor. The later the answer, the lower the curtain hangs for the rival. A key pressed while the player's own face is lit is a cough, and the voice is gone for half a second. A round of about 100 seconds goes to the player with three acts.

**Moment.** The slam. The stage goes black, there is silence, and then the winner's face pokes through the cloth and laughs once, alone. A muffled "mf" comes from under the hem.

**Verdict: repairable.**

- **Weakest point.** The rule pays nothing for a brave wait. In the agent model two people with the same reaction stay at 50 wins in 100 acts whether they wait or press at once, and hand speed decides the act at its very end.
- **Repair.** Each laugh leaves a line at the height of the hem, the next laugh counts only below that line, and a press above it coughs. In the agent model a player who uses about half of the room left beats a player who presses early in 72 of 100 acts. The price: an act holds 2 to 12 laughs, where the pitch had about 31, so the accelerating laugh becomes shorter.

### 2024-2 Do Sit Down

**Sentence.** Shut your eyes while they hide a whoopee cushion. Then pick a chair and sit.

**Meaning.** The giveaway: a laugh that slips out betrays the secret and shows who is in on the joke.

**Rule.** Five chairs, one cushion, four guests to seat. One player shuts their eyes for six seconds, and the other slides the cushion under a chair. The gong sounds, the cushion is out of sight, and the only place where the answer can be read is the face of the neighbour. The player with the guests lowers one slowly over a chair, lifts him again, and looks sideways. The roles swap after every turn. A round has four turns and takes about 105 seconds.

**Moment.** The guest sits down on the cushion. A tuba plays the rudest note of its career, his hat, monocle and shoes fly in three directions, every seated guest leaps up, and the chandelier swings.

**Verdict: repairable.**

- **Weakest point.** The screen asks for neither of the two acts the rule depends on. The cushion shows before a stranger knows to shut the eyes, and nothing says that the answer is on the neighbour's face.
- **Repair.** One gate and two lines of text. The turn waits under "Shut your eyes and hold Space", and the cushion shows only while the key is held. At the gong the line changes to "Make them laugh. Their face knows." The clock of a turn goes from 16 to 20 seconds, which leaves room for four guests and two refused chairs.

The arithmetic supports the moment: with all four guests seated, a player who only guesses meets the cushion in 80 of 100 turns, and a player who reads the neighbour's face earns 2.8 to 3.4 seated guests per turn against 2.0 for guessing (agent model with an assumed rate of laughs that slip out).

### 2024-3 Careful With That Smile

**Sentence.** Carry a smile to a sad giant together. Upside down, it makes him cry.

**Meaning.** The curve: a smile is one arc, and its orientation decides whether it laughs or weeps.

**Rule.** A giant has eyes and cheeks and no mouth. Two movers hold the two ends of a big red arc, which always sags toward the same side of the line between them: with the first mover on the left it is a smile, with the movers swapped it is a frown. A bar with one narrow gap crosses the way. When each mover stands on a cheek, the mouth sticks and the giant uses it: he roars with laughter, or he bawls. A round is 90 seconds.

**Moment.** The mouth sticks the wrong way round. The giant looks at both movers, his face folds up, and two rivers of tears wash them down the street and back to the van.

**Verdict: repairable.**

- **Weakest point.** The one decision has two answers, and a single mistake teaches it for good. The tears come about once per pair, and the remaining time is carrying.
- **Repair.** From the third giant on, the giant turns over when the pair comes within one arc's length of his cheeks. The two then have to change places at every giant and agree aloud on which way round. The game master marks this repair as untested.

### Ranking for "Make Me Laugh"

Do Sit Down, The Last Ha, Careful With That Smile.

The game master would show Do Sit Down ahead of the other two: its arithmetic brings a laugh on either road, the noise of the cushion or the neighbour's own laugh. Its open question, whether two strangers look at each other, can be tested with five paper cups and a coin in ten minutes.

## Evidence

| Part | Class |
|---|---|
| Sentences, rules, moments and meanings | Design text by an agent |
| Verdicts, weakest points, repairs and rankings | Judgement of an agent on the text of the pitch |
| Numbers marked "agent model" | Arithmetic with simulated players and assumed reaction times, outside any game |
| Storyboards | Drawn in code by an agent and measured by a script; how they read to a person is open |
| Human evidence | None. Each pitch stays a hypothesis until people play it. |

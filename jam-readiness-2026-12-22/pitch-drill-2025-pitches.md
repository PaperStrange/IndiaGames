# Pitch drill: Global Game Jam 2025

| | |
|---|---|
| Theme | Bubble |
| Theme source | `docs/ggj-2027/RESEARCH.md` on `origin/main`: the heading "2025, theme "Bubble"" under "Site-awarded games, 2024–2026", and the list of themes under "Themes and diversifiers" |
| Who plays | Two people at one laptop, side by side |
| Evidence class | Design text by an agent, with agent models of the three rules. Nobody has played any of the three. Every answer is a hypothesis. |

## Meanings of the theme

The number after a meaning is how many of the 12,075 entries of 2025 with a description mention it (keyword count in the study's dataset; one entry can count for several meanings).

1. **The object.** A soap film around air: round, light, shining, gone at a touch. The reading most jammers begin with.
2. **Breath.** The air a diver carries, and the time it lasts. 820.
3. **The bath.** Soap, foam, washing. 741.
4. **The shield.** A round wall that keeps harm outside. 336.
5. **Drinks and sweets.** Pearls in tea (236), gum blown until it covers the face (245), a shaken bottle (163).
6. **Speculation.** A price that rises because each buyer expects the next one to pay more, until the last buyer is left holding the thing. 159.
7. **Comics.** The balloon whose tail decides who said it, and the cloud that shows a thought. 143.
8. **Living in a bubble.** Hearing and seeing only what pleases you, because the people around you arrange it. 111 with the filter bubble of social media.
9. **Bubble wrap.** A sheet of small temptations; the noise is the reward. 110.
10. **The verb, to bubble up.** Milk that boils over, a laugh that cannot be held down, a rumour. 82 for boiling.
11. **Bubble sort.** The technical term in code: neighbours compare and swap, and the largest rises to the end. 23.
12. **Personal space.** The invisible bubble around a body, which bursts when someone comes too close. 19.
13. **Trapped air.** The lump under wallpaper or a screen protector: press it here and it comes up there. 8.
14. **Bubble letters.** The technical term in lettering: outlines swollen until the holes close. 8.
15. **The spirit level.** The bubble that always goes to the higher side and tells two people who is wrong. 5.
16. **Event bubbling.** The technical term in web pages: a touch on the smallest part is reported to everything that contains it. 0.
17. **The bubble in reggae.** The organ part that plays between the beats, as far as I know its usual name among players.
18. **On the bubble.** In a tournament, the last place before the prizes: the player everybody hopes will go next.

The pitches use meanings 6, 12 and 8.

## 2025-1: Same Potato

**Sentence.** Sell each other the same potato, for more money each time, until it bursts on somebody.

**Meaning.** Speculation (6). The potato is worth its price only while the neighbour still pays it.

**Rule.** One potato, one key each. Any press moves the potato to the other hand, and the taker pays the price written on it. The price climbs by itself and jumps with every sale. Hurry costs money: whoever presses gives up a fifth of the price to the neighbour. Past a limit that nobody can see, the potato bursts, and its holder has already paid. The bell bursts the last one.

**Verb.** Trade. One finger waits on one key and decides every second: do I want this thing, or do I want to be rid of it?

**Loop.** Take the potato while it is cheap → its price, its size and its squeak rise in your hand → sell in time and coins arrive, or it bursts and they are gone → the next potato costs 10 and looks harmless.

**Relation.** Against each other, and dependent on each other: the neighbour is the only customer, so every coin you gain comes out of that purse. A bubble needs exactly this, a next buyer.

**Bystander, ten seconds.** A black potato swells from the size of a palm to half the screen while it jerks between two giant hands. Its price climbs 14, 31, 70. The ground turns from green to amber to red and a rubber squeak climbs with it. A bang, shreds everywhere, one person shouts, the other counts coins.

**Opening.**

- 0 s: the title screen is already the toy. The potato sits between two hands, with a drawn Space key under the left hand and a drawn Enter key under the right. Any press slaps the potato across with a squeak. On a touch screen a fingertip is drawn in each half.
- 3 s: once both players have slapped it, a bell rings. The price 10 appears on the potato, and 300 coins stand beside each hand.
- 5 s: the digits climb and both key drawings bob.
- 6 s: somebody presses. The potato crosses one way, the coins cross the other way, and the price jumps.
- 8 s: amber ground, higher squeak, trembling skin. Each key drawing disappears after its player's third press.
- About 10 s: the first burst (the model puts a burst 6 seconds after its potato appears, on average). Coins stay where they went. A fresh potato appears in the loser's hand, free of charge.
- 12 to 30 s: two or three more potatoes. By now both players have been the fool or have made one.

**Moment.** A player cannot resist, takes the potato at 118, and it bursts in that very second. The hidden limit and the free grab produce it: between two model players of different nerve, about 9 potatoes burst in a round, 6 at the fewest, and about 6 of them within 1.5 seconds after a grab. The bell adds one certain burst at the end.

**Round.** 75 seconds. The richer player wins; a player with no coins left ends the round at once.

**Must.**

1. The potato in `src/rules.js` and `src/tuning.js`: price 10, growth 22% a second, 8% per sale, hidden limit between 20 and 240, hurry fee of a fifth, the burst.
2. Two hands with one key each (Space and Enter, or a touch half), from the starter's dash input. Movement, motes, shades and lives leave the sample.
3. Two purses of 300 coins, the 75-second clock, the bell that bursts the last potato, result and restart, on the starter's scene chain, pause, mute and three languages.
4. The answer to every press and every step of price: size, ground colour, coins in flight, a squeak whose pitch is the price, a bang.
5. The title screen as a toy that teaches both keys.

**Strength.** Use of the theme. The rule carries it: two people inflate a price by trading, and one of them pays for it. The look serves it with one stance, a poster eaten by its own potato: flat green, amber or red ground for cheap, dear and absurd, one heavy black shape that may cover everything, and the price as the only text on it (cream on black, 17 to 1). Careful drawing goes to the potato's skin and to the two hands.

**Risk.** Dull, if pressing at every chance is as good as thinking. In the model it wins half of all rounds when a press is free, and 27 to 33% against players who plan when a press costs a fifth. Unclear, if a stranger cannot tell why the coins went. Cheapest test, before any code, ten minutes: a real potato, thirty coins, one person who calls out rising prices and ends each potato at a time drawn beforehand. The pitch is in doubt when nobody ever grabs, or when a loser cannot say why.

**Frames.**

- Second 0: Flat green ground. Black lumpy potato the size of a palm at the centre, price 10 on it in cream. Big yellow hand at the left edge, big cream hand at the right edge. Below each hand, its key, bobbing.
- Second 10: Flat amber ground. The potato is half the screen high, rounder, with a white shine on top and price 70. It presses against the right hand. Six coin discs fly left. One coin column stands at each edge.
- The moment: Flat red ground, white ring at the centre. Black shreds fly over everything; the largest carries 118 in cream. The right hand pinches one scrap beside a short coin column. The left hand spreads its fingers beside a tall one.

**Product questions.**

- Why play it: to make a friend pay a fortune for a potato one second before it bursts.
- Why this over the alternatives: one key each, understood by watching a single sale, with a burst every few seconds.
- What is distinctive: you feel a market bubble from inside, wanting the thing and dreading it with the same finger.

## 2025-2: Too Close!

**Sentence.** Grow your bubble across the keyboard before your neighbour pokes a finger into it.

**Meaning.** Personal space (12). The bubble around a body bursts when someone reaches in.

**Rule.** The screen shows the keyboard, thirty letter keys, and the players' own fingers are the pieces. A key held on the left half grows the left player's bubble around that finger; the right half belongs to the right player. Letting go collects the letters inside, and each further letter counts one more than the one before it: 1, 3, 6, 10. Any other key pressed inside a bubble bursts it. A stray press outside it thickens its skin for a moment.

**Verb.** Hold and poke. One hand holds a key down; the other shields it or goes hunting on the neighbour's side.

**Loop.** Hold a key → the bubble and its number swell, and so does the target you offer → let go in time and the letters jump to your side, or a finger gets in and it is gone → the neighbour is holding one right now.

**Relation.** Against each other, elbow to elbow. Winning needs a reach into the other person's space while your own is being entered, so the theme happens between the two bodies as well as on the screen.

**Bystander, ten seconds.** Four hands tangled on one laptop. Above them a yellow poster of huge black letters, swallowed by a black disc and a crimson disc. Someone's finger darts under someone's palm, a long rude raspberry sounds, a number spins away, and both people talk at once.

**Opening.**

- 0 s: the title screen is the keyboard. F and J swell and shrink, each under a drawn fingertip; on most keyboards these two keys carry a small raised mark that a finger can find.
- 2 s: a player holds F, and a black disc grows around F on the screen for as long as the finger stays. Letting go makes the letters inside jump out and count. J does the same in crimson.
- 6 s: once each player has let go once, the bell rings and the clock shows 60.
- 8 s: when a bubble holds three letters, a drawn finger taps at one of them from the neighbour's side. The drawing leaves for good after the first poke.
- 10 s: the first burst, with its raspberry.
- 15 to 30 s: a wild slap mostly hits letters outside the bubble. The skin thickens with a dull knock, and the slapper sees the bubble grow on.

**Moment.** The poke that gets through at a large bubble: the disc is torn, the raspberry sounds, and the big number flies off while its owner is still holding the key. Large bubbles are worth much more than small ones, so people hold too long, and every letter inside is a way in. In the model an aimed neighbour bursts 6 or more bubbles per half in a round. A bubble still whole at the bell counts three times, so both hold and both poke in the last seconds of every round.

**Round.** 60 seconds.

**Must.**

1. Thirty keys read by physical position, drawn as letters at the same places; a touch on a drawn letter does the same. Pause moves to Escape, because P, M and L are letters of the field.
2. Grow, let go, poke, stray press and the 1, 3, 6, 10 count in `src/rules.js` and `src/tuning.js`. Movement, motes, shades and lives leave the sample.
3. The 60-second clock, three times the count at the bell, result and restart, on the starter's scene chain and three languages.
4. The number inside each bubble, a rising tone while it grows, the raspberry and the torn disc.
5. The title screen as the practice of holding and letting go.

**Strength.** Design, for an unusual way to play: the players' own hands are the pieces, and the keyboard is the board. The look is type alone: flat yellow ground, heavy black letters (13 to 1), a black disc with a plain edge against a crimson disc with a scalloped edge.

**Risk.** Many laptop keyboards miss some combinations of three held letters, as far as I know, and players then blame the game. Cheapest test, ten minutes on the owner's laptop: a page that lists the keys the browser hears, two people who each hold one key and poke at everything else. When more than one poke in twenty goes unheard, a bubble starts with one press and is collected with a second press, so that no key stays down. Slapping would ruin the duel; in the model a constant slapper gives the neighbour more points than an aimed poke does, 473 to 208 for bubbles let go after 1.5 seconds. Some strangers may dislike touching hands: watch who pulls back. A 2025 entry, Blow or Bust, also has two players blow and poke, with fingers drawn on the screen.

**Frames.**

- Second 0: Flat yellow ground. Thirty heavy black letters in three shifted rows, laid out like the keyboard. A thin black line between the halves. F on the left and J on the right swell and shrink, each under a drawn fingertip.
- Second 10: Left: a black disc around D, its five letters turned yellow, a large 15 at its centre. Right: a crimson disc with a scalloped edge around K, its letters white, number 6. The two edges almost touch.
- The moment: The black disc, almost as wide as the left half, is torn open at letter R. Its edge flaps like a flag, and its 78 spins away upwards. The crimson disc beside it keeps growing. R glows white.

**Product questions.**

- Why play it: to reach under a stranger's hand and burst the bubble they were proud of.
- Why this over the alternatives: the contest is between two pairs of hands, with nothing to learn beyond holding a key.
- What is distinctive: a game about personal space that takes away yours.

## 2025-3: All Is Well

**Sentence.** The King must never see the mess: hide it behind painted boards before he looks.

**Meaning.** Living in a bubble (8). A powerful man sees only what the people around him allow.

**Rule.** The King's gaze is a bright disc that wanders over a dark town of eight ruins. Each player carries one painted board. A ruin inside the disc has to be behind a board; one that shows for a third of a second cracks the King's bubble, and the third crack bursts it. Every ruin he admires as a painting counts one "Lovely!".

**Verb.** Cover. Both players run with a board all the time: stay in front of this ruin, or race to the next.

**Loop.** The crown turns → one player holds the old ruin covered while the other runs → "Lovely!" and a point, or a crack → the gaze moves on, a little quicker, and the two change roles.

**Relation.** Together, as two courtiers in the same lie. Two boards and a gaze that is always on its way to the next ruin mean that one stays while one runs, and they have to agree on it aloud. The bubble exists only while both hold it up, which is how such a bubble works around a powerful man.

**Bystander, ten seconds.** A huge crowned head looks around a black town. Wherever its bright disc goes, two tiny people sprint ahead and hold up a cheerful painting. The King hums, content. The players shout "Stay! Stay! I have the next one!" Then the disc jumps back, and both scream.

**Opening.**

- 0 s: the King sleeps and snores, and his disc is closed. W A S D is drawn above the left carrier and the arrow keys above the right one. Each carrier moves as soon as its player presses; on a touch screen it follows the finger in its half.
- 4 s: once both have moved, a yawn. The disc opens on a bare hill between the ruins.
- 6 s: the crown turns left, and the outline of a board pulses on the nearest ruin. The King waits with a puzzled "hm?" until a board covers it.
- 9 s: covered: "Lovely!" in the King's invented speech, a point, and the painting lights up inside the disc.
- 12 s: the crown turns right, with an outline for the other player.
- 18 s: a third ruin with no outline. From here a ruin that shows cracks the bubble.
- 26 s: the first double take.

**Moment.** The double take. The gaze has left, both players let go of the ruin, and the King looks back at it. Both race to the same place and collide, the crown jumps, and a crack crosses the disc. The rule plays it about every 14 seconds, 4 times or more in a full round.

**Round.** 75 seconds, or until the third crack.

**Must.**

1. The gaze in `src/rules.js` and `src/tuning.js`: a turn of the crown 0.6 seconds ahead, a move to a neighbouring ruin, the double take, a speed that climbs through the round.
2. Two carriers from the starter's two players: steering, dash and touch halves stay; motes and shades leave the sample.
3. Eight ruins, the check for covered or showing, "Lovely!" points, and three cracks shared by both players in place of the lives.
4. The 75-second clock, the burst, result and restart, on the starter's scene chain and three languages.
5. Black shapes on violet, colour only inside the disc, a hum for content, a gasp for a crack.

**Strength.** Look. Colour exists only where the King looks: outside his disc everything is black on dusk violet (4.6 to 1), and inside it ruins and paintings burn in pale yellow, pink, turquoise and red. The state of the rule can be read from the picture alone. Careful drawing goes to the King's head and to the two paintings.

**Risk.** Unclear, if strangers take the boards for weapons or shields. Dull, once the pair has found its rhythm and the gaze stays predictable. Scope grows with every drawn ruin, so the first playable uses eight plain shapes. Cheapest test, one hour: eight black blocks, one disc, two boards, no text; ask a pair after one round what the disc is and what they were hiding. In the model a pair that takes turns reaches the bell in 82% of rounds, and a pair that chases the gaze together is out after 11 seconds, so the speed has room to climb.

**Frames.**

- Second 0: Violet ground, eight black ruins in two rows. Bottom centre, the sleeping King: a huge black head, gold crown. Left: a carrier under a pink round-topped board. Right: a carrier under a turquoise board with a pointed top.
- Second 10: A pale yellow disc at the upper left. Inside it the pink board with a painted sun hides a ruin; small legs show below. The turquoise board runs right along the lower row. The crown tilts right.
- The moment: The disc has jumped back to the ruin just left behind: a burning house, bare, in red and sick green. Both boards have collided halfway, crooked. The crown is in the air. A white crack crosses the disc.

**Product questions.**

- Why play it: to panic together, two people keeping up one enormous lie.
- Why this over the alternatives: two strangers become partners within seconds, because one board is never enough.
- What is distinctive: the joke of the powerful man in his bubble, played from the side of those who hold it up.

## Recommendation

**Same Potato.** The rule is the theme: a player who is asked what the potato was has the word on the tongue. It needs one key per person, which any laptop hears, and one shape on the screen, which reads from across the room. A burst comes every few seconds, so a passer-by sees the whole joke while walking past. The first playable replaces the sample's movement with a single press.

For the owner's hands: play three rounds with someone and notice whether your finger takes the potato at a price you had sworn to refuse. I expect it does.

## The numbers behind the pitches

Agent models, run on 22 December 2026 in this folder. They describe simple bots with a human reaction time; people will differ.

| Command | What it gives |
|---|---|
| `node check-same-potato.mjs 0.2` | Share of rounds each plan wins, bursts, trades, coins that change purse, with the hurry fee as the argument |
| `node check-too-close.mjs` | Letters inside a bubble by time, points and bursts for aimed pokes and for slapping |
| `node check-all-is-well.mjs` | Cracks and round length for pairs that take turns, chase together or leave one player alone |
| `python3 count-readings.py ../../ggj-study/data/games.csv` | The keyword counts beside the meanings |
| `node check-lengths.mjs` | Word counts of the sentences and frames, contrast of the violet look |

A keyword search of the 2025 descriptions and web searches on 22 December 2026 found no game with the rule of any of the three pitches. A small title can escape both.

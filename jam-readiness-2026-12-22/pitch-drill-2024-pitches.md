# Pitch drill: Global Game Jam 2024

| | |
|---|---|
| Theme | Make Me Laugh |
| Where the study names it | `docs/ggj-2027/RESEARCH.md` on `origin/main`: section "Site-awarded games, 2024–2026", heading "2024, theme "Make Me Laugh"", and section "Themes and diversifiers" |
| Frame | Two people side by side at one laptop, a round of one to three minutes, a first playable by hour 6 from `templates/game-starter/` |
| Evidence class | Design text by an agent. Numbers marked "agent model" are arithmetic outside any game. Nobody has played any of the three, and every statement about fun or understanding is a hypothesis. |
| Originality check | Keyword searches in the study's dataset (9,969 entries of 2024) and on the web, 22 December 2026, found no entry with the rule of any of the three pitches. Entries with a short or missing description can hide a match. |

## Meanings of "Make Me Laugh"

1. The plea: a bored person demands a joke, and a comedian obeys. This is the reading everybody takes.
2. The dare: "go on, make me". Whoever laughs loses.
3. The last laugh: timing decides who laughs at whom. The proverb lives in English, Japanese and Chinese.
4. The giveaway: a laugh that slips out betrays a secret and shows who is in on the joke.
5. The curve: in graphics a smile is one arc, and the same arc turned over is a frown. Orientation carries the meaning.
6. The rhythm: in music a laugh is one short syllable repeated faster and faster until the breath runs out.
7. The laugh track: television's technical term for recorded laughter that tells people when to laugh.
8. "Make" as build: put together a me that can laugh, out of parts.
9. The order: laughter on command, for a person with power over you.
10. The reflex: tickling needs a second person, because nobody can tickle themselves.
11. The one laughed at: dignity lost in public.
12. The contagion: one laugh passes through a crowd.
13. The wrong place: a ceremony, and the effort of keeping it in.
14. The pause: a comedian's silence before the punchline.
15. The private joke: a code between two people that nobody else understands.
16. The first laugh: a parent, a baby and peekaboo, before there are words.

---

## 2024-1. The Last Ha

**Sentence (11 words):** Laugh last before the curtain hits the floor, and you win.

**Meaning:** The last laugh (3), carried by the rhythm of a laugh (6).

**Rule:** A curtain comes down on two faces. One key is one "HA". A laugh throws the curtain up a little, makes it come down faster, and turns the light on the face that laughed. The dark face has one way out: laugh back before the hem touches the floor. My laugh makes you laugh. The later you answer, the lower the curtain hangs for your rival. A key pressed while your own face is lit makes you cough, and you have no voice for half a second.

**Verb:** Wait and press. One finger rests on one key (Space for the left player, Enter for the right). The eyes follow the hem, and the finger presses once per turn: about every second and a half at the start of an act, about three times a second between both players at the end.

**Relation:** Against each other. Neither can laugh twice in a row, so two rivals who take turns build one long accelerating laugh together. The theme sits in that pair: each one makes the other laugh, and one of them has the last one.

**Loop of thirty seconds:** answer late → the curtain jumps from the floor and the rival's face goes dark → the rival answers later still → slam → the winner laughs alone in the dark → curtain up, one act each to settle.

**Bystander, ten seconds:** A red curtain fills half the screen, drops, jumps, drops again. Two big white faces bark "HA!" and "HO!" at each other, faster each time, while two people sit completely still with one finger raised.

**Opening, second by second:**

| Second | What happens |
|---|---|
| 0 | Black stage. The curtain trembles at the top. Two white faces with shut mouths, each above a drawing of its own key: a wide bar on the left, a square on the right. Both drawings pulse. The curtain waits for the players. |
| 1–4 | A press opens that player's mouth: "HA!", and the curtain hops. The key is learned. When both have laughed once, a drum roll starts. |
| 5 | The left face is lit, the right face is dark, and the drawing under the dark face pulses. The curtain starts to come down. |
| 5–9 | The nearer the hem, the louder the drum. The dark player presses, the curtain jumps up, and the light changes sides. Turn-taking is learned. |
| 9–24 | The exchange speeds up. A press out of turn coughs. |
| About 25 | Slam. Darkness. A pause of 0.7 seconds. One small "ha" in a tiny spotlight. |
| 28 | A white tooth is pinned on the winner's side, and the curtain opens on act two. |

**Moment:** The slam. The stage goes black, there is silence, and then the winner's face pokes through the cloth and laughs once, alone. The loser's key was pressed a blink too late, so a muffled "mf" comes from under the hem. The mechanism: every laugh makes the curtain 6 percent faster, so an act cannot last. In the agent model of 20,000 acts for each of five pairs of playing styles, the longest act took 24 seconds, and a round holds three to five acts.

**Round:** First to three acts, so three to five acts of 10 to 24 seconds plus five seconds per ending: 45 to 145 seconds in the agent model, with 100 as the target for tuning.

**Must:**

1. One curtain with height, speed, a lift per laugh and a speed-up per laugh.
2. One key per player: the laugh, the lit and the dark face, the cough for a press out of turn.
3. The slam: darkness, the pause, the lone laugh of the winner, the muffled "mf" of the loser.
4. Two synthesized voices whose laugh grows with how late it comes.
5. First to three acts, counted in teeth on each side, then restart with either key.

**Should:** acts with a new curtain on the same rule: one that closes from both sides, one whose pulley sticks and slips, one act in the dark where only the drum tells the height.

**From the starter:** kept: scenes, the two action keys and the two touch halves, the sound start, mute, pause, languages, the export. Replaced: `src/rules.js` (one curtain and two voices take the place of motes, shades and lives), `src/scenes/play-scene.js`, `src/tuning.js`, `src/art.js`. Steering is removed.

**Strength:** Sound. Two voices, a bassoon "HO" and a piccolo "HA", interlock into one laugh whose tempo is the state of the game, and the silence after the slam is the punchline. The look serves it: black stage, vermilion cloth, a hem of white scallops, so the stage itself is a mouth that closes.

**Risk:** One key may be used up after three rounds, and a loud hall may cover the silence. The cheapest test comes before any code and takes five minutes: one person lowers a sheet of card in front of two others, who say "ha" in turn and lift it a little each time. The test in code takes one hour: grey curtain, two keys, two tones. It fails when a pair stops after one round without being asked. Agent model of the numbers: waiting beats answering at once 58 to 42, and hammering the key loses 44 to 56 against a quick rival and 31 to 69 against a patient one.

**Frames:**

- Second 0: Black stage. A vermilion curtain covers the top fifth; its hem is a row of white scallops like teeth. Two bone-white half-circle heads sit in the lower corners, mouths shut, a wide key left, a square key right.
- Second 10: The red curtain covers two thirds. The left head is bright white, its mouth a wide black half-disc with three sound arcs. The right head is dark grey, eyes turned up to the hem, its key glowing yellow.
- The moment: The curtain covers everything, darkened to near black; its scallops close along the bottom like teeth. Lower left, one small spotlight: the white head pokes through, mouth barely open. Lower right, two grey shoe tips stick out.

**Product questions (hypotheses):**

- Why play: a duel with one key that a stranger can win in the first minute, and a slam that begs for revenge.
- Why this over the alternatives: other duels are won by speed; here the bravest wait wins, and everyone in the room can see how brave it was.
- Distinctive experience: two rivals produce one accelerating laugh between them, and one of them has to finish it alone in the dark.

---

## 2024-2. Do Sit Down

**Sentence (15 words):** Shut your eyes while they hide a whoopee cushion. Then pick a chair and sit.

**Meaning:** The giveaway (4): a laugh that slips out betrays the secret.

**Rule:** Five chairs, one cushion, four guests to seat. One player shuts their eyes for six seconds, and the other slides a pink cushion under a chair. The gong sounds, the pink is gone, and the only place where the answer can be read is the face of the person beside you. So the seated player lowers a guest slowly over a chair, wiggles, lifts him again, and looks sideways. Making the other one laugh is how you find the cushion.

**Verb:** The one who sits: walk the guest along the chairs with A and D, hold Space to lower him, let go and he rises. The one who hides: move a white glove along the chairs with the arrow keys and press Enter, which leaves the cushion while the other's eyes are shut and pats a chair ("please, this one") once they are open. Both keep their own keys when the roles swap.

**Relation:** Unequal. One knows and must keep a straight face, one does not know and must break it. The roles swap after every turn, so each stranger is once the prankster and once the victim. The watchers saw where the cushion went, which makes the whole table part of the prank.

**Loop of thirty seconds:** hide → gong → hover over a chair and watch the neighbour → a guest sits with a dry "tok", one hat on the peg → the next guest has fewer chairs left → the noise → swap, and now it is your turn to hide.

**Bystander, ten seconds:** One person sits with both hands over the eyes. The other sneaks a hot-pink cushion along a row of solemn black chairs, and the people behind them bite their lips. A gong. A dignified gentleman in a top hat lowers his behind over a chair, very slowly.

**Opening, second by second:**

| Second | What happens |
|---|---|
| 0 | A ballroom with five chairs. On the left a tall ivory mask puts its two hands over its eyes, and a clock ticks: the left player does the same. On the right a white glove holds the pink cushion, with the arrow keys and Enter drawn on its cuff. |
| 1–6 | The right player slides the glove. Enter tucks the cushion under a chair, and it may be moved until the gong. The watchers see everything. |
| 7 | Gong. The mask opens its hands. The cushion has disappeared, and the glove is bare. |
| 8 | The first guest stands over a chair with A, D and Space drawn on his coat. |
| 8–13 | A and D walk him, Space bends his knees, letting go straightens him. The glove pats a chair. The two players look at each other for the first time. |
| 13 | "Tok". He sits, his hat jumps onto the left player's peg, and the next guest steps up. |
| 13–24 | Three more guests, 16 seconds for all four. A guest who still stands when the fanfare ends sits down where he hovers. |
| About 24 | The noise, the uproar. |
| 28 | The mask changes to the right player's colour and covers its eyes. The roles have swapped. |

**Moment:** The guest sits down on it. A tuba plays the rudest note of its career, his hat, monocle and shoes fly in three directions, every seated guest leaps up, and the chandelier swings. The mechanism: four guests need four of the five chairs, so a sitter who only guesses meets the cushion in four turns of five, and a round has four turns. For two guessing sitters a round without the noise comes once in 625 (agent arithmetic: 0.2 to the fourth power). Every slow lowering before it is a small scare of its own.

**Round:** Four turns, two for each player, up to 27 seconds each: about 105 seconds. The higher number of seated guests wins.

**Must:**

1. Two roles on the two key sets of the starter, and the swap after each of four turns.
2. Hiding: glove, cushion, five chairs, six seconds, gong.
3. Seating: one guest at a time, walk, hold to lower, let go to rise, a clock of 16 seconds that seats the guest where he hovers.
4. The noise and the uproar: one synthesized tuba voice with varied length and pitch, guests who leap up, a hat, a monocle and shoes that fly.
5. Seated guests counted as hats on pegs, the end picture, restart.

**Should:** in the second pair of turns six chairs and two cushions; a guest with a very large behind who needs two chairs; a tie settled over three chairs.

**From the starter:** kept: scenes, both key sets with their action keys, the touch halves, the round clock, the score per player, sound start, mute, pause, languages, the export. Replaced: `src/rules.js` (turns, chairs and guests take the place of motes and shades), `src/scenes/play-scene.js`, `src/tuning.js`, `src/art.js`.

**Strength:** Design. The game is played on two real faces, and the watchers hold the secret. One stance carries the look: a state ceremony drawn with ruler and compass, black guests on oxblood red, and a single hot-pink thing that does not belong there.

**Risk:** The rule rests on closed eyes and on strangers who dare to look at each other. A shy pair may treat it as a guessing game with a chance of one in five, and a player who never heard the sentence may keep the eyes open. The cheapest test needs no code and ten minutes: five paper cups, one coin, two people who do not know each other, four cups to lift. It fails when the lifter never looks at the hider's face, or when nobody laughs in four turns. The second test is the screen alone: a pair that hears no explanation, and a count of how many cover their eyes when the mask does.

**Frames:**

- Second 0: Oxblood room. Five black high-backed chairs in a row. Right: a white glove holds a hot-pink disc above chair three. Left: a tall ivory mask, two ivory hands over its eyes. Four black top-hatted guests queue far left.
- Second 10: Same room, brighter, no pink anywhere. A black cone-shaped guest bends over chair two, seat almost touching, knees wide. The white glove pats chair four. The ivory mask's hands are open, its eyes round.
- The moment: A hot-pink starburst fills the centre behind chair four. The guest shoots upward; hat, monocle and shoes fly in three directions. The seated guests leap off their chairs. The chandelier tilts. The white glove points at the burst.

**Product questions (hypotheses):**

- Why play: hiding a whoopee cushion from the person beside you is a prank everyone has wanted to play, and it takes six seconds.
- Why this over the alternatives: the clue is on a real face, so every pair of strangers makes it a different game.
- Distinctive experience: you try to make a stranger laugh because their laugh is the only map you have.

---

## 2024-3. Careful With That Smile

**Sentence (14 words):** Carry a smile to a sad giant together. Upside down, it makes him cry.

**Meaning:** The curve (5): a smile is one arc, and orientation decides whether it laughs or weeps.

**Rule:** A giant has eyes and cheeks and no mouth. Two movers hold the two ends of a big red arc. The arc always sags toward the same side of the line between them: with the first mover on the left it is a smile, with the movers swapped it is a frown. When each mover stands on a cheek, the mouth sticks and the giant uses it: he roars with laughter, or he bawls.

**Verb:** Steer, all the time. W A S D moves the left end and the arrow keys move the right end. There is no button.

**Relation:** Together, with half of a mouth each. Neither of them can make anybody laugh alone, and both can ruin it. The theme needs exactly two ends, and so does the arc.

**Loop of thirty seconds:** pick the smile up at the van → turn it to pass the gap, one mover ahead → choose the side on the way out → step on the cheeks → laughter shakes the street, or tears wash both of you back to the van → the next giant waits at another angle.

**Bystander, ten seconds:** Two little sign-post people struggle with an enormous red mouth in a gap that is too narrow. Two strangers call "turn, turn, you go first, other way!" A giant yellow face gets its mouth and the whole street shakes with laughter.

**Opening, second by second:**

| Second | What happens |
|---|---|
| 0 | A grey street seen from above. A van at the bottom, two white movers beside it who already hold the red arc. W A S D is painted on the road under the left mover, the arrow keys under the right one. A giant yellow face at the top blinks, with two pink cheeks and no mouth. |
| 1–3 | Any key moves one end. The arc stretches, squeaks and drags the partner along. Both learn that they are tied to each other. |
| 3–8 | The way is open. They walk up, step on the cheeks, the mouth sticks, and the giant roars. The street shakes, and a white 1 is painted on the road. |
| 9 | A new arc comes out of the van, and a striped bar with one narrow gap rolls across the street. |
| 9–20 | The arc is too wide for the gap. One has to go ahead. The first orders are shouted. |
| 20 | The second giant lies on his side. |
| 25–35 | The third giant hangs head-down. What worked twice now makes him cry. |

**Moment:** The mouth sticks the wrong way round. The giant looks at both of them, his face folds up, and two rivers of tears wash the movers down the street and back to the van. The mechanism: every gap forces a turn with two ways out, and the order of the giants is written: upright, on his side, head-down. The habit learned at the first giant is wrong at the third one, which I expect a pair of strangers to reach between second 25 and second 45 of every round, so the pair either hangs a frown or catches it at the last step and shouts "other way!"

**Round:** 90 seconds. The score is the number of laughing giants, and the day's best pair stays on the title picture.

**Must:**

1. Two movers joined by an elastic arc with a fixed belly side, on the two steering sets of the starter.
2. One striped bar with one gap; five test points along the arc keep it from passing through the bar.
3. Three giants (upright, on his side, head-down) with two cheeks where the mouth sticks.
4. Two answers: a laugh with a shaking street and one point, a bawl with a flood that returns both movers to the van.
5. A clock of 90 seconds, a group picture of all giants with their mouths exactly as they were hung, restart.

**Should:** a giant who turns slowly, two bars in a row, a very wide mouth, passers-by who bump the arc.

**From the starter:** kept: movement and physics for both players, both key sets, the touch halves, the round clock, the HUD, scenes, sound start, mute, pause, languages, the export. Replaced in `src/rules.js` and `src/scenes/play-scene.js`: the arc, the bar and the giants take the place of motes, shades, lives and the dash. The browser suite's round with both players moving at once stays useful.

**Strength:** Look. The world is printed like road signs: flat grey asphalt, white pictogram people, giants as round signs in one colour each, everything deadpan. The mouths are the only things drawn with care: huge, red, wet and far too real. The group picture at the end is what visitors photograph.

**Risk:** The arc may slip through the corner of the bar, a giant on his side may be read wrongly, and a pair that agrees at once may find it a quiet chore. The cheapest test takes five minutes and no code: two people carry a bent strip of card through a doorway and hold it against a face drawn on paper, once upright and once head-down. The test in code takes one hour: two circles, one arc, one gap, two giants. It fails when a pair speaks fewer than five direction words in 90 seconds.

**Frames:**

- Second 0: Asphalt-grey street. Above, a giant yellow disc with two black oval eyes, two pink round cheeks, no mouth. Below, two white pictogram movers hold a thick red arc that sags like a smile, key letters painted under them.
- Second 10: A black-and-white striped bar crosses the street with one narrow gap. The red arc stands upright inside it, one white mover above, one below. Behind the bar a green disc giant lies on his side, cheeks pink.
- The moment: A blue disc giant hangs head-down, eyes below the mouth. The red arc looks like a smile to us and a frown to him. Two pale-blue rivers pour from his eyes; both white movers tumble toward the van.

**Product questions (hypotheses):**

- Why play: carrying one awkward thing through a gap with another person is funny in life, and here the thing is a mouth.
- Why this over the alternatives: one shape holds the whole rule, and a glance at the giant's face tells both players and watchers whether it worked.
- Distinctive experience: two strangers hold half of a laugh each and find out together which way up it goes.

---

## The six gates as drafts

State of every row: not tested. The owner writes the results.

| Gate | The Last Ha | Do Sit Down | Careful With That Smile |
|---|---|---|---|
| 1. One sentence | 11 words, a proverb people know | 15 words, a prank people know | 14 words, one picture |
| 2. The theme is the rule | My laugh makes you laugh | Make them laugh to find the cushion | The arc laughs one way up and weeps the other |
| 3. Two players at one screen | One key each | Two unequal roles that swap | One end each |
| 4. Small, and finished | One curtain, two keys | Five chairs, one cushion | One arc, one bar, three giants |
| 5. One strength | Sound | Design | Look |
| 6. Ready for the booth | The curtain reads from across a room | The watchers see the secret and stay | The giant's face shows the result |

## Recommendation

**2024-2, Do Sit Down.** The laugh comes from the two people at the table, and the watchers have a part in it from the first six seconds. It has the smallest first playable of the three. Its riskiest assumption can be tested with five paper cups and a coin before a line of code exists.

For the owner's hands: play four turns with cups and one other person. Did you look at their face, and did either of you laugh?

Agent model behind 2024-1: `/home/user/IndiaGames/.scratch/pitch-drill/2024/curtain-model.py`. Search script for the originality check: `/home/user/IndiaGames/.scratch/pitch-drill/2024/search-entries.py`.

# Checks that differ from the starter

Each line: what the starter checked → what this game checks.

## tests/layout-browser.mjs

- A round played by a bot that steers toward motes, read every 12 steps → a won round and a lost round played with scripted real keys, read every 12 steps and at the step of every event, so each smash, the tired arms and each delivery are in it.
- Result screens forced with `endRound` → result screens reached by playing: won, and lost by the clock, before and after a press counts.
- Lessons started by finger and by gamepad, learned by a call → lessons learned by walking and by a car that passes under; the names of keys are the only ones this game shows.
- Every offered mode → every offered street (`SITTING_ROUNDS`) in the one mode, and the title with one player ready and with the keys 7, 8 and 9 on.
- Words of a gain or a loss were left out → words of an event have to show, and stay apart from the HUD and the lessons.
- Added: the way arrow stays apart from every text.
- Added: the texts of the closed lane (both tasks, the line below them, the words of a pull and of the opening) have to show during the first round.

## tests/look-browser.mjs

- Figures measured where the bot happened to be, every 90 steps → both players in every pose on the lane, the island, the red and the green ground and in front of each offered vehicle. The street view draws these states from a round with other places, heights and causes.
- The usual, acting and cooling figure of a player → the ten poses of `FIGURE_POSES`, `pull` and `tow`, body and arms together.
- Added: the pixels at the top of the head, in the face and at both hands of each player in these poses and in `mark` have the colours that the pose data gives (`tests/figure-points.mjs`).
- The mark of a refused dash → the warning over the head for creak and tired arms.
- Motes and shades → vehicles from the front and from behind, the lit arrow, crack, shop, van, the shape on the far bank at a smash and at a delivery, and the pane low, crooked, high and broken on the lane, the island and a vehicle. The unlit arrow is dim on purpose and is left out.
- Outlines of the two players compared by texture → compared as drawn on the street, both turned to the same side.
- Score words over figures → words of an event over the street at the step where they appear, in three languages.
- Added: the barriers and the fence of the closed lane, the paint of the truck lanes and the two pull arrows are measured with the other figures of the street.
- `wait-dot-lit` shows only with motion, and these pages ask for reduced motion, so it is left out.

## tests/browser.mjs

- Modes chosen with 1 and 2, a round for one player → the one mode for two players.
- Steering, dash and its cooldown with keys, stick and finger → walking keys, and both lift keys, each for the own end only.
- A round played with a finger or a gamepad → taps that ready both players, pause, mute, resume and restart; a tap on the street does nothing. The game has no play by touch and no gamepad.
- Touch targets counted once on the title and on the result screen → four on the title (mute, language, the words and the sign of the partner), and two on the result screen after the hold (mute, back to the title). Hidden targets are left out.
- Added: a tap on the words of the partner changes who plays player 2 and starts no round.
- Scores, lives, a tie and the leader → panes delivered and needed, the count of won rounds for the street and for the pair.
- The lost life as "-1" with particles → each smash with its cause, its end, its words, its pose, the crack, the red ground and one shape on a bank; tired arms with their mark.
- The number of whole panes on the result screen → one full outline for each, and the sentence `resultPanes` in the accessibility tree.
- Bot rounds with a decision every few steps → scripted keys from the bots of `src/bots.js`, and the last state is compared with the same round in Node, also with one step in seven drawn and with none drawn.
- The numbers in the tuning → the keys 7, 8 and 9 on the title and on the result screen, with their round compared in Node.
- Held keys on lost focus → also a key released during a pause.
- The first delivery: its count on the street, "Next pane: back the other way!" for 2.6 seconds in the place of the goal, and the goal again afterwards or when the round ends within that time. The way arrow is read every 10 steps and touches no lane, word, sign or building.
- Every script of the first round of two people begins with the two pulls that open the closed lane. The time allowed for a round holds the longest banner and the 20 seconds of the closed lane.
- Added, section `closed`: with real keys the task, the walking lesson and the pull arrow name the player whose turn it is, two pulls open the lane, the fence and the barriers leave, two arrows show when both pull apart, a pair without keys is let through after 20 seconds, and the next round starts open.
- Added in the same section: while the name of Truck Street shows, both truck lanes carry their paint, and no line of text covers it.
- Added in the same section: on Truck Street the lesson of the turn stays at both players after two people were hit.
- The line of the third round of a sitting, `lineTruckStreet` → `newTrucks`, which stands in its place in that round.
- Added in the same section: before anyone moves at the closed lane, `pull-arrow-two` already shows.
- The standing pair of the section `help` → it waits at the closed lane with the framed lesson and without the way arrow, then opens the lane, and the 4 and 5 seconds count from the opening.
- `node tests/browser.mjs <name>` runs one section.

## tests/sitting-browser.mjs

- A suite of this game: the count of rounds of two people and with the computer. A real click on the sign of the partner on the title gives player 2 back to a person, and the two counts stay apart.

## tests/sound-browser.mjs

- Loud sounds at least 6 dB above the music → `lift` 4 to 9 dB above the music (R10), and `smash` by each cause, `delivered`, `roundWon` and `roundLost` at least 4 dB above `lift` (R11).
- The pitch and the loudness of the one rendering in the middle → the middle of each number over nine renderings.
- The length of the main action (R13, limit 0.7 seconds for a bell) and both players lifting every 0.12 seconds for 3 seconds without a dropped note (R14) are measured.
- The volume text under every figure on the field → beside every text and above every figure on the street, since the HUD has its own plate and cars drive below it.

## tests/session-browser.mjs, session-measures.mjs

- One round and the second one running → a round with smashes, a round of the bots on the next street, and the third running.
- The number of actions and the end of the round → also the seed, the street, the panes, each smash with cause and end, the lifts, the share made together, the first car under the glass, and the seconds of dragging. They are compared with the numbers counted from the keys in Node; the seconds of dragging are only checked to be there.
- `npm run read:session` prints one more line for each finished round.
- The goal at every reading of a round → the goal, and `nextPaneBack` in its place for a moment after the first delivery of the sitting, both apart from every text and above every figure.
- The goal on the result screen → the panes delivered and needed: in outlines on this screen, and as a sentence in the accessibility tree.
- Each part of the tagline taught by a lesson or the goal → the walking and the lifting lesson of each player, with the names of the own keys. The tagline states how a round is won and names no key.
- The tagline in the public build alone → the tagline and `newInVersion` on the title of both builds; the key 0 is named on the title and on the result screen of the session build alone.
- Ends of a round forced with `endRound` → ends reached by playing.

## tests/frames-browser.mjs

- A bot that decides every 4 steps → scripted keys that change every 4 steps, with the panes, smashes and lifts of the round in the result.

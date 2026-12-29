# Checks that differ from the starter

Each line: what the starter checked → what this game checks.

## tests/layout-browser.mjs

- A round played by a bot that steers toward motes, read every 12 steps → a won round and a lost round played with scripted real keys, read every 12 steps and at the step of every event, so each smash, the tired arms and each delivery are in it.
- Result screens forced with `endRound` → result screens reached by playing: won, and lost by the clock, before and after a press counts.
- Lessons started by finger and by gamepad, learned by a call → lessons learned by walking and by a car that passes under; the names of keys are the only ones this game shows.
- Every offered mode → every offered street (`SITTING_ROUNDS`) in the one mode, and the title with one player ready and with the keys 7, 8 and 9 on.
- Words of a gain or a loss were left out → words of an event have to show, and stay apart from the HUD, the lessons and the signal sign.

## tests/look-browser.mjs

- Figures measured where the bot happened to be, every 90 steps → both players in every pose on the lane, the island, the red and the green ground and in front of each offered vehicle. The street view draws these states from a round with other places, heights and causes.
- The usual, acting and cooling figure of a player → the ten poses of `FIGURE_POSES`, body and arms together.
- The mark of a refused dash → the warning over the head for creak and tired arms.
- Motes and shades → vehicles, the lit arrow, crack, shop, van, both signal signs, and the pane low, crooked, high and broken on the lane, the island and a vehicle. The unlit arrow is dim on purpose and is left out.
- Outlines of the two players compared by texture → compared as drawn on the street, both turned to the same side.
- Score words over figures → words of an event over the street at the step where they appear, in three languages.
- `wait-dot-lit` shows only with motion, and these pages ask for reduced motion, so it is left out.

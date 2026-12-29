# Checks that differ from the starter

Each line: what the starter checked → what this game checks.

## tests/layout-browser.mjs

- A round played by a bot that steers toward motes, read every 12 steps → a won round and a lost round played with scripted real keys, read every 12 steps and at the step of every event, so each smash, the tired arms and each delivery are in it.
- Result screens forced with `endRound` → result screens reached by playing: won, and lost by the clock, before and after a press counts.
- Lessons started by finger and by gamepad, learned by a call → lessons learned by walking and by a car that passes under; the names of keys are the only ones this game shows.
- Every offered mode → every offered street (`SITTING_ROUNDS`) in the one mode, and the title with one player ready and with the keys 7, 8 and 9 on.
- New: every lesson, smash word and delivery word has to show during the rounds, and words of an event stay apart from the HUD, the lessons and the signal sign.

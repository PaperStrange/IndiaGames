# Rehearsal 1

| | |
|---|---|
| Purpose | Run the whole pipeline once in about four hours: pitch, scaffold, grey-box, owner plays, parallel build, checks |
| Theme | "Borrowed", drawn at random from the practice list on 4 December 2026 |
| Pitches | Three, by `game-designer` on 4 December 2026 |
| Pick | The owner picked **With Interest** on 14 December 2026, after the study in `RESEARCH.md`. The game id is `with-interest`. |

Evidence class: design text by an agent. The product answers are hypotheses, and nobody has played any of the three.

## The pitches

### 1. Lantern on Loan

A literal reading. Borrow a neighbour's lantern, gather by its light, and get it back to their door before it burns down.

- **Verb:** carry. Steering only, no button.
- **Loop:** touch a door → the lantern is lit, its ring of light shrinks, motes now score → turn back in time → that door lends longer at a higher multiplier. Late → that door shuts for the remainder of the round.
- **Why play, why this, what is distinctive:** greed against a promise in 60 seconds; the decision is when to turn back; lenders visibly remember.
- **First playable on the starter:** keep movement, motes, combo, HUD, timer and scenes. Remove the dash and the shades. Add three doors, a loan ring and trust per door; open doors take the place of lives.
- **Riskiest assumption:** the walk back is tension. One-hour test: one door, one ring; in five loans, does the owner ever cut it close on purpose?

### 2. Not a Scratch

An emotional reading: the care taken with what belongs to someone else. Carry a friend's vase across a busy square and hand it back whole.

- **Verb:** carry gently. Steering only.
- **Loop:** move → the vase tilts and rattles with every lurch → a sharp turn or a jostle chips it → hand it over for speed × condition → a more fragile loan goes back the other way.
- **Why play, why this, what is distinctive:** tension held in the hands; the player sets the pace and haste shows; the designer expects people to slow down and wince.
- **First playable on the starter:** keep movement, HUD, floating text and scenes. Remove motes and the dash; shades stop homing and become passers-by. Add a tilt meter, two doors, and three chips as lives.
- **Riskiest assumption:** "gentle" can be expressed with on/off keys. One-hour test: player and tilt bar only; can the owner tip it and steady it at will, on a keyboard and on a phone?

### 3. With Interest

A mechanical reading. You have no power of your own: borrow the nearest chaser's speed for three seconds, then it takes it back, with interest.

- **Verb:** borrow, with Space or a tap. Steering positions you.
- **Loop:** shades close in → borrow: that shade freezes, a tether snaps to you, you surge and motes score double → the loan runs out, the speed snaps back, and the lender is faster for the remainder of the round and visibly marked → another loan is needed to escape the last one.
- **Why play, why this, what is distinctive:** 45-second chases where each rescue is a visible debt; the player authors the difficulty; the designer expects "I did this to myself".
- **First playable on the starter:** keep movement, motes, combo, homing shades, lives, timer, HUD and scenes. In `src/scenes/play-scene.js` the dash gives way to a loan, with `lent` and `interest` on each shade and no smashing. In `src/tuning.js` and `src/rules.js` interest takes the place of the time-based speed gain. The bot in `tests/browser.mjs` borrows and flees where it now dashes.
- **Riskiest assumption:** borrowing is a decision. One-hour test: a bot that always borrows against a bot that never borrows; when either wins outright, retune loan length and interest before any art.

Web searches on 4 December 2026 found no well-known game with any of the three titles. The searches did not cover every small title on itch.io.

## Against the study's four questions

| | Lantern on Loan | Not a Scratch | With Interest |
|---|---|---|---|
| The sentence a booth visitor hears | Bring the borrowed lantern back before it burns down. | Carry your friend's vase across the square without a scratch. | Borrow your chaser's speed; it takes it back with interest. |
| What a bystander sees in ten seconds | A ring of light shrinking around a walker who turns back to a door. | A wobbling vase and a walker who slows down in a crowd. | A tether to a frozen chaser, then that chaser marked and faster. |
| The meaning of the theme in the rule | A loan with a deadline and a lender who remembers. | Care for what belongs to someone else. | A debt that grows. |
| Who plays | One | One | One |

## Recommendation

**With Interest**, from the designer and the lead, and the owner's pick. Rehearsal 1 exists to test the pipeline, and this pitch changes one block of the sample's rules. The theme is the rule itself, the consequence of each action stays on screen, and a round gives a reason for another. The question of two players at one device belongs to rehearsal 2 (`README.md`).

For the owner's hands, once it is built: borrow three times from the same shade, then try to outrun it. Does a loan feel like a decision with a price?

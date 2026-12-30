# Check of the picture language of 0.2.0

By the game master, 30 December 2026: a reading of `DESIGN.md`, `src/rules.js`, `src/scenes/` and `src/looks/slant.js`. No picture was opened and no program was run. Every sentence on what a person sees or understands is a hypothesis until people play.

**Verdict: buildable as `DESIGN.md` describes it.** One star and the two colours of the players carry the whole state.

## The evidence

- The owner's words after two friends played 0.1.0: useful and harmful were hard to recognise while watching the opponent, the relationship of the three animals distressed the audience, and the score was read.
- G-46: a friend praised a rule that is recognised easily (one session, told by the owner).
- G-40: an act that gives nothing shows its reason. The colour of a piece of cheese is the reason why the hunter cannot eat it.
- G-41: the number that decides the round stands first.
- The rule itself (read in `turningAnimal` and `PREY`): in a hunt one kind of picture turns the chase, and a step on it gives the hunt to the one who runs, whoever steps. One sign on that picture is therefore true for both players at once.

## The decisions

| Question | Decision | Reason |
|---|---|---|
| 1. Colours around an animal | One ink, `hunt` `#0b62d6`, on a star with teeth around the hunter. The one who runs wears nothing. | Red around the prey can read as "this one is dangerous". With one star the question "who has it?" has one answer. |
| 1. Colours on the floor | Good for me: the star with an animal in my colour. Bad for me: the star with an animal in the other's colour. | "Good" and "bad" differ for each player, and the players' own black and white already say whose a thing is. |
| 2. Pictures | The lit picture shows the runner as the new animal inside the star. The others are flat amber with an outline. | It is the picture of what happens next, and it needs one glance. |
| 2. Marks in a hunt | One lit kind of picture: one picture, or two when it is the cat. No sign on the rest. | A step into peace is no part of the plans that win, so it needs no sign during a chase. |
| 3. Long tooth | Kept, 148 long and 52 wide, on a star of 72 / 100. | It says who is hunted. By hand the star keeps about 14,600 pixels of ink before the animal covers its middle. |
| 3. Equal animals | No star on either animal. The star lies on the floor, under the plain picture. | "The star is free, the first one gets it." |
| 3. Cheese | Black, white or half and half, the same wedge. | It repeats "my colour is good for me". |
| 1. The one who runs | Three white drops fly off this animal, away from the hunter (decided by the lead). | Each player reads chase or flee on the own animal too, and the drops carry no colour. |
| 4. Round | The two scores, the clock and a bar in the two colours of the players (decided by the lead). | A watcher answers "who is ahead" without reading a number. |
| 4. Result | Large winner with the crown, small loser. | A watcher sees the winner without reading. |
| 5. Circle row | Title, pause, and the 2 seconds of a usual round, where it takes the place of the text line. | The title has time for it. In the chase the star answers, so nobody needs the circle by heart. |
| 5. Line "New" | "New: the one in the blue star hunts." | One sentence, one sign. |

Decided by the lead after the art director had looked at the running game:

| Question | Decision | Reason |
|---|---|---|
| 1. Colours on the floor | An amber disc with a black edge lies between the star and the animal in it. | Only a hunter stands on full blue, so the picture reads as a button on the floor. |
| 4. Round | A small crown stands beside the score of the player who is ahead. | A lead of one point is seen at once. |
| 5. Circle row | Three plates, each with a hunter in the star and its prey with the drops, in amber. | Each plate shows one hunt with the signs of the round. |

## Left out

The ink for "runs" and its disc; the white aura; every half ring and the halves of the discs; the recoloured slab cores; the small cheese beside the animals, its jump, and the mark `refused` on cheese; the frame `circle-now`; the function `padAnswers`, because `turningAnimal` gives the answer.

## The order for the 60 minutes

1. `star-hunter` and `star-pad`, one drawing function with two sizes, and their place in `drawRound`.
2. The plain pictures in amber and the runner's figure on the lit one.
3. The three inks of the cheese. **After this part the evening can begin.**
4. `circle-row`, the line on the title, the word "star" in the lesson of three languages.
5. The result screen: the sizes, then the crown.

## What only the evening can answer

- **After round one, without help: "Who was hunting at the end, and how did you see it?"** An answer that names the star supports the design.
- Does the hunter step on the star with the other's animal? Count it in round one and in round three. When it stays as frequent, "the other colour is bad for me" is not read.
- Doubt: some arcade games paint the weak one blue. The teeth and the pointing tooth stand against this habit, and the first round shows whether they suffice.
- Doubt: the animal in the star on the floor may be taken for a player. It is drawn at 0.66 of a player's size on a disc, stands still and has no long tooth. Ask a newcomer: "How many are playing?"
- The speed of the mouse is a matter of `BALANCE.md`; no sign here repairs it.

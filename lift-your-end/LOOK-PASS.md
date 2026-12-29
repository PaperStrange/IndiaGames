# Look pass of 29 December 2026

By the art director, on commit `40165ef1`, version 0.1.0, English. An agent looked at pictures of this demo, with the owner's word of 29 December 2026 for this demo. Bots played the rounds with real keys. The pictures show the title, the rounds, all four smashes, the delivery, Truck Street, both results and the computer partner at 1280 × 720, three moments at 640 × 360, and one sheet with the 16 carrying poses. Evidence class: agent's look at pictures. "I expect" marks what no person has confirmed. Whether anyone finds it funny, good-looking or clear is open.

## The questions

| Question | Answer from the pictures |
|---|---|
| Two people at second 10? | Yes. Two men with heads, also at 640 × 360 and with the pane along the street. |
| One pane, and glass? | Yes, in every direction and size. |
| What is dangerous? | Cars and trucks on the black lanes. Front and back of a car show its direction, and the red arrow comes before it. |
| Who is ahead? | Each outline stands above its own part of the clock. I expect that a full outline over a white part reads as "ahead". |
| Two men, with a straight face? | Yes. Both sit with straight legs beside the broken glass, one looks into his open hands, one lies flat beside his suitcase. |
| Warning sign or office wall? | A warning sign in the round and on the result screen, where the men now reach over their frames. The title is the calmest screen. |
| Warm harmony? | None seen. |

## What stands and must stay

- **Standing and walking:** head, helmet, suitcase, arms on the pane. Both steps read as steps.
- **Lifting:** in `liftStand` and at half height the face is free. At full height the arms cross part of the face of both men. The head stays readable by the helmet and by the round outline, so this can stay.
- **Pulling and dragging:** the clearest poses of the set. One leans back on his heels, the other steps away, and the picture tells who pulls.
- **The partner at a smash:** he sits and looks across at the man who was hit.
- **The pane along the street:** one man at each end, both whole, the glare turned with the glass.
- **The warning:** above the head in the open street, beside it near the top edge. It covers no face.
- **Cars:** the back with two red lamps. **Trucks:** the height mark with two heads.
- **The smash:** red ground, one shape on the far bank, one reason in words. The car and the glass can be seen.
- **The delivery:** green ground, one shape, the count.
- **The result screen:** arms and legs over the frames, and the plates "car against two men" as a count.
- **Shop and parked van** in black with a white edge: no longer mistaken for traffic.

## Findings that are left

### Before people play

**1. The numbers on the two count plates cut through the white frames.** *Result, won and lost.* Each number carries a black plate of its own, about 132 high on a sign of 130, so the white frame is broken above and below the number and partly at the right.
*File:* `src/art.js`, `addCountPlate`: the role of the number `'title'` in place of `'gain'`. That role is white and bold and has no plate, and the black sign below it keeps the contrast.

### Can wait

**2. Two smash poses hide the face.** *"Truck too tall!" and "Hit by traffic!".* The raised arms stand in front of both heads, and the head of the man on the ground lies between his arms and, at the first moment, on the lamp of the car.
*File:* `src/sign-figures.js`, `POSES`: `smashTall` arms `[[-150, -166], [150, 166]]`; `smashWorker` arms `[[-104, -112], [104, 112]]`. The overlap of the two outlines has to stay at 0.6 or less.

**3. Player 1 leaves the picture when he is dragged at the left edge.** *The first second of a round, when player 2 walks first.* His head is about half outside.
*File:* `src/sign-figures.js`, `POSES.pull`: `lean` −16 in place of −26. The head then moves back 20 in place of 32.

**4. The warning beside the head touches the truck sign.** *Truck Street, pane along the lane, at the top.* The two triangles overlap by about 12.
*File:* `src/scenes/street-view.js`, `MARK_PLACE.aside`: 68 in place of 54.

**5. The outlines of the panes touch the upper edge of the screen.** *All rounds.* They begin 1 below the edge, and the shake of a smash cuts them.
*File:* `src/scenes/play-scene.js`: outlines at scale 0.84 (30 high) with `OUTLINE_Y` 23, so they stand 8 below the edge and 6 above the clock.

## For the three additions that follow

- **The arrow for the way of the next pane:** a white block arrow with a black edge of 4, lying level on the ground in front of the pair, 120 × 72 or more, below people and cars (depth 2). It appears when the green ground ends and stays until the first lane is crossed. It is never red: red belongs to vehicles and to danger.
- **The lane signs:** one sign at each end of a lane, in the place of the present truck signs, 88 wide. A truck lane keeps the red triangle. A car lane gets a blue disc with a white ring, "you must", with the pane held above a car. No words on them.
- **Tired arms:** from 1.4 seconds before the end the head drops forward (34 degrees, as in `POSES.tired`) and the drops show. The hands stay where the rule has them, and the glass stays level, because a crooked glass means one thing only. No colour change on the men: white and black say who is who.

## Open for people

Whether a stranger reads second 10 without help, whether the accidents are funny, and whether the glass has weight.

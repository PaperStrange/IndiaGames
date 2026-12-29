# Look pass of 29 December 2026

By the art director. An agent looked at pictures of this demo, with the owner's word of 29 December 2026 for this demo. Bots played the rounds with real keys. The picture as a whole was judged on commit `40165ef1`, and the way arrow, the lane signs, the tired men and the result plates on `f8d7432d` ("Third look"). Evidence class: agent's look at pictures. "I expect" marks what no person has confirmed. Whether anyone finds it funny, good-looking or clear is open.

## The questions

| Question | Answer from the pictures |
|---|---|
| Two people at second 10? | Yes. Two men with heads, also at 640 × 360 and with the pane along the street. |
| One pane, and glass? | Yes, in every direction and size. |
| What is dangerous? | Cars and trucks on the black lanes. Front and back of a car show its direction, and the red arrow comes before it. |
| Who is ahead? | Each outline stands above its own part of the clock. I expect that a full outline over a white part reads as "ahead". |
| Two men, with a straight face? | Yes. Both sit with straight legs beside the broken glass, one looks into his open hands, one lies flat beside his suitcase. |
| Warning sign or office wall? | A warning sign in the round and on the result screen, where the men reach over their frames. The title is the calmest screen. |
| Warm harmony? | None seen. |

## What stands and must stay

- **Standing and walking:** head, helmet, suitcase, arms on the pane. Both steps read as steps.
- **Lifting:** at half height the face is free. At full height the arms cross part of the face of both men. The head stays readable by the helmet and by the round outline, so this can stay.
- **Pulling and dragging:** the clearest poses of the set. One leans back on his heels, the other steps away, and the picture tells who pulls.
- **The partner at a smash:** he sits and looks across at the man who was hit.
- **The pane along the street:** one man at each end, both whole, the glare turned with the glass.
- **The warning:** above the head in the open street, beside it near the top edge. It covers no face.
- **Cars:** the back with two red lamps. **Trucks:** the height mark with two heads.
- **The smash:** red ground, one shape on the far bank, one reason in words. The car and the glass can be seen.
- **The delivery:** green ground and one shape.
- **The result screen:** arms and legs over the frames, and the plates "car against two men" as a count.
- **Shop and parked van** in black with a white edge, apart from the white cars.

## Third look, 23:28 UTC

On `f8d7432d`, at 1280 × 720: a won round on Plain Street with three deliveries, Truck Street, the arms worn out with and without a smash, and the result screens in English. The words of the first delivery, of the tired arms and of Truck Street, and a lost result, were also looked at in Japanese or Simplified Chinese.

| Point | What was seen |
|---|---|
| 1. The way arrow | It is seen at once and points the right way. It lies under the men and the cars, so it covers nobody. Cars cover it for part of the time (repair 2). The white frame around the goal, shop or van, is clear in every picture. The words of the first delivery cover the street (repair 1). |
| 2. The lane signs | Red triangle and blue disc differ at a glance, by colour and by shape. A car covers one disc for a moment, and in each picture of the round at least one of the two shows a part. The picture inside the triangle is small; its shape and the trucks carry the meaning. No repair. |
| 3. The tired men | With the arms low, tired is clearly different: dropped head, drops, red bar. With the arms high, both heads disappear behind the arms (repair 3). "Arms tired!" and "Arms gave out!" can be read in all three languages. |
| 4. The plates of the result screen | The white frames are whole and the numbers are large. No repair. |

### Repairs, ordered by weight

**1. The words of the first delivery hide the next car and player 1.** *"1 of 3! Next pane: back the other way!", for 2.6 seconds.* The black plate is 628 wide and 114 high, from x = 652 to the right edge. It lies over the lane that the pair has to cross next, a car disappears behind it, and on the black lane it does not look like a plate. When player 1 walks up he disappears behind it too. In Japanese it covers the same lane, in Chinese only its edge. **Before people play.**
*File:* `src/scenes/play-scene.js`, `showEvent`, case `'delivered'`: keep the short count ("1 of 3!") above the pane for every delivery. Show `nextPaneBack` for 2.6 seconds in the place of the goal line in the strip at the top (`GOAL_PLACE`, at most 472 wide, size 28), black on a white plate (role `'chosen'`), then the goal line again. By calculation the English line is about 430 wide there. The arrow and the frame tell the way on the street.

**2. The way arrow lies in the lane, where white cars drive over it.** *After each delivery, and when a pair makes no way.* When a car covers it, a white triangle is left at the side of a white car and looks like a part of it. **Before people play**, because the arrow is the main answer to "where to now?".
*File:* `src/scenes/way-signs.js`, `update`: `x` is the centre of the next blue strip in front of the pair, at least 80 ahead of the front man: the islands at 510 and 770, then the bank at 1122 or 158. Scale 0.85, so the arrow is 109 wide on an island of 130. Swing 5 in place of 10. The blue ground also gives it the strongest contrast to its surroundings.

**3. With the arms high, the tired men look as if they had no heads.** *The last 1.4 seconds of a lift, the moment in which the warning counts.* The head drops 34 degrees forward and goes behind the arms. **Before people play.**
*File:* `src/sign-figures.js`, `CARRYING_POSES`: for the tired forms of `liftStand`, `liftWalkOne` and `liftWalkTwo`, `head` −24, so the head hangs back, away from the arms. It moves about 15 to the free side. The other tired forms keep 34. With the head on that side, the drops in `src/art.js`, `SWEAT_PLACES`, need to move 10 farther out while the arms are high. Take a picture of both men afterwards.

**4. The tips of the warning triangles stick out behind "Arms gave out!".** *A smash right after the arms wear out.* **Can wait.**
*File:* `src/scenes/street-view.js`, `updateFigure`: in the phase `'smashed'`, both `marks` are not visible.

## Open for people

Whether a stranger reads second 10 without help, whether the pair knows where to go after the first delivery, whether the accidents are funny, and whether the glass has weight.

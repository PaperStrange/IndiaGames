# Look pass of 29 December 2026

By the art director, on commit `e2b37c4e`, version 0.1.0, English. An agent looked at pictures of this demo, with the owner's word of 29 December 2026 for this pass. Rounds were played by bots with real keys: 24 pictures at 1280 × 720 and three at 640 × 360. Evidence class: agent's look at pictures, plus the values named below. "I expect" marks what no person has confirmed. Whether anyone finds it funny, good-looking or clear is open.

## The questions

| Question | Answer from the pictures |
|---|---|
| Two people at second 10? | Two bodies, and neither has a head (finding 1). With the pane along the street, each reads as a bundle of white or black bars. |
| One pane, and glass? | Yes, in every direction and also at 640 × 360. The clear face, the two slanted glares and the white frame carry it. |
| What is dangerous? | Cars and trucks stand out on the black lanes. The direction of the middle lane is told wrongly (finding 2), and so is the truck's (finding 3). |
| Who is ahead? | The outlines and the clock are both visible, and nothing shows that they belong together (finding 5). |
| Two men? | Arms and hands meet the pane correctly in all carrying poses. Helmet and suitcase tell the two apart at 640 × 360. |
| A straight face? | The poses are there: both sit on the ground after a low pane, one lies flat beside his suitcase after a hit. They need their heads. |
| Warning sign or office wall? | The street is a warning sign. The title and the result screen are close to an office notice, because of their stacked plates (finding 8). |
| Warm harmony? | None seen: five flat colours, a loud ground, and red or green over all the banks at the two decisive moments. |

## Findings, in order of weight

### Needed before people play

**1. The two men have no heads.** *Every moment with a figure: title, round, lessons, all four smashes.* The helmet floats above an empty gap, and player 2 ends at the shoulders. The result screen shows both heads. Cause: a head is a line with one point; `graphicsPainter` draws a circle at every point, and `canvasPainter` strokes a line of length zero, which the browser leaves out. In the texture `player-one-stand` the pixel in the face (110, 51) has alpha 0, and so has (110, 52) in `player-two-stand`.
*File:* `src/sign-figures.js`, `canvasPainter`, method `line`. After `context.stroke()`, for a list with one point: `context.beginPath()`, `context.arc(points[0].x, points[0].y, width / 2, 0, Math.PI * 2)`, `context.fillStyle = inks[ink]`, `context.fill()`.
*Check:* in the browser, the pixel at `layOutFigure(player, POSES.stand, 1).head`, moved 6 down, is `#ffffff` for player 1 and `#0b0f14` for player 2. The present unit test measures its own drawing and stays green without a head.
*After the repair,* look again at the lifted pose and at the pane along the street: I expect the arms of the lifted pose to cross the face, which a sign can bear.

**2. The cars of the middle lane drive up the screen and show their front.** *Second 3, second 10, Truck Street.* They look like cars rolling backwards, so a watcher expects them from above while they come from below.
*Files:* `src/art.js`, `createVehicleTextures`: a second car texture `vehicle-car-back` with the same outline, cabin and wheels, without the two round lamps and the mouth bar. In their place two red lamps (`PALETTE.danger`), each 18 × 12, at (10, 76) and (60, 76), and a black plate 28 × 12 at (30, 96). `src/scenes/street-view.js`, `updateStreet`: use it when `lanes[lane].heading < 0`.

**3. The arrow on the truck points up while the truck drives down.** *Truck Street, all moments.* The arrow is 86 high and the loudest mark on the truck, and the lane arrow above it says the opposite.
*File:* `src/art.js`, `createVehicleTextures`, the truck: make it a height mark with two heads. Bars of 60 × 7 at y = 18 and y = 119, a triangle up from y = 29 to 49 and one down from y = 95 to 115, each 40 wide, and a shaft 12 wide from y = 47 to 97.

**4. The warning triangle covers the head of the person it warns.** *Second 3 (creak), arms worn out, Truck Street with the pane along the lane.* The triangle is 59 high with its centre 190 above the feet, so its lower edge is at 160.5 and the helmet reaches about 160. It appears at 1.4 times its size and covers down to 149. Near the top edge it also lies on the truck sign.
*File:* `src/scenes/street-view.js`, `updateFigure`: centre at `worker.y - 208`, never above y = 104, which is 64 for the strip at the top and 40 for half the enlarged sign. When this limit applies, move the triangle 54 to the side that faces away from the nearest truck sign. *File* `src/feel.js`, `mark`: start at 1.2.

**5. "Who is ahead" is told in two places that do not touch.** *Second 10.* One full outline stands at x = 506, the used part of the clock at x = 706, and a stranger has to be told that a pane belongs to a part.
*File:* `src/scenes/play-scene.js`: put each outline above its own part of the clock. `CLOCK_BAR = { x: 540, y: 44, width: 420, height: 13 }`; outline `index` at `x = 540 + 420 * (index + 0.5) / panesNeeded`, `y = 19`; the seconds stay to the right of the bar at y = 32. `drawClock` in `src/art.js`: the lines between the parts reach 3 above and below, in place of 5. A full pane over a part that is still white then reads as "ahead".

### Can wait

**6. A smash says the same thing three times and hides the accident.** *All four smashes, and the delivery.* A coloured sign at (640, 140) lies over the cars of the middle lane, two black signs of 208 fill the banks, and the one on the near bank lies under the two men. White crack, white sparks and a white car make one white patch.
*Files:* `src/looks/warning-sign.js`, `drawStreet`: show the shape only on the bank farther from the event. `src/scenes/street-view.js`: leave out `signalImage`, and give `crack` the depth 3.5, so that it lies on the ground under the car. The red or green ground, the shape and the words stay. Also draw the ground, the lanes and the strip at the top 40 wider on every side: during the shake a blue stripe of 3 to 8 shows at the edge of the red picture.

**7. Things that look unfinished at the edges.** *All rounds.* (a) The black plate of the pause mark hangs 18 below the strip: in `src/controls.js` set `cornerY` to 44, and in `play-scene.js` give the pause text the role `title`, which has no plate, so the target of 88 stays. (b) The strength bar is a white block of 66 × 14 under the feet from the first moment of a lift and looks like a skateboard: in `drawArms` draw it only below 75% of the strength. (c) The parked van is as white as a car and larger: `van` in black with a white edge of 6, like the shop. (d) The green stripes of the awning vanish on the green ground: use `PALETTE.edge` for them. (e) The sign of the computer partner (76 × 60) covers a coming car: show it at scale 0.6, 185 above the feet. On the title it covers the start line, and there the plate "Computer partner" is enough.

**8. The result screen is closer to an office notice than to a sign that comes alive.** *Won and lost.* Five plates stand in one column, "Whole panes: 3 of 3" repeats the three outlines above it, and the men stay inside their frames. The look asks for arms and legs that reach over the frame.
*Files:* `src/scenes/over-scene.js`: leave out the line `resultPanes` in the picture and keep it for the screen reader; move the count of rounds to 0.5 of the height. `src/looks/warning-sign.js`, `drawResultSigns`: draw each man on a Graphics of his own at scale 1.6, with his feet at `y + radius + 10`. By calculation the raised arms then reach about 34 over the frame.

## What works and must stay

- The glass: its clear face, two slanted glares, the bright stripes of the cars that passed, and the line on the ground that says where it can be hit. It is the first delicate thing and it holds.
- The crooked pane: the slope is visible at once, also from the small picture.
- The black lanes with their white edges on the blue ground, and the car that passes under the glass between the two men.
- The red lane arrow that lights up before a car comes.
- Helmet against suitcase, white against black. The four smash poses, each different from the others.
- The ground in full red and full green for half a second, and the short reason in black on white ("Glass too low!").
- The red edge of the trucks and the truck signs at both ends of their lanes.
- The heads, sizes and poses of the result screen: they are the measure for finding 1.

## Open for people

Whether a stranger reads second 10 without help, whether the falls are funny with heads on, and whether the glass has weight. After finding 1 is repaired, the pictures of this pass no longer show the figures as players will see them, so the figures need one more look.

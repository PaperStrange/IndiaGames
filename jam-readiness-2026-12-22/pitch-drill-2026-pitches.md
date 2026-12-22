# Pitch drill: Global Game Jam 2026, theme "Mask"

Written on 22 December 2026 by the `game-designer` agent. Frame: two players at one laptop, a round of one to three minutes, a first playable by hour 6 from `templates/game-starter/`.

Theme source: `docs/ggj-2027/RESEARCH.md` on `origin/main`, section "Site-awarded games, 2024–2026", heading "2026, theme "Mask"", and section "Themes and diversifiers", where the list of themes since 2016 ends with Mask.

Evidence class: design text by an agent. Every answer is a hypothesis until people play. The numbers marked "agent model" come from the scripts `model-barefaced.py` and `model-wrong-end.py` in this folder; no person has played any of the three. The originality lines rest on keyword searches of the 9,873 entries of 2026 in the study's dataset and on web searches of 22 December 2026.

## Meanings of the theme

1. **The object**: a second face worn over the face, for carnival, theatre or ritual.
2. **The polite face**: the smile a person holds up over what they feel; the face of a job.
3. **Protection**: fencing, welding, diving and medical masks keep harm out, and they narrow sight, breath and voice.
4. **The false face**: a mask worn where no face is, so that an attack goes to the wrong place; false heads and eyespots in nature.
5. **Disguise**: being taken for somebody else in a crowd.
6. **Unmasking**: the reveal; the wrestler who loses the mask loses the name.
7. **Graphics**: the clipping mask or layer mask, a shape that decides which part of a picture shows.
8. **Paint and print**: masking tape and stencil; what is covered keeps its colour when the paint comes.
9. **Sound**: a loud sound hides a quieter one.
10. **Code**: the bit mask, a pattern that lets some bits through and blocks others.
11. **The password field**: every key turns into the same dot.
12. **Chip making**: the photomask; light through a pattern prints the pattern.
13. **The quick change**: the face-changing of Sichuan opera, one face gone and another there within a blink.
14. **The cast**: the death mask, plaster that keeps a face after the person has gone.
15. **Care**: the sleep mask and the beauty mask; rest for the face, with sight given up for a while.
16. **The verb**: to mask a smell, a symptom or a trait, and the effort of keeping the cover up.
17. **The word**: persona, the actor's mask, which became "person".

## 2026-1: Half a Smile Each

**The sentence:** You two share one face. Smile for the photo, whatever it feels.

**Meaning:** the polite face that people hold up over what they feel.

**Rule.** One giant face fills the screen, and each player owns one half of it. What the face feels (a boot on the toe, an onion, a feather, a wasp) keeps pulling brows and mouth out of shape. The polite smile exists only while both players pull their own half into place. A camera flashes every eight seconds. When both halves are polite at the flash, the face closes into a white smiling mask with a click; when a half is off, the mask cracks down the middle and the real face bursts through. A small white smiling mask sits on top of the camera for the whole round and shows the wanted face without a word.

**Verb:** pull. In short taps, each player raises or lowers the mouth corner and tilts the brow of their own half, against a face that never keeps still. Player 1 has W A S D, player 2 the arrow keys; on a touch screen a finger drags the mouth corner or the brow.

**Relation:** together, one half each. The skin is shared: a pull on one half moves the other half by a quarter of the distance. A polite face costs effort and looks false as soon as its two halves disagree, so two strangers have to talk to each other to keep one lie alive.

**The 30-second loop:** the feeling kicks the face → both pull it back → three bulbs, flash → the portrait shows how well the two agreed → the next feeling is a different one and pulls another way.

**What a bystander sees and hears in ten seconds:** a head as tall as the screen, one half orange, one half cobalt, grimacing like rubber. Two people shout "up, up, your eyebrow!" at each other. Three beeps, a flash, and a frozen portrait of a face that is half polite and half howling.

**The first thirty seconds**

| Second | What happens | What it teaches |
|---|---|---|
| 0–4 | The face sleeps, mouth slack. Pictures of W A S D sit beside the orange cheek, pictures of the arrow keys beside the cobalt cheek. The first key wakes that half, and its mouth corner jumps with a rubbery squeak. | Which half is mine, and what my keys move |
| 4–9 | The camera slides in with the white mask on top. A dotted outline of the polite smile lies over the face. Each half that matches hums a clear note; two matching halves make a clean chord. | The goal, and that both halves are needed |
| 9–12 | Bulbs one, two, three, flash. Nothing disturbs this photo. The face closes into the white mask, in a gold frame. | What success looks like |
| 12–20 | A boot comes up from the lower edge and stamps on the toe. The face howls, brows and mouth jump. The players pull it back; second flash. | The feeling pulls, we pull back |
| 20–28 | An onion rolls in, the eyes run. The bulbs count. Between bulb three and the flash a sneeze scatters all four features. The third portrait is a disaster, frozen on the screen for 1.5 seconds. | The joke of the game |
| 28–30 | The portrait flies to the wall and gets a crooked frame. The next feeling is already coming. | Six portraits are being collected |

**The moment strangers laugh at:** the third portrait. Photos three and five always carry a sneeze 0.8 seconds before the flash. A sneeze moves each feature by 1.0; a held key brings back 0.8 per second after the feeling's own pull is taken off, so at least a third of the damage is still in the picture, well outside the polite zone of plus or minus 0.15. The screen freezes on that face in silence, and the players laugh at a face that they made themselves. The round ends with all six portraits on one wall.

**Round:** 60 seconds: 4 seconds to wake up, six photos of 8 seconds, 8 seconds in front of the wall of portraits.

**Must (first playable)**

1. One large face from plain shapes with four moving features (two mouth corners, two brows), read from W A S D, the arrow keys and one finger per touch half.
2. The pull against the feeling: drift, kick, polite zone and shared skin, as pure functions with unit tests.
3. The camera: three bulbs, flash, a freeze of 1.5 seconds, white mask or crack.
4. Three feelings (boot, onion, feather) and the late sneeze in photos three and five.
5. The wall of six portraits with a result, and restart with one key.

**From the starter.** Replaced: the player sprites, motes, shades and dash in `src/scenes/play-scene.js`, the score rules in `src/rules.js`, the shapes in `src/art.js`. Kept: the scene chain title, play, pause, over; `DUO_KEYS`; the two touch halves; the clock; sound start and mute; three languages; reduced motion.

**The one strength:** look. The one face is the only thing drawn with care: a thick black outline, two clashing flat colours and a seam down the middle that breaks it like a cubist portrait. Boot, onion and camera stay plain black shapes. The wall of six portraits at the end is a picture that visitors take a photo of.

**Risk and cheapest test.** It gets dull if holding two keys is enough, unclear if a newcomer does not find their half, and too large if every feeling needs its own animation, so a feeling is one plain shape and four numbers. One-hour test: a circle, two brow lines, two mouth corners, one kick, one flash; two people play six flashes. It is supported when they speak to each other before the third flash and laugh at a portrait. It is falsified when two pairs out of two play in silence. Nearest game of 2026 by its description: Keep Smiling, where players scan packages and drag up a smile on a face to calm their anger; here two people own the halves of one face and the photo is the test.

**Storyboard**

- Second 0: One head fills the screen on flat acid green. Left half orange, right half cobalt, thick black outline. Eyes shut, mouth slack. Bottom centre: a black camera with a small white smiling mask on top. Keycap pictures beside each cheek.
- Second 10: Same head, eyes open. The orange mouth corner is high, the cobalt corner low, so the black mouth runs diagonally. A dotted white smile lies over the face. Two of three camera bulbs glow yellow.
- The moment: A crooked gold frame holds the frozen face. Left half: white porcelain with a neat smile. Right half: cobalt, mouth wide open, tongue out, brow upright, white tears. A jagged black crack runs down the middle.

**Product questions, as hypotheses**

- Why would someone play it? To see what terrible face the two of them make next, and to get one perfect photo.
- Why this over the alternatives? The joke comes from the pair's own hands, so it is a new face in every round, and four keys each are enough.
- What distinctive experience does it offer? Two strangers negotiate one facial expression against the clock and leave with six portraits of the attempt.

**For the owner's hands:** in the grey box, do you talk to the person beside you before the third flash?

## 2026-2: Barefaced

**The sentence:** Cake fight: your mask stops cake, but you must lift it to throw.

**Meaning:** the mask as protection that takes away sight and breath, drawn as the clipping mask of graphics: the wearer sees the world through two holes.

**Rule.** Each half of the screen is what one player sees, and what they see is the other player's face. With the mask down, that half is black except for two small eye holes, and cake bounces off with a wooden knock. Holding the one key lifts the mask: the whole rival comes into view, a cake grows in the player's own glove, and the player's face is bare. Letting go throws the cake and shuts the mask. Seeing, throwing and being exposed are one act. The air inside lasts three seconds; then the eye holes fog over and the mask pops open with a gasp. A half that is lit tells everybody that its owner is bare, so a player in hiding knows that a cake is coming, and only the thrower knows when.

**Verb:** hold and let go, with one key each. Player 1 has Space, player 2 Enter; on a touch screen each player holds their own half.

**Relation:** against each other. The mask stands between the two: a hidden player is safe and harmless, and a player who wants to hit has to show a face. Both pay the same price, side by side, with the rival's real face half a metre away.

**The 30-second loop:** wait behind the holes, listen → lift, see, wind up → let go and shut → knock on wood or cream over half the screen → the air runs low, so the next lift comes soon.

**What a bystander sees and hears in ten seconds:** two black halves, each with two wobbling eye holes. One half pops open on a solemn face as tall as the screen, a whistle rises while a cake grows, and SPLAT: half the screen is white cream that slides down. One player groans, the other cheers.

**The first thirty seconds**

| Second | What happens | What it teaches |
|---|---|---|
| 0–3 | Both halves black, breath rushes inside the masks, the eye holes wander over a hand, an ear, a bit of cake. Below each half a gloved finger presses a picture of Space or Enter, over and over. | One key, and I can hardly see |
| 3–6 | The first hold: pop, the half opens on the rival's grave mask, the own glove rises from the lower edge and its cake grows with a rising whistle. Letting go: the cake flies off, the mask shuts. It meets wood: knock. | Hold to see, let go to throw, masks stop cake |
| 6–12 | Both try. A hold shorter than half a second drops the cake on the thrower's own shoes with a flat plop. | A cake needs time, and time means a bare face |
| 12–16 | A cake meets a bare face. SPLAT: the victim's half is white, and on the thrower's half the victim blinks through cream. A candle lights on the middle column. | The goal and the score |
| 16–20 | Someone hides for three seconds. The holes fog over, a gasp, the mask pops open by itself. | Hiding has an end |
| 20–30 | The first stand-off: both halves open, both cakes growing, two solemn faces staring. | The duel |

**The moment strangers shout at:** the stand-off. Both masks are up, both whistles rise, and the player who lets go gives away the moment. The mask needs 0.15 seconds to shut and a full cake flies 0.35 seconds, so a rival who waits to see it coming is often too late, and half the screen turns white. The mechanism: the air runs out after three seconds, so nobody can hide for longer. In an agent model (five simple ways to play, 200 rounds for each pairing, assumed reactions of 0.25 to 0.45 seconds) each pairing with at least one thrower gives more than five hits a minute on average, and no round goes without one. Two people who both only hide give none.

**Round:** 60 seconds. A cake is worth one to three candles by its size.

**Must (first playable)**

1. Two halves of one screen, each showing the rival, with a mask of two eye holes that shuts over a half.
2. One key per player (Space, Enter, or a touch half): holding lifts the mask and grows the cake, letting go throws and shuts.
3. Air: three seconds, fog, and a gasp that leaves the face bare for 0.9 seconds.
4. Hits: three sizes of cake, the knock on wood, the plop, and cream over the victim's half for 1.8 seconds.
5. A round of 60 seconds with candles as the score, the result, and restart with one key.

**From the starter.** Replaced: steering, motes and shades in `src/scenes/play-scene.js`, the rules in `src/rules.js`, the shapes in `src/art.js`. Kept: the dash keys Space and Enter, now read as held keys; the two touch halves; the clock and round length; the scene chain; sound start and mute; three languages; reduced motion.

**The one strength:** design. One key per person, and the choice behind it is the theme. What carries it is ceremony: two grave nobles, bone-white masks, flat crimson and teal, a slow formal bow at the start, and cake.

**Risk and cheapest test.** The unclear part is ownership: a newcomer may take the portrait on their own side for their own character. The glove in the player's own colour, the cake flying away from the viewer and the background in the player's colour have to answer that. Test of 30 minutes: a still picture of second 10 on the laptop, two people sit down, and each is asked "Whose face is that?" It is falsified when one of two answers "mine". It gets dull if one way of playing always wins; in the agent model the player who watches and reacts beats the fast tapper by about 70 to 3, so patience pays, and the real reaction times of people decide the cake's speed. Nearest game of 2026 by its description: Hide or Slap, where both players choose slap, mask or taunt; here the choice is one held key in real time, and the mask blinds its wearer.

**Storyboard**

- Second 0: Two black halves, a column of gold candles between them. Each half has two round holes. Left holes show a strip of teal hand and cake; right holes show a crimson ear. Keycaps Space and Enter below.
- Second 10: Left half open, flat crimson: a teal figure behind a grave bone-white mask fills it. At the bottom edge a crimson glove raises a cake as wide as the mask. Right half stays black with two holes.
- The moment: Left half covered in thick white cream sliding down in broad drips. Right half open, flat teal: a crimson face wears the cake, two round eyes blinking, a cherry on the nose. One more gold candle is lit.

**Product questions, as hypotheses**

- Why would someone play it? To put a cake in the face of the person sitting next to them, and to get even straight away.
- Why this over the alternatives? One key each, no practice, and a stranger can win the first round by reading a person.
- What distinctive experience does it offer? The player feels a mask from the inside: safe, stuffy and blind, and has to give up all three to act.

**For the owner's hands:** in the grey box, do you hold your breath while your mask is down?

## 2026-3: Wrong End

**The sentence:** The sheep wears a mask on its bottom; the wolf must guess which end to bite.

**Meaning:** the false face: a mask worn where no face is, so that the bite goes to the wrong place.

**Rule.** The sheep has the same face at both ends: one is real, one is a mask on its bottom. It walks both ways equally well, and each tap flips it end for end. Only the real mouth eats grass. A bite on the masked end tears the mask off and shows a pink bottom. A bite on the real end earns a headbutt that sends the wolf off the screen. The wolf reads the truth from what the body does, and the sheep has to eat without giving itself away.

**Verb:** wolf: run behind the sheep and leap. Sheep: walk and flip. Player 1 has A, D and Space, player 2 the left and right arrow and Enter; on a touch screen a held finger moves and a quick tap leaps or flips. After one turn the animals change owners and the keys stay.

**Relation:** unequal roles, exchanged at half time. One player wears the mask and the other has to see through it, so within 90 seconds each stranger has lied to the other and has been lied to. The people behind them become players too: they count the flips aloud and shout which end is real, as they would around a cup-and-ball trick.

**The 30-second loop:** the sheep whirls → stops beside grass and eats → the wolf decides and leaps → rip or bonk → a new mask, a new whirl.

**What a bystander sees and hears in ten seconds:** a fat white sheep with a face at both ends spins like a coin in a cloud of wool. A red wolf leaps, BONK, and sails off the top of the screen. Somebody shouts "Left! The left one!"

**The first thirty seconds**

| Second | What happens | What it teaches |
|---|---|---|
| 0–5 | A sheep eats in a meadow. A red tail moves in the high grass. The sheep stares at it, pulls a mask of its own face out of its wool and snaps it over its bottom: twang. | One end is a mask, and at this moment both players know which |
| 5–8 | Pictures of A, D and Space sit above the wolf, pictures of the arrows and Enter above the sheep. Each picture goes away when its key is pressed. | Who I am and what my keys do |
| 8–12 | The sheep stops beside a tuft. Munch: the grass gets shorter at the real mouth. The wolf leaps at the masked end: rip, a pink bottom, an outraged bleat. The mask goes to the wolf's edge of the screen. | What the wolf wants, and that eating gives the sheep away |
| 12–16 | The sheep runs off and comes back with a new mask, its flip key pictured above it once more. | A flip hides me |
| 16–24 | The sheep taps Enter many times and whirls in wool dust. The wolf has lost count. | The shell game |
| 24–30 | The wolf leaps. BONK, or rip. | Each guess has a price |

**The moment strangers shout at:** every leap ends in one of two slapstick pictures, rip with a pink bottom or BONK with a flying wolf, and the whole table has made its own guess before it. A sheep that whirls can lose count of its own flips and offer the wolf its bottom with confidence. The mechanism: the turn ends when six tufts are eaten, so the sheep must stop and stand beside grass six times, and each stop invites a leap. In an agent model with an assumed curve for how well people follow flips (20,000 turns per setting), fewer than one turn in a thousand with a wolf who guesses goes by without a bite or a headbutt, and headbutts rise from 0.5 to 3.1 a turn when the sheep whirls up to eight flips before it eats.

**Round:** 90 seconds: two turns of at most 40 seconds and a change of animals. The player with more captured masks wins.

**Must (first playable)**

1. One sheep with two equal ends that walks left and right and flips once per tap, 0.12 seconds per flip.
2. One wolf that runs behind the sheep and leaps at the end on its side.
3. Six tufts that get shorter only at the real mouth; a bare meadow ends the turn.
4. The two outcomes with picture and sound: the mask torn off, the headbutt.
5. Two turns with the animals exchanged, captured masks counted at the two screen edges, the result, and restart with one key.

**From the starter.** Replaced: motes, shades, lives and free movement in `src/scenes/play-scene.js`, the score rules in `src/rules.js`, the shapes in `src/art.js`. Kept: the two key sets with their move and action keys, the touch halves, the clock, the scene chain, particles for the wool, sound start and mute, three languages, reduced motion.

**The one strength:** use of the theme. The mask sits on a bottom, and the whole duel asks which face is real. What carries it is one carefully drawn sheep face used twice, a mustard sky, black shapes, and one red that belongs to the wolf alone.

**Risk and cheapest test.** It gets dull if the wolf follows every flip, and equally dull if nobody can follow any. Test of ten minutes with no code: a marker pen that looks the same at both ends, with a dot under one cap; one person twirls it, the other points, twenty times. 13 to 18 right answers out of twenty support the idea (a blind guesser reaches 13 in about one test out of eight). 12 or fewer means that nobody can follow, 19 or 20 that everybody can, and both falsify it at that speed; the speed of a flip is the one number to change. It gets too large if the animals need drawn walk cycles, so the bodies are ovals on sticks that bounce. The keyword and web searches found no game with a mask on the wrong end.

**Storyboard**

- Second 0: Flat mustard sky, black hill. Centre: a wide white oval sheep on four black sticks, black face at its left end. Six tall black tufts along the hill. Far right: a red triangle tail above the grass.
- Second 10: The sheep carries the same black face at both ends, a thin elastic line across the right one. Its left mouth stands over a half-eaten tuft. A red wolf crouches at the right, teeth as white triangles.
- The moment: Red wolf upside down at the top right corner, white stars round it. Sheep in the centre, right face grinning, one leg raised; the left face dangles on its elastic. Captured masks line both screen edges.

**Product questions, as hypotheses**

- Why would someone play it? The sentence is funny, and they want to know whether they can be fooled by a sheep's bottom.
- Why this over the alternatives? Everybody knows the cup-and-ball trick, so the rule needs no explanation, and the watchers play along.
- What distinctive experience does it offer? Lying with the whole body of a sheep, and being caught at it in front of a crowd.

**For the owner's hands:** as the sheep, do you ever lose track of your own head, and do you laugh when it happens?

## Recommendation

**Half a Smile Each.** I expect it to do best at a booth for four reasons. The laugh is made by the players' own hands and is built into photos three and five of every round. One face as tall as the screen reads from two metres. The wall of six portraits gives a visitor something to photograph and show to others. The white mask appears at every success, so a player can name the theme with no hint. Its one-hour test also answers the open question early: whether two strangers start talking. The owner picks.

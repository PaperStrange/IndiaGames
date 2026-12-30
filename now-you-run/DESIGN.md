1. **The feeling is payback.** It comes within the first 3.1 seconds of the clock in 9 of 10 rounds of the model, at the moment when the one who runs steps on a picture and turns round. A watcher sees it by one sign: the blue star leaves one animal and stands around the other.
2. **The best plan is "just run and eat cheese", and it is beaten by "step on every picture and hunt"**, 55 : 42 in 600 rounds of the model, a lead of 13 points. "Step on every picture and hunt" is beaten by the guard of the picture that the other one needs, 56 : 41, and the guard by "just run and eat", 53 : 43. The three animals are equally hard to catch: 3.2 to 4.0 seconds of chase for one catch. The tables stand in [`BALANCE.md`](BALANCE.md).
3. **Three numbers may be changed while guests are there.** Each is one line of `SECOND_VERSIONS` in `src/tuning.js`, the address switch `?change=<name>` turns it on, and `BALANCE.md` holds its table: `tired-paws` (the pounce rests for 2.2 seconds), `slow-hunter` (the hunter runs at 340), `cheese-heap` (six pieces of cheese, each back after 6 seconds).

# Now YOU Run!

A chase for two people at one keyboard. The written design comes from the shared direction of the genre demos (`docs/genre-demos-2026-12-29/BRIEFS.md` on branch `checkpoint/genre-demos-direction-2026-12-29`). Every sentence here on how something is felt or understood is a hypothesis until people have played.

## Brief

- Who plays: two people at one device, with keys alone. A tap starts, pauses and restarts.
- The verb: run, and pounce.
- The distinctive experience: the one who hunts you is one step on a picture away from being hunted by you.
- The rule in one sentence: the elephant fears the mouse, the mouse fears the cat and the cat fears the elephant. Step on a picture to become that animal, and catch the one who fears you.
- The goal line, on the screen in every round: a catch gives 3, a piece of cheese gives 1, most points win.
- The strength that visitors should remember: open, named by the owner.

## The rules in numbers

All values stand in `src/tuning.js`.

- A round lasts at most 60 seconds: 2 seconds for its name, then 57 seconds of clock and the pause after it.
- **The mouse catches the elephant, the cat catches the mouse, the elephant catches the cat.** Two equal animals pass each other.
- **Only the one who runs eats.** The hunter cannot eat. When both are the same animal, nobody hunts and both eat.
- Two cats, one elephant and one mouse lie on the floor as pictures, mirrored left and right, so both seats are equal. The cats lie at (310, 560) and (970, 560), the elephant at (640, 250) and the mouse at (640, 500).
- Each animal has its own pace, `huntChange` and `fleeChange` of `player`: the mouse runs away 20 slower and hunts 5 slower, the elephant 10 slower in both, and the cat hunts 10 faster. The hunter is at least as fast as the prey in every pair.
- A piece of cheese comes back after 3.5 seconds.
- A catch gives 3. The animals stand still for 0.5 seconds, both go home, and the one who was caught hunts next with a new pair of animals chosen by chance.
- A pounce is a leap of 145 world pixels in 0.16 seconds, and the key rests for 1.6 seconds.

## A sitting of many rounds

- Every third round is "Cheese Party": more cheese that comes back sooner. "Just run and eat" leads every listed plan in it, so the best plan of the rounds before it leads no longer.
- The result screen and the title count the rounds that each side has won, and the ties. The count lives until the page closes, N starts it from 0, and T goes to the title.
- The one who lost hunts first in the next round, and the result screen says so. In the 2 seconds before the next round can start, the pounce key of the loser makes the loser's animal hop.
- One person can play against the computer, which follows the plan "step on every picture and hunt" and sees the other animal 0.3 seconds late. This seat passes no gate of an entry.

## Who hunts, seen at every moment

Three signs carry everything:

1. **The blue star hunts.** The animal inside the star is the hunter, and its long tooth points at the prey. No star around an animal: nobody hunts.
2. **Drops of fright fly off the one who runs**, on the side that faces away from the hunter.
3. **Your colour is good for you, the other colour is good for the other one.** Player 1 is black, player 2 is white. This holds for the picture in the star and for the cheese.

So in a hunt everything lit on the floor has the colour of the one who runs, and the hunter has one target: the other animal.

### The ink

One ink joins the four of Slant: `hunt`, `#0b62d6`. By the WCAG formula its contrast is 3.88 against yellow, 3.50 against amber, 3.48 against black and 5.63 against white. It serves the star, on the animal, on the floor and in `circle-row`. The star has a rim that lies inside the given radius: 5 black, then 4 white, then the ink.

### The star around the hunter

| Texture | Drawing, in world pixels from the centre |
|---|---|
| `star-hunter` | 12 teeth, inner radius 72, outer radius 100, ink `hunt`. One tooth is longer: 148 from the centre, 52 wide at its foot |

- There is one image. `drawRound` places it on the animal of `hunterIndex`, from the first frame of the round's name to the end of the round, and hides it when `hunterIndex` is `null`.
- It turns so that the long tooth points at the other animal, with reduced motion too, because the direction is information.
- When the hunter changes, the star stands around the new hunter on the same frame, at scale 1.3, and shrinks to 1 in 0.16 seconds. With reduced motion it stands at 1 at once.
- The slabs keep their inks and their widths of 3.2 (hunter), 0.3 (runner) and 0.8 (equal animals).
- The words "CATCH!", "RUN!" and "EAT!" stay as a second voice, 124 pixels from the centre of the animal. They stand below an animal whose y is less than 300.

### The drops of the one who runs

| Texture | Drawing, in world pixels from the centre |
|---|---|
| `runner-drops` | 220 by 220. Three drops, white with a black edge of 4, each about 20 wide and 32 long, on the side +x at the angles -32, 0 and 32 degrees. Each drop lies between 66 and 100 from the centre, its round end outwards and its tip towards the animal |

- There is one image. `drawHunt` places it on the animal that is hunted and turns it so that the drops fly away from the hunter. It hides when nobody hunts.
- At the edge of the field `placeDrops` in `src/runner-drops.js` moves them inwards until the middle drop is on the screen, and they lie on the animal there.
- White with a black edge is seen on yellow, on amber, on the black slab and beside both players. The drops carry no colour of the hunt.

### The picture that turns the chase

`turningAnimal(round)` in `src/rules.js` names the animal whose picture is lit. The other pictures are plain.

| State | Lit picture | What stands on it | What a step does |
|---|---|---|---|
| Player 1 hunts | `turningAnimal` | star, an empty disc, and that animal as **player 2** looks, white | player 2 hunts, whoever steps on it |
| Player 2 hunts | `turningAnimal` | star, an empty disc, and that animal as **player 1** looks, black | player 1 hunts, whoever steps on it |
| Equal animals | `turningAnimal` | star, and the plain animal | the first one there hunts |

| Now | Lit picture |
|---|---|
| Mouse hunts elephant, or two mice | cat (both cats are lit) |
| Cat hunts mouse, or two cats | elephant |
| Elephant hunts cat, or two elephants | mouse |

| Texture | Drawing, in world pixels from the centre |
|---|---|
| `pad-mouse`, `pad-cat`, `pad-elephant` | disc of radius 46 in `amber` with a black edge of 3; the animal at scale 0.66 in `amber` with a black outline of 4 and black eyes |
| `pad-empty` | a disc of the same size without an animal, with a black edge of 6 |
| `star-pad` | 12 equal teeth, inner radius 58, outer radius 80, ink `hunt`, the same rim, no long tooth |

- In a hunt the lit picture is `star-pad`, then `pad-empty`, then `PLAYER_LOOKS[runner][animal].normal` at scale 0.66. The disc makes it a button on the floor: only a hunter stands on full blue. With equal animals it is `star-pad` with the plain disc on it.
- `star-pad` breathes between scale 1 and 1.12 in 0.42 seconds each way, and the animal on it stands still. With reduced motion both stand still.
- The lit picture changes on the same frame as the star around the hunter.

### Cheese shows who may eat it

The shape is the wedge of 52 by 52 with three holes. All pieces change on the frame on which the star moves.

| Texture | When | Inks |
|---|---|---|
| `cheese-one` | player 2 hunts | black, white edge of 4, yellow holes: the black animal eats |
| `cheese-two` | player 1 hunts | white, black edge of 4, black holes: the white animal eats |
| `cheese-both` | equal animals | left half as `cheese-one`, right half as `cheese-two`: both eat |

### Who is ahead, and who wins

- **In the round a bar below the clock shows who is ahead.** It is 300 wide and 24 high: black from the left for player 1, white from the right for player 2. The border stands in the middle at a tie and moves 10 pixels for each point of the lead, 130 at most, so the animal that is ahead owns the longer part. A mark shows the middle. `crown` at scale 0.5 stands beside the score of the player who is ahead, on the side of the clock, from the first point of the lead on, and it hides at a tie. The two scores and the clock stand above it and the goal line below it.
- **The result screen** shows the winner as a mouse at scale 1.7 under the crown, and the loser as an elephant at scale 1, each on the side of the player at the places of `OVER_ANIMAL_PLACES`. `crown` is 72 by 56, white with a black edge of 5, centred over the winner at y 398. A tie shows two mice at scale 1.4 and no crown.

### The circle of the three animals

`circle-row` is one picture of 640 by 116: three black plates with a white edge, one for each hunt. Each plate repeats the signs of the round at 0.46: on the left the hunter in `star-hunter`, whose tooth points at the prey, on the right the prey on a white disc of radius 30 with `runner-drops` behind it. The pairs are mouse and elephant, cat and mouse, elephant and cat. The animals have the amber fill and the black outline of the plain pictures, because they belong to neither player.

| Screen | Place of `circle-row` | Words |
|---|---|---|
| The 2 seconds of a usual round's name | (640, 412), scale 0.9, in front of the pictures on the floor | the name at y 308; the row takes the place of the line of text |
| The 2 seconds of Cheese Party | none | the name at y 308 and its line at y 412 |
| Pause | (640, 250), scale 0.8 | the line of the three animals at y 333, then the word "Paused" |
| Title | (640, 160), scale 0.6 | the name of the game at y 65; the two lines of `tagline` at y 246 |

The two lines on the title name what is new: **"New: the one in the blue star hunts." and "The mouse runs slower."** / 「NEW: 青い星の中にいるほうが追いかける。」「ネズミは前より遅い。」 / “新：在蓝星里的一方追。”“老鼠跑得比以前慢。” Both builds show the row and the lines, because newcomers open the file and nobody explains. The Japanese and the Chinese text are agent drafts.

In the build that keeps a log, the pause screen and the result screen name the key 0 that saves it.

### Layer order in a round, from the back

1. Ground, stripes, slabs, white burst.
2. The goal line.
3. The plain pictures.
4. `star-hunter`.
5. `star-pad`, then the lit picture.
6. Cheese.
7. The animals, then `runner-drops`, then the mark `refused`.
8. The words over the animals.
9. Clock, scores, the crown of the lead, the lines at the bottom, each with its player's present animal; in the first 2 seconds the row of animals and the name.

### Three checks

1. **The signs tell the truth.** For all 9 pairs of animals a test lets each player step on the lit picture through `step`: in the 6 hunts the one who ran hunts afterwards, whoever stepped; in the 3 equal pairs the one who stepped hunts. In a round between two bots, on every frame, the place of `star-hunter`, the lit picture, its animal and every piece of cheese agree with `hunterIndex` and `turningAnimal` of that frame: 0 frames differ.
2. **The signs are seen.** `hunt` reaches 3.0 or more against the four inks of Slant. With the hunter in open ground at least 4,000 pixels of the ink are visible around it.
3. **The signs hold without colour and without words.** A newcomer sees 6 pictures of a round in grey with the words hidden, 2 seconds each: two hunts of player 1, two of player 2, two of equal animals. The newcomer names who hunts, or that nobody does, and points at the picture that helps the black animal, or says that there is none. The aim is 5 of 6 for each question. This check belongs to people; a program prepares the pictures.

## What the screen teaches

- The opening of a usual round asks "Who runs from whom?" and answers it with the row of the three animals. The row also stands on the title and on the pause screen.
- The line at the bottom fits the role of its player. The one who runs reads "step on the floor star to hunt" (「床の星を踏んで追いかける」, “踩地上的星，反过来追”), so the words name the star on the floor and the star around the hunter apart. The hunter reads "run into the other one". Each line leaves once its player has done it, and "pounce, a long leap" comes last, for both roles, because the leap catches and escapes.
- A hunter who runs over the picture in the star gives the hunt away. This is a rule of the game, and the picture shows the other player's colour: the hunter has to go round it, and a plan that does so wins more rounds.
- The round pauses when the window loses the keyboard. On the result screen a hand that presses all the time stays there, and the next round starts with a press after half a second of rest.

## The two quiet spots

- **Two people who only run and eat** still meet 6.1 catches in a round, because a catch makes the caught one the hunter.
- **Two people who both make peace** by stepping on the same picture get 2.4 catches in a round. This plan loses 1 : 99 to "just run and eat", and it stays in the game under this name.

## Scope

In the order of building:

1. Must: the chase, its sound, start, pause, end, restart; the star around the hunter; the lit picture and the plain pictures.
2. Must: the cheese in the colour of the one who eats.
3. Should: the row of the three animals on the title, in the round's name and on the pause screen, and the line "New: ...".
4. Should: the changed round in round three, the count board across the sitting.
5. Could: the winner's size and the crown on the result screen; a seat for the computer on the title.
6. Cut first: the crown, then the seat for the computer.

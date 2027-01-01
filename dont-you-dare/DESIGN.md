# Don't You Dare!

1. **Feeling: caught.** It comes at about second 5, when the first cup rocks and the butler is still on his way. The sign for a watcher: one player calls "No, no, no!" at the other.
2. **The cat's best plan is "make everything wobble". The butler's best plan is "stay by her and put back what wobbles".** When the two meet, the cat wins 46%.
3. **Three numbers of a second version** (two beginners: the cat wins 50%): `goalBroken` 12 to 11 gives her 58%, `goalBroken` 12 to 13 gives her 39%, `fallingSeconds` 0.8 to 1.0 gives her 43%. The address of the page switches them on: `?change=goal11`, `?change=goal13`, `?change=falling1`.

Every sentence here on fun, laughter or understanding is a hypothesis, the first line included. Every figure on plans comes from bots that play the rules of the game: `npm run balance`, output in `model/TABLES.md`, 400 rounds a cell. No person has played yet.

## Brief

- **The rule in one sentence.** The cat shoves china off the shelf, the butler saves it, and the cat wins if she fills twelve marks before the clock runs out.
- **Who plays.** Two at one keyboard, or one against the computer in either role. The two change roles after every round.
- **The verb.** Cat: run and hold to push. Butler: run, stand under, hold to steady.
- **The loop.** The paw goes to a cup, the cup rocks or drops, the butler runs, and it lands on his tray or in pieces. The next cup already stands within the cat's reach.
- **Why play, why this one, what is distinctive.** To annoy a friend on purpose; the two hands do different things; the crime happens in slow motion while the other one watches it.

## Goal lines

- Cat: "Break 12!" A row of 12 cup outlines; each break fills the next one with shards.
- Butler: "Outlast the clock!" The clock, with the butler's face at its end. When it runs out, he has won.

Both lines stand on the screen at the start of a round, with the number of that round, and on the result for the round that comes next. The clock starts after 3 seconds in which the name of the round and both lines stand on the screen. The last mark ends the round for the cat; the end of the clock ends it for the butler. There is no draw. The result screen shows the count of the sitting for each player, and each win carries the sign of the role in which it was won.

**The last ten seconds.** Every break fills two marks. A notice says so when they begin, the sign "×2" stands beside the marks until the end, and each break then reads "SMASH! ×2".

## What a guest sees

- **The title.** The cat lies on the shelf with one paw on a cup and looks at the player. She covers 23.5% of the picture, the name 9.2%. Her eyes are the strongest contrast of her face. Below her stand the two seats with the role and the keys of each player as key caps, the choice of one or two players with its keys 1 and 2, and the line that starts the game. When one of two players has pressed and the other has not, that line tells after 0.7 seconds how a person alone goes on. Beside the name stand 11 words.
- **Faces stay free.** No text meets a face, nothing covers the cat's mouth, and nothing covers a fifth of a figure, a sign or another text for longer than a second. The words of an event stand below the shelf, in the gap that the piece has left and above the butler's head, so he can run anywhere without meeting them. The tag of each player goes with the figure, and the notice of the last ten seconds leaves the cat free.
- **Every sign has its own room.** The words of an event are fitted to the width of their place on the shelf, from their measured width in each language, so two neighbouring events never share a pixel. The mark of a press without effect lies at the cat's feet, above those words. "GO!" rises up to the clock and stops below it.
- **The clock ends the round cleanly.** Within 0.15 seconds every piece in the air leaves the picture, every rocking piece stands still and its "!" is gone. Then the winner's sign appears, and the winner's face is free from there to the result.
- **A catch and a miss look different.** A piece that the tray cannot reach swings clear of the butler, his gloves and his tray, and the shards lie where it lands. A falling piece is drawn in front of the butler from its first step; a piece on the cushion lies behind him, as the cushion does. A caught piece slides onto the tray, and the butler tosses it back to the shelf with a kick of the tray. While he steadies a piece with one hand, the other hand holds the tray.
- **The faces tell the round.** The butler is calm, alarmed while china rocks unheld, falls or has just smashed, and proud after a save. The cat looks at the butler's side; at the end she is glad or she sulks.
- **The result.** The winner stands large on the floor and the other one small, with the shards or the whole teapot beside the butler. The head of the next role stands beside each player's line. The line for the next round is the largest text below the winner's line, black on lime; it grows and shrinks a little and keeps its colour. The plate for T stands clear of the scalloped edge.
- **No note for the team.** The version, the key that saves the log and the key for new guests stand in `README.md`.

`tests/guest-view-browser.mjs` measures the lines on the title, the texts and the notes in every step of three rounds. `tests/moments-browser.mjs` plays about 145 rounds in each language with the rhythm of a person's keys and measures the marks, the signs, the end on the clock, the lone press at the title and the way on from the result. `tests/browser.mjs` checks that a piece just out of reach shares no pixel with the butler, that a piece he runs out from under comes down clear of his tray, and that no drawing is cut at the edge of its texture.

## Keys

Player 1 walks with A and D and acts with Space; player 2 with Left, Right and Enter. The action is held: the cat pushes the thing at her paw, the butler steadies the rocking thing above him. A person who holds the action with a thing in reach stands still. With nothing in reach the person walks on and a sign says so. The tray catches without a key. `README.md` names the keys for the pause, the sound and the language.

One line at the lower edge tells each player the next thing to try. The cat reads how to push until something rocks, then that she can let a rocking thing go. The butler reads how to put a rocking thing back, then how to catch. Each line goes when its player has done it. Against the computer the butler reads how to catch for the whole round: the computer's cat pushes until the piece falls, so a hand on a rocking thing saves nothing there.

## Numbers of `src/tuning.js`

| Name | Value | Meaning |
|---|---|---|
| `roundSeconds`, `introSeconds` | 56, 3 | The clock, and the name of the round before it |
| `goalBroken` | 12 | Marks that the cat fills |
| `rush.seconds`, `rush.breakValue` | 10, 2 | In the last ten seconds a break fills two marks |
| `shelf.left`, `shelf.gap`, `shelf.count` | 160, 192, 6 | Places of the china |
| `cat.startX`, `cat.speed`, `cat.reach` | 160, 360, 60 | In Soft Landing she starts at 352 |
| `butler.startX`, `butler.speed`, `butler.trayReach` | 544, 340, 88 | He starts below the third thing |
| `push.rockSeconds` | 0.7 | Held this long, the thing rocks |
| `push.fallSeconds` | 1.75 | Held this long, it falls at once |
| `rockingSeconds` | 2.6 | Then it falls by itself |
| `fallingSeconds` | 0.8 | From the shelf to the floor |
| `putBackSeconds` | 1.2 | Held by the butler until it stands |
| `slideBackRate` | 0.25 | Seconds of a push or of a save that are lost in each second after the key is let go |
| `caughtSeconds` | 1 | On the tray, then back in its place |
| `restockSeconds` | 4 | A gap waits this long for a new thing |
| `cushionSlots` | `[]`, in Soft Landing `[5]` | Places above a cushion |

The cat can go on pushing a rocking thing: 1.05 seconds more send it down.

## The states of a piece of china

| State | Drawing | Good for |
|---|---|---|
| `standing` | Upright and still, whole outline | Butler |
| `pushed` | Slides towards the edge under the paw, in step with `pushSeconds`; let go too early, it slides back slowly | Cat |
| `rocking` | Half over the edge, swings from side to side. While the butler holds it, the swing gets smaller | Open: the one who comes first |
| `falling` | In the air, turning, with a shadow on the floor where it lands | Butler while the shadow is in his reach, otherwise the cat |
| `caught` | Upright on the tray, then tossed back to the shelf. On a cushion: lying in the cushion | Butler |
| `empty` | Shards on the floor below a gap in the shelf; the new thing grows in its place at the end of the wait | Cat |

Events for sound and effects: `push`, `rock`, `fall`, `putBack`, `catch`, `cushion`, `break`, `rush`. The rock and the break are the loud ones.

## The changed round: "Soft Landing"

It is round 3, 6, 9 and so on. One fat cushion lies on the floor below the last place, and nothing breaks there. The cat's line reads "Break 10!" with ten outlines, and she starts at the second place. All other numbers stay. The name of the round and the sentence "A cushion! Nothing breaks on it" stand on the screen before the clock starts.

## The plans and the measured limits

Round 1:

| Cat wins, % | Never leaves her side | Puts back what wobbles | Stands in the middle | Stays by her and puts back |
|---|---|---|---|---|
| Pushes the farthest right off | 25 | 66 | 62 | 25 |
| Makes everything wobble | 99 | 51 | 60 | 46 |
| Makes one wobble, strikes elsewhere | 81 | 37 | 50 | 16 |
| Wobbles when he is near, strikes when he is far | 76 | 63 | 62 | 22 |

| Limit | Round 1 | Soft Landing |
|---|---|---|
| The best plan of the cat against the best plan of the butler, 45 to 55% | 45.8% | **43.0%, missed** |
| All 16 pairs of serious plans, 45 to 55% | 52.4% | **55.5%, missed** |
| Two beginners, 40 to 60% | 49.8% | 43.5% |
| A break or a save by second 10, 90% or more | 100%; beginners 99.5% | 100%; beginners 99.0% |
| 10 seconds before the end the cat still needs one to three breaks, 60% or more, on average over the plans | 66.0%; beginners 63.5% | **59.8%, missed**; beginners 66.3% |
| The same for the two best plans | 41.3% | 45.5% |
| One key only | The cat wins 0% against every serious plan; a butler who only presses loses every round to them | The cat wins 0 to 3%; the butler loses every round to them |
| Three things or more stand or rock | 99.8% of the time | 99.9% |

With 400 rounds a cell, the figure of one pair is known to about 5 points and the average of the 16 pairs to about 1 point. Whether the two roles of Soft Landing are equal is therefore open.

"Open" counts every round in which three breaks are still enough. From the last ten seconds of such a round the cat wins 61% in round 1 and 54% in Soft Landing. In the check of the `game-master` 12% of rounds are already won before the last ten seconds, and in 42% the cat wins inside them. A cat who saves her pushes for the last ten seconds wins 37%, so waiting does not pay.

The bots see the rival and distant china 0.3 seconds late, misread the rival's place by up to 60, press and release up to 0.25 seconds late, and choose a wrong thing in 25% of cases. The last two errors vary by up to 80% from round to round. Beginners: 0.55 seconds, 140, 0.6 seconds, 40%, and the cat lets go too early in 30% of her pushes. The beginner in Soft Landing pushes the nearest thing, cushion or not.

## The seat for the computer

Both seats use the beginner of `src/bots.js`. The easy cat pushes the nearest thing and often lets go too early. The easy butler goes to the nearest rocking thing. Against a beginner each seat wins about half. Over the four serious plans a competent butler beats the easy cat in 91% of rounds, and a competent cat beats the easy butler in 79%.

## Scope

- **Must:** one round with both roles, the six states, both goal lines, the change of roles, the result with the count of the sitting, restart.
- **Should:** Soft Landing, the double count of the last ten seconds, the seat for the computer in each role, the sounds of rock, catch and break.

All of it is built.

## The largest risk

In round two the new butler stands under the cat, and the new cat gives up before she finds "make everything wobble". The bots say that this answer wins 99% against a butler who only follows; whether a person finds it within a round is open. The second risk is the quiet ending: in 34% of rounds of the model the last ten seconds begin with a winner or with the cat more than three breaks away.

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`; the owner writes each result. Gates 1 to 6: not tested.

## Iteration speed

`npm run balance` takes about three minutes for 400 rounds a cell; `node model/tables.mjs 60` gives a first reading. `npm run check:quick` runs after every change. Changes asked for by people: open until the first evening with people.

## Lessons

Open until the first evening with people.

## Credits and tools

People: PaperStrange (owner). AI tools: Claude, for the design, the model and the code. Third-party assets: none. Libraries: Phaser, Tone.js, i18next, Vite (versions in `package.json`).

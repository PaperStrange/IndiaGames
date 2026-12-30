# Don't You Dare!

1. **Feeling: caught.** It comes at about second 5, when the first cup rocks and the butler is still on his way. The sign for a watcher: one player calls "No, no, no!" at the other.
2. **The cat's best plan is "always push the one farthest from him", and it is beaten by "never leave the cat's side"** (the butler wins 85%). **The butler's best plan is "put back whatever wobbles", and it is beaten by "shove one right off, far away"** (the cat wins 68%).
3. **Three numbers of a second version** (the cat wins 47.5% today): `goalBroken` 10 to 9 gives the cat 58.7%; `putBackSeconds` 0.8 to 0.6 gives her 38.6%; `fallingSeconds` 0.8 to 1.0 gives her 42.8%.

Every sentence here on fun, laughter or understanding is a hypothesis, the first line included. Every figure on plans comes from bots: `node model/tables.mjs 400`, output in `model/TABLES.md`, 400 rounds a cell. No person has played yet.

## Brief

- **The rule in one sentence.** The cat shoves china off the shelf, the butler saves it, and the cat wins if she breaks ten before the clock runs out.
- **Who plays.** Two at one keyboard, or one against the computer in either role. The two change roles after every round.
- **The verb.** Cat: run and hold to push. Butler: run, stand under, hold to steady.
- **The loop.** The paw goes to a cup, the cup rocks or drops, the butler runs, and it lands on his tray or in pieces. The next cup already stands within the cat's reach.
- **What a watcher sees in ten seconds.** A crooked shelf with six things, a cat with her paw on one, and a butler with a tray running along the floor.
- **Why play, why this one, what is distinctive.** To annoy a friend on purpose; the two hands do different things; the crime happens in slow motion while the other one watches it.
- **The one strength to remember.** For the owner to name.

## Goal lines

| Role | Line on the screen | Drawing |
|---|---|---|
| Cat | "Break 10!" | A row of 10 cup outlines. Each break fills the next one with shards. |
| Butler | "Don't let her!" | The clock, with the butler's face at its end. When it is empty, he has won. |

The clock starts after 3 seconds in which the name of the round and both lines stand on the screen. The tenth break ends the round for the cat; the end of the clock ends it for the butler. There is no draw. The result screen shows the count of the sitting for each player, and each win carries a small paw or tray for the role in which it was won.

## Keys

Player 1 walks with A and D and acts with Space; player 2 with Left, Right and Enter. The action is held: the cat pushes the thing at her paw, the butler steadies the rocking thing above him. A person who holds the action with a thing in reach stands still. With nothing in reach the key does nothing and the person walks on. The tray catches without a key.

## Numbers for `tuning.js`

| Name | Value | Meaning |
|---|---|---|
| `roundSeconds` | 57 | The clock |
| `goalBroken` | 10 | Breaks that the cat needs |
| `shelf.left`, `shelf.gap`, `shelf.count` | 160, 192, 6 | Places of the china |
| `cat.startX`, `cat.speed`, `cat.reach` | 160, 360, 60 | |
| `butler.startX`, `butler.speed`, `butler.trayReach` | 640, 440, 88 | He is faster, and she is the one who decides |
| `push.rockSeconds` | 0.9 | Held this long, the thing rocks |
| `push.fallSeconds` | 1.75 | Held this long, it falls at once |
| `rockingSeconds` | 2.6 | Then it falls by itself |
| `fallingSeconds` | 0.8 | From the shelf to the floor |
| `putBackSeconds` | 0.8 | Held by the butler until it stands |
| `caughtSeconds` | 1 | On the tray, then back in its place |
| `restockSeconds` | 4 | A gap waits this long for a new thing |
| `cushionSlots` | `[]`, in the changed round `[0, 5]` | Places above a cushion |
| `threadOffset` | 0 | Distance of the partner on a thread, 0 for no thread |

The cat can go on pushing a rocking thing: 0.85 seconds more send it down.

## The states of a piece of china

| State | Drawing | Good for |
|---|---|---|
| `standing` | Upright and still, whole outline | Butler |
| `pushed` | Slides towards the edge under the paw, in step with `pushSeconds`; released too early, it slides back | Cat |
| `rocking` | Half over the edge, swings from side to side, faster towards the end. While the butler holds it, a glove lies on it and the swing gets smaller | Open: the one who comes first |
| `falling` | In the air, turning, with a shadow on the floor where it lands | Butler while the shadow is in his reach, otherwise the cat |
| `caught` | Upright on the tray at the place where it landed, then back on the shelf. On a cushion: lying in the cushion | Butler |
| `empty` | Shards on the floor below a gap in the shelf; the shards fade, and the outline of the new thing fills up during the wait | Cat |

Events for sound and effects: `rock`, `fall`, `putBack`, `catch`, `cushion`, `break`. The rock and the break are the loud ones. The cat looks at the butler while she pushes.

## The changed round: "Soft Landing"

It is round 3, 6, 9 and so on. Two fat cushions lie on the floor below the first and the last place, and nothing breaks there. The cat's line reads "Break 7!" with seven outlines (`cushionSlots: [0, 5]`, `goalBroken: 7`). All other numbers stay.

- The cat's best plan of round one, the far push, wins 40% here. "Make one wobble, then strike elsewhere" wins 54%, 14 points more.
- The butler's best plan of round one, putting back, holds the cat to 42%. "Stand in the middle" holds her to 29%, 13 points better.

## The plans and the measured limits

| Cat wins, % | Never leaves her side | Puts back what wobbles | Stands in the middle |
|---|---|---|---|
| Pushes the farthest right off | 15 | 68 | 80 |
| Makes everything wobble | 93 | 23 | 36 |
| Makes one wobble, strikes elsewhere | 62 | 20 | 32 |

| Limit | Round 1 | Soft Landing |
|---|---|---|
| The cat's share over the nine pairs, 45 to 55% | 47.5% | 47.3% |
| Two beginners, 40 to 60% | 48.0% | **37.3%, missed** |
| The answer to the cat's best plan, 60% or more | 85.3% | 70.3% |
| The answer to the butler's best plan, 60% or more | 68.0% | **37.0%, missed** |
| One key only | The cat wins 0%; a butler who only presses loses 100% against the three plans | The same |
| A break or a save by second 10, 90% or more | 100%; beginners 99.3% | 99.7%; **beginners 88.8%, missed** |
| No winner yet 10 seconds before the end | 73.9% | 64.5% |
| Open then: the cat is within three breaks, 60% or more | **38.3%, missed** | **28.0%, missed** |
| Three things or more stand or rock | 99.9% of the time | 100% |

The bots see the rival and distant china 0.3 seconds late, misread the rival's place by up to 60, press and release up to 0.25 seconds late, and choose a wrong thing in 25% of cases. The last two errors vary by up to 80% from round to round. Beginners: 0.55 seconds, 140, 0.6 seconds, 40%, and the cat lets go too early in 30% of her pushes.

`goalBroken` 9 has a side effect: a cat who only holds her key then beats a butler who only stands in the middle.

## The seat for the computer

Both seats use the beginner of `model/bots.mjs`. The easy cat pushes the nearest thing and often lets go too early. The easy butler goes to the nearest rocking thing. Against a beginner each seat wins about half (the cat 48.0%). A competent person beats the easy cat in 91% of rounds and the easy butler in 70%.

## Scope

- **Must:** one round with both roles, the six states, both goal lines, the change of roles, the result with the count of the sitting, restart.
- **Should:** Soft Landing, the seat for the computer in each role, the sounds of rock, catch and break.
- **Could:** a second changed round with `threadOffset: 3`, in which a falling thing makes its partner rock (with `goalBroken` 12, `putBackSeconds` 0.5 and `rockingSeconds` 4 the cat wins 50.0%, and 75.0% between beginners).
- **Cut first:** the Could, then different shapes of china, then the sign of the role beside each win.

## The largest risk

A newcomer as the cat taps the key, the cup slides back, and she thinks that the key does nothing. The cup therefore moves from the first moment of the press, and its slide back is slow enough to see. To check by hand: does a new player hold the key by the third push? The second risk is the quiet ending: in 62% of rounds the last ten seconds begin with a winner or with the cat more than three breaks away.

## Gates

The six gates of `docs/ggj-2027/PLAYBOOK.md`; the owner writes each result. Gates 1 to 6: not tested.

## Iteration speed

Brief received to first playable: open.

## Lessons

Open until the first evening with people.

## Credits and tools

People: PaperStrange (owner). AI tools: Claude, for the design, the model and the code. Third-party assets: none. Libraries: Phaser, Tone.js, i18next, Vite (versions in `package.json`).

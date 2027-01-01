# Don't You Dare!: where version 0.1.1 stands

Written by an agent, the lead of the session that made version 0.1.1.

## Now

1. **Playable now:** version 0.1.1, commit `f0a53653` on `dont-you-dare`. Two players at one keyboard or one against the computer, a cat against a butler. The rules and the numbers are those of version 0.1.0.
2. **The file:** `files/dont-you-dare-3-f0a53653.html` on branch `checkpoint/genre-demo-file-dont-you-dare-2026-12-30`, SHA-256 `64b7c01046081822df6f5b35bdc9790eca8d661bff19f705c7486da64f754b4e`, with its line in `files/SHA256SUMS`. It opens from its file address without a network.
3. **Last commit that passed the full check:** `f0a53653`, twice in a row with no agent running, 391 and 385 seconds. The commits after it change records alone.
4. **Running:** nothing.
5. **Game id** `dont-you-dare`, folder `dont-you-dare/`, branch `dont-you-dare`. The version stays 0.1.1 until a file of it has reached a person.

## What the file passed

All of it is automated demo QA. It shows that the build runs and what its screens hold.

- **What a guest sees** (`tests/guest-view-browser.mjs`, in `npm run check`), on both builds with the same checks:

| Check | 0.1.0, `a8c746c1` | 0.1.1, `f0a53653` |
|---|---|---|
| Texts that meet a face | 20 | 0 |
| Things on a fifth of a figure, a sign or a text for longer than a second | 76 | 0 |
| Things on the cat's mouth | 104 | 0 |
| Words beside the name on the title, at most 12 | 55 | 11 |
| The largest figure on the title, and the name | 2.3% and 14.8% | the cat with 23.5% and 9.2% |
| Notes for the team on a screen | 21 | 0 |

- **The short moments of a round** (`tests/moments-browser.mjs`, in `npm run check`), in all three languages, on two files of version 0.1.1 with the same checks. The push key is pressed again after every drop, at least 100 rounds run in each language, and the rounds of the second row end on the clock with a piece in flight:

| Check | File 2, `d94e72b5` | File 3, `f0a53653` |
|---|---|---|
| Round marks on an event sign | 9 | 0 |
| Ends with a piece that stays in the picture or covers the winner's face | 229 | 0 |
| Event signs on each other | 14 | 0 |
| Event signs on the clock | 9 | 0 |
| Ways in which a person alone waits at the title | 6 | 0 |
| Faults of the way on from the result | 12 | 0 |
| Lowest contrast of the line for the next round | 3.36 to 1 | 16.51 to 1 |
| Faults of the butler's line in a round against the computer | 9 | 0 |

- **The route to the end** (`npm run route -- <file>`): one round in each role against the computer, and two rounds with both seats and the change of roles, from the title to the result and back to the title, by real key events, with the network off. 128.9 seconds.
- **Two rounds in real time** against the computer, one in each role, with keys held and pressed again at once. Both ended on the clock; the piece in flight was out of the picture after 9 steps, and the winner's sign came after 11.
- **The last look** by an `art-director` who had drawn nothing of this game and had read no record of its look, motion on, no finding. On this file it looked again at the repaired places, at every stored frame of both rounds in real time, and at eight of the thirteen points. The name, our own notes, the brightness, the place beside the other titles and the sweeps of contacts and movements are carried over from the looks at the two files before it.
- **What that look left out:** the result in six of the nine pairs of language and window, a whole round alone in Japanese or Chinese, Soft Landing with one player, touch, the sound and a physical screen.

## Open, for people

1. Is it funny, and does the cat still look like the pet that a player recognised in version 0.1.0?
2. Does a miss feel fair at full speed, when the piece swings aside from a butler who leaves late?
3. Is the round mark understood as "nothing to do here" in its 0.3 seconds, also when it stays behind a walking figure?
4. Does a butler who plays alone miss knowing about his hand?
5. In round 2, does the new butler stand under the cat all the time, and does the new cat find an answer?
6. The sound: nobody has heard it.
7. The Japanese and Chinese texts are drafts of agents until a fluent person reads them.

## Open, for the game's next step

Nothing of this list is built.

**Faces and contacts**

- The cat's alarmed mouth misses "a clear mouth" by the letter, and it is the face seen most: 138 of 176 samples of one round.
- A butler who leaves late is grazed by the piece at the end of his tray in 29 of 597 rounds, for a median of 17 ms and at most 100 ms.
- An uncaught piece crosses the butler's figure in 208 of 597 rounds, for a median of 117 ms.
- The shards lie up to 35.5 units beside the landing place.
- The cat's feet are out of sight while she pushes.
- The butler's small round mouth can read as a chin beard, and his hair is black on the stage and lilac in the top row.

**Screens and words**

- The title stands still but for the start line.
- The opening of a round stands still for about 4 s with no answer to a key.
- The cat's goal changes from 12 to 10 on the result with no word why.
- The computer is "Computer" on the title and "PC" in the round.
- Escape does nothing in a round.
- Nothing says that the mouse does not play.
- No winner of a whole sitting is named.

**Play and balance**

- Between scripts of equal strength the cat wins 30 to 38 of 100 rounds.
- The computer as cat broke 1 or 2 of 12 against a script that moves.
- The computer's cat never lets a rocking piece go, so the butler's hand saves none against it: 1.05 s to the drop, 1.2 s to the save. A cat that sometimes moves on would make the save possible. That is a change of its play, with the balance tables.

**Around the game**

- Loading the page again forgets the language, the volume, the mute and the mode.
- Six real keys held at once on one keyboard, and a change of the browser tab, were not tested.

## How the suites run

- The game is played with keys alone. Play by finger and by gamepad is left out of the suites; a tap that takes a seat, pauses, continues, mutes and starts again is checked, and a finger on the field moves nobody.
- `tests/browser.mjs` checks the rules of this game and the drawing of every step against them, and opens at most three of its parts at once, because `npm run check` starts nine suites side by side.
- `tests/moments-browser.mjs` and `tests/guest-view-browser.mjs` take the path of an older file as an argument, so the same checks run on two builds.
- `tests/sitting-browser.mjs` checks four rounds in a row with the change of roles, the count, Soft Landing, and the keys T and N.
- `tests/look-browser.mjs` measures the moment of a break against a usual second.
- `tests/sound-browser.mjs` checks the sounds of the china.

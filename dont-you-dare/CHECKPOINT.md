# Don't You Dare!: where version 0.1.1 stands

Written by an agent, the lead of the session that made version 0.1.1.

## Now

1. **Playable now:** version 0.1.1, commit `d94e72b5` on `dont-you-dare`. Two players at one keyboard or one against the computer, a cat against a butler. The rules and the numbers are those of version 0.1.0.
2. **The file:** `files/dont-you-dare-2-d94e72b5.html` on branch `checkpoint/genre-demo-file-dont-you-dare-2026-12-30`, SHA-256 `63258acc195584c0ba49b64c048d0f94eb81fd37c0bbcb35bf238865426908e9`, with its line in `files/SHA256SUMS`. It opens from its file address without a network.
3. **Last commit that passed the full check:** `d94e72b5`, twice in a row with no agent running, 299 and 315 seconds. The commits after it change records alone.
4. **Running:** nothing.
5. **Game id** `dont-you-dare`, folder `dont-you-dare/`, branch `dont-you-dare`.

## What the file passed

All of it is automated demo QA. It shows that the build runs and what its screens hold.

- **What a guest sees** (`tests/guest-view-browser.mjs`, in `npm run check`), on both builds with the same checks:

| Check | 0.1.0, `a8c746c1` | 0.1.1, `d94e72b5` |
|---|---|---|
| Texts that meet a face | 20 | 0 |
| Things on a fifth of a figure, a sign or a text for longer than a second | 76 | 0 |
| Things on the cat's mouth | 104 | 0 |
| Words beside the name on the title, at most 12 | 55 | 11 |
| The largest figure on the title, and the name | 2.3% and 14.8% | the cat with 23.5% and 9.2% |
| Notes for the team on a screen | 21 | 0 |

- **The route to the end** (`npm run route -- <file>`): one round in each role against the computer, and two rounds with both seats and the change of roles, from the title to the result and back to the title, by real key events, with the network off.
- **The last look** by an `art-director` who had drawn nothing of this game and had read no record of its look: thirteen points at 1280×680, 1440×780 and 1728×997, motion on, no finding.

## Open, for people

1. Is it funny, and does the cat still look like the pet that a player recognised in version 0.1.0?
2. Does a miss feel fair at full speed, when the piece swings aside from a butler who leaves late?
3. In round 2, does the new butler stand under the cat all the time, and does the new cat find an answer?
4. The sound: nobody has heard it.
5. The Japanese and Chinese texts are drafts of agents until a fluent person reads them.

## Open, for the team

- Five matters of taste from the last look: the cat's feet are out of sight while she pushes; the shards can appear up to 32 units beside the landing place; the butler's small round mouth can read as a chin beard; his hair is black on the stage and lilac in the top row; two neighbouring "SMASH! ×2" overlap for a third of a second.
- A butler who leaves in the last four of the 48 steps of a drop is grazed by the piece at the end of his tray for one or two steps.
- While the cat keeps pushing, the butler's hand does not delay the drop: the piece comes down 64 steps after it starts to rock, with or without it. This is a rule of version 0.1.0.
- Loading the page again forgets the language, the volume, the mute and the mode.
- Six real keys held at once on one keyboard, and a change of the browser tab, were not tested.

## How the suites run

- The game is played with keys alone. Play by finger and by gamepad is left out of the suites; a tap that takes a seat, pauses, continues, mutes and starts again is checked, and a finger on the field moves nobody.
- `tests/browser.mjs` checks the rules of this game and the drawing of every step against them, and opens at most three of its parts at once, because `npm run check` starts eight suites side by side.
- `tests/sitting-browser.mjs` checks four rounds in a row with the change of roles, the count, Soft Landing, and the keys T and N.
- `tests/look-browser.mjs` measures the moment of a break against a usual second.
- `tests/sound-browser.mjs` checks the sounds of the china.

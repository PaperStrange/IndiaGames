# Keys and buttons that the stage build changes

Compared: `main` at `54b8478` and the branch at `abce915`, read from `src/controls.js`, `src/pad-buttons.js` and the scenes of both. For the message to the lead on 3 January, after the merge.

## New keys and controls

| Screen | Key or control | What it does |
|---|---|---|
| Title | B, or its control | changes the text size: `usual` or `large` (also `?size=large`) |
| Title | F, or its control | enters and leaves the full screen; Escape leaves it on every screen |
| Pause, result | T, or its control | goes to a fresh title screen, with the first mode chosen and nobody ready |

## Changed keys

| Screen | Before | With the stage build |
|---|---|---|
| Result, text size `large` | (this text size is new) | Space, Enter, a click elsewhere and every gamepad button do nothing; T or its control ends the result |
| Title, two players | a player who is ready alone stays ready | the player has to press again after 15 seconds |

## Gamepad

| Screen | Button | Before | With the stage build |
|---|---|---|---|
| Title | B or ○ | ready | nothing |
| Round | Menu or Options | nothing | pause |
| Pause | A or ×, Menu or Options | nothing | resume |
| Pause | B or ○ | nothing | title screen |
| Result, `usual` | B or ○ | next round | title screen |
| Result, `large` | every button | (this text size is new) | nothing |

## Without a key

- After 60 seconds without input every screen gives way to a fresh title screen; in `large` the title screen alone, in the session file no screen.
- The mouse pointer hides after 2 seconds at rest.

## Unchanged

Steering, the dash keys, 1 and 2, P, M, L, the two volume keys, 0 in the session file.

# Handover of the rehearsal desk, 27 December 2026

This branch stays out of `main`. It holds what the lead's brief and `main` leave out. No agent runs.

## State on 27 December, 03:00 UTC

- On `main`: the answers for the day of 2 January (pull request #106, `3bfad99`) and the starter `fb3fd7b` with its sample file (pull request #109, `90d21e1`).
- Open: pull request #95, the credits sentence for a game's `README.md`, branch `plan/credits-in-readme-2026-12-26`, head `371f1f7`, reviewed "ready". The lead merges it on 3 January with the stage build.
- Next steps: the findings of Practice 5 that name the desk's files, on `main` by 31 December, 20:00 UTC; the files stay unchanged from 1 January until the pair has played; the sheets of rehearsal 3 from 5 to 7 January; the jam site's answers in the sheets from 18 to 20 January.
- Unchecked: the last wording of the day's message and of the session sheet has had no cold reading. `cold-key.md` and `cold-key-2.md` hold the keys of the two readings of 26 December, ten of ten each. In the second key, answer 9 names the key 2 for the sample; since `fb3fd7b` the sample opens for two players and needs no key.

## Gamepads: a list for a person, for the sheets of 5 to 7 January

From the starter workshop, 23 December. It becomes valid when the workshop's demo build is on `main` (planned for 3 January; on 23 December it stood at `62a9673` of `plan/starter-demo-build-2026-12-23`). Each statement is checked against the code on `main` before it goes into a sheet, because that build changes some keys. No agent has pressed a physical gamepad.

Setting: two gamepads plugged in, `dist-session/index.html` open. A, B and Menu are the Xbox names; on a PlayStation gamepad they are ×, ○ and Options.

1. Press the key 2. Gamepad 1 presses A, and its side reads "Ready". Gamepad 2 presses Menu, and the round starts.
2. In the round each player steers with the stick and dashes with A, and each gamepad moves only its own player.
3. One player presses Menu, and the round pauses. The other presses A, and it goes on.
4. Two seconds after the result shows, A starts the next round. There Menu pauses, and B leads to the title screen.
5. Press the key B for the large text, play one round, and press every button of both gamepads on the result: it stays. The key T leads to the title screen.

Proof: the key 0 at the end saves the log. It holds `padbutton` and `padstick` entries of gamepads 0 and 1, each followed by the change of screen. The workshop asks for the log. When a line fails, both players use the keyboard.

For `sheets/booth-setup.md`: F gives full screen and sound with one press; `?size=large` or the key B is the setting for the stage; T, or 60 seconds without input, brings back a fresh title screen between two visitors.

## Messages that still go to the old desk

The starter workshop (`session_01AqxdFhfDChhjxgaXW73K81`) plans to tell the desk about a new starter of the day by 31 December, and to send the list of changed keys on 3 January.

## The timed run of the package, 23 December

688 seconds for the package, 8 for `npm ci`, 87 for the pictures, 127 for the recording, on Same Potato at `2b50d44` with a test licence. Automated demo QA. The three later figures were read from the output of the run.

## Helper scripts in this folder

They ran under `.scratch/` and hold paths of the old container (`/home/user/IndiaGames`).

| File | Use |
|---|---|
| `print-sheets.mjs <output-folder> <points> <sheet.md ...>` | Counts the printed A4 pages of a sheet. Each second-level heading starts a page. It needs `pandoc` and `pdfinfo`. |
| `spoken-time.mjs` | Estimates the time of spoken lines |
| `offline.mjs <index.html> <round.mp4>` | Plays a build for two and its recording from file addresses; start it with `unshare -rn node` for a machine with no network |
| `try-sample.mjs <html file> <output folder>` | Plays the sample for two from its file address, saves its log, and starts a round again after a reload |
| `check-and-push.sh <checkout> <branch> <message-file> <test-pattern>` | Commits `docs/`, runs the checks of `main`, pushes and confirms the remote commit |
| `readback.sh <pull request number>` | Compares the files that the public site serves with the merge commit |

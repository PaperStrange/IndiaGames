# Checkpoint

An agent, the lead of this build, writes this note. Every hour is an hour of the repair turn of 30 December 2026; hour 0:00 stands in `.scratch/site-hours.md`.

## Now (hour 2:20, version 0.2.1 is finished)

1. **Commit to play now, for people:** `8f5f9f11`, as the file `files/lift-your-end-3-8f5f9f11.html` on branch `checkpoint/genre-demo-file-lift-your-end-2026-12-29`, SHA-256 `8014b4aa80c93f52d67122badd8ec8cba8925aa4ffec6b1fa43b46b1b1534788`. The files 1 (0.1.0) and 2 (0.2.0) stay beside it byte for byte.
2. **Last commit that passed the full check:** `8f5f9f11`, twice in a row from hour 2:07 on, with no agent running. The commits after it change documents alone.
3. **Files with the project lead:** the file of field 1. The same bytes with the commit number `220b2e02` were opened from `file://` with the network off, and a script brought both panes across Truck Street in three tries out of three (automated demo QA, `TRIES-TRUCK-STREET.md`).
4. **What two people said about 0.1.0:** the words of the owner stand in `DESIGN.md`, "Evidence". The repair turn answers them; "The task" below holds its four parts.
5. **Game:** id `lift-your-end`, folder `lift-your-end/`, local and remote branch `lift-your-end`.
6. **What runs:** nothing. Usage at hour 1:57: 5-hour window 25%, week 84%.
7. **What may start meanwhile:** nothing before people have played.
8. **When something fails:** a repair starts from the head of `lift-your-end`, the full check runs twice in a row on its commit, and the new file takes the number 4 on the same checkpoint branch.
9. **Next steps:** people who have never seen the game play the file, with the question below; their words decide what is repaired first. `FINDINGS.md` holds the findings, next number F-16.
10. **Outside git:** `.scratch/site-hours.md`; `.scratch/lead/`, the outputs of the two full checks and the script that opens the file; `.scratch/truck/`, the scripts and samples of the tries on Truck Street; `.scratch/cold-play-3/`, the logs of the cold play; `.scratch/browser-files`, the folder of `TMPDIR`. None of them is needed to go on.

## What 0.2.1 changes

- **Truck Street.** The cars of the middle lane come with 2.4 to 2.7 seconds between them, so a pair that turns the pane once can walk across all three lanes.
- **The lesson of the turn** keeps its place on a street with trucks until the pair has turned.

## What 0.2.0 changes

- **The first pulls.** The first round of two people starts behind a closed lane while the clock stands: player 2 pulls, then player 1, and nothing can break. An arrow under the glass names who pulls whom, there and in every later round.
- **Truck Street.** Trucks drive 450 a second with 1.9 to 2.1 seconds between them, so a level pane finds no gap. Each truck lane shows from the first picture a level pane that is too wide and a turned pane that fits, and the line of the street says how two people turn the glass.
- **The title** says that the two are one team and what wins. The key 0 is named on the title and on the result screen.
- **The computer partner** follows the turn of the person.
- **What is new** is named on the title and at the first Truck Street, in three languages. The ja and zh-Hans texts are agent drafts.

The figures stand in `DESIGN.md` ("Build list for 0.2.0") and in tables 8 and 9 of `model/TABLES.md`. The check of the choice by the game master is `CHECK-0.2.0.md`, the cold play `COLD-PLAY-3.md`, the course of the turn the last section of `WAVES.md`.

## The task

- Two players on the same side at one keyboard. Keys alone, with a tap to start, pause and restart.
- English, Japanese and Simplified Chinese; the ja and zh-Hans texts are agent drafts.
- Repair turn: the first pulls are learned before a car can break the glass; Truck Street needs the turn and shows it; the title, the key 0 and the partner are clear; what is new is named on the screen. The keys, the three streets, the count of rounds and the numbers of the second version stay.
- Look: "Warning sign". The `art-director` may open screenshots of this demo; no other agent opens a picture.
- Original design.
- Exit test: `npm run check` passes twice in a row on the commit of the file; the model's tables in this folder; one cold play by `playtester` without the design; one HTML file that opens without a network, on the checkpoint branch under `files/`, with its SHA-256; everything pushed.
- Usage: at most three agents together; no agent starts from 75% of the 5-hour window; at 86% of the week new work stops.
- Reports go to the project lead with `send_message` to `@parent`.

## Changed checks of the starter

Each one stands in `tests/CHANGED-CHECKS.md`. Play by touch and by gamepad became taps that start, pause and restart.

## For a person's hands

On the file in field 1, two people at one keyboard, from the first street to Truck Street, and one question: "When your partner pulls, do you feel pulled, or does the game feel broken?" To watch: do they obey the two tasks at the closed lane, do they turn the glass on Truck Street, and which hint do they look for after two smashes? If Truck Street is too harsh, `targetPanes` of that street goes from 2 to 1: the model then gives strangers 98% and clumsy strangers 92%, against 89% and 75% with two panes. On "too light", key 8 on the title gives the heavier glass for the next round. For the ear: "Would you leave the sound on?"

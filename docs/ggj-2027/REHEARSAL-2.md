# Rehearsal 2

| | |
|---|---|
| Date | Saturday 2 January 2027 (owner's direction, 22 December 2026: "plan as A", option A being this date) |
| Purpose | A game a stranger finishes without help. It is the project's first session with people, and it tests gates 1 to 4 of the section "Six gates" in [`PLAYBOOK.md`](PLAYBOOK.md). |
| Game | New, for two players at one device, made on the day from a practice theme |
| Theme | Drawn when the clock starts |
| Sheets | [`sheets/gates-1-to-4.md`](sheets/gates-1-to-4.md) for the session, [`sheets/filming.md`](sheets/filming.md) for the film |

This file is a plan. The results are written by the owner, in the "Gates" table of the game's `DESIGN.md`.

## Questions for the owner

One line answers all of them, for example `H1 L1 P1 G1 N1 W 60/70`.

| Code | Question | Answers |
|---|---|---|
| H | Which hours does the day have? | **H1**: 09:00 to 21:00, visitors at 14:00 (proposed, reason below). **H2** with your own start and end. |
| L | Which language does the session have? The spoken lines and the game's text both use it. | **L1** English, **L2** Simplified Chinese, **L3** Japanese |
| P | Do you have a pair (visitors 1 and 2) and one more person (visitor 3) for that hour? | **P1** all three have said yes. **P2** with the number still missing. Names stay with you. |
| G | Do you play a round with a fourth person (visitor 4) before the visitors come, as card G-12 asks? | **G1** yes, **G2** no |
| N | What counts as naming the theme in gate 2? | **N1**: the word, its translation, or a word with the same meaning. **N2** with your own rule. It is set before the day, so that no answer can bend it. |
| W | At which weekly usage figures do agent launches stop? | **W** with two percentages: the lead's model / all models |

## Time budget: 12 hours

A quarter of the jam's 48 hours, so one jam hour becomes 15 minutes. The reasons for this budget:

- Gate 4 comes 1 hour 30 minutes after the draw. In rehearsal 1, 45 working minutes led from the pick to a build that passed its full check (`with-interest/CHECKPOINT.md` and the commits on branch `with-interest`), which leaves 45 minutes for the draw, the pitches and the owner's round.
- Visitors come five hours after the start. With a start at 09:00 that is 14:00, an hour at which people can be invited.
- The last 90 minutes hold the results and the lessons while the day is fresh in mind.

For other hours, multiply each jam hour by the budget and divide by 48. Below eight hours gate 4 would come within one hour of the draw.

| Jam hour | On the clock | With H1 | What happens | Exit test |
|---|---|---|---|---|
| 0–2 | 0:00–0:30 | 09:00–09:30 | The draw. `/jam-kickoff` with the theme and "12 hours, two players at one device": meanings, three pitches, the game master's check. **The owner picks one.** Branch and scaffold. | One sentence, one verb, a rule for two. Gates 1 and 2 as drafts. The starter's check passes in the new folder. |
| 2–6 | 0:30–1:30 | 09:30–10:30 | First playable with plain shapes. The art director prepares three look stances. | `npm run check` passes. The owner plays one full round from start to restart, working both players' keys. **Gate 4.** |
| 6–8 | 1:30–2:00 | 10:30–11:00 | The owner plays for ten minutes, picks a look stance and names the one strength. | A yes, said out loud. Look and strength in `DESIGN.md`. |
| 8–20 | 2:00–5:00 | 11:00–14:00 | Build in waves (`/jam-wave`), a meal for the owner, `/playtest` after every second wave. With G1, the owner's round with visitor 4 at 4:15. At 4:45 the visitor build is fixed: one commit that passes `npm run check`, copied to the laptop and opened there. | The visitor build plays a round on the laptop. |
| 20–24 | 5:00–6:00 | 14:00–15:00 | **The session with people**, in the order of the sheet. | A pair finishes a round without help. **Gates 1 to 3.** |
| 24–36 | 6:00–9:00 | 15:00–18:00 | Repairs of what stopped the visitors, then feel and content in waves. | Each repair is checked in a browser. Each addition is on the Should list. |
| 36–42 | 9:00–10:30 | 18:00–19:30 | Feature freeze. Defects, the opening thirty seconds, end screen, three languages complete. | `npm run check` passes on the final commit. |
| 42–48 | 10:30–12:00 | 19:30–21:00 | The owner's results and five lines of lessons, `/jam-keep`, `/checkpoint`. The jam's export, upload and booth rows are the subject of rehearsal 3. | Results, measurements and lessons are in `DESIGN.md`, pushed. |

| Gate | Jam hour | On the clock | With H1 |
|---|---|---|---|
| 1 and 2, as drafts | 0–1 | 0:00–0:30, together with the scaffold | 09:00–09:30 |
| 4 | by 6 | by 1:30 | by 10:30 |
| 1, 2 and 3, with people | 20–24 | 5:00–6:00 | 14:00–15:00 |

**When the build is late.** The visitors play the newest commit that passes `npm run check`, whatever is still missing from it. Where the owner has not played a full round by 4:00, the owner moves the visitors by two hours. The invitation mentions that the hour can move.

## Drawing the theme

Seven practice themes remain: *Echo · Thaw · Threshold · Too Many · Unfold · Second Wind · Leftovers*.

1. The day before, the owner writes each theme on a slip of paper of the same size, folds the slips alike and puts them in a bowl.
2. At 0:00 the owner starts the clock, draws one slip and types the theme to the lead. The draw is final.
3. Until then neither the owner nor an agent writes a pitch, a rule or a look for any of the seven.
4. The owner puts the bowl and the drawn slip away before a visitor enters.

## Who is in the room, and when

| Label | When (H1) | Does | Has seen or heard before |
|---|---|---|---|
| Owner | All day | Picks, plays, watches in silence, writes the results | Everything |
| Visitor 4 (with G1) | 13:15 for 15 minutes, gone before 14:00 | Plays one round with the owner, with no notes and no talk of defects during the round. Afterwards the owner writes down what was said and done. | Nothing needed |
| Visitors 1 and 2, the pair | 14:00 for about 30 minutes | Play cold. Gates 2 and 3. | Neither the game, the theme nor the one sentence |
| Visitor 3 | 14:35 for about 10 minutes | Hears the one sentence and says it back. Gate 1. | Neither the game nor the sentence. Waits out of sight and hearing of the screen, and does not meet the pair before the answer is written. |

**Visitor 4 serves none of gates 1 to 3.** That person has seen the game and talked about it with its maker, so their play is no longer cold and the sentence is no longer new to them. The round is worth a fourth person because the owner learns as a player whether the two turn to each other, 45 minutes before strangers do. Gate 4 rests on the owner's own round.

The three people come from outside the team and have seen no build of the game. The invitation says: "Come and try a new game for two people at one laptop." It holds nothing about the theme, the rule or the sentence.

**Text on the screen.** Gate 2 is asked with no hint. In the visitor build, the title, the tagline, the browser tab, the teaching lines and the result screen hold neither the theme word, in any of the three languages, nor the one sentence. At 4:45 the lead searches `src/locales.js` and `index.html` for both. Where the rule of the game needs the theme word on screen, the owner writes "not tested" for gate 2.

## The day before, Friday 1 January: the owner

- [ ] Laptop charged, charger at the table, updates done, sleep and notifications switched off.
- [ ] **The page opens from a local server on this laptop.** The lead sends the starter's build as a zip. Unzip it, open a terminal in the folder that holds `index.html`, run `python3 -m http.server 8200 --bind 127.0.0.1` (on Windows `py -m http.server 8200 --bind 127.0.0.1`; Python has to be installed), and open `http://127.0.0.1:8200/?lang=en` (or `zh-Hans`, `ja`). A double click on `index.html` shows no game, because the browser refuses the module script from a file address.
- [ ] **The keyboard with two pairs of hands.** In the starter, press 2 and Space. One person holds W and D, the other holds the up and right arrows, and both press their dash (Space and Enter) in the same moment. Repeat with A and S against the left and down arrows. Both players move and dash each time. Write down any combination that fails and tell the lead before the draw.
- [ ] Gamepads, where you have two: each one steers its own player in the starter. They are the way out when the keyboard drops keys.
- [ ] Loudspeaker connected, loud enough to hear across the room. Headphones shut out the second player.
- [ ] A quiet room with one table, two chairs side by side, and a place for you behind the players. A second room or a corridor for visitor 3.
- [ ] Phone or camera with free storage, on a stand, tried for ten seconds (`sheets/filming.md`).
- [ ] The session sheet printed on one A4 page, the form on the front and the spoken lines on the back, with a pen, two slips of paper and two pens for the pair's answers.
- [ ] The seven theme slips in the bowl.

## The day before, Friday 1 January: the team

- [ ] The starter's repairs are merged on `main`, and `npm run check` passes in a game made from it with `scripts/new-game.sh`.
- [ ] Pull request 47 is merged: `/jam-wave`, `producer`, `WAVES.md`, the "Gates" table and `SWARM.md` are on `main`, because `scripts/new-game.sh` copies the starter of the branch it runs on.
- [ ] The build zip of the starter is with the owner, and the owner has reported both laptop tests.
- [ ] The owner's two weekly stop values are recorded with their date. The lead has read the usage figures and the time of the next reset, and other sessions of the account pause for the day.
- [ ] A session opened for this game is ready for 0:00.

## Measured on the day

| Measure | How | Where it is recorded | By |
|---|---|---|---|
| Theme to first playable | From the draw to the owner's first full round | Head and clock lines of `WAVES.md`, "Iteration speed" in `DESIGN.md` | `producer` in `WAVES.md`, `game-designer` in `DESIGN.md` |
| Requested change to checked change | For each request of the owner: the time it was made and the time it was checked in a browser | "Changes the owner asked for" in `WAVES.md` | The lead passes the times, `producer` writes them |
| Usage of each wave | The 5-hour figure and both weekly figures before and after | The wave card in `WAVES.md` | The lead |
| Gates 1 to 4 | The session sheet | "Gates" in `DESIGN.md` | The owner, in the owner's own hand |
| What the visitors did and said | The session sheet | "Human sessions" in `DESIGN.md`, by labels only | The owner |

A measure without a record is written as unknown.

## Afterwards

1. The owner copies the results from the sheet into `DESIGN.md`. The paper and the film stay with the owner, outside the repository.
2. The owner writes five lines of lessons in `DESIGN.md`: what cost the most time, where the agents went wrong, what to change in the starter.
3. `/jam-keep` puts the session, the measurements and the lessons on one sheet, and the owner chooses keep, park or drop. The sheet states that it rests on one session.
4. With fewer than four gates passed, the producer proposes cuts, the owner decides each one, and rehearsal 3 starts from the game that those decisions leave.

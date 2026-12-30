What wins, from the title before the first key: we are one team and win by carrying 3 whole panes of glass across in 60 seconds (walk WASD / arrows, lift Space / Enter).
After round one: unchanged for us, and the screen adds that the other side is the street, which takes the round when time runs out ("The street wins", about 65 s).

# Cold play 3: Lift Your End! v0.2.0

Evidence class: **automated demo QA: play by an agent, no human evidence**. Date 2026-12-30. Build `file:///home/user/IndiaGames/.scratch/cold-play-3/game.html`; source commit unknown (build only). Chromium 1280 x 720, en-US (ja and zh-Hans by key L), network off, real key events. No design, source or earlier report read. Play was scripted: the script reads visible text and positions, times gaps and writes both seats' keys, so lost rounds say little about difficulty.

## Questions
- **Start of round one:** banner "Plain Street / Carry the glass across" for 3.3 to 3.6 s, then "Player 2: walk right! / Player 1: hands off!" with "No cars yet: nothing can break"; "Pulled!" about 1 s after obeying; then player 1's turn. It teaches that one end drags the other. With both obeying at once it takes about 6 s; with no key it ends by itself after 20 s and cars start.
- **Who pulls whom:** named in words during the lesson only. Afterwards no text says it. Pressing opposite ways, the glass stays put and no text explains why.
- **Third street, trucks:** the banner at round start says "Trucks: too tall!", "turn the glass. Cars: lift it.", "Turn first, then cross"; the clock still reads 60, so we knew what to do before the trucks reached us. How to turn is not said (we tried one W, one Down; it worked, and the computer turns with you).
- **Saving the log:** title ("Pause: P  Mute: M  0: save the log") and result screen ("0: save the log") name it. Key 0 works in a round and on the result screen; a file `session-<time>.json` downloads and its name appears on the page. The pause screen and the play screen do not name it.
- **What stood as new:** title "New: try a pull first. Trucks are faster!"; third street "New: fast trucks! Turn first, then cross".
- **ja / zh-Hans:** title, round opening, lesson, car hints and pause all showed text in the language (zh and ja). Later streets and result screens were not opened in ja or zh-Hans.

## Rounds
| Session | Round | Street | Panes / target | Smashed | Screen result |
|---|---|---|---|---|---|
| Two seats | 1 | Plain | 0 / 3 | 1 | The street wins, 1 : 0 |
| Two seats | 2 | Rush Hour | 2 / 3 | 3 | The street wins, 2 : 0 |
| Two seats | 3 | Trucks | 0 / 1 ("goes easy") | 22 (script walked badly) | The street wins, 3 : 0 |
| Two seats | 4 | Rush Hour | target 2 ("goes easy") | not read | stopped by me for time |
| Computer | 1, 2 | Plain, Rush Hour | 0 | not counted | The street wins, 2 : 0 after both |
| Computer | 3 | Trucks, try 1 | 0 / 1 | 7 | The street wins |
| Computer | 4 | Rush Hour | 2 / 2 | not counted | You two beat the street, 3 : 1 |
| Computer | 5 | Trucks, try 2 | 0 / 1 | 9 | The street wins |

**Third street with the computer: no pane got across in two tries; the third try was not run (clock).** Script skill is part of this.

Nobody pressing for 30 s: no smash, the glass waits on the bank, the clock runs after the 20 s lesson. Opposite keys at the start: no movement, no smash. T returns to the title with "Street: 1  You two: 0 / N: count from zero"; a reload clears that count.

## Findings, by weight (none seen to block the first key press; 1 and 2 would stop a newcomer)
1. **STOPS A NEWCOMER. The third-street banner is four messages for 3.1 s** ("Trucks: too tall!", "Trucks: turn the glass. Cars: lift it.", "Street goes easy: only one pane", "New: fast trucks! Turn first, then cross"). Seen in the one timed run. "What did all that say?" Writer-localizer and artist.
2. **STOPS A NEWCOMER. "Turn the glass" never says how.** No text names one walking up and the other down; the walk labels list the keys only. Every third-street round. "Turn it how?" Writer-localizer.
3. **The instruction a player still needs is replaced after two smashes** by "walk through a gap in the traffic": "lift TOGETHER" went after 4.0 s (plain street, two runs, one with the computer: 3.8 s); "turn the glass first" went after 8.7 s on the truck street, and the gap line then stayed 56 s. "I never learned to lift." Gameplay engineer (hint rule), writer.
4. **The computer is never explained.** The title says "Computer partner"; nothing says it follows your walking, lifts or turns. "Do I wait for it?" Writer.
5. **With the computer chosen, the title keeps "New: try a pull first"** and the round has no pull lesson (one run). "Where is the pull?" Gameplay engineer.
6. **"New:" lines read as release notes.** A first-timer has nothing to compare "faster" or "fast trucks" with. Both screens, every visit. Writer.
7. **Walking against each other gives no word.** Glass stays still; after the lesson nobody is told that the two must walk the same way (8 s held, one run). "Is it stuck?" Writer, gameplay engineer.
8. **Lesson wording "hands off!"** can be read as "let go of the glass"; zh-Hans says "do not press yet", which is plainer. Writer, question for a human session.
9. **Result numbers are labelled by pictures:** large "1" beside a car and "0" beside the player marks are streets won, explained by the small line "Street: 1  You two: 0"; panes carried this round are pane pictures only. Artist, question for a human session.
10. **Short banner on the eased replay:** "Rush Hour / Lift again and again / Street goes easy: only two panes" showed 1.9 s (one reading). Writer, artist.

## Errors and reading limits
No page error or network request in the runs that recorded them (title, probe, computer). Console: AudioContext warnings before the first key, and headless GPU warnings. Smallest text read at 1280 x 720: 27 CSS px.

## For the owner to try by hand
Hand the third street to two new players and ask after the banner what they will do about trucks. Watch whether they find the turn. Judge by eye and ear the lift, the smash and the result pictures: an agent cannot judge look, fun, feel or sound.

Scripts, logs and unopened captures: `/home/user/IndiaGames/.scratch/cold-play-3/evidence/`.

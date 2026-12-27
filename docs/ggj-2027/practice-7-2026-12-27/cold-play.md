# Cold play of "Get Off My Lawn", 27 December 2026

Evidence class: automated demo QA by an agent (a program that sent real key events and read text, kind, colour and place of the figures). No person played. Nothing here is a word of a guest, and no picture was opened.

| | |
|---|---|
| Build | `.scratch/cold/game-31864f6.html`, version 0.1.0, opened from its file address |
| Commit | 31864f6 (the saved key log names the same commit) |
| Language | English for the cold part; Japanese and Simplified Chinese for one round each |
| Viewport | 1280 × 720, headless Chromium, keyboard only, one program pressing for both seats |
| Knowledge before the start | the title and the session sheet |
| Time | 15:51 to 16:04 UTC |
| Stopping point | the start of a next round after a result. Touch, gamepads, phone sizes, sound and 200% text were not tried |

## 1. Before any key

All text of the title stood there at second 0.0.

- **What wins:** unknown. The title does not say it.
- **What each player does:** moves, and "rips" something. From the name of the game: probably the lawn of the other one. What a rip does: unknown.
- **Keys:** player 1 W A S D and Space, player 2 arrows and Enter; P pauses, M mutes, L changes the language. "Both players press to start"; after Space alone the left side reads "Ready".

## 2. Round 1, with guesses

Both walk towards each other and press the action key after every step. The program did not react to the line at the bottom ("go where colours meet"); a person may.

| Second of the round | What the screen showed |
|---|---|
| 0.1 | "Most lawn wins!", the clock at 75, both at 50% |
| 1.2 | first move |
| 1.9 | first act, by player 1 |
| 2.0 | a hole of 18 pieces in front of the figure, "OFF!", and player 2 thrown: this explains the throw at once |
| 3.8 | the hole closes, "+1", and the piece goes to player 2, who had not dug it |
| 3.8 to 75 | about 100 acts of both together. The shares stay at 49% and 51% to the last second recorded |

- **First moved** at 1.2 s, **first acted** at 1.9 s, **understood the throw** at 2.0 s ("OFF!" and the tumbling figure).
- **What a hole does to the lawn** was not understood in round 1.
- **What wins, after the round:** the one with more lawn (read at 0.1 s). How one gets more lawn: unknown.
- The recording of this round stopped at 75 s with the clock at 1, before the result. The same guesses were played again to a result later: 53% to 47%, 54 holes for player 1.

## 3. Rounds 2 and 3, with what was learnt

Round 2: both dig where the colours meet. Round 3: player 1 digs there, and player 2 presses nothing.

| Result screen | What happened in the round |
|---|---|
| Round 2: Lawn 29% and 71% | 82 and 198 of 280 pieces: right |
| Round 2: Holes 24 and 26 | 24 and 26 presses of the action keys: right |
| Round 2: "Threw the other one out" 11x and 14x | player 2 tumbled 11 times, player 1 14 times: right |
| Round 2: "Player 2 wins", "Most lawn wins!" | right |
| Round 3: Lawn 46% and 54%, Holes 31 and 0, 0x and 0x, "Player 2 wins" | right; player 2 had pressed no key after the start |

**Every number counts what its label says.** Rules that decided a round before any text had stated them:

1. A closing hole goes to the colour that lies around most of it, whoever dug it. This was a guess in the cold part, made after round 3 from the numbers.
2. A hole dug in the last 1.8 s changes nothing.

## 4. The card

- **Theme, first guess:** borders. **Second guess:** filling the gap, holes.
- **What stood out:** I dug 31 holes and gave my lawn to someone who did nothing.

The design record, opened afterwards, names the theme "Repair". Neither guess is on part 1 of its list; "hole" and "border" stand on part 2, which counts only when the owner has ticked the word.

## Findings

Every finding below was tried again after the scene state, `#game-words`, the design record and the hint rules (`src/lessons.js`) had been opened. None of them stops the game. No console error appeared in any run.

### Reproduced defects

**C-1. No text says who gets a hole. Mark: keeps a stranger from the goal.**
Player 1 dug 31 holes at the border against a player who pressed nothing, had 25% at second 34 and lost 46% to 54%. The colours fit the rule of the design record: 30 of 32 closings in round 3 and 39 of 49 in round 2 went to the colour with more pieces around the hole (4 did not fit, 6 were equal; the count is approximate where two holes touch). The screen has one sign for it, the colour of the open hole, which is there from the first moment. `#game-words` does not state the rule either. With a second way of digging against the same idle player, player 1 won 56% to 44%, so the loss depends on where one digs.
Steps: start; player 2 presses nothing; player 1 digs at the border with the figure one piece further back than the line; watch the shares. Script `round-2.mjs`, call `round-3 behind still`. Role: gameplay engineer with the writer.

**C-2. One player who goes on pressing removes the result. Mark: covers a text.**
The result came at 81.25 s and was gone at 83.96 s, because Space was pressed on without a break. Both language rounds and the English one with both players pressing ended the same way: the next round was running before the result was read. The start asks for both players; the next round takes one key of one player.
Steps: press the action key without a break through the end of the round. Script `again.mjs mash`. Role: gameplay engineer.

**C-3. A hole in the last 1.8 s is counted and changes nothing, and no text says so.**
Space at the clock's "1": "Holes 1", 18 pieces open until the end, shares 50% and 50%. Script `again.mjs enter 100`. The design record knows this ("A rip after second 73.2 closes no more"). Role: game designer, whether a word or a sign is needed.

**C-4. "Press Space or tap to play again" leaves out Enter.**
Enter alone also starts the next round. Player 2 reads no key of their own there. The Japanese and Chinese lines leave it out too. Script `again.mjs enter 100`. Role: writer.

### Places where a newcomer lost the thread

**C-5. The title does not say what wins.** It is first shown 0.1 s after the start, when both are already moving.

**C-6. A hole in the middle of one colour gives nothing and says nothing.** It opens, closes and leaves the shares as they were. In round 1 this was nearly every act for 70 s. The line "go where colours meet" is the only help, and it gives no reason. **Mark: keeps a stranger from the verb, when the line is not read.**

**C-7. The "+N" does not say for whom it is.** Its text is only the number. After an own hole, "+10" appeared and the own share fell from 53% to 48% (round 3, second 8.9). Whether its colour makes this plain is for eyes.

**C-8. The line "RIP a hole now!" works when it is followed.** Walking right and pressing at its first moment (1.1 s) gave "+8" and 53%. The line then goes for good, before the player has read why it worked.

### My own misreading

- "Digging at the border helps the rival" was too wide: it depends on the place, as C-1 says.
- "The other one's lawn is what one rips" was half the matter: a hole in the own lawn works in the same way.
- In round 1 the program ignored the line at the bottom. The 70 s without a change belong in part to the program.

### Questions for people

**C-9.** Before a hole closes, can both say whose it becomes? The colour of the open hole is the only sign.

**C-10.** Does the first loss by one's own digging make them laugh, or do they stop digging?

**C-11.** A hole at the top edge puts "OFF!" or "+N" over the lower 13 to 16 px of the box of "Most lawn wins!", and two "OFF!" can stand on each other. The boxes have empty margins, so eyes decide whether letters touch.

**C-12.** Which theme do they write? "Repair" reached this agent through no text.

## 5. Languages and the key log

| | Japanese (L once) | Simplified Chinese (L twice) |
|---|---|---|
| Title, start, pause, round, result | every text in the language, none outside the screen | the same |
| Goal line | 芝生が広いほうの勝ち！ | 草坪大的获胜！ |
| Result seen | 1P 49%, 2P の勝ち | 玩家1 56%, 玩家1 获胜 |

The key names "Enter" and "W A S D" stay in Latin letters. Whether the texts read well is for a fluent person.

**Key 0: yes, the log file appears.** On the English result screens of rounds 2 and 3 the browser received `session-2026-12-27T15-55-53-467Z.json` and `session-2026-12-27T15-55-53-527Z.json`, and the result stayed. In the language runs C-2 had already started the next round when 0 was pressed; the file came there as well, and the English one of these holds the finished result (53%, 54 holes, as on the screen).

## What an agent cannot judge

Look, sound, fun and the reading of the colours. For the owner's hands: dig once in the middle and once at the border and say whose hole it becomes before it closes; both press on wildly through the end of a round and see whether the result can be read.

Scripts, captures and recordings: `.scratch/cold/play/`.

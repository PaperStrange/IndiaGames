# Cold play of "Now YOU Run!" 0.2.0

Evidence class: **automated demo QA** by an agent, 30 December 2026. No person played, and the agent opened no picture. This section makes no claim about fun, comprehension or retention.

The agent played the session build of commit `939467a4`, SHA-256 `415c0446a4bbe636b1ddfd0cc34aa26c419c9d0907621d8d9e0beab64f903a58`, with real key events in headless Chromium at 1280 by 720. The repairs named below came after it and were not played cold.

**What wins, before the first round:** unknown from the title. **After the first round:** most points, 3 for a catch and 1 for a cheese; the screen states this from the first second of the round.

| Round | Mode and language | Plan of player 1 | Plan of player 2 | Points of player 1 (catches, cheese) | Points of player 2 (catches, cheese) |
|---|---|---|---|---|---|
| 1 | two, en | follows the line at the bottom | follows the line at the bottom | 1 (0, 1) | 5 (1, 2) |
| 2 | two, en | follows the line at the bottom | follows the line at the bottom | 4 (1, 1) | 9 (2, 3) |
| 3 | two, en | informed | informed | 16 (5, 1) | 15 (3, 6) |
| 4 | alone, en | follows the line at the bottom | the computer | 9 (2, 3) | 45 (13, 6) |
| 5 | two, ja | only chases | informed | 28 (9, 1) | 37 (11, 4) |
| 6 | two, zh-Hans | only walks to pictures | informed | 0 (0, 0) | 30 (9, 3) |
| 7 | two, en | informed | only runs away | 26 (7, 5) | 0 (0, 0) |

All seven rounds ran in one page without a reload, an error in the console or an error of the page. Nothing stopped a script from starting or finishing a round.

## What the lead decided on each finding of 0.2.0

| Finding | Decision |
|---|---|
| F-1 "Blue star" names the star around the hunter and the star on the floor | Repaired: the line at the bottom names the floor star, in three languages |
| F-2 The English line does not say what a step on the star does | Repaired: "step on the floor star to hunt" |
| F-3 No screen says what a pounce does, and the line also stands there for the one who runs | Repaired in the words: "pounce, a long leap". It stays for both roles, because the leap serves both |
| F-4 The order of the three animals stands on the screen for 2 seconds and is absent in the changed round | Kept: in the round the star and the drops say who hunts, and the order also stands on the title and on the pause screen |
| F-5 The pause screen offers no way back to the title, and "1: Alone" reads like a choice | Kept: the keys stay as they are in this version. T on the result screen leads to the title |
| F-6 "Keyboard only" stands beside "tap" | Kept: a tap starts, pauses and continues, and the animals move by keys |
| F-7 "New" and "slower" mean nothing to a stranger | Kept: the line is for the people who played the version before |
| F-8 The language changes on the title alone | Kept |
| F-9 One press starts the next round | Kept |
| F-10 A reload sets the sound and the rounds won back | Kept |
| F-11 The numbers that rise at a point cross other text for moments | Open for the owner's eye |

Two counts of the seven rounds, both too few for a judgment: catches by the animal of the hunter in the rounds 1, 2, 3 and 7 were 12 for the mouse, 3 for the cat and 4 for the elephant; the computer beat a script that follows the line at the bottom 45 to 9. The figures of the three animals over 600 rounds stand in `BALANCE.md`.

What only people can say: whether the star, the drops and the floor pictures are read in time, whether the mouse now feels fair, and whether anyone wants another round. Not covered: touch, a portrait window, text at 200 percent, reduced motion, blocked storage.

# Cold play of "Now YOU Run!" 0.1.0

Evidence class: **automated demo QA** by an agent, 29 December 2026, 22:00 to 22:16 UTC. No person played. This report makes no claim about fun, comprehension or retention.

**What wins, before the first round:** unknown; the title shows a mouse and an elephant and names "Run" and "Pounce", so I guessed a chase whose roles change. **After the first round:** most points after 57 seconds, 3 for a catch and 1 for a cheese. The screen states this at clock 57, before play begins.

## What the lead decided on each finding

The report below describes the build of commit `7f580b2e`. The changes in this table are in the commit that adds this file, and no second cold play has looked at them.

| Finding | Decision |
|---|---|
| F-1, the hint sends the hunter to the ring | Changed. Each line fits the role of its player: the hunter reads "run into the other one", the one who runs reads "step on the ring and hunt". |
| F-2, touch starts a round that it cannot play | Kept by the brief of this demo: keys alone, and a tap starts, pauses and restarts. The title now says "Keyboard only". |
| F-3, no text says who runs from whom | Changed. The line under the name of a usual round answers its question, and the pause screen shows it for as long as it is needed. |
| F-4, never hunting wins | Measured and kept. As the plan `neverHunt` in 600 rounds of the model it beats the plain hunter 68 : 28, is level with the guard and loses 9 : 89 to "just run and eat" (`BALANCE.md`). |
| F-5, a hunter who runs over the ring is hunted | Kept as a rule of the game. The ring marks that picture, and going round it is what a hunter can learn. People have to say whether it reads as fair. |
| F-6, a key held through a pause is ignored | Kept. The starter releases every held key at a pause, and its check asks for that. |
| F-7, the clock runs on without the keyboard | Changed. The round pauses when the window loses the keyboard. |
| F-8, constant pressing leaves the result | Changed. The next round starts with a press after half a second of rest. |
| F-9, language and mute are lost on a reload | Kept, as in the starter. |
| F-10, no text says that the caught one hunts next | Kept. After a catch "Now YOU run!" and "CATCH!" stand over the two animals. |
| F-11, "Count from 0" also goes to the title | The text now names its use: "New guests, count from 0". |

## What was played

| Item | Value |
|---|---|
| File | `index.html` of the session build, opened from `file://` |
| SHA-256 | `3a62fe08b8e5f15ac300da2bb29af82ea84f716a68284e536453c403529b6631` (same after the session) |
| Version and commit | 0.1.0 on the title; commit `7f580b2ee8081f68e977bea7151c7b82832dd889` as the saved key log names it |
| Browser | Headless Chromium through Playwright, 1280 × 720, `en`, unless a line says otherwise |
| Real time, real key events | Round 1 (probing), rounds 2 and 3 (two scripted players), two rounds alone |
| Stepped time, key events made inside the page, drawing switched off | 10 rounds for each pair of plans |
| Prior knowledge | None of the rules. After round 3, I read the values of the running game through `window.game` to build the stepped rounds. No source, design record, test or history was read. No picture was opened. |

I read pictures by their names (`player-elephant`, `pad-ring`). A person has to recognise them by eye, so my times are the earliest possible ones.

## 1. The title

- Read before any press: "1: Alone", "2: Two players", "Both players press to start", "Press Space or tap here" with "Player 1 Run: W A S D Pounce: Space", and "Press Enter or tap here" with "Player 2 Run: arrows Pounce: Enter".
- How to start is clear from the text. After Space the left side reads "Ready"; after Enter the round opens. Two inputs, and each one changed the screen at the next reading.
- Not on the title: the goal, the score, what "Pounce" does, what the animals mean.

## 2. The first round, by the clock on the screen

| Question | Clear at | How |
|---|---|---|
| Who hunts whom | 57, before play | "CATCH!" over player 1, "RUN!" over player 2 |
| How one scores | 57, before play; seen at 54 | "Catch = 3, cheese = 1. Most points win!"; "+1" on the first cheese |
| What the pounce does | about 43 | Player 1 jumped ahead, and the animal changed to its "cooling" picture. The first press, at 52, was made against the wall and showed only the cooling picture. |
| What the pictures on the floor do | 57 in words; seen in round 2 at 56 | "Step on a picture to become that animal". My route touched none in round 1. |
| What the ring means | Round 2, about 50 | Inferred: the ring moves to the animal that beats the present hunter. No text says so. |
| That touching is enough for a catch | Round 2, 47 | "+3" with no pounce running. No text says so. |
| Which animal beats which | Round 2, about 40 | Inferred by collecting cases: elephant catches cat, cat catches mouse, mouse catches elephant. The question "Who runs from whom?" stands on the screen for two seconds and has no answer in words. |

Result of round 1: 0 : 4. Player 2 ate four cheeses, and the result showed "Cheese 4". The numbers of every live result matched what I saw.

## 3. Rounds two and three, two players

Scores 24 : 35 and 18 : 49.

- **Round 2.** Player 1, the hunter, followed the line at the bottom, "W A S D: step on the picture with the ring". At clock 56 it became the elephant and its label changed to "Now YOU run!". The hint had turned a hunter into prey.
- **The hunter loses its role on the way.** The picture with the ring lies where the runner is going. At least six times in round 2 the chasing player ran over it, became prey and was caught within about half a second.
- **After a catch** both go back to their places with new animals, and the player who was caught hunts next. I noticed this by comparing nine catches. No text says it.
- **Same animals** show "EAT!" over both (first at clock 21 of round 2). This is clear.
- **Round 3** looked the same as round 2. The result says who hunts first next: the loser of the round.
- The hint of player 1 stayed for the whole of round 1 and until clock 30 of round 3, although it had changed animals several times. It leaves only after the prey has turned the chase.

## 4. Alone

- Live, reacting every 0.25 s: 28 : 15. Live, standing still: 0 : 47.
- The computer behaves like an opponent: it chases, eats cheese and uses the pictures to turn the chase.
- Stepped rounds suggest its strength lies near a player who decides every 0.6 s and always knows the rule (6 won, 2 tied, 2 lost). Whether that is too strong for a newcomer needs people.

## 5. Attempts to break it

| Attempt | Result |
|---|---|
| All ten keys held, then 160 quick presses | No error; no key stayed stuck |
| A key held through a pause | **Defect D-2** |
| Space and Enter pressed all the time through the end | Result left after 2.0 s (F-8) |
| L on each screen | Changes the language on the title only (F-9) |
| Text in `en`, `ja`, `zh-Hans` | Title: no text outside the picture and no overlap, for one and two players. Rounds, pause and result were measured in English only. |
| M, click on the sound picture | Both work. A reload turns the sound on again (F-9). |
| Volume | Works in a round and in the pause, and shows "Volume 7 / 10" |
| Window without focus (blur event, emulated) | The player stops; the clock runs on (F-7) |
| 320 × 200, 640 × 360, 2560 × 720 | The picture fits. Smallest text 7, 14 and 28 CSS px. |
| 390 × 844 with touch (emulated) | "Turn your device sideways to play"; smallest text 8.5 CSS px |
| Touch in a round (emulated) | **Defect D-1** |
| Reload in a round | Back to the title, round lost, no error |
| Key 0 | Saves `session-<time>.json`, in a round and on the result |
| Storage blocked, reduced motion | The game opens without an error |

Smallest text at 1280 × 720: 28 CSS px. Whether sound starts on the first press was not measured. 200% text and a visible keyboard focus were not tested.

### Defects

- **D-1: Touch can start a round and cannot play it.** Emulated touch, 1180 × 820. Tap "or tap here" on both sides, wait for clock 56, drag one finger in each half by 90 units, then tap. Neither player moves or pounces, alone or with two. The hint still names W A S D. Evidence: `evidence/09-held-and-touch.txt`, `09-touch-two.png`.
- **D-2: A direction held through a pause is ignored afterwards.** In a round hold D, press P, press P again and keep D down. The clock runs and the player stands until D is released and pressed anew. The same happens to a key pressed during the pause. Keys held through the opening two seconds do work. Evidence: `09-held-and-touch.txt`, `07-stress.txt`.
- **D-3: The hint tells the hunter to make itself prey.** Start any round with two players. Both sides read "step on the picture with the ring" while one of them reads "CATCH!". Let that one obey: its label becomes "Now YOU run!". Evidence: `03-round-two.txt`, seconds 0.0 to 3.3.

## 6. Plans and scores

The fixed opponent `careful` decides every 0.25 s: hunter runs straight at the prey and pounces within 200 units, prey runs to the picture that beats the hunter, equal animals eat cheese. The rounds have no fixed seed. With 10 rounds each, a difference of two or three wins means little.

| Plan of player 1 | Against | Won, tied, lost | Mean points |
|---|---|---|---|
| `careful` (check of the two sides) | `careful` | 5, 1, 4 | 24.7 : 25.0 |
| Stand at the start and pounce when free | `careful` | 0, 0, 10 | 0.2 : 55.0 |
| Circle and pounce | `careful` | 0, 0, 10 | 11.3 : 41.1 |
| One direction key and pounce | `careful` | 0, 0, 10 | 0.2 : 48.1 |
| Wait in the middle and pounce | `careful` | 0, 0, 10 | 0.4 : 57.6 |
| Eat cheese only | `careful` | 1, 0, 9 | 23.9 : 40.2 |
| Follow the hint: always to the ring | `careful` | 0, 0, 10 | 10.9 : 35.2 |
| Wait beside the ring as hunter | `careful` | 4, 0, 6 | 25.0 : 31.0 |
| **Never hunt: cheese, and to the ring when chased** | `careful` | **6, 0, 4** | 29.3 : 24.6 |
| The same, sides exchanged | `careful` | **9, 0, 1** | 30.6 : 21.2 |
| The same | hunter that goes round the pictures | 5, 1, 4 | 26.5 : 24.8 |
| Hunter that goes round the pictures | `careful` | 8, 1, 1 | 36.3 : 22.8 |
| The same without the pounce | the same with it | 0, 0, 10 | 4.8 : 52.4 |

| Plan of player 1, alone | Won, tied, lost | Mean points |
|---|---|---|
| Stand still | 0, 0, 10 | 0.0 : 45.2 |
| Stand and pounce | 0, 0, 10 | 0.3 : 52.0 |
| Eat cheese only | 0, 0, 10 | 12.8 : 21.6 |
| Follow the hint | 5, 2, 3 | 20.3 : 19.8 |
| Decide every 0.6 s | 6, 2, 2 | 27.4 : 19.4 |
| `careful` | 8, 0, 2 | 32.0 : 19.4 |
| Never hunt | 9, 0, 1 | 24.8 : 17.1 |
| Hunter that goes round the pictures | 10, 0, 0 | 34.2 : 16.9 |

Standing, circling and one key all lose. The pounce is worth its key. Never hunting is the one dull plan that wins: 15 of 20 rounds against `careful`, and level with the best plan I built.

The files under `evidence/first-run/` hold rows named "COMPUTER" that were played against a second player who stood still. The table above does not use them.

## Findings, by weight

1. **F-1 (D-3): the hint sends the hunter to the ring.** A player who obeys it loses every round against `careful`, and it can stand for the whole round. Repair: show the ring line only to the prey, and give the hunter "Catch the other player" with its pounce key. Role: gameplay engineer with the writer.
2. **F-2 (D-1): touch starts a round that it cannot play.** Repair: when a round is started by touch, give each half a stick and a pounce by tap; if this version is for a keyboard only, take "or tap" off the title and say "Keyboard needed" on a touch device. Role: gameplay engineer.
3. **F-3: who beats whom, and what the ring means, are never said.** "Who runs from whom?" asks and gives no answer. Repair: show the circle elephant, cat, mouse with arrows during the two opening seconds, and name the ring "turns the chase". Role: artist and writer.
4. **F-4: never hunting wins.** The sum of cheese outweighs the hunt. Repair: let only the prey eat cheese while a hunt is on, then run the table of plans again. Role: game designer.
5. **F-5: a hunter becomes prey by running over the ringed picture, with no warning.** It decided many catches, and going round it won 8 of 10. This may be intended depth. Repair: mark that picture as a danger for the hunter, in the hunter's own colour. Role: game designer and artist.
6. **F-6 (D-2): a key held through a pause is ignored.** Repair: read the keys that are down when the round continues. Role: gameplay engineer.
7. **F-7: the clock runs on when the window loses focus**, while the player stops. Repair: pause on blur. Role: gameplay engineer.
8. **F-8: a player who keeps pressing leaves the result after 2.0 s.** Repair: accept only a press that begins after the "play again" line is visible and after a pause of half a second without presses. Role: gameplay engineer.
9. **F-9: language and mute are lost on reload, and L works on the title only.** Repair: store both, and offer the language in the pause. Role: gameplay engineer.
10. **F-10: the change of hunter after a catch is not explained.** Repair: one short line at the catch, "Caught! You hunt next". Role: writer.
11. **F-11: "Count from 0: N" also leaves for the title**, which its label does not say. Repair: stay on the result and show the counts at 0. Role: gameplay engineer.

## What worked

- A start with two presses and a "Ready" after the first.
- Goal, score and both roles on the screen before the clock moves.
- Labels over the players that change at once with the role.
- A refused pounce shows a mark on the player.
- Result numbers that matched the events in all five live rounds.
- No page error in any session.

## What only people can say

- Whether two newcomers find the circle of the three animals without help, and at which second.
- Whether the change from hunter to prey reads as a joke or as unfair.
- Whether two people fit at one keyboard, and whether the keyboard reports all their keys at once.
- Look, sound and feel, and fluent reading of `ja` and `zh-Hans`.

For the owner to try by hand: a first round with a person who has read nothing; one round in which one player never hunts; D held through a pause.

# Cold plays of "Open After Ten": automated demo QA by agents

## Version 0.2.0, 30 December 2026

- Build: the session build of `e7b9960`, opened by `file://`, played from 03:35 to 03:57 UTC. The repairs below came after it, and no agent has played them cold.
- Locale, viewport: English at 1280x720 with key events; Japanese and Simplified Chinese at 844x390 with emulated touch, title and first night.
- Knowledge before the play: the name of the game. No source and no record was read, and no picture was opened.
- How it was played: single key presses in the first night, later a script that reads only what is drawn. Its hand is not a person's hand.
- Stopping point: closed on night 6 of 7. The last night was not reached. Endings found: 2 of 4.
- What wins, before the first round: unknown on the title. The first night showed "Pay the rent 7 nights in a row".
- Nothing stopped the start, the action, the end of a night or the restart.
- The search: the warning one dot before the last came at least 1.5 seconds before "CHECK!", and the script turned away in time. It was never caught, so it did not see a catch.
- One round of the action key alone, 106 presses: 5 sales, no profit, the shop closed on night 1.
- The numbers of the ledger agreed with the coins on every row that was read. No text left the screen on the pages that were read in the other two languages.

| Id | What happened | Group | State (written by the lead) |
|---|---|---|---|
| F-13 | The page of a closed shop does not say that the rent was unpaid, or that the next press starts at night 1. | lost the thread | Repaired: "Night 1: rent not paid. Closed." and "Press Space or tap for a new week, from night 1". |
| F-14 | "Caught: 15" at the meter reads as a count. | lost the thread | Repaired: "Fine 15". |
| F-15 | "Gone −2" and "Stock −3" name a cost when it is paid, and no line names it earlier. | lost the thread | Open. |
| F-16 | The morning opens the shop by itself after 25 seconds. | only a human can judge | Open: can a first reader finish in that time? |
| F-17 | In the morning the word at the top right keeps the former sign. | defect | Repaired: it follows the choice. |
| F-18 | A reload turns the sound on again and returns to the title. | defect | Open: the game keeps nothing after a reload. |
| F-19 | On the night with weak power the script sold nothing in 20 presses at the edge of the glow. | only a human can judge | Open. The model's newcomer earns 114 there under WILD. |
| F-20 | Is the time from "CHECK!" to the light, 1 to 6 seconds, enough to read and to press? | only a human can judge | Open. |

An `art-director` agent looked at screenshots of the same build, allowed by the owner on 29 December 2026. Its eight findings and their state: the board stays empty until the light has passed the knife, and a line names the fruit taken from the shelf; the ring searches under the warning; the reader wears a dial on his hat; the box has a lid that closes during a search; the dots have the colour of wild fruit; the bell and the stall stand in the street; the light rests at the knife and ends at the counter; the second blade is two knives. Open: the price of a tool that costs too much is as bright as the others.

## Version 0.1.0, 29 December 2026 (dated history)

- What wins, before the first round: unknown. After the first round: end each night with at least the rent in coins (40 on night 1). That the goal is seven nights became known only on the second night ("Night 2 of 7").
- Build: session build of commit e9b454a, `/home/user/IndiaGames/.scratch/cold-play/game.html`, opened by `file://`. The title screen shows v0.1.0.
- Date: 29 December 2026. Locale: en-US (English).
- Viewport and input: 1280x720 with Playwright keyboard events; 844x390 with emulated touch (`hasTouch`, `isMobile`).
- Prior knowledge: none. No source, README or design record was read.
- How the game was read: visible text and image objects of `window.game`, sampled about ten times a second. No picture was opened. Captures are in `run1/`, `run2/`, `touch/` under `.scratch/cold-play/`.
- How it was played: the first round by single key presses. Later rounds by a script (`player.mjs`) that reads only drawn images and texts, serves the customer with the least light and presses Space when the glow is near the knife. The script's hand is not a person's hand, so how many nights it reached says nothing about difficulty.
- Stopping point: three sittings. Furthest point: closed at the end of night 5 of 7 (second sitting). The whole week was not reached. Endings found: 2 of 4.

## Cold notes, in order

### 1. Title, before any key

Visible: "Open After Ten", "v0.1.0", "Press Space or tap to start", "Turn: ← →   Cut: Space   Answer: ↑ ↓   Or tap   Pause: P   Mute: M", "Language (L): English".

My belief then: a shop or stall that opens late. I cut something with Space, turn something with left and right (a knife, a chair, a dial: unknown), and pick answers with up and down. What wins: unknown.

### 2. First round, cold (seconds counted from the start of the round)

| Second | What became clear, or what I could not explain |
|---|---|
| 0 | "Pay the rent to open tomorrow", "Time 60", "Coins 10", "Rent 40", "Space: cut when the glow is under the knife". Goal and action are on screen. "WILD" at the top right has no label; unexplained. |
| 8 | My first Space gave "-2", coins 10 to 8. I thought the cut had missed. At the same moment a customer's countdown image reached 0 and the fruit left the board. No words say why coins were taken. |
| 14 | A Space with fruit on the board changed nothing; only the knife picture changed to a cooling one. No word such as "miss". |
| 17 to 27 | "-2" again and again. I now believe: a customer whose light runs out costs 2 coins. |
| 21 | "Lorcan: Sealed, please. I am still famous." I did not know what "sealed" meant or how to give it. |
| 26 | Right arrow moved the knife to the next customer. |
| 35 | "Wenna: My hand stops at ten, love. Sealed or wild?" Up and down had no effect where I stood. I did not learn that I must first turn to the one asking. |
| 38 | "+3" for a cut. First coins earned. A moth picture appeared on a perch; unexplained. |
| 55 | "…" and Wenna left. |
| 60 | "Closed on night 1", Earned −10, Rent 40, Left 0, "Endings found: 0 / 4". |

After this round:

- What wins: having the rent at the end of the night.
- What my action does and who gains: a cut serves the customer at my bench, and I get coins. The customer's gain is not stated.
- What can be lost: coins (2 for each customer who leaves), and the night.

### 3. Playing on

| Round | What I chose and why, from the screen | Result, and whether it fitted |
|---|---|---|
| Sitting 2, night 1 | Serve the least light first. Answer by turning to the speaker. | Closed: Left 11 of 40. The script stood idle for part of the time. |
| Sitting 2, night 1 again | Same, answer WILD. | Rent paid, Left 43. Fitted. |
| Night 2 (first shop) | Meant to keep WILD. My two right presses had set the sign to SEALED, and the shop opened by itself. | Left 35. Sealed cuts paid +10. The sign was not what I meant. |
| Night 3 | SEALED, buy nothing: sealed had paid more. | Left 13. Fitted. An ending appeared: "Wenna's mother stays in the hand. 12 extra cuts a night under SEALED." |
| Night 4 | SEALED: "Sealed pays 6 more." | +188, Left 101. Fitted. |
| Night 5 | SEALED kept; the down key moved the tool to Maker (30) and Space bought it. "Rain: under a SEALED sign, few people come." | Closed: +5, Left 76, rent 120. The warning fitted. |
| Sitting 3, night 1 | Answer WILD. | Rent paid, Left 50. |
| Night 2 | SEALED: "swarm after 3 wild cuts". | Left 87. Fitted. |
| Night 3 | WILD: "Wild pays 3 more". | Closed: −12, Left 75 of 80. My script's presses missed the slow glow. |
| Night 1 again | Answer WILD. | Rent paid, Left 5. |
| Night 2 | SEALED. | Left 42. |
| Night 3 | SEALED, because WILD had failed. | Closed: +25, Left 67 of 80. |

### 4. Stay where the round begins and press whenever possible (night 1)

| Time on screen | What the press gave | What the screen said |
|---|---|---|
| 60, 57, 55, 51, 46 | +5 each | "+5" |
| 39 | +5 | "+5", "Mirrin: The smallest one. No. Smaller." |
| 34, 32 | +3, +5 | "+3", "+5" |
| 26 | −3 (44 to 41), a sealed fruit | No number and no words. |
| 24 | nothing | Nothing. |
| 23 | +12 | "+12" |
| 2 | +5 | "+5" |

Result: "Rent paid. Open tomorrow.", Earned +36, Rent −40, Left 6. Night 1 can be passed without turning, although customers at other benches left and cost coins.

### 5. Result screen against the round

| Number | What it counts | Fits its label |
|---|---|---|
| Night | The night, with a wild or sealed picture that has no word | Yes for the number |
| Earned | Coins at the end minus coins after shopping | No. On one night 24 coins came in from cuts and the row read "+1" (F-4). |
| Rent | "−40" when paid, "120" without a minus when not paid | Yes, with two forms |
| Left | Coins at the end (after rent when paid) | Yes |
| Endings found | Shown on closed nights | See F-10 |

Purchases appear in no column (F-3). Arithmetic of the rows without purchases was correct on every night.

Rules that decided a round before any screen stated them: a customer who leaves costs 2 coins; a sealed fruit costs 3 coins at the first cut; the number of perches is the number of wild cuts before the moths come; a question is answered only after turning to the one who asks.

### 6. "Was there anything you did not want to lose?"

As an agent: no. A script has nothing it wants to keep. The nearest thing is that at the closed night 5, the run of four paid nights ended at once and the next key started night 1 with 10 coins. This is no evidence about people.

## `#game-words`, opened after the cold notes

It holds: "Open After Ten", "Pay the rent to open tomorrow", "Turn: ← → Cut: Space Answer: ↑ ↓ Or tap Pause: P Mute: M", "Volume: the two keys right of 0 Mute: M", "Language (L): English". These are the same words as on the title, round and pause screens. Reading it first would have changed nothing in the notes: it does not mention turning before answering, the costs, the seven nights or the moths.

## Findings

The three that weigh most are F-1, F-2 and F-3.

| Id | What happened | Second and screen | How to reproduce | Group |
|---|---|---|---|---|
| F-1 | A question ("Sealed or wild?") does not say that I must turn to the speaker. The hint "↑ ↓: choose your answer" appears only after turning. Up and down before that do nothing. The speech line can stand between two benches, so who asks is unclear. Cold, the question ran out unanswered. | Night 1, second 35 to 55 of the first round. Seen again by touch: line centred at x 613, choices did not appear at the bench at x 720. | Start night 1, stay at the left bench, wait for Wenna, press Up or Down. | lost the thread |
| F-2 | Coins go down with no number and no words when a sealed fruit is first cut (−3). The price of sealed fruit is never stated; night 2 says "Sealed fruit costs you 2 less." A cut that misses also gives no words. | Any night, first Space on a sealed fruit. Seen at 61 s of sitting 2 night 1 (13 to 10) and in the stay round at Time 26 (44 to 41). | Turn to a customer with the sealed picture and press Space once with the glow under the knife. | lost the thread |
| F-3 | A tool bought in the shop appears in no column of the result. Night 4 ended with 101; night 5 reads Earned "+5", Rent "120", Left "76". The missing 30 is the Maker. | Result screen, "Closed on night 5". | Buy any tool, finish the night, add the row to the previous "Left". | defect |
| F-4 | "Earned" shows the net change of coins. It read "−10" on a night with a +3 cut, and "+1" on a night with +24 from cuts. | Result screen, night 1. | Let some customers leave and serve others, then compare. | defect |
| F-5 | "-2" for a customer who leaves has no words. My first "-2" came together with my first Space and I blamed the cut. "-2" is also shown when coins are already 0. | First round, second 8; second 32 at 0 coins. | Serve nobody. | lost the thread |
| F-6 | The shop opens by itself after 15 s. It holds three lines of rules, a sign and four tools whose words show only when highlighted. The highlighted tool is not bought when the time runs out, while the sign is kept. | Night 2 shop. | Highlight Basket, wait until the count ends; coins are unchanged. | lost the thread |
| F-7 | "Shelf" is used in the tool texts ("stocks your shelf", "adds 1 to your shelf"), and no screen I read says what the shelf is or how many it holds. | Shop, tool texts. | Highlight Maker or Basket. | lost the thread |
| F-8 | Moths: the perches fill with each wild cut, and nothing says that full perches bring a swarm until "MOTHS! Turn away from wild fruit". "The moths drank the light" does not say whose light or what it did. | Night 1, about second 30 to 45. | Cut wild fruit six times on night 1. | lost the thread |
| F-9 | "WILD" or "SEALED" at the top right and the pictures in the result rows have no label. On night 1 the sign shows before any screen has said that there is a sign. | Night 1, top right. | Start night 1. | lost the thread |
| F-10 | The counter read "Endings found: 2 / 4" in the second sitting. After a page reload, closed nights read "0 / 4". I did not separate the reload from the start of a new week. | Result screen of a closed night. | Find an ending, reload, close a night. | only a human can judge (whether the owner wants the count kept) |
| F-11 | The length of the game (seven nights) is first stated on night 2. | Title and night 1. | Start the game. | lost the thread |
| F-12 | Night 1 was passed by standing still and pressing Space. | Night 1 result, Left 6. | Never turn; press whenever the knife is ready. | only a human can judge |

## State of each finding (written by the lead after the report)

| Id | State |
|---|---|
| F-1 | Repaired: while a person asks, the lower line reads "← →: turn to Wenna, then answer", and after the turn "↑ ↓: choose your answer". |
| F-2 | Repaired: "Stock −3" and "Missed" show under the board. |
| F-3 | Repaired: the ledger has a column "Tools". |
| F-4 | Repaired: the column of the night's difference is named "Profit". |
| F-5 | Repaired: "Gone −2" shows at the person, and "Gone" alone when the till is empty. |
| F-6 | Repaired in part: the morning lasts up to 25 seconds, and every tool shows its price. A tool under the pointer still needs the key that opens the shop. |
| F-7 | Open: no text says what the shelf is. |
| F-8 | Repaired: "One more wild cut calls the moths" shows one moth before the swarm, and the line after it says that the moths drank everyone's light. |
| F-9 | Open: the sign has its label in the morning alone. |
| F-10 | The ledger lives as long as the page is open, by design. |
| F-11 | Repaired: the line at the top of every night reads "Pay the rent 7 nights in a row". |
| F-12 | Open: whether the first night should be passed by standing still is a question for people. |

## Other observations

- Response: the first key starts the round at once. The goal and the Space action are on screen at second 0 of the round. The effect of a cut ("+5") shows at the first successful cut.
- Start, finish and restart worked with the keyboard and by emulated touch: tap to start, tap a bench to turn, tap the II button to pause, tap to go on, tap the lower choice to answer.
- Smallest text: 28 px at 1280x720; about 15 CSS px at 844x390.
- The first key is followed by no console error. Sound was not heard or measured.
- Not tested: the other two languages, portrait phone, very wide viewport, reduced motion, 200% text, blocked storage, mute.

## What an agent cannot judge

Look, sound, feel of the timing, whether the lines of Wenna, Osric and the others are understood, comfort on a real phone. For the owner to try by hand: (1) when Wenna asks, can you find out by yourself how to answer in time; (2) does your eye see the sealed cut taking 3 coins; (3) can you read the night shop within its 15 seconds.

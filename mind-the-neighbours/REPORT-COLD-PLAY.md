# Cold play of 30 December 2026

**What wins, before the first round:** collect bricks for seven days by bringing down walls. **After the first round:** loosen at least three bricks of each wall while its lean stays small, hit it with the hammer before it falls on a house, and still own bricks after the crew is paid each evening. The screen shows the wage and the loss only at the end of a day.

Evidence class: **automated demo QA** by an agent. No person played.

| Item | Value |
|---|---|
| Build | `.scratch/table/cold/game.html`, SHA-256 `be4da58d41977a67a9b6e306eee5ffd07f8ebd6030aec23e007b6bee7655d4c6`, shown version v0.1.0 |
| Address | `file://` with `?lang=en&seed=3`; the language checks also used `?lang=ja`, `?lang=zh-Hans` and no `lang` |
| Commit of the checkout | `cb7e35063403b276e2c91b31bcadda3b1186a149`; the commit that the file was built from is unknown to the player |
| Browser | Playwright, headless Chromium, real key events; touch, phone size and reduced motion are emulated |
| Viewports | 1280 × 720, 844 × 390 (touch), 390 × 844 (portrait), 2560 × 720 |
| Prior knowledge | None of the game. No design, source, test or document of it was opened |
| How decisions were made | From the visible words, the visible number and the angle of the wall. A script pressed the keys with about 250 ms of reaction time, so every round is a scripted route |

`npm run check:quick` was not run, because the task excluded npm. Logs and captures are in `.scratch/cold-play/`. No capture was opened.

## What I understood, by second

The seconds count from the page load. The start key was pressed at about second 5.

| Second | Understood |
|---|---|
| 5 | The title says: bring down walls for seven days, every brick builds the new house. Space starts. Arrows chip, Space is the hammer. What makes a player lose: unknown |
| 15 | "Bring the wall down before it falls on a house". −8 stands at each house, so a hit costs eight bricks. An arrow chips that side and the wall leans that way. The first wall waits until the first chip |
| 30 | After a chip the wall keeps moving, and a chip on the other side turns it back. "Sorry about the roof! −8" confirms the cost. The big number on the right goes 1, 2, 3; I read it as the count of loose bricks |
| 60 | The hammer still did nothing at number 3, although the hint says "when three bricks are loose". The hammer rule was not understood. It became clear in a later run: the hammer works at number 4, after three chips |

## What stayed unclear

- What the big number means. It starts at 1 on an untouched low wall and at 4 on an untouched high wall with "+3". It matches the bricks that the wall pays. No text says so.
- That the crew costs 7 bricks each evening. The screen says it only after day 1.
- What "Found" means in the result table. The column held no words in any result. A line on day 4 of one run ("Behind the eighth brick: a boot") suggests an answer, and that day's row also held no word. A small picture may stand there, which I could not read.
- Whether the hammer needs time to land. At 21 degrees of lean the wall fell on the house after the key was pressed.

## Findings

### F-1: the number says 3, the hint says three, and the hammer does nothing (stops a newcomer)

- **Steps:** start, press → once, press ← once, press Space while the number shows 3.
- **Screen:** hint "Space: swing the hammer when three bricks are loose", number 3. The wall goes on leaning, then "Look out!" and "Sorry about the roof! −8". No text answers the key.
- **Expected:** the hammer brings the wall down at 3, or the number shows the count of loose bricks.
- **Actual:** the hammer works at number 4. A player who trusts the number brings down no wall. Five runs in a row ended on day 1 with 0 walls and 7 to 10 roofs hit (`learn.txt`).
- **Suggested owner:** `gameplay-engineer` with `writer-localizer`.

### F-2: a hammer that is not ready gives no reason (stops a newcomer, together with F-1)

- **Steps:** press Space at number 1, 2 or 3.
- **Screen:** the hammer picture grows for a moment (scale 1 to 1.22). No word changes.
- **Expected:** a short answer such as how many bricks are still missing.
- **Actual:** the same small movement each time. Whether a sound says more is unknown.
- **Suggested owner:** `game-artist`.

### F-3: high walls start at number 4, so what day 1 taught fails on day 3 (confuses)

- **Steps:** learn on days 1 and 2 to swing at 4. On day 3 ("High walls! Every wall: +3") swing at 4.
- **Screen:** number 4 and "+3" on an untouched wall.
- **Expected:** the same number means the same readiness on every day.
- **Actual:** the hammer does nothing. A route that waits for 4 brought down 0 walls on days 3 and 5 (`week4.txt`).
- **Suggested owner:** `gameplay-engineer`.

### F-4: the wage of 7 bricks is not announced (confuses)

- **Steps:** play day 1 to its end.
- **Screen:** "The crew is paid: −7 bricks" appears first on the result screen. The day shows no wage.
- **Expected:** the player knows during the day that the evening costs bricks, and that no bricks means the end.
- **Actual:** the loss condition is first stated by the loss itself: "No bricks for the crew. They go home."
- **Suggested owner:** `writer-localizer`.

### F-5: one bad day can end a good week (question for people)

- **Steps:** hold 68 bricks after day 2, then let ten walls fall on houses on day 3 (`week6.txt`); or hold 88 after day 4 and hit eight roofs at −16 on day 5 (`count5.txt`).
- **Screen:** the run ends at 0 bricks and starts again at day 1.
- **Expected and actual:** the rule works as shown. Whether people accept it is for a human session.

### F-6: a chip while a new wall arrives is ignored (small)

- **Steps:** press an arrow in the first one to two seconds after a wall is gone.
- **Screen:** the new wall is visible with its lean, and the number stays at 1.
- **Expected:** the chip counts, or the wall looks unready.
- **Actual:** up to three presses per wall had no effect in the text or the number. A visual sign may exist that I could not read.

### F-7: the hint asks for the hammer after the first chip (small)

- **Steps:** press one arrow on the first wall.
- **Screen:** the hint changes at once from the arrows to "Space: swing the hammer when three bricks are loose", with one brick loose.
- **Expected:** the hint about balance stays until the player has turned the wall back once.
- **Actual:** no text says that the other arrow stops the fall.

### F-8: mute shows no state (small)

- **Steps:** press M on the title, during play and on the pause screen.
- **Screen:** no word and no object that I could compare changed during play. On the title and the pause screen no word changed.
- **Expected:** a visible sign for sound on or off.
- **Actual:** the ear is the only check.

### F-9: touch has no path to mute or volume, and shows key names (small)

- **Steps:** open at 844 × 390 with touch, read the title, tap II.
- **Screen:** the title shows "Chip: ← →   Hammer: Space   Pause: P   Mute: M". The pause screen shows "Volume: the two keys right of 0   Mute: M".
- **Expected:** words for fingers and something to tap for the sound.
- **Actual:** the play screen does use touch words ("Tap left or right", "Tap the hammer"). The title and the pause screen do not. A tap on "Key 0 saves the log" starts the game.

### F-10: small text on a phone (small)

- **Steps:** open at 844 × 390.
- **Screen:** the canvas is 693 CSS px wide, a scale of 0.54.
- **Actual:** the text of 28 px becomes about 15 CSS px, and "Tap the hammer" (27 px) about 14.6 CSS px. At 1280 × 720 the smallest text that I measured with a keyboard is 28 px.

### F-11: a reload loses the week and the chosen language (small)

- **Steps:** during day 1 reload the page. Separately, without `lang` in the address, tap the language label (Japanese appears) and reload.
- **Screen:** the title, in English. Nothing offers to go on.
- **Expected:** the language stays. The game promises nothing about the week.
- **Actual:** both are gone. A `file://` address was used, so the language should be tried once more on a web address.

### F-12: the language changes only on the title (small)

- **Steps:** press L during play or on the pause screen.
- **Actual:** nothing happens. The title names the key; the other screens do not mention it.

## What happened to each finding

Written by the lead after the play. The builds from commit `1958bc1` on carry the repairs, and no second cold play has seen them.

| Finding | State |
|---|---|
| F-1, F-2, F-3 | Repaired. The hammer counts "0/3", "1/3", "2/3" on low and on high walls. From the third loose brick on it is cocked and black and shows what the wall pays, such as "+4". A swing that comes too early lets the missing bricks blink and shows the mark "not now". |
| F-4 | Repaired in part. The news of day 1 says "Every evening the crew takes 7 bricks." The end of the week without bricks is first told when it happens. |
| F-5 | Open, for people. |
| F-6 | Stays. The two arrows are yellow while a chip does nothing. |
| F-7 | Repaired. The text about the hammer comes after the second loose brick at the earliest, once a chip has turned the wall back. |
| F-8 | The control at the top right draws the state of the sound. The play could not read pictures. |
| F-9 | In part. A tap on the control at the top right mutes the game. The title and the pause screen name keys. |
| F-10, F-11, F-12 | Open. |

The column "Found" holds pictures: an outline for a thing that is still hidden, and the thing itself once it is found.

## Rounds

"Bricks" is the final number of the house. All rounds used seed 3 in English at 1280 × 720.

| Round | How it was played | Result |
|---|---|---|
| 1, `a.txt` | A newcomer's guesses: → twice, then ← | Two roofs hit, 20 bricks to 4 by second 20; stopped at Time 34 |
| 2, `b.txt` | Space alone, then ← alone | Space changed no number and did not move the wall. Two roofs hit, 4 bricks left; stopped at Time 36 |
| 3 to 5b, `learn.txt` | Balances the wall and swings at number 3 | Lost on day 1 five times: 0 walls; 9, 10, 7, 8 and 9 roofs. A new week began each time |
| 6, `late.txt` | Swings at number 4 | Day 1: 9 walls, 1 roof, 41 bricks; stopped on day 2 |
| 7, `week4.txt` | Swings at number 4 on every day | Lost on day 6. Days 3 and 5 brought 0 walls (F-3) |
| 8, `week6.txt` | Swings at number 6 | 39 bricks after day 1, 68 after day 2, lost on day 3 with 10 roofs |
| 9, `count5.txt` | Five chips, then the hammer | 88 bricks after day 4, lost on day 5 with 8 roofs. The next week reached 25 bricks after day 1 |
| 10, `count3.txt` | Three chips, then the hammer | **Won**: "Tobit moves in!", 101 bricks, "Best house: 101". A new week began with 20 bricks on day 1. Days 3 and 5 brought 0 walls because the script misjudged the start number of high walls |
| 11, `idlefull.txt` | No input at all during the days | −7 each day: 13, 6, then lost on day 3. The first wall never fell, and no roof was hit |
| 12, `mash.txt` | ← → A D Enter and Space in turn, as quickly as the script could | 5 bricks after day 1 (5 walls, 9 roofs), 6 after day 2 (6 walls, 3 roofs), at 0 bricks on day 3 when stopped |

Mashing reached day 3, while the route that followed the hint and the number (rounds 3 to 5b) lost on day 1.

## What worked

- One key starts the game. The first screen after it states the task, the cost of a hit and the first key.
- The first arrow changed the number and the lean within about 0.1 seconds. The first wall waits for the player.
- A hit on a house was answered in words and in the brick count at once.
- The result table adds up: the brick count of the winning week follows from its daily numbers, and the walls and roofs rose with what happened in the rounds.
- Winning and losing have different words, and Space begins the next week from the start values.
- Pause stopped the time and ignored the arrows and Space. P and a tap both resumed, and the wall moved again at once, without a countdown.
- Key 0 saved a file on the title, during play and on the pause screen, and shows its name on the page.
- L changed all words of the title to Japanese and Simplified Chinese. No text box left the 1280 × 720 area on the title or on the first play screen in these languages.
- Touch: start, chip, pause and language answered to taps. Two taps on the hammer came at number 2 and one tap at number 4 came at 21 degrees of lean, so a successful hammer by touch was **not** observed.
- Portrait paused the game and showed "Turn your device sideways to play". Turning back resumed play without a tap.
- At 2560 × 720, with blocked storage and reduced motion, the game started and no error appeared.
- No page error occurred in any session. The browser's notice about sound before the first input appeared on load.

## What could not be judged

- **Without eyes:** whether the loose bricks are visible in the wall, which would explain the number; whether the arriving wall looks unready; whether text covers pictures; the colours, the look, and the small movements after a key.
- **Without ears:** every sound, whether mute works, and whether a sound explains a hammer that is not ready.
- **Without people:** fun, difficulty, understanding and the wish to play again. A script's reaction time says nothing about a person's.
- **Not tested:** a physical phone, 200% text, keyboard focus, the day screens 2 to 7 and the result screen in Japanese and Chinese, fluent reading of both languages, and a comparison with the design.

## For the owner to try by hand

1. Play day 1 without help and say aloud when the hammer should work. This tests F-1 and F-2.
2. Listen with the sound on: does an unready hammer sound different, and does M silence everything?
3. On a phone, read the pause screen and bring down one wall by touch.

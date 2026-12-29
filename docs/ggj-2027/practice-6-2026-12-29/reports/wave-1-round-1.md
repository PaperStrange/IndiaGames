# Wave 1, round 1: Out You Go!

**An agent played in the owner's place. Automated demo QA. No person played.**

## Answers

**1. What wins, from the opening screen:** "Throw the other one out!" and "Be alone inside. Most warmth wins!". After the first round the answer is the same: most warmth, gathered while alone inside. The round's first second adds "Last 10 seconds count double. A lead under 1.0 is a draw."

**2. Both faces red, one player thrown.** The screen shows "Longer hold!" and the two hold times, for example "1.18 beats 0.82". "Longer hold!" stands over the winner. The loser's bottom line then reads:
- first loss: "Both red? / The longer hold throws!", then about 0.4 s later "Enter fast: / dig yourself out!" (Green: "Space fast:");
- second loss in a row and later: "Thrown again? Step ASIDE / from the dash, then hit back!", then the dig line.

The words agreed with what happened each time:

| Case (both faces red, released together) | Times played | Screen | Who flew |
|---|---|---|---|
| Green held longer | 2 | "1.18 beats 0.82", "1.22 beats 0.88", "Longer hold!" | Blue |
| Blue held longer | 2 | "1.22 beats 0.85", "1.35 beats 0.92", "Longer hold!" | Green |
| Equal hold (both keys down and up together) | 2 | "Same!" | both |

**3. Walking against a closed wall:** "Use a gap!" above the walker. It came about 0.4 s after the walker reached the wall, left after under a second while the key was still down, and came back about every 3 s.

**4. Weak places a player would notice:**
- **The rule arrives after it has decided.** The opening says "Hold, let go", and the round says "Hold ... until your face is RED". That the longer hold throws is said only once the first throw has happened.
- **The words of a lost clash do not name anyone.** "Longer hold!" is over the winner, and "1.18 beats 0.82" carries no colour. The thrown player is far outside by then.
- **A closed wall says little.** "Use a gap!" does not say where the gap is, and it leaves quickly. In a first scripted try my Blue never got through a gap; Blue ended with 0.0 against 59.3. That was a fault of my script's route.
- **One move won six times running.** In the third round Green held about 0.36 s longer than Blue each time: six throws, 47.0 to 1.8, "New holes 1". From the second loss the screen told Blue to step aside. I did not try that answer.
- **One player alone restarts.** The restart line came 2 s after the result, and one press of Space started the next round.

## The round, start to restart

Hour 0:00 is 00:00 UTC on 29 December 2026.

| Step | UTC (hour) | What happened |
|---|---|---|
| Start | 06:49:29 (6:49) | Space showed "Ready" for Green, Enter started the round |
| One act and its answer | 06:49:37 (6:49) | Green held Space 1.18 s, Blue held Enter 0.82 s, both let go: Blue flew from the room into the snow, "Longer hold!", Green's warmth began to count |
| Result | 06:50:30 (6:50) | below |
| Restart | 06:50:33 (6:50) | Space: "Time 59", both scores 0.0 |

The result, word for word: "OUT YOU GO!", "Time!", "2 players", "Green Warmth 8.2 Threw out ×2", "Blue Warmth 13.2 Threw out ×2", "New holes 4", "Blue wins", "Be ALONE INSIDE to get warm! Most warmth wins. / Last 10 seconds count double. A lead under 1.0 is a draw.", then "Press Space or Enter, or tap, to play again".

The two warmth numbers equal the last scores on the play screen. The four throws equal the four one-sided clashes; the two "Same!" clashes, where both flew, count for nobody.

## Captures (`wave-1-round-1/`)

`1-opening.png` opening screen, `2-throw.png` a throw by Blue with Green outside (hole and thread expected from the game's state), `3-lost-clash.png` 0.15 s after Blue lost a clash, `4-result.png` the result. No picture was opened.

## Session record

- File `.scratch/copies/2/out-you-go-65d4d2d.html` from its file address, commit `65d4d2db`, title version 0.1.0. The full check passed on it at 06:45 UTC, hour 6:45 (the lead's statement, not run again here).
- Headless Chromium, Playwright, 1280 × 720, English, real key events for both seats, 29 December 2026. Played 06:46 to 06:52 UTC (hour 6:46 to 6:52).
- No page error, console error or failed request. Chromium warned that audio waits for a first gesture.
- This was a scripted and informed route: the script read positions and the two gaps from the game object, and I had read the earlier gate-4 report as the form. It does not show what a newcomer finds.
- Not judged: fun, look, feel of the hold, sound.

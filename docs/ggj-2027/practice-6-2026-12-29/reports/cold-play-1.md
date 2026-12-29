# First cold play: Out You Go!

**Automated demo QA by an agent. No person played.**

- What wins, before the first round: unknown. The opening screen names no goal. From the name: push the other one out.
- What wins, after the first round: have the most points on the clock. Your clock runs only while you are the only one in the hut with the fire.

| Item | Value |
|---|---|
| Build | `.scratch/cold-1/index.html`, opened from its file address, version text on the screen `v0.1.0` |
| SHA-256 | `180400b5beb41b2964bcec5e10c520e9ee2a447b00c95477a7abd1813c243bca` |
| Source commit | Unknown to this run; no project file on the game was opened |
| Language and viewport | English, 1280 × 720, headless Chromium, real key events, real time |
| Clock | 02:18 to 02:28 UTC on 29 December 2026 (hour 2:18 to 2:28). Cold notes closed at 02:25 |
| Help | None from people or files. Both seats were played by one script that reads text, positions and the red of a face from the page |
| Trials before the full first round | 12 seconds of standing still, a trial of 7 seconds that ended when the script lost a figure, a test of the hold. The figures in the first round therefore knew what "red" looks like |
| Stopping point | Three full rounds, two restarts, and 11 controlled two-player releases. The clash and pause probes ended inside a round |

Times "t" below are seconds since the page was loaded. Captures lie in `.scratch/cold-1-play/<folder>/`; no agent opened them.

## 1. Before the first round

- The opening screen is readable at t 0.7. It says: "OUT YOU GO!", "2 players", "Both players press to start", the keys, "Pause: P Mute: M", the language key.
- What the game is and what wins: unknown from this screen. "Hold, let go: Space" names a hand movement and gives no purpose.
- Keys: Green moves with W A S D and acts with Space. Yellow moves with the arrows and acts with Enter. Both lines are clear.
- After Space the text of Green's seat reads "Ready". After Enter the round starts at once.
- The goal is on the screen in the first frame of the round (t 2.5, two presses after loading): "Be alone by the fire! Most warm seconds wins. Last 10 seconds count double. A lead under 1.0 is a draw." The 60 second clock already runs while the pair reads these 21 words.
- The same frame says "Hold Space until your face is RED. Let go: you throw!" It leaves open what is thrown. The name of the game suggests the other player.

## 2. First round, both seats

| t | What happened | What the screen said |
|---|---|---|
| Trial, 3.5 to 6.5 | Both walked straight at the fire and stopped at the wall of the hut (Green x 459, Yellow x 820) | Nothing for 3 seconds. Both clocks showed "II 0.0" |
| 2.5 to 3.3 | Each walked level through the opening in front of the own start | Nothing |
| 4.0 | Both faces were red | "LET GO!" |
| 4.4 | First act that did something, 1.9 seconds into the round: both let go within one pass of the script. Both flew out through the walls | "Same!", then "Space fast: dig yourself out!" |
| 6.2 | Neither pressed; both were free after 1.2 seconds | "Get to the fire. Your seconds run while you are ALONE!" |
| 8.9 | Both let go at a distance of 101 and passed each other | "Use a hole!" for both, after the lunges ended at the inner walls |
| 10.4 | Green threw Yellow out | "OUT!", and Green's clock began to run |
| 20.0 | Green tapped the key for a moment | "Hold longer!" |
| 10.4 to 62.6 | Yellow came back 17 times and was thrown out each time | "OUT!" 18 times in all |

Where I lost the thread:

1. At the wall of the hut. The goal says "by the fire" and the straight way there is closed. No text answers a walk against the wall; "Use a hole!" came only after a failed lunge.
2. At "II 0.0" under each figure. The same two bars stand in the top right corner as the pause button. That they mean "your clock is stopped" became clear at t 10.5, when they went away.
3. In the clashes. Yellow lost 18 in a row with a red face, holding as long as Green within some hundredths of a second, and the screen never said why.

## 3. After the first round

- **What wins:** most points on the clock. The clock of a player runs only while he is alone inside the hut.
- **What the action does:** hold until the face is red, let go: a lunge forward. Whoever it meets is thrown out through the wall and lies in the snow for about 1.2 seconds, or about 0.4 seconds with fast presses.
- **Who gains:** the thrower, because he is then alone. The gain in points is the time the other needs to come back.
- **Theme, first guess:** warmth or shelter, "come in from the cold". **Second guess:** "out" or "outside", there is room for one.
- **What stood out in the record:** a thrown player leaves a hole in the wall, and both use this hole afterwards as a door. The message after each failed press names the next step.

## 4. The result screen beside the round

Round 1 is `first-round`. Round 2 and round 3 are the rounds of part 6.

| Number on the screen | What happened | Does it count what its label says? |
|---|---|---|
| Round 1, Green "Warm seconds 43.6" | Alone by the fire for about 36 seconds: about 29 before the double time, about 7 in it | **No.** It counts points. The clock doubles in the last 10 seconds |
| Round 2, Yellow "Warm seconds 67.2" | The round lasts 60 seconds | **No.** The screen shows more warm seconds than the round had. A newcomer who missed "×2" reads an error |
| Round 1, Yellow "Warm seconds 0.0" | Never alone | Yes |
| Round 1, Green "Throws 19" | 18 times "OUT!" and one "Same!" | In part. "Same!" counts as a throw |
| Round 1, Yellow "Throws 1" | Yellow never threw Green out alone. The one is "Same!", in which both flew | In part, as above |
| Round 2, "Throws 0" and "Throws 25" | 25 flights of Green | Yes |
| Round 3, "Throws 1" and "Throws 1" | One flight each | Yes |
| "Green wins", "Yellow wins" | The larger number wins | Yes |

Rules that decided something before any screen had stated them:

1. **Who wins when both faces are red.** It decided all 18 throws of round 1. The sentence "Both red? The one who held Space longer throws the other!" did not appear in that round. In round 2 it came after the second throw, and only to the player who had thrown.
2. **That sentence is contradicted by play.** See defect 1.
3. Walls stop a walk and a lunge. A thrown body breaks them, and the hole stays.
4. A hold that is too long ends by itself after about 1.5 seconds with "Out of breath!". The screen says so only when it has happened.

## 5. Restart

The result screen shows "Press Space or tap to play again" about 2 seconds after it opens. That line is how I knew. Enter, which the line leaves out, starts a new round as well, with one press by one player. The new round began with the clock at 60 and both scores at 0.0.

Afterwards I read `#game-words`. It holds the goal in full, the keys, and the volume keys. The visible opening screen holds no goal, so a listener with a screen reader learns the goal before a player who looks at the screen. The volume keys are visible only on the pause screen.

## 6. One player presses and never steers

The other seat played by a simple good plan: walk in, stand by the fire, hold when the other comes near, let go when red and close. Two rounds, because "presses whenever it is free" can mean two things.

**Round 2: Green taps, 420 presses, folder `presser-taps-green`**

- While free, a tap gives a lunge of about 75 to 95 units forward and "Hold longer!" (26 times), and a short time out of breath. A tap in that time does nothing and gets no message.
- The start stands level with the opening. Six taps in 0.9 seconds carried Green into the hut without steering.
- Green threw nobody, scored 0.0 and was thrown out 25 times. In the snow the taps dig: free after 0.4 seconds.
- Yellow was without a running clock for about 3 seconds of the round: the walk in, and the moments with both inside. Result: 0.0 against 67.2.

**Round 3: Yellow holds until "LET GO!", then lets go, 38 full holds, folder `presser-holds-yellow`.** Between the holds the key was tapped while the figure was still busy.

- The first hold and its follow-up lunge carried Yellow from the start into the hut within 1.2 seconds of play.
- One full hold gave a real throw (t 74.6): Green flew out, and Yellow was alone for 1.7 seconds. That is the whole gain.
- The next lunges carried Yellow out through the hole on the left side and to the left edge of the screen by t 79.4. From there Yellow pressed against the edge until the end, about 48 seconds.
- The screen said "Missed!" 36 times, and at the edge still "Arrows: get to the fire." The second is useful. No text says that Yellow faces away from the hut.
- Result: 1.7 against 64.4, one throw each.

## 7. Defects

**D-1. The rule for two red faces is false when the two releases are 35 ms or more apart.** Role: `gameplay-engineer` with `writer-localizer`.
The screen says "Both red? The one who held Space longer throws the other!" Measured with two players face to face, both red, one holding about 200 to 280 ms longer:

| Time between the two releases | Trials | Who threw |
|---|---|---|
| 0 ms | 4 | The one who held longer |
| 35, 50, 61 and 64 ms | 4 | The one who let go **first**, who had held for a shorter time |
| About 60 ms and about 250 ms, the shorter hold let go first | 2 | The one who let go first |

Steps: walk both into the hut, face each other. Green presses, Yellow presses 0.2 seconds later. When both are red, Yellow lets go and Green lets go a moment later. Yellow throws Green. A player who trusts the sentence holds on and loses. Script `probe-release.js`, output `probe-release.txt`.

**D-2. "Warm seconds" can exceed the length of the round.** Role: `writer-localizer`. Steps: hold the hut alone for most of the round; round 2 gave 67.2 in 60 seconds. Capture: the last file of `presser-taps-green/`.

**D-3. "Throws" counts "Same!" for both.** Role: `gameplay-engineer`. Steps: both let go in the same instant; each then has one throw more, and nobody was left in the hut.

**D-4. A walk against the wall gets no answer.** Role: `game-designer`. Steps: from the start walk down to the height of the fire, then straight at it. No text came in 3 seconds.

**D-5. The two-red sentence stays away where it is needed.** Role: `gameplay-engineer`. Steps: begin with a "Same!", then clash again and again. In round 1 it never appeared in 18 further throws, and Green's place for hints stayed empty from t 14.4 on. In rounds 2 and 3 only one of the two players received it, the later winner.

**D-6. The opening screen gives no goal.** Role: `writer-localizer`. Steps: open the page. The goal comes with the clock already running.

**D-7. The restart line names Space only.** Role: `writer-localizer`. Enter works as well, and one press restarts for both, while the opening screen asks both to be ready.

No console error, page error or failed request occurred. Pause stops the round and P resumes it. M changes the sound sign to its "off" picture. The smallest text on the opening, round and result screens is 28 CSS px. The pause screen was read without sizes.

## What worked

- Two presses start the round, and the goal stands in its first frame.
- Every failed act with the key that was tried while free had its own answer: "Hold longer!", "Missed!", "Use a hole!", "Out of breath!".
- "LET GO!" appears when the face turns red.
- Finish, result and restart need no help from outside the screen.

## Limits of this run

- One script played both seats and handled Green before Yellow, a few milliseconds apart. Green's 18 throws in a row in round 1 come from that order, and say nothing about the balance between the seats.
- Touch, phones, other languages, sound, blocked storage and large text were outside this task. Whether sound starts on the first press was not measured.

## What only a person can judge

1. Is being thrown out and walking back again fun for the one who loses, or does he give up? In round 1 Yellow never scored.
2. In a clash of two people, does the loser understand why he lost, and does it feel fair?
3. With two pairs of eyes on one screen, is the red of the face noticed in time, and is the hole in the wall seen as a door?

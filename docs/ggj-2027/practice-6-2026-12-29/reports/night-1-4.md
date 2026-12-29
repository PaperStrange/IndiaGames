# Cold play, night 1-4

Automated demo QA by an agent. No person played.

## Session

- Build: `/home/user/IndiaGames/.scratch/cold-2/index.html`, opened from its file address (`file://`).
- SHA-256: `2a30549472c32a05db8813ce1d92a36897585b446c577aceda302fe6a8d4e579` (computed at 08:30:14 UTC, before any play; the file was not changed).
- Version shown on the title screen: v0.1.0. Language: English. Viewport: 1280 x 720, desktop, keyboard input by real key events (Playwright, Chromium, no emulated touch).
- Clock: first command at 08:30:14 UTC on 29 December 2026. The brief sets hour 0:00 as 00:00 UTC, and the UTC stamps below are the session's own clock.
- Help or prior knowledge: none. Design record, source, tests, handover and earlier reports were not opened. `#game-words` and the accessibility tree were not read.
- Reading method: Phaser text objects of the active scene, visible page text outside the canvas, and figure objects (position and tint) of the play scene.
- Sessions (each its own browser; script files in `/home/user/IndiaGames/.scratch/cold-2-play/`):
  - A: one round from the title (`plan-r1.json`), ended 08:32:59 UTC.
  - B: round 1 repeated, restart on the result screen, round 2 (`plan-s.json`), ended by 08:37:06 UTC.
  - C: one round with the tests of step 5, loser follows the advice, restart by six fast Space presses (`plan-t.json`), ended 08:39:29 UTC.
  - D: reload during a held key (`reload.cjs`), 08:40:04 UTC.
  - E: restart timing on the result screen (`gate.cjs`), ended 08:41:23 UTC.
  - F: one restarted round (`plan-u.json`), ended 08:44:10 UTC.

## Opening screen, before any input (written before the first round)

Visible text, word for word (read at 08:30:32 UTC, 5 seconds after load):

- "OUT YOU GO!"
- "Throw the other one out!"
- "Be alone inside. Most warmth wins!"
- "2 players"
- "Both players press to start"
- "Press Space or tap here" (left) and "Press Enter or tap here" (right)
- "Green   Move: W A S D   Hold, let go: Space / Touch: left half, 2nd finger holds"
- "Blue   Move: arrows   Hold, let go: Enter / Touch: right half, 2nd finger holds"
- "Pause: P   Mute: M"
- "Language (L): English", "v0.1.0"

My reading before play:

- What wins: unknown from the text. "Most warmth wins" is the only line that names a winner, and "warmth" is not explained on this screen.
- What each key does: W A S D and the arrows move a figure. Hold Space (green) or Enter (blue) and let go to throw, which is what "Throw the other one out!" suggests.
- What I would try first: press Space and Enter to start, move inside the room, then hold and release a key.

## After the first round (written after session A, 08:32:59 UTC)

- What wins: the player with more warmth when the time runs out. A lead under 1.0 is a draw. The play screen states this from its first frame ("Last 10 seconds count double. A lead under 1.0 is a draw."), not the title screen.
- Why a throw works or fails: both throws of session A gave "Missed!". The green figure stayed on row y 300 and the blue figure on row y 456, so a throw along one row could not meet the other figure. The screen did not say that rows matter. I had not seen a hit, so I cannot say what a throw does to the score.

## Rounds

Times are seconds from the first key of each session. Labels read from the result screen.

| Round | Session | Start | End | Green | Blue | Result text |
|---|---|---|---|---|---|---|
| 1 | A | 3.5 s | 64.8 s | Warmth 0.7 | Warmth 0.0 | "Time!", "Threw out ×0" both, "New holes 0", "A draw: less than 1.0 apart" |
| 1 (repeat) | B | 3.4 s | 64.7 s | Warmth 0.8 | Warmth 0.0 | same lines, draw |
| 2 | B, restarted with Enter | 69.8 s | by 132.3 s | Warmth 0.0 | Warmth 63.4 | "Blue wins" |
| 3 | C | 3.8 s | 67.8 s | Warmth 0.0 | Warmth 64.8 | "Blue wins". Green threw once after the advice and missed. |
| 4 | F, restarted with Space | about 69.0 s | 129.9 s | Warmth 0.0 | Warmth 0.0 | "A draw: less than 1.0 apart". My keys for green fell on the result screen, so this round was not a clean test of the loser's advice. |
| A-blue | F, first round | 3.4 s | about 64.5 s | Warmth 0.0 | Warmth 69.2 | "Blue wins" |

Restart from the result screen:

- Space pressed 0.5, 1.1 and 1.6 seconds after "Time!" (session E) did nothing. Space pressed 2.1 seconds after "Time!" started a new round. Session B: Space at about 1.9 seconds did nothing, Enter at about 5 seconds started a round. Session C: six fast Space presses at about 5 seconds started a round.
- The line "Press Space or Enter, or tap, to play again" was not seen in session E before 2.0 seconds, and it was seen when the presses started to count.
- The round after a restart starts with the timer at 60 and the scores at 0.0.

Numbers against labels:

- "Warmth" on the result screen equals the in-play "Green" or "Blue" counter at the end (0.7, 0.8 and 64.8 checked against the play counter).
- "Threw out ×0" is 0 in every round. No throw hit in any round, so 0 is consistent with the play log. No hit was seen, so the count of hits is untested.
- "New holes 0" is 0 in every round. The word "holes" appears on no other screen, and I could not say what a hole is.

Warmth behaviour I could measure (positions are the figure's centre in pixels, on the play scene):

- Green walked from x 300 to x 480 on row y 300 in about 1 second and gained 0.8. Then it stood still at 480 for about 60 seconds with no gain.
- Green stood at x 300 for about 3 seconds right after a restart (session B) and for about 6 seconds (session F): no gain.
- Green walked left from x 300 to x 54 on row y 300 and held the key for 3 seconds against the wall: no gain for about 15 seconds in total.
- Blue stood at x 978 on row y 456 for whole rounds (sessions A and F): 0.0 every time.
- Blue walked from x 978 to x 606 on row y 456 and gained about 1.0 per second from then on (session B, round 2, and session F). After its throw at x 732 (session C), it gained at the same rate.
- From 10 seconds left, the play screen shows "×2" and the gain doubles.

I could not connect these gains with "alone" or "inside", since no wall, room or border is visible on the play screen.

## Defects

| # | Defect | Steps | Expected | Happened | How often | Class |
|---|---|---|---|---|---|---|
| D1 | Warmth gain does not match the one line that explains it | Session A: green D for 1 s, then stand still. Session B round 2: blue ArrowLeft 1.5 s, stand still. | A visible reason for each gain or no gain | Gains at x 480 (green) and x 606 to 732 (blue) but none at x 978 (blue), x 480 (blue) or x 300 after restart (green) | Each case I checked, 5 in all | confuses |
| D2 | Throws give "Missed!" with no reason, and none hit | Session A: green D 1 s, blue ArrowLeft 1 s, green Space 1.5 s, blue Enter 1.5 s | A throw that meets the other figure hits, and a miss says why | Every throw gave "Missed!", the figures on rows y 300 and y 456 | At least 8 throws in sessions A, B, C and F, 0 hits | blocks (tentative: no hit seen, cause unknown) |
| D3 | Restart prompt absent for about 2 s, presses before it ignored without feedback | Let the result screen run. Press Space at 0.5 s | A press gives an answer, or the prompt shows at once | No change, no text. Accepted from 2.0 s | 4 of 4 presses before 2 s ignored, 3 of 3 presses after 2 s accepted | confuses |
| D4 | "Use a gap!" and "New holes" are unexplained | Session B round 2: blue walks to x 606 and holds Enter for 1 s | The screen names the gap or the hole | "Use a gap!" appeared once at 79.9 s in session B; "New holes 0" stayed on all 6 result screens | 1 and 6 | confuses |
| D5 | Mute gives no visible sign | Press M during play, press M again | A visible state (for example a "Muted" label) | No text changed. I cannot hear, so the sound is untested | 2 of 2 presses | small |
| D6 | Figure moved after the pause began (to check) | Session C: hold D 800 ms and press P during the hold | The figure stops when "Paused" shows | The screen showed "Paused" at 9.9 s; the green figure moved from x 126 at 9.8 s to x 156 at 12.8 s, and the timer stayed at 55 | 1 try | small, to check |
| D7 | Reload during a hold resets to the title with no notice | Session D: hold D and Space, reload at 0.7 s | Reset with no notice is acceptable if stated | Title screen, scores gone | 1 of 1 | small |

Other checks:

- Pause: "Paused" and "Press P or tap to continue" showed, and the timer stopped. Resume with P works.
- Wall: a figure held against the left wall stopped at x 54 and did not move further, with no message.
- Both seats held at once (session C): both "RED!" labels appeared, green released first at 8.7 seconds and blue at 9.0 seconds. Both figures started their dash at 9.07 seconds, so green's dash came about 0.4 seconds after its own key came up and about 0.05 seconds after the second key. One try.
- Title: after Space alone, the green start line showed "Ready". The screen does not say what "Ready" waits for. One try.

## Console

- Sessions A to F: 0 page errors, 0 console errors, 0 failed requests.
- Opening-screen probe: 2 console warnings "The AudioContext was not allowed to start. It must be resumed (or created) after a user gesture on the page." and 4 GL driver messages "GPU stall due to ReadPixels". These are warnings, and they came from the probe run only.

## Weakest places for a newcomer

1. A throw: the screen says "Let go TOWARDS the other!" and then "Missed!", and the rows and the reach of a throw are never shown.
2. The warmth: "Be ALONE INSIDE to get warm" is the only rule, and no room, wall or border can be seen, so a newcomer cannot tell why the counter moves or stops.
3. The restart: no prompt for about 2 seconds after "Time!", and presses in that window give no answer.

## What I did not try

- Touch and phone: none. No viewport other than 1280 x 720. Reduced motion, 200% text, `ja` and `zh-Hans`, blocked storage, network throttling: none.
- A throw that hits: none reached a hit, so the scoring of hits and "Threw out" was not tested.
- Language switch with L, and a full round in which both players play to win.
- Long pause (over 3 seconds while holding a key), rapid input on the title transitions, and a stress round with a player who waits on the start line.
- The sound: unknown, since I cannot hear.
- Read of `#game-words` and the accessibility tree: not done in this run.

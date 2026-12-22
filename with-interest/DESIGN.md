# With Interest

The design record of this game. The fuller prompts live in `templates/game-demo/` (01 concept, 02 player journey, 03 systems, 04 art and UX); move into them when the game continues past its first playable. An unknown field stays visibly unknown.

## Brief

- Theme or brief: "Borrowed", a practice theme drawn for rehearsal 1 of the preparation for Global Game Jam 2027 (`docs/ggj-2027/REHEARSAL-1.md`). The owner picked this pitch on 14 December 2026. The rehearsal lasts about four hours.
- Who it is for and why they would play (hypothesis): a visitor at a jam showcase, or someone who opens a jam entry in a browser, alone, with a minute to spare, on a keyboard, a phone or a gamepad. They would play for a 45-second chase in which each rescue is their own choice and its price stays on screen.
- How it differs from what they could play today (hypothesis): in the arena-dodge and arena-survival games on a jam's page, the danger grows by a clock or by waves the designer set. Here a chaser gets faster only when the player borrows from it, and it carries the count of its loans where everyone can see it.
- The distinctive experience (hypothesis, one sentence a stranger understands): whatever catches you is something you borrowed from, and it wears the count. I expect the player to say "I did this to myself".
- The verb (what the player's hands do every second): borrow, with Space, a quick tap, a second finger or gamepad button A. Steering places the player, and the place decides who lends: the nearest shade.

### The four pitch questions

| Question (`docs/ggj-2027/RESEARCH.md`) | Answer |
|---|---|
| The sentence a booth visitor hears | Borrow your chaser's speed; it takes it back with interest. |
| What a bystander sees in the opening ten seconds | A line snaps from the player to the first chaser, the chaser stops as an outline and the player surges. Two seconds later the chaser wakes with a mark above it and moves faster. |
| The meaning of the theme that the rule is built on | A debt that grows. |
| Who plays | One person. |

## Scope

For a rehearsal of about four hours. Each item is something a player can see or do.

- Must (a complete loop: start, play, end, restart):
  1. Start: the title screen shows the game's name, its one sentence and the controls. Space, a tap or a gamepad button starts a round.
  2. Move: arrow keys, WASD, a held finger or a gamepad stick steer. Touching a mote scores, with the number shown at the mote and the total on screen.
  3. Chase: shades come in from the edges and home in on the player. Touching a shade that is not lending costs one of three lives, with a sound, a flash and one heart gone.
  4. Borrow: Space, a quick tap, a second finger or gamepad button A takes a loan from the nearest shade that is not lending. That shade stops, is drawn as an outline and cannot hurt. A tether joins it to the player. For 2 seconds the player is faster and each mote scores one and a half times as much, and a timer at the player shows how much of the loan is left.
  5. Pay: when the loan ends, the player's speed returns, and the lender wakes faster for the remainder of the round with one more visible mark. One loan runs at a time; a press during a loan gets a visible and audible refusal.
  6. Learn: one line on the play screen asks the player to move, the next asks them to borrow, and each disappears once the player has done it.
  7. End: the round ends after 45 seconds or with the third lost life. The result screen says which, and shows score, motes and loans.
  8. Restart: Space, a tap or a gamepad button on the result screen starts the next round.
  9. Languages: every line on screen exists in English, Japanese and Simplified Chinese, and L on the title screen switches. The Japanese and Simplified Chinese lines are agent drafts.
- Should:
  1. The price at the moment it is charged: when a loan ends, the lender's new speed rises from it as a number, with a sound of its own.
  2. A lender that looks as fast as it is: marks that read from two metres, and a trail that lengthens with each loan.
  3. A warning in the last second of a loan, seen and heard, so the return to normal speed is expected.
  4. Separate sounds for borrowing, for the end of a loan and for a refused press. The owner approves them by ear.
  5. The result screen names the debt: the highest mark count of the round, and, when a lender took the last life, how often the player had borrowed from it.
  6. The best score of the session on the title and result screens.
- Could:
  1. Music that tightens as the marks on the field add up.
  2. A one-line verdict on the result screen, chosen by the number of loans taken.
  3. A seed of the day, so two visitors can compare the same round.
  4. Gamepad vibration when a loan ends.
- Cut first: everything under Could, then Should items 6, 5 and 3, in that order. The tether, the outline, the marks and the loan timer stay in every build, because they are the rule on screen.

## Tuning

The numbers live in `src/tuning.js`. Speeds are in world pixels per second in an arena of 1280 × 720. The "in force" column holds the value of `src/tuning.js`, with which the bots table under Evidence was measured. The "expect" column holds the designer's expectation at the opening values, before any run.

| Number | Opening value | In force | What I expect it to do in play | Raise when | Lower when |
|---|---|---|---|---|---|
| Loan time | 3 s | 2 s | The player covers up to about 2,000 pixels in one loan, enough to reach any point of the arena from any other, and the lender stands still for the same time. A round holds at most 14 loans end to end. One second of borrowed speed costs interest step ÷ loan time, about 12 of lender speed. | Lives are lost in the second after a loan ends, among the shades the player borrowed to escape. First-time players miss the surge. | Always borrowing wins outright (next section). The last second of a loan passes with nothing left to reach. |
| Player top speed and acceleration during a loan | × 1.6 (420 → 672, 3,000 → 4,800) | × 1.6 | The surge shows at a glance, and a borrowing player outruns every lender, including one at the maximum. | The owner cannot feel the change at the moment of borrowing. A bystander cannot tell a borrowing player from another without the tether. | The player overshoots motes and runs into the arena's edge during loans. A finger on a phone cannot keep up. The value stays high enough that 420 × the factor exceeds the lender maximum. |
| Mote score during a loan | × 2 | × 1.5 | The reason to borrow when nothing is close. With the extra ground covered, a second on a loan is worth between two and three times a second without one. | Never borrowing wins outright after loan time and interest have been changed. People borrow only when cornered. | Always borrowing still wins outright with the interest step at 105 or more: × 1.5. |
| Shade base speed | 110 | 110 | A shade that never lent moves at about a quarter of the player's speed and crosses the arena's width in about 12 seconds. Every fast shade on screen is one the player made fast. | The opening ten seconds hold no pressure, and the first loan happens only because the hint asks for it. | Shades with no mark still catch the never-borrow bot after arrivals have been thinned. |
| Interest step | 35 per loan | 105 per loan | 145 after one loan, 215 after three, 320 after six. A first loan from any shade costs close to nothing. The price shows only on a shade used again and again, and after three loans that shade moves at half the player's own speed. | Always borrowing wins outright. In the owner's three-loan test the shade is left behind without effort. | Never borrowing wins outright. A player is caught by a lender with one or two marks. |
| Lender speed maximum | 320 | 530 | Reached at the sixth loan from one shade. It lies below the player's own 420, so in open space every lender can be outrun with no loan; lenders catch by cutting corners and by numbers. From the maximum on, a further loan from that shade adds a mark and no speed. | Always borrowing wins outright. A lender at the maximum is outrun with no loan. Players keep borrowing from one shade that is at the maximum. The value stays below the borrowing player's 672. | A lender at the maximum catches a player who is on a loan. |
| Round length | 45 s | 45 s | Room for at most 14 loans, and time for the earliest lenders to come back. | Shades with three or more marks appear only in the last ten seconds, so a debt has no time to return. | The picture stops changing before the end: the same circling for ten seconds or more. |

Kept from the starter, and used by the reading in the next section:

| Number | Value | What I expect it to do in play | Change when |
|---|---|---|---|
| Player's own top speed, acceleration, lives | 420, 3,000, 3 | The player with no loan is faster than any shade at the opening values. | These stay while loan time and interest are being set. |
| Shade arrivals | The first at second 2, then one every 2.4 s, shortening to 0.9 s: about 35 in a round | A crowd of slow shades by mid-round. It presses on a borrower and a non-borrower alike, and it spreads about fourteen loans over so many lenders that few reach three marks. | One every 4 s for the whole round (11 in a round) when the never-borrow bot is caught on two of three seeds. Back toward the starter's values when fewer than two shades are on screen at second 10. |

## Riskiest assumption

"Borrowing is a decision": a player who chooses when to borrow, and from whom, ends ahead of one who borrows at every chance and ahead of one who never borrows.

`npm run bots` plays two policies on the same three seeds, "always borrow when a shade is close" and "never borrow", and prints score, motes, loans, lives left and seconds survived per run, with the averages per policy.

**Two conditions make the table readable.**

- The never-borrow bot reaches second 45 on at least two of the three seeds. When it is caught more often, shades that never lent are doing the catching and the table says nothing about debt. Shade arrivals then go to one every 4 seconds for the whole round. A never-borrow bot that is still caught after that is a question about the bot's steering, for the engineer.
- The always-borrow bot takes at least one loan per 5 seconds survived, which is 9 or more in a full round. With fewer, the distance that the bot treats as "close" is widened.

**The reading, from the two average lines.**

| Always-borrow average | Reading | What it means |
|---|---|---|
| Score above never-borrow's, and more than 34 seconds survived | Always borrowing wins outright | The debt collects too late or never. Pressing Space at every chance is the best play. |
| Score above never-borrow's, and 15 to 34 seconds survived | Supports the assumption | A loan pays and a loan costs: the eager borrower earns faster and loses a quarter of the round or more. |
| Score at or below never-borrow's, or fewer than 15 seconds survived | Never borrowing wins outright | A loan costs more than it earns, or the earliest loans already end the round. |

The line at 34 seconds is three quarters of the round. A second on a loan is worth between two and three times a second without one, so a player who borrows half as often and finishes the round beats an eager borrower who is caught before second 30 to 34. The line at 15 seconds is one third of the round, which is five loans at most.

Three seeds are few. An average within 5 seconds of either line is undecided, and six further seeds settle it before any number changes.

**The numbers to change.** Loan time and interest come before any art: art, sound and text for the loan start once the table reads "supports".

- Always borrowing wins outright: interest step 35 → 105, lender speed maximum 320 → 530, loan time 3 s → 2 s, all three together. Three loans then bring a lender level with the player's own speed (110 + 3 × 105 = 425 against 420). The fourth reaches the maximum, which lies above the player's own 420 and below the borrowing player's 672, so a deep debt is escaped only on borrowed speed. One second of borrowed speed costs about 52 of lender speed, and a round holds up to 21 loans.
- Never borrowing wins outright at the opening values: interest step 35 → 20 and loan time 3 s → 4 s; the lender speed maximum stays.
- Never borrowing wins outright after a change made for the other case: each of the three numbers goes halfway back to its previous value (interest step 70, lender speed maximum 425, loan time 2.5 s).

**What I expect from the first run at the opening values:** always borrowing wins outright. A lender at its maximum of 320 is slower than a player with no loan, and about fourteen loans spread over some thirty-five shades leave most lenders at one or two marks.

**For the owner's hands:** borrow three times from the same shade, then try to outrun it. Does a loan feel like a decision with a price? At the opening values that shade moves at 215 against the player's 420.

## Evidence

- Agent checks (what was run, on which commit):
  - Label: automated engineering evidence by an agent. Date 2026-12-15, commit 462179f (the commit the checks ran on).
  - `npm run check` passed: 12 unit tests passed, 0 failed; the Vite build succeeded; 21 browser checks passed with no page errors, console errors or failed requests.
  - `npm run bots` (seeds 1, 2, 3; one round at a time; game clock within -0.18 to 0.05 s of real time at 59 to 60 frames per second):

    ```
    always-borrow  seed 1  score 1560  motes 45  loans 17  lives left 3  lives taken by marked shades 0  lives taken by shades that never lent 0  survived 45.0 s
    always-borrow  seed 2  score 750  motes 33  loans 16  lives left 3  lives taken by marked shades 0  lives taken by shades that never lent 0  survived 45.0 s
    always-borrow  seed 3  score 690  motes 33  loans 18  lives left 1  lives taken by marked shades 1  lives taken by shades that never lent 1  survived 45.0 s
    never-borrow  seed 1  score 740  motes 37  loans 0  lives left 3  lives taken by marked shades 0  lives taken by shades that never lent 0  survived 45.0 s
    never-borrow  seed 2  score 510  motes 34  loans 0  lives left 3  lives taken by marked shades 0  lives taken by shades that never lent 0  survived 45.0 s
    never-borrow  seed 3  score 560  motes 34  loans 0  lives left 3  lives taken by marked shades 0  lives taken by shades that never lent 0  survived 45.0 s

    always-borrow  average of 3 seeds  score 1000.0  motes 37.0  loans 17.0  lives left 2.3  lives taken by marked shades 0.3  lives taken by shades that never lent 0.3  survived 45.0 s
    never-borrow  average of 3 seeds  score 603.3  motes 35.0  loans 0.0  lives left 3.0  lives taken by marked shades 0.0  lives taken by shades that never lent 0.0  survived 45.0 s
    ```

  - Tuning in force (`src/tuning.js`): loan time 2 s; mote score during a loan × 1.5 (`moteScoreMultiplier`); interest step 105 speed per loan (`interestSpeedPerLoan`); lender speed maximum 530 (`shade.maxSpeed`); the first shade at 2 s, then a gap of 2.4 s that shortens by 0.05 s with each second of the round, down to 0.9 s; shade base speed 110.
  - Reading: the first row of the reading table applies, "Always borrowing wins outright" (score 1000.0 against 603.3, and 45.0 seconds survived, above 34). Both conditions for a readable table hold: the never-borrow bot reached second 45 on 3 of 3 seeds, and the always-borrow bot took 16 to 18 loans per round, at least 9. Every change that this record names for that reading was in force: interest step 105, lender speed maximum 530, loan time 2 s and mote score × 1.5. The record names no further change for it.
  - Four runs of `npm run bots` on the same rules, tuning and seeds, average scores of three seeds:

    | Run (UTC) | Always-borrow | Never-borrow | Ratio | Record |
    |---|---|---|---|---|
    | 15 December 2026, 00:25 | 528.3 | 446.7 | 1.18 | `jam-readiness-2026-12-22/rehearsal-1.md`, part 3, on branch `ccr-b5f9f96b-8jmijd` |
    | 15 December 2026, 05:04 | 1000.0 | 603.3 | 1.66 | The table above |
    | 22 December 2026, 02:36 | 703.3 | 476.7 | 1.48 | The same part of `rehearsal-1.md` |
    | 22 December 2026, 03:02 | 813.3 | 456.7 | 1.78 | This row: commit 467526e, game clock within 0.04 s of real time at 59 frames per second |

  - Reading of the four runs: always-borrow scored higher in every run, and every round lasted the full 45.0 seconds. The ratio moved between 1.18 and 1.78 on identical rules. Three seeds in the browser support the direction of a comparison and leave its size open.
- Human sessions (who watched whom, on which build): none yet
- This record: design text by an agent, written on 14 December 2026 before the first playable. Every statement about fun, clarity or the wish to play again is a hypothesis until a person plays. The expected effects under Tuning and Riskiest assumption come from arithmetic on the numbers and from a kinematic model that the designer ran outside the game.

## Iteration speed

Filled in after each working session. The owner uses these numbers, together with market feedback, to judge whether Godot or Unity would serve better than the browser.

- Brief or theme received → first playable:
- Typical time from "change requested" to "change checked in a browser":
- Hours spent on tooling, and on what:
- What a player or visitor asked for that a browser canvas does poorly:

## Lessons

Five lines after each rehearsal.

## Credits and tools

- People: the owner (solo developer)
- AI tools used and for what: Claude agents for design text, code, tests and this record, directed by the owner; no AI-generated images, audio files or other assets
- Third-party assets (name, author, licence, link): none
- Libraries: Phaser, Tone.js, i18next, Vite (see `package.json` for versions and each package for its licence)

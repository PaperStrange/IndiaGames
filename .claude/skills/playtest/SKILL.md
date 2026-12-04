---
name: playtest
description: Check and cold-play a jam game - run its automated checks, then have the playtester agent play it in a real browser as a first-time player, and turn the findings into a short fix list. Use after a playable milestone, when the owner asks "does it work" or "playtest it", and before shipping.
---

# Playtest

Input: a game slug under `jam/games/` (or `starter`). If none is given and there is exactly one game, use it; otherwise ask.

1. Run `npm run check` in the game folder yourself. If it fails, stop: report the failure and hand it to `gameplay-engineer`. A cold playtest of a broken build wastes the round.
2. Launch one `playtester` agent with only: the game folder path and "play this cold and report". Do **not** include the design, the goal, the controls or what changed — a cold read is the point. For a wider look, launch two more in parallel with a single constraint each: "touch only, phone-sized portrait viewport" and "Japanese then Simplified Chinese".
3. Read the report and its screenshots yourself. Reproduce the top problem before accepting it; discard findings you cannot reproduce and say so.
4. Give the owner:
   - one line: can a stranger start, understand, finish and restart?
   - the top three fixes, each with the file owner who should take it;
   - what the agents could **not** judge (fun, feel, how the audio sounds) as two or three things to try by hand, with the URL and command to run the game.
5. Ask the owner which fixes to take, then route them to the owning agents. Do not start fixing before they answer unless it is a crash or a build failure.

Never present agent play as player feedback. It is a check that the game runs and explains itself on screen, nothing more.

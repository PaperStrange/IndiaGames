# Line Rider: the ride shows where the line was poor

Part of [What makes a player draw a second line](../README.md), which explains the marks [S], [Q], [E] and [I]. No person played for this record.

## Sources read in full

| Source | What it is |
|---|---|
| [Q&A: Riding The Lines With Bostjan Cadez](https://www.gamedeveloper.com/game-platforms/q-a-riding-the-lines-with-bostjan-cadez), 11 April 2008 | The maker's own account |
| [JayIsGames review](https://www.jayisgames.com/review/line-rider.php), 23 September 2006, with its 145 reader comments up to 2010 | A review of the first version, and players of the first weeks |
| [Interview: Malizma - Gamification](https://lineriderreview.substack.com/p/interview-malizma-gamification), 29 November 2023 | A maker of tracks |
| [Line Rider Mobile Review](https://www.pocketgamer.com/line-rider-mobile/review/), 27 September 2007 | A version with puzzle levels |
| [Line Rider 2: Unbound interview](https://www.siliconera.com/line-rider-2-unbound-out-of-limbo-and-into-interviews/) | The producer of the console version |
| [People are still making unbelievable Line Rider tracks](https://www.pcgamer.com/12-years-later-people-are-still-making-unbelievable-line-rider-tracks), 6 November 2018 | A press article |

The comments are the words of people who chose to write under a review. They show which reasons exist and give no measure of how common each reason is.

## What the sources say

1. **It has no goal of its own.** The maker calls it a game "which isn't even a game".
2. **The first version had no eraser, and the maker liked it so.** "It really forces you to put in some effort. In my opinion, the fact it didn't have an eraser made it more addictive." Players asked for an eraser again and again, and the maker announced one for the next version.
3. **Players set a ladder of goals.** The review lists four, because two readers said that the toy needs objectives: a ramp without a crash, a jump with a smooth landing, a loop, a backwards loop. Readers add a flip, many loops in a row, and a track that never ends.
4. **The fragile rider is the pull for some.** "The fact that the guy is so fragile is what makes it so addicting." Another player made a loop at the first attempt, could not repeat it, and tried "something like 20 times".
5. **The fragile rider is the end for one other.** A player who lost the rider on every curve writes: "I can literally not do ANYTHING".
6. **The work is a circle.** One player describes a trick as "Test it. Fix it. Repeat until it works."
7. **Players ask for cheaper retries.** They want undo, a pause at the place of the next jump, and a way to skip the part that already works, so that "every time you add a new section you don't have to wait for 2 minutes until it gets there". The maker's answer is a flag that starts the ride from a chosen moment.
8. **Other people give the score.** The maker: YouTube's view count "was a kind of 'high score' of the game". Players post videos under the review and answer each other with "beat that".
9. **Goals from outside can also take the pleasure away.** The maker of tracks describes the pull as a question to oneself, "How do I make Bosh survive?", and says that competition "sucked the fun out of quirk".
10. **Freedom without help is tiring, and the hand matters.** The mobile version has levels with flags to collect. Its reviewer finds the use of the special lines too free: "Without a scaffold, building a successful track is an interminable process of trial and error". On a phone's keys, "without the fluidity of mouse or stylus", the reviewer misses "the joy of dashing and sweeping the lines onto the screen".

## What the page reports

[Q] linerider.com, version 2270.0, 24 December 2026, 1280 × 800. The script and its report stand at commit `d703329`, in `docs/competitor-learning-2026-12-24/working/`.

- The editor opens with a short "Quick Start": draw a line, press play, press stop "when you feel the rider is finished". It names no goal, no score and no result.
- During the ride the page shows no text. After a movement of the pointer it shows the running time and the controls.
- No text says whether the rider stayed on the sled. The picture alone carries the result.
- After "stop" the time goes back to zero and the drawing tools return. With a flag set during the ride, "stop" goes back to the flag.
- The first use of the eraser brings one new sentence, which names the keys for undo and redo.

## The earlier hands-on journey

[E] An agent built a slope, a return ramp, a gap and a repair in a local copy of the official version 2262.0 on 2 December 2026 ([record](https://github.com/PaperStrange/IndiaGames/blob/18b4ab092988029582044e79473eeeac724a78e2/docs/gamejam/next-iteration-2026-12-02/records/line-rider-agent-2026-12-02.md)). Two of its observations bear on the question. After the first slope worked, the agent went on to a ride that comes back; it had read the JayIsGames review before the play, and the review's list influenced that goal, so this is no sign of a goal that arises by itself. And an undo during a paused ride put the rider back on the line at the same moment, so the repair could be judged at the place of the failure.

## Reading of the notebook studio

[I] Three things bring the second line: a result at a place, a first line that stays, and a next goal that the player chooses. The missing eraser made each line count, and the tools for cheap retries came later, at the wish of players. The same fragility attracts one player and ends the play of another.

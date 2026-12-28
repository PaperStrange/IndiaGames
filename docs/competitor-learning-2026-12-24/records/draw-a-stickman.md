# Draw a Stickman: the story asks for the next drawing

Part of [What makes a player draw a second line](../README.md), which explains the marks [S], [Q], [E], [C] and [I]. No person played for this record. The free web episodes and the paid EPIC games are different games, and each statement names the one it speaks of.

## Sources read in full

| Source | What it is |
|---|---|
| [Developer Spotlight: Chris Nation / Phil Williams](https://www.horizoninteractiveawards.com/news/article/developer-spotlight-chris-nation-phil-williams-hitcents-draw-a-stickman) | The makers of the website |
| [Exclusive Interview with Hitcents](https://gameluster.com/exclusive-interview-with-hitcents/) | The makers of EPIC |
| [Draw a Stickman: Epic Review](https://gamegrin.com/reviews/draw-a-stickman-epic-review), GameGrin, 19 December 2013 | Review of EPIC on Windows |
| [Draw a Stickman: EPIC Review](https://www.purexbox.com/reviews/xbox-one/draw_a_stickman_epic), Pure Xbox | Review of EPIC on Xbox One |
| [Draw a Stickman: Epic Review](https://www.thexboxhub.com/draw-a-stickman-epic-review/), TheXboxHub | Review of EPIC on Xbox One |
| [EPIC 2 Switch review](https://www.pocketgamer.com/draw-a-stickman-epic-2/draw-a-stickman-epic-2-switch-review-you-dont-have-to-be-an-artist-to-paint-this/), Pocket Gamer | Review of EPIC 2 |
| [Draw your way out of trouble](https://www.windowscentral.com/draw-your-way-out-trouble-drawastickman-epic), Windows Central | Review of EPIC |

## What the sources say

1. **The idea is the figure that comes to life.** The makers began with "what if you could draw a stickman and he would come to life?" They built the website to be passed on, and they name as its key "something unique that people wanted to share and talk about".
2. **The web episodes are a story with gaps.** The makers call the website "a kind of animated mad libs with drawing".
3. **In the paid games any shape passes.** A reviewer who was asked for a cloud drew "a confused one-legged pirate sheep", and it rained all the same (GameGrin). The player "does not even have to draw the required shape in order to progress" (Pure Xbox). "You can literally draw anything and it'll work" (TheXboxHub). A plain "T" does "the same job as something super detailed" (Pocket Gamer).
4. **Two reviewers then drew with less care.** "If the game isn't bothered about what I draw though, why should I" (TheXboxHub). Keys and axes "were reduced to single lines to save me effort" (GameGrin).
5. **Where the place of a drawing counts, it is felt.** The GameGrin reviewer set the figure on fire several times by drawing past the edge, and found it frustrating with a mouse. The Pure Xbox reviewer burned a landscape and its animals with a drawn fire, and "acted a little more carefully after that".
6. **Drawing the same thing again is a burden.** After a death the level starts again with everything reset. GameGrin calls it "the same agonising process of redrawing that key"; Pure Xbox reports that the key turned into random shapes, because it had to be drawn over and over.
7. **Reasons to play a level again have nothing to do with the line**: hidden collectibles, new colours for the figure, more than one route (GameGrin, TheXboxHub).
8. **The player's own figure is what the reviewers like.** "Immediately adorable" (Pure Xbox). A player who is bored with the figure "can always re-draw things" (Windows Central).

## What the web page does

[C] Episode 1, drawastickman.com, the page's own scripts on 26 December 2026 (`DrawArea.js`, `PathGroup.js`, `XMLAnim8.js`, `Stickman.js`):

- The button "done" does nothing while the drawing holds no stroke. With one stroke or more, it hands the drawing to the story as the figure, the key, the egg, the sword, the cloud or the drain. No step compares the drawing with the object that was asked for.
- The figure needs two feet that the script can find, so that it can walk. By the reading of the code, a figure without them, such as one upright stroke, is never set, and the story stops at the key. No run tried this.
- A second button clears the whole drawing before "done". There is no undo for a single stroke.

[Q] Episode 1, 24 December 2026, 1280 × 800; the script and its report stand at commit `d703329`, in `docs/competitor-learning-2026-12-24/working/`. The page gives its instructions as pictures, and the report holds their file names. A figure of five strokes was accepted. The page then showed a box and asked for a key, and one straight line brought the "done" button. After the click a script of the page raised an error, and no further prompt came in the remaining two minutes. The cause is unknown, and the agent chose the place of the stroke without seeing the picture.

[E] An agent played episode 2 from start to end on 25 November 2026 ([record](https://github.com/PaperStrange/IndiaGames/blob/abb98ab2d1e5871bf51137a2eb71f75b205951ea/docs/gamejam/competitor-plays-2026-11-24/records/session--draw-a-stickman-agent-2026-11-24.md)). Its captures show the figure, part of a ladder, a costume, the prompt that asks for a weight, and a page for sharing at the end. The drawing of the weight has no capture.

## Reading of the notebook studio

[I] The next drawing comes from the wish to see what happens next. A player who draws with care does so for the figure, because it is their own and other people will see it. For a tool that passes in any shape, the care goes. A second attempt at the same drawing happens only after a loss that has nothing to do with the drawing, and there it is a burden.

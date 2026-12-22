# Look notes: pixel art family

Read on 22 December 2026, from page text only. No picture was opened. A statement marked "inferred" is mine; every other statement comes from the source named beside it. Quotes from Japanese carry my own translation. Steam figures are the ones the store page showed on 22 December 2026.

## Mina the Hollower

**Sources**

- https://www.yachtclubgames.com/blog/the-art-of-the-game/ — "The Art of the Game", Yacht Club Games (no person named), posted 20 May 2026, first published 24 February 2022 as a Kickstarter update. Read in full. The page states that its images "are no longer representative of the current state" of the game.
- https://80.lv/articles/inside-mina-the-hollower-s-six-year-journey-to-become-one-of-2026-s-best-games — "Inside Mina the Hollower's Six-Year Journey to Become One of 2026's Best Games", David Jagneaux with David D'Angelo, 28 May 2026. Read in full.
- https://store.steampowered.com/app/1875580/ — store page. Read in full.

**Why it is trending**

- Steam: 6,847 English reviews, "Very Positive"; 1,399 recent reviews, "Very Positive"; Metacritic 90; released 28 May 2026.
- 80.lv on 28 May 2026: 92 on Metacritic, "the highest-rated game of 2026 so far".

**The look in measurable terms** (Yacht Club post unless named)

- Canvas: 256 x 144 pixels, against 160 x 144 on the Game Boy. "Each pixel is very impactful!" That equals 32 x 18 cells of 8 x 8 pixels (my arithmetic).
- Inks: one palette of 64 colours made by the team, with "like-colors" combined "into distinct gradients". Reason for a limit: "When you only have 3 blue hues to pick from, it makes the choice a simple one!"
- Inks per cell: at most 4 colours in each 8 x 8 cell, black and transparency included. "This means sprites are generally limited to 2 colors."
- Inks per portrait: always on a black backdrop, so no transparency is needed and one more colour is free.
- Highlight: eggshell as the main highlight of the whole game. The team stayed away from the yellow highlight that defines one of its inspirations, which "sets the visual identity of our game apart". Highlight colours vary somewhat from sprite to sprite.
- Two levels of saturation: ground tiles take "cool, earthy tones"; "reserving saturated hues for sprites and gameplay objects, with which the player directly interacts, pops them to the foreground".
- Shape language: "weathered and cracked patterns you might see in nature" on each ground tile. The model the team names is an older game with many one-off tiles; "that attention to detail is something we're trying our best to infuse".
- Frame of the screen: black is the predominant colour of the HUD.
- Type: the sources say nothing.
- Motion: 60 frames per second; parallax layers; a per-row offset of the background ("scan line effect") for transitions and atmosphere; "very specific use of programmatic scaling or rotation"; no 3D and no anti-aliasing. Animation is drawn in Pro Motion (80.lv).
- Rule that breaks harmony on purpose: a sprite may carry one extra colour where the sprite is divided along the 8 x 8 grid, for example a helmet or a weapon. Use named by the makers: "a large Boss ends up being one color, but their weapon is another. You instantly know what to avoid in battle."
- How strictly it is held: "we did stick to it loosely" (D'Angelo, 80.lv). "The more important part is having rules and guidelines that everyone on the team is adhering to."

**Family:** pixel art (handheld console of about 2000).

**Structure a code-drawn 2D browser game could carry** (inferred)

- One canvas of 256 x 144 drawn at whole-number scale: x4 gives 1024 x 576, x5 gives 1280 x 720.
- One palette array with named ramps; each figure gets black plus 2 inks. The palette filter or a tint swaps the 2 inks, so one shape serves both players.
- A check a script can run: count the colours in each 8 x 8 cell and report every cell above 4.
- Saturation as the rule of the game: ground below a set saturation, everything the player can touch above it.
- The one extra ink belongs to the thing that hurts.
- Scan-line wobble as a transition: shift a tile sprite per row.
- Text in three languages sits on its own layer at display resolution, because Japanese and Chinese glyphs need more pixels than an 8 x 8 cell gives.

**To be seen**

- The 64 colours themselves, the eggshell value, the type and the spacing of the HUD, how strongly the ground tiles are textured.
- https://www.yachtclubgames.com/blog/the-art-of-the-game/ — the text says its pictures show the 64-colour palette, a row of the game's sprites above a row of older handheld sprites, character portraits on black, one bayou zone before and after the colour change, and the two HUDs side by side. State of 2022.
- https://store.steampowered.com/app/1875580/ — current state; the text gives no captions.

## REPLACED

**Sources**

- https://bonus-action.com/feature/replaceds-director-taught-himself-everything-from-scratch-to-make-the-most-beautiful-pixel-art-game-of-the-year-i-just-got-a-keen-eye-on-things/ — "REPLACED's Director Taught Himself Everything From Scratch to Make the Most Beautiful Pixel Art Game of the Year", Cande Maldonado with Yura Zhdanovich, Jaime Delmonte and Konstantin Brailov, 20 April 2026. Read in full.
- https://gamingbolt.com/replaced-interview-inspirations-for-art-style-ranged-and-melee-combat-exploration-and-more — "Replaced Interview – Inspirations for Art Style, Ranged and Melee Combat, Exploration, and More", Joelle Daniels with Yura Zhdanovich and Igor Gritsay, 25 March 2026. Read in full.
- https://store.steampowered.com/app/1663850/ — store page. Read in full.

**Why it is trending**

- Steam: 1,320 recent reviews, "Overwhelmingly Positive"; 4,173 English reviews, "Very Positive"; released 14 April 2026.
- Bonus Action: 79 on Metacritic, 78 on OpenCritic, 86% of critics recommend it. Reviewers' praise named there is mostly praise of the picture.

**The look in measurable terms** (Bonus Action unless named)

- Construction: "The only thing 2D in the game is the characters", and "everything else is just super stylized 3D" (Zhdanovich). The figures are drawn by hand, frame by frame, in pixel art; walls, signs and sewers are 3D geometry dressed as pixel art.
- Light: up to 60 real-time light sources at once, on a GTX 1060. Reason: "The character is flat. So he wouldn't have any shadows beneath him." Many small lamps stand at chosen angles to give the flat figure weight. "There were a lot of small lights, actually, in this game, like lamps."
- Inks: no number is given. The author describes each place by one light: a burnt-orange sky with fog, a blood-red corridor with deep shadow, a diner under fluorescent tubes "the color of old cooking oil", a green-lit laboratory, a rose-pink neon sign under purple cloud and snow. One dominant light hue per place: inferred.
- Line and shape language: grounded places from 1980s America. "We have to make level design believable" (GamingBolt).
- Scale of the figure: "a tiny figure against deep shadow, the camera pulled so far back he almost disappears into the architecture".
- Type: the sources say nothing.
- Motion: every camera position is placed by a person. "Not a single camera in the game is done in an automatic way." One cinematic was tuned for "the perfect camera speed".
- Depth: "modern depth-of-field, lighting, and cinematic visual effects" (store page).
- Rule that breaks harmony on purpose: the flat pixel figure inside a lit space with depth. The author writes that the result "tricks your eye constantly, sitting in two registers at once".
- What leads: "A lot of creative and gameplay decisions have been mostly based around how we can exploit this art style" (Zhdanovich).
- Order of work: scenes are planned "to not only support the game design needs, but also have space for dramatic lighting opportunities" (GamingBolt).
- Inspirations the makers name: Another World, Flashback, Octopath Traveler, The Last Night; for atmosphere, light and camera Limbo, Inside, Deadlight (GamingBolt).

**Family:** pixel art figures on a lit 3D set ("2.5D"). It joins two families of the list: pixel art and dark realistic 3D.

**Structure a code-drawn 2D browser game could carry** (inferred)

- Flat figures, and light does the work of depth: one dark layer over the scene in multiply, with lamp shapes cut out of it as radial gradient textures; a second set of the same lamps in additive blending for the glow.
- Every figure always stands within reach of one lamp. A script can check it: distance from figure to nearest lamp below a set value.
- One light hue per place, and the hue changes when the place changes.
- Three to five parallax layers, each one step closer to the fog colour.
- Two camera distances written into each level by hand: near for action, far for scale.
- For two players: each player carries a lamp, so the light shows where the two are and what they can see together.

**To be seen**

- The number of inks in one frame, the pixel size of the figure against the pixel size of the set, how the edge of a figure meets the light, the type.
- https://bonus-action.com/feature/replaceds-director-taught-himself-everything-from-scratch-to-make-the-most-beautiful-pixel-art-game-of-the-year-i-just-got-a-keen-eye-on-things/ — the page holds pictures beside its descriptions of the drone in the orange sky, the red corridor, the diner, the forest, the laboratory and the city in snow; which picture shows which place is open, as the text has no captions.
- https://store.steampowered.com/app/1663850/ — current state; the text gives no captions.

## Titanium Court

**Sources**

- https://www.gamesradar.com/games/roguelike/titanium-court-review/ — "Titanium Court review", Oscar Taylor-Kent, 22 April 2026. Read in full.
- https://startmenu.co.uk/home/review-titanium-court (opens as startmenu.ie) — "Review | Titanium Court - A Midspring Day's Reverie", Artemis Octavio, 2 May 2026. Read in full.
- https://www.odt.co.nz/life-and-style/entertainment/weirdness-to-revel-in-sd0qkwq9 — "Weirdness to revel in", Michael Robertson, Otago Daily Times, 26 June 2026. Read in full.
- https://www.pcgamer.com/games/roguelike/titanium-court-review/ — "Titanium Court review", Shaun Prescott, 22 April 2026. Read in full.
- https://unity.com/blog/titanium-court-storylet — "How Titanium Court's storylet system powers big stories", Unity Team with AP Thomson, 23 April 2026. Read in full; it covers the scenes and has one sentence on portraits.
- https://postgame.substack.com/p/he-won-the-biggest-award-in-indie — "He Won the Biggest Award in Indie Games. Then He Did It Again.", Chris Plante, 20 April 2026. Page text read in full; the interview itself is audio.
- https://store.steampowered.com/app/2364580/ — store page. Read in full.

The look is described here by reviewers. The maker's own words on the art were found on no page that could be read in full.

**Why it is trending**

- Seumas McNally Grand Prize of the Independent Games Festival, March 2026 (Post Games). Its maker is the only developer to win that prize two years in a row (Post Games).
- Steam: 1,366 reviews, "Very Positive"; 145 recent reviews, "Very Positive"; Metacritic 85; released 23 April 2026.

**The look in measurable terms**

- Inks: "contrasting pastels of blues and pinks" (Start Menu). "Colouring reminiscent of older computers like the C64" (Otago Daily Times). No number is given.
- Ink as meaning: the player's side are "blue-skinned faeries" and the enemy keeps are "pink fortresses" (Start Menu); the enemy is "the opposing red court" (PC Gamer). Blue for one side and pink to red for the other: inferred from these three phrases.
- Line and shape language: "boxy, lo-fi design calls back to older computer user-interfaces while simultaneously feeling slick and modern"; "lo-fi pixel art, stick-figure-like environment" (GamesRadar).
- Portraits and vignettes "often use negative space" (Start Menu).
- Size: units are "a small array of pixels that form nondescript faeries", and still "the game is able to communicate different unit and building types well" (Start Menu). The same reviewer tired of looking at the same tiles in the second half, when the vignettes became rare.
- Board: square cells of fields, rivers, hills, forests and keeps (Start Menu).
- Type: the sources describe a large amount of reading and say nothing on the letters.
- Motion: "The game even gets some physical humour from the simple act of moving a still image" (Otago Daily Times). Units "scatter around like ants" (Start Menu).
- Rule that breaks harmony on purpose: cut-in boxes with pictures from outside the world of the game. "Moments of victory mid-battle are accompanied by pop-up box images like baseball batters hitting home runs, or cats about to push bottles off of table edges. It's kitsch, but it just works" (GamesRadar). A catapult shot plays "a brief animation of a pitcher launching a baseball" (Start Menu). Office pictures appear as well: "constant motivational-style images of out-of-context characters shaking hands and providing reports" (GamesRadar).
- Production: "characters who move around or little art portraits that pop up in certain moments", all placed by one JSON file per scene (Thomson, Unity).

**Family:** pixel art in the form of an old computer screen, with cut-in pictures in the manner of stock photographs (the second half is inferred from "motivational-style images").

**Structure a code-drawn 2D browser game could carry** (inferred)

- Two opposing pastels, one per side. For two players this gives one ink each, and a third value only where the two meet.
- Units a few pixels tall; a cut-in box of fixed size carries the detail. The board stays small and plain, and the budget for delicate drawing goes to 6 to 10 still pictures in the boxes.
- A still picture moved by code: slide, shake, tilt. One drawing gives several reactions.
- The cut-in answers an event of the rule with a picture from another part of life, for about one second, at an edge of the screen where neither player has a unit.
- Portraits in two inks, with the background colour used as the third.
- Keep the cut-ins coming in the last third of a round, because a reviewer noticed their absence.

**To be seen**

- The exact inks and their number, whether portraits are pixel drawings or converted photographs, the letters, how much of the screen a cut-in covers.
- https://www.gamesradar.com/games/roguelike/titanium-court-review/ — seven pictures credited to the publisher; the text around them speaks of the battle grid, the choice of three routes, the shower scene with a small grid and the cut-in boxes. No captions.
- https://store.steampowered.com/app/2364580/ — current state; the text gives no captions.
- An interview with the maker that touches the art is at https://kotaku.com/titanium-court-match-3-tower-defense-change-your-heart-2000692495. Kotaku refuses the text reader, so a person has to open it.

## BALL x PIT

**Sources**

- https://howtomarketagame.com/2025/12/01/ball-x-pit-my-game-of-the-year-2025/ — "BALL x PIT: My Game of the Year 2025", zukalous, with quotes from Kenny Sun, 1 December 2025. Read in full. It has a section on the graphic style.
- https://www.gamegrin.com/reviews/ball-x-pit-review/ — "BALL x PIT Review", Dylan Pamintuan, 15 October 2025. Read in full.
- https://press-start.com.au/reviews/pc-reviews/2025/10/16/ball-x-pit-review-groin-grabbingly-good/ — "BALL x PIT Review", Brodie Gibbons, 16 October 2025. Read in full.
- https://gamingtrend.com/reviews/ball-x-pit-review-intro-x-spection/ — "Ball x Pit review — Intro x Spection", Joey Caplan, 29 October 2025. Read in full.
- https://store.steampowered.com/app/2062430/ — store page. Read in full.

**Why it is trending**

- Steam: 16,347 English reviews, "Overwhelmingly Positive"; 519 recent reviews, "Very Positive"; released 15 October 2025; a paid expansion marked "NEW" on the store page.
- "Over 15,000 reviews" on 1 December 2025, against 477 for the maker's best earlier game (How To Market A Game).

**The look in measurable terms**

- Construction: "a mix of 2D sprites and 3D models made to look like sprites, like a really high-quality original PlayStation title" (GameGrin). "Pixel art, 3D modelling, and shader and particle effects" (Press Start). "A 3D pixelated aesthetic not done any justice by mere screenshots" (Gamingtrend).
- Inks: a "gritty, desaturated, grim-dark graphic style" (How To Market A Game), with bright small things on it: "the dreary backgrounds allow the more brightly coloured balls to stand out" (GameGrin). No number is given.
- Where the palette came from: "The change in color palette is mostly because I had the budget to hire a team and had a bit more freedom to make something that aligns a bit more with my tastes" (Kenny Sun, How To Market A Game).
- Shape language: "bloody, rotting skeletons, with broken horns, holding rusty swords and battleaxes, and numbers flying all over everything" (How To Market A Game).
- One look per ball: "giving each of the special balls, and their many permutations, an instantly recognisable look, as to make the game surprisingly readable at its breakneck, buttery smooth pace" (Press Start). There are over 60 balls (store page).
- Layout: enemies descend the screen on "a scrolling grid" (Press Start), and the player stands at the bottom.
- Type: the sources mention flying numbers and hit markers, and say nothing on the letters.
- Motion: 60 frames per second; "even the monsters move to the beat a little" (GameGrin).
- Rule that breaks harmony on purpose: "Fusing or evolving balls creates a psychedelic vortex", and it happens "a handful of times per run" (Gamingtrend). The rest of the picture is dreary; this moment is neon.
- Measured limits of the look: "I did occasionally lose which one was one of my balls or an enemy bullet" (GameGrin). Late in a run "you can't actually see what's going on" (How To Market A Game).

**Family:** pixel art built from 3D models drawn to look like sprites. It joins pixel art and dark 3D.

**Structure a code-drawn 2D browser game could carry** (inferred)

- Three levels of brightness and saturation: ground lowest, bodies in the middle, shots highest. A script can compare the average saturation of the three layers.
- One silhouette plus one hue for each kind of shot, legible at 12 to 16 pixels.
- Ownership of a shot needs its own sign beside the hue, because a reviewer confused own and enemy shots with one player on screen. With two players: outline or trail shape per owner.
- A cap on particles and numbers alive at once, so that the last minute stays legible.
- One full-screen effect for the central event of the rule, a few times per round, and none at other times.
- Bodies bob on the beat of the music: one shared clock, one sine offset.
- The look of depth from two or three flat shades per block, drawn once into a canvas texture and tinted.

**To be seen**

- The size of a texture pixel against a screen pixel, the angle of the view, the inks of ground against shots, the type of the numbers, how the vortex is drawn.
- https://www.gamegrin.com/reviews/ball-x-pit-review/ — captions name a fusion screen ("Fuse your balls. Any of your balls."), the town ("Your town is also a pinball table.") and a group of characters ("What a ragtag bunch of misfits.").
- https://howtomarketagame.com/2025/12/01/ball-x-pit-my-game-of-the-year-2025/ — the text places a picture of the game beside one of a bright mobile game to compare the two graphic styles.
- https://store.steampowered.com/app/2062430/ — current state; the text gives no captions.

## Öoo

**Sources**

- https://news.denfaminicogamer.jp/interview/260311g and https://news.denfaminicogamer.jp/interview/260311g/2 — team interview on Öoo (Japanese), anymo with NamaTakahashi 生高橋 (design, levels, code), Hachinosu はちのす (art) and Tsuyomi つよみー (sound), 11 March 2026. Both pages read in full.
- https://store.steampowered.com/app/2721890/ — store page. Read in full.

**Why it is trending**

- Steam: 2,314 English reviews, "Overwhelmingly Positive"; 116 recent reviews, "Overwhelmingly Positive"; released 7 August 2025.
- Denfaminicogamer: 99% positive on Steam; China is the largest group of players, then North America, and Japan is about 30%. At most 62 players were in the game at the same time during the 30 days before the reading, so approval is the measure that carries it.

**The look in measurable terms** (Denfaminicogamer)

- Parts: the first order to the artist was 「使い回せるパーツにしてほしい」 ("make parts that can be reused"). One grass part serves three uses: one cell high it is low grass, two cells high it is tall grass, on the ceiling it reads as a vine. The whole game takes about 50 megabytes.
- Pixel size: 「ドット絵は小さければ小さいほど、1ドットに込められた情報量と意味が増えますよね」 ("the smaller the pixel art, the more information and meaning each dot carries"). No canvas size is given.
- Grid: the picture shows its cells. 「パターンの組み合わせで『マス目』がはっきり分かるアートの方がいい」 ("art made of combined patterns in which the grid is clearly seen is better"). Purpose: the player remembers the terrain as a figure. The artist calls the result 「アイコンとしての絵」 ("a picture that works as an icon").
- Inks: by area, 「寒色系のステージの次は暖色系」 ("after a stage in cold colours comes one in warm colours"). The hero is pink (caption). The fourth area is somewhat red and angular, after vaporwave. No number is given.
- Shape language: every device is a living thing. A key is an insect, a door is a frog that eats it.
- Face: the hero looks straight ahead without expression; the artist changed the smile of the first sketch.
- Type: no text before the end credits; the pause screen uses icons only.
- State shown by the body: the number of bombs is shown by the segments that follow the hero. The developer's post of 9 March 2024 gives the reason: he disliked a counter on the screen.
- Effects: each effect is information. Wings drift down after the frog has eaten, because test players had missed the event.
- Map: it shows each step of the terrain and each device exactly, because the terrain is the hint.
- Mood: the artist mixes in about 20% of unease (「ポップな中にどこか不穏さ」, "something uneasy within the pop").
- Rule that breaks harmony on purpose: inside the body of an animal, one area looks artificial (vaporwave) and one is a room with furniture. The artist calls this the change of tempo of the graphics.
- Who the art serves: 「ゲームのための絵」 ("pictures for the game"). Realistic soil and grass gave way to visible cells after play tests, because legibility "matters more than anything" (「視認性が何より重要」).

**Family:** pixel art (minimal, tile-based, without text).

**Structure a code-drawn 2D browser game could carry** (inferred)

- A set of 10 to 15 cell parts, each with at least two uses by position: ground, ceiling, one high, two high. Tile sprites and flips do the rest.
- The grid visible in every surface, so that two players can speak about "two cells left".
- Resources shown on the figure itself in place of a counter: what a player carries follows the player.
- No words in play. This also removes three languages from the play screen and leaves them to the title and the help.
- One palette per area with cold and warm in turn, from the same tiles through the palette filter.
- One effect per event of the rule, and none without an event.
- A straight face on the figures.

**To be seen**

- The number of inks in one area, the size of a cell and of the hero in pixels, whether a dark outline is used, how strongly the background is held back from the foreground.
- https://news.denfaminicogamer.jp/interview/260311g/2 — the text says its pictures show the reused grass parts, the pause screen with icons only, the fourth area in the vaporwave manner, the furnished room, the frog scene with the drifting wings, and a background with a skull marked in light blue.
- https://store.steampowered.com/app/2721890/ — current state; the text gives no captions.

# Look notes: ink line and hand drawing

Text study of 22 December 2026. No picture was opened. Facts and quotes come from the sources named under each game; anything reasoned by the writer is marked "inferred". Review counts are the text on each Steam store page, read on 22 December 2026.

## MOUSE: P.I. For Hire

**Sources**

- https://unity.com/resources/fumi-games-mouse-pi-for-hire , "How Fumi Games blends 2D animation and 3D worlds in Unity for MOUSE: P.I. For Hire", Unity (no author named), 16 April 2026, read in full. The maker of the engine wrote it, with quotes from the studio.
- https://www.cartoonbrew.com/videogames/mouse-pi-for-hire-fumi-games-260472.html , "The Animation Challenge Behind 'Mouse: P.I. For Hire': Making Rubber Hose Work In A Video Game", Kambole Campbell, 1 May 2026, read in full. Interview with art director Michal Rostek and co-founder Mateusz Michalak.
- https://gamingbolt.com/mouse-p-i-for-hire-post-launch-interview-art-direction-player-response-detective-gameplay-and-more , "MOUSE: P.I. For Hire Post-Launch Interview", Joelle Daniels, 3 June 2026, read in full.

**Why it is trending**

- 2,280 user reviews in the last 30 days, 98% positive; 10,439 English reviews, 94% positive (Steam store page, https://store.steampowered.com/app/2416450/). Released 16 April 2026.
- Over 1.6 million wishlists at launch (Unity).
- An early clip on TikTok drew "about 1 or 2 million views in two days", before the game had a store page (Michalak, Cartoon Brew).

**The look in measurable terms**

- Inks: black, white and the greys between. "From the beginning, we always envisioned our game to be in full black and white" (Grzegorz Pamuła, GamingBolt). Michalak says the very first demo had "a bluish and yellow tone" (Cartoon Brew).
- Two drawing systems on one screen: "All of the environments are fully 3D, while enemies, NPCs, interactive objects, UI, and the player's weapon are 2D" (Unity).
- Outline as a signal: interactive objects carry "specific shading and characteristic rubber hose bounciness", while static background parts are "rendered in greyscale without distracting outlines" (Unity). Colour coding was unavailable, so light, outline and bounce lead the eye.
- Light: "we don't use light on any of our 2D sprites, because we want them to always look the same" (Artur Sołek, Unity). The background receives the light.
- Line: final cleanup in Blender's Grease Pencil "for a consistent outline" (Unity). The outline was then aged: "we added some blurs and effects to the outlines to replicate this feeling of celluloid", because the direct export "would look too modern" (Rostek, Cartoon Brew).
- Shape language: the 1930s rubber hose style, "defined by exaggerated bouncing, stretching, and squeezing" (Unity). References named by Rostek: Fleischer Studios and Terrytoons.
- Motion budget: over 54,000 sprites in the game; around 400 drawn frames for one variation of a typical melee enemy; 880 frames for the shotgun; up to eight viewing angles per character (Unity).
- Motion rule: "most of the rubber hose style is in the idle animations or in the NPCs, or small elements on the UI". Fast enemies receive limited animation, because an over-the-top reaction "would be too long; it should be quick, sudden" (Michalak, Cartoon Brew).
- Work order: rough animation filled with black and white, tested in the game, approved by the game designers, then in-between drawings, timing, cleanup (Rostek, Cartoon Brew).
- Type: the text leaves this open.
- The rule that breaks harmony on purpose: outlined, unlit drawings stand in a lit greyscale room that has no outlines. The makers state the two halves of this rule; reading them as the deliberate break is inferred.

**Family**

Ink line for everything the player can touch. The backgrounds belong to a second family, lit greyscale 3D.

**Structure a code-drawn 2D browser game could carry** (inferred)

- One rule for the whole screen: an object with an outline and an idle bounce can be used; an object without an outline is scenery. The rule can be counted: number of outlined objects equals number of usable objects.
- One ink plus a ladder of three or four greys for scenery, set by tint on shared textures. The darkest and the lightest value are reserved for usable objects.
- Bounce as a scale and offset tween on a single canvas texture, so an idle loop needs one drawing. Large bounce while waiting, a short and sudden change on a hit.
- An aged outline: the same path string stroked twice, the second stroke wider and at low alpha.
- With two players and no colour, each player needs a separate sign: a different fill (black body, white body), a different silhouette and a different bounce tempo.

**To be seen**

- Outline weight relative to figure height, the number of grey steps in a room, and how strong the outline blur is. Page: the Cartoon Brew interview. Its captions name "Concept Art" (three), "Shiner Taunt", "Melee Death Animation", "Jack Pepper", "Hellrazor" and "Wanda Animation".
- How a flat drawing sits against a lit room. Page: the Unity case study; the text around its pictures speaks of characters and points of interest standing out "against the game's black and white backdrops". One caption names a character "and the Remap texture of her talking animation".
- Lettering and menus. Page: the Steam store page.

## Mewgenics

**Sources**

- https://www.gamesradar.com/games/adventure/the-making-of-mewgenics-how-edmund-mcmillen-kept-his-pet-project-alive-for-13-years/ , "The making of Mewgenics: How Edmund McMillen kept his pet project alive for 13 years", Alex Spencer (Edge), 8 November 2026, read in full. Interview with both makers.
- https://www.pcgamer.com/games/roguelike/mewgenics-hands-on-preview/ , "Edmund McMillen thinks Mewgenics is his best game yet, and after playing it myself, I can see why", Tyler Wilde, 30 July 2025, read in full. Visit to the makers, with a passage on the art.
- https://rogueliker.com/mewgenics-interview/ , "Mewgenics Interview: Tyler Glaiel on cats, turn-based combat, and launching without Early Access", Kieran Harris, 23 January 2026, read in full.
- https://game8.co/reviews/mewgenics/mewgenics-review , "Mewgenics Review | Nearing Purrrfection", Aaron Bruce Albert Bacabac, 10 February 2026, read in full. Review with a passage on the visuals.
- https://www.shacknews.com/article/148080/mewgenics-review-score , "Mewgenics review: The great cat army", Donovan Erskine, 27 February 2026, read in full.
- https://www.superjumpmagazine.com/claw-and-order-mewgenics-review/ , "Claw and Order - Mewgenics Review", Jack Bray, 4 March 2026, read in full.

**Why it is trending**

- 15,234 user reviews in the last 30 days, 98% positive; 35,362 English reviews, 92% positive (Steam store page, https://store.steampowered.com/app/686060/). The highest monthly count of the five games. Released 10 February 2026.
- "selling a million copies in its first week of release" (GamesRadar).

**The look in measurable terms**

- Who draws: "I do programming, Ed does art, and we share in the design" (Glaiel, Rogueliker).
- Medium: vector drawing and vector animation. The makers "are still using Flash for its distinctive style of vector animation"; the program is now called Adobe Animate (PC Gamer).
- Line and shape: "The bold lines and bulbous characters McMillen favors" (PC Gamer). The same sentence says that they can make the battle maps difficult to read.
- Figures built from parts: "I could make a cat-like shape with a bunch of different clips for arms, legs, bodies, heads, whatever – randomise them" (McMillen, GamesRadar). An early marketing line promised 12 sextillion combinations.
- Finish, in the reviewers' words: "rigid, intentionally off-putting art style" (Shacknews); "grimy, almost amateurish visual stylization" and "crude scriblings" (Game8, spelling as printed); "a distinctly warped, handmade feel", compared to an early-2000s Newgrounds animation (Superjump).
- Subject of the drawing: "grime, disease, decay, senseless violence, and general stupidity" (PC Gamer).
- Variation outside play: "more than 200 variations of its opening intro sequence" (Superjump).
- Number of inks, palette, type: the text leaves these open.
- The rule that breaks harmony on purpose: ugliness is kept on purpose. PC Gamer reports that McMillen hears onlookers wonder why his art is so "ugly"; Shacknews calls the style "intentionally off-putting". Beside it stands polished motion: the PC Gamer writer saw a boss animation "that surprised me with its slickness".

**Family**

Ink line (bold vector line, cartoon).

**Structure a code-drawn 2D browser game could carry** (inferred)

- A figure made of slots: body, head, limbs, tail or tool, eyes. Each slot holds a few path strings, and a random draw picks one per slot. Five slots with four drawings each give 4 to the power of 5, which is 1,024 figures from 20 drawings.
- One outline weight, in screen pixels, for every part, and round line joins, so any head meets any body without a visible seam.
- Joints as container pivots. Rotation and scale of the parts replace drawn frames.
- The readability problem that PC Gamer names becomes a rule: ground and scenery use a thinner and paler line than the figures, and the difference is measured.
- A trait that the rules inherit or change is a part that the players see. The picture then shows the rule's state without text.

**To be seen**

- Palette and the number of colours on one battle map; outline weight of figures against the ground. Page: the PC Gamer preview. One caption reads "The battle maps are relatively small, but there's always a lot going on"; others belong to randomised events and to the opening ("Mewgenics begins with a celebration of science").
- How visible the seams between parts are, and how far two figures of the same kind differ. Page: the Steam store page.
- Lettering. Page: the Steam store page.

## Esoteric Ebb

**Sources**

- https://80.lv/articles/check-out-these-beautiful-hand-painted-backgrounds-for-d-d-inspired-rpg , "Check Out These Beautiful Hand-Painted Backgrounds For D&D-Inspired RPG", Amber Rutherford, 27 February 2025, read in full. Reports the maker's explanation of the backgrounds.
- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1836506165550655 , "Esoteric Summer Sale", Christoffer Bodegård, 25 June 2026, read in full. Developer's post on working with the illustrator Oscar Westberg.
- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1833968530887559 , "Raw Fury June Sale!", Christoffer Bodegård, 28 May 2026, read in full. Developer's post on tone, theme and the dialog box.
- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1822556746161817 , "An Esoteric Campaign - Loot", Christoffer Bodegård, 23 January 2026, read in full. Developer's post on items.
- https://nordicgame.com/speaker/oscar-westberg/ , speaker page "Oscar Westberg", Nordic Game, no date, read in full.
- https://www.rpgfan.com/review/esoteric-ebb/ , "Esoteric Ebb", Aleks Franiczek, date absent from the printed text, read in full.
- https://www.gamespew.com/2026/03/esotetic-ebb-review/ , "Gorgeous, funny and story-rich, CRPG Esoteric Ebb is a must-play for fans of Disco Elysium", Kim Snaith, 2 March 2026, read in full.
- https://www.noobfeed.com/reviews/esoteric-ebb-review , "Esoteric Ebb Review", Joy Rahman, 6 March 2026, read in full.

**Why it is trending**

- 1,558 user reviews in the last 30 days, 96% positive; 8,537 English reviews, 95% positive (Steam store page, https://store.steampowered.com/app/2057760/). Released 3 March 2026.
- Nominated in the Debut Indie Game category of The Game Awards 2026 (developer's post of 17 November 2026, https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1849458702695402 , read in full).

**The look in measurable terms**

- Who draws: Oscar Westberg, "an illustrator and comic artist" (Nordic Game). Bodegård: "Oscar Westberg's wonderful visual style guided the tone quite a bit" (28 May post).
- Backgrounds: one fixed camera. The 3D models are "UV-mapped from the same perspective as the camera setup in Unity", and one large texture, "ranging from 4K to 8K or even 16K, depending on the area's size", covers them (80.lv). The reviewer's words for the result: "gorgeous 2D drawings placed on top of a 3D environment", with free zoom (GamesPew).
- Colour: "a striking color palette" (80.lv); "eye-catching color that could pop out of the pages of a comic book" (RPGFan). The number of colours is left open.
- Figures: "expressive without being too detailed", in what the reviewer calls "a cel-shaded art style" (NoobFeed).
- Portraits: an illustration appears for each character in a conversation (RPGFan). They steer the writing: "So much of the characters' personalities was born from their portraits" (25 June post).
- Six inner voices, one per ability score, each with its own portrait. "Both of us wanted to try out different styles, different tones" (25 June post).
- Choice by sets: the illustrator returns a labelled series of sketches, "A through G", and the maker picks one (25 June post).
- Screen layout: "A Vertical Dialog Box", which the maker calls "a statement of intent" (28 May post). Items sit in a "'5 by X' grid" (23 January post).
- Line weight, type, motion: the text leaves these open.
- The rule that breaks harmony on purpose: the voices and the helmets may each leave the common style. Of the helmets the maker writes that "each offers a completely different visual style" (23 January post). Reading this as the deliberate break is inferred.

**Family**

Another family: colour comic illustration (a drawn figure over a painted plate). It is a neighbour of ink line; how much of the picture the line carries is to be seen.

**Structure a code-drawn 2D browser game could carry** (inferred)

- One plate per screen, drawn for one fixed camera as a single canvas texture. Figures stand on top as separate textures. Scenery needs no second angle.
- Tone in one multiply layer over the plate, so the hour or the state of the game changes with one tint value.
- One framed portrait per voice of the rules. Each voice breaks the common style in one named way (line, fill or shape), and all share the same frame size.
- A tall, narrow text column at one side, so the plate stays whole.
- A working rule for the team: every portrait or key object arrives as a labelled set of at least three sketches before one is drawn to the end.

**To be seen**

- Whether the scenery carries a black line, a coloured line or none, and the weight of the line in portraits. Page: the 80.lv article, whose text says its pictures are backgrounds shared by the developer.
- How far the portraits of the voices differ from each other. Page: the 25 June developer's post. Its text says the picture shows sketches for Charisma and Constitution, with the first Constitution sketch "to the bottom left".
- Item drawings and helmets. Page: the 23 January developer's post; the captions name helmets, weapons, magazines and accessories.
- Lettering and the vertical dialog box. Page: the Steam store page.

## Sol Cesto

**Sources**

- https://rogueliker.com/sol-cesto-review/ , "Sol Cesto 1.0: a roguey dungeon where wild things play a delicious game of chance in the dark", Mike Holmes, 11 April 2026, read in full. Review with a passage on the art and the interface.
- https://boilingsteam.com/sol-cesto-review/ , "Sol Cesto: Rescuing the Sun - Review", ekianjo, 11 June 2026, read in full. Review with a passage on the drawing.
- https://www.gamingonlinux.com/2025/06/sol-cesto-is-a-super-weird-tactical-roguelite-with-rad-art-all-about-luck-and-pulling-teeth/page=1/ , "Sol Cesto is a super weird tactical roguelite with rad art all about luck and pulling teeth", Liam Squires-Hand, 6 June 2025, read in full.
- https://ladiesgamers.com/sol-cesto-review/ , "Sol Cesto Review", James Luff, 2 January 2026, read in full.
- https://ixbt.games/en/reviews/2026/04/15/v-prekrasnoi-na-vid-sol-cesto-nuzno-pobedit-random-ctoby-dobitsia-uspexa.html , "Sol Cesto Review: Conquering Randomness in an Arthouse Dungeon", Maksim Ivanov, 14 May 2026, machine translation from Russian, read in full.
- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/5759616966679506396 , "Demo Update", the developers, 29 April 2024, read in full.
- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1829528821310780 , "FULL RELEASE OUT NOW", the developers, 10 April 2026, read in full.

**Why it is trending**

- 396 user reviews in the last 30 days, 96% positive; 2,510 English reviews, 89% positive (Steam store page, https://store.steampowered.com/app/2738490/). Version 1.0 released 10 April 2026.
- Honorable mention in Excellence in Visual Art at the Independent Games Festival 2026 (https://igf.com/finalists-and-winners/ , read in full).

**The look in measurable terms**

- Team: three people. Géraud Zucchini, designer and developer; Chariospirale, artist and designer; Antoine Druaux, composer. Three years of work (10 April post for roles and time; the festival page for the composer's full name).
- Screen: a grid of 4 by 4 tiles. Each tile shows the outcome at the top left and the chance in percent at the top right (Rogueliker).
- Drawing: "a lot of hand-drawn, somewhat cartoonish, unique design"; "There's some kind of amateurish look to it"; it gives the feeling that a human "doodled this on a piece of paper" (Boiling Steam).
- The sources disagree on the medium. Boiling Steam writes 'No "easy" pixel art'; iXBT, in machine translation, writes "detailed pixel art".
- Mood: "a dark, folkloric style"; "medieval and slightly grotesque" (LadiesGamers). The Rogueliker writer compares the atmosphere to the picture-book artist Maurice Sendak; that comparison is the reviewer's own.
- Motion: small and constant. "the simplistic movements do make the screen feel like it's gently pulsing" (Rogueliker).
- The state of the rule is in the pose: "monsters now have a scared state (if they are weak) or aggressive state" (29 April 2024 post). A player confirms it: "the enemy creatures have two different animated styles between them overpowering you and being an easy kill" (GamingOnLinux).
- Interface as objects of the world: upgrades appear as teeth in a statue at the top left (Rogueliker).
- Type: the developers name "a more readable font" among the accessibility options still to come (10 April post). The look of the lettering is left open.
- Technology: GamingOnLinux counts it among "games built using web tech".
- Number of inks and palette: the text leaves these open.
- The rule that breaks harmony on purpose: no source names one. The clumsy finish is a candidate, and the Boiling Steam writer leaves the intention open: "Maybe on purpose, or maybe not."

**Family**

Ink line (hand drawing with a storybook mood). The disagreement on pixel art is to be seen.

**Structure a code-drawn 2D browser game could carry** (inferred)

- Two poses per opponent, chosen by one comparison in the rules: weaker than the player gives the scared pose, stronger gives the threatening pose. Two path strings per kind, and the board reads without numbers.
- With two players the same comparison runs twice, so an opponent needs a sign for each player, for example a pose for the player whose turn it is.
- A shared slow pulse: one scale tween, one tempo, the whole board. Drawing cost is zero frames.
- Fixed corners for facts: outcome at the top left, chance at the top right, on every tile and at the same size.
- Interface parts drawn as things in the world, with the same pen as the figures.
- Lettering stays a readable system font from the start, since these developers list a more readable font as open work after release.

**To be seen**

- Pixel edge or drawn line; number of colours per screen; share of black. Page: the Rogueliker review. Its text says that a screenshot shows the selected row, the "ok" mark at the top left and the chance at the top right of each tile, the stats in the lower left corner and the statue teeth at the top left.
- The scared and the threatening pose side by side. Page: the Steam store page.
- A boss that covers the screen. Page: the developers' post of 26 January 2026, https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1822556746167385 (read in full), whose text places two pictures under the description of a new boss, a giant sea serpent.

## Time Flies

**Sources**

- https://www.videogamesgood.com/post/pax-west-2024-q-and-a-interview-existential-puzzler-time-flies , "PAX West 2024: Q&A with the minds behind the existential puzzler Time Flies", Julie Cooper, 7 October 2024, read in full. Interview with Michael Frei and Raphaël Munoz.
- https://www.gamedeveloper.com/design/how-time-flies-explores-the-magic-and-meaninglessness-of-existence , "How Time Flies explores the magic and meaninglessness of existence", Chris Kerr, 30 August 2023, read in full. Interview with Michael Frei.
- https://www.shortoftheweek.com/2025/08/13/time-flies-video-game-michael-frei/ , "Time Flies: A New Video Game from SotW Alum Michael Frei", Short of the Week, 13 August 2025, read in full. Statement by Michael Frei.
- https://www.videogamesgood.com/post/review-time-flies-makes-the-most-of-its-short-life , "REVIEW: Time Flies makes the most of its short life", Nate Hermanson, 1 August 2025, read in full.
- https://punishedbacklog.com/time-flies-review/ , "Time Flies" review, Gary Wilson, date absent from the printed text, read in full. Review with a passage on the drawing.

**Why it is trending**

- 13 user reviews in the last 30 days, all positive; 403 reviews in all, 97% positive (Steam store page, https://store.steampowered.com/app/2000120/). The monthly count is the lowest of the five games. Released 31 July 2025.
- Its standing comes from other makers: finalist in Excellence in Design and honorable mention for the Seumas McNally Grand Prize at the Independent Games Festival 2026 (https://igf.com/finalists-and-winners/ , read in full).

**The look in measurable terms**

- Inks: two, black and white. "monochromatic 1-bit pixel art" and "stark black and white, with simple pixel line art" (Hermanson).
- Ground and line: "Backgrounds exist in white, with the world superimposed in shaky, black lines" and "No line is truly straight" (Wilson).
- Tool: most of the artwork "was drawn on a laptop trackpad and, on occasion, using a mouse" (Game Developer, reporting Frei).
- Resolution: the makers had just pitched a game for the Playdate, "so our brain was already kind of in the Playdate resolution space" (Frei, interview at PAX West). The exact pixel size is left open.
- The player's figure: "it is merely a pixel most of the time" (Frei, Short of the Week). "I don't know if you can get more simple than one pixel" (Frei, interview at PAX West). The effort moved into "creating a world full of things the character could interact with" (Frei, Short of the Week).
- Camera: far away while the player explores, "only to zoom all the way in once you approach interactive objects" (Hermanson). The countdown pauses during these close views (Game Developer).
- Motion: "selling an animation is a lot about conveying weight and physicality because the images themselves can vary so much" (Frei, Game Developer). He adds that sound is at the heart of it.
- Type: the text leaves this open.
- The rule that breaks harmony on purpose: light turns the picture over. Wilson likes the simple view "especially once certain lighting elements begin to flip the scheme". The brief moments that leave the norm "stand out even more as a result" of the restraint (Hermanson).
- A cost of the style: Wilson had difficulty finding some passages between rooms "in the simple space". That all things share one line is the likely cause (inferred).

**Family**

Ink line drawn at 1-bit pixel resolution. It belongs to ink line by its drawing and to pixel art by its grid; Steam players tag it with both "Hand-drawn" and "Pixel Graphics".

**Structure a code-drawn 2D browser game could carry** (inferred)

- Exactly two values, ink and paper. Black on white has a contrast ratio of 21:1, so every text pair passes, and a palette filter can exchange the two values in one step.
- That exchange is reserved for one state of the rules, so the players learn its meaning from one sight of it.
- A small canvas texture enlarged by whole numbers without smoothing. The line is always one source pixel wide.
- An unsteady line made by code: each path string is stroked two or three times with small random offsets, and the versions alternate at a low rate.
- The players' figures stay tiny, and the detail budget goes to the things they touch. Each thing receives one reaction that shows its weight.
- Two players in two values need a difference in form and in motion: a filled dot and a ring, a steady path and a trembling path.
- Doors and exits receive one sign that nothing else has, for example a filled black area.

**To be seen**

- The pixel size on a full screen, the density of lines in a room, and how much white remains. Pages: the Hermanson review and the Wilson review. The printed text of both pages holds no captions; Hermanson's text describes the distant view with the fly as a single pixel and the close view of objects.
- What the turned-over picture looks like. Page: the Steam store page; Wilson's text says that lighting causes it.
- Lettering of the list and the countdown. Page: the Steam store page.

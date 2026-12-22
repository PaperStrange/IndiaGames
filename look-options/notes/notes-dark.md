# Look notes: dark three-dimensional worlds

Read on 22 December 2026 (UTC), text only. No picture was opened. Everything below is a fact or a quote from a source listed under the game. A line marked "inferred" is the reader's own reasoning. "Phaser 4" means version 4.2.1, the version in `templates/game-starter/package.json`; its filter names and descriptions were read in the source at `https://raw.githubusercontent.com/phaserjs/phaser/v4.2.1/src/filters/` (`index.js`, `Quantize.js`, `Displacement.js` in full; the class descriptions of `GradientMap`, `Blend`, `ImageLight`, `Key`, `Barrel`).

Phaser 4 filters named in these notes:

- `Pixelate`, `Barrel`, `Blend`, `ColorMatrix`, `Glow`, `Vignette`: listed in `index.js`.
- `Quantize`: reduces each colour channel to a number of regular steps, in RGBA or HSVA, with optional dither.
- `GradientMap`: takes the brightness of each point and looks its colour up on one ramp, with optional dither.
- `Displacement`: moves pixels by the values of one whole texture; its settings are `x`, `y` and the texture.
- `ImageLight`: lights an image from a normal map and one panorama picture of the surroundings, "basically a reflection of the environment at infinite range".

## 1. Silver Pines

### Sources

- https://80.lv/articles/how-silver-pines-used-rotoscoping-to-create-its-unsettling-horror. "How Silver Pines Used Rotoscoping to Create Its Unsettling Horror", interview with Linus Larsson (Wych Elm) by David Jagneaux, 8 October 2026. Read in full (12,732 characters).
- https://80.lv/articles/wych-elm-co-founder-on-creating-the-survival-horror-metroidvania-silver-pines. "Wych Elm Co-Founder on Creating the Survival Horror Metroidvania Silver Pines", interview with Linus Larsson by Emma Collins, 1 June 2026. Read in full (6,882 characters).
- https://www.creativebloq.com/reviews/silver-pines-review-this-inky-horror-debut-is-one-of-the-years-most-original-games. "Silver Pines review: this inky horror debut is one of the year's most original games", Ian Dean, no date in the page text. Read in full (11,491 characters).
- https://store.steampowered.com/app/2333000/. Store page, read in full.

### Why it is trending

Steam store page, 22 December 2026: released 8 October 2026; recent reviews "Overwhelmingly Positive (2,034)", English reviews "Overwhelmingly Positive (3,582)"; Metacritic 83.

### The look in measurable terms

- **Two treatments in one picture.** Larsson: "We think of the style a bit like an old anime in a way, where the characters are cell shaded, but the backgrounds are painted with a higher fidelity and have more detail."
- **Line.** The reviewer: "ink-scratched art", "There's a little Jock in the scratchy ink, a bit of Frank Miller in the contrast, and in the darker creature silhouettes [...] just a bloody splash of Mike Mignola."
- **Space.** "The levels in Silver Pines are typically a very simple 3D room or terrain with a ton of billboard props added onto it." "In-engine, this renders a lot of 2D sprites in a 3D simulation, creating a strong sense of depth." The view is a side-scroller with traversal into and out of scenes.
- **Surface.** "The textures are almost always using some kind of photo that is painted over, or filtered to look a bit more stylized." The world artist takes the photos.
- **Figure and motion.** Rotoscoping: filmed people, drawn over frame by frame. "The player character alone has over 1,800 hand drawn frames". For monsters: "doing the motions backward and reversing the frames to give the animation a subtle uncanny feeling."
- **Light.** "Lighting in the game tends to favor mood over realism, but never to the point of pushing the viewer into rejecting the scene as unnatural."
- **Readable direction.** "making sure the game always shows where you're heading. A visual connection to your destination always exists".
- **The rule that breaks harmony on purpose.** The believable town leaves "a lot of headroom to go louder": surreal scenes change light and colour, and "these sections are used sparingly".
- **Early check of a scene.** Mockup levels had to show "clear intention in mood, lighting and atmosphere before any real play testing". "It should look like the done thing if you squint your eyes a lot."
- **Team.** Five people; one designer and one artist made the levels.
- **Inks, number of colours, type.** No source states them.

### Family

Another family: ink-drawn figure with flat shading in front of painted photo layers. Nearest name on the given list: ink line.

### Structure a browser game drawn in code could carry

| Part | Phaser 4 or three.js | What two people without a modeller could draw in 48 hours (inferred) |
|---|---|---|
| Two treatments: a figure in few flat tones with an ink contour, in front of a background with more detail | Phaser 4: canvas textures for the background, `Graphics` or canvas for the figure | Yes. Two figures with one contour and two or three tones each |
| A simple room with many flat boards at different depths | Phaser 4: images with different scroll factors, scale and tint. three.js only when the camera turns | Yes. Four to six depth layers from one set of boards |
| Photo surfaces, painted over or filtered | Phaser 4: a photo as texture, `GradientMap` for a common ramp, multiply for shadow | Yes, with photos the team takes itself during the jam, each recorded with source and licence |
| Drawing over filmed people | Phaser 4: sprite animation | A cycle of 8 to 12 frames per player from one phone film |
| Reversed playback for an uncanny motion | Phaser 4: play an animation in reverse | Yes. One flag per animation |
| One landmark always in view | Phaser 4: a layer with a scroll factor near 0 | Yes. One silhouette |
| One rare change of light and colour for the whole scene | Phaser 4: `ColorMatrix` or `GradientMap` on the camera, multiply layer | Yes. One switch tied to one state of the rule |

### To be seen

- Width and roughness of the ink contour, and whether the background has contours too.
- The number of tones on a figure, and the contrast between figure and background in dark scenes.
- Which hues mark the surreal scenes.
- Type in menus and notes.
- Pages with pictures: https://80.lv/articles/how-silver-pines-used-rotoscoping-to-create-its-unsettling-horror (the text around them speaks about character frames, rotoscoped monsters, photo textures and billboard environments; the page text holds no captions) and the review at Creative Bloq (its picture credits read "Team 17 / Wych Elm Games", without a description).

## 2. Eclipsium

### Sources

- https://buried-treasure.org/2025/10/eclipsium/. "Eclipsium", review with answers from developer Emil Forsén (Housefire), site author "BuriedTreasure", 24 October 2025. Read in full (7,797 characters). This is the main source: the maker explains the process.
- https://www.thegeeklygrind.com/all-posts/eclipsium-review. "Eclipsium Review", Sam Kahn, 5 October (year not shown; the game came out on 19 September 2025). Read in full (4,528 characters).
- https://gameluster.com/eclipsium-review-total-eclipse-of-a-heart/. "Eclipsium Review – Total Eclipse Of A Heart", Jess Clayton-Berry, 26 September 2025. Read in full (5,087 characters).
- https://www.avclub.com/eclipsium-review-horror-game. "Horror Game Eclipsium Can't Quite Escape the Shadow of More Consistent Peers", Elijah Gonzalez, 19 September 2025. Read in full (6,819 characters).
- https://store.steampowered.com/app/2419670/. Store page, read in full.

### Why it is trending

Steam store page, 22 December 2026: released 19 September 2025; recent reviews "Very Positive (95)", English reviews "Very Positive (2,042)".

### The look in measurable terms

- **Canvas and inks.** Forsén: "we render the game on to a 320×180 canvas on to which we limit the color palette to a small, handpicked color selection that we thought looked good." The number of colours is not stated.
- **Everything else follows from the canvas.** "Lighting and textures had to be tweaked just right to work within the narrow color palette, while compositions and 3D models were made to appear as readable as possible in 320×180. Even shadows had to be adjusted to be as dark and sharp as possible to properly stand out."
- **Dither.** "The most stand-out effect that we use is probably the dithering/pixelation effect." The aim is a style "which more resembled animated pixel art than an actual 3D game."
- **The rule that breaks harmony on purpose.** The player's hand, always on screen, has its own treatment: "[We] applied a completely different colour palette and post-processing from the main game, and exported it in 12FPS as a collection of sprites". It was filmed from a live model, with sculpted objects to hold (Kahn).
- **Motion of the whole picture.** "we used an 'acid trip' effect that slightly shifts the hue and gamma values back and forth which creates this really interesting breathing effect."
- **Effect described by a player.** "The world is almost two-dimensional until you make the slightest movement" (Buried Treasure). "the impression that you're watching heavily filtered, low-resolution video rather than real-time 3D graphics" (Kahn).
- **Hues named in the text.** One outdoor scene is "bathed in the blood red hue of the sky" with a tower and a beating heart that "blots out the sun" (Clayton-Berry).
- **Sources of the look outside games.** Lynch, Cronenberg, the painter Helene Schjerfbeck (Forsén).
- **Cost for the eye.** Clayton-Berry found "the pixelation difficult to play with" at the beginning; an option turns it down, and her eyes adjusted.
- **Type.** The game has "no dialogue, no text" in its story (Clayton-Berry). The type of the menus is not described.

### Family

Pixel art. The maker's own word is "animated pixel art", made from a 3D scene.

### Structure a browser game drawn in code could carry

| Part | Phaser 4 or three.js | What two people without a modeller could draw in 48 hours (inferred) |
|---|---|---|
| A canvas of 320×180, shown at 4 times on 1280×720 and 6 times on 1920×1080 | Phaser 4: game size and zoom, or the `Pixelate` filter | Yes. It shrinks every drawing task: a figure of 24×32 pixels is a full figure |
| A palette of chosen colours with ordered dither | Phaser 4: `GradientMap` with dither when all colours lie on one ramp; an own fragment shader with a palette table and a dither matrix when hues differ. `Quantize` gives regular steps per channel, so a hand-picked list needs the own shader | Yes. One shader for the whole game, and every drawing agrees with the others through it |
| Dark, sharp shadows chosen for 320×180 | Phaser 4: flat shapes with multiply | Yes |
| One near object with its own palette, own treatment and 12 frames per second | Phaser 4: a second camera or an object with its own filters | Yes. One object, for example the thing both players share; photos or film by the team itself |
| Breathing of hue and gamma | Phaser 4: a slow tween on `ColorMatrix` hue, or on the ramp of the own shader | Yes. One value over time; an off switch belongs in the settings |
| Walking through a space in first person | three.js, drawn into a 320×180 target, then the same palette shader | Boxes and boards only. For two players at one device a fixed 2D view in Phaser 4 is the closer match |
| Text | Phaser 4: text on a second layer at full resolution, outside the 320×180 canvas | Yes. Japanese and Chinese characters need more pixels than the canvas gives |

### To be seen

- The number of colours in one scene, and whether the palette changes from scene to scene.
- The dither pattern: ordered matrix or noise, and its cell size.
- How far the hand's palette stands apart from the world's.
- Pages with pictures: https://gameluster.com/eclipsium-review-total-eclipse-of-a-heart/ (captions: "A tower hosting a giant beating heart is at the center of this dying world."; "there's a moment where we appear to be terrified of her") and https://store.steampowered.com/app/2419670/ (the store page text does not describe its pictures).

## 3. CARIMARA: Beneath the forlorn limbs

### Sources

- https://adventuregamehotspot.com/review/5924/carimara-beneath-the-forlorn-limbs. "CARIMARA: Beneath the forlorn limbs review", Will Aickman, 11 March 2026. Read in full (12,710 characters). It holds the most detailed passage on the art.
- https://nc.inverse.com/gaming/carimara-beneath-the-forlorn-limbs-steam-rec. "Horror Mystery Carimara's Biggest Surprise Is Its Touching Story", Robin Bea, 9 October 2025. Read in full (5,049 characters).
- https://www.thegeeklygrind.com/all-posts/carimara-beneath-the-forlorn-limbs-review. "CARIMARA: Beneath the forlorn limbs Review", Sam Kahn, 6 October (year not shown; release day 6 October 2025). Read in full (4,434 characters).
- https://www.useapotion.com/2025/10/carimara-beneath-the-forlorn-limbs-pc-review/. "CARIMARA: Beneath the Forlorn Limbs [Review] – Brief, Beautiful, and Unsettling", Ethan, 7 October 2025. Read in full (5,301 characters).
- https://gameluster.com/carimara-beneath-the-forlorn-limbs-review-devilish-diorama/. "CARIMARA: Beneath The Forlorn Limbs Review – Devilish Diorama", Mateusz Niewierowski, 6 October 2025. Read in full (4,516 characters).
- https://store.steampowered.com/app/3570370/. Store page, read in full.
- Gap: two searches gave no interview or post in which the maker, Bastinus Rex, explains how the look was made. The description below is the view of five reviewers.

### Why it is trending

Steam store page, 22 December 2026: released 6 October 2025; recent reviews "Very Positive (92)", English reviews "Overwhelmingly Positive (1,485)".

### The look in measurable terms

- **Inks.** Three hue groups named: "The purposefully limited color palette [...] all foggy grays, swampy browns, and bruised purples" (Aickman). "a limited, heavily desaturated color palette that complements the gloomy mood" (Kahn).
- **Shape language.** "blocky, low-poly graphics lend a feeling of irreality" (Aickman). The review's data table says "Graphic Style: Low poly", "Presentation: Realtime 3D", "Perspective: First-Person".
- **Surface.** "grainy textures, jittery animations" (Ethan). "Every texture in the game, from the floorboards to the bizarre monster designs, feels worn and real" (Bea).
- **Light.** Two sources: "illuminated by gorgeous candlelight and the glow of the moon" (Bea).
- **Motion.** "Pixelated plants sway and the clouds outside undulate, casting writhing shadows across every scene." (Bea)
- **Faces carry the feeling.** "eyes are wide and staring, and mouths brim with nasty-looking teeth, so that a pleased grin feels just as threatening as a snarl" (Aickman). "Despite the low-poly art style, the characters are incredibly expressive" (Kahn).
- **The rule that breaks harmony on purpose.** Each creature carries one wrong body part that nobody mentions: an owl stands on two human hands, an old woman has four arms. "Nobody you meet seems to consider either feature worth remarking upon." (Aickman)
- **What can be touched is marked.** An object in reach "causes it to glow softly". A topic card that has been used "will darken" (Aickman).
- **Size of the world.** One cottage with a loft and a cellar, and one yard; about half a dozen characters (Aickman, Bea).
- **Type.** No source describes it. The story page says the character speaks "through cards with glyphs long lost".

### Family

Another family: low-polygon 3D with low-resolution, worn surfaces and a desaturated palette, a "diorama" (Niewierowski's word).

### Structure a browser game drawn in code could carry

| Part | Phaser 4 or three.js | What two people without a modeller could draw in 48 hours (inferred) |
|---|---|---|
| Three desaturated hue groups (grey, brown, purple) and one warm light | Phaser 4: canvas textures, tint | Yes. A palette of five covers it: three hue groups, one dark, one candle colour |
| Block figures with few faces and one large expressive face | Phaser 4: polygons drawn on canvas with one flat tone per face. three.js when figures turn in space | Yes in 2D: a body of 8 to 15 polygons, and most of the drawing time on eyes and mouth |
| Jittery motion | Phaser 4: draw each figure in three variants with corners moved by one pixel, and change the variant 6 to 8 times per second | Yes. One function for all figures; an off switch for reduced motion |
| Grain and wear | Phaser 4: one noise texture in multiply over all surfaces | Yes. One texture |
| Moving shadows of clouds and plants over the whole scene | Phaser 4: one dark texture in multiply that scrolls slowly | Yes. One texture, strong effect for its cost |
| Two lights, candle and moon | Phaser 4: two radial gradients, one warm that flickers, one cold that stays | Yes |
| One wrong part per creature | Phaser 4: drawing | Yes. It is an idea per figure and costs one shape |
| Glow for what can be touched, darkening for what has been used | Phaser 4: `Glow` filter, tint | Yes. A second mark beside colour helps every player |
| Free walk in first person through a room | three.js | A room of boxes only |

### To be seen

- Texture resolution, and whether the picture as a whole has a reduced resolution.
- The exact place of purple: shadow, sky or figures.
- The drawing on the cards and the type.
- Pages with pictures: https://gameluster.com/carimara-beneath-the-forlorn-limbs-review-devilish-diorama/ (captions such as "Sometimes it is hard to believe you are not in a perpetual cutscene") and https://www.useapotion.com/2025/10/carimara-beneath-the-forlorn-limbs-pc-review/ (two rows of screenshots under "Check out some screenshots down below", without a description).

## 4. Skate Story

### Sources

- https://softwareengineeringdaily.com/wp-content/uploads/2026/03/SED1900-Skate-Story.txt. "Skate Story", episode 1900 of Software Engineering Daily, transcript of Joe Nash's interview with Sam Eng, March 2026 (17 March 2026 by the address of the episode page). Read in full (54,364 characters). This is the main source: the maker explains the shaders.
- https://www.creativebloq.com/3d/video-game-design/skate-storys-surreal-glassy-visual-design-is-more-real-than-you-think. "Skate Story's surreal, glassy visual design is more real than you think", interview with Sam Eng by Alan Wen, 28 November 2025. Read in full (9,723 characters).
- https://www.avclub.com/skate-story-sam-eng-interview. "Sam Eng talks Skate Story and New York City", Bee Wertheimer, 30 December 2025. Read in full (5,171 characters).
- https://www.pcgamer.com/youre-a-skateboarding-demon-made-of-glass-on-a-mission-to-swallow-the-moon/. "You're a skateboarding demon made of glass on a mission to swallow the moon", Christopher Livingston, 9 June 2022. Read in full (6,811 characters).
- https://store.steampowered.com/app/1263240/. Store page, read in full.

### Why it is trending

Steam store page, 22 December 2026: released 8 December 2025; recent reviews "Overwhelmingly Positive (334)", English reviews "Overwhelmingly Positive (2,363)". The A.V. Club names it among the best games of 2025 (Wertheimer).

### The look in measurable terms

- **The maker's one rule.** "a modern take on retro visuals [...] I want it to look like an old skate tape played on a CRT." "somehow get the vibe across" at high resolution: "I didn't want it to look blurry, and I didn't want it to look like I just put a CRT filter on". "I wanted this game to look like some sort of realistic version of a PS1 game."
- **Shape language.** "the game is very low poly"; "a lot of the meshes are kind of the same. There's a lot of cubes and a lot of kind of repeated things, a lot of straight edges."
- **The warble, the shader that makes cubes look sculpted.** "a 3D texture tiled over the world [...] uses that 3D texture to offset the screen space UV [...] it's pinned in space because it's reprojected. It kind of always warbles the thing at the same place". The aim: "this dreamlike look, and I wanted this sort of clay-like sculpted look".
- **The warble gives way to play.** "If you get close enough, it just becomes straight. And if it's on the center of the screen, it also becomes a little more straight, just so players can see the geometry for what it is [...] the farther away an object is, and then also if it's close to the edge of the screen, it kind of gets a little more of that warble."
- **A second texture of its own.** "the texture of the infernal flames as I call them, which is this wire, this barbed wire kind of thing." The transcript gives no further detail.
- **The body of glass.** The idea comes from "glass beads, being one of the components that's usually embedded in the grip tape of a skateboard" (Wen). On a failed trick the body shatters and the camera rolls over the ground: "my vision just rolls around".
- **Glass as meaning.** "You're made of glass. Stop. Right? Why do you even want to do that? And the game seeks to answer that."
- **Goal in the picture.** "I want you to be able to go towards something that you can see very easily [...] And what easier to see than a giant orb in the sky, right?"
- **Colour.** "a moody setting shot through with sharp neon elements, a hodgepodge of spikes and towering buildings" (Wertheimer). Night in New York is the reference (Wen). No number of colours is stated.
- **Camera.** To the side of the skater, as skate videos are shot, for "a good look at the trick or the texture of the board on the environment" (Wen).
- **The rule that breaks harmony on purpose.** The most fragile material stands in a world of concrete and speed (inferred from Wen's "deliberately contradictory").
- **Screen for pause.** Scan lines and a fisheye like a CRT (Nash).
- **Type.** No source describes it.

### Family

Another family: body of glass in a dark, high-resolution picture with traces of video tape. Nearest name on the given list: stained glass for the body, dark 3D for the world.

### Structure a browser game drawn in code could carry

| Part | Phaser 4 or three.js | What two people without a modeller could draw in 48 hours (inferred) |
|---|---|---|
| A world of repeated plain blocks with straight edges | Phaser 4 for a side or top view; three.js for depth with one instanced cube | Yes. One block, repeated |
| Warble pinned to the world: zero at the centre of attention, growing towards the edge | Phaser 4: own fragment shader that reads a noise texture at the world position (the camera scroll as a uniform). The built-in `Displacement` has no setting for a world position, so it stays fixed to the view | Yes. One shader of about 20 lines; it changes every edge in the game at once |
| The same idea for two players | Phaser 4: two centres as uniforms, one per player | Yes. Edges turn straight near each player, so the picture shows where each one is |
| A body made of glass | Phaser 4: a figure of 10 to 20 polygons; each polygon shows the background with its own offset (own shader), a light edge and one bright side. `ImageLight` with a normal map gives reflections. three.js: a glass material with transmission, on a figure of simple shapes | Yes in 2D. The body needs something behind it to bend, so the background needs bright marks |
| Shattering into its own polygons | Phaser 4: each polygon becomes a moving piece | Yes. The pieces exist already, so the break costs only motion |
| A giant goal always in view | Phaser 4: one disc on a far layer | Yes |
| Camera that rolls on failure | Phaser 4: camera rotation | Yes. An off switch belongs in the settings; the maker has one too |
| Curved, lined screen for the pause state only | Phaser 4: `Barrel` and an own shader for lines | Yes |

### To be seen

- How the glass is drawn: clear or tinted, number of faces, width of the bright edges, how strongly it bends the background. No source read here describes it.
- The number of neon hues in one scene, and which surface carries them.
- The look of the "infernal flames" texture.
- Type.
- Pages with pictures: https://www.creativebloq.com/3d/video-game-design/skate-storys-surreal-glassy-visual-design-is-more-real-than-you-think (pictures credited "Sam Eng / snowhydra, LLC", placed beside the passages on the glass body and on the camera; no captions) and https://store.steampowered.com/app/1263240/.

## 5. Abyssal Lapidary

Chinese title: 《地渊珠宝匠》. Maker: Light Worm (灯蠕虫), one person for code, art and script.

### Sources

- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1849827110432349. "Patchnote 0.2.20 - Some Behind-the-Scenes Context", the developer's post, 20 November 2026. Read in full (through Steam's public news interface). This is the main source on the art process.
- https://www.gcores.com/articles/223378. "在地下城市法顿霍姆，经营一家名为"朱红馆"的旧珠宝店是一种怎样的体验？", with an interview of the developer, 机核编辑部, no date in the page text (it speaks of the release on 10 December 2026). Read in full (4,587 characters).
- https://www.tmtpost.com/8205240.html. Interview article by 游戏茶馆, no title and date in the extracted text (it was written before the release). Read in full (3,503 characters).
- https://www.gcores.com/articles/223123. "模拟经营游戏《地渊珠宝匠》12月10日正式发售", YT17, 4 December 2026. Read in full (2,559 characters).
- https://app.cinevva.com/game-reviews/2026-12-15-abyssal-lapidary-indie-game-design. "Abyssal Lapidary and the art of buying rocks", Oleg Sidorkin, 15 December 2026. Read in full (5,505 characters).
- https://earlygame.com/reviews/gaming/abyssal-lapidary-breaking-rocks-with-gothic-horror-lurking-beneath. "Abyssal Lapidary Review — Breaking Rocks With Gothic Horror Lurking Beneath", Ignacio Weil, 14 December 2026. Read in full (5,568 characters).
- https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1852363463728552. "150,000 Lapidaries Have Joined the Vermilion House!", the developer's post, 17 December 2026. Read in full.
- https://store.steampowered.com/app/3797790/. Store page, read in full.

### Why it is trending

- Steam store page, 22 December 2026: released 9 December 2026; all reviews "Very Positive (1,530)" after 13 days.
- The developer's post of 17 December 2026: more than 150,000 copies sold in the first week.
- Social media: PC Gamer's title of 23 October 2026 says the game "is making the social media rounds" (https://www.pcgamer.com/games/sim/abyssal-lapidary-is-making-the-social-media-rounds-and-i-can-confirm-cutting-gemstones-is-just-as-satisfying-as-it-looks/, read in full); gcores 223123 reports posts of one well-cut gem with tens of thousands of likes.

### The look in measurable terms

- **Origin in one light effect.** The first version came from a 21-day jam with the theme "light": "a very small game loop of how light refracts through a gemstone to create flashes of color, then selling the stone" (developer's post). The gcores interview names the effect: 色散（火彩）, dispersion, the "fire" of a gem.
- **Material made of small cells.** "For ores, I use a voxel-based approach similar to Minecraft's terrain." Each ore consists of nearly 10,000 cells, drawn with a smoother surface (tmtpost). The maker: "每一个矿石都是一个小世界" ("every ore is a small world").
- **The cut gem is simple.** In the program it is a plain model of flat faces (tmtpost).
- **Figures.** "The 3d customer textures are staged 3D assets under matching lighting, color-correct, and then painted over the parts by hand in engine. For assets like paintings, I set up scenes in the engine and then stylize them."
- **Light as a tool of play.** The player shines a lamp through a rock and sees colour beneath the surface (Sidorkin). The bench lets players set light direction and brightness (developer's post).
- **Setting.** A shop in dim, Victorian-style light (gcores 223378), an underground city, "steampunk-style machinery" (Weil). First-person 3D in Unreal Engine 5, chosen for the mystic mood and out of habit from other simulators (gcores 223378).
- **Skin.** All citizens have the same pale white skin (gcores 223123).
- **The rule that breaks harmony on purpose.** One value of the game changes the picture itself: as it rises, "The screen can go gray, eyes start appearing everywhere, and your vision can fail just as you're about to free a gem" (Weil); the text of the Codex turns to garbage signs (Sidorkin). One ore takes the colour out of everything stored near it, and the developer had to explain that this is no defect (Steam post "Dec. 11 Patch: Fixes & Known Issues FAQ", 11 December 2026, read in full).
- **Cost for the eye.** The maker received more complaints about 3D motion sickness than about horror (tmtpost).
- **Inks, number of colours, type.** No source states them. Named in the text: "Crimson veins" beneath the stone (store page), an orange amber and a green gem (Sidorkin).

### Family

Dark realistic 3D, with bright gems as the only source of strong colour (the second half is inferred from the text and needs an eye).

### Structure a browser game drawn in code could carry

| Part | Phaser 4 or three.js | What two people without a modeller could draw in 48 hours (inferred) |
|---|---|---|
| Colour is the prize: grey-brown world, one saturated thing inside it | Phaser 4: palette rule | Yes. It is a rule of colour and costs no drawing |
| A block of matter made of small cells that players remove | Phaser 4: a grid of 100×100 cells (10,000) on a canvas texture as a cross-section. three.js for a rock that turns | Yes in 2D. The rock draws itself from the rule's data |
| A lamp that shows colour under the surface | Phaser 4: a second texture shown through a round mask near the lamp, or an own shader | Yes. With two players, one can hold the lamp and one can work |
| A gem of flat faces with flashes of rainbow colour | Phaser 4: 12 to 24 polygons, tone by angle to the light; an own shader that reads the background three times with a small offset for red, green and blue | Yes. One gem function with a number of sides as its input |
| A state of the rule that changes the whole picture: the colour goes, eyes appear | Phaser 4: `ColorMatrix` saturation tied to the value; a few eye shapes at random cells | Yes. Two effects. The state needs a second sign beside colour |
| One thing that takes the colour from its neighbours | Phaser 4: a radius in an own shader or tint per object | Yes. It can be a rule and a picture at the same time |
| Customers with painted 3D faces in realistic light | three.js and models | Outside 48 hours without a modeller; a pale mask shape in 2D is within it |

### To be seen

- How much of the frame is dark, and how bright the gem is against it.
- Whether the flashes of colour are visible while the gem lies still or only while it turns.
- The type and the frame of the interface.
- Pages with pictures: https://app.cinevva.com/game-reviews/2026-12-15-abyssal-lapidary-indie-game-design (captions: "The Inside Man offers unappraised ore. His stock appears to be in bloom."; "Three promising patches of green and precious little room between them."; both marked as official screenshots of an early build; the caption of the launch trailer gives "the amber at 0:08 and the green stone on the wheel at 0:25. At 1:09 the light picks out a seam in a dealer's sample") and https://earlygame.com/reviews/gaming/abyssal-lapidary-breaking-rocks-with-gothic-horror-lurking-beneath (caption: "A single heavy-handed blow can be the difference between a gem in one piece and a workbench full of rubble.").

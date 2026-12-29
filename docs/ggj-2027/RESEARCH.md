# Global Game Jam study

Written on 14 December 2026 by the lead agent, at the owner's request for a study of recent award winners, playable demos and design topics before a rehearsal pitch is chosen.

Evidence class: desk research by an agent. Every page cited here was read in full, and the numbers come from a public dataset analysed with a committed script. No agent and no person played a game for this study. Play, look and sound are for the owner's hands and for real players.

globalgamejam.org refuses automated requests from this environment. Facts about the jam therefore come from Global Game Jam's own press releases on Games Press, its public slide deck, Wikipedia, pages of jam sites and sponsors hosted elsewhere, and the owner.

## Sources

| Kind | Source |
|---|---|
| Entry data | [Global Game Jam Dataset](https://huggingface.co/datasets/FronkonGames/Global-Game-Jam-Dataset) by Fronkon Games, MIT licence: 31,918 entries collected from globalgamejam.org for 2024 (9,969), 2025 (12,076) and 2026 (9,873). Each row has the game's name, description, page address, theme, languages, diversifiers, platforms, technologies, tags and links to video, build and source. Global Game Jam's own count for 2026 is 9,874 games. `python3 scripts/summarize-ggj-entries.py <games.csv>` (needs pandas) prints every dataset number in this file. |
| Jam facts | Press releases of [7 December 2026](https://www.gamespress.com/Global-Game-Jam-2027-Opens-Jammer-Registration-and-Launches-First-Ever) and [9 January 2026](https://www.gamespress.com/Global-Game-Jam-2026-Announces-Next-Edition-of-the-Worlds-Largest-Game); Wikipedia on [Global Game Jam](https://en.wikipedia.org/wiki/Global_Game_Jam) and [game jams](https://en.wikipedia.org/wiki/Game_jam); the [GGJ Next 2027 slide deck](https://docs.google.com/presentation/d/1yjWEn39537qSE0AAInDA3n0h66KqBnAj/htmlpresent); a fan-run [archive of the 2026 theme and diversifiers](https://alexstormwood.github.io/hackathon-archive/global-game-jam/ggj2026); Gorm Lai on the [licence of the jam's uploads](https://gormlai.github.io/blog/gamejamlicense/). |
| Site awards | [NYU Game Center 2026](https://gamecenter.nyu.edu/thank-you-for-attending-global-game-jam-at-the-nyu-game-center/), [Bremen 2026](https://www.uni-bremen.de/en/dmlab/news/global-game-jam-2026-1), [Malta 2026](https://www.um.edu.mt/newspoint/learn/2026/ninegamescreatedin48hoursatmaltaglobalgamejam.html), [Skopje 2026](https://blog.codechem.com/what-s-behind-all-those-masks-game-jam), [Antwerp 2026 team report](https://previewlabs.com/previewlabs-at-the-global-game-jam-2026/), [Antwerp 2027 site page](https://ggjantwerp.gamejam.be/), [Italy 2026 sponsor picks](https://blog.febucci.com/2026/06/the-winners-of-global-game-jam-2026-italy-for-text-animator/), [Saskatoon 2025](https://itch.io/jam/saskatoon-global-game-jam-2025), a jammer's account of the [Shenzhen 凉屋 site in 2025](https://www.gcores.com/articles/193989), and award statements inside the entries' own descriptions in the dataset. |
| Design | Game Developer on [seven jam prototypes that became products](https://gamedeveloper.com/business/crucial-lessons-from-7-game-jam-prototypes-that-went-commercial), on [judging a Global Game Jam](https://gamedeveloper.com/design/judging-a-global-game-jam), and two pieces on Keep Talking and Nobody Explodes ([interview](https://gamedeveloper.com/design/road-to-the-igf-steel-crate-games-i-keep-talking-and-nobody-explodes-i-), [talk report](https://gamedeveloper.com/design/finding-the-fun-in-bomb-defusal-with-i-keep-talking-and-nobody-explodes-i-)); GameMaker's [list of fifteen jam games](https://gamemaker.io/en/blog/best-game-jam-games). |
| AI tools | [Slapjam's comparison of 27 jams](https://slapjam.ai/news/is-ai-allowed-in-game-jams/) (29 September 2026); TechRadar on the [2024 sponsor criticism](https://techradar.com/gaming/developers-speak-out-against-global-game-jam-ai-sponsor); the Antwerp site page above. |

## The jam in 2027

| Item | What is known | From |
|---|---|---|
| Jam week | 25–31 January 2027, the 18th edition. Each site runs its own 48 hours inside the week. | Press release, 7 December 2026 |
| Registration | Open since 1 December 2026 through the "Participate In Jam" button on globalgamejam.org. New sites are added week by week. | Press release |
| Prep Week | 18–22 January 2027: online sessions for jammers. | Press release |
| Theme | One global theme, revealed by video. The reveal for 2027 is on 24 January (owner to confirm). In 2026 it ran on 24–25 January, the weekend before the jam week. | Stored copies of the jam's own pages, passed on by the owner on 22 December 2026; press release, 9 January 2026 |
| Site schedule | 48 hours from 17:00 on the opening day. Recommended: development until 15:00 on the last day, presentations afterwards. The Antwerp site announces the theme on Friday at 18:00 and stops development on Sunday at 17:00. | Wikipedia; Antwerp site page |
| Diversifiers | Optional extra constraints. A team may select up to four when submitting. Those of 2027 are announced in January 2027 (owner to confirm). | TechRadar, quoting the GGJ site; the stored copies named under "Theme" |
| Upload | Games go to globalgamejam.org. A team uploads an executable or, for a browser game, a play link, and source code is not required (owner to confirm). In 2026, 61.0% of entries carried a downloadable build, 23.0% a source archive and 15.9% a video. | The stored copies named under "Theme"; GGJ Next deck; dataset |
| Submission form | Fields seen on pages of jam sites: name, description, theme, languages, diversifiers, platforms, tools, tags, video, build or play link, optional source, licence choice, a checkbox for AI use (owner to confirm). | The stored copies named under "Theme" |
| Licence, since the jam of 2026 | The team chooses the licence of its game and grants the jam a perpetual right to host it. The team grants no more rights than it holds and keeps its copyright. Open-source parts need a text file that names their licence. Owner to confirm. | Second-hand, because no agent of this team has read the pages of globalgamejam.org: search summaries of 22 and 24 December 2026 of the jam's policies page and of its news item "Updating the License Terms for GGJ Game Submissions"; the stored copies named under "Theme", which another chat of the owner read; search summaries of three site pages of 2026, of which one tells its jammers that the earlier licence is no longer required and two still name a Creative Commons licence |
| Licence, the earlier rule | Every uploaded game stood under one Creative Commons licence for non-commercial use, with attribution and share-alike. The makers kept the game as their intellectual property, with the commercial rights to it. The jam archived every game, with the source code of many, and could use it for promotion. The licence could not be taken back. | Desk research, two pages read in full on 26 December 2026: Wikipedia on Global Game Jam, as edited on 23 November 2026, section "Intellectual property"; Gorm Lai, [GameJam License](https://gormlai.github.io/blog/gamejamlicense/), 29 October 2019, who writes for the jam ("we refuse this. The license cannot be retracted"). Wikipedia names version 3.0 and Lai version 4.0, and only Lai names attribution and the commercial rights. Both pages state the rule in the present tense, so that it has ended rests on the row above |
| Size in 2026 | 39,197 registered jammers, 824 sites, 94 countries, 9,874 games. | Press release |
| Site list | The map of sites is on globalgamejam.org. A web search on 14 December 2026 showed 2027 sites in Shenzhen (企鹅岛站), Hong Kong and Macau, and 2026 sites under the name "GGJ China 2026 × CiGA" in Shanghai and Beijing with a CiGA online site. These lines come from search summaries of pages an agent cannot open: owner to confirm. | Web search |

## How winning works

Global Game Jam describes itself as a non-competitive event, and its press releases name no winners. The awards it announces itself belong to GGJ Next, its programme for ages 10 to 18.

Awards for the main jam come from jam sites and sponsors, each with its own method:

| Site | Method |
|---|---|
| NYU Game Center, 2026 | 58 games submitted for judging. Seven categories chosen by the hosts (Best Game of the Jam, Best Design, Best Visuals, Best Audio, Best Use of Theme, Best Experiment, a sponsor's hardware award) and an Audience Choice Award. |
| Malta, 2026 | No judges. Over 40 participants played all nine games and voted for one favourite. |
| Antwerp, 2027 page | "Is this a competition? No." On Sunday from 17:00 to 19:00 everyone presents and plays, then votes in several categories. |
| Bremen, 2026 | 13 teams, first to third place. |
| Skopje, 2026 | Best Game (with a 300 euro prize), Rising Star, Best Art, Epic Coding. |
| Saskatoon, 2025 | Nine categories, among them Best Beginner Game, Best Veteran Game, Best Solo-made Game, Best Multiplayer and Best Webpage. |
| Shenzhen 凉屋 site, 2025 | Sunday at about 15:00 a booth playtest (摆摊试玩), from 16:00 a showcase (路演) where audience members play on stage, then a vote. |
| 南山CYTE站 and 椰岛站, 2025 | A popularity award each (最佳人气奖), named in the winners' own descriptions. |

Across these sites the categories repeat: best game, design, art, audio, use of theme, an audience vote, and awards for an experiment or idea, for newcomers and for solo work.

## Site-awarded games, 2024–2026

42 games with a known mechanic. "Own" marks an award that is stated only in the entry's own description. Engine and platform are the entry's declaration in the dataset, or the game's page.

### 2026, theme "Mask"

| Game | Award | What the player does | Players | Made with, runs on |
|---|---|---|---|---|
| Help! I glued my hands to my keyboard and my Boss doesn't know that I'm a Lizard | Best Game of the Jam, NYU | A lizard-person in an office holds a real keyboard in front of the face and presses keys with the nose to finish the day's tasks unnoticed. | 1 | Unity; Windows, Web |
| Chromask | Best Design, NYU | A one-against-one fighting game where putting on a colour mask lets a fighter dodge attacks. | 2 | undeclared |
| Ink it Through! | Best Use of Theme, NYU | A tattoo artist hears each customer's story and doodles a design that covers an unwanted tattoo. | 1 | Godot; Web |
| Inspector Mode | Best Experiment, NYU | A precision platformer where a mask lets the player edit the components of the world. | 1 | Unity; Windows |
| Reprehensible | Best Visuals, NYU | A short interactive story about a man whose past lives were history's worst people. | 1 | Unity; Windows |
| Madness Overdrive: Masquerade ∞ Sin | Best Audio, NYU | A party game around a slot machine of masks: present the mask whose emotion fits the scene. | 4 or more | undeclared |
| Benoit Bark! | Sponsor's scent award, NYU | A mystery that switches between a detective and a dog, with a scent device. | 1 | Unity; Web |
| Maske kann auch geil sein | 1st, Bremen | A satirical platformer about a former health minister; the player switches between layers of each level. | 1 | Godot; Windows, Linux |
| My Attack Survivor Kitten | 2nd, Bremen | An arena survival game where masks give a cat new powers. | 1 | Godot |
| Masker Raider | 3rd, Bremen | A top-down shooter: collect mask fragments from skeletons; keyboard and mouse or gamepad. | 1 | Windows, macOS, Linux, Web |
| Ballroom Break-in | Popular vote, Malta | Two players at one computer: a thief blends into a dancing crowd to steal three golden ducks, and a guard with the mouse looks for the thief. | 2 | Unity; Windows |
| S.A.M. (Spirit, Animal, Machine) | Best Game, Skopje | An online arena battle where mask types beat each other in a circle and the attack is throwing your own mask. | several, online | Godot; Windows, macOS |
| Masked Descent | Rising Star, Skopje | A dungeon crawler with generated levels and mask swapping, by a team of mostly first-time jammers. | 1 | Godot |
| Mask of Life | Best Art, Skopje | A platformer that returns colour to a grey world mask by mask; art drawn on a tablet. | 1 | Unity; Windows, macOS, Linux, Web |
| Dalewood's Masquerade | Epic Coding, Skopje | A horror puzzle in virtual reality. | 1 | Unity; Meta Quest 3 |
| Who is the Batman?! | Most Fun, Antwerp | A clicker comedy: unmask a captured Batman on a live stream, sell the masks to viewers, upgrade the stream. | 1 | Unity; Windows |
| C.L.O.N.I. - You're doing Great | Best Game, Best Music & SFX, Best Pretentious Game at its site (own) | A first-person "anti-puzzle" in a clone factory: every button makes things worse while a voice claims to know the way out. Fully voiced. | 1 | Unreal; Windows |
| One Man Show | Best Art, Milan (own) | A platformer about an actor left alone on stage. Mask off: a grey backstage with mechanical puzzles. Mask on: the same place as a fairy-tale kingdom. An applause meter must stay up. | 1 | GameMaker; Windows |
| Theater Setting | Best Game Design at its site (own) | A platformer where each mask swaps the background and its obstacles. | 1 | Unity |
| Face It | Best Idea, ZamJam (own) | A 10 to 15 minute story: the same day replays, and the mask worn changes how people react. Atari 2600 look. | 1 | Unity; Windows |
| Unmasked | Sponsor award Most Unique Concept, and Audience Choice (own) | A first-person walk through total darkness; thrown objects make echoes that show the path for a moment. | 1 | Unreal; Windows |
| Rusted Gauntlets | 1st at the Tiltan site (own) | A party brawl for up to four gamepads with rules that change during the match. | 2 to 4 | Unity; Windows |
| Almost the Best Detective | Sponsor award Best Family Game (own) | Sketch suspects from memory, then pick the culprit from a line-up. | 1 | Unity; Windows |
| you belong here | Best Game Art, Benilde (own) | PS1-style horror: masks hide the player from cultists. | 1 | Unity; Windows |

NYU's Audience Choice winner, Skilamalink, is absent from the dataset.

### 2025, theme "Bubble"

| Game | Award | What the player does | Players | Made with, runs on |
|---|---|---|---|---|
| Blub Blub Bubble | Best Game Design, NYU (own) | Blow into the microphone to steer a bubble past obstacles. | 1 | Unity |
| CleanMa | Best game design, Valencia (own) | Bubbles try to reach and wash a smelly character whom one player defends. | 2 to 4 | Unity; Windows, Web |
| DISS.CO | 最佳人气奖, 南山CYTE站 (own) | Two players grab words from a conveyor belt to complete insults and hit each other with speech bubbles. | 2 | Unity; Windows |
| 泡泡人 | 线下最佳人气, 椰岛站 (own) | Click to build a shape out of bubbles and bring it to the goal. | 1 | Unity; Windows |
| Soda Shooter | Alternative-control award, Málaga (own) | Up to four players join by QR code and aim with their phones' motion sensors at one shared screen. | 1 to 4 | JavaScript, three.js; Web |
| Super Sumo Bubble Battle | First Penguin award, Pittsburgh (own) | Two bubble wrestlers: inflating makes one heavy and slow, deflating gives a burst of speed. | 2 | Unity; Windows |
| Bubble Bash | A development award at its site (own) | An arena fight inside bubbles, keyboard and mouse against gamepad. | 2 | Unreal; Windows |
| Bubbling through the sky | 2nd at its site (own) | A demanding climb with bubble physics. | 1 | Unity; Windows |
| Recursion | Best Beginner Game, Saskatoon | A puzzle platformer: a thought bubble inside a thought bubble; two keys step the thought forward and back. | 1 | Godot; Web |
| OctoSmasher | Best Veteran Game, Saskatoon | An alien grabs cars and people with a bubble beam and throws them at the crowd. | 1 | Godot; Web |
| Bubbles and The Fury | Best Sound, Saskatoon | Explore sea caves on a tank of air while a voiced partner tells the story. | 1 | Windows |
| Merlin's Bubble Trouble | Best Art, Saskatoon | A hand-illustrated puzzle game: blow bubbles to lift rocks, push them with a tail whip. | 1 | Unity; Web |
| Bupole | Best Solo-made Game, Saskatoon | One button: hold to swim as a tadpole that collects air bubbles. | 1 | Unity; Web |
| Búbblèr | Best Webpage, Saskatoon | A four-player online shooter where each player guards a bubble. | 4, online | Godot; Web |

### 2024, theme "Make Me Laugh"

| Game | Award | What the player does | Players | Made with, runs on |
|---|---|---|---|---|
| Drawn Apart | Best game and best art at its site (own) | A puzzle platformer inside an animator's studio and mind. | 1 | Unity; Windows |
| Clash of Clowns: Please the King! | 2nd, KrakJam (own) | Two jesters dance, press combinations and dodge what the king throws. | 2 | Unity; Windows |
| COMEDieval | 3rd, KrakJam (own) | A troll comedian picks jokes for an audience of fantasy races with different tastes. | 1 | Unity; Windows |
| HAPPY NATION | 3rd of 17 at its site (own) | Run an island nation that turns laughter into energy for ten days. | 1 | Unity; Windows |

### What the awarded games share

- **The premise fits in one sentence, and the sentence already amuses or intrigues.** A lizard hiding behind a keyboard, a tattoo cover-up, unmasking Batman on a stream, four parrots in a trench coat (an NYU honourable mention where four players each move one part of the body).
- **The theme is the rule.** In 2026 the awarded readings of "Mask" were: a switch between two versions of the same level (Maske kann auch geil sein, One Man Show, Theater Setting, Face It), a disguise inside a crowd (Ballroom Break-in, Help!, you belong here), a cover-up (Ink it Through!), and a set of powers that beat each other in a circle (S.A.M., Chromask). The Italian sponsor's picks add the graphics meaning: Clipping Mask is a puzzle game about a movable lens that makes objects appear and vanish, and Patchball is a pinball game whose tiles erase what lies beneath them.
- **People in the room count.** 12 of the 42 games are played by several people together, 10 of them at one computer or one shared screen. Of the five audience-voted winners with a known mechanic (Ballroom Break-in, DISS.CO, 泡泡人, Unmasked, Who is the Batman?!), two are two-player games at one computer. At the Skopje site the audience favourite was a word puzzle that one person built in three hours.
- **An unusual way to play earns its own award.** Five games rest on one: a keyboard held to the face, a microphone, phone motion sensors, a scent device, a headset.
- **Small scope, finished.** Play lasts minutes. Bupole uses one button. The descriptions of the winners carry their controls and credits, and several were updated after the jam to name the award.
- **Sites reward more than one strength.** Art, audio, design and theme each have a category, so a game with one outstanding quality has a place.
- **Engines.** Unity is the most common. Godot made the first and second place in Bremen, Best Game and Rising Star in Skopje, Best Use of Theme at NYU and three of the Saskatoon winners. 12 of the 42 run in a browser.

## What all jammers build

From the dataset. Shares of engines are taken among the entries that declare a technology (an engine or a development tool), and shares of platforms among the entries that declare a platform.

| | 2024 | 2025 | 2026 |
|---|---|---|---|
| Entries | 9,969 | 12,076 | 9,873 |
| Entries that declare a technology | 5,822 | 6,210 | 6,431 |
| Unity | 62.9% | 61.6% | 57.0% |
| Godot | 16.0% | 19.6% | 25.6% |
| Unreal | 13.4% | 11.6% | 10.5% |
| GameMaker | 2.5% | 2.5% | 2.4% |
| Entries that declare a platform | 6,282 | 6,607 | 6,970 |
| Windows | 83.8% | 80.1% | 78.7% |
| Web | 15.2% | 25.5% | 27.6% |
| Web entries | 954 | 1,686 | 1,923 |
| Web entries with no declared technology | 192 | 296 | 363 |

The submission form's technology list holds engines, development tools and sponsor tools. It has no entry for browser libraries, so a game written with Phaser appears among the web entries with no declared technology. Of the 1,923 web entries of 2026, 793 came from Unity and 600 from Godot.

Tags, as a share of all entries of the year:

| Tag | 2024 | 2025 | 2026 |
|---|---|---|---|
| 2D | 29.8% | 34.3% | 43.4% |
| 3D | 17.0% | 15.4% | 21.2% |
| Puzzle | 5.9% | 8.5% | 19.4% |
| Casual | 15.1% | 18.2% | 15.2% |
| Action | 9.7% | 11.8% | 14.7% |
| Adventure | 5.6% | 8.6% | 12.0% |
| Platformer | 6.0% | 11.1% | 11.9% |
| First-Person | 6.1% | 5.5% | 11.5% |
| Top-Down | 6.1% | 7.2% | 11.4% |
| Arcade | 9.6% | 14.2% | 10.8% |
| Point & Click | 5.2% | 5.7% | 9.6% |

The shares differ from year to year: the "Mask" year holds more than twice the puzzle share of the "Bubble" year, and the "Bubble" year holds the highest arcade share.

Languages in 2026: English 4,980 entries, Spanish 745, Simplified Chinese 489, Japanese 65. The 489 entries that list Simplified Chinese declare Unity 267 times, Godot 55 and Unreal 45; Windows 372 times and Web 48; their most frequent tags are 2D (340), Puzzle (117), Adventure (84) and Point & Click (76).

## Themes and diversifiers

Themes since 2016: Ritual, Waves, Transmission, What home means to you, Repair, Lost and Found, Duality, Roots, Make Me Laugh, Bubble, Mask. Each is a single word or a short phrase with several meanings. The 2026 theme was proposed by a member of the theme committee who works at the studio behind the Antwerp site.

In 2026, 2,421 of 9,873 entries (24.5%) chose at least one diversifier. The list, with the number of entries that chose each:

| Category | Diversifier | Entries |
|---|---|---|
| Meta | Strangers Thing: nobody on the team has worked together before | 438 |
| Meta | Diverse: three or four diversifiers in one game | 437 |
| Narrative | Stay Local: something tied to your region's culture | 436 |
| Sponsor | Cubes: cubes in the design or the mechanics | 412 |
| Audio | Let's Jam!: play generates music from the players' actions | 404 |
| Code | Random encounter: built around procedural generation | 254 |
| Art | Life isn't black and white: a random colour palette for every playthrough | 231 |
| Art | Masterpiece: the game produces a picture fit for a wall | 221 |
| Art | The World is Alive: even stationary objects are animated | 199 |
| Design | It's about time: changing the flow of time is a key mechanic | 186 |
| Sponsor | Cross-Platform Play: the same game on PC, web or mobile with adapted controls | 174 |
| Narrative | A rolling stone gathers no moss: the player never stops moving | 173 |
| Design | Many hands make light work: for four or more players | 169 |
| Accessibility | Out of Sight: playable by sighted and blind players alike | 144 |
| Code | Cartridge Ready: the game is under 10 MB | 143 |
| Meta | Take a Walk: playable outside while walking | 130 |
| Narrative | Undefined Language: all text and speech in an invented language | 122 |
| Accessibility | Hands Off: played without hands | 64 |
| Meta | Something Borrowed: a tabletop game with materials borrowed from other jammers | 58 |

Three student-challenge themes and three further sponsor diversifiers (a Fortnite editor, an avatar kit, a scent device) complete the list. The 2027 list will be new. A game built on `templates/game-starter/` starts close to two diversifiers of the 2026 kind: the starter's build is under 2 MB, and its browser checks cover keyboard play on a desktop viewport and emulated touch on a phone viewport.

## Jam games that reached the market

| Game | Jam | What the sources say carried it |
|---|---|---|
| Surgeon Simulator | Global Game Jam 2013, theme "Sound of a Heartbeat" | A one-joke premise (a surgeon's clumsy hand) explored through many variations: an operating room, an ambulance that jolts, a space station without gravity. Streamers spread it. A commercial version reached Steam in April 2013 and sold over two million copies in two years. |
| Keep Talking and Nobody Explodes | Global Game Jam 2014 | The team noticed a dozen people watching one person in a headset, and gave the watchers a job: they hold the manual, the player sees the bomb. The team filmed the first playthrough at the jam; the video reached about 150,000 views in a few days, and the team went full-time. Over 200,000 copies in the first year. |
| SUPERHOT | 7DFPS 2013 | One rule ("time moves when you move"), a clear look, and a prototype playable in the browser with no download. |
| Inscryption | Ludum Dare 43 | The jam theme "Sacrifices must be made" became the card rule itself. |
| Celeste | A four-day jam, 2016 | A complete small platformer on a tiny virtual console; the original build is still playable. |
| Baba Is You | Nordic Game Jam 2017 | A jam game later developed into a full release. |
| Gods Will Be Watching | Ludum Dare 26 | One scenario of costly choices, later extended into a series of them. |

Lessons the developers and judges state in these sources:

- A jam is about finishing something. A prototype answers a question. Both end with a controller in someone's hands (Capy, on Super Time Force).
- Show the game to people and listen. The Keep Talking team stood behind players and listened to their conversation: "none of these groups ever told us this was a problem".
- Decide the experience the player should have, and let that decide the mechanics. Keep Talking turned from "a bomb game" into "a communications-based party game".
- A failure should feel like the player's own doing. Keep inputs simple so the challenge sits in the decision.
- Rules on screen must be unambiguous. The Keep Talking team removed the capital O from serial numbers because players read it as a zero.
- A judge at a Dutch site, Ernest Adams, scored programming, graphics, sound and gameplay, each on innovation, quality and completeness. He weighted completeness most; the artist and the audio engineer beside him disagreed, and one of them ranked highest the game he ranked lowest.

## AI tools

- **Central policy.** Slapjam's comparison quotes the Global Game Jam policy as checked in January 2026: the jam "will not have any restrictions around AI usage within the jam, including generative AI", with the rules on copyright applying. The owner's statement of 4 December 2026 is the same: no regulations on AI usage so far. A stored copy of the jam's own policy, passed on by the owner on 22 December 2026, reads the same way: no restrictions, and copyright rules apply (owner to confirm).
- **Sites decide for themselves.** The Antwerp site's page for 2027 reads: "we have decided to prohibit the use of GenAI at our jam site". Its reason is that jams are for working with other people. Algorithms that were common before 2020, such as speech recognition and computer vision, stay allowed there.
- **Other jams.** Of the 27 jams Slapjam compared, 8 ban or limit generative AI (among them GMTK Game Jam, Brackeys and Godot Wild Jam), 7 allow it, 3 say nothing and 9 require it.
- **Sentiment.** In January 2024 well-known developers criticised Global Game Jam in public for accepting two AI-tool companies as sponsors of diversifiers, pointing to its young audience.
- **Practice.** itch.io pages carry an AI field. The six Saskatoon winners read for this study state "No generative AI was used". S.A.M., Best Game in Skopje in 2026, states "AI Assisted" for code. 泡泡酒馆 from the Shenzhen 凉屋 site states "AI Assisted" for graphics and sound. In the dataset, at most 86 of the 9,873 descriptions of 2026 name an AI tool.
- **One jammer's account.** The author of 泡泡酒馆 lost about three hours to a merge shader written by ChatGPT and rewrote it by hand, used Suno for music, and advises: AI for chores, core art by hand, and a label on AI-made work.

This team is the owner and AI agents. The rule of the site where the owner registers therefore decides whether the team can enter there. The statement of AI use in each game's `DESIGN.md` is the text for the submission and for any question at the site.

## Demos for the owner's hands

Browser games from the sites studied, each page read in full:

| Game | Why it is on the list | Address |
|---|---|---|
| Bupole | Best Solo-made Game. One button. | https://scorched-torch.itch.io/bupole |
| Recursion | Best Beginner Game. The theme as a rule. | https://coffeewhitener.itch.io/thoughtbubble |
| OctoSmasher | Best Veteran Game. One verb: grab and throw. | https://dannyhx.itch.io/octosmasher |
| Merlin's Bubble Trouble | Best Art. | https://tigpan.itch.io/merlins-bubble-trouble |
| 泡泡酒馆 | Two players at one keyboard, from the Shenzhen 凉屋 site. | https://bale007.itch.io/tarven-bubble |
| Búbblèr | Best Webpage. Needs four players online. | https://gabzdc24.itch.io/bubbler |
| The Jam @ GDC 2026 | 18 listed games made in 36 hours at a jam that Global Game Jam and GDC ran for about 100 jammers, theme "Celebrate"; nine play in the browser. | https://itch.io/jam/the-jam-at-gdc |

On globalgamejam.org, which the owner's browser can open: the page of NYU's 58 games (`https://globalgamejam.org/group/31198/games`, the address given on NYU's award page), where "Help! I glued my hands to my keyboard…" and "Ink it Through!" are declared as web games.

Things to note while playing each one: the seconds until your hands do something that the game answers; whether you could tell a friend the game in one sentence after half a minute; what a person standing behind you would understand; where the theme sits in the rules; whether you start another round without being asked.

## What the study changes in our preparation

1. **Four questions for every pitch.** The sentence a visitor at the booth hears. What a bystander sees in the opening ten seconds. The second meaning of the theme that the rule is built on. Who plays: one person, or two at one device. `game-designer` answers them for each pitch.
2. **Meanings before ideas.** At hour zero the designer lists the theme's meanings (the object, the social meaning, the technical term in graphics, code or music, the verb) before writing pitches. The awarded readings of 2026 came from the social and the technical meanings.
3. **Booth-ready by the site's closing time.** A stranger starts, learns and restarts without help, the screen reads from two metres, and there is sound. At three of the sites above (Malta, Antwerp, Shenzhen 凉屋) people play the games at the end and then vote.
4. **Two players at one device belongs in the starter.** A second set of keys, a second gamepad and two touch areas, added to `templates/game-starter/` and checked by its browser suite before the rehearsal that uses them.
5. **The owner films people who have agreed to it.** A short video of a real playthrough serves the entry's page, and it is the first film of a person who plays one of the project's builds.
6. **The browser stays the platform for this jam.** Among the entries that declare a platform, the share that declares the web grew from 15.2% to 27.6% in two years, and a browser build needs no download at a booth. Godot's growth is recorded for the engine question in `README.md`.
7. **The site's AI rule is read before registering.**

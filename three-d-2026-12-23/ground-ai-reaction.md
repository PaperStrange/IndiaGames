# Ground: how players, stores and jams react to games made with AI

Written on 23 December 2026 for the study in [BRIEF.md](BRIEF.md). All sources were read on that day.

**Evidence classes.** "Source read in full": every sentence of the article was read; the address stands in the source list (A1 to A42). "Measurement of this project": counted by the author, with the command or file named. "Search summary": the page refused the automated request and only a report of it was read. "Inference": the author's own reading. Review scores on Steam are the English-language figures that the store page showed on 23 December 2026. Most cases are games the press wrote about, so they say what can happen and give no rate at which it happens.

`docs/ggj-2027/RESEARCH.md` (lines 217 to 227) and `docs/jam-readiness-2026-12-23/SHOWING.md` (finding 12) already hold the central jam policy, the site that prohibits generative AI, the count of 27 jams, the sentiment of 2024 and two accounts of peers asking about AI. These points are left out here.

## Findings, in order of weight

### 1. The label is now ordinary on Steam, so it sets no game apart, and it does not protect one either

- **Sources state.** Two counts agree on the direction. From SteamDB's lists: 1.5% of the releases of January 2024 carried the AI disclosure, 28.7% of January 2026, 49.8% of October and 52.8% of November 2026, which is 2,790 of 5,280 games (A1, read by its author on 1 December). From Valve's own flag and the store pages: 13.4% of 2024, 24.0% of 2025, 45.0% of 2026 up to 23 December, which is 15,895 of 35,316 games (A2). Among the 2026 releases with fewer than 10 reviews 52% disclose, among those with 1,000 or more 16%. Among disclosures of 2026, art is named in 63%, text and translation in 36%, music and sound in 24%, code in 18% (A2). Valve's staff said in October 2026 that some low-quality games get exposed at Next Fest and that they are "fully aware of the situation" (A3).
- **Independent sources.** Two counts (A1, A2). A third report of November (A4) carries figures close to those of A2, with the same categories, and may have the same author. All of them count what developers declare.
- **Inference.** The owner's worry about the crowd is well founded as a problem of being found: a new game shares its month with thousands of others. The lower share among large games shows a link between disclosure and few players, and small games differ from large ones in many other ways.
- **Class.** Source read in full; the last point is inference.

### 2. Steam asks about what players see, hear and read. These games have to declare

- **Sources state.** Valve's page asks about AI "in creating content that ships with your game, and is consumed by players. This includes content such as artwork, sound, narrative, localization, etc." Efficiency gains from AI tools are "not the focus of this section". Content is either pre-generated or live-generated; live generation also needs a description of guardrails. The review before release judges AI output "the same way we evaluate all non-AI content", with a check for illegal or infringing content and agreement with the marketing. Some answers can be changed after approval only through Steam Support. AI-generated sexual content during play is excluded (A5). The store page prints the developer's own words under "AI Generated Content Disclosure" (seen on five store pages, A6 to A10).
- **History.** In 2023 Valve refused at least one game because the rights to the training data were unclear, and said its aim was not to discourage AI (A11). The rule of disclosure came in January 2024 (A1, A12), and the wording on efficiency tools in January 2026 (A12). In October 2026 Valve's Tom Giardino said: "We don't want to be gatekeepers telling developers which tools they should or shouldn't use" (A3, A13, both after one Korean report).
- **Independent sources.** Valve's own page for the rule; three outlets for the history.
- **Inference.** The agents wrote the texts, the translations and the code that draws the pictures and plays the sounds. By the wording "created with the help of AI tools", text, localization, artwork and sound of these games all count as pre-generated content. The exemption for coding helpers covers a program that a player never perceives as such; claiming it for pictures that AI-written code draws would read as evasion. Code that draws at run time generates nothing by AI while the game is played, and the statement has to say so, because a reader can confuse the two.
- **Class.** Source read in full (section and questions on AI); the reading for these games is inference.

### 3. Most visible anger is about AI in the parts players came for, and inconsistency is what gives it away

| Game | What was objected to | What followed | Source |
|---|---|---|---|
| Vapor World: Over The Mind, August 2026 | Generated cutscenes in which the main character's model changed from shot to shot; generated voices. About 100,000 wishlists before launch | Mostly negative at launch; cutscenes removed; 50% positive of 90 reviews on 23 December. Its page now declares AI voices alone | A14, A10, A32 |
| The Binding of Isaac: Repentance+ | Generated music in an update | Recent reviews below 10% positive; the creator had it removed | A15 |
| Party Animals, May 2026 | A 75,000 dollar contest that required generative AI; nothing in the game itself | Reviews dropped to 21% positive; the contest was cancelled | A15 |
| Clair Obscur: Expedition 33, 2025 | Placeholder textures left in the game | Removed within five days; the Indie Game Awards withdrew two awards | A15, A16 |
| Hardest, January 2026 | "Soulless", AI art; about 30 reviews | The developer announced that he would delete his game | A16 |
| Future? No Thanks!, October 2026 | AI voice lines and a little AI code in a satire of generative AI | Lines re-recorded by actors, refunds offered to anyone who felt betrayed | A17 |

- **Measurement of this project.** On Vapor World's first page of most helpful negative reviews in English, 9 of 10 name AI, and 6 of those are marked as refunded (`ai-reaction-tools/top-reviews.py 1996090`). The top one, with 333 votes: the AI "couldn't even keep the main character's model consistent".
- **Independent sources.** One outlet states the rule: "The objection is to substitution, not assistance" (A14). The cases above come from four outlets and one page of player reviews.
- **Inference.** Three different things are attacked: replacing the craft that is on sale, breaking a promise the maker made, and sloppiness that a player notices before knowing its cause. The first two concern honesty and fairness, and no quality of work answers them.
- **Class.** Source read in full, measurement of this project, and inference.

### 4. In games close to ours, the words and the menus are what players read as AI

- **Measurement of this project.** Two well-received games whose makers disclosed AI for text and interface were read through their most helpful negative reviews in English.
  - Zombies Aren't Real (AI coding tools; parts of text, translation and interface; 95% positive of 3,847): 6 of 10 raise the maker's use of AI. "There are obvious text and UI generated content. AI coding tools have tendency to over-describe everything." "The descriptions have that classic AI 'voice'". "The UI feels like it lacks a human touch."
  - Defilade (AI for text, buildings, some effects and animation; 80% positive of 3,502): 3 of 10. "The language in the user interface itself is very LLM-like. I'm very pro-AI for development ... but this is slop. Its missing the feeling of a human curator behind the prompt." Even a recommending review says it is "very noticable that AI has been used for text and UI".
- **Sources state.** One journalist reports the same complaint about Defilade's interface and menus (A18).
- **Independent sources.** Two games, about nine reviewers, one journalist.
- **Inference.** This is the finding with the most direct use for the project, because agents write every line of text and every menu here, in three languages. No one accuses the drawings of these games of being generated, since there are none like that to accuse; the prose is exposed. A person who shortens and rewrites the player-facing text in their own voice answers the most repeated complaint. For Japanese and Simplified Chinese the fluent review that `CLAUDE.md` already asks for does the same work.
- **Class.** Measurement of this project (first page of reviews each; the matches with "AI" for soldiers' behaviour were taken out by reading), source read in full, and inference.

### 5. Games with much AI in them were well received when the game was good and the maker said so early

| Game | What AI did, by the maker | What people did | Score |
|---|---|---|---|
| Slotbound, November 2026, one maker, first game | "Virtually all of the code"; backgrounds, effects, promotional pictures, some sounds | Idea, daily play and checks; units and icons from bought packs and by hand; music mostly by a volunteer | 90% of 773; about 1.33 million dollars gross in a week (A19, A20, A6) |
| Zombies Aren't Real, November 2026 | Code, parts of text, translation and interface | Idea and design | 95% of 3,847 (A8) |
| Tasty Chef, September 2026 | "All visual art assets and music" | Selection and integration | 91% of 579 (A7) |
| Defilade, December 2026, one maker | Text, buildings, some effects and animation | Soldier models, voices, music, about 99% of animation from motion capture | 80% of 3,502; first place among top sellers (A9, A18, A21) |
| Codex Mortis, 2026 | "Entire code of the game, text, arts, sounds and music" | Direction | 83% of 110 (A22) |

- **What they share.** Each states its use on the store page in one to five plain sentences. Four of the five offer a rule or a mix that a reviewer can name. Defilade's page lists what people made. Slotbound's maker reads the reviews daily and released over ten updates in the ten days after launch. He told players in July, four months before launch, and says of the disclosure: "I dislike lying" (A19, A20). A free demo came first for at least three of them.
- **Measurement of this project.** The most helpful negative reviews of Slotbound (10 of 10) speak of luck and lack of choice, and none of AI. In one of four for Tasty Chef, AI art is named as a reason why the price feels too high.
- **Independent sources.** Five games; press accounts for three of them.
- **Inference.** Disclosed AI does not decide a verdict. These are successes that were chosen because they succeeded, so they show that it is possible and say nothing on how likely it is. Codex Mortis, which sells itself by being all AI, has the fewest reviews of the five; "made by AI" as the headline draws the curious and the hostile.
- **Class.** Source read in full, store pages read on 23 December, measurement of this project, and inference.

### 6. On average a disclosed game does somewhat worse, and no source proves the cause

- **Sources state.** Average positive share, games with at least 50 reviews, 2026: 79% with and 83% without disclosure (A2). Paid games of January to October 2025 with at least 100 reviews: median 84.6%, about 4 points under the others. With publisher, experience and kind of game held equal, disclosing games had about 53% fewer reviews; the analyst used 9,879 games and takes reviews as a stand-in for sales (A23, A24). The effect was larger for established developers and close to nothing for games of low quality or without a marketing budget (A23, A24).
- **Independent sources.** Two data sets for the score. One analysis for the 53%, read through two outlets; the analyst's own report did not open.
- **Inference.** The cost in the score is small, and the cost in attention may be large for a game that would otherwise do well. For a first small game by an unknown maker, the 2025 analysis predicts little loss from the label. The unmeasured part, how carefully the game was made, stays inside every one of these numbers.
- **Class.** Source read in full; the reading for the owner is inference.

### 7. In surveys most players reject AI, above all for creative work, while purchases are more lenient

- **Sources state.** Quantic Foundry, late 2025: 85% of the answers on the negative side, 63% "very negative", 7.6% positive. Positive answers: 3% at ages 13 to 17, 7% at 18 to 24, 22% above 45. Players who care for story and characters are the more negative (A25). A search summary of the original adds 1,799 respondents, October to December 2025, with artwork, music and dialogue rejected most and adjusting difficulty least. Developers: 55% call the effect on the industry negative, 8% positive, 40% use such tools at work, of more than 2,600 respondents, published 12 November 2026 (A26). 52% said negative in the edition of January 2026 (A14, A21).
- **Independent sources.** One survey of players, one series of surveys of developers.
- **Inference.** The players of the survey are people who fill in a game-motivation profile online, and the young and story-minded are the strictest. Tom's Notebook and Small Hours lean on story and mood, so they meet a stricter audience than a game of numbers would. Findings 5 and 7 stand side by side: people state a principle, and many buy a game they enjoy all the same.
- **Class.** Source read in full for the reports, search summary for the original of Quantic Foundry, and inference.

### 8. Late or partial disclosure costs trust, and small use is no shelter

- **Sources state.** Big Walk said on 10 November 2026 that chatbots had touched "well under 0.1%" of its code. It had not declared this on Steam, since Steam does not ask for it. 366 negative reviews came that day and 130 the next; positive ones were more, 426 and 652. Reviewers asked for disclosure before the sale (A27, A28, A29). It stands at 93% of 41,539 and won two prizes at The Game Awards on 10 December (A30). For Zombies Aren't Real the negative review with the most votes (86) accepts AI code and objects to the word "parts": "why be so coy about how much was used? ... own it". Its evidence was comments left in a configuration file that ships with the game.
- **Independent sources.** Three accounts of Big Walk, one player review.
- **Inference.** Two rules follow. The statement names the full extent the first time. And whatever a build ships can be read: this repository is public and records agents' work in detail, so the statement and the repository must agree.
- **A defect to check in our own text.** Tom's Notebook tells the player in all three languages, beside the save button: "Optional. No account, upload or AI." (`game/src/ink/content.ts`, lines 32, 57 and 77 on `toms_notebook`; shipped in 0.2.0, 0.2.1 and 0.3.0.) The sentence means that saving uses no AI service. A player who later learns how the game was made can read it as a denial. A next version needs other words, such as "Optional. Saved only in this browser. No account and no upload." The dashboard's `index.html`, `app.js` and `README.md` on `main` hold no statement of AI use (word search for "AI", no match).
- **Class.** Source read in full, measurement of this project, and inference.

### 9. Juries and festivals of independent games can be stricter than players

- **Sources state.** On 9 November 2026 a group of jurors of the Independent Games Festival declared that they will not vote for a game made with generative AI "in any capacity", code included. It is their own statement, and other jurors did not sign (A31, A28). The Indie Game Awards withdrew two prizes for leftover placeholder textures (A15, A16).
- **Independent sources.** Two award bodies, several outlets.
- **Inference.** A festival prize for independent games is a poor aim for these games at present. The awards of the owner's jam site are a separate matter with their own rule.
- **Class.** Source read in full; a search summary gives the number of signers as nineteen. The last point is inference.

### 10. Online jams have closed to AI, while jam players rate AI-coded entries about the same

- **Sources state.** In 11 large recurring jams on itch.io, the share of entries made under some ban on AI rose from 6% in 2023 to 28%, 89% and 94% in 2026 (81% without the GMTK Game Jam). No series that adopted a ban went back. Of 56 upcoming jams with a rule in October 2026, 36 ban AI-made assets, and 10 of those bans name code (A33). At the same jam, Micro Jam, 234 of 541 entries declared AI; their median place was 47% of the way down the results against 52% for the others, a difference within chance (A34). At Epic's AI MegaJam in November 2026, with 2,782 entries, the game at the top of itch.io's popularity list said "no AI"; that list is no jury result, and the article credits both the mood and the game (A35).
- **Independent sources.** One data set of rules, made by a company's AI agents with one classifier and no peer review. One count of results, published by an AI jam with sponsors from that trade. One account of the MegaJam.
- **Inference.** Global Game Jam's open rule is now the exception among large jams. A jam after January has to be chosen by its rule. The people who fill a jam site are partly the same people who enter the banning jams, so some will hold that view in the room.
- **Class.** Source read in full; the reading for the owner is inference.

### 11. itch.io separates care from bulk, and its label names code, pictures, sound and text one by one

- **Sources state.** On itch.io 50.4% of the games published in the week to 15 October 2026 disclosed generative AI (A36). In November it deleted "a couple terabytes" of bulk uploads and added a "No AI" filter to its search. Its guidelines speak against projects "predominantly created by algorithms or AI with minimal human intervention" and against "minimal curated design", and allow AI that "adds substantial value to the user experience" and is disclosed (A37, A38). The label has separate marks for graphics, sound, text and code; self-contained algorithms such as procedural generation or dynamic music need no mark (A39, November 2024).
- **Independent sources.** Three outlets quoting the site; its own page refused the request.
- **Inference.** Code and text are marked without doubt. For graphics and sound the site has no rule on pictures drawn by code that an AI wrote. The mark "AI" for both, with one sentence that says how, is the choice that no visitor can call hidden. A game hidden by the filter loses visitors who would not have wanted it.
- **Class.** Source read in full; the marks are inference.

### 12. Human work is accused too, and an open record of the making is the best known answer

- **Sources state.** Shrine's Legacy was called "AI slop" although its team says that people did all of it (A40). Crime Scene Cleaner received negative reviews over assets bought from a store; the studio stated its policy, replaced some pieces and the anger eased (A41). Schrodinger's Cat Burglar changed its cover because so many took it for AI. Makers answer with diaries and short films of the drawing process (A42).
- **Independent sources.** Three outlets, three games.
- **Inference.** Looking generated is judged by habit: the sepia cartoon cover, uneven lettering, a glossy sameness. For this project a film of the pen or the code drawing the picture is truthful evidence of how it was made, as long as the caption says that agents wrote the code.
- **Class.** Source read in full; the use for the project is inference.

### 13. Which objections apply to these games

All of this is inference from findings 1 to 12 and from `BRIEF.md`.

| Objection | Applies? | Reason |
|---|---|---|
| "The pictures, voices or music were generated from other artists' work" | Partly | No image, music or voice generator is used. The language model that writes the drawing code was itself trained on other people's work, so a principled opponent keeps the objection. |
| "The look changes from picture to picture" | Little, while it is guarded | Code draws from one set of colours, line widths and proportions. A new 3D scene beside flat screens can bring the fault back. |
| "Nobody made this; a machine did" | Fully | Agents wrote code, text, pictures and sounds. The answer is a named person with decisions that can be told. |
| "AI replaced paid people" | Weakly | One person without a budget. Reviewers granted this to Slotbound and Defilade; others refuse it. |
| "The text and menus sound like AI" | Fully | See finding 4. |
| "AI in any capacity is wrong" (energy, labour, companies) | Fully | No design answers it. The honest reply is a plain statement, and no argument. |
| "It was hidden" | Only if the statement is late, partial or contradicted | See finding 8. |
| "One more careless game in the flood" | Decided by the game | Small free browser games with several versions and few human players look like bulk from outside. One finished game shown well speaks better than five. |

**For the 3D question.** No source read here says that 3D makes players accept an AI-made game or play it longer. One reviewer of Zombies Aren't Real found the 3D view a hindrance: it hides streets, and "a flat perspective would be much more comfortable". A 3D direction for Tom's Notebook earns its place by making the drawn line easier to read or more surprising to use. Decoration in 3D adds a surface on which inconsistency shows.

### 14. An honest statement, and the four properties that read as care

Drafts and inference throughout. The owner approves the wording, and each sentence stays only where it is true for that game.

**Store page:**

> One person directed this game and AI agents (Claude) built it. The agents wrote the program code, the on-screen text and its translations. That code draws the pictures and plays the sounds; no image, music or voice generator was used. Nothing is generated by AI while you play. [Name] chose the idea, played the builds and decided what stayed. [A named fluent reader checked the Japanese and the Chinese.]

**Jam stage, after the game has been seen:** "I made this with AI agents. They wrote the code, and that code draws and plays everything you just saw. The idea and the choices are mine, and I am happy to show you how." This agrees with the spoken answer in `docs/ggj-2027/sheets/ai-statement.md`; the place within the minute stays the owner's decision, as `SHOWING.md` says.

Words to leave out of any page: "hand-drawn", "handcrafted", "no AI art", "some AI help". Each invites the reply that finding 8 shows. The cover and the promotional pictures come from the game itself, since the disclosure covers marketing too.

**Four properties:**

1. **One idea that a player can repeat.** Reviewers forgave AI where they could name what was new: slots that summon an army, a city plan as defence. Codex Mortis was described through the game it resembles. For Tom's Notebook the sentence exists: the line you draw becomes the level.
2. **Everything belongs together, down to the menu.** The same line, colours, movement and sound on title, play, result and cover. Vapor World shows the price of one foreign part.
3. **Words that a person would say.** Short, specific, sometimes odd, with nothing explained twice. This is where these games are weakest, and no code check measures it.
4. **Signs that a person is there.** A name, two or three decisions with their reasons, changes made after a player's remark with that remark quoted, and answers to comments. The project has no human session yet, so the third sign waits for the first players.

Properties 1 and 2 can be built by agents. Properties 3 and 4 need the owner's hand, and they answer the complaints that players repeat most.

## What stayed unknown

- How players judge pictures drawn by AI-written code when no image generator is used. No source separates this case. Codex Mortis used generated pictures with AI-written animation.
- Whether 3D changes engagement or the reaction to AI in small browser games.
- How a voting room at a Global Game Jam site treats a game openly made with AI agents. `SHOWING.md` left the same question open, and no account was found.
- The rule of the owner's jam site, and the policy of Global Game Jam for 2027: globalgamejam.org refused the request.
- Valve's announcement of January 2024 in its own words: the page opened without its text. The current rule was read on Valve's documentation page.
- The full text of the jurors' statement (behind a subscription), the original pages of Quantic Foundry and Game Oracle, and itch.io's guidelines (all refused or did not open).
- Refund numbers. Steam publishes none. "Product refunded" on single reviews is the only trace.
- The size of the effect for free browser games. Every number here is about Steam, mostly about paid games.
- Whether reviews in Japanese and Chinese raise the same complaints. About half of Slotbound's reviews are in Chinese, and only English ones were read.

## Sources, read on 23 December 2026

| Id | Source |
|---|---|
| A1 | GamesChart, monthly AI disclosure count, updated 8 December 2026: https://gameschart.com/data/steam-ai-disclosure-count/ |
| A2 | PC Game, AI on Steam in 2026, data of 23 December 2026: https://www.pcgame.com/steam-ai-statistics |
| A3 | PC Gamer, Valve on AI slop and cloning, 28 October 2026: https://pcgamer.com/software/ai/valve-admits-steam-has-an-ai-slop-and-cloning-problem-but-says-we-dont-want-to-be-gatekeepers-telling-developers-which-tools-they-should-or-shouldnt-use |
| A4 | Outlook Respawn, 3 November 2026, on the analysis by u/ploz: https://respawn.outlookindia.com/gaming/gaming-news/steam-ai-disclosures-near-50-in-october-2026 |
| A5 | Valve, Steamworks documentation, Content Survey (section and questions on generative AI read in full): https://partner.steamgames.com/doc/gettingstarted/contentsurvey |
| A6 | Steam page of Slotbound: https://store.steampowered.com/app/4459590 |
| A7 | Steam page of Tasty Chef: https://store.steampowered.com/app/5019920 |
| A8 | Steam page of Zombies Aren't Real: https://store.steampowered.com/app/5185890 |
| A9 | Steam page of Defilade: https://store.steampowered.com/app/5246700 |
| A10 | Steam page of Vapor World: https://store.steampowered.com/app/1996090 |
| A11 | TechCrunch, Valve's answer of 3 July 2023: https://techcrunch.com/2023/07/03/valve-responds-to-claims-it-has-banned-ai-generated-games-from-steam/ |
| A12 | PC Gamer, the changed form, 16 January 2026: https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/ |
| A13 | Game Developer, 28 October 2026: https://www.gamedeveloper.com/pc/valve-addresses-steam-ai-cloning-problem |
| A14 | IndieForGames, 30 August 2026: https://indieforgames.com/steam-ai-art-backlash/ |
| A15 | GameRant, eight games review-bombed over AI, 23 November 2026: https://gamerant.com/steam-games-review-bombed-over-ai-content-ranked/ |
| A16 | Futurism, 14 January 2026: https://futurism.com/artificial-intelligence/indie-developer-deleting-entire-game-ai |
| A17 | PC Gamer, 24 October 2026: https://www.pcgamer.com/gaming-industry/game-development/i-drank-from-the-chalice-of-blood-indie-dev-scrubs-his-game-of-ai-generated-voice-lines-having-previously-described-the-technology-as-anti-human-and-anti-art/ |
| A18 | Windows Central on Defilade, 16 December 2026: https://windowscentral.com/gaming/pc-gaming/defilade-steam-top-seller-ai-disclosure |
| A19 | GamesRadar on Slotbound, 24 November 2026: https://gamesradar.com/games/roguelike/a-solo-developers-first-game-made-usd1-3-million-on-steam-in-a-week-despite-gen-ai-use |
| A20 | Inven Global, interview with Slotbound's maker, 23 November 2026: https://www.invenglobal.com/articles/29038/slotbound-sold-200000-copies-made-solo-by-first-time-developer |
| A21 | Inven Global on Defilade, 15 December 2026: https://www.invenglobal.com/articles/30046/solo-developed-rts-defilade-hits-1-on-steam-top-sellers-despite-disclosing-ai-use |
| A22 | Codex Mortis: Steam page https://store.steampowered.com/app/4084120 ; PC Gamer, 13 December 2025: https://www.pcgamer.com/games/roguelike/this-roguelite-claims-to-have-the-dubious-honor-of-being-the-worlds-first-fully-playable-game-created-100-percent-through-ai-in-a-milestone-for-slop-everywhere/ |
| A23 | PC Gamer on Game Oracle's analysis, 21 June 2026: https://www.pcgamer.com/software/ai/data-analyst-finds-ai-stigma-on-steam-can-reduce-the-number-of-reviews-a-game-gets-by-around-53-percent-and-the-reviews-it-does-get-are-more-negative/ |
| A24 | 机核 on the same analysis, 25 June 2026 (in Chinese): https://www.gcores.com/articles/216351 |
| A25 | Tech4Gamers on Quantic Foundry's survey, 20 December 2025: https://tech4gamers.com/63-of-gamers-are-highly-negative-towards-generative-ai/ |
| A26 | claypier on GDC's survey, 15 November 2026: https://claypier.com/en/gdc-state-of-the-game-industry-generative-ai/ |
| A27 | Out of Games, with House House's full statement, November 2026: https://outof.games/news/10283-house-house-responds-to-its-ai-controversy-regarding-big-walk/ |
| A28 | Shacknews, 10 November 2026: https://www.shacknews.com/article/151318/house-house-big-walk-igf-generative-ai |
| A29 | GameBusiness.jp, 12 November 2026 (in Japanese, with the daily counts): https://www.gamebusiness.jp/article/2026/11/12/28650.html |
| A30 | NPR through KUOW, winners of The Game Awards, 10 December 2026: https://www.kuow.org/npr-news/2026-12-10/the-game-awards-all-2026-winners-and-nominees ; Steam page of Big Walk: https://store.steampowered.com/app/1478500 |
| A31 | Retro Handhelds on the jurors' statement, 11 November 2026: https://retrohandhelds.gg/igf-jurors-take-their-stance-on-ai-nominations/ |
| A32 | Steam community, most helpful reviews in English, first page of positive and of negative ones for six games: https://steamcommunity.com/app/1996090/negativereviews/ and the same path for 5185890, 4459590, 5019920, 4084120 and 5246700. Long reviews were read around each mention of AI |
| A33 | munimtechnologies, game-jam-ai-rules, data of October 2026, with a second reading in November: https://github.com/munimtechnologies/game-jam-ai-rules |
| A34 | Slapjam, how game jam developers use AI, updated 19 December 2026: https://slapjam.ai/news/how-game-jam-developers-use-ai/ |
| A35 | Automaton West, 19 November 2026: https://automaton-media.com/en/news/ai-free-fih-aura-farming-game-tops-popularity-ranking-in-epic-games-major-ai-game-jam/ |
| A36 | Munim Technologies, itch.io counts, 15 October 2026: https://www.munimtech.com/research/ai-in-indie-games |
| A37 | 80 Level, 5 November 2026: https://80.lv/articles/itch-io-revises-ai-content-policies-after-removing-ai-generated-games/ |
| A38 | Aftermath, 3 November 2026: https://aftermath.site/itch-io-removes-terabytes-ai-slop/ |
| A39 | PC Games Insider, quoting itch.io's guidelines, 22 November 2024: https://www.pcgamesinsider.biz/news/74828/devs-need-to-disclose-if-game-uses-genai-on-itchio/ |
| A40 | PC Gamer on Shrine's Legacy, 14 December 2025: https://www.pcgamer.com/games/rpg/rpg-dev-pushes-back-against-steam-review-ai-accusations-we-poured-years-of-our-lives-into-this-game-and-only-worked-with-real-human-artists-on-everything |
| A41 | Plagiarism Today on Crime Scene Cleaner, 7 April 2026: https://www.plagiarismtoday.com/2026/04/07/game-developer-falsely-accused-of-using-ai/ |
| A42 | Creative Bloq, 2 February 2026: https://www.creativebloq.com/3d/video-game-design/how-should-game-developers-respond-to-ai-art-accusations |

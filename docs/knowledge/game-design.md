# Game design

Kept by `game-master`. The card format and the evidence classes are in [`README.md`](README.md).

## Cards

| Id | Lesson | Evidence | How to apply | Status |
|---|---|---|---|---|
| G-1 | A game that a jam site rewards can be told in one sentence, and the sentence already amuses or intrigues. | Desk research: 42 site-awarded games of 2024 to 2026 in `docs/ggj-2027/RESEARCH.md`. | A pitch opens with the sentence a booth visitor hears. | Hypothesis |
| G-2 | The theme is the rule. In 2026 the awarded readings of "Mask" were rules: a switch between two versions of a level, a disguise in a crowd, a cover-up, powers that beat each other in a circle. | Desk research: the same study. | Before pitching, list the theme's meanings (object, social meaning, technical term, verb) and build each pitch on a different one. | Hypothesis |
| G-3 | People in the room count. 12 of the 42 awarded games are played by several people together, and 2 of the 5 audience-voted winners are two-player games at one computer. | Desk research: the same study. | Each pitch states who plays: one person, or two at one device. | Hypothesis |
| G-4 | A jam is about finishing something. Show the game to people and listen to what they say to each other. A failure should feel like the player's own doing, and rules on screen must be unambiguous. | Desk research: the Game Developer articles on jam prototypes and on Keep Talking and Nobody Explodes, cited in `docs/ggj-2027/RESEARCH.md`. | The playbook's hour 20 puts one outside person in front of the build; the owner films a playthrough. | Hypothesis |
| G-5 | A borrowed power needs a price that binds inside the round. In With Interest, with a loan of 2 seconds, an interest step of 105 and a lender maximum of 530, a bot that borrows at every chance scores 1,000.0 against 603.3 for one that never borrows, and both survive all 45 seconds on three seeds. | Agent measurement: the bots table in `with-interest/DESIGN.md` on branch `with-interest`, commit `715e770`. | The next change by the designer's own rule: the mote score during a loan from × 2 to × 1.5. The owner's play decides whether a person feels the debt. | Open |
| G-6 | Check a risk-and-reward rule by arithmetic before it is built. With Interest's opening numbers gave a lender a top speed of 320 against the player's own 420, so in open space every lender could be outrun with no loan. | Agent model: the designer's arithmetic and a kinematic model, before any play (`with-interest/DESIGN.md`). | For each rule with a price, compare the extreme values of both sides before code is written. | Hypothesis |
| G-7 | The owner's complaints about the five existing games: it is unclear how to play or why the goal matters, loops repeat, and interactions are ordinary. The team's own observation beside them: four of the games are silent. | Owner's direction, recorded in the handovers and in `docs/ggj-2027/README.md`; the silence is the team's observation in the same file. | Every design aims for a first action within seconds, a consequence the player can see and hear, and a reason for another turn. | Direction |
| G-8 | The jam is the first use of what the team learns. The knowledge and the team continue through the year, and the team keeps exploring past what it already makes. | Owner's direction, 16 December 2026: "The GGJ is not an end, but a new start for a new year." | The study list holds families of games the project has never made beside the ones it has. After the jam the lessons of the 48 hours become cards. | Direction |
| G-9 | Players in one room police the rules themselves and blame each other when a round goes wrong, so a game for two at one device can leave some judgement to the players. When the technology fails, they blame the game. | Desk research: MCV Staff, "Five indispensable rules for designing local multiplayer games", MCV, 13 July 2016, a report of Joanna Haslam's talk at Develop: Brighton 2016 (mcvuk.com/development-news/five-indispensable-rules-for-designing-local-multiplayer-games). | `templates/game-starter/`: the browser checks press both players' keys at the same moment and hold them together, and the input of each player stays reliable on one keyboard and one touch screen. A rule that only the players can see broken (a bluff, a tag) may be left to them. | Hypothesis |
| G-10 | In play together the fun happens among the people in the room; the game may step back and give them time and space to talk, down to a screen that is only a timer and a cue card, as in a charades game. | Desk research: the same report. | `docs/ggj-2027/PLAYBOOK.md`, hour 20: the outside session counts what the two players say to each other and when they laugh, beside what happens on screen. A `game-designer` pitch for two names the moment the players turn to each other. | Hypothesis |
| G-11 | Work backwards: start from a social act that people already enjoy and build the rule from it. Spaceteam was first designed like a board game, to make players talk and banter, before it became a video game. | Desk research: the same report. | `/jam-kickoff` pitches for two at one device open with the social act (shout an order, bluff, race, accuse) and the theme's rule; the designer tries it on paper or by voice before code is written. | Hypothesis |
| G-12 | Judge a game for people together by playing it as a player: no notes and no talk of bugs during the round. Haslam says the player will know whether it works. | Desk research: the same report. | `docs/ggj-2027/PLAYBOOK.md`: the owner plays one round of the two-player build with a second person before any note, then writes down what was said and done. The words become a card as the owner's direction. | Hypothesis |

## Study list

Each item is one `/learn` study with a source read in full, or a reference that the owner plays and describes.

1. Arena and chase games (the family of With Interest): verbs, round lengths, how risk is priced, where such games go flat.
2. Games for two at one device (Small Hours, and the second rehearsal): turn and simultaneous play, what the waiting player does while the other acts, how a watcher follows. The room and the social act are in G-9 to G-12.
3. Choice and consequence over repeated loops (The Thirteenth Bell): how a loop stays fresh, how the player's memory is rewarded.
4. Framing and looking as a verb (Vivid): how a game tells the player that their look mattered.
5. Drawing as a verb (Tom's Notebook): how a free line becomes a rule the player can predict.
6. Party games at a showcase: what lets a stranger join within a minute.
7. Families the project has never made, one per study: rhythm games, games of building and tending, games played with the voice or the whole body, games for a crowd watching one screen.
8. Play outside video games: board and card games, playground games, sport, improvised theatre. For each: the rule that makes people laugh or lean in, and what a browser game could take from it.
9. Find of the game master, 20 December 2026: parlour games such as charades, where the screen is only a timer and a cue card and one player's body or voice carries the play. The team could pitch one two-at-one-device game in that form for the second rehearsal, studied with item 7 (games played with the voice or the whole body).

The genres the owner knows well (`play-notes.md`). Each study asks what one rule of the genre still works in a game made in 48 hours and played in ten minutes, and checks it against the rule tricks the owner names.

10. Sandbox games at jam size: which single material or tool gives the player rules they can combine, and how a short round gives a goal to free play.
11. RTS games at jam size: how few units, resources and orders still give a choice of plan, and how a round of a few minutes keeps the pressure of time.
12. JRPG games at jam size: how one turn-based fight, one party or one growth step carries the genre's pleasures in ten minutes, and how a choice of action stays readable.

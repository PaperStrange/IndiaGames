# 48-hour playbook

For a new game made from a theme in one weekend at a jam site. It keeps the project's standing rules (`AGENTS.md`, `CLAUDE.md`) and shortens the cycle time. The findings it rests on are in [`RESEARCH.md`](RESEARCH.md). The wave rules, the tiers and the usage budget are in [`SWARM.md`](SWARM.md).

## Roles

| Who | Does | Reserved |
|---|---|---|
| **Owner (human)** | Taste and final calls: which pitch, what to cut, when it is done. Plays every build with their own hands and ears. Talks to other jammers. Presents at the showcase. | Whether it is fun. Whether the audio sounds right. Registration and the submission. |
| **Lead (main Claude session)** | Runs the schedule, launches each wave, integrates, keeps the build passing, brings the cut proposals to the owner. | |
| `producer` | The clock, the usage readings, the wave cards, the night list and the cut proposals in `WAVES.md`. | |
| `game-designer` | Theme meanings, eight seeds, three pitches with their numbers, the three product questions, the one verb, scope tiers, tuning in `src/tuning.js`. | |
| `game-master` | The check of each pitch against the team's design cards and the pitch sheet, a second verdict by a newly launched game master on the repaired pitches, and the lessons from each playtest. | |
| `art-director` | Three look stances while the verb is grey-boxed, the look direction in `DESIGN.md` after the owner's pick, the check of art work against it. | |
| `gameplay-engineer` | Rules, scenes, tests. Owner of "it runs and a round can be finished". | |
| `game-artist` | The look file in `src/looks/` (palette, text styles, the players, the ground of each screen) and every other texture in `src/art.js`. | |
| `audio-designer` | Sounds and music as code in `src/sounds.js`. The owner approves the mix by ear. | |
| `writer-localizer` | Title, description, every on-screen word in `src/locales.js`, ja and zh-Hans drafts. | |
| `playtester` | Plays cold in a real browser and reports what a newcomer meets. | |
| `independent-reviewer` | Reads the exact diff, export and claims before anything is published. | |
| `release-integrator` | Export, build manifest, submission package, credits, statement of AI use. | |
| `market-scout` | After the jam: who plays such a game, where it can be shown, what each place asks for. | |

Agents can show that a game runs, that a round can be finished and that no error appears: automated demo QA. Whether the game is fun is known when a person plays it.

## Six gates

Six tests of a jam entry, taken from "What the awarded games share" and "What the study changes in our preparation" in [`RESEARCH.md`](RESEARCH.md). Each gate is a hypothesis from desk research: the column "From the study" holds what the study gives for it, and whether a trait earned an award is unknown. Gate 3 applies to a pitch for two players at one device. The pitch decides who plays, and for a one-player pitch the owner writes "does not apply" in its row. The hours are those of a 48-hour jam, and a rehearsal scales them to its time budget. Where the plan of a rehearsal names an hour for a gate, that hour counts.

A gate passes when people do what its row says. The owner writes the result in the chat, and the lead copies it letter by letter into the "Gates" table of the game's `DESIGN.md`. Agents prepare the build and the questions, and the words of a result come from the owner alone.

| Gate | From the study | Passed when | Who shows it | Checked at |
|---|---|---|---|---|
| 1. A premise that fits one sentence | A trait the awarded games share | A stranger hears the sentence once and says it back. | A person from outside the team who has not seen the game | Hour 0–1 as a draft, hour 20–24 with an outside person |
| 2. The theme is the rule | A trait the awarded games share | A player names the theme after playing, with no hint. | Players from outside the team who have not heard the sentence | Hour 0–1 as a draft, hour 20–24 with outside players |
| 3. Two players at one screen | 10 of the 42 awarded games are played at one shared screen, and two of five audience-voted winners with a known mechanic are two-player games at one computer | Two people finish a round on one laptop with no help. | Two people from outside the team | Hour 20–24 |
| 4. Small, and finished | A trait the awarded games share: play lasts minutes | A full round, from start to restart, plays by hour 6 at the jam and by hour 3 on a rehearsal of one day. | The owner, on a build that passes `npm run check` | Hour 6, and hour 3 on a rehearsal of one day |
| 5. One strength people remember | Sites give awards by category: art, audio, design and theme | Visitors name what stood out, and it is the one strength the owner named in the brief. | Visitors at the booth and the audience of the demo | The last hour before the demos, and the demos |
| 6. Ready for the booth | At three sites of the study (Malta, Antwerp, Shenzhen 凉屋) people play the games at the end and then vote | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. | A visitor at the booth | The last hour before the demos |

**The words of gate 2.** The accepted words are the theme word and the words of the same meaning. The designer writes them with the pitch, before anybody has seen the game, and `DESIGN.md` holds them. A card that names the act or the picture, such as "passing the problem on" or "dinosaurs", shows that the rule was understood, and the owner decides whether it counts for the theme. In the pitch step three agents read each rule without its title and its theme and name the theme (step 1 of `/jam-kickoff`), so the owner sees before the pick which rules carry the theme by themselves.

**The words of gate 4.** The owner who plays a game for two alone works both players' keys, and one person cannot feel the contest. The lead therefore writes beside the owner's yes: "it runs, its worth is unknown" (card G-52 in [`game-design.md`](../knowledge/game-design.md)). The gate is passed and the work goes on as after every yes. Two people who play the game answer the open half. When the owner played with a second person, or when the game is for one player, the yes stands alone.

**The entry's own test of success.** The gates say whether an entry is ready. Whether it can win is read from what a person does who does not know the game:

1. The person laughs or shouts within 30 seconds of the first key of the first round.
2. The person starts another round without being asked.
3. The person says the name of the game a day later.

All three together are the team's mark for an entry that people vote for, a hypothesis without a source. They are read on 2 and 10 January 2027 with the stopwatch, the sheet and the question of the day after, and at the jam at every table where the owner may ask. A part that nobody has shown reads "not tested". When the first part is missing after a session, the repairs of the next days begin with the opening thirty seconds.

The producer names the gates that are "not tested" or "open" on each clock line, and the owner decides what the remaining hours go to.

## Schedule

Two counts lead through the jam. From the site's first hour to the feature freeze, hours count forwards. From the freeze on they count backwards from **D**, the hour when the demos start. **U** is the hour when the site opens the uploads. Sites in the study started on Friday evening and stopped development between 15:00 and 17:00 on Sunday, which is hour 45 to 47.

The owner names the first hour, U and D at the start. Clock times of the owner's site stay out of every committed file: the lead keeps them in the git-ignored file `.scratch/site-hours.md`, and `WAVES.md` writes hours of the jam clock and hours before D. That file is lost with the machine, and a lead that takes over writes it again as "The note of the day" in `/checkpoint` says. One lead runs the whole jam in one chat ("One lead, one chat" in [`SWARM.md`](SWARM.md)). The note of the day (`/checkpoint`), pushed after every finished row and every answer of the owner, carries it across each automatic summary. On the last day the note also names the source commit of the newest package by its id and the SHA-256 of the zip that was uploaded.

The right column of both tables is the exit test of a row and names what exists when the row ends. At any hour everything exists that the finished rows name, and every commit among it is pushed. A package stands outside git and is lost with the machine, so its hashes are committed and its zips have a second place, the owner's laptop.

**A copy that needs no network.** From the first playable on, the newest build that has passed `npm run check` goes to the owner's laptop at every gate and after every wave: the one file `dist/index.html`, attached to the lead's message, with the commit in its name. It opens by double click without a server and without a network, so the owner can play and show the game when the site's connection or the team's machine fails. The owner opens each copy once with the network switched off and keeps the last two.

### From the site's first hour to the freeze

| Hour | Goal | Exit test: what exists at the end of the row |
|---|---|---|
| 0–1 | `/jam-kickoff <theme>`: three checked pitches within 45 minutes of the theme, and the owner's pick within 10 minutes after that. The theme's meanings, eight seeds of two lines, and three of them as pitches from different meanings, each with the four pitch questions and the numbers and questions of [`sheets/pitch-table-questions.md`](sheets/pitch-table-questions.md) answered, and with its feeling and its best plan in one line each. Three game masters check one pitch each, the designer repairs once, and a further game master gives a second verdict on the repaired text. A pitch passes when it meets the measured conditions of the sheet and its second verdict is above "weak". The owner sees every pitch with its state and its reason. **The owner picks any one of them.** | The seeds, the three pitches with their check, the second verdict and their state, and the owner's pick. A picked pitch passes, or the reason why it is out stands in `DESIGN.md` as the first open point. One sentence a stranger understands. One verb. Every number of the sheet is filled in. Gate 1 as a draft, and gate 2 as a draft with the words of three readers. |
| 1–2 | Branch, scaffold, grey-box the verb with plain shapes. The producer opens `WAVES.md`. | The game's branch with the scaffold, the brief in `DESIGN.md`, and `WAVES.md`. The owner performs the verb and the game answers. |
| 2–6 | **First playable**: start → play → lose or win → restart. The art director prepares three look stances on one page. | A commit on which `npm run check` passes, its file on the owner's laptop, and the page of look stances. The owner plays one full round. Gate 4. |
| 6–8 | The owner plays for ten minutes. Is the verb worth building on with no art? Directly after a "yes" an agent plays the build cold and an independent reviewer reads it, and the repairs from both open the first wave. A "no" returns the work to the grey-box at this point, with a changed verb of this pitch or with the pitch ranked next, which becomes a game with a branch of its own (step 4 of `/jam-kickoff`). **The owner picks a look stance and names the one strength of the entry: look, sound, design or use of the theme.** | A yes, said out loud, and written down with the words of gate 4. A look direction and the one strength in `DESIGN.md`. When the owner does not answer within 15 minutes, step 4 of `/jam-kickoff` says how the work goes on. |
| 8–20 | Parallel build in waves (`/jam-wave`): rules, art, sound, text, one owner per file. `/playtest` after every second wave. `/jam-night` while the owner rests. | All of Must in `DESIGN.md`, on a commit on which `npm run check` passes. A result line for each wave and the morning record in `WAVES.md`. Still worth playing. |
| 20–24 | Second full playtest, with outside people where the site allows: a pair who play cold for gates 2 and 3 on the session build (`npm run build:session`), the only build that keeps the key log, and one more person who hears the sentence for gate 1. The owner decides the cut proposals. | The results of gates 1 to 3 in the owner's words, with the log of the session, and the owner's decision on each cut. A stranger finishes a round without help. |
| 24 to the freeze | Repairs of what stopped the players. Content and feel in waves: more situations within the same systems, a response to every action. | A commit on which `npm run check` passes, with a repair for each place that stopped a player. Every addition is on the Should list. |

### The last day, counted back from the demos

| Hours before D | What happens | Exit test: what exists at the end of the row |
|---|---|---|
| D−20, the evening of day two | **Feature freeze.** The owner decides the open cut proposals. From here on the build changes through repairs, words and numbers. | The commit of the freeze, on which `npm run check` has passed |
| D−20 to D−16 | Defects, the opening thirty seconds, title, end screen, credits, three languages complete. Then `/jam-ship` on this state. In its step 3 the owner reads the title, the lessons, the result lines, the menus, the settings and the text of the game's page aloud once and changes what the owner would never say. | **A version that could be submitted**: the build zip, whose unzipped copy has played a full round, the source zip, the captures, the submission sheet, the statement of AI use, and the play link that serves this version. The build manifest and the filled sheet, with the source commit and the lines of `SHA256SUMS`, are committed and pushed, and both zips lie on the owner's laptop |
| D−16 to D−8 | The owner sleeps. `/jam-night`: repairs of defects that a test reproduces, checks, a cold play. | The morning record in `WAVES.md`. The version of the evening is unchanged. |
| D−8 to D−4 | The owner reads the morning record and plays the build. The one sentence is tested on two people ([`REHEARSAL-3.md`](REHEARSAL-3.md), "The card of the demo"). | The list of the last repairs, each one step for one agent, and the card of the demo in the owner's words |
| D−4 to D−2 | The last repairs. **The last change is committed two hours before the demos.** | The commit of the last change, with a new version number in `package.json`, on which `npm run check` has passed |
| D−2 to D−1 | `/jam-ship` on that commit. The owner uploads it and plays the uploaded build in a clean browser. | The uploaded build and the play link serve this version, and both play. The manifest and the filled sheet of this version are committed and pushed, the sheet names the SHA-256 of the zip that was uploaded, and both zips lie on the owner's laptop |
| D−1 to D | The booth and the large screen are set up ([`sheets/booth-setup.md`](sheets/booth-setup.md)). The owner does the demo once alone, with a clock. One visitor who has agreed is filmed at the booth. | Every line of the sheet is ticked. A visitor starts and restarts alone: gate 6, and the visitors' words for gate 5 |
| D | The demo before the room (step 8 of `/jam-ship`), then the site's vote. | The demo page of [`sheets/gates-5-and-6.md`](sheets/gates-5-and-6.md) is filled in. Gate 5 |

- **When D−20 comes before hour 24**, the row 20–24 ends at the freeze, and the repairs of what stopped the players belong to D−20 to D−16.
- **At U** the owner uploads the newest version that could be submitted. A later version takes its place up to D−1, where the form lets a team change its files (owner to confirm). When U comes later than D−1, the last version is uploaded at U.
- **When the site ends the work or closes the uploads earlier than D−1**, that hour takes the place of D−1, and the last change is committed one hour ahead of it.
- **When the last version fails a check after D−2**, the version of the evening is the entry.
- **When the machine is lost**, the newest version still stands at the play link and in the zips on the owner's laptop. A new session makes a missing package again from its source commit, by the block "The same package again" in the game's `SUBMISSION.md`. On three practice games of December 2026 the package took 6 to 12 minutes and a played round of the unzipped file 2 more (automated demo QA).

A rehearsal scales the hours up to the freeze to its time budget, and the plan of a rehearsal gives its last hours.

Sleep is on the schedule. `/jam-night` runs the night list in `WAVES.md`, which holds work the automated checks can judge. The owner reviews all of it in the morning.

After the jam, `/jam-keep` puts what people did with the build, the team's measurements and the market view on one sheet, and the owner chooses keep, park or drop.

## Rules

1. **Playable every hour.** When the build has been broken for an hour, additions stop until it runs.
2. **One verb.** A second mechanic enters once the first is worth playing.
3. **Scope in three tiers**: Must, Should, Could, written at hour 1 in `DESIGN.md`. Cuts start from the bottom. One line beside them names the act and the thing that stands against it. An addition to the rules of the game enters Should or Could when it works on one of the two, and its entry says on which and what would be funny to watch (card G-45 in `docs/knowledge/game-design.md`).
4. **Feel before content.** Sound, a visible response and a number on every action come before a second level.
5. **Teaching happens on the game screen.** One line that disappears once the player has done the thing.
6. **The theme is the rule.** The pitch names the meaning of the theme that the mechanic is built on.
7. **Built for the booth.** A visitor understands the game from one sentence and from ten seconds of watching, and the screen reads from two metres.
8. **The technology is the starter's.** Anything the game needs beyond it is added and checked before the jam.
9. **Commit whenever it works**, on the game's branch, and push normally.
10. **Third-party assets enter the repository with a source and licence line under "Credits and tools" in `DESIGN.md`.** A drawing or a recording by a person has its line in "Credits" of the game's `README.md`: the name of the file, what it shows or says, who made it, with what, and the licence they gave. Every other file in `src/assets/` has its line there too, a third-party file with its source and its licence, because `README.md` travels in the source archive and `DESIGN.md` stays out of it.
11. **State what the AI did.** The "AI tools used" line in `DESIGN.md` stays current; it becomes the statement for the submission and the answer at the site.
12. **Original designs only.** Structures may be borrowed from other games; characters, levels and looks stay with their games.
13. **The theme waits for the site's first hour.** The jam reveals the theme to everybody on 24 January 2027 (owner to confirm), and the owner's site starts its 48 hours later. In between nobody on the team works on the theme, the lead included: no meanings, no seeds, no sketch, no look, no code. When the theme reaches a session early, the lead writes down the time and leaves it there. `/jam-kickoff` starts at the first hour.

## Project rules during a jam

| Project rule | During a jam |
|---|---|
| Six-competitor research before design | `RESEARCH.md` and three pitches take its place; `DESIGN.md` records what inspired the idea. |
| Task cards and dashboard records | `DESIGN.md` is the record until the game is kept. A kept game gets a handover and, when the owner wants it shown, a dashboard entry. |
| Independent review before publication | Kept: one review of the final commit before export. |
| Three languages | Kept: the starter carries en, ja and zh-Hans from the opening minute; agent-written ja and zh-Hans stay labelled as drafts. |
| Labelled evidence | Kept. Agent play is automated demo QA, and a jam entry is a development build. |
| Immutable published versions | Kept: every export is a new version. |

## Working with the agents

- The producer writes each wave card in `WAVES.md`, and the lead launches the rows that run together in one message (`/jam-wave`).
- The usage reading sets the size of a wave, up to five agents. No brief is launched above 75% of a 5-hour window or once either weekly figure has reached the owner's stop value for it (`SWARM.md`).
- Each agent gets one task on its own files with an exit test ("`npm run check:quick` passes and the player can now …", with the command that `/jam-wave` adds for looks, texts, sounds and browser checks). Independent tasks are launched together.
- The engineer goes ahead of the others on any change to the round's state object, the texture names, the events and sound names in `src/events.js`, or the text keys passed to `t`. Art, audio and text follow those names.
- After a parallel round, when no agent runs, the lead alone runs `npm run check`, and then the owner plays. An agent's report counts once the check and the owner's hands agree with it.
- The playtester receives the build and no design record. The value of a cold play is what a newcomer works out alone.

## Decided by the owner

- The jam is Global Game Jam; the entry is a new game from the surprise theme.
- The team is the owner, solo, with the agent team.
- The game runs in the browser, built on the starter. Godot and Unity are judged after the rehearsals by market feedback and iteration speed (`README.md`).
- The team files, the starter and the jam documents go to `main` through a pull request. GitHub Pages serves every file on `main`, so `templates/game-starter/` is publicly readable there.

## Open, for the owner

- **Joining the owner's site**, which the owner chose on 22 December 2026, once its page for 2027 is on the jam's list.
- **Three answers from the owner's site**, asked in the owner's first note of 22 December 2026: who decides its awards and what they are judged on, which hours count as a team's working time, and whether it has its own rule on AI tools. Its own page names no such rule.
- **The licence of the jam game**, chosen before the upload (card M-1 in `docs/knowledge/market.md`).
- **Where the jam game is shown beyond the jam's own page**: an itch.io upload by the owner, a development preview on this project's dashboard, or both.

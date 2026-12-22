# Map: the six gates of a jam entry

Made on 22 December 2026 by a reader agent. No person played anything for it.

## Refs and marks

| Mark | Source |
|---|---|
| R:n | `docs/ggj-2027/RESEARCH.md` line n, origin/main at `d91dcb8` |
| RD:n | `docs/ggj-2027/README.md` line n, origin/main; "RD-plan" is the same file on origin/plan/swarm-layer-2026-12-17 at `be2b2fc` |
| P:n | `docs/ggj-2027/PLAYBOOK.md` line n, origin/plan/swarm-layer-2026-12-17 at `be2b2fc`. origin/main holds the earlier playbook, which has no gates |
| S/x:n | `templates/game-starter/x` line n, origin/main |
| D-plan:n | `templates/game-starter/DESIGN.md` line n, plan branch |
| K/x | a card or section in `docs/knowledge/`, origin/main |
| WI/x | `with-interest/x`, origin/with-interest at `c86d37a` |
| Skill/x:n | `.claude/skills/x/SKILL.md` line n, plan branch |
| Review 47 | agent review comment on draft pull request #47, 22 December 2026 02:20 UTC, read with `gh api repos/PaperStrange/IndiaGames/issues/47/comments`; its numbered findings |
| RUN-1 | `node gates-probe/booth-probe.mjs <dist>` in this folder, on a build of `templates/game-starter` at `d91dcb8` in headless Chromium |
| RUN-2 | `node gates-probe/file-url-probe.mjs <dist>/index.html`, on the build at `c8115e0`, the last commit that touches the starter; its bundle has the same content hash in its name (`index-DyyTKyvk.js`) as the build at `d91dcb8` |
| RUN-3 | `python3 gates-probe/multiplayer-base-rate.py` and `awarded-mentions.py` on `.scratch/ggj-study/data/games.csv` (31,918 rows) |
| INFERRED | worked out by this reader, neither read nor run |

The state of the gates: they exist on the plan branch only. Pull request #47 is an open draft; its review of 22 December says "ready after listed fixes" and lists 27 findings, two of which block the merge (1 and 11).

## 1. The six gates

### What holds for all six

| Fact | Source |
|---|---|
| The gates are hypotheses from desk research. Whether a trait earned an award is unknown. | P:28 |
| The study is 42 games with a known mechanic: 24 of 2026, 14 of 2025, 4 of 2024. | R:55, tables R:61–114, counted |
| 20 of the 42 awards are stated only in the entry's own description ("own"): 8 of 2026, 8 of 2025, 4 of 2024. | R:55, tables, counted |
| No agent and no person played a game for the study. | R:5 |
| The study describes awarded games and gives no count of the same traits among games that won nothing. | R:116–124, read in full |
| Results are written by the owner. Gate 4 rests on the owner's own play; the other gates rest on people from outside the team. | P:30, D-plan:31 |
| The hours are those of 48 hours and "a rehearsal scales them to its time budget". No file gives the scaled hours for "one day" (rehearsal 2) or "half length" (rehearsal 3). | P:28, RD-plan:65–66 |
| No human session of any build exists. | `CLAUDE.md` "What is open" on origin/main |

### Gate 1. A premise that fits one sentence

| | |
|---|---|
| Study | "The premise fits in one sentence, and the sentence already amuses or intrigues" (R:118). Four examples, no count of how many of the 42 meet it. |
| To pass | A stranger from outside the team hears the sentence once and says it back. Draft at hour 0–1, person at hour 20–24 (P:34). |
| Limit of the test | It measures recall. The study's claim is that the sentence amuses or intrigues, and no gate asks for that reaction (INFERRED from P:34 against R:118). |
| Exists | `game-designer` puts the sentence at the head of each pitch; `game-master` checks it (Skill/jam-kickoff:12). Cards G-1 and G-11 (pitches for two open with the social act: shout, bluff, race, accuse). Three worked sentences in `REHEARSAL-1.md:50`. The tagline on the title screen, 32 world px (S/src/scenes/title-scene.js:28). |
| Missing | A form for the answer: only a sentence in Skill/playtest:25 names the question. A place in the packet for the exact words said and the exact words repeated. A question for the reaction. `REHEARSAL-1.md:50` sentence "Borrow your chaser's speed; it takes it back with interest" has been said to nobody (WI/DESIGN.md:125 "none yet"). |

### Gate 2. The theme is the rule

| | |
|---|---|
| Study | 10 of the 24 awarded games of 2026 are named with their reading of "Mask": 4 a switch between two versions of a level, 3 a disguise in a crowd, 1 a cover-up, 2 powers that beat each other in a circle (R:119, counted). Two sponsor picks used the graphics meaning. Readings came "from the social and the technical meanings" (R:249). Best Use of Theme is a category of its own at NYU (R:42). |
| Limit | No reading is given for 2025 or 2024. The other 14 awarded games of 2026 are left without one. |
| To pass | A player who has not heard the one sentence names the theme after play, with no hint (P:35). |
| Exists | Four kinds of meaning listed before pitching (R:249, card G-2, Skill/jam-kickoff:12). "The meaning of the theme in the rule" is one of the four pitch questions (R:248). Rule 6 of the playbook (P:72). |
| Missing | The wording of the question, and what counts as naming (the exact word or a synonym). In play, nothing in the starter states or withholds the theme; a title or a result line that prints the theme word gives a hint, and no rule covers that (INFERRED). At a real site every visitor knows the theme, so the test works in a rehearsal and with people from outside the jam; hour 20–24 of the jam itself asks for "outside players" where the site allows (P:54) (INFERRED). |

### Gate 3. Two players at one screen

| | |
|---|---|
| Study | 12 of 42 are played by several people, 10 of them at one computer or shared screen (R:120; recounted from the tables: 10). Six of the ten are for exactly two: Chromask, Ballroom Break-in, DISS.CO, Super Sumo Bubble Battle, Bubble Bash, Clash of Clowns. |
| What the ten do | In at least 7 of the 10, people play against each other: Chromask, Ballroom Break-in, Rusted Gauntlets, CleanMa, DISS.CO, Super Sumo, Bubble Bash (R:62–112, "What the player does"). No row describes two people helping each other. The one cooperative example, four parrots in a trench coat, is an honourable mention outside the 42 (R:118). |
| Unequal roles | Ballroom Break-in: a thief on keys, a guard on the mouse. CleanMa: one defender against the others (R:71, R:93). |
| Audience votes | 2 of 5 audience-voted winners with a known mechanic are two-player games at one computer (R:120). |
| Base rate | The study gives none. The dataset has no field or tag for the number of players (RUN-3: no matching tag). Descriptions that name play for two or at one device: 943 of 31,918 (3.0%); among the 29 awarded games that match one row by name, 3 (10.3%). The sample is 3 games, the word list misses most awarded two-player games, and 13 awarded games had no unique row: a weak lead only. |
| Browser | 12 of 42 awarded games run in a browser (R:124); of the ten at one screen, two do: CleanMa and Soda Shooter (R:93, R:96). A two-player browser game at one keyboard has one near example in the study, 泡泡酒馆, which holds no award there (R:238). |
| To pass | Two people from outside the team finish a round on one laptop with no help, hour 20–24 (P:36). For a one-player pitch the row reads "does not apply" (P:28). |
| Exists | Two players in the starter since 20 December: keys W A S D + Space and arrows + Enter by physical position, touch halves, two gamepads, own HUD side, a result with leader or tie (S/README.md:40–57). One line fixes the mode (S/src/modes.js:6); the suite passed with both modes, `solo` and `duo` (S/README.md:52). Checks hold both players' keys together (S/README.md:75). Cards G-9 to G-12. |
| Out of date | RD:63 and `CLAUDE.md` in the working copy still speak of two players as work to come; origin/main `CLAUDE.md` says the starter offers it. |
| Missing | See the next table. |

| Gap for gate 3 | Shown by |
|---|---|
| The default mode is `solo`. Two strangers who press Space get a game for one. | RUN-1 "default mode solo"; S/src/modes.js:6 |
| One hint line serves both players. After player 1 moves, the move hint is gone; after player 1 dashes, the dash hint is gone. Player 2 has done nothing at that point and is taught nothing more on the play screen. | RUN-1; S/src/scenes/play-scene.js:219–222 and 249 |
| No gamepad path has an automated check: the word "pad" does not occur in `tests/browser.mjs`. | `git show … \| grep -n -i pad`: no line |
| The sample rule for two is parallel scoring. The players have no action on each other: no push, steal or block. The awarded games for two rest on such actions. | S/README.md:57; R:62–112 |
| No mode for unequal roles or for one player on keys and one on the mouse; in duo a mouse belongs to the half of the screen it presses. | S/src/scenes/play-scene.js:155–166 |
| Keyboard limits on simultaneous keys of a real laptop are untested. | S/README.md:85 |

### Gate 4. Small, and finished

| | |
|---|---|
| Study | "Small scope, finished. Play lasts minutes" (R:122). Lengths are given for one game, Face It, 10 to 15 minutes (R:80). Bupole uses one button. The Skopje audience favourite was built by one person in three hours (R:120). One judge weighted completeness most; two judges beside him disagreed, and one ranked highest the game he ranked lowest (R:215). |
| To pass | The owner plays a full round, start to restart, by hour 6, on a build that passes `npm run check` (P:37). |
| Exists | The starter is a complete loop before any work: title, play, pause, over, restart. Round 30 s (S/src/tuning.js:5). `npm run check`: 21 unit tests and 48 browser checks (S/README.md:73). Must / Should / Could and "cut first" (P:69, D-plan:17–22). Feature freeze at 36 (P:56). |
| Measured once | Rehearsal 1: the pick at 04:27 UTC on 14 December, about 105 minutes of work, first build the owner can play at 05:05 UTC on 15 December (WI/CHECKPOINT.md:76). |
| Missing | The owner's play of With Interest: no person has played it (WI/CHECKPOINT.md:42). WI/DESIGN.md has neither a Gates table nor filled "Iteration speed" and "Lessons" sections (WI/DESIGN.md:128–139; Review 47 finding 21). The scaled hour of gate 4 for rehearsals 2 and 3. |

### Gate 5. One strength people remember

| | |
|---|---|
| Study | Categories repeat across sites: best game, design, art, audio, theme, an audience vote, experiment, newcomers, solo work (R:51). "A game with one outstanding quality has a place" (R:123). An unusual way to play earned its own award for five games: keyboard at the face, microphone, phone sensors, scent device, headset (R:121). |
| To pass | Visitors name what stood out, and it is the strength the owner named in the brief at hour 6–8. Hour 44–45 and the showcase (P:38, P:52). |
| Exists | The line in the brief (D-plan:15). `art-director` with three look stances; cards A-1 to A-18; the owner's picks (A-8). `audio-designer`. Kinds of strength offered: look, sound, design, use of the theme (P:52). |
| Missing | "Experiment" (an unusual way to play) is a category at NYU and an award pattern in the study, and the four offered strengths leave it out (R:42, R:121 against P:52). Best Solo-made is a category at Saskatoon (R:47), and the owner enters solo; nothing in the routines asks for the site's categories before the strength is named (INFERRED). No question sheet. "Visitors" has no number. Nobody has listened to any sound of the starter or the games (RD:47, WI/CHECKPOINT.md:42). |

### Gate 6. Ready for the booth

| | |
|---|---|
| Study | "A stranger starts, learns and restarts without help, the screen reads from two metres, and there is sound" (R:250). The basis is that sites decide awards at the showcase; Review 47 finding 26 narrows this to Malta, Antwerp and Shenzhen 凉屋, because NYU's hosts judged submitted games. |
| Limit | "Reads from two metres" has no number in any file. |
| To pass | A visitor starts, learns and restarts with no help, on a build that is full screen, has its sound on and reads from two metres. Hour 44–45 (P:39). |
| Exists | Sound from the first key or tap (S/README.md:60). Restart with Space, Enter, tap or any gamepad button, 0.6 s after the round (S/src/scenes/over-scene.js:48–61). The mode is kept. The canvas scales to the window. Playtester reports booth readiness (`.claude/agents/playtester.md:35`). Skill/jam-ship:20 names the conditions. Build 1.7 MB (`du -sb dist`: 1,707,013 bytes). |

| Gap for gate 6 | Shown by |
|---|---|
| The result screen has one exit: the next round. Esc, L, 1, 2, T, F, Backspace, P and R do nothing. The title screen, with its tagline, controls, mode and language, is out of reach until the page is reloaded. A second visitor starts from the first visitor's result, language and mode. | RUN-1; S/src/scenes/over-scene.js:52–61 |
| No return to the title when nobody plays: the result screen stood for 60 s and the pause screen for 60 s with no change. | RUN-1 |
| The title screen shows no play. After 45 s with no input it is the same title screen. The pitch question "what a bystander sees in ten seconds" gets an answer only while somebody plays. | RUN-1 |
| No full-screen control: `requestFullscreen` and `startFullscreen` do not occur in `templates/` or `scripts/`. F11 of the browser is the way today. | `git grep` on origin/main |
| A visitor's M stays in force for the next visitor, since the mute state lives on the page's audio destination. | S/src/sounds.js, `isMuted` and `toggleMuted`; effect across visitors INFERRED |
| The build does not start from a double click. Opened by `file://`, Chromium blocks the module script and no canvas appears. An unzipped download, or a booth laptop with no network, needs a local server or a build in one plain script. | RUN-2 |
| Text size at two metres, table below. | RUN-1 and arithmetic |

Capital letters at 28 px measured 21 px high in this environment's system font (RUN-1). At full screen, seen from two metres (arithmetic; screen widths and the 16 arcmin guide for comfortable reading are from general knowledge of this reader, no source read):

| Screen | Controls text, 28 world px | HUD, 30 | Start prompt, 36 | Size that gives 16 arcmin |
|---|---|---|---|---|
| 13.3-inch laptop | 8.3 arcmin | 8.9 | 10.7 | 54 world px |
| 15.6-inch laptop | 9.7 arcmin | 10.4 | 12.5 | 46 world px |
| 24-inch monitor | 15.0 arcmin | 16.0 | 19.3 | 30 world px |

The current floor (`SIZES.smallestText` = 28, S/src/art.js:33) serves an 844 × 390 phone. It has never been set for a watcher at two metres. The playtester measures the smallest text at 1280 × 720 CSS px, with no distance.

## 2. Themes

### Practice themes

The list: Echo, Borrowed, Thaw, Threshold, Too Many, Unfold, Second Wind, Leftovers (RD:70). "Borrowed" was drawn for rehearsal 1 (`REHEARSAL-1.md:6`).

Remaining, seven: **Echo, Thaw, Threshold, Too Many, Unfold, Second Wind, Leftovers.** None repeats a past theme of the jam.

### Past themes of the jam that the study names

| Year | Theme | Source |
|---|---|---|
| 2013 | Sound of a Heartbeat | R:200 |
| 2016 | Ritual | R:168, year from the order of the list |
| 2017 | Waves | the same |
| 2018 | Transmission | the same |
| 2019 | What home means to you | the same |
| 2020 | Repair | the same |
| 2021 | Lost and Found | the same |
| 2022 | Duality | the same |
| 2023 | Roots | the same |
| 2024 | Make Me Laugh | R:107 |
| 2025 | Bubble | R:88 |
| 2026 | Mask | R:57 |

R:168 gives eleven themes "since 2016" with no year beside each; the count fits 2016 to 2026 with one per year. 2014 and 2015 are not named. The theme of 2027 is unknown. In 2026 it was shown by video on 24–25 January, the weekend before the jam week (R:26); in 2027 that would be 23–24 January (INFERRED), days before a Friday start at a site. Whether the owner may read it then is a question for the site.

## 3. What rehearsals 2 and 3 need that does not exist

No date is set for either (K/play-notes.md:42). Prep Week starts in 27 days and the jam week in 34, counted from 22 December.

### Rehearsal 2: one day, a game for two at one device, gates 1 to 4

| Needed | State |
|---|---|
| A date and a budget in hours, with the gate hours scaled | absent |
| A theme drawn from the seven | not drawn |
| One person who has never seen the game, for gate 1, and a pair who have not heard the sentence, for gates 2 and 3: three people from outside the team (Review 47 finding 27 reads P:54 the same way) | nobody named |
| Another person for card G-12, where the owner plays a round with a second person before the test: that person can no longer serve gates 1 to 3 (INFERRED) | nobody named |
| A one-page sheet for gates 1 to 4: the order (the pair plays first, the theme question second, the sentence only to the third person), the exact questions, room for exact words, help given, time of start, end and restart | absent; only one sentence in Skill/playtest:25 |
| Nearest existing sheets | `docs/next-iteration-2026-12-02/session-pack/FACILITATOR.md` (neutral words for the observer) and `SESSION.md` (one-page record); both fit. `templates/game-demo/06A-HUMAN-SESSION.md`, which `.claude/agents/playtester.md:46` names, serves release cohorts with preregistered ids and metrics |
| Notes for filming: what to frame (hands and screen, or screen only), where the camera stands, that the player agrees before filming, that the film stays outside the repository | absent. The playbook asks for the film (P:58) with no line on agreement (Review 47 finding 24). `06A-HUMAN-SESSION.md:3` keeps recordings outside Git; FACILITATOR says declining capture is acceptable |
| A count of what the two say to each other and when they laugh (card G-10) | asked for in the card, no field anywhere |
| Test T2: six of the owner's play notes before rehearsal 2 | 0 of 6 (K/play-notes.md:55) |
| Test T3: a pitch that builds on a rule trick the owner named | no trick named (K/play-notes.md:56) |
| A genre brief on games for two at one device: turns or simultaneous play, what the waiting player does | study item 2, open (K/game-design.md:27) |
| Gates table, `WAVES.md`, `/jam-wave` | on the plan branch only; `new-game.sh` copies the starter of the branch it runs on, so a game started from main gets neither |

### Rehearsal 3: half length, export, package, practice upload, mock booth, gates 5 and 6

| Needed | State |
|---|---|
| Submission sheet with the jam's fields | no template; `release-integrator.md:26` describes it, the fields come from a form an agent cannot open (HTTP 403) |
| Zip of the playable build and source archive | no script. `scripts/export-development.sh` ends at a folder and a manifest; `zip` is installed here |
| A build that plays after unzipping | fails by double click (RUN-2) |
| Captures and a cover from real play | no capture script in `templates/` or `scripts/`: no `screenshot`, no `recordVideo`; Playwright and `/usr/bin/ffmpeg` are installed here |
| A place for the practice upload | unnamed (RD:66, P:110) |
| Statement of AI use | one line in DESIGN.md (D-plan:58); no draft text for a submission or for the spoken question at the site |
| Licence line | R:30 states a mandatory CC BY-NC-SA 3.0. Review 47 finding 1 reports from search summaries that since 2026 the team chooses the licence. Owner to confirm on the policies page |
| Mock booth set-up sheet: table, laptop or monitor and its size, loudspeaker (headphones shut out the second player and the watchers, INFERRED), two gamepads, power, browser in full screen, sleep and notifications off, the page opened from a local server, the reset between visitors, a card with the one sentence | absent. RD:67 lists "laptop, charger, headphones, gamepads and browser" |
| A booth mode in the build: return to title, idle return, moving title | absent (gate 6 table) |
| Sheet for gates 5 and 6: "what stood out?" asked before any other question; whether the visitor started, learned and restarted alone; what a watcher at two metres could read aloud | absent |
| Visitors who have not met the game in rehearsal 2 | nobody named; "visitors" in P:38 has no number |

## 4. Questions only the owner or people from outside can answer

### The owner

| Question | Source |
|---|---|
| Which jam site, on-site or online, and has the owner registered? | P:109, RD:60 |
| Does that site allow generative AI? The Antwerp site forbids it, and the team is the owner and AI agents, so this decides entry. | R:220, R:226 |
| The site's timetable, its award categories, who votes, and whether the winner is judged or voted | R:38–49 show that each site differs |
| Does the site allow a solo entry, an own monitor, loudspeaker and gamepads? | INFERRED; no file raises it |
| When may the theme be read, and may work start before the site's opening? | R:26, INFERRED |
| The form fields, the licence at upload, the diversifiers of 2027 (up to four) | R:28, Review 47 finding 1, R:194 |
| Dates and hours of rehearsals 2 and 3 | K/play-notes.md:42 |
| With Interest: is the verb worth building on, and is it fun? Then keep, park or drop. | WI/CHECKPOINT.md:51 |
| Five looks loved, three disliked; the weekly play notes; one rule trick each for sandbox, RTS and JRPG; the weekly outside choice | K/play-notes.md:11–46 |
| Yes or no to four starting looks | K/play-notes.md:33–38 |
| The look stance and the one strength of each game | P:52 |
| Does the audio sound right? | P:9 |
| Where the jam game is shown besides the jam's page | P:110 |
| The weekly stop value for agent usage | `SWARM.md:69`, plan branch |
| Whether pull request #47 is repaired and merged before rehearsal 2 | `CLAUDE.md` "What is open", origin/main |
| Godot or Unity, after the rehearsals | RD:51–56 |
| Which of the listed demos the owner has played, and the five notes for each | R:228–244 |

### People from outside the team

| Question | Who |
|---|---|
| Gates 1, 2, 3, 5 and 6 of any game: none has been tested | strangers, a pair, visitors |
| Whether two adults fit at one keyboard and whether that laptop registers all their keys at once | a pair, on the booth laptop (S/README.md:85) |
| Whether the look is remembered and the sound carries in a room | visitors |
| Fluent reading of the Japanese and Simplified Chinese drafts | two fluent readers |
| Physical phones, tablets, AZERTY and JIS keyboards, gamepads | people who own them (S/README.md:85) |
| Site rules and booth conditions | the site's organisers, through the owner |

## 5. How a showcase and its vote run

| Site | Time | Who decides | Categories | Source |
|---|---|---|---|---|
| NYU Game Center 2026 | not given; 58 games submitted for judging | hosts choose the categories and judge; an Audience Choice beside them | Best Game of the Jam, Design, Visuals, Audio, Use of Theme, Experiment, a sponsor's hardware award, Audience Choice | R:42 |
| Malta 2026 | not given; nine games, over 40 participants played all nine | the participants, one favourite each, no judges | one popular vote | R:43 |
| Antwerp (2027 page) | Sunday 17:00 to 19:00: present, play and vote inside two hours | everyone present | "several" | R:44 |
| Bremen 2026 | not given; 13 teams | not given | first to third place | R:45 |
| Skopje 2026 | not given | not given; an audience favourite is mentioned | Best Game (300 euro), Rising Star, Best Art, Epic Coding | R:46, R:120 |
| Saskatoon 2025 | not given; an itch.io jam page | not given | nine, among them Beginner, Veteran, Solo-made, Multiplayer, Webpage, Sound, Art | R:47, R:102–105 |
| Shenzhen 凉屋 2025 | booth playtest from about 15:00, showcase from 16:00 with audience members playing on stage, then a vote | a vote after the showcase; who holds it is not stated in the study | not given | R:48 |
| 南山CYTE and 椰岛 2025 | not given | popularity | one popularity award each | R:49 |

- **Time per visitor: the study gives none for any site.** Two windows are known: two hours at Antwerp for presenting, playing and voting together, and about one hour of booth play at Shenzhen.
- Worked out by this reader (INFERRED): in one hour, a 30-second round with about 30 seconds of change-over seats about 60 rounds, or 120 people at two per round; a five-minute game seats 12 rounds. At a site of Malta's size, 40 people in pairs are 20 rounds.
- Global Game Jam names no winners of the main jam and calls itself non-competitive (R:36). The Antwerp page answers "Is this a competition? No." (R:44).
- Voters at Malta and Antwerp are the other jammers, who know the theme and have made a game that weekend (R:43–44; the second half INFERRED).
- Mainland China and Hong Kong sites for 2027 come from search summaries only (R:32).
- Limits: eight rows, of which the 2025 rows of 南山CYTE and 椰岛 rest on winners' own descriptions and the Shenzhen row on one jammer's account (R:15). No row is from the owner's site, since none is chosen.

## What this means for the starter and the routines

1. **Gap, booth reset**: a way from the result and pause screens to the title, and an idle return, so each visitor starts from the title in their own language and mode (part 1, gate 6).
2. **Gap, unzipped build**: it shows nothing when opened by double click; the package needs a build that opens without a server, or a stated launcher (part 1, gate 6; part 3).
3. **Gap, player 2 learns nothing in play**: one hint line per player, each ended by that player's own action (part 1, gate 3).
4. **Gap, two people act on each other**: the sample scores in parallel, while 7 of the 10 awarded games at one screen set people against each other (part 1, gate 3).
5. **Gap, two metres has no number**: a booth size for goal, score and start text, checked by the suite, about 46 world px on a 15.6-inch laptop by this reader's estimate (part 1, gate 6).
6. **Gap, full screen, moving title and gamepad checks** are absent (part 1, gates 3 and 6).
7. **Gap, gate sheets**: one page for gates 1 to 4 and one for 5 and 6, with exact questions, order and consent to filming; `session-pack/FACILITATOR.md` and `SESSION.md` are the base (part 3).
8. **Gap, submission kit**: sheet, zip, source archive, captures, cover, AI statement, licence (part 3).
9. **Asset**: two players, a full round, three languages, 48 browser checks and a one-line mode switch are on main today; gates, `WAVES.md` and the wave routine wait in draft pull request #47 (part 1).
10. **Blocked on people**: site and AI rule, rehearsal dates, at least three outside people for rehearsal 2 and fresh visitors for rehearsal 3, the owner's play of With Interest (part 4).

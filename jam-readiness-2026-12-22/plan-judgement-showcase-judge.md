# Judgement of the four plans, by a judge at the showcase

Written on 22 December 2026 for the lead, on `origin/main` at `d91dcb8`. Evidence class: an agent's judgement on text, maps and logs. Nobody played, looked or listened for it. Every sentence about what a visitor does or likes is a hypothesis.

## Marks

| Mark | Source |
|---|---|
| S1 to S12 | Packages SC-1 to SC-12 of `showcase.md` |
| C1 to C12 | Packages of `clock.md` |
| T1 to T12 | Packages of `taste.md` (the tests of the owner's role carry the same letters; they are written "role test" here) |
| K1 to K11 | Packages SC-1 to SC-11 of `sceptic.md` |
| `gates`, `starter`, `defects`, `suites`, `looks`, `rehearsal` | The six maps |
| Study | `docs/ggj-2027/RESEARCH.md` on `origin/main` |
| Drill | `PITCH-DRILL-2026-12-22.md` and the three check files beside it |
| Answers | `OWNER-ANSWERS-2026-12-22.md`, with the owner's word on screenshots of about 03:05 UTC |
| Rerun | `plans/judge-probe/taste-rerun.txt`: my repeat of the taste planner's measurement in a copy of its folder |

"R2" is rehearsal 2 on 2 January, "R3" is rehearsal 3.

## How I give my vote

At forty tables I stop where the screen shows two people doing something to each other. I sit down when I can see which key is mine. I vote for the table where I made a noise. The name of the game has to be in front of me when I write the ballot.

| Plan | Briefs before R2 | Of these, on the idea of a game |
|---|---|---|
| Showcase | 37 | 3 (S8) |
| Clock | 38, and up to 5 for C9 | 0 |
| Taste | 27 | 5 (T8), with lines in T11 |
| Sceptic | 16 | 0, with limits for the pitches in K3 |

The idea decides my stop and my noise. The rest makes sure that nothing gets in its way.

A package goes before R2 when the pair meets it on 2 January, when a failure there has to point at one cause, or when it writes its own files and no lesson of 2 January can change it.

## 1. The packages

### Before rehearsal 2

| | Package | Held by | Reason and evidence | Smallest form that serves its gate |
|---|---|---|---|---|
| A1 | The people, the spoken lines, the session sheet, the hours of the day | S10 (sheet and day card), C7, T11 (gate sheet), K1, K2, K3 | Three people from outside are needed and nobody is named; no sheet, no hours, no line on filming (`gates` part 3). It is the one package whose time lies with people outside the team. | The invitation goes to the owner today. One page for the session, one page for the day. Base: the sceptic's lines, readings and table of the day, with the order of questions of decision 4 |
| A2 | The table questions for a pitch | S8, T11 (three lines per pitch, the sentence sent to one person), K3 (limits of the kick-off) | All nine drill pitches have a weak point that the check found before any code, among them a waiting habit that nothing beats, a theme absent from the screen, and three or four keys held at once (Drill). In at least 7 of the 10 awarded games at one screen people play against each other (`gates` gate 3). | One page: the screen at second 3, 6 and 10; what one does to the other within 15 seconds and what the other shouts; the picture that shows the theme; keys held per person; what happens beside a player who does nothing. With it the sceptic's limits: both act at once, one action key each, 60 to 90 seconds, no theme word on screen. The nine drill pitches are scored as the example. The two studies of S8 move behind R2 |
| A3 | One file per role in the starter | S1 (seams), C2, T1, part of T7, part of K11 | HUD, effects, input and rules stand in one file of 387 lines with one writer (`starter` part 1 and point 8). A5 and A6 both write there. One look constant enters in the same pass (`looks` 2.4). | Clock's C2 with its exit test: the present browser suite passes byte-identical. Added to it: `src/look.js` with the look of today, and the bot policies in `src/`. No new behaviour |
| A4 | The short check | S1 (`check:quick`), C1, C4, K5 (`check:quick`) | The suite takes 133 to 160 s and failed once in four runs (`starter` part 2). The clock planner's logs hold: 107 s of it wait for five rounds to end, and stepped rounds gave the same scores in 51 of 51 cases (`suite-times.txt`, `stepped-*.txt`, `five-at-once-5.txt`; I read all of them). | C1 whole. From C4 two things: the file `tests/game.mjs` that a new game rewrites, and four of the five full rounds on the stepped clock |
| A5 | Each player starts, learns and restarts with their own hand | S3, S5 (result), C3, K4 | Player 1's action removes player 2's lesson, no hint names the key (`starter` part 4; `gates` RUN-1). A round for two begins at once when one person presses (`starter` part 4). | The title has two halves with the action key drawn large; the round begins when both have pressed. One lesson per player in play, ended by that player's own action. On the result both press for the next round, and one line gives the rounds won, "2 : 1". Partner machine, seat takeover and the teasing facts stay outside |
| A6 | One event list, impact in three strengths, an answer to a refused press | S4 (events, feel), C2 and C3 (`refused`), C5 (`events`), T7 | Silence and weak motion were found in four of four games, unanswered presses in three (`defects` D3, D4, D6). One list opens 39 kinds of check (`suites`, closing part, item 7, cited by three plans). The last life looks like any hit (`defects` part 3). | One table: event, sound, motion, words. Three strengths, the strongest kept for being out and for the end. The suite causes each event by real keys, also both players in one frame |
| A7 | One file that opens by double click | S9 (page), C11 (page), K5 (page) | A build opened from disk shows nothing (`gates` RUN-2). Three planners built the one-file page with `vite-plugin-singlefile` 2.3.4; the clock planner's log records a round for two to the result. | `npm run build:file`, and one round played from `file://` in the suite |
| A8 | The log of the session | S5 (table log), K5 (session log) | The owner has to stay silent, watch, film and take times at once; no field exists for start, end, restart and help (`gates` part 3). An agent cannot watch a film. | The sceptic's form: times of scene changes and keys by `code`, one key saves the file, a script prints the measures. The players agree to it before play |
| A9 | Ten minutes at the owner's laptop | S10 (`?check`), C7 (laptop code), taste assumption 2, K6 | Six keys at once, WebGL in the viewer and the sound on that laptop are unknown (`starter` part 3; `rehearsal` part 6). A keyboard that drops keys changes the limits of the pitches and needs a second keyboard before 2 January. | The sceptic's five steps with a one-file build, plus one: the owner stands two metres away and reads the screen aloud. That reading sets the text size for B2. No page `?check`: the log prints the keys held at once |
| A10 | Sound levels and one voice per player | S7 | Nobody has heard any sound of the starter (`gates` gate 5). There is no volume control (`starter` part 4). Two sites of the study give an audio award (Study). | Volume, a limiter, two timbres for the two players, and hits, losses and the end louder than the music. The owner answers "loud enough" and "which one is you" |
| A11 | The routines name the commands | C6, S8 (kickoff text), T11 (texts of the lead), repairs of K7 | `SWARM.md` states that no wave and no routine of it has run. The agents of a wave run the full check today (`/jam-wave` step 4). | Four lines: the short check inside a wave; the full check by the lead alone; the table questions in the pitch step; the look seen on the game itself |
| A12 | The canvas reader | T2, C5 (`layout`), S6 (look test), K11 (look test) | A copied look suite passes on a canvas with nothing measured (`suites` part 2). Contrast is read by no test (`defects` D2). It is the only judge of a look before a person sees it. | Number of texts read above 0, lowest text contrast, contrast of each player with the ground, and a check that the two players have different outlines |
| A13 | Two looks as files, chosen by the owner | S6, T3, T4, T10, K11 | From three metres the look is the only thing I see. Gate 5 in R3 needs a game that wears a look, and `/jam-kickoff` step 4 has a look pick that nobody has run. After A3 a look writes one file of its own, and no lesson of 2 January changes how ink or glass is drawn. The session's task list already carries twelve live look samples for the owner's pick, so the choice comes from that page. | The owner's two picks from the twelve become two look files. On 2 January the owner sees the day's game in both by one setting and answers with a digit. The pair plays the picked look when A12 passes on it, and today's plain look otherwise |
| A14 | A practice run of the day by agents | S11 (second game), C8, C9, T11 (dry run), K7 | The parallel build, the cold play and the producer's card have no record of a run (`rehearsal` parts 1 and gap 9). | The sceptic's run on 29 December: kickoff from step 2, one wave of four rows, one cold play, the one-file build and its log, in a clone whose pushes stay on this machine. The clock's table of minutes lost by cause. At most three repairs, merged on 31 December. The night stays outside |

### After rehearsal 2

| | Package | Held by | Reason and evidence | Smallest form that serves its gate |
|---|---|---|---|---|
| B1 | What the pair taught | S12 (3 to 8 January), C10, T12, K8 | The loop from rehearsal 1 to its lessons did not close (`rehearsal` part 4). | At most four repairs, each named by a reading written before the day, each with a check that fails on the commit the pair played |
| B2 | The table between two pairs | S1 (reset, full screen, plate, sharper canvas), S6 (text for two metres), C12, K9 | Gate 6 belongs to R3. On 2 January one pair sits at the table and the owner can press F5. The waiting times need the log: S1 ends a round after 15 s with no input, and a drill pitch such as Do Sit Down has turns of 20 s in which players look at faces. | A way to the title from result and pause, one idle time per game, language, mute and seats set back, full screen, start and pause by gamepad, text at the size of A9, an error plate |
| B3 | The demo that plays by itself | S2, K9 | No bystander is present on 2 January, and the film of the pair shows what two people really do. The bot policies wait in `src/` since A3. | The title shows the two policies playing the real game behind the name and the sentence. The opening position is staged so that the first act between the two comes within five seconds |
| B4 | A partner for one visitor | S3 | NYU's hosts judged submitted games (`gates` gate 6), so one judge alone at a desk is a case. The pair of 2 January does not need it. | The free seat is taken by a policy of B3 when one person presses twice. The other person's key takes it back |
| B5 | The package for the upload | S9 (package), C11, K10 | Gates 1 to 4 do not read it, and R3 needs it (`gates` part 3). | One command: zip of the one-file page, source archive, four pictures, one clip of ten seconds, the sheet. The owner's licence choice stands in it |
| B6 | The booth page and the card on the table | S10 (`BOOTH.md`, card), K10 (booth sheet) | No visitors come and go before R3. | One page for the hour before opening and the change between two pairs. One printed sheet with name, sentence and the two keys |
| B7 | The owner's pen and voice | T9 | Of all packages this one gives the entry something no other table has. C.L.O.N.I. is fully voiced and took a sound award, Merlin's Bubble Trouble is hand-illustrated and took an art award (Study). A pair of friends would laugh at the voice of the friend, so 2 January is the wrong day. | Six shouts recorded on a telephone and cut into clips, and one drawing traced into the two player figures, used in the game of R3 |
| B8 | One sound palette for the chosen look | T6, S7 (layers) | It follows the look and the rule. | One palette with a danger layer, for the look of the R3 game. The beat module enters when that look needs a beat |
| B9 | A face for titles and banners | T5 | The pair reads a title at arm's length in any face. Whether every sign is present was left unchecked by the planner. | One face per language for the chosen look, and a build that stops at a missing sign |
| B10 | Two structures for the screen, `band` and `slant` | T4 (stages), S6 (Patapon and Persona 5 inside each look) | The owner said yes to both starting points (Answers). They shape title and result, which B2 rewrites. | `slant` for title and result, merged with B2. `band` when the game has a beat |
| B11 | Bots, layout and frame commands | C5 (three of four) | A one-day rehearsal has no night (`gates` part 3). | `bots` and `layout`, before R3. `frames` on the owner's laptop comes from the log |
| B12 | One night by the routine | C8 (night) | R3 holds a night, and no night has run (`SWARM.md`). | Three items on the game of 2 January, in the night from 4 to 5 January |
| B13 | The long run | S11 (crowd) | An error inside a step ends the loop for good (`starter` part 3), and repeated restarts have no test (`starter` part 5). | One run of 90 minutes at night with the eight kinds of visits of S11, on the commit for R3 and again on the frozen commit |
| B14 | Rehearsal 3 with visitors | S12, C10, T12 | Gates 5 and 6 need visitors who come one pair after the other. | Six people in three pairs. "What stood out?" stands ahead of every other question. The minute on stage of part 5 is tried once |
| B15 | Two studies | S8 | They help the pitches of the jam. | "What lets a stranger join within a minute" and "what the weaker player does", one card each |

### Leave out

| | Package | Held by | Reason and evidence |
|---|---|---|---|
| L1 | The robbery rule in the sample game | S4 | S4 itself calls it "the worked example that the new game replaces". The practice game of A14 has an act between two players and serves the same purpose. |
| L2 | Three rule sketches as duels | T8 | The theme has to be the rule (card G-2), and a sketch built before the theme pulls the pitch towards itself. `gates` part 4 leaves open whether work may start before the site opens. The three tricks stay as one line in the pitch check (role test T3). |
| L3 | Fourteen pairs of material and stage, and `lamp` | T4 | The planner's own assumption 1 fears "one game in fourteen coats". `lamp` carries the darkness of family 12 on flat figures, and the owner picked realistic 3D. |
| L4 | Five looks before 2 January | S6 | Two serve the pick of the day. The others follow the owner's picks. |
| L5 | A page for the pick of sounds by number, ten sounds in two variants | S7 | The owner's ten minutes go to A9. |
| L6 | The page `?check` | S10 | The log of A8 prints the same number of keys. |
| L7 | An answer on With Interest | T10 | It serves no gate of a new game. The game has waited since 15 December, and the owner's minutes belong to the pair. |

## 2. Claims that no map and no record supports

| Plan | Claim | What I found |
|---|---|---|
| All | Passing the six gates raises the chance of an award. | `gates` part 1 says that it is unknown whether a trait earned an award, and that the study counts no losing games. The plans treat the gates as the way to the award; they are the team's best guess. |
| Showcase | "Three hours at a table." | The study gives two hours at Antwerp for presenting, playing and voting together, and about one hour at Shenzhen (`gates` part 5). |
| Showcase | A frame takes 16.9 ms at 1.5 times the size and 33.2 ms at 2 times. | The folder `showcase-probe/` holds two scripts and no output. |
| Showcase | The policy of the demo "is also the bot of the new game's browser suite". | The policy gathers motes and hunts a figure. A new rule needs new policies; the player around them stays. |
| Clock | "Five pushes bring 9 to 15 checks per wave." | Arithmetic of the plan. No wave has run. |
| Clock | A stepped round repeats. | Shown for Spark alone. The plan says so in its assumption 1. |
| Taste | "A jam game stands in a strong look within minutes." | The probe drew two figures in four materials. No ground, HUD, state or whole game was drawn. |
| Taste | Each material holds at most five inks. | My rerun confirms the times, the overlaps and the font sizes of the plan. It also prints 804 different opaque colours for `glass` and 111 for `chart`; the plan leaves both out. Whether they lie between two inks was not measured. |
| Taste | Two players are told apart at an outline overlap of 0.6 or less. | The limit has no source. `glass` measured 0.55, so it passes with more than half of the joint area shared. |
| Taste | The four lists of popular games answered HTTP 200. | No log. |
| Sceptic | "2 January teaches nothing about looks." | True only under the plan's own limit that the pair sees plain shapes. |
| Sceptic | An idle return would spoil what gate 3 wants to see. | Gate 3 asks for a finished round with no help. The talk between two people is card G-10. |
| Sceptic | The weekly reading has to stand at 70% or lower on 1 January. | The owner, 22 December: "Ignore the limit cause I have a full rest" (`RESTART.md`). The 5-hour window still counts. |

## 3. What the lead has to decide

| | Point | Positions | My answer and its reason |
|---|---|---|---|
| 1 | Is the look seen on 2 January? | Showcase and taste: yes. Clock and sceptic: after. | Yes, two looks and a five-minute pick at hour 3:30. The sceptic is right that a failure has to point at one cause, so a look that misses the floors of A12 is replaced by the plain one before the pair arrives. |
| 2 | Is the booth built before 2 January? | Showcase: yes. Clock and sceptic: after. | After. One pair and one owner are in the room. Its waiting times come from the log. |
| 3 | When does the pair sit down, and what comes before? | Showcase: hour 7. Clock: 7:30 with two waves. Sceptic: hour 8 with one wave. | Hour 8, 17:00 local, gate 4 by hour 3, one wave, repairs. The routines are new, and the pair's hour is the fixed point. |
| 4 | Which question comes first after play? | Showcase and clock: the theme. Sceptic: the theme on cards. Taste: "What stood out?" | "What stood out?", then the theme, both written on a card by each player before they talk. The question about what stood out gives no hint of the theme, while the theme question colours the memory. The third person hears the sentence, says it back, and then sees a silent clip of ten seconds (part 5, item 3). |
| 5 | Which game does the practice run build? | Clock: the owner's pick from the drill, or the top one. Showcase and sceptic: Same Potato. | Same Potato with its repaired numbers. One key per person and no steering is the farthest from the sample, so it shows whether A3 and A5 hold for another game. |
| 6 | Does R3 take a new theme or the game of 2 January? | Showcase: new theme. Sceptic: the played game. `README.md` on the branch of pull request 47: the game that the owner's cuts leave. | The game of 2 January when the owner answers "worth building on". A visitor can name a strength only in a game that had time to grow one, and R3 has export, upload and table to practise. A new theme when the owner answers no. |
| 7 | Are rule tricks built before the theme? | Taste: three sketches. Sceptic: wait. | No code. One pitch of three has to use a trick, as role test T3 asks. |
| 8 | Which keys belong to the machine around the game? | Showcase: volume on 9 and 0, full screen on F. Sceptic: 0 saves the log, F switches full screen. | 0 saves the log, minus and equals change the volume. Full screen acts on the title alone, because F lies beside D under the hand of player 1. |
| 9 | Where do the bot policies live? | Showcase: `src/`. Clock: `tests/kit/` and `tests/game.mjs`. | In `src/`, as pure functions from state to intent. The suite presses real keys for them, and B3 and B4 use the same functions. |
| 10 | How many visitors decide gate 5? | Showcase: four of six. Taste: two of three. | Four of six, in three pairs. Gate 6 needs a pair that follows another pair. |
| 11 | Who merges? | Three plans ask the owner. | `CLAUDE.md` gives the merge to the owner, and the checkpoint of 22 December names the lead for every merge. One sentence from the owner that covers the three pull requests of this iteration settles it. |
| 12 | Do the plans' questions on AI tools and on pictures go to the owner? | Showcase 1, taste 3 and 5, sceptic 5. | No. The owner has answered both (Answers). In their place goes one reading list for globalgamejam.org: the site, on-site or online, its timetable, awards, who votes, prepared code, form fields, licence, diversifiers. |
| 13 | What moves when a date is missed? | Showcase: `find`, `chart`, the card. | A13, then A10, then the strengths of A6. A1, A2, A5, A7, A8 and A14 keep their dates. |

One correction for A2: the exit test of S8 lets a designer pitch the theme "Echo". Echo is one of the seven themes from which 2 January draws. A past theme of the jam that the drill left out, such as "Duality" or "Roots", serves the test.

## 4. The order before rehearsal 2

```mermaid
flowchart LR
    A1["A1 people and sheet"] --> A14
    A2["A2 table questions"] --> A11["A11 routines"] --> A14
    A7["A7 one file"] --> A9["A9 laptop"]
    A3["A3 one file per role"] --> A4["A4 short check"]
    A3 --> A5["A5 own hand"]
    A3 --> A6["A6 events and impact"] --> A10["A10 sound levels"]
    A3 --> A8["A8 log"]
    A3 --> A12["A12 canvas reader"] --> A13["A13 two looks"]
    A4 --> A14["A14 practice run"]
    A5 --> A14
    A6 --> A14
    A7 --> A14
    A8 --> A14
    A14 --> R2["2 January"]
    A13 --> R2
    A9 --> R2
```

| Place | Package | Days | Reason |
|---|---|---|---|
| 1 | A1 | 22 to 23 December | The answer of three people takes days that no agent can shorten, and the date is the day after New Year's Day. With nobody at the table every other package has nothing to prove itself on. |
| 2 | A2 | 22 to 24 December | The idea is what stops me and what I vote for. This page waits for no file of the starter, and it changes both the practice run and the opening hour of 2 January. |
| 3 | A7 with A9 | 23 to 26 December | Three probes show that the file works, so the owner can try the present sample now. If six keys do not register, the limit of A2 drops to one key per person and a second keyboard has to be bought. That answer is worth more on 24 December than on 29 December. |
| 4 | A3 | 23 to 24 December, beside places 1 to 3 | One engineer, alone in the starter, after the merge of the two-player repairs. |
| 5 | A4 | 24 to 25 December | |
| 6 | A5 | 24 to 26 December | |
| 7 | A6 | 24 to 26 December | |
| 8 | A8 | 25 to 26 December | |
| 9 | A10 | 26 December | |
| 10 | A11 | 26 to 27 December, after pull request 47 | |
| 11 | A12, A13 | 26 to 29 December, after the owner's pick from the twelve samples | |
| 12 | A14 | 29 December, repairs 30 and 31 December | |

Three merges: 27, 29 and 31 December. No change to the starter on 1 January. The owner has two appointments: ten minutes at the laptop by 26 December, and fifteen minutes on 30 December with the two looks, the sound and the practice game.

## 5. What all four plans miss

1. **The minute on stage.** At Antwerp everybody presents before the vote; at Shenzhen audience members play on stage (Study, "How winning works"). The playbook says that the owner presents. No plan writes, times or practises it. Smallest form: sixty seconds on one card (the sentence, two volunteers play one round, the name of the game, one sentence on the AI team), spoken once aloud with a clock in R3.
2. **A site with no table.** Whether the owner's site is on-site or online is open (`gates` part 4), and hosts may judge alone from the submission. Every plan assumes a table with pairs. If the site is online or judged by hosts, B4 and B5 move ahead of B2, and the clip of ten seconds becomes the aisle.
3. **Ten seconds of the day's own game, asked of a person.** The showcase plan tests a clip of the sample. On 2 January the third person can see a silent clip of the new game after gate 1 and answer "What do these two do to each other?". It costs one minute and is the first evidence on the thing that makes me stop.
4. **A laugh without code.** The game master wrote two tests that need no build: a potato, thirty coins and a caller for Same Potato; five paper cups and a coin for Do Sit Down, ten minutes by the game master's figure (Drill). No plan uses them. The taste plan has a coin test, for a sketch of its own. One evening between 26 and 31 December with one person outside the team gives the project its first human laugh, or its absence, before the rehearsal. Card G-11 asks for the same trial by hand between the pick and the code on 2 January.
5. **One list of fresh people.** Each person can be new once. The showcase plan alone asks for thirteen: three for the clip, one for the sample, three on 2 January, six in R3. With item 3 in the place of the clip and the person of item 4 in the place of the sample's player, ten are enough. The lead keeps the list by label, and the names stay with the owner.
6. **The diversifiers.** A team may choose up to four at the upload, and the list of 2027 will be new (Study). 24.5% of the entries of 2026 chose one. No plan names the word. Smallest form: the owner pastes the list, and the game master marks in the opening hour which ones a pitch meets with no extra work.
7. **The name on the ballot.** At Malta each participant played nine games and voted for one. The name of the game stands on the title in every plan and on the result in none. One line on the result screen repairs it.

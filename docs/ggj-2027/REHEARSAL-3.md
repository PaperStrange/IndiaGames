# Rehearsal 3

| | |
|---|---|
| Date | Saturday 9 to Sunday 10 January 2027. The booth and the demo are on Sunday. |
| Purpose | The last quarter of the jam, practised once: export, submission package, play link, practice upload, mock booth, and the demo on a large screen. It tests gates 5 and 6 of the section "Six gates" in [`PLAYBOOK.md`](PLAYBOOK.md). |
| Game | The game that the owner's decisions after rehearsal 2 leave |
| Length | Half of the jam: 24 hours by the clock, with a night's sleep in them |
| Sheets | [`sheets/submission.md`](sheets/submission.md) and [`sheets/ai-statement.md`](sheets/ai-statement.md) for the package; [`sheets/stage-and-bag.md`](sheets/stage-and-bag.md) for the two minutes by seconds, the troubles on the stage and the bag; `sheets/gates-5-and-6.md` for the booth and the demo; `sheets/booth-setup.md` and `sheets/filming.md` for the booth |

This file is an outline. Its hours become a plan once the owner has named the hour of the demo. The results are written by the owner, in the "Gates" table of the game's `DESIGN.md`.

## Questions for the owner

| Code | Question | Answers |
|---|---|---|
| T | At what hour on Sunday is the demo? | **T** and the hour. Every other hour follows from it: the start is 23 hours earlier. Without an answer it is 15:00, with the start on Saturday at 16:00. |
| V | Can you bring visitors who have never met the game? | **V1**: seven people (proposed). Pair A tries the booth. Pair B and three watchers come for the demo, with nothing seen before. Pair B plays the first showing, and watchers 1 and 2 hear it from the audience. Watcher 3 comes ten minutes later and plays the second showing with one of pair A. Pair B plays at the booth afterwards, which tries the reset of the table. Visitor 4 of `sheets/people.md` can be watcher 1 when this game is new to them; then you invite six. **V2** with another number: with six, watcher 2 is left out, and with five the second showing as well. Names stay with you. |
| U | Where is the filling of a form practised? | **U1**: the play link, and a draft page on itch.io that only you can open (proposed: you fill in a form and upload once before the jam). You create the account and upload. **U2**: the play link alone. With both, the game becomes public at its play link when the lead merges its preview. |
| C | Which licence does the game carry? | **C1**, **C2** or **C3** (proposed), from the section "The licence line", after the three readings that the section names. |
| B | What stands on the table? | **B1** laptop alone, **B2** laptop with a monitor, with its size in inches |
| S | What shows the demo? | **S1**: a television or a projector (proposed). **S2**: the screen of the booth, with the audience at the far end of the room. |

## The hours

One jam hour becomes 30 minutes. The night takes eight of the 24 hours, and the rows between the opening and the feature freeze share the time that remains. The clock times are an example in the owner's local time, with a start at 16:00. The upload is ready one hour before the demo.

| On the clock | Example | What happens | Exit test |
|---|---|---|---|
| 0:00–4:00 | 16:00–20:00 | The owner decides the cuts. Repairs of what stopped the visitors of rehearsal 2. The one strength is named or confirmed. | `npm run check` passes. The strength stands in `DESIGN.md`. |
| 4:00–7:00 | 20:00–23:00 | Waves (`/jam-wave`), the strength ahead of everything else. The night list. | Still worth playing. Still passes. |
| 7:00–15:00 | 23:00–07:00 | The owner sleeps. `/jam-night`. | Each committed item passed its check. |
| 15:00–18:00 | 07:00–10:00 | The owner reviews the night's work. Content and feel, `/playtest`. | Each addition is on the Should list. |
| 18:00–20:30 | 10:00–12:30 | Feature freeze. Defects, the opening thirty seconds, three languages complete. The owner tests the one sentence (section "The card of the demo"). The owner reads the title, the lessons and the result lines aloud once, five minutes, and changes what the owner would never say. | The opening explains itself. The result screen shows the name of the game. The third person tells the sentence back. |
| 20:30–22:00 | 12:30–14:00 | **The last code change is committed by 21:00 on the clock (13:00), two hours before the demo.** A defect found later is written down, and the demo runs without its repair. `/jam-ship`: review, package, captures, the recording of one round, submission sheet, statement of AI use. The lead merges the development preview once its review reads "ready" and its checks pass, which opens the play link. With U1 the owner does the practice upload. | **Uploaded one hour before the demo.** The play link serves this version, and it plays in a clean browser. |
| 22:00–22:20 | 14:00–14:20 | The booth is set up from `sheets/booth-setup.md`. The large screen shows the title screen with sound, and `round.mp4` plays on it once. The owner does the demo once alone, with a clock, from plugging in to the name of the game, and plays the round with the keys of both players. | Every line of the sheet is ticked. The demo takes two minutes, and two minutes and a quarter with a round of 90 seconds. |
| 22:20–23:00 | 14:20–15:00 | The mock booth: pair A for 20 minutes, with one booth page. Then one of pair A practises for the second showing. | The booth page is filled in. **Gate 6**, with the two-metre reading that follows the demo. |
| 23:00–23:30 | 15:00–15:30 | **The demo, shown twice.** Pair B and watchers 1 and 2 arrive for the first showing and have seen nothing of the game. Pair B are the two volunteers. The two watchers and pair A are the audience. Directly after the closing word the owner asks watcher 1 and one of pair B the two questions of the demo page. Watcher 3 arrives at 15:10, waits outside the room, and plays the second showing with the practised player of pair A. Both showings use the same card and the same clock, and after the second one the owner asks watcher 3 the two questions. Then watcher 1 reads the screens from the back of the room. The owner resets the table, pair B plays at the booth, and watcher 2 reads its title screen and its play screen from two metres. | One demo page for each showing is filled in, and one booth page for pair B, marked "has met the game before". **Gate 5**, with the answers of both forms. Gate 6 rests on the round of pair A and on watcher 2's reading. |
| 23:30–24:00 | 15:30–16:00 | The owner's results and five lines of lessons, `/jam-keep`, `/checkpoint`. | Results and lessons are in `DESIGN.md`, pushed. |

## The two forms of showing the game

**The demo is the main form.** The owner's site gives its awards after demos on a large screen before a room, on its last day. The booth is the second form, for people who play before and after.

| | Demo | Booth |
|---|---|---|
| Who plays | Two guests who have never played it, or one guest and one practised player: the owner picks after the two showings | Visitors, with no help |
| What the owner says | The card of the demo | L of the sheet, then nothing |
| Read from | The back of the room | Two metres |
| What it has to leave behind | The one strength and the name of the game | The one strength |

### The card of the demo

The card has five parts: the call for the players, the one sentence, the name of the game, one sentence on the team of one person and AI agents, and one line on what existed before the first hour and what was made in the 48 hours (`sheets/ai-statement.md`). The owner writes the words, on the demo page of `sheets/gates-5-and-6.md`. The round starts from the title screen, and it ends on a result screen that shows the name of the game.

**Two minutes from plugging in to the name of the game.** The stopwatch starts when the owner takes the cable of the large screen. The call for the players is spoken while the picture comes up, and the one sentence once the title screen shows. Cable, call and sentence take 45 seconds together, so a round of 60 to 75 seconds stays within the two minutes. A round of 90 seconds needs two minutes and a quarter; the minutes that the owner's site gives each team decide whether that fits.

**The one sentence is tested on Sunday morning.** The owner says it once to a listener. The listener tells it to a third person, out of the owner's hearing, and the third person tells the owner what the game is about. It passes when who the two players are, and what one does to the other, are still in it. After a "no" the owner changes the words and tries them with two other people. Telephone calls serve as well. The listener and the third person have not met this game, and neither of them is a visitor of the day. `sheets/people.md` names who they are, for another game than that of rehearsal 2 and for the same one.

**Who plays is decided by a number.** On both showings the owner presses "lap" when the round starts and again at the first act of one player against the other. That act is named on the demo page beforehand; it is the answer to Q2 of `sheets/pitch-table-questions.md`.

| Showing | Who plays | Seconds from the start of the round to the first act |
|---|---|---|
| 1 | Pair B: two guests | |
| 2 | Watcher 3 and one of pair A: one guest and one practised player | |

The owner picks with both numbers and with what the audience did in those seconds. Each number comes from a single round, and the audience of the second showing has seen the game once.

### Questions to the owner's site

[`sheets/site-questions.md`](sheets/site-questions.md) holds thirteen questions: three went to the organisers on 22 December 2026, the owner sends six more in one follow-up, and the site's page shows the others. The two that weigh most: who decides the awards and by what, and which hours count as a team's working time.

## Gates 1 to 4

A gate of 1 to 4 that is still open or untested is tested on the same day. The round of a pair serves gate 3. Gate 2 is asked after "What stood out?", and for that pair the card on the table shows the title only. Gate 1 needs a person who has seen neither the game nor the card: watcher 2 answers it on arrival, before the demo. The two-metre reading of the booth page is watcher 2's as well, after the demo. Without watcher 2, gate 1 reads "not tested" and watcher 1 reads the booth from two metres. Gate 4 rests on the owner's own round.

**When measures of 2 January are still open** ([`REHEARSAL-2.md`](REHEARSAL-2.md), "What moves to 10 January"), pair A plays the build that keeps the log, made with `npm run build:session` from the commit of the booth. The owner says A3 of the session sheet beside L and presses 0 after the last round of the pair, with a yes from both. The strokes of M7 stand on the booth page of pair A. The gates of that round are recorded with the name of this build, and pair B and the watchers see the build of the upload.

## The package

From the repository root, with the game's branch checked out:

```sh
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"
scripts/package-submission.sh <game-folder> <game-id> .scratch/submission-kit
npm --prefix <game-folder> ci
node scripts/capture-play.mjs play <game-folder> .scratch/submission-kit/submission/<game-id>-<version>
node scripts/capture-play.mjs round <game-folder> .scratch/submission-kit/development/<game-id>/<version> .scratch/submission-kit/round.mp4 --locale <en, ja or zh-Hans> --player <game-folder>/tests/clip-turns.mjs
```

The packaging comes first. It installs the game in a folder of its own and runs the full check there, so no `npm run check` goes ahead of it on that commit. As soon as the package exists, the lead sends the zips to the owner. After the pictures and the recording, the hashes are committed on the game's branch and pushed ([`sheets/submission.md`](sheets/submission.md), "The build").

Measured on 23 December 2026 on the practice game Same Potato, whose round takes 78 seconds, with a test licence and no agent running (automated demo QA):

| Step | Minutes |
|---|---|
| The package, with the full check of the game | 11.5 |
| `npm ci` in the game's folder | 0.1 |
| The pictures of one round, played on the unzipped build | 1.5 |
| The recording of one round | 2.1 |

They make 15.2 minutes of the 20 from the frozen commit to the finished package. The game and the recording then played from a folder with no network, and one script with the keys of both players started, finished and restarted a round.

| File | Made by | Holds |
|---|---|---|
| `<game-id>-<version>-build.zip` | `scripts/package-submission.sh`, through `scripts/export-development.sh` | The development export, with `index.html` and `third-party-notices.txt` at the top of the zip. The second file names the packages that Vite finds in the bundle, with their licences; `phaser-parts-licenses.txt` for the code inside Phaser's own file and `vite-LICENSE.txt` stand beside it. The packaging stops when `third-party-notices.txt` is missing. |
| `<game-id>-<version>-source.zip` | the same | The game's folder at the source commit, without the team's working records: `DESIGN.md`, `WAVES.md`, `FINDINGS.md`, `RESTART.md`, `CHECKPOINT.md`, `SUBMISSION.md`, `AI-STATEMENT.md`, logs and saved session logs. The list stands in the script. |
| `<game-id>-<version>.json`, `SHA256SUMS` | the same | The build manifest and the hashes of the three files. The same commit gives the same hashes, when Node, Git and the program `zip` have the same versions and settings. |
| `captures/` | `scripts/capture-play.mjs` | Pictures of one round played by a script on the unzipped build, `cover.png`, and `captures.json` with where they come from |
| `round.mp4` | `scripts/capture-play.mjs` | The title, one whole round and the result screen of the packaged build, with the sound of the game. It replaces a demo that fails on the stage (`sheets/booth-setup.md`) and stays outside the upload. |
| Submission sheet | `release-integrator`, from [`sheets/submission.md`](sheets/submission.md) | Each field of the form, and what the owner has confirmed |

- The script plays with random directions and action keys. `--player <game-folder>/tests/clip-turns.mjs`, the file that the engineer writes with the first playable, hands it a player that knows the game and gives better moments.
- `round.mp4` is in the language of the room. The owner watches it to its end with the sound on. When the round is dull, the lead records another one under a new name.
- The owner picks the cover: `node scripts/capture-play.mjs cover <game-folder> <capture.png> <new-cover.png> --size <width>x<height>` cuts it from any capture into a file with a new name, such as `cover-chosen.png`.
- **The build is one file.** `index.html` from the game starter holds the whole game and opens by a double click, without a server and without the internet. `?lang=en`, `ja` or `zh-Hans` behind the address chooses the language. The licence texts lie beside it, so the folder is passed on as a whole. The booth opens the file on the laptop (`sheets/booth-setup.md`), and the description tells a person who downloads it how to start it. A game from an older starter, such as `with-interest`, needs a web server.

## The play link

The game is a browser game, so the form takes a link where it plays (owner to confirm). The link is the development preview on the Dream Of a Quantum, the project's online playable demo site: `https://paperstrange.github.io/IndiaGames/development/<game-id>/<version>/`. `/jam-ship` prepares it as a pull request, the lead merges it once its review reads "ready" and its checks pass, and the page is read back and played. At the jam all of this happens before the owner's site opens its uploads. A later change takes a new version and a new link, so the link goes into the form last.

## The diversifiers

The jam announces its diversifiers in January 2027, and a game can name up to four (owner to confirm). The owner pastes the list into [`sheets/submission.md`](sheets/submission.md). In the opening hour of the jam the game master marks which ones each pitch meets with no extra work. Rehearsal 3 practises the marking on its finished game, with the list of 2027 when it is out and with the list of 2026 before that.

## The licence line

The owner chooses the licence before the upload, from the three options below and with the jam's terms that the table under them reports. It then stands, in the same words, in four places: the field of the submission form, the submission sheet, a `LICENSE` file in the game's folder (so the source archive carries it), and the section "Credits and tools" of the game's `DESIGN.md`. The `LICENSE` file is committed before `scripts/package-submission.sh` runs, and the script stops before the export when the commit has no `LICENSE` with text.

| Code | Licence | What other people may do |
|---|---|---|
| C1 | MIT | Use, change and sell the game, its code, pictures and sounds, while the owner's name and the licence text stay with it |
| C2 | CC BY-NC-SA 4.0 | Share and change the game with the owner's name on it, for no money, under the same licence. Creative Commons advises against its licences for program code. |
| C3 | All rights reserved (proposed) | Play the game. Every other use needs the owner's word. More rights can be given later, and given rights stay given. |

### What the jam's terms say

| | The rule | Evidence |
|---|---|---|
| The earlier rule | Every uploaded game stood under the Creative Commons licence with attribution, non-commercial use and share-alike. The makers kept the game as their intellectual property, with its commercial rights. The jam kept the game in its archive, with the source of many games, and could use it for promotion. The licence could not be taken back. | Desk research, two pages read in full on 24 December 2026. Wikipedia, "Global Game Jam", as edited on 23 November 2026 (https://en.wikipedia.org/wiki/Global_Game_Jam), section "Intellectual property": the games "remain the intellectual property of their creators", and it names version 3.0. Gorm Lai, "GameJam License" (https://gormlai.github.io/blog/gamejamlicense, 29 October 2019): the uploaded package is hosted by the jam under version 4.0, and "The license cannot be retracted". The two pages differ on the version, and both state the rule in the present tense, so that it has ended rests on the row below. |
| Since the jam of 2026 | The team chooses the licence of its game and gives the jam a perpetual right to host the submission on its platform. | Search summaries of 22 and 24 December 2026 of two pages of globalgamejam.org, its policies page and its news item "Updating the License Terms for GGJ Game Submissions". The site refuses automated requests, so no agent has read either page. Search summaries of three site pages of 2026 beside them: one tells its jammers that the earlier licence is no longer required, and two still name a Creative Commons licence. Owner to confirm. |

The three options hold under the rule since the jam of 2026. Before choosing, the owner reads two things on globalgamejam.org and one on the page of the owner's site:

1. The policies page: does the team choose the licence in 2027, and which right does the jam take for hosting the game?
2. The licence field of the submission form: is it a list or a free text, and does it take "All rights reserved"?
3. The page of the owner's site: does it name a licence for the games made there (row 13 of [`sheets/site-questions.md`](sheets/site-questions.md))?

**When the form or the site fixes the Creative Commons licence,** the upload carries it, and C2 is the licence of the game in all four places, with the version that the form names. It cannot be taken back for that upload. The owner then still chooses three things: whether the source archive goes up, where the form leaves it optional; which further rights the owner gives beside it, such as MIT for the code, because the copyright stays with the owner; and what happens to every later version, which the owner may keep, continue or sell under other terms. These three follow from the copyright that stays with the makers; they are the team's inference, and the words of the form decide.

## Ready beforehand

- [x] Pull requests 47 and 55 are merged. They bring "Six gates", the "Gates" table, `/jam-wave`, `/jam-night`, `/jam-keep`, the licence facts, the list of people and the three booth sheets.
- [ ] The starter's repairs for the booth are merged, and the game has them: the name of the game on the result screen, and `build.license.fileName` set to `third-party-notices.txt` in `vite.config.js`, with `phaser-parts-licenses.txt` and `vite-LICENSE.txt` in `public/`.
- [ ] The words of the demo card are written, and the large screen has been tried with the laptop, its adapters and its sound.
- [ ] The follow-up to the owner's site has been sent, and the site has been looked for in the jam's list.
- [ ] The bag list of `sheets/stage-and-bag.md` is ticked. With the network off, the game and `round.mp4` have played from the USB stick to the end.
- [ ] The licence is chosen, and the game's `LICENSE` file is committed.
- [ ] The two scripts have run once on the game, and one round has been recorded with its sound.
- [ ] Two people have agreed to a telephone call on Sunday morning for the test of the one sentence, and two more are in reserve.
- [ ] The owner has read the submission form on globalgamejam.org, which refuses automated requests, and has corrected the fields of the submission sheet.
- [ ] Visitors have been invited for the mock booth, with the words "Come and try a new game".

## Measured

| Measure | Where it is recorded |
|---|---|
| Freeze to a complete package, and package to a play link that plays | "Iteration speed" in `DESIGN.md` |
| The demo, from plugging in to the name of the game | The demo page of `sheets/gates-5-and-6.md` |
| Start of the round to the first act of one player against the other, for both showings | The same page |
| Booth set-up, from the bare table to a round played by the owner | "Iteration speed" in `DESIGN.md` |
| The reset of the table, from the first touch to the title screen ready for pair B | The booth page of pair B, beside its date |
| Gates 5 and 6 | "Gates" in `DESIGN.md`, in the owner's own hand |

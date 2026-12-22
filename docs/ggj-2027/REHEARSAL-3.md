# Rehearsal 3

| | |
|---|---|
| Date | Saturday 9 to Sunday 10 January 2027. The booth and the demo are on Sunday. |
| Purpose | The last quarter of the jam, practised once: export, submission package, play link, practice upload, mock booth, and the demo on a large screen. It tests gates 5 and 6 of the section "Six gates" in [`PLAYBOOK.md`](PLAYBOOK.md). |
| Game | The game that the owner's decisions after rehearsal 2 leave |
| Length | Half of the jam: 24 hours by the clock, with a night's sleep in them |
| Sheets | [`sheets/submission.md`](sheets/submission.md) and [`sheets/ai-statement.md`](sheets/ai-statement.md) for the package; `sheets/gates-5-and-6.md` for the booth and the demo; `sheets/booth-setup.md` and `sheets/filming.md` for the booth |

This file is an outline. Its hours become a plan once the owner has named the hour of the demo. The results are written by the owner, in the "Gates" table of the game's `DESIGN.md`.

## Questions for the owner

| Code | Question | Answers |
|---|---|---|
| T | At what hour on Sunday is the demo? | **T** and the hour. Every other hour follows from it: the start is 23 hours earlier. Without an answer it is 15:00, with the start on Saturday at 16:00. |
| V | Can you bring visitors who have never met the game? | **V1**: seven people (proposed). Pairs A and B try the booth one after the other, which also tries the reset of the table. Pair C and one watcher come for the demo, with nothing seen before: pair C plays it, and the watcher hears it from the audience. The answers to "What stood out?" show whether one of them repeats. Visitor 4 of `sheets/people.md` can be the watcher when this game is new to them. **V2** with another number. Names stay with you. |
| U | Where is the filling of a form practised? | **U1**: the play link, and a draft page on itch.io that only you can open (proposed: you fill in a form and upload once before the jam). You create the account and upload. **U2**: the play link alone. With both, the game becomes public at its play link when the lead merges its preview. |
| C | Which licence does the game carry? | Your choice, after reading the policies page of globalgamejam.org. |
| B | What stands on the table? | **B1** laptop alone, **B2** laptop with a monitor, with its size in inches |
| S | What shows the demo? | **S1**: a television or a projector (proposed: your jam site shows the games on a large screen). **S2**: the screen of the booth, with the audience at the far end of the room. |

## The hours

One jam hour becomes 30 minutes. The night takes eight of the 24 hours, and the rows between the opening and the feature freeze share the time that remains. The clock times are an example in the owner's local time, with a start at 16:00. The upload is ready one hour before the demo.

| On the clock | Example | What happens | Exit test |
|---|---|---|---|
| 0:00–4:00 | 16:00–20:00 | The owner decides the cuts. Repairs of what stopped the visitors of rehearsal 2. The one strength is named or confirmed. | `npm run check` passes. The strength stands in `DESIGN.md`. |
| 4:00–7:00 | 20:00–23:00 | Waves (`/jam-wave`), the strength ahead of everything else. The night list. | Still worth playing. Still passes. |
| 7:00–15:00 | 23:00–07:00 | The owner sleeps. `/jam-night`. | Each committed item passed its check. |
| 15:00–18:00 | 07:00–10:00 | The owner reviews the night's work. Content and feel, `/playtest`. | Each addition is on the Should list. |
| 18:00–20:30 | 10:00–12:30 | Feature freeze. Defects, the opening thirty seconds, three languages complete. | The opening explains itself. The result screen shows the name of the game. |
| 20:30–22:00 | 12:30–14:00 | `/jam-ship`: review, package, captures, submission sheet, statement of AI use. The lead merges the development preview once its review reads "ready" and its checks pass, which opens the play link. With U1 the owner does the practice upload. | **Uploaded one hour before the demo.** The play link serves this version, and it plays in a clean browser. |
| 22:00–22:20 | 14:00–14:20 | The booth is set up from `sheets/booth-setup.md`. The large screen shows the title screen with sound. The owner speaks the demo card once alone, with a clock. | Every line of the sheet is ticked. The card takes about one minute. |
| 22:20–23:00 | 14:20–15:00 | The mock booth: pairs A and B, 20 minutes each, one booth page per pair. | The booth pages are filled in. **Gate 6**, with the two-metre reading that follows the demo. |
| 23:00–23:20 | 15:00–15:20 | **The demo.** Pair C and the watcher arrive for it and have seen nothing of the game. Pair C are the two volunteers. The watcher and pairs A and B are the audience. Afterwards the owner asks the watcher and one of pair C the two questions of the demo page, and the watcher reads the screens from the back of the room, and then the title screen and the play screen of the booth from two metres while pair C plays. | The demo page is filled in. **Gate 5**, with the answers of both forms. |
| 23:20–24:00 | 15:20–16:00 | The owner's results and five lines of lessons, `/jam-keep`, `/checkpoint`. | Results and lessons are in `DESIGN.md`, pushed. |

## The two forms of showing the game

**The demo is the main form.** At the owner's site the games are shown on a large screen before an audience, and the awards follow. The booth is the second form, for people who play before and after.

| | Demo | Booth |
|---|---|---|
| Who plays | Two volunteers from the audience, who have never played it | Visitors, with no help |
| What the owner says | The card of the demo, about one minute | L of the sheet, then nothing |
| Read from | The back of the room | Two metres |
| What it has to leave behind | The one strength and the name of the game | The one strength |

**The card of the demo** has four parts: the one sentence, the call for two volunteers who play one round, the name of the game, and one sentence on the team of one person and AI agents. The owner writes the words, on the demo page of `sheets/gates-5-and-6.md`. The round starts from the title screen, and it ends on a result screen that shows the name of the game.

Two answers of the owner's site are open, and the owner asks for them: who decides the awards and by what, and which hours count as a team's working time.

## Gates 1 to 4

A gate of 1 to 4 that is still open is tested on the same day. The round of a pair serves gate 3. Gate 2 is asked after "What stood out?", and for that pair the card on the table shows the title only. Gate 1 needs a person who has seen neither the game nor the card; the watcher can answer it on arrival, before the demo. The two-metre reading of the booth page is the watcher's, after the demo. Gate 4 rests on the owner's own round.

## The package

From the repository root, with the game's branch checked out in `<game-folder>` and its dependencies installed there:

```sh
scripts/package-submission.sh <game-folder> <game-id> .scratch/submission-kit
node scripts/capture-play.mjs play <game-folder> .scratch/submission-kit/submission/<game-id>-<version>
```

| File | Made by | Holds |
|---|---|---|
| `<game-id>-<version>-build.zip` | `scripts/package-submission.sh`, through `scripts/export-development.sh` | The development export, with `index.html` and `third-party-notices.txt` at the top of the zip. The second file names the packages that Vite finds in the bundle, with their licences; `phaser-parts-licenses.txt` for the code inside Phaser's own file and `vite-LICENSE.txt` stand beside it. The packaging stops when `third-party-notices.txt` is missing. |
| `<game-id>-<version>-source.zip` | the same | The game's folder at the source commit |
| `<game-id>-<version>.json`, `SHA256SUMS` | the same | The build manifest and the hashes of the three files |
| `captures/` | `scripts/capture-play.mjs` | Pictures of one round played by a script on the unzipped build, `cover.png`, and `captures.json` with where they come from |
| Submission sheet | `release-integrator`, from [`sheets/submission.md`](sheets/submission.md) | Each field of the form, and what the owner has confirmed |

- The script plays with random directions and action keys. `--player <module>` hands it a player that knows the game and gives better moments.
- The owner picks the cover: `node scripts/capture-play.mjs cover <game-folder> <capture.png> <new-cover.png> --size <width>x<height>` cuts it from any capture into a file with a new name, such as `cover-chosen.png`.
- **The build is one file.** `index.html` from the game starter holds the whole game and opens by a double click, without a server and without the internet. `?lang=en`, `ja` or `zh-Hans` behind the address chooses the language. The licence texts lie beside it, so the folder is passed on as a whole. The booth opens the file on the laptop (`sheets/booth-setup.md`), and the description tells a person who downloads it how to start it. A game from an older starter, such as `with-interest`, needs a web server.

## The play link

The game is a browser game, so the form takes a link where it plays (owner to confirm). The link is the development preview on the Dream Of a Quantum, the project's online playable demo site: `https://paperstrange.github.io/IndiaGames/development/<game-id>/<version>/`. `/jam-ship` prepares it as a pull request, the lead merges it once its review reads "ready" and its checks pass, and the page is read back and played. At the jam all of this happens before the owner's site opens its uploads. A later change takes a new version and a new link, so the link goes into the form last.

## The diversifiers

The jam announces its diversifiers in January 2027, and a game can name up to four (owner to confirm). The owner pastes the list into [`sheets/submission.md`](sheets/submission.md). In the opening hour of the jam the game master marks which ones each pitch meets with no extra work. Rehearsal 3 practises the marking on its finished game, with the list of 2027 when it is out and with the list of 2026 before that.

## The licence line

The team chooses the licence, keeps its copyright, and gives the jam a lasting right to host the game (owner to confirm). The owner chooses the licence before the upload. It then stands, in the same words, in four places: the field of the submission form, the submission sheet, a `LICENSE` file in the game's folder (so the source archive carries it), and the section "Credits and tools" of the game's `DESIGN.md`. The `LICENSE` file is committed before `scripts/package-submission.sh` runs.

## Ready beforehand

- [x] Pull requests 47 and 55 are merged. They bring "Six gates", the "Gates" table, `/jam-wave`, `/jam-night`, `/jam-keep`, the licence facts, the list of people and the three booth sheets.
- [ ] The starter's repairs for the booth are merged, and the game has them: the name of the game on the result screen, and `build.license.fileName` set to `third-party-notices.txt` in `vite.config.js`, with `phaser-parts-licenses.txt` and `vite-LICENSE.txt` in `public/`.
- [ ] The words of the demo card are written, and the large screen has been tried with the laptop and its sound.
- [ ] The two scripts have run once on the game.
- [ ] The owner has read the submission form on globalgamejam.org, which refuses automated requests, and has corrected the fields of the submission sheet.
- [ ] Visitors have been invited for the mock booth, with the words "Come and try a new game".

## Measured

| Measure | Where it is recorded |
|---|---|
| Freeze to a complete package, and package to a play link that plays | "Iteration speed" in `DESIGN.md` |
| The demo, from the opening word to the closing word | The demo page of `sheets/gates-5-and-6.md` |
| Booth set-up, from the bare table to a round played by the owner | "Iteration speed" in `DESIGN.md` |
| Time from one visitor's end to the next visitor's start | The booth sheets |
| Gates 5 and 6 | "Gates" in `DESIGN.md`, in the owner's own hand |

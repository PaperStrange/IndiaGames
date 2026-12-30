# Submission sheet

Template. For each game, `release-integrator` copies it into the submission folder and fills the parts marked "team". The owner fills the parts marked "owner", uploads and submits. The filled sheet is committed on the game's branch, and the repository is public, so four fields keep the word "owner" in every committed copy: the jam site, the members of the team, the address of the submission and the time of the upload. No other line of the sheet names the site, its place or its hours.

globalgamejam.org refuses automated requests, so no agent has seen the jam's form. The fields below come from descriptions of the form on other pages (22 December 2026). Each one is marked **owner to confirm**: whether the field exists, its name, its limits and whether it is required.

## The build

| Item | Filled by | Value |
|---|---|---|
| Game id and version | team | |
| Source commit | team | |
| Build zip, size and SHA-256 | team | |
| Source zip, size and SHA-256 | team | |
| Versions that made the zips: `node --version`, `git --version`, `zip -v` (its second line) | team | |
| The unzipped build was played by | team, and owner by hand | |
| Languages, and which are unreviewed drafts | team | |
| Sent to the owner, and saved by the owner on the laptop: both zips, `SHA256SUMS`, `captures/` and `round.mp4` | team, then owner | |

**A second copy.** The machine of the lead's session can disappear with every file that is in no other place. The lead works in this order:

1. The source commit is pushed before the packaging starts. The package is made in a checkout of its own, with the block below this list, so the game's branch can take new commits meanwhile.
2. Directly after the packaging, the lead sends both zips and `SHA256SUMS` to the owner in the chat, and the owner saves them on the laptop.
3. The pictures and the recording are made, and the lead sends them the same way. The checkout of the package stays at the source commit until they exist, because `scripts/capture-play.mjs` stops on another commit.
4. The lead writes the source commit and the hashes into the table above, commits this sheet as `SUBMISSION.md` in the game's folder and pushes it. The source zip leaves that file out. The sheet is committed and pushed again when the texts are filled in.

**The package in its own checkout**, from the repository root. `npm ci` stands between the packing and the pictures, because the packing installs its npm packages in another folder and the pictures need them in this one.

```sh
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"
git worktree add --detach .scratch/pack-<source commit> <source commit> &&
  cd .scratch/pack-<source commit> &&
  scripts/package-submission.sh ./<slug> <slug> .scratch/submission-kit &&
  npm --prefix <slug> ci &&
  node scripts/capture-play.mjs play <slug> .scratch/submission-kit/submission/<slug>-<version> &&
  node scripts/capture-play.mjs round <slug> .scratch/submission-kit/development/<slug>/<version> .scratch/submission-kit/round.mp4 --locale <en, ja or zh-Hans> --player <slug>/tests/clip-turns.mjs
```

**The same package again.** This sheet is committed after the source commit, so it stands at the head of the game's branch: `git show origin/<branch>:<slug>/SUBMISSION.md`. When the zips are lost, the lead makes them again from the source commit in the table with the block below, from the repository root. A restart note that names the branch and the source commit can point here for the commands. The packing runs the full check, so the machine needs the Chromium of Playwright ("Running things here" in `CLAUDE.md`). It took 6.0 minutes on 26 December 2026, and 7.3 on another machine with no npm packages stored beforehand.

```sh
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"
git fetch origin <branch>
git worktree add --detach .scratch/again-<source commit> <source commit> &&
  cd .scratch/again-<source commit> &&
  scripts/package-submission.sh ./<slug> <slug> .scratch/submission-kit &&
  cut -c1-64 .scratch/submission-kit/submission/<slug>-<version>/SHA256SUMS |
  xargs -I{} git grep -c {} origin/<branch> -- <slug>/SUBMISSION.md
```

`<slug>` is the game id, which is also the name of the game's folder. The last command prints three lines that end in `:1` when each new hash stands in this sheet at the head of the branch; with a missing hash it prints fewer and ends with status 123. The script gives the same zips for the same commit when Node, Git and the program `zip` have the same settings and versions; Node 22.23.5 and 22.24.0 gave equal hashes on 26 December 2026. With other versions the lead packs all the same and compares. With a missing hash the lead compares the versions of the three programs with the row in the table first, and then plays the build and writes its new hashes into the table.

## The form

| Field | Status | Filled by | Value |
|---|---|---|---|
| Jam site | owner to confirm | owner | owner |
| Team name, as it shall appear in public | owner to confirm | owner | |
| Members of the team | owner to confirm | owner | owner |
| Name of the game | owner to confirm | team | |
| Description: the one sentence, how the theme is the rule, the number of players, the keys for player 1 and player 2, gamepads, touch | owner to confirm | team | |
| Theme | owner to confirm | team | |
| Languages, with the drafts labelled | owner to confirm | team | |
| Diversifiers, up to four (table below) | owner to confirm | owner | |
| Platforms | owner to confirm | team | Web browser |
| Tools | owner to confirm | team | |
| Tags | owner to confirm | team | |
| Cover picture, with its size in pixels | owner to confirm | owner picks from `captures/` | |
| Pictures of play, with their number and size | owner to confirm | owner picks from `captures/` | |
| Video | owner to confirm | owner, with the agreement of each person in it | |
| **Play link**, or a build to download | owner to confirm | team gives the link, owner enters it | |
| Source archive, optional | owner to confirm | owner decides, and uploads the source zip | |
| **Licence** | owner to confirm | owner | |
| Checkbox for AI use | owner to confirm | owner | |
| Statement of AI use (`ai-statement.md`), in the description where the form has no text field for it | owner to confirm | team drafts, owner approves | |
| Credits: people, libraries with licences, third-party items with source and licence | owner to confirm | team | |

**The play link** is the development preview of this version on the Dream Of a Quantum, the project's online playable demo site: `https://paperstrange.github.io/IndiaGames/development/<game-id>/<version>/`. `/jam-ship` prepares it, the lead merges it before the owner's site opens its uploads, and the page is read back and played before the link goes into the form.

**The diversifiers.** The jam announces its list in January 2027 (owner to confirm). The owner pastes the list here, and in the opening hour the game master marks which ones each pitch meets with no extra work. The owner chooses up to four for the finished game.

| Diversifier, in the jam's words | Pitch A | Pitch B | Pitch C | Met by the finished game, and where one sees it | Chosen by the owner |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |

## The texts, ready to copy

The team replaces every bracket and removes each sentence that is untrue for this game. "Idea, decisions and playing" in the credits names the owner only for what the owner did; the table in `ai-statement.md` holds the sentences for the other cases. The owner reads each text once and copies it into its field. The Japanese and Simplified Chinese descriptions go below the English one, each under a line that calls it a draft until a fluent person has read it.

**Name of the game**

> [Name]

**Description**

> [The one sentence.]
>
> "[The theme]" is the rule of the game: [what the players do, and how the theme decides it].
>
> For [two players at one keyboard, or two gamepads]. A round takes [75] seconds.
>
> Player 1: [W A S D] to move, [Space] to [act]. Player 2: [arrow keys] to move, [Enter] to [act]. Gamepad: [stick] to move, [button] to [act]. Touch: [left half for player 1, right half for player 2].
>
> Alone? [Choose "1 player" on the title screen. / Play both sides: Player 1 with your left hand, Player 2 with your right.]
>
> Languages: English, Japanese (draft), Simplified Chinese (draft). Press L on the title screen to change it.
>
> Play it in the browser at: [play link]. To run the download, unzip it and open `index.html` with a double click. The game plays in your browser and needs no internet.
>
> [Statement of AI use: the text "For the submission" of `ai-statement.md`, filled in. In a field of its own where the form has one.]

**Tools**

> Phaser, Tone.js, i18next, Vite, Claude Code

**Tags**

> [two players], [same keyboard], [versus or together], [genre], [theme], browser

**Credits**

> Idea, decisions and playing: [owner's name as it shall appear]. Code, with the pictures it draws and the sounds it plays, texts and translations: AI agents (Claude). [Name]: [picture or music], [licence]. Played before the upload by [number] people. Libraries: Phaser, Tone.js, i18next. Their licences stand in `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt`, beside the game.

**Licence**

> [The name of the licence and the line with year and owner, word for word as in the game's `LICENSE` file.]

The package of 2 January 2027 carries the stand-in "All rights reserved", because nothing of it is published; the owner's choice of 4 January is for the jam.

**Source**

> [The source zip of this sheet. / The source is available on request. / Left out.]

## One person alone at the play link

A voter from elsewhere or a juror at home opens the link without the owner beside them. The team tries it on the play link, in a browser that has never opened the game, with one pair of hands. Each line is ticked by an agent as automated demo QA, and once by the owner by hand.

- [ ] The title screen shows the name, how to start, and the language of the browser. L changes the language.
- [ ] One person starts a round within ten seconds: with "1 player" where the game offers it, or by pressing the keys of both players.
- [ ] One person sees the rule work: the act of one player against the other happens once, played with two hands.
- [ ] The round ends by itself on the result screen with the name of the game, and one key starts the next.
- [ ] The sound starts with the first key or tap.
- [ ] On a phone held upright the page asks to turn it. Held sideways, the round starts by touch.
- [ ] A game that needs two people says so in the first two lines of the description and in the first picture of play, which shows both players.
- [ ] The first picture and the video show the decisive act, for a person who never presses a key.

## Before the upload

- [ ] The owner has read the licence terms on the jam's policies page, the licence field of the form and the page of the owner's site, and the chosen licence agrees with all three ([`REHEARSAL-3.md`](../REHEARSAL-3.md), "The licence line").
- [ ] The licence stands in the same words in the form, on this sheet, in the game's `LICENSE` file and in "Credits and tools" of `DESIGN.md`.
- [ ] `third-party-notices.txt` stands at the top of the build and at the play link. Together with the two licence files beside it, it names each open-source part with its licence and lists the sources for which Phaser states none. Vite writes it from the packages in the bundle. `phaser-parts-licenses.txt` covers the code inside Phaser's own file, and `vite-LICENSE.txt` covers the code that Vite adds.
- [ ] Every drawing and recording that a person made for the game has its line in "Credits" of the game's `README.md`: the name of the file, what it shows or says, who made it, with what, and the licence they gave, written after `licence:`. The unit tests stop on a file of `src/assets/` without a line, and on a line without a licence.
- [ ] Every other third-party item (picture, sound, font, text) has a source and a licence in "Credits and tools" of `DESIGN.md`.
- [ ] The play link shows the version on this sheet, a full round has been played there, and the list "One person alone at the play link" is ticked.
- [ ] No bracket is left in the texts.
- [ ] The owner's remarks and the words of visitors stand in no file of the source zip, comments in the code included. The script leaves out `DESIGN.md`, `WAVES.md` and the other working records; the team reads the list of the remaining files once.
- [ ] "Credits" of the form and "Credits" of the game's `README.md` name the same drawings, recordings and third-party items, each with its maker or source and its licence. `README.md` travels in the source zip, and `DESIGN.md` stays out of it.
- [ ] The statement of AI use matches what was done.
- [ ] The names of people appear only as those people agreed.

## After the upload, by the owner

| Check in a browser that has never opened the game | Result |
|---|---|
| The page of the submission opens, and its play link starts the game | |
| A full round and a restart, with sound | |
| Title, pictures and text are the ones of this sheet | |
| Each downloaded zip has the SHA-256 above | |
| Address of the submission | owner |
| Time of the upload | owner |

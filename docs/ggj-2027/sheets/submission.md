# Submission sheet

Template. For each game, `release-integrator` copies it into the submission folder and fills the parts marked "team". The owner fills the parts marked "owner", uploads and submits.

globalgamejam.org refuses automated requests, so no agent has seen the jam's form. The fields below come from descriptions of the form on other pages (22 December 2026). Each one is marked **owner to confirm**: whether the field exists, its name, its limits and whether it is required.

## The build

| Item | Filled by | Value |
|---|---|---|
| Game id and version | team | |
| Source commit | team | |
| Build zip, size and SHA-256 | team | |
| Source zip, size and SHA-256 | team | |
| The unzipped build was played by | team, and owner by hand | |
| Languages, and which are unreviewed drafts | team | |

## The form

| Field | Status | Filled by | Value |
|---|---|---|---|
| Jam site | owner to confirm | owner | The Dream Of a Quantum. This repository uses that name; the owner enters the site's name in the form. |
| Team name and members, as they shall appear in public | owner to confirm | owner | |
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

**The play link** is the development preview of this version: `https://paperstrange.github.io/IndiaGames/development/<game-id>/<version>/`. `/jam-ship` prepares it, the owner merges it before the Dream Of a Quantum opens its uploads, and the page is read back and played before the link goes into the form.

**The diversifiers.** The jam announces its list in January 2027 (owner to confirm). The owner pastes the list here, and in the opening hour the game master marks which ones each pitch meets with no extra work. The owner chooses up to four for the finished game.

| Diversifier, in the jam's words | Pitch A | Pitch B | Pitch C | Met by the finished game, and where one sees it | Chosen by the owner |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |

**How to start the download**, text for the description when a build is uploaded:

> Play it in the browser at: [play link]. To run the download, unzip it, open a terminal in the folder that holds `index.html`, run `python3 -m http.server 8200 --bind 127.0.0.1` (on Windows `py -m http.server 8200 --bind 127.0.0.1`), and open http://127.0.0.1:8200/ in a browser. Python 3 is needed.

## Before the upload

- [ ] The licence stands in the same words in the form, on this sheet, in the game's `LICENSE` file and in "Credits and tools" of `DESIGN.md`.
- [ ] `third-party-notices.txt` stands at the top of the build and at the play link. Together with the two licence files beside it, it names each open-source part with its licence. Vite writes it from the packages in the bundle; the two licence files belong to eventemitter3, which is inside Phaser's own file, and to the preload code of Vite.
- [ ] Every other third-party item (picture, sound, font, text) has a source and a licence in "Credits and tools" of `DESIGN.md`.
- [ ] The play link shows the version on this sheet, and a full round has been played there.
- [ ] The statement of AI use matches what was done.
- [ ] The names of people appear only as those people agreed.

## After the upload, by the owner

| Check in a browser that has never opened the game | Result |
|---|---|
| The page of the submission opens, and its play link starts the game | |
| A full round and a restart, with sound | |
| Title, pictures and text are the ones of this sheet | |
| Each downloaded zip has the SHA-256 above | |
| Address of the page, and the time of the upload | |

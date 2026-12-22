# Submission sheet

Template. For each game, `release-integrator` copies it into the submission folder and fills the parts marked "team". The owner fills the parts marked "owner", uploads and submits.

globalgamejam.org refuses automated requests, so no agent has seen the jam's form. Every field below that belongs to the form is marked **owner to confirm**: whether the field exists, its name, its limits and whether it is required.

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
| Jam site | owner to confirm | owner | |
| Team name and members, as they shall appear in public | owner to confirm | owner | |
| Title | owner to confirm | team | |
| The one sentence | owner to confirm | team | |
| Description, with how the theme is the rule | owner to confirm | team | |
| How to play: keys for player 1 and player 2, gamepads, touch | owner to confirm | team | |
| How to start the download (text below) | owner to confirm | team | |
| Number of players | owner to confirm | team | |
| Diversifiers, up to four | owner to confirm | owner | |
| Technology and platforms | owner to confirm | team | |
| Cover picture, with its size in pixels | owner to confirm | owner picks from `captures/` | |
| Pictures of play, with their number and size | owner to confirm | owner picks from `captures/` | |
| Video | owner to confirm | owner, with the agreement of each person in it | |
| Playable build | owner to confirm | owner uploads the build zip | |
| Source archive | owner to confirm | owner uploads the source zip | |
| Link to a page where the game plays in the browser | owner to confirm | owner | |
| **Licence** | owner to confirm | owner | |
| Statement of AI use (`ai-statement.md`) | owner to confirm | team drafts, owner approves | |
| Credits: people, libraries with licences, third-party items with source and licence | owner to confirm | team | |

**How to start the download**, text for the description:

> [Play it in the browser on this page, or at: address of the page, filled in by the owner.] To run the download, unzip it, open a terminal in the folder that holds `index.html`, run `python3 -m http.server 8200 --bind 127.0.0.1` (on Windows `py -m http.server 8200 --bind 127.0.0.1`), and open http://127.0.0.1:8200/ in a browser. Python 3 is needed.

## Before the upload

- [ ] The licence stands in the same words in the form, on this sheet, in the game's `LICENSE` file and in "Credits and tools" of `DESIGN.md`.
- [ ] Every third-party item has a source and a licence.
- [ ] The statement of AI use matches what was done.
- [ ] The names of people appear only as those people agreed.

## After the upload, by the owner

| Check in a browser that has never opened the game | Result |
|---|---|
| The page opens and the game starts | |
| A full round and a restart, with sound | |
| Title, pictures and text are the ones of this sheet | |
| The downloaded zip has the SHA-256 above | |
| Address of the page, and the time of the upload | |

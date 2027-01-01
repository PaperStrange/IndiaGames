# Record of origin

Who built each game of this project, with which tools, and which files came from a generator. State of 28 December 2026.

**Status of the wording:** the owner approved the statements below on 28 December 2026. The words on the Muse app in them follow the owner's answer of the same day.

**At rest:** since 1 January 2027 Small Hours, Keeper's Frame, The Thirteenth Bell and Tom's Notebook rest at the owner's decision, and the site gives no link to play them. The word "public version" in the table names the last published one. Its files stay in this repository byte for byte.

Evidence class: records, commits and files of this repository, read by an agent, and the owner's word where a sentence says so. No person has confirmed the parts that the section "What the records leave open" names. "Generator" means a tool that makes a picture, a sound or a model from a description. Drawings and sounds that program code produces are named as such.

## The games

| Game | Who built it | Tools | Files from a generator |
|---|---|---|---|
| **Small Hours**, public version [0.4.0](../../development/small-hours/0.4.0/) | An earlier agent wrote the [research of 4 October](https://github.com/PaperStrange/IndiaGames/commit/a6b3f3b) and later play records [1]. Codex agents built the game from [5 October](https://github.com/PaperStrange/IndiaGames/commit/c13b053) to 3 December. Claude agents made version 0.4.0. | Pictures: SVG and CSS in the program code. Sounds: Tone.js. | None |
| **Keeper's Frame** (Vivid), public version [0.4.0](../../development/keepers-frame/0.4.0/) | An earlier agent wrote the [research of 4 October](https://github.com/PaperStrange/IndiaGames/commit/e0df14f) and later play records and reviews [1]. Codex agents built the game from [5 October](https://github.com/PaperStrange/IndiaGames/commit/424d8a9) to 3 December. Claude agents made version 0.4.0. | Pictures: SVG written as code. Two 3D models: a [Python script](https://github.com/PaperStrange/IndiaGames/blob/e23ca570cabd45db3df5ae13aaa86516026b19d3/vivid-2.5d-photo-game/play/art/build_models.py) that runs in Blender 4.3.2. Display: three.js. Sounds: Tone.js. Build: Vite. | None |
| **The Thirteenth Bell**, public version [0.5.0](../../development/thirteenth-bell/0.5.0/) | The first version was made with the Muse app, by the owner's word [2]. An earlier agent put it into this repository on [3 October](https://github.com/PaperStrange/IndiaGames/commit/369f0da) and wrote later play records [1]. Codex agents developed the game from [5 October](https://github.com/PaperStrange/IndiaGames/commit/7319216) to 3 December. Claude agents made version 0.5.0. All 92 story texts of the first version that have 40 characters or more stand word for word in 0.5.0. | Pictures: SVG and CSS written as code. Sounds: Tone.js. | None in the public versions 0.3.0 to 0.5.0. The first version had a generated town map, listed below. |
| **Tom's Notebook** (The Margin Garden), public version [0.3.1](../../development/toms-notebook/0.3.1/) | Codex agents built the game from [14 November](https://github.com/PaperStrange/IndiaGames/commit/5ef5ab4) to 3 December. Claude agents made versions 0.3.0 and 0.3.1. | Pictures: SVG and canvas drawings in the program code, and a tab icon in SVG. Lettering: the typeface Caveat. Sounds: Tone.js. Build: TypeScript and Vite. | None in 0.3.1. Two pictures in versions 0.1.0 to 0.3.0, listed below. |
| **Briar & Barter**, a private prototype; this site shows an [overview](../../projects/shopkeeper-wilderness-rpg/) with one picture of the game | Codex agents, on [3 December](https://github.com/PaperStrange/IndiaGames/commit/4a248f2). | Pictures: [SVG written as code](https://github.com/PaperStrange/IndiaGames/blob/f563311e99be5dacaefc8d8dcaf5a9b8deb37caf/shopkeeper-wilderness-rpg/docs/ART-DIRECTION.md). Sounds: oscillators of the browser. | None |
| **With Interest**, a rehearsal game on the branch `with-interest`; this site holds no build of it | Claude agents, from [14 December](https://github.com/PaperStrange/IndiaGames/commit/935114f), starting from this project's own [game starter](../../templates/game-starter/). | Phaser, Tone.js, i18next, Vite | [None](https://github.com/PaperStrange/IndiaGames/blob/67a2d296977e6300ad359f8e1b7d3d26142f5424/with-interest/DESIGN.md) |
| **Nine practice games** on branches named `checkpoint/…`; this site holds no build of them: Same Potato, Lovely Neighbours, Bless You!, Get Off My Line!, Who Put Me in Reverse?, Half of Your Teapot, No Bread, Sorry, Yours, I Think, and Get Off My Lawn | Claude agents, 22 to 27 December, each starting from the game starter. | Phaser, Tone.js, i18next, Vite | Their folders hold no picture, sound, font or model file. |

[1] These commits, from 3 October to 25 November, carry the author name "Harry". In the files that came with The Thirteenth Bell, [one report](https://github.com/PaperStrange/IndiaGames/blob/9e87e1299eb0e198e573dc6abe67213244133e62/docs/comparable-games-evidence-report.md) names its author as a "research subagent for Harry (parent agent)". The files show that this agent worked in an environment called "hatch": the [work note of 24 September 2026](https://github.com/PaperStrange/IndiaGames/blob/9e87e1299eb0e198e573dc6abe67213244133e62/docs/work-package-readme.md) names "the Hatch app", and a [report of October](https://github.com/PaperStrange/IndiaGames/blob/9e87e1299eb0e198e573dc6abe67213244133e62/docs/gamejam/competitor-plays-2026-10-28/evidence/competitors/rollback/replay-2026-10-28/REPORT.md) gives paths under `/home/hatch/`. Another [report of October](https://github.com/PaperStrange/IndiaGames/blob/a41c0b1221fe8c30934fccea9e63d277d86ba2a6/docs/gamejam/competitor-plays-2026-10-28/evidence/competitors/skribbl-io/replay-2026-10-28/REPORT.md) quotes a message of that environment to the agent that begins with "muse:" and names "Muse settings".

[2] The owner's answer of 28 December 2026: "the first version of thirteenth Bell is made by muse APP".

**How the builders are known.** Codex: [`CLAUDE.md`](../../CLAUDE.md) and the [takeover record of 4 December](../handover/takeover-2026-12-04.md) say that a Codex agent team worked on the five games until 3 December 2026, and the [task cards](../../data/tasks.json) name Codex agents in several roles. The commits of that time carry the author name "Sakura" and no name of a tool. Claude: the commits on the games after that day name it.

**What the owner decided.** The owner picked the look of each public version from three that the agents proposed for each game ([18 December](../polish-sprint-2026-12-16/LOOK.md)). In The Thirteenth Bell the picked look belongs to the mode Contrast, and the mode Original keeps its earlier look. The owner also kept all 52 repairs and changes that the agents proposed for these versions ([20 December](../polish-sprint-2026-12-16/CARDS.md)). One of them, KF-49, is still open, and KF-48 is done in part.

**Work of other people in the games.** The typeface Caveat (The Caveat Project Authors, SIL Open Font License 1.1). The program libraries Tone.js, three.js, Phaser, i18next, i18next-browser-languagedetector and Vite, each under the MIT licence. Tone.js brings further libraries with it: standardized-audio-context, automation-events and @babel/runtime under the MIT licence, and tslib under the licence 0BSD.

## Files from a generator

| File | What it is | Where it is | Where it is absent |
|---|---|---|---|
| `materials/vellum-alpha-02.webp` | A paper surface, made after a brief of 8 September 2026 for an image generator ([catalog](../ui-art-2026-12-03/catalog.json), `notebook-vellum-alpha-02`) | Tom's Notebook 0.1.0, 0.2.0, 0.2.1 and 0.3.0 | Tom's Notebook 0.3.1 |
| `materials/leather-alpha-02.webp` | A leather surface, made after the same brief ([catalog](../ui-art-2026-12-03/catalog.json), `notebook-leather-alpha-02`) | Tom's Notebook 0.1.0, 0.2.0, 0.2.1 and 0.3.0 | Tom's Notebook 0.3.1 |
| `town-map.webp` (SHA-256 `7a45fe2d…3eead45`) | The first town map of The Thirteenth Bell. The file marks itself as made by a trained model: its metadata holds the entry `DigitalSourceType` with the value `trainedAlgorithmicMedia`. A [review of 3 October](https://github.com/PaperStrange/IndiaGames/blob/9e87e1299eb0e198e573dc6abe67213244133e62/notes/review-adversarial-2026-10-03.md) by an agent also calls it "the AI-generated town map". | The branch `the-thirteenth-bell`; the version 0.1.0 on the branch `master`; this site as [`assets/hub/bell-town-map.webp`](../../assets/hub/bell-town-map.webp), an archived picture that the owner keeps to be seen. The site's front page showed it from 4 November to 2 December 2026. | The Thirteenth Bell 0.3.0, 0.3.1, 0.4.0 and 0.5.0, whose maps are SVG written as code |

![The first town map of The Thirteenth Bell, a picture from an image generator](../../assets/hub/bell-town-map.webp)

*Archived: the first town map of The Thirteenth Bell, from its first version. The picture comes from an image generator.*

**Screenshots that show a generated picture.** [`assets/hub/toms-notebook-opening.jpg`](../../assets/hub/toms-notebook-opening.jpg) is a capture of Tom's Notebook 0.1.0, whose pages are drawn with the generated paper surface. The front page used it from 14 November to 2 December 2026. Captures of the front page and of these versions under `docs/` can show the generated pictures too. Apart from the town map, the other pictures of games in `assets/hub/`, `design-studies/` and `projects/` are screenshots of the games and of the design studies.

**Design studies and icons.** The boards under `design-studies/` and the icon `assets/hub/favicon.svg` are SVG, CSS and program code.

**Sounds.** The games hold no sound file. Program code plays every sound.

**While a person plays.** No public version asks an AI service for anything. The program code of the four current versions loads files of the game itself and no other address.

## What the records leave open

- Whether a person wrote part of the first version of The Thirteenth Bell.
- Which image generator made the three pictures above.
- Where the cover and the three pictures inside a [design plan](https://github.com/PaperStrange/IndiaGames/blob/9e87e1299eb0e198e573dc6abe67213244133e62/docs/design-plan/time-loop-game-design-plan.pdf) come from. It is a PDF that came with the first version of The Thirteenth Bell and lies on that game's branch. No game and no page of this site shows it.
- Whether the shapes of the icons in Small Hours were drawn for the game or adapted from elsewhere. Their file has begun with the words "Small authored vectors" since 5 October 2026. The [catalog](../ui-art-2026-12-03/catalog.json) (`small-hours-icons`) finds no statement of origin, and no other record confirms those words.

## The statements

Each statement is written for the versions it names. A new version is checked against this record before a statement is used for it.

### Tom's Notebook, from version 0.3.1

> AI agents made this game: Codex in November and early December 2026, and Claude since then. They wrote the program code, the texts in English and their translations into Japanese and Simplified Chinese. The code draws the pictures and plays the sounds. Nothing is generated by AI while you play.
>
> The owner of the project chose the look from three that the agents proposed. This version contains no picture from an image generator. The versions 0.1.0 to 0.3.0 contain two.
>
> The typeface is Caveat by the Caveat Project Authors. The sounds use the program library Tone.js. No fluent reader has checked the Japanese and the Chinese yet.

### A line for the public demo site

> AI agents made these four games: Codex until 3 December 2026, and Claude since then. The first version of The Thirteenth Bell, with most of its story, came from an earlier AI agent and was made with the Muse app. Our records do not say whether a person wrote part of it. The agents wrote the code, the texts and the translations. The pictures, the 3D models and the sounds come from that code. Nothing is generated by AI while you play.
>
> The current versions contain no picture from an image generator. Earlier ones did: two pictures in Tom's Notebook and the first town map of The Thirteenth Bell. How each game was made

On the front page, the words "How each game was made" link to `docs/origin/README.md`.

### Short forms

For a field with little space. For the current versions of Small Hours, Keeper's Frame and Tom's Notebook:

> Made with AI agents (Codex and Claude). They wrote the code, the texts and the translations, and that code makes the pictures and the sounds. Nothing is generated by AI while you play.

For the current version of The Thirteenth Bell:

> Made with AI agents: an earlier one with the Muse app for the first version and most of the story, then Codex and Claude. They wrote the code, the texts and the translations, and that code makes the pictures and the sounds. Our records do not say whether a person wrote part of the first version. Nothing is generated by AI while you play.

## Keeping the record true

A new version of a game gets its row here in the same pull request, and every new picture, sound, font and model file is named with its origin. A file that changed after the [catalog](../ui-art-2026-12-03/catalog.json) of 3 December 2026 is checked on its own. The statement for the game of the jam is a separate sheet: [`ai-statement.md`](../ggj-2027/sheets/ai-statement.md).

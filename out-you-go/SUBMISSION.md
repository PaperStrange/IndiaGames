# Submission sheet: Out You Go!

The sheet of the last package of Practice 6, a run of a 48-hour jam without people. Nothing is uploaded and nothing is published. Fields marked "owner to confirm" wait for the jam's form, which no agent has seen.

## The build

| Item | Value |
|---|---|
| Game id and version | `out-you-go` 0.3.0 |
| Source commit | `1390f0006887f0d3b2961a62f45152de01a58366` |
| Build zip, size and SHA-256 | `out-you-go-0.3.0-build.zip`, 473,060 bytes, `a22f71d2fabef4e5fb13df624042c76f2e26ccb9f3971bfd4ba2f8af87f0cad5` |
| Source zip, size and SHA-256 | `out-you-go-0.3.0-source.zip`, 610,866 bytes, `ab78b5081d72d6b559cd2ca347c52077edcce1f70a6b0fd22dcc4629fef7b81d` |
| Build manifest, SHA-256 | `60697fc6cad39ea297a14849d845a73618877276311c897c032b21dac8643eae`, also in git as `docs/games/out-you-go/builds/0.3.0.json` |
| Versions that made the zips | Node v22.24.0; git 2.43.0; Zip 3.0 (July 5th 2008) |
| The unzipped build was played by | a script with the keys of both players, one whole round and its result (automated demo QA). By a person: open |
| Languages | English; Japanese and Simplified Chinese are drafts that no fluent person has read |
| Attached to the lead's chat: both zips, `SHA256SUMS`, `captures/` and `round.mp4` | done by the team. Saved on the laptop: open, it needs the owner |

## The version of the evening

| Item | Value |
|---|---|
| Version and source commit | 0.2.0, `947c29aebf66a3d02b8730275eef019f931567d9` |
| Build zip, size and SHA-256 | `out-you-go-0.2.0-build.zip`, 473,010 bytes, `12e9f95db5d071c07ec8e084bc2aebd4ca01d1db34df6beeae8f7ea20bc57750` |
| Source zip, size and SHA-256 | `out-you-go-0.2.0-source.zip`, 610,219 bytes, `01d6399c4d1f08383c14be904fdc3203346e755dc7f07e1dda6fada7610e2b5a` |
| Build manifest, SHA-256 | `0e7454b2b8f1ad3bc9509c9aa32dcf21683336cfadd1595741a63cb4512338c3`, also in git as `docs/games/out-you-go/builds/0.2.0.json` |

It is the entry when the last package fails a check.

## The same package again

From the repository root. The packing runs the full check of the game.

```sh
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"
git fetch origin checkpoint/practice-run-out-you-go-2026-12-29
git worktree add --detach .scratch/again-1390f000 1390f0006887f0d3b2961a62f45152de01a58366 &&
  cd .scratch/again-1390f000 &&
  scripts/package-submission.sh ./out-you-go out-you-go .scratch/submission-kit &&
  cut -c1-64 .scratch/submission-kit/submission/out-you-go-0.3.0/SHA256SUMS |
  xargs -I{} git grep -c {} origin/checkpoint/practice-run-out-you-go-2026-12-29 -- out-you-go/SUBMISSION.md
```

Three lines that end in `:1` mean that the new zips and the manifest equal the ones of this sheet. For the version of the evening the same block runs with its commit and its version.

## The form

| Field | Status | Value |
|---|---|---|
| Jam site, team name, members | owner to confirm | owner |
| Name of the game | owner to confirm | Out You Go! |
| Description, tools, tags, credits, statement of AI use | owner to confirm | the texts below |
| Theme | owner to confirm | What home means to you |
| Languages | owner to confirm | English, Japanese (draft), Simplified Chinese (draft) |
| Diversifiers, up to four | owner to confirm | open: the jam announces its list in January 2027 |
| Platforms | owner to confirm | Web browser |
| Cover picture and pictures of play | owner to confirm | the owner picks from `captures/`; the first picture of play shows both players |
| Video | owner to confirm | `round.mp4` shows one whole round without a person in it |
| Play link | owner to confirm | none: nothing is published in this run |
| Source archive, optional | owner to confirm | the source zip of this sheet; the owner decides |
| Licence | owner to confirm | stand-in: "Copyright (c) 2027 PaperStrange. All rights reserved." The owner has chosen no licence yet |
| Checkbox for AI use | owner to confirm | yes |

## The texts, ready to copy

**Name of the game**

> Out You Go!

**Description**

> One warm cabin, two people in their underpants: throw the other one through the wall, and they come back in through the hole they made.
>
> "What home means to you" is the rule of the game: home is the one warm room in the snow, and only the player who is alone inside gets warm. Both want it, and each throw opens another way back in.
>
> For two players at one keyboard, two gamepads or one touch screen. A round takes 60 seconds, and the last 10 seconds count double.
>
> Player 1: W A S D to move, hold Space until your face is red and let go to throw. Player 2: arrow keys to move, hold Enter and let go. Gamepad: stick to move, A or × to hold and let go. Touch: left half for player 1, right half for player 2; one finger steers, a second one holds.
>
> When both charge at each other, the longer hold wins. In the snow, press fast to dig yourself out.
>
> Alone? Play both sides: Player 1 with your left hand, Player 2 with your right.
>
> Languages: English, Japanese (draft), Simplified Chinese (draft). Press L on the title screen to change it.
>
> To run the download, unzip it and open `index.html` with a double click. The game plays in your browser and needs no internet.

**The Japanese draft of the first line and the goal** (no fluent person has read it)

> たたき出せ！ 中でひとりになって暖まれ！ ぬくもりが多いほうの勝ち。

**The Simplified Chinese draft of the first line and the goal** (no fluent person has read it)

> 给我出去！独自待在里面取暖！暖意多的一方获胜。

**Tools**

> Phaser, Tone.js, i18next, Vite, Claude Code

**Tags**

> two players, same keyboard, versus, party, home, snow, browser

**Credits**

> Idea, code, with the pictures it draws and the sounds it plays, texts and translations: AI agents (Claude). Published by PaperStrange (owner to confirm the name). No person has played the game before this package. Libraries: Phaser, Tone.js, i18next. Their licences stand in `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt`, beside the game.

**Statement of AI use**

> This game was made by AI agents (Claude, through Claude Code), working for one person. The agents proposed the idea and chose it. The agents chose the look. The owner has not played the game yet.
>
> The agents wrote the program code, the on-screen texts in English and their translations into Japanese and Simplified Chinese. The code draws the pictures and plays the sounds. Nothing is generated by AI while you play. The game contains no picture file and no audio file, and no picture or music generator was used.
>
> Before the practice run we had our own general game starter, first committed on 4 December 2026 and last changed on 27 December 2026: a title screen and a result screen, keyboard, gamepad and touch controls, the switch between languages, synthesized instruments, sound effects and music, visual effects, general looks with colours and typefaces, a small sample game and its tests. In the practice run of 29 December 2026 we made the rule of this game, its texts, its stitched look with the figures and the cabin, and its own sounds. The menus, the controls, the language switch and the instruments come from the starter.
>
> No person outside the team has played the game yet.
>
> Made with Phaser, Tone.js, i18next and Vite. No third-party pictures, sounds or fonts.

## The steps of the last day

| Step after the last change | State |
|---|---|
| The full check on the frozen commit | done: it runs inside the packing and passed for both versions |
| Both zips, the manifest and three SHA-256 values | done, in the tables above |
| The unzipped build played one whole round | done by a script; by a person: open |
| `index.html` of the build zip opened with the network off | done for both versions: the title after 0.6 and 0.7 s, no error, no request to a server |
| Pictures of play, cover and `round.mp4` | done; the choice among them needs the owner |
| The same package made again by another agent in a fresh checkout | done for 0.2.0: all three hashes are equal |
| Play link read back | needs a publication, which this run excludes. In its place the built folder was served from the same sub-path on this machine: the same bytes, a whole round and a restart, no error (`docs/ggj-2027/practice-6-2026-12-29/reports/served-folder.mjs`) |
| Texts of the form | done, above; the owner reads them aloud |
| Choice of the licence | needs the owner |
| Upload, and the uploaded build played in a clean browser | needs the owner and the jam's page |
| Both zips saved on the laptop | needs the owner |
| The booth, the large screen, a visitor who starts alone (gate 6) | needs people |
| The demo, its spoken sentence and the two questions of gate 5 | needs people |

## One person alone at the play link

Tried on the served folder, with one pair of hands. Automated demo QA; the owner ticks each line once by hand.

| Line | Result |
|---|---|
| The title shows the name, how to start, and the language of the browser; L changes the language | yes, with a browser in English, Japanese and Chinese |
| One person starts a round within ten seconds | yes, 0.4 s after the first key, with the keys of both players |
| One person sees the rule work | yes: a script with the keys of both players reached 17 throws in the round. With two hands of one person: open |
| The round ends by itself on the result with the name of the game, and one key starts the next | yes |
| The sound starts with the first key or tap | the sound suite measures it in the full check; an ear has to judge it |
| A phone held upright asks to be turned; held sideways the round starts by touch | sideways: yes, by one tap on each half. upright the page shows "Turn your device sideways to play" (read by the browser suite of the full check) |
| The description says in its first lines that two people are needed, and the first picture of play shows both | yes, "two people" stands in the first line; the picture is the owner's choice |
| The first picture and the video show the decisive act | the video does; the 22 pictures come from random keys, so the owner checks the picture |

# Submission sheet: Yours, I Think

Practice package of 27 December 2026. Nothing is uploaded and there is no play link. Agents alone have played this version (automated demo QA). The idea, the look and the words were chosen by agents or by answers written into the brief of the practice day before it began. The owner decided nothing in this game and has not played it.

Copy of `docs/ggj-2027/sheets/submission.md`. The parts marked "owner" stay for the owner. The repository is public, so four fields keep the word "owner" in every committed copy: the jam site, the members of the team, the address of the submission and the time of the upload. No other line of the sheet names the site, its place or its hours.

globalgamejam.org refuses automated requests, so no agent has seen the jam's form. The fields below come from descriptions of the form on other pages (22 December 2026). Each one is marked **owner to confirm**: whether the field exists, its name, its limits and whether it is required.

## The build

| Item | Filled by | Value |
|---|---|---|
| Game id and version | team | `yours-i-think` 0.1.0 |
| Source commit | team | `17c4d8514f71e34bf1c83a8886c154afe42ec606`, on branch `checkpoint/practice-run-no-bread-sorry-2026-12-27` |
| Build zip, size and SHA-256 | team | `yours-i-think-0.1.0-build.zip`, 459,533 bytes, `15c20e03497525b0b3a66ff75c5ddec8d28dc9ab3d8904364847c2711d5b6ace` |
| Source zip, size and SHA-256 | team | `yours-i-think-0.1.0-source.zip`, 560,956 bytes, `a956539939f33316d9a9a66b860e21bb08c0f9c7d29fadf0b7b08ffbfabf4b6d` |
| Build manifest, size and SHA-256 | team | `yours-i-think-0.1.0.json`, 776 bytes, `abf2e9a706ccd688d51a1a17d645741c13b688f15b23709d874df43096df3d5e` |
| Full check | team | Passed on 27 December 2026, inside the packing |
| The unzipped build was played by | team, and owner by hand | A script, one full round for the pictures on 27 December 2026 (automated demo QA). By the owner by hand: |
| Languages, and which are unreviewed drafts | team | English; Japanese (draft); Simplified Chinese (draft) |
| Pictures and recording | team | `captures/`: 26 pictures of 1920 x 1080 pixels, `cover.png` of 1260 x 1000 pixels, `captures.json` with the origin of each picture. `round.mp4`: 82 seconds, 1280 x 720 pixels, with sound |
| Sent to the owner, and saved by the owner on the laptop: both zips, `SHA256SUMS`, `captures/` and `round.mp4` | team, then owner | Nothing was sent: this is a practice package |

**A second copy.** The machine of the lead's session can disappear with every file that is in no other place. The files of this package lie on that machine alone. This sheet holds what is needed to make the zips again.

**The same package again.** When the zips are lost, the lead makes them again from the source commit in the table with the block below, from the repository root. The packing runs the full check, so the machine needs the Chromium of Playwright ("Running things here" in `CLAUDE.md`).

```sh
mkdir -p .scratch/browser-files && export TMPDIR="$PWD/.scratch/browser-files"
git fetch origin checkpoint/practice-run-no-bread-sorry-2026-12-27
git worktree add --detach .scratch/again-17c4d85 17c4d8514f71e34bf1c83a8886c154afe42ec606 &&
  cd .scratch/again-17c4d85 &&
  scripts/package-submission.sh ./yours-i-think yours-i-think .scratch/submission-kit &&
  cut -c1-64 .scratch/submission-kit/submission/yours-i-think-0.1.0/SHA256SUMS |
  xargs -I{} git grep -c {} origin/checkpoint/practice-run-no-bread-sorry-2026-12-27 -- yours-i-think/SUBMISSION.md
```

The package is made in this checkout of its own, so the branch can move on; after the packing, `npm ci` in the game folder of that checkout is needed before `scripts/capture-play.mjs` runs.

The last command prints three lines that end in `:1` when each new hash stands in this sheet at the head of the branch; with a missing hash it prints fewer and ends with status 123. The script gives the same zips for the same commit when Node, Git and the program `zip` have the same settings and versions. The machine of this package has Node 22.24.0, Git 2.43.0 and Zip 3.0. With a missing hash the lead looks at the versions of the three programs first, and then plays the build and writes its new hashes into the table.

## The form

| Field | Status | Filled by | Value |
|---|---|---|---|
| Jam site | owner to confirm | owner | owner |
| Team name, as it shall appear in public | owner to confirm | owner | |
| Members of the team | owner to confirm | owner | owner |
| Name of the game | owner to confirm | team | Yours, I Think |
| Description: the one sentence, how the theme is the rule, the number of players, the keys for player 1 and player 2, gamepads, touch | owner to confirm | team | "Description" below |
| Theme | owner to confirm | team | Extinction, a past theme of the jam, used for the practice day |
| Languages, with the drafts labelled | owner to confirm | team | English; Japanese (draft); Simplified Chinese (draft) |
| Diversifiers, up to four (table below) | owner to confirm | owner | |
| Platforms | owner to confirm | team | Web browser |
| Tools | owner to confirm | team | "Tools" below |
| Tags | owner to confirm | team | "Tags" below |
| Cover picture, with its size in pixels | owner to confirm | owner picks from `captures/` | |
| Pictures of play, with their number and size | owner to confirm | owner picks from `captures/` | |
| Video | owner to confirm | owner, with the agreement of each person in it | |
| **Play link**, or a build to download | owner to confirm | team gives the link, owner enters it | None: nothing of this practice package is published |
| Source archive, optional | owner to confirm | owner decides, and uploads the source zip | |
| **Licence** | owner to confirm | owner | |
| Checkbox for AI use | owner to confirm | owner | |
| Statement of AI use, in the description where the form has no text field for it | owner to confirm | team drafts, owner approves | "Statement of AI use" below. Approved by the owner: |
| Credits: people, libraries with licences, third-party items with source and licence | owner to confirm | team | "Credits" below |

**The diversifiers.** The jam announces its list in January 2027 (owner to confirm), so the practice day had none. The owner chooses up to four for a finished game.

| Diversifier, in the jam's words | Pitch A | Pitch B | Pitch C | Met by the finished game, and where one sees it | Chosen by the owner |
|---|---|---|---|---|---|
| | | | | | |

## The texts, ready to copy

The owner reads each text once and copies it into its field. Where the form has a field of its own for AI use, the last paragraph of each description moves there.

**Name of the game**

> Yours, I Think

**Description**

> A game for two people at one device: a giant rock is falling on your dinosaur, so slap your friend with your tail and it falls on them.
>
> "Extinction" is the rule of the game: every 6 seconds a rock lands on the player who has the shadow, everything under it is gone, and the nest goes on only with its next egg. A slap that hits passes the shadow to the other player. Each nest starts with 14 eggs. A rock takes 1 egg, the twelfth and last one takes 3, and a player who stands close to the shadow loses as many. Most eggs left wins. Same number? Draw!
>
> For two players at one keyboard, one touch screen or two gamepads. A round takes 72 seconds.
>
> Player 1: W A S D to move, Space to slap. Player 2: arrow keys to move, Enter to slap. Gamepad: left stick to move, button A to slap. Touch: left half for player 1, right half for player 2; hold a finger to move, tap quickly to slap. Both players press their slap key, or tap their half, to start.
>
> Alone? Play both sides: Player 1 with your left hand, Player 2 with your right.
>
> Languages: English, Japanese (draft), Simplified Chinese (draft). Press L on the title screen to change it.
>
> To run the download, unzip it and open `index.html` with a double click. The game plays in your browser and needs no internet.
>
> Made by AI agents (Claude). They proposed the idea and chose it, and they wrote the code, the texts and the translations. That code draws the pictures and plays the sounds. Nothing is generated by AI while you play. The owner has not played the game yet. No person outside the team has played the game yet.

日本語（下書き。日本語に堪能な人の確認はまだです）

> たぶん、きみの（Yours, I Think）
>
> 1台で遊ぶ2人用ゲームです。あなたの恐竜の上に巨大な岩が落ちてきます。しっぽで友だちをたたけば、岩は友だちの上に落ちます。
>
> テーマ「Extinction（絶滅）」がそのままルールです。6秒ごとに、影を持っているプレイヤーの上に岩が落ちます。岩の下のものはすべて消え、巣は次のたまごでしか続きません。しっぽが当たると、影は相手に移ります。たまごは1人14個。岩1つで1個、最後の12個目の岩では3個なくなり、影の近くにいるプレイヤーも同じ数を失います。たまごが多く残ったほうの勝ち。同じ数なら引き分けです。
>
> 1台のキーボード、1台のタッチ画面、または2つのゲームパッドで、2人で遊びます。1ラウンドは72秒です。
>
> プレイヤー1：W A S D で移動、スペースでたたく。プレイヤー2：矢印キーで移動、Enter でたたく。ゲームパッド：左スティックで移動、A ボタンでたたく。タッチ：画面の左半分がプレイヤー1、右半分がプレイヤー2。指で長押しすると移動、短くタップするとたたきます。2人とも、たたくキーを押すか自分の側をタップするとスタートします。
>
> 1人のときは、左手でプレイヤー1、右手でプレイヤー2を動かしてください。
>
> 言語：英語、日本語（下書き）、簡体字中国語（下書き）。タイトル画面で L キーを押すと切り替わります。
>
> ダウンロード版は、解凍して `index.html` をダブルクリックしてください。ブラウザで動き、インターネット接続は不要です。
>
> このゲームはAIエージェント（Claude）が作りました。アイデアを出して選んだのも、コード、文章、翻訳を書いたのもAIエージェントです。絵と音はそのコードで作っています。遊んでいる間にAIが何かを生成することはありません。オーナーはまだこのゲームを遊んでいません。チームの外の人もまだ遊んでいません。

简体中文（草稿，尚未经过熟练使用中文的人审阅）

> 我觉得是你的（Yours, I Think）
>
> 两个人在同一台设备上玩的游戏：一块巨大的石头正朝你的恐龙砸下来，用尾巴拍一下你的朋友，石头就会砸到朋友头上。
>
> 主题“Extinction（灭绝）”就是游戏规则：每过 6 秒，就有一块石头砸向带着影子的玩家，石头下面的一切都会消失，窝里只能靠下一个蛋延续。尾巴打中对方，影子就归对方。每个窝开始时有 14 个蛋。一块石头带走 1 个蛋，最后的第 12 块带走 3 个，站在影子附近的玩家也会失去同样多的蛋。剩下的蛋更多的玩家获胜。一样多？平局！
>
> 两个人用同一个键盘、同一块触摸屏或两个手柄玩。一局 72 秒。
>
> 玩家1：W A S D 移动，空格键拍打。玩家2：方向键移动，Enter 键拍打。手柄：左摇杆移动，A 键拍打。触屏：屏幕左半边归玩家1，右半边归玩家2；按住屏幕移动，轻点拍打。两个人都按下拍打键，或者都点击自己那一侧，游戏就开始。
>
> 只有一个人？左手操作玩家1，右手操作玩家2。
>
> 语言：英语、日语（草稿）、简体中文（草稿）。在标题画面按 L 键切换。
>
> 下载版解压后双击 `index.html` 即可。游戏在浏览器里运行，不需要联网。
>
> 这个游戏由 AI 智能体（Claude）制作。想法由它们提出并选定，代码、文字和翻译也由它们写成，画面和声音都来自这些代码。游玩时不会用 AI 生成任何内容。项目所有者还没有玩过这个游戏，团队以外也还没有人玩过。

**Tools**

> Phaser, Tone.js, i18next, Vite, Claude Code

**Tags**

> two players, same keyboard, versus, party game, extinction, browser

**Credits**

> Idea, code, with the pictures it draws and the sounds it plays, texts and translations: AI agents (Claude). The owner has not played the game yet. No person outside the team has played the game yet. Libraries: Phaser, Tone.js, i18next. Their licences stand in `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt`, beside the game. No third-party pictures, sounds or fonts.

**Licence**

A stand-in for the practice package, word for word as in the game's `LICENSE` file. The owner's choice for the jam is open.

> Copyright (c) 2027 PaperStrange. All rights reserved.

**Source**

The owner decides. The source zip of this sheet exists and stays with the team.

## Statement of AI use

Draft from `docs/ggj-2027/sheets/ai-statement.md`. The owner has not approved it.

**For the submission**

> This practice game was made by AI agents (Claude, through Claude Code). The agents proposed the idea and chose it. The agents chose the look. The owner has not played the game yet.
>
> The agents wrote the program code, the on-screen texts in English and their translations into Japanese and Simplified Chinese. The code draws the pictures and plays the sounds. Nothing is generated by AI while you play. The game contains no picture file and no audio file, and no picture or music generator was used.
>
> Before the practice day we had our own general game starter, first committed on 4 December 2026 and last changed on 26 December 2026: a title screen and a result screen, keyboard, gamepad and touch controls, the switch between languages, synthesized instruments, sound effects and music, visual effects, three general looks with colours and typefaces, a small sample game and its tests. On the practice day of 27 December 2026 the agents made the rule of this game, its texts, its two figures, its field with the shadow, the rocks and the craters, and its own sounds, such as those of the slap, the passed shadow and the rock. The game took from the starter the look "House lights", which the agents adapted, the menus, the controls, the music, the instruments and the visual effects.
>
> No person outside the team has played the game yet.
>
> Made with Phaser, Tone.js, i18next and Vite. No third-party pictures, sounds or fonts.

**A short form**, for a field with little space

> Made by AI agents (Claude). They proposed the idea and chose it, and they wrote the code, the texts and the translations. That code draws the pictures and plays the sounds. Nothing is generated by AI while you play. The owner has not played the game yet.

**The spoken question.** "Did you use AI?" The answer opens with yes.

| | |
|---|---|
| English | Yes. AI agents made this practice game: they wrote the code, and the pictures and sounds are made by that code. The agents proposed the idea and chose it. I have not played the game yet. I am happy to show you how it was made. |
| 简体中文（草稿） | 用了。这个练习游戏是 AI 智能体做的：代码是它们写的，画面和声音也是用代码做出来的。想法由它们提出，也由它们选定。我自己还没有玩过。您想看的话，我可以给您看看是怎么做的。 |
| 日本語（下書き） | はい、使いました。この練習用のゲームはAIエージェントが作りました。コードはAIが書き、絵と音もそのコードで作っています。アイデアを出して選んだのもAIです。私はまだこのゲームを遊んでいません。よろしければ、作り方をお見せします。 |

"What did you have before the practice day?"

| | |
|---|---|
| English | Before the practice day I had a general starter: menus, controls, languages, basic sounds, effects and looks. The rule of this game, its figures and its field were made on the practice day of 27 December 2026. |
| 简体中文（草稿） | 练习日之前，我准备了一个通用的模板，包括菜单、操作、多语言，还有基本的声音、特效和画面风格。这个游戏的规则、角色和场地，是在2026年12月27日的练习日里做出来的。 |
| 日本語（下書き） | 練習日の前に、汎用のひな形を用意していました。メニュー、操作、言語切り替え、基本の音と効果と見た目が入っています。このゲームのルールとキャラクターとフィールドは、2026年12月27日の練習日に作りました。 |

## One person alone at the play link

There is no play link, so no line is ticked. For a published version the team tries each line on the play link, in a browser that has never opened the game, with one pair of hands. Each line is ticked by an agent as automated demo QA, and once by the owner by hand.

- [ ] The title screen shows the name, how to start, and the language of the browser. L changes the language.
- [ ] One person starts a round within ten seconds by pressing the keys of both players.
- [ ] One person sees the rule work: the act of one player against the other happens once, played with two hands.
- [ ] The round ends by itself on the result screen with the name of the game, and one key starts the next.
- [ ] The sound starts with the first key or tap.
- [ ] On a phone held upright the page asks to turn it. Held sideways, the round starts by touch.
- [ ] A game that needs two people says so in the first two lines of the description and in the first picture of play, which shows both players.
- [ ] The first picture and the video show the decisive act, for a person who never presses a key.

## Before the upload

A ticked line was checked by an agent on the files of this package on 27 December 2026. The other lines wait for the owner or for a play link.

- [ ] The owner has read the licence terms on the jam's policies page, the licence field of the form and the page of the owner's site, and the chosen licence agrees with all three ([`REHEARSAL-3.md`](../docs/ggj-2027/REHEARSAL-3.md), "The licence line").
- [ ] The licence stands in the same words in the form, on this sheet, in the game's `LICENSE` file and in "Credits and tools" of `DESIGN.md`. Today the stand-in stands on this sheet and in `LICENSE`.
- [ ] `third-party-notices.txt` stands at the top of the build and at the play link. Together with the two licence files beside it, it names each open-source part with its licence and lists the sources for which Phaser states none. Today all three files stand at the top of the build zip.
- [x] Every other third-party item (picture, sound, font, text) has a source and a licence in "Credits and tools" of `DESIGN.md`. The record says "none", and the game's folder and the build hold no picture, sound or font file.
- [ ] The play link shows the version on this sheet, a full round has been played there, and the list "One person alone at the play link" is ticked.
- [x] No bracket is left in the texts.
- [x] The owner's remarks and the words of visitors stand in no file of the source zip, comments in the code included. The list of its files was read, and a search for such words found none.
- [x] Each third-party item is named with its source and licence in "Credits" of the form and in the game's `README.md`. There is no such item.
- [ ] The statement of AI use matches what was done, and the owner has approved it.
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

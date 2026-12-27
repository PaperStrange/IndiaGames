# Submission sheet: Get Off My Lawn 0.1.0

The filled copy of `docs/ggj-2027/sheets/submission.md` for the practice day of 27 December 2026. Nothing is published or uploaded. Fields of the owner keep the word "owner".

## The build

| Item | Filled by | Value |
|---|---|---|
| Game id and version | team | `get-off-my-lawn` 0.1.0 |
| Source commit | team | `a7b513f17c4f04369046be5cf5fb783178faaa91` |
| Build zip, size and SHA-256 | team | `get-off-my-lawn-0.1.0-build.zip`, 459596 bytes, `7f7080bf473d00bab89ab38099685aef05a0e5c96b31640320b47332974a7602` |
| Source zip, size and SHA-256 | team | `get-off-my-lawn-0.1.0-source.zip`, 567619 bytes, `8261ed96e0c1a2ca227654d308129a735ae32fbf34014faee5c899043b1646fd` |
| Build manifest, SHA-256 | team | `get-off-my-lawn-0.1.0.json`, 780 bytes, `40ac392f6bdab907de2076d7fa57bf31c889228fbc5f555eb734ab8284b2de02` |
| The unzipped build was played by | team, and owner by hand | `scripts/capture-play.mjs play`, one full round of 77.5 seconds with random keys from title to result, automated demo QA. Opened once from its file address: title shown, no page error, no network request. By hand: owner |
| Languages, and which are unreviewed drafts | team | English; Japanese (draft) and Simplified Chinese (draft), both written by an agent and read by no fluent person |
| Sent to the owner, and saved by the owner on the laptop: both zips, `SHA256SUMS`, `captures/` and `round.mp4` | team, then owner | The places of all files on the machine of the practice day. Saved on the laptop: owner |

**The same package again**, from the repository root. The last command prints three lines that end in `:1` when the three hashes above are filled in and match.

```sh
export TMPDIR="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/.scratch/browser-files" && mkdir -p "$TMPDIR"
git fetch origin checkpoint/practice-run-get-off-my-lawn-2026-12-27
git worktree add --detach .scratch/again-a7b513f a7b513f17c4f04369046be5cf5fb783178faaa91 &&
  cd .scratch/again-a7b513f &&
  scripts/package-submission.sh ./get-off-my-lawn get-off-my-lawn .scratch/submission-kit &&
  cut -c1-64 .scratch/submission-kit/submission/get-off-my-lawn-0.1.0/SHA256SUMS |
  xargs -I{} git grep -c {} origin/checkpoint/practice-run-get-off-my-lawn-2026-12-27 -- get-off-my-lawn/SUBMISSION.md
```

## The form

No agent has seen the jam's form. Whether each field exists, its name, its limits and whether it is required: owner to confirm.

| Field | Status | Filled by | Value |
|---|---|---|---|
| Jam site | owner to confirm | owner | owner |
| Team name, as it shall appear in public | owner to confirm | owner | owner |
| Members of the team | owner to confirm | owner | owner |
| Name of the game | owner to confirm | team | Get Off My Lawn |
| Description | owner to confirm | team | "Description" below |
| Theme | owner to confirm | team | Repair |
| Languages, with the drafts labelled | owner to confirm | team | English, Japanese (draft), Simplified Chinese (draft) |
| Diversifiers, up to four | owner to confirm | owner | owner; the practice day had no list |
| Platforms | owner to confirm | team | Web browser |
| Tools | owner to confirm | team | "Tools" below |
| Tags | owner to confirm | team | "Tags" below |
| Cover picture, with its size in pixels | owner to confirm | owner picks from `captures/` | owner |
| Pictures of play, with their number and size | owner to confirm | owner picks from `captures/` | owner |
| Video | owner to confirm | owner | owner |
| **Play link**, or a build to download | owner to confirm | team | none: a practice game, nothing is published |
| Source archive, optional | owner to confirm | owner | owner |
| **Licence** | owner to confirm | owner | Copyright (c) 2027 PaperStrange. All rights reserved. |
| Checkbox for AI use | owner to confirm | owner | owner; the true answer is yes |
| Statement of AI use | owner to confirm | team drafts, owner approves | "Statement of AI use" below, a draft that the owner has not approved |
| Credits | owner to confirm | team | "Credits" below |

## The texts, ready to copy

**Name of the game**

> Get Off My Lawn

**Description**

> Rip a hole in the other one's lawn, and it closes in the colour of its edge.
>
> "Repair" is the rule of the game: you can only break the lawn, and the lawn repairs itself. Every hole closes after 1.8 seconds, filled in from what stands around it, the way a damaged spot in a photo is filled in from the picture beside it. The colour with more lawn around the hole takes all of it, and when both have the same, the ground stays as it was. Each repair can win ground, give ground away or change nothing. While the hole is open, its rim shows which colour is ahead, and both players can still change that with another hole. Whoever stands where a hole opens is thrown out.
>
> For two players at one device: one keyboard, two gamepads or one touch screen. A round takes 75 seconds, and the bigger lawn wins.
>
> Player 1: W A S D to move, Space to rip. Player 2: arrow keys to move, Enter to rip. Gamepads: left stick to move, button A to rip; the first pad is player 1, the second is player 2. Touch: left half for player 1, right half for player 2; hold a finger to walk, tap to rip towards the tap.
>
> Both players press to start. P pauses, M mutes.
>
> Alone? The game has no computer opponent. Play both sides: Player 1 with your left hand, Player 2 with your right.
>
> Languages: English, Japanese (draft), Simplified Chinese (draft). Press L on the title screen to change it.
>
> To run the download, unzip it and open `index.html` with a double click. The game plays in your browser and needs no internet.

**Description, Japanese: a draft until a fluent person has read it**

> 相手の芝生に穴をあけよう。穴はふちの色になって閉じる。
>
> テーマの「Repair（修復）」が、そのままゲームのルールです。プレイヤーにできるのは芝生をやぶることだけで、直すのは芝生自身です。穴は1.8秒後に、まわりにあるもので埋まって閉じます。写真の傷を、まわりの絵で埋めて直すのと同じです。穴のまわりに多いほうの色が、穴を全部もらいます。同じ数なら、地面は元の色のままです。だから修復のたびに、芝生が増えることも、相手に渡ることも、何も変わらないこともあります。穴があいている間は、ふちの光がリードしている色を見せます。どちらのプレイヤーも、別の穴をあけてそれを変えられます。穴があく場所に立っていると、外へ飛ばされます。
>
> 1台の端末で2人で遊びます。キーボード1台、ゲームパッド2台、またはタッチ画面1つで遊べます。1ラウンドは75秒で、芝生が広いほうの勝ちです。
>
> 1P: W A S D で移動、スペースでやぶる。2P: 矢印キーで移動、Enter でやぶる。ゲームパッド: 左スティックで移動、A ボタンでやぶる。1台目が1P、2台目が2Pです。タッチ: 画面の左半分が1P、右半分が2P。指で長押しすると歩き、短くタップするとその方向に穴をあけます。
>
> 2人とも押すとスタートします。P でポーズ、M でミュート。
>
> 1人のときは？ コンピューターの相手はいません。左手で1P、右手で2Pを動かして、両方を遊んでください。
>
> 言語: 英語、日本語（下書き）、簡体字中国語（下書き）。タイトル画面で L を押すと切り替わります。
>
> ダウンロードした版は、zip を展開して `index.html` をダブルクリックすると開きます。ブラウザで動き、インターネット接続は要りません。

**Description, Simplified Chinese: a draft until a fluent person has read it**

> 在对方的草坪上撕个洞，洞合上时会变成它边缘的颜色。
>
> 主题“Repair（修复）”就是这个游戏的规则：玩家只能撕开草坪，修复由草坪自己完成。每个洞在1.8秒之后合上，用周围的东西填满，就像修照片时用旁边的画面填补破损的地方。洞的周围哪种颜色的草坪更多，整个洞就归哪种颜色；两种一样多时，地面保持原来的颜色。所以每一次修复都可能赢得草坪、送出草坪，或者什么也不改变。洞打开的时候，边缘的光显示哪种颜色领先，两个玩家都可以再撕一个洞来改变它。洞打开时站在那里的人会被扔出去。
>
> 两个人在同一台设备上玩：一个键盘、两个手柄，或者一块触摸屏。一局75秒，草坪大的获胜。
>
> 玩家1：W A S D 移动，空格键撕洞。玩家2：方向键移动，Enter 键撕洞。手柄：左摇杆移动，A 键撕洞；第一个手柄是玩家1，第二个是玩家2。触屏：屏幕左半边是玩家1，右半边是玩家2；按住屏幕行走，轻点就朝那个方向撕洞。
>
> 两个人都按下就开始。P 键暂停，M 键静音。
>
> 只有一个人？游戏里没有电脑对手。请用左手操作玩家1，右手操作玩家2，两边都自己玩。
>
> 语言：英语、日语（草稿）、简体中文（草稿）。在标题画面按 L 键切换。
>
> 下载的版本：解压之后双击 `index.html` 就能打开。游戏在浏览器里运行，不需要网络。

**Statement of AI use**, in a field of its own, or at the end of the description where the form has none. A draft: the owner has not approved it.

> This game was made on a practice day by AI agents (Claude, through Claude Code). The agents proposed the idea and chose it. The agents chose the look. Another AI session answered in the owner's place on that day. The owner has not played the game yet.
>
> The agents wrote the program code, the on-screen texts in English and their translations into Japanese and Simplified Chinese. The code draws the pictures and plays the sounds. Nothing is generated by AI while you play. The game contains no picture file and no audio file, and no picture or music generator was used.
>
> Before the practice day we had our own general game starter, first committed on 4 December 2026 and last changed on 26 December 2026: a title screen and a result screen, keyboard, gamepad and touch controls, the switch between languages, synthesized instruments, sound effects and music, visual effects, three general looks with colours and typefaces, a small sample game and its tests. On the practice day of 27 December 2026 we made the rule of this game, its texts, its two gardeners, its lawn with the holes, and its own sounds for the rip, the throw and the closing. From the starter the game took its screens, controls, instruments and music, visual effects, and the look "House lights", which was changed for the lawn.
>
> No person outside the team has played the game yet.
>
> Made with Phaser, Tone.js, i18next and Vite. No third-party pictures, sounds or fonts.

**Statement of AI use, short form, for a field with little space**

> Made with AI agents (Claude). They proposed and chose the idea, and wrote the code, the texts and the translations. That code draws the pictures and plays the sounds. Nothing is generated by AI while you play. No person has played it yet.

**Tools**

> Phaser, Tone.js, i18next, Vite, Claude Code

**Tags**

> two players, same keyboard, versus, arcade, territory, repair, browser

**Credits**

> Idea, code, with the pictures it draws and the sounds it plays, texts and translations: AI agents (Claude). Played before the upload by 0 people, by agents alone. Libraries: Phaser (MIT), Tone.js (MIT), i18next (MIT), i18next-browser-languagedetector (MIT). Their licences, and those of the smaller parts inside them, stand in `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt`, beside the game. No third-party pictures, sounds or fonts.

**Licence**

> Copyright (c) 2027 PaperStrange. All rights reserved.

**Source**

> Left out.

## What stays open about the theme

No screen of the game names "repair" or a word close to it, so a player has to find the theme in the rule. Three agents read a description of the rule without its name, and none of the three named the theme (`DESIGN.md`, "Evidence"). In rounds between two bots about 38% of the closings changed no cell. Whether people see the repair is untested.

## One person alone at the play link

There is no play link, so no line of this list applies to this package. With one pair of hands, one person has to press for both players: the game offers no "1 player".

## Before the upload

No upload follows. A ticked line was checked by an agent in the files.

- [ ] The licence terms of the jam, of the form and of the site agree with the chosen licence: owner.
- [x] The licence stands in the same words on this sheet and in the game's `LICENSE` file. "Credits and tools" of `DESIGN.md` does not state it.
- [x] The build writes `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt` beside `index.html`.
- [x] The game holds no other third-party item: no picture, sound or font file is in its folder.
- [ ] The play link shows this version: none, nothing is published.
- [x] No bracket is left in the texts.
- [x] The list of the files in the source zip has been read once by the lead: code, tests, engine, licences, no working record.
- [ ] The statement of AI use matches what was done: drafted from `DESIGN.md` and the record of the day; owner approves.
- [x] No person is named on this sheet. "PaperStrange" stands in the licence line.

## After the upload, by the owner

| Check in a browser that has never opened the game | Result |
|---|---|
| The page of the submission opens, and its play link starts the game | owner |
| A full round and a restart, with sound | owner |
| Title, pictures and text are the ones of this sheet | owner |
| Each downloaded zip has the SHA-256 above | owner |
| Address of the submission | owner |
| Time of the upload | owner |

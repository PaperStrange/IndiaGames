# Submission sheet: Bless You!

Practice day of 26 December 2026. No jam and no upload: this sheet is a rehearsal of the texts. The owner has made no decision on this game, and no person has played it.

Copy of `docs/ggj-2027/sheets/submission.md`. The parts marked "owner" stay for the owner. The repository is public, so four fields keep the word "owner" in every committed copy: the jam site, the members of the team, the address of the submission and the time of the upload. No other line of the sheet names the site, its place or its hours.

globalgamejam.org refuses automated requests, so no agent has seen the jam's form. The fields below come from descriptions of the form on other pages (22 December 2026). Each one is marked **owner to confirm**: whether the field exists, its name, its limits and whether it is required.

## The build

| Item | Filled by | Value |
|---|---|---|
| Game id and version | team | `bless-you` 0.1.0 |
| Source commit | team | `e4a2031a89cea92dd30e1a99fc3e479875fce2ae` |
| Build zip, size and SHA-256 | team | `bless-you-0.1.0-build.zip`, 460457 bytes, `c2093bffa60502e9a1eb1c086b233924a29337b7b73b32da6b36843739ddcc04` |
| Source zip, size and SHA-256 | team | `bless-you-0.1.0-source.zip`, 561018 bytes, `078cfcf33cb3462fc2928b88a398575e46bc166c93afc7828d93784c97c3f2df` |
| Build manifest, SHA-256 | team | `bless-you-0.1.0.json`, `35c0df5dab0c138e4c7103178ade25fafd8455e88452c9eed3b05326a41e4272` |
| The unzipped build was played by | team, and owner by hand | An agent's script, one full round on 26 December 2026 (automated demo QA); owner |
| Languages, and which are unreviewed drafts | team | English; Japanese (draft); Simplified Chinese (draft) |
| Sent to the owner, and saved by the owner on the laptop: both zips, `SHA256SUMS`, `captures/` and `round.mp4` | team, then owner | Skipped on the practice day: nothing was sent |

**A second copy.** The machine of the lead's session can disappear with every file that is in no other place. The lead works in this order:

1. The source commit is pushed before the packaging starts.
2. Directly after the packaging, the lead sends both zips and `SHA256SUMS` to the owner in the chat, and the owner saves them on the laptop.
3. The pictures and the recording are made, and the lead sends them the same way. The game's branch stays at the source commit until they exist, because `scripts/capture-play.mjs` stops on another commit.
4. The lead writes the source commit and the hashes into the table above, commits this sheet as `SUBMISSION.md` in the game's folder and pushes it. The source zip leaves that file out. The sheet is committed and pushed again when the texts are filled in.

**The same package again.** The script gives the same zips for the same commit, when Node, Git and the program `zip` have the same versions and settings. When the zips are lost, the lead makes them again from the source commit in the table, from the repository root, and compares the new `SHA256SUMS` with the hashes there:

```sh
mkdir -p .scratch/browser-files && export TMPDIR="$PWD/.scratch/browser-files"
git worktree add --detach .scratch/again-<source commit> <source commit> &&
  cd .scratch/again-<source commit> &&
  scripts/package-submission.sh bless-you bless-you .scratch/submission-kit
```

## The form

| Field | Status | Filled by | Value |
|---|---|---|---|
| Jam site | owner to confirm | owner | owner |
| Team name, as it shall appear in public | owner to confirm | owner | owner |
| Members of the team | owner to confirm | owner | owner |
| Name of the game | owner to confirm | team | Bless You! |
| Description: the one sentence, how the theme is the rule, the number of players, the keys for player 1 and player 2, gamepads, touch | owner to confirm | team | "Description" below |
| Theme | owner to confirm | team | Transmission (theme of the practice day) |
| Languages, with the drafts labelled | owner to confirm | team | English; Japanese (draft); Simplified Chinese (draft) |
| Diversifiers, up to four (table below) | owner to confirm | owner | owner |
| Platforms | owner to confirm | team | Web browser |
| Tools | owner to confirm | team | "Tools" below |
| Tags | owner to confirm | team | "Tags" below |
| Cover picture, with its size in pixels | owner to confirm | owner picks from `captures/` | owner |
| Pictures of play, with their number and size | owner to confirm | owner picks from `captures/` | owner |
| Video | owner to confirm | owner, with the agreement of each person in it | owner |
| **Play link**, or a build to download | owner to confirm | team gives the link, owner enters it | none: the practice day publishes nothing |
| Source archive, optional | owner to confirm | owner decides, and uploads the source zip | owner |
| **Licence** | owner to confirm | owner | owner |
| Checkbox for AI use | owner to confirm | owner | owner |
| Statement of AI use (`ai-statement.md`), in the description where the form has no text field for it | owner to confirm | team drafts, owner approves | `AI-STATEMENT.md`; approval: owner |
| Credits: people, libraries with licences, third-party items with source and licence | owner to confirm | team | "Credits" below |

**The play link**: none: the practice day publishes nothing.

**The diversifiers.** The jam announces its list in January 2027 (owner to confirm). The owner pastes the list here, and in the opening hour the game master marks which ones each pitch meets with no extra work. The owner chooses up to four for the finished game.

| Diversifier, in the jam's words | Pitch A | Pitch B | Pitch C | Met by the finished game, and where one sees it | Chosen by the owner |
|---|---|---|---|---|---|
| owner | | | | | owner |

## The texts, ready to copy

The owner reads each text once and copies it into its field. The Japanese and Simplified Chinese descriptions are drafts until a fluent person has read them.

**Name of the game**

> Bless You!

**Description**

> A duel for two players: you both have a cold. Save up one gigantic sneeze and blow it all into the other one.
>
> "Transmission" is the rule of the game: germs are the score, and a sneeze that hits carries them from your body to your friend's. Hold to breathe in, let go to sneeze. A full sneeze hands over 5 germs, an early one 1. Everyone grows 1 more germ every 5 seconds. Fewest germs wins.
>
> For two players at one keyboard, one touch screen or two gamepads. A round takes 75 seconds.
>
> Player 1 (Red): W A S D to move, hold Space and let go to sneeze. Player 2 (Yellow): arrow keys to move, hold Enter and let go to sneeze. Gamepad: left stick to move, hold button A and let go to sneeze. Touch: left half for player 1, right half for player 2. Hold one finger to walk and a second one to breathe in; a quick tap gives a small sneeze.
>
> Languages: English, Japanese (draft), Simplified Chinese (draft). Press L on the title screen to change it.
>
> To run the download, unzip it and open `index.html` with a double click. The game plays in your browser and needs no internet.
>
> Made by AI agents. They proposed the idea and wrote the code, the texts and the translations, and that code draws the pictures and plays the sounds. Nothing is generated by AI while you play. No person has played this game.

日本語（下書き・母語話者の確認前）

> 2人で対戦するゲームです。どちらも風邪をひいています。特大くしゃみをためて、相手にぶちまけよう。
>
> テーマ「Transmission（伝染）」がそのままルールです。点数は体についたバイキンで、くしゃみが当たると相手に移ります。長押しで息を吸い、離すとくしゃみ。特大くしゃみは5個、早すぎるくしゃみは1個移します。バイキンは5秒ごとに全員1個ずつ増えます。少ないほうが勝ちです。
>
> 1台のキーボード、1台のタッチ画面、またはゲームパッド2つで、2人で遊びます。1ラウンドは75秒です。
>
> プレイヤー1（赤）：W A S D で移動、スペース長押しから離すとくしゃみ。プレイヤー2（黄）：矢印キーで移動、Enter 長押しから離すとくしゃみ。ゲームパッド：左スティックで移動、A ボタン長押しから離すとくしゃみ。タッチ：左半分がプレイヤー1、右半分がプレイヤー2。1本目の指で歩き、2本目の指を押して息を吸います。軽くタップすると小さなくしゃみが出ます。
>
> 言語：英語、日本語（下書き）、簡体字中国語（下書き）。タイトル画面で L キーを押すと切り替わります。
>
> ダウンロード版は、解凍して `index.html` をダブルクリックしてください。ブラウザで動き、インターネット接続は不要です。
>
> このゲームはAIエージェントが作りました。遊んでいる間にAIが何かを生成することはありません。まだ誰も人間は遊んでいません。

简体中文（草稿，尚未经母语者审阅）

> 双人对战游戏：你们俩都感冒了。憋一个超级大喷嚏，全喷到对方身上。
>
> 主题“Transmission（传播）”就是游戏规则：身上的细菌就是分数，喷嚏打中对方，细菌就传过去。按住吸气，松开打喷嚏。大喷嚏传 5 个细菌，没憋足的传 1 个。每过 5 秒，双方各多长 1 个。细菌少的人赢。
>
> 两个人用同一个键盘、同一块触摸屏或两个手柄玩。一局 75 秒。
>
> 玩家 1（红方）：W A S D 走动，按住空格再松开打喷嚏。玩家 2（黄方）：方向键走动，按住 Enter 再松开打喷嚏。手柄：左摇杆走动，按住 A 键再松开打喷嚏。触屏：左半边归玩家 1，右半边归玩家 2。第一根手指按住走动，第二根手指按住吸气；轻点一下打个小喷嚏。
>
> 语言：英语、日语（草稿）、简体中文（草稿）。在标题画面按 L 键切换。
>
> 下载版解压后双击 `index.html` 即可。游戏在浏览器里运行，不需要联网。
>
> 本游戏由 AI 智能体制作。游玩时不会用 AI 生成任何内容。目前还没有任何人玩过。

**Tools**

> Phaser, Tone.js, i18next, Vite, Claude Code

**Tags**

> two players, same keyboard, versus, party duel, Transmission, browser

**Credits**

> Code, with the pictures it draws and the sounds it plays, game idea, texts and translations: AI agents. No person has played the game. Libraries: Phaser, Tone.js, i18next, Vite. Their licences stand in `third-party-notices.txt`, `phaser-parts-licenses.txt` and `vite-LICENSE.txt`, beside the game. No third-party pictures, sounds or fonts.

**Licence**

A stand-in written by the lead; the owner's choice is open. Word for word from `LICENSE`:

> Bless You!
> Copyright (c) 2026 PaperStrange. All rights reserved.
>
> You may play this game. Every other use needs the permission of the copyright holder.
>
> The open-source libraries inside the game keep their own licences, which stand in the files beside it.

**Source**

> Left out.

## One person alone at the play link

There is no play link on the practice day. A voter from elsewhere or a juror at home opens the link without the owner beside them. The team tries it on the play link, in a browser that has never opened the game, with one pair of hands. Each line is ticked by an agent as automated demo QA, and once by the owner by hand.

- [ ] The title screen shows the name, how to start, and the language of the browser. L changes the language.
- [ ] One person starts a round within ten seconds, by pressing the keys of both players.
- [ ] One person sees the rule work: the act of one player against the other happens once, played with two hands.
- [ ] The round ends by itself on the result screen with the name of the game, and one key starts the next.
- [ ] The sound starts with the first key or tap.
- [ ] On a phone held upright the page asks to turn it. Held sideways, the round starts by touch.
- [ ] A game that needs two people says so in the first two lines of the description and in the first picture of play, which shows both players.
- [ ] The first picture and the video show the decisive act, for a person who never presses a key.

## Before the upload

- [ ] The owner has read the licence terms on the jam's policies page, the licence field of the form and the page of the owner's site, and the chosen licence agrees with all three ([`REHEARSAL-3.md`](../docs/ggj-2027/REHEARSAL-3.md), "The licence line").
- [ ] The licence stands in the same words in the form, on this sheet, in the game's `LICENSE` file and in "Credits and tools" of `DESIGN.md`.
- [ ] `third-party-notices.txt` stands at the top of the build and at the play link. Together with the two licence files beside it, it names each open-source part with its licence and lists the sources for which Phaser states none. Vite writes it from the packages in the bundle. `phaser-parts-licenses.txt` covers the code inside Phaser's own file, and `vite-LICENSE.txt` covers the code that Vite adds.
- [ ] Every other third-party item (picture, sound, font, text) has a source and a licence in "Credits and tools" of `DESIGN.md`.
- [ ] The play link shows the version on this sheet, a full round has been played there, and the list "One person alone at the play link" is ticked.
- [ ] No bracket is left in the texts.
- [ ] The owner's remarks and the words of visitors stand in no file of the source zip, comments in the code included. The script leaves out `DESIGN.md`, `WAVES.md` and the other working records; the team reads the list of the remaining files once.
- [ ] Each third-party item is named with its source and licence in "Credits" of the form and in the game's `README.md`, because `DESIGN.md` stays out of the source zip.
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

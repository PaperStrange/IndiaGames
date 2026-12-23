# Submission sheet: Lovely Neighbours

A practice game of 23 December 2026, run by AI agents. It is never merged or published and nothing on this sheet is uploaded. Fields marked "owner" are the owner's. The form of the jam has not been seen by any agent, so each field of "The form" is "owner to confirm".

## The build

| Item | Filled by | Value |
|---|---|---|
| Game id and version | team | `lovely-neighbours` 0.1.0 |
| Source commit | team | filled after the package |
| Build zip, size and SHA-256 | team | filled after the package |
| Source zip, size and SHA-256 | team | filled after the package |
| The unzipped build was played by | team, and owner by hand | filled after the package; by hand: owner |
| Languages, and which are unreviewed drafts | team | English, Japanese, Simplified Chinese; Japanese and Simplified Chinese are unreviewed drafts |

## The form

| Field | Status | Filled by | Value |
|---|---|---|---|
| Jam site | owner to confirm | owner | owner (the owner's site) |
| Team name and members, as they shall appear in public | owner to confirm | owner | owner |
| Name of the game | owner to confirm | team | Lovely Neighbours (ja draft: すてきなお隣さん; zh-Hans draft: 可爱的邻居) |
| Description: the one sentence, how the theme is the rule, the number of players, the keys for player 1 and player 2, gamepads, touch | owner to confirm | team | "Description" below |
| Theme | owner to confirm | team | Duality (practice theme, drawn at random) |
| Languages, with the drafts labelled | owner to confirm | team | English; 日本語 (unreviewed draft); 简体中文 (unreviewed draft) |
| Diversifiers, up to four (table below) | owner to confirm | owner | owner |
| Platforms | owner to confirm | team | Web browser |
| Tools | owner to confirm | team | Claude Code (AI agents), Phaser, Tone.js, i18next, Vite |
| Tags | owner to confirm | team | two players, local multiplayer, one device, versus, stealth, arcade, neighbours, laundry, browser, touch, gamepad |
| Cover picture, with its size in pixels | owner to confirm | owner picks from `captures/` | owner |
| Pictures of play, with their number and size | owner to confirm | owner picks from `captures/` | owner |
| Video | owner to confirm | owner, with the agreement of each person in it | owner |
| **Play link**, or a build to download | owner to confirm | team gives the link, owner enters it | none, the practice game is not published |
| Source archive, optional | owner to confirm | owner decides, and uploads the source zip | owner |
| **Licence** | owner to confirm | owner | owner |
| Checkbox for AI use | owner to confirm | owner | owner (the true answer is yes) |
| Statement of AI use (`AI-STATEMENT.md`), in the description where the form has no text field for it | owner to confirm | team drafts, owner approves | drafted, not approved |
| Credits: people, libraries with licences, third-party items with source and licence | owner to confirm | team | "Credits" below |

## The one sentence

By day you hang out your washing like good neighbours; by night you steal each other's socks.

## Description

### English

> By day you hang out your washing like good neighbours; by night you steal each other's socks. Duality is the rule: two gardens and one key serve both lives. By day the fence is closed: fetch socks from the cart and hang them. By night it opens: snatch your neighbour's socks, or catch the thief in your garden. Each dawn, hanging socks score, more when far from the fence. Two players, one device, 80 seconds.
>
> Player 1: W A S D, Space. Player 2: arrows, Enter. Gamepads: stick, A button. Touch: half the screen each; hold to walk, quick tap to act.

### 日本語 (unreviewed draft)

> 昼は仲良く洗濯物を干すお隣さん、夜はお互いのくつ下を盗み合う。テーマの二面性がそのままルールです。同じ2つの庭と同じ1つのキーを、昼と夜で使います。昼は柵が閉じ、カートのくつ下を取って干します。夜は柵が開き、お隣のくつ下を奪うか、自分の庭に来たどろぼうを捕まえます。夜明けごとに干したくつ下が得点になり、柵から遠いほど高得点。1台で2人対戦、80秒。
>
> 1P: W A S D とスペース。2P: 矢印キーと Enter。ゲームパッド: スティックと A ボタン。タッチ: 画面を半分ずつ使い、長押しで移動、短くタップで動作。

### 简体中文 (unreviewed draft)

> 白天像好邻居一样晾衣服，夜里互相偷袜子。主题“二元性”就是规则：同样的两个院子、同一个按键，过着两种生活。白天栅栏关着，从推车拿袜子，晾在自己院子里。夜里栅栏打开，去抢邻居的袜子，或者在自家院子抓小偷。每到黎明，晾着的袜子得分，离栅栏越远分越高。两人同用一台设备，一局80秒。
>
> 玩家1：W A S D 和空格键。玩家2：方向键和 Enter 键。手柄：摇杆和 A 键。触屏：各用半边屏幕，按住移动，轻点动作。

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Walk | W A S D; a finger or mouse button held in the left half; gamepad 1 stick | Arrow keys; a finger held in the right half; gamepad 2 stick |
| The key: hang, snatch, catch or lunge | Space; a quick tap or a second finger in the left half; gamepad 1 button A | Enter; a quick tap or a second finger in the right half; gamepad 2 button A |

Both players press their key to start. P pauses, M mutes, the two keys to the right of 0 change the volume, L changes the language on the title screen.

## Credits

- People: the owner (the rule trick "Build by day, hold by night", picked before the practice day from options that an AI session wrote). Public name: owner.
- AI: AI agents (Claude, through Claude Code) for concept, rules, code, texts, code-drawn pictures, synthesized sound and music, and tests.
- Prepared before the day: the team's general game starter, first committed on 4 December 2026, last changed before the day on 22 December 2026.
- Libraries, each under the MIT licence: Phaser, Tone.js, i18next, i18next-browser-languagedetector, Vite, vite-plugin-singlefile (build tool).
- No third-party pictures, sounds or fonts.

## How to start the download

For the description when a build is uploaded. A play link sentence is left out because the practice game is not published.

> To run the download, unzip it and open `index.html` with a double click. The game plays in your browser and needs no internet.

## Before the upload

- [ ] The licence stands in the same words in the form, on this sheet, in the game's `LICENSE` file and in "Credits and tools" of `DESIGN.md`. (No licence is chosen and no `LICENSE` file exists: owner.)
- [ ] `third-party-notices.txt` stands at the top of the build, with `phaser-parts-licenses.txt` and `vite-LICENSE.txt` beside it.
- [ ] Every other third-party item has a source and a licence in "Credits and tools" of `DESIGN.md`.
- [ ] The play link shows the version on this sheet, and a full round has been played there. (Does not apply: no play link.)
- [ ] The statement of AI use matches what was done.
- [ ] The names of people appear only as those people agreed.

## After the upload, by the owner

The practice game is not uploaded.

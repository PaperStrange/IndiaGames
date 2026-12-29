# Inventory of the playable games, 29 December 2026

Read from the remote branches after `git fetch origin` on 29 December 2026: `DESIGN.md`, `README.md`, `src/locales.js`, `src/tuning.js`, `src/modes.js` and the result, title and play scenes of each starter-based game; the README and the handover of each other game. No game was started for this list. The genre labels are the reader's own. "Tally" means a count of rounds won that stays from one round to the next.

## Games built on the starter

| Id | Branch and folder | Rule in one sentence | Genre label | Players | Round | Tally |
|---|---|---|---|---|---|---|
| `game-starter` (title "Spark") | `main`, `templates/game-starter/` | Each player gathers light motes for points and dashes through the shades that chase them, and the higher score wins. | Arena collecting | 1, or 2 at one device | 30 s, shorter when every player has lost three lives | No |
| `with-interest` | `with-interest`, `with-interest/` | The player borrows speed from the nearest chaser, which stops for two seconds and then wakes faster for the rest of the round. | Arena survival | 1 | 45 s, shorter when three lives are lost | No |
| `same-potato` | `checkpoint/practice-run-same-potato-2026-12-22`, `same-potato/` | Two players sell each other one potato for more money each time, until it passes a hidden price and bursts on the one who holds it. | Push-your-luck trading | 2 | 75 s, shorter when one player has no coins left | No |
| `lovely-neighbours` | `checkpoint/practice-run-lovely-neighbours-2026-12-23`, `lovely-neighbours/` | By day both players hang socks in their own yard, by night they steal socks from each other, and every hanging sock earns points at dawn. | Build-and-raid duel | 2 | 80 s: four times 8 s of day and 12 s of night | No |
| `bless-you` | `checkpoint/practice-run-bless-you-2026-12-26`, `bless-you/` (the finished game also stands on `checkpoint/pick-by-playing-2026-12-26`) | A player holds the key to breathe in and lets go to sneeze germs onto the other one, and the player with fewer germs wins. | Charge-shot duel | 2 | 75 s | No |
| `get-off-my-line` (sketch) | `checkpoint/pick-by-playing-2026-12-26`, `get-off-my-line/` | Two cats on one washing line hop, and each hop sends a bump that throws the other cat off and then comes back for its sender. | Jump-timing duel | 2 | 60 s | No |
| `who-put-me-in-reverse` (sketch) | `checkpoint/pick-by-playing-2026-12-26`, `who-put-me-in-reverse/` | Two cars that never stop share one lever that turns both around, and a car that leaves the island gives the other player a point. | Ring-out driving | 2 | 75 s | No |
| `yours-i-think` | `checkpoint/practice-run-no-bread-sorry-2026-12-27`, `yours-i-think/` | A slap passes the shadow of a rock in the air to the other player, and whoever has the shadow when the rock comes down loses eggs. | Tag with a timer | 2 | 72 s, twelve rocks of 6 s | No |
| `no-bread-sorry` | `checkpoint/practice-run-no-bread-sorry-2026-12-27`, `no-bread-sorry/` | Each player whistles pigeons onto their own hat before a photo, a whistle without bread makes the birds believe less, and most photos wins. | Timing and bluff | 2 | 72 s, 17 photos | No |
| `half-of-your-teapot` (first playable) | `checkpoint/practice-run-half-of-your-teapot-2026-12-27`, `half-of-your-teapot/` | A teapot gathers honey to get sticky, bumps into the other pot and wears the pieces that come off, and most pieces wins. | Gather-and-ram duel | 2 | 75 s | No |
| `get-off-my-lawn` | `checkpoint/practice-run-get-off-my-lawn-2026-12-27`, `get-off-my-lawn/` | A player rips a hole in the shared lawn, and after 1.8 seconds it closes in the colour that has more lawn around its edge. | Territory duel | 2 | 75 s | No |
| `out-you-go` | `checkpoint/practice-run-out-you-go-2026-12-29`, `out-you-go/` | A player holds for a run-up and throws the other one through the cabin wall, and only the one who is alone inside gains warmth. | King-of-the-hill brawl | 2 | 60 s, the last 10 s count double | No |

In every starter-based game with two players, the result screen shows the numbers of the one round that has just ended.

## The four dashboard games

| Id | Branch and folder | Rule in one sentence | Genre label | Players | Length | Tally |
|---|---|---|---|---|---|---|
| `small-hours` | `memorable-moments-game`, `memorable-moments-game/play/` | Player A names an object, player B adds a second one and moves it around the first, and both agree on an invention and keep a card of it. | Cooperative making toy | 2 who pass one screen, or a solo rehearsal | About 5 minutes by its own opening text; it has no rounds | No |
| `keepers-frame` (Vivid) | `vivid-2.5d-photo-game`, `vivid-2.5d-photo-game/play/` | The player moves things in a small scene, such as a harbour light or a workshop table, and the story changes with the place chosen. | Story puzzle | 1 | About 5 to 8 minutes for Iona and 2 to 4 minutes for Mara, by its own texts; it has no rounds | No |
| `thirteenth-bell` | `the-thirteenth-bell`, repository root | The player visits the districts of a town while a clock runs from dawn to midnight, keeps what they learned, and uses it in the next loop to change the day. | Time-loop mystery | 1 | 4 to 8 minutes by its own menu, three loops; it has no rounds | No |
| `toms-notebook` | `toms_notebook`, `game/` | The player draws and rubs out ink lines that lead water, close out ash and open a path for a moth. | Drawing puzzle | 1 | Three pages without a clock; the files read name no length | No |

## The private prototype named in CLAUDE.md

| Id | Branch and folder | Rule in one sentence | Genre label | Players | Length | Tally |
|---|---|---|---|---|---|---|
| `shopkeeper-wilderness-rpg` (Briar & Barter) | `shopkeeper-wilderness-rpg`, `shopkeeper-wilderness-rpg/` | The player gathers goods in the forest, fights battles by command, and sells the goods to villagers at prices they set. | Shop role-playing | 1 | 15 to 20 minutes as planned; it has no rounds | No |

## Genre labels the team has covered

For two players at one device, in real time:

- Arena collecting (`game-starter`)
- Push-your-luck trading (`same-potato`)
- Build-and-raid duel (`lovely-neighbours`)
- Charge-shot duel (`bless-you`)
- Jump-timing duel (`get-off-my-line`)
- Ring-out driving (`who-put-me-in-reverse`)
- Tag with a timer (`yours-i-think`)
- Timing and bluff (`no-bread-sorry`)
- Gather-and-ram duel (`half-of-your-teapot`)
- Territory duel (`get-off-my-lawn`)
- King-of-the-hill brawl (`out-you-go`)

For two players who pass one screen: cooperative making toy (`small-hours`).

For one player: arena survival (`with-interest`), story puzzle (`keepers-frame`), time-loop mystery (`thirteenth-bell`), drawing puzzle (`toms-notebook`), shop role-playing with battles by command (`shopkeeper-wilderness-rpg`).

## Genre labels the team has never tried

No playable game on any branch has one of these as its main rule. The list is the reader's own choice of common genres, so it can be extended.

| Label | Nearest thing the team has |
|---|---|
| Slicing or cutting game | None |
| Rhythm game | None as a game; a study of the beat stands on `research/rhythm-beat-2026-12-23` |
| Balance or tower-building game with weight that slides | None |
| Block-dropping or matching puzzle for two | None |
| Ball sport, such as a paddle or goal game | None |
| Snake or trail game, where each player's path becomes a wall | None |
| Race to a finish line | `who-put-me-in-reverse` has cars and no finish |
| Climbing or running platform game | `get-off-my-line` has a hop on one line and no level |
| Tower defence with waves | `lovely-neighbours` has building by day and thieves by night, and no waves |
| Unit battle with a circle of counters (the owner's trick for RTS) | None |
| Duel by secret choice at the same moment, such as rock, paper, scissors | `no-bread-sorry` has a bluff in the open |
| Card or deck game | None |
| Short run with buffs and upgrades between fights (the owner's trick for JRPG) | `half-of-your-teapot` uses the part "Stack, then strike"; it has no run and no upgrades |
| Aiming game with a flight curve, such as cannons or fishing | None |
| Shooting game with many bullets | None |
| Hidden figure in a crowd | None |
| Memory game | None |
| Word, drawing-guess or quiz game | None |
| Cooperative action game with one shared stake, such as a kitchen or a ship | `small-hours` is cooperative and has no clock and no way to lose |
| Hunter and hider with different roles | `yours-i-think` changes the chaser and gives both the same abilities |
| Collection of very short games | None |

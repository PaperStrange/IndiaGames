# Review of the second step back

Written on 1 January 2027 by `independent-reviewer`, an agent that took no part in the work. Subject: `REPORT.md` (434 lines) with `EVIDENCE.md`, `DEFECTS.md`, `LAST-LOOK.md`, `VENUES.md` and `COMPARABLES.md`. Human play and the owner's decisions stand apart from this review. I opened no picture: `CLAUDE.md` gives that look to the art director, so statements that begin with "I see" in `LAST-LOOK.md` were traced to their measurements alone.

**Verdict: the report holds after the listed corrections.** The quotations of the owner, the counts, the times of the commits and the outputs of the models agree with their sources. The corrections concern what is concluded from them. Findings 1 to 8 change what the owner would decide and come first.

"Line" means a line of `REPORT.md` unless another file is named. R marks what I ran, and T marks what I traced by reading.

---

# A. Corrections that change a decision

## 1. The first need is given to A, and the notes do not carry it (T)

**Place.** Lines 64 and 68, class "[people for the needs]": "Tease a friend who sits beside me", shown by "A and the laughing table; C and D, who asked for more means".

**What is wrong.** A's reason is "a lovely cat similar with her pet". Nothing in the notes says that A, or anybody, wanted to tease a friend. The one sentence on how the four played points the other way: they "mainly focused on how to prevent the damage rather tackling the opponent". C and D asked for "more items or skills to enhance the experience", and the notes do not say against whom. Lines 177, 183 and 407 build the change of Don't You Dare! and a condition for the jam on this need.

The other two rows add to the notes as well. B said "easy to win", and "a count that remembers it" is the team's addition. For C, "alone" and "at my own pace" are readings. In line 54 "a liking for winning" and "a dream of a store" are readings too, and only the pet comes from a friend's life by the notes.

**The true sentence.** "A liked an animal that resembles her pet. That A, C or D wants to act against the other person is the team's guess. On 30 December all four mostly defended."

## 2. Tomorrow's plan breaks the report's own gate (T)

**Place.** Lines 161 to 165, 295 and 399.

**What is wrong.** Line 161 names what must be gone "before it meets a person again". For this game that includes a plate on a face and the notes for the team on the guest's screen, and `LAST-LOOK.md` (lines 59 and 72) finds both in the file of 30 December. Line 295 says that one miss sends a build back. Line 399 gives A and B the same file tomorrow, "unchanged from 30 December", and refuses Lift Your End! because its picture is wrong. The plan can be defended as a measurement, and the report does not say that it makes an exception.

**The true sentence.** "Don't You Dare! of 30 December fails our gate on at least two points. I propose it for tomorrow all the same, as an exception that you decide, because A has asked for it."

## 3. Buying the shop brings Open After Ten closer to the game that the owner named (T)

**Place.** Lines 222 to 238, and line 384.

**What is wrong.** The purchase of the shop belongs to the named game, Probably Stolen. `COMPARABLES.md` line 186 lists "the purchase of the shop" as what brings its players back, and one of its reviews says "hoard money buy the store out" (`comparables/sources/probably-stolen-negativereviews-toprated.txt`, line 53). Its store page also has the rent that keeps rising. The shop shares five things with that game already (card G-55). The owner said on 30 December: "the example is not used to copy and paste". Line 384 mentions the five things in the part on strangers. Part 4, where the owner decides on the change, is silent about the sixth.

**The true sentence, for part 4.** "The named game also lets a player buy the shop. With this change the two games share six things. Before any work you decide which of the other five leave." The six parts on the wall, the choice of a form for each and the person who moves in with each part are the team's own and can carry the difference.

## 4. The warning about One Cat is Enough is missing, and two proposals move toward it (T)

**Place.** Lines 183 to 202.

**What is wrong.** `COMPARABLES.md` line 267 warns of this announced game: cats that swat cups off tables while a family comes running. The report never names it. Its store page lists "an endless supply of box traps" and the actions "swat, stare-push, carry, jump, hide, meow and boop" (`comparables/sources/page-one-cat-is-enough.txt`). The report proposes a cardboard box that holds the cat, and a meow on the key.

**The true sentence.** "An announced game, One Cat is Enough, has cats that push cups off tables, a meow and box traps. Ours is a duel of a cat against a butler with roles that change, and each new thing has to serve that duel. The box comes nearest to the other game, so you decide on it knowing this."

As far as I know, a loser who picks the next advantage after each round is also the rule of the duel ROUNDS. I read no source for that today, so the `market-scout` should check it before the cupboard is built.

## 5. "No game was made for one of them on purpose" is contradicted by the design records (T)

**Place.** Line 64, class [record], and line 75: "it never asked whose evening gets better".

**What is wrong.** `dont-you-dare/DESIGN.md` line 15 opens its answer to "Why play" with "To annoy a friend on purpose". That is the first need of the table, nearly word for word. The records of Open After Ten, Mind the Neighbours and Lift Your End! also answer why somebody would play. In Same Potato the line "Who plays" names only "two at one device, one key each"; the dare stands in another line, "Who it is for and why they would play". The sentence speaks against the team, and it is still untrue.

**The true sentence.** "Five of the six records name no kind of person. Most of them say why somebody would play, as a hypothesis. I found no record that one of these reasons was put before a person ahead of the building."

## 6. The model of the golden potato shows less than the report says (R)

**Place.** Lines 173 and 267. I ran `models/golden-potato.mjs` again, and its output is identical.

- **"An evening between equal players lasts about 7.8 rounds."** This figure is arithmetic for a race to five wins with an assumed advantage of 10 points. No potato is played in it. The same table gives 7.5 rounds without any secret. So the golden potato adds 0.3 rounds, and the length comes from the count alone. The figure assumes that nobody stops, while both pairs stopped "at five rounds or earlier".
- **"The stronger … still takes 83% of the evenings."** Without the secret it is 82%.
- **"The model finds no plan by which the winner gains from watching."** The file holds one watching plan with one set of prices (`'does not know, reads the rival'`, lines 31 and 32 of the model). It wins 39% to 40% against the one who knows, and 32% to 35% against players who do not watch. No search took place.
- **The change works against B's reason.** The one who lost gets the secret and then wins 58% to 63%. B wants to play again because it is "easy to win". The report does not tell the owner that the winner of a round becomes the weaker one in the next.

**The true sentence.** "A race to five needs 7.5 rounds without the secret and 7.8 with it, if nobody stops. I tried one plan that watches the other player, and it lost. After a win B would be the weaker one in the next round, which takes away what B named."

## 7. The box in the model is another box than the one in the rule (R)

**Place.** Lines 194 and 198.

**What is wrong.** The rule says that the butler puts the box up again "wherever he stands". In `models/dare-house.mjs` the position `box.x` starts at 256 and never changes, and the butler has to walk back to that place (lines 131 to 133 and 237). So 50%, 47% and the 69% to 80% belong to a box with one fixed place. I ran the model again: its output is identical.

**The true sentence.** "The figures belong to a box that always returns to its first place. The rule with a free place has not been tried in the model."

## 8. "The idea itself is not judged" excuses the team (T, the distance R)

**Place.** Line 151.

**What is wrong.** The report says correctly that the cause is a guess, and the next sentence then treats it as settled: "So two people judged a picture that was wrong, and the idea itself is not judged." Four people have played this idea. C and D played it on two evenings, and the second time brought "almost no reaction". A and B gave it up. The measured fault is real: I repeated the distance, 57 to 58 pixels when the glass is low and 160 to 162 when it is raised.

**The true sentence.** "The picture and the rule disagree, and this can have made it harder for A and B. Whether they would have stayed with a true picture is unknown. C and D knew the game and showed almost no reaction."

---

# B. Corrections of claims and evidence classes

## 9. The plan of the evening limited what people could reach, and the report does not say so (T)

**Place.** Lines 45, 46, 79 and 127.

**What is wrong.** The sheet that went to the owner (`.scratch/table/files/tonight-2-play-sheet.html`, lines 269 to 276) planned 75 minutes: "Mind the Neighbours, three walls each" in ten minutes, two nights of the shop, and 15 minutes for Same Potato and Don't You Dare! together. A practised script brings down seven walls on day 1 (`data/play-neighbours-practised.txt`), so the sheet itself stopped before the end of day 1. Nobody has told us whether the owner followed it. "Boring to continue even after the day1" stays valid, because it says how people felt.

**The true sentence.** "Our own sheet planned three walls for each person and about ten minutes for a game. So the numbers of rounds and days say less about a loop than the words do." The "No" in line 79 should carry [guess] beside [people].

## 10. "Nobody chose to open one of these games" is no finding of the evening (T)

**Place.** Line 54, class [people].

**What is wrong.** The notes answer "Games that nobody opened" with "No", and they do not tell who chose what. That guests came because of the owner is a fair reading.

**The true sentence.** "The notes do not say who chose which game. We assume that your friends came for you." Class: [guess].

## 11. Three different rules decide whether the cat game ends (T)

**Place.** Lines 139, 210 to 212 and 350.

- Line 139: all four leave "before round 4 at their second meeting".
- Line 211: "No pair passes round 5."
- Line 350: C and D "leave before round 6 and no newcomer on 10 January starts a new round alone".

A newcomer who starts only round 2 saves the game by line 350 and fails it by line 211. A pair that stops after round 6 has no row in the table of lines 206 to 214.

**The true sentence, written once.** "The game rests when no pair starts round 6 without a word from anybody. Round 7 in two of three pairs is the yes. Everything between allows one more change."

Line 159 also says that Open After Ten moves to the first place when A and B put the cat away within three rounds, while line 140 gives that game its work after the jam. The report does not say what the team does from 4 to 21 January in that case.

## 12. "Every one of these places asks for you and refuses an agent" is untrue (T)

**Place.** Line 386.

**What is wrong.** `VENUES.md` carries such a rule for KilnGuild, for Hacker News and, second-hand, for the board of itch.io. It names none for Find the Fun, Poki, CrazyGames, Ludum Dare, Play2Review or Playtested.

**The true sentence.** "KilnGuild refuses posts by agents, and the board of itch.io is reported to. For every place we hold to the rule that you post yourself."

## 13. The owner's words are presented as the friends' own words (T)

**Place.** The column heading of line 137, "in the words of a person who played", and the form `A: "…"`, `C: "…"` in lines 139 to 148.

**What is wrong.** In the notes the field "Their own words" is blank for all four. "In one word, it was controversial" and "boring to continue even after the day1" are the owner's summaries. Line 17 says that quotations are the owner's, and the heading takes it back.

**The true heading.** "The reason, in your words about the people who played".

## 14. Counts from other kinds of games stand as counts of this kind (T)

**Place.** Line 56, "For games in which one makes mischief and the other prevents it", and line 202.

**What is wrong.** Of the four games only Who's Your Daddy?! has both roles. Of the 45 reviews on being together, 32 speak of Hidden in Plain Sight, which stands in the sample for its evening of friends at one screen. Of the 29 on the animal, 26 speak of a game for one player, and so do 20 of the 49 on harm (`comparables/raw/tally.txt`). `COMPARABLES.md` line 36 says "No game here is the same kind in every point", and the report leaves this out. Line 202, "one party game of this kind came back for ten years", rests on one reviewer of Hidden in Plain Sight (P18).

**The true sentences.** "In reviews of four games that each share one part with ours …" and "One player writes that a party game for one screen is still the one to which that player returns most after ten years."

## 15. D's wish is counted twice with opposite signs (T)

**Place.** Lines 29, 44, 71 and 208.

**What is wrong.** The table gives D the wish for "more items or skills" in game 15. Line 44 says that D "wanted nothing that we had", and line 71 calls D's need unknown. The notes attribute the wish to the pair, and D's own answers are "None of them" and "Nearly most of games".

**The true sentence.** "The pair C and D asked for more items or skills. Which of the two said it is unknown, and D chose no game." Line 208, "C and D, whose wish it answers", needs the same care.

## 16. "So work on the look was right" takes a side without evidence (T)

**Place.** Line 125.

**What is wrong.** The owner had asked for a better picture, and after the evening the owner names "creepy art style" among what "delivered an awful feeling". The request was followed. Whether the work was right is the thing that the evening questioned.

**The true sentence.** "You had asked for a better picture. We delivered three looks with the same faces, D liked none of them, and the friend's wish for the store stayed a note."

## 17. The repair of Lift Your End! also touched its first round (T)

**Place.** Lines 46 and 127.

**What is wrong.** `lift-your-end/CHECKPOINT.md` line 20 records the new beginning behind a closed lane and the arrow under the glass. A and B met both and still gave up. That speaks more strongly against the team than the present sentence.

**The true sentence.** "We repaired the first round and the third. The pair that was new to the game gave up in spite of the first repair and never finished the third street."

## 18. Wishes of future players stand as facts (T)

**Place.** Lines 179, 189, 220 and 254, for example "now wants to see it work on the other one".

**What is wrong.** Line 173 says that people have tried none of it, and line 434 repeats it at the end. Each line "The loop" still reads as an observation. No sentence promises fun, and line 279 refuses that promise clearly.

**What resolves it.** The mark [guess] at each line "The loop". In line 434 "checked numbers" becomes "numbers from a model", because of findings 6 and 7.

---

# C. Permission and privacy

## 19. One decision is missing from the questions to the owner (T)

**Place.** Lines 337, 342, 348 and 352 to 360.

**What is wrong.** By `docs/ggj-2027/REHEARSAL-2.md` lines 196 and 198, the newcomers of 10 January meet the game of 2 January and test its open gates, and the repairs of 4 to 8 January are named by the readings of that day. The report parks that game on 3 January and puts Don't You Dare! in its place, while line 348 says that rehearsal 3 "stays".

**The sixth question.** "May rehearsal 3 run on Don't You Dare! in place of the game of 2 January? Gates 2 and 3 of that game then stay as the evening of 2 January leaves them."

All steps that publish, post, pay or sign up wait for the owner's word: questions 3 to 5 in lines 358 to 360, and the upload to itch.io after the owner has read its rules. I found no step that goes around the owner.

## 20. The folder should not be pushed whole (R)

**What is wrong.** The repository is public: GitHub's interface answers "public" for it, and a request without a login gets code 200. Anybody can read a pushed checkpoint branch.

- `comparables/sources/` and `comparables/raw/` hold other people's texts in full. `COMPARABLES.md` line 332 says that they are "not for publication". `venues-read/` holds full copies of web pages as well.
- `EVIDENCE.md` line 50 concludes from the pronouns who is a woman and who is a man, and narrows one answer down to A or B. It serves no conclusion of the report.
- `VENUES.md` line 218 sets the rule "No friend's words, name or message go online". The files quote the friends' answers throughout. The play logs on `main` do the same today, so the rule or the practice needs one decision by the owner.

**What resolves it.** Push the Markdown files, `models/`, `tools/` and the numbers in `data/`. Leave the three folders out, and take line 50 out of `EVIDENCE.md`.

---

# D. What I tried to refute and could not

| Claim | How it was tested | Result |
|---|---|---|
| The quotations of the owner | Read beside the notes (T) | Letter for letter in the places that I compared. "The car" read as the cat is declared in line 17 |
| 41 and 70 minutes from the first commit to the file | `git log` on both branches (R) | 17:49 to 18:30, and 17:35 to 18:45 UTC |
| Sixteen games on the starter, five of them within 24 hours | Scaffold commits, and the step back of 29 December at 18:54 UTC (R) | Eleven before it and five after it, the last at 17:49 UTC on 30 December |
| "No person has played any of the five builds", and 20:16 UTC | `RESTART.md` lines 102, 109 and 277 (T) | Both stand there |
| No rule and no text lets a player buy the shop | Search in `src/` of the played commit (R) | True. "Buy" concerns tools alone |
| Nothing won is there on the next day | Search for browser storage in the six `src/` folders (R) | None is used |
| Same Potato: 1,000 new coins, a limit of 20 to 200, no count | `tuning.js`, `over-scene.js` (R) | True. Don't You Dare! keeps its count |
| 27% to 41% and 2.4% on the titles | `data/last-look-titles.txt` (T) | 28.7, 40.7, 34.4 and 27.5. The figures of Mind the Neighbours could not be measured alone, and the report says "that could be measured" |
| The glass breaks while the picture shows a gap | `data/lift-timing.json` and `lift-timing-near.json` (T), hand height (R) | True in all seven tries that reached the moment. Six tries did not reach it |
| 55% of day 1 without an answer to a key | `data/neighbours-motion.txt` (T) | 33.2 of 60.7 seconds, from one scripted day |
| 35 of 100 first rounds for strangers | `lift-your-end/DESIGN.md` line 175 (T) | True |
| The counts of reviews: 49, 45, 29, 43, 15, 47, 40, 31, and 54 of 290 | `comparables/raw/tally.txt` (T), `check_quotes.py` (R) | The counts agree. Of 122 passages in quotation marks 112 were found word for word, and the other ten are the team's own sentences |
| The figures of the three models | All three run again (R) | The outputs are identical |
| A defect called absent or repaired that the evidence shows | The report beside `DEFECTS.md` and `LAST-LOOK.md` (T) | No false claim of a repair. "Nobody named a fault in its picture" (line 155) is true of the notes. It should add that the team's own look found a plate on the butler's face and the teapot on the cat's mouth |

The order of the three games is the team's view, and lines 153 to 159 give its reasons openly. The notes support the cat with a laugh, one "one more" and one wish for more.

# E. What I did not check, and what remains for people

- I read no web page again. The sentences on prices and rules of the places rest on the copies in `venues-read/`, and the rules of itch.io and Reddit remain second-hand.
- I did not repeat the coding of the 757 reviews. One agent gave each review its reasons once.
- I opened no frame and played no game in a browser.
- Line 165 asks for an answer to a press with nothing in reach. `dont-you-dare/DESIGN.md` line 28 says that "a sign says so" already. I did not settle which of the two is true of the played file, and a script with one key press can.
- For people: whether the faces are creepy, which title was covered, what "the sum lighting" means, D's reasons, how the cat feels against the computer, and whether any of the three changes makes somebody start another round.

**Closing verdict: the report holds after the listed corrections.** Findings 1 to 8 and 19 should be repaired before the owner answers the questions in lines 352 to 360. Finding 20 should be settled before anything is pushed.

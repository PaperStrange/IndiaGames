# Check of the 2024 pitches, theme "Make Me Laugh"

| | |
|---|---|
| Checked by | `game-master`, 22 December 2026 |
| Pitches | [`pitches.md`](pitches.md) |
| Measured against | `docs/knowledge/game-design.md`, `docs/knowledge/play-notes.md` and `docs/ggj-2027/RESEARCH.md` on `origin/main` at `d91dcb8` |
| Evidence class | Agent arithmetic and agent models. Nobody has played any of the three. Every statement about fun, understanding or what a stranger says is a hypothesis. |
| Models | `check-curtain.py`, `check-curtain-repair.py`, `check-curtain-mark.py`, `check-chairs-and-smile.py` in this folder |

| Pitch | Verdict | Rank |
|---|---|---|
| 2024-2 Do Sit Down | repairable | 1 |
| 2024-1 The Last Ha | repairable | 2 |
| 2024-3 Careful With That Smile | repairable | 3 |

## 2024-1. The Last Ha

**Say back.** Yes, shortened to "laugh last and you win", because the proverb is already in the listener's head. The word lost is "before", and the curtain and the floor go with it. The sentence leaves open that a key does the laughing, so some visitors may laugh aloud at the laptop.

**Theme in the rule.** Partly. Two faces bark HA and HO, so a player names "laughing" or "the last laugh". "Make me" sits in the lit and the dark face, which reads as whose turn it is. Put a hit on a balloon in place of each HA and every rule still works: the laugh is carried by sound and picture over a duel of keeping something in the air.

**Second 5 and second 60.** Second 5: the left face is lit and the left player holds the finger up; the right player watches the hem and presses once. Second 60, in the third act of two patient players: the same, with turns of 1.4 seconds that shorten to 0.3. Nobody waits longer than one turn. After each slam both watch for about five seconds.

**Worked round.** Assumed, from the designer's model: stage height 1, start speed 0.25 per second, lift 0.35, speed × 1.06 per laugh, reaction 0.24 seconds or slower, timing noise 0.06 seconds.

| Laugh number | 0 | 8 | 16 | 24 | 28 |
|---|---|---|---|---|---|
| Seconds left for the rival after a press at the last moment | 1.40 | 0.88 | 0.55 | 0.35 | 0.27 |

- The act ends near laugh 30, when the time left meets the reaction time. For two patient players 97 of 100 acts end with less than 0.6 seconds on the clock, where the quicker hand decides. A player with a reaction of 0.20 seconds beats one with 0.28 seconds in 79 of 100 acts.
- Waiting earns nothing. With the same reaction for both, a press 0.18 seconds before the floor wins 50 of 100 acts against a press at once. A press aimed at 0.06 seconds before the floor loses 95 of 100.
- The pitch's figure of 58 to 42 for waiting comes from two reaction times inside its model: 0.305 seconds on average for the quick style, 0.288 for the patient style.
- Two strangers who both answer at once keep the hem in the upper 40 percent of the stage for 8.3 of the act's 10.1 seconds, so the bystander sees a curtain that hardly moves.
- Doing nothing loses an act in 4 seconds. Hammering the key, with a cough for each wrong press, wins 13 to 17 of 100.

**Hour six.** The Must list fits: two keys, one moving curtain, a turn state and two voices, with no steering and no physics. Cut first: the voice that grows with lateness; two voices at a fixed size carry the first playable.

**Nearest known.** Lethal League (2014), as far as I know: players send one ball back and forth, each hit makes it faster, and the one who misses is out. The two interlocking voices and the stage that closes like a mouth are this pitch's own. The brave wait, which the pitch names as its difference, needs the repair below. A search for "curtain" in the 2024 entries shows eight, none with this rule.

**Weakest point.** The rule pays nothing for a brave wait: between two people with the same reaction the win share stays at 50 percent, and the act is decided by hand speed in its last third of a second.

**Repair.** Each laugh leaves a line at the height of the hem, and the next laugh counts only below that line; a press above it coughs. Modelled with start speed 0.35 and the other numbers unchanged:

| | Timing noise 0.06 s | Timing noise 0.12 s |
|---|---|---|
| A player who uses 55 percent of the room left, against one who uses 10 percent | wins 72 of 100 | wins 59 of 100 |
| Share of the room that does best | 55 to 70 percent | 55 to 70 percent |
| Acts lost while a wait was still a choice | 67 to 100 of 100 | 84 to 100 of 100 |
| Length of an act | 4.7 to 9.1 s, longest 12.8 s | 4.7 to 8.0 s, longest 11.5 s |

Hammering wins 21 to 30 of 100. The acts shorten, so the round goes to five teeth: 5 to 9 acts of about 11 seconds with their endings, 55 to 100 seconds. The price: an act holds 2 to 12 laughs where the pitch had about 31, so the accelerating laugh that is its strength becomes shorter.

**Verdict.** Repairable.

## 2024-2. Do Sit Down

**Say back.** Yes: "one hides a whoopee cushion, the other one sits". The words lost are "shut your eyes", and the sentence says nothing of the neighbour's face, which is where the game is played.

**Theme in the rule.** The rule carries the theme and the screen keeps silent about it. A pair that looked at each other says "don't laugh" or "poker face". A shy pair says "guess the chair". On the screen are a mask with covered eyes, a cushion, a guest and an uproar; no figure laughs and no line asks for a laugh.

**Second 5 and second 60.** Second 5: the left player sits with closed eyes, the right player slides the glove along the chairs. Second 60 is inside the third turn (turns of 27 seconds), so both do the same again. The player with closed eyes waits 7 of every 54 seconds, and has a question to wait with. While guests are seated, the one who hid has a glove to pat with and a face to keep still.

**Worked round.** Assumed: five chairs, the cushion under each with the same chance, the turn ends with the noise, hats already won stay.

One turn: the cushion is under chair 4. Guests sit on chairs 1, 2 and 3 with a "tok" each, three hats. The fourth guest has chairs 4 and 5 left and meets the noise with a chance of one in two.

| How the turn is played | Hats per turn | Turns with the noise | Turns with neither a laugh nor the noise |
|---|---|---|---|
| Guessing, four guests seated | 2.0 | 80 % | 20 % |
| Guessing, the clock ends with the third guest | 1.8 | 60 % | 40 % |
| Guessing, the clock ends with the second guest | 1.4 | 40 % | 60 % |
| No key touched, one guest sits where he hovers | 0.8 | 20 % | 80 % |
| Looking; the neighbour leaks half the time, 10 % false laughs | 2.8 | 53 % | 7 % |
| Looking; the neighbour leaks 80 %, 10 % false laughs | 3.4 | 32 % | 3 % |

- The promised moment comes, and so does its counterpart. The better the face is read, the rarer the noise, and the laugh that gave the chair away has already happened. This is the strongest result among the three pitches.
- Reading pays: 2.0 hats for a guess, up to 3.4 for a look.
- Doing nothing loses: 0.8 hats. Seating the two outer chairs first gives 2.0 hats against an even hider and 3.0 against one who avoids the outer chairs, and the hider answers it by using an outer chair once.
- The 80 percent need all four guests seated. With a walk of 0.45 seconds per chair, 1.0 to lower, 0.5 to look, 0.4 to rise and 0.6 for the next guest, four guests with one look each take 12.0 seconds and each refused chair 2.4 more. Two refused chairs come to 16.8 seconds against a clock of 16. A clock of 20 seconds holds them, and the round is then about 124 seconds.
- The Must list has to say that hats stay after the noise. When they stay, two guessing players tie in 14 of 100 rounds; when the noise takes the turn's hats, in 51 of 100. A tie needs its own rule in the Must list.
- Open eyes give 4 hats every turn. The neighbour and the watchers see it, and card G-9 supports leaving that to the people in the room.

**Hour six.** The Must list fits: one row of chairs, two roles on two key sets, timers and a count, with no physics and no opponent to program. Cut first: the hat, monocle and shoes that fly; the noise and the guests who leap up stay.

**Nearest known.** The last two cards of Old Maid (ババ抜き, 抽乌龟): the answer is on the holder's face, and a card pushed up is the lure, as the glove's pat is here. Among awarded jam games, Ballroom Break-in (popular vote, Malta 2026): two people at one computer, a ballroom, one hides from the other. This pitch is distinct through a secret that the whole table shares, a slow sit that teases, and an answer that is outside the screen. A state banquet in place of a ballroom keeps the setting apart as well. In the 2024 entries, "Don't laugh Chanllenge" asks each partner to make the other laugh, and Laughapalooza throws a fart pillow on a chair; both are known here from their descriptions only.

**Weakest point.** The screen asks for neither of the two acts the rule depends on: the pink cushion is visible at second 0, before a stranger knows to shut the eyes, and nothing says that the answer is on the neighbour's face.

**Repair.** One gate and two lines of text. The turn waits under "Shut your eyes and hold Space" (Enter for the right player), and the glove shows the cushion only while the key is held. At the gong the line changes to "Make them laugh. Their face knows." The held key also gives the waiting player an action, and the second line puts the theme's words on the screen at the moment they are the rule.

**Verdict.** Repairable, and the nearest of the three to strong.

## 2024-3. Careful With That Smile

**Say back.** Yes, nearly whole: "carry a smile to a sad giant, and upside down he cries". The word lost is "together".

**Theme in the rule.** Yes, the clearest of the three. The giant has no mouth, he gets one, and he roars or he cries, so a player says "we have to make him laugh" without a line of text. Take the smile away and the rule has no right and wrong side.

**Second 5 and second 60.** Second 5: both steer up the street to the cheeks. Second 60, at the pitch's own pace of about 11 seconds per giant: both steer towards the sixth giant, whose pose the pitch leaves open. At the gap one waits about a second while the other passes. The arc drags the partner along, so one active player can pull a passive one through much of the way.

**Worked round.** Assumed: 420 world px per second from the starter, 490 px from the van to the cheeks, cheeks 260 px apart, the arc's belly always on the same side of the line from player 1 to player 2.

| Giant | Player 1 has to stand |
|---|---|
| Upright | left |
| On his side, chin to the right | at the bottom |
| Head-down | right |

- The poses turn by a quarter each time, so the habit of giant 1 has no use at giant 2, and the pair has to think there already. I assume a chance of one in two at giant 2, 10 percent after a lesson and 80 percent for a pair that was only lucky. The first frown then comes at giant 2 in 50 of 100 first rounds, at giant 3 in 23, and at neither in 28. The promised moment, "what worked twice now makes him cry", belongs to the 23.
- One sentence solves every giant: the belly points away from the eyes. A pair that has found it has no decision left, in this round and in the next.
- A practised pair needs about 4.2 seconds per giant, 21 in 90 seconds; at 11 seconds per giant it is 8. The Must list holds three, and the opening uses them up by second 35, so 55 of the 90 seconds have no content stated.
- Doing nothing scores 0 and nobody loses; the round simply ends.
- Both players can hold two steering keys at once, four on one keyboard. Some laptop keyboards drop keys in such combinations, and the starter's own list of open points has two people at one physical keyboard on it. The other two pitches need at most two keys at once.

**Hour six.** At risk as written: the arc with its fixed belly side, its contact with the bar through five test points, three poses and the flood are all new to the starter, and the corner of the bar is unproven. Cut first: the giant on his side.

**Nearest known.** The Stretchers (Switch, 2019), known here from search summaries: two players carry patients on one stretcher. Moving Out (2020), as far as I know: two players carry furniture through doors. This pitch is distinct through a load that means one thing one way up and its opposite the other way up.

**Weakest point.** The one decision has two answers and a single mistake teaches it for good, so the tears come about once per pair and the remaining time is carrying.

**Repair.** One rule takes the place of the giant on his side: from the third giant on, the giant turns over when the pair comes within one arc's length of his cheeks. Two upright giants build the habit, and the third breaks it (80 of 100 first rounds with the same assumed 80 percent). After that the two have to change places at every giant, along a half circle of about 408 px or one second each, and they have to agree aloud on which way round.

**Verdict.** Repairable. It ranks third because its repair is untested, its arc is the least proven piece of the three, and four held keys are a risk at a booth.

## Against the cards

| Card | The Last Ha | Do Sit Down | Careful With That Smile |
|---|---|---|---|
| G-1, a sentence that amuses | open: a proverb, little to picture | supported: a prank people know | supported: one picture |
| G-2, the theme is the rule | contradicted in part: the balloon test | supported by the rule, open on the screen | supported |
| G-3, people in the room | supported | supported, the watchers included | supported |
| G-4, a failure is the player's own doing | contradicted: the act ends on reaction time; supported after the repair | supported when the player looked, open when the player guessed | supported |
| G-6, arithmetic before code | the wait has no price that pays | the numbers produce the moment | the moment comes about once |
| G-10 and G-11, a social act and the moment two people turn to each other | open: both watch the hem | supported: this is the whole game | supported: orders shouted at the gap |

Test T3 of `play-notes.md`: the table "Rule tricks by genre" holds no trick from the owner, so none of the three can be traced to one.

## One find nobody asked for

Old Maid ends with two cards and one face. Do Sit Down has the same end with five chairs and four guests, and one chair is always left over. When all four guests sit in silence, that chair is the one with the cushion, and it could belong to the host who hid it: he has to sit down as well. The noise would then come in every turn, and the turn decides whose guest or host it is. This is an idea for the Should list, with no test behind it.

## Next study and the owner's question

Next study: item 9 of the study list, parlour games played with a face, starting with Old Maid and the bluff of the raised card, because the first-ranked pitch rests on it.

For the owner's hands, with five paper cups, a coin and one other person, four turns: before you lifted a cup, did you look at the cup or at the face?

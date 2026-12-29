# Check of pitch 2, "That's My Cat!"

Start 00:13:53 UTC on 29 December 2026 (hour 0:13 of the run), end 00:26 UTC (hour 0:26). Two people at one device. Evidence class: agent model and an agent's reading. Nobody has played this. Every sentence on fun or understanding is a hypothesis.

**Word: repairable.** As written, a player who rattles whenever the key is free wins 59.5% to 38.5% against the best plan of my model, so condition 4 of Q5 is missed. With the two changes below the same player wins 4.0% to 94.5%, and all four conditions hold.

## The changes, in the numbers of the rule

1. **An empty tin costs the line.** When no cat that can hear stands within 170 px, the tin rattles, and every cat that follows the caller sits down where it is as a free cat. The price is paid in cats, like every other mishap of the pitch. Proposed sign: the tin is turned upside down, and the line sits down in one move.
2. **The next rattle is possible after 0.8 seconds** (1.2 in the pitch).

Three changes to the picture, which no model measures:

3. A cat that answers a rattle wears a scarf in the caller's colour from that moment until it sits down free. Without it the owner of a cat shows only by the ring it lies in or the line it walks in, and two lines cross in the middle about once a second.
4. Cats that follow one caller all stop at 46 px on the same side, and they move in at the edge of the ring. In the model they stand on one spot. The build gives each a place of its own in the line and on the mat.
5. The lesson "Your neighbour has some. Go and rattle there!" stays, and the first rattle of the round that brings nothing already shows it.

Command for other values: `node table.js '{"emptyDrops":true,"callPauseSeconds":0.8,"emptyPauseSeconds":0.8}' '{"back":0.2}' full` in `models/check-2/`. The rule stands in `cats-rule.js`. The odd plans: `node odd.js '<rule>' '<Act>'`.

## Limits

| Limit | Reading |
|---|---|
| 1. They act on each other | Kept: 96.8 cats a round leave the rival's door (88.3 after the changes) |
| 2. Both from the opening second | Kept |
| 3. 60 to 90 s | Kept: 75 s |
| 4. One key beside steering | Kept: one short press |
| 5. No theme word | Kept. Title: "That's My Cat!". Counted thing: "Cats". A person who has read only these two would write "cats" or "stealing". The words "home", "house" and "where they live" stay out of the counter and the lessons in all three languages; the label is "Cats", without "at home". "Front door" stands in the sentence of the booth and stays off the screen |

## Numbers

| | Designer | My model, pitch as written | My model, after the changes | Limit |
|---|---|---|---|---|
| N1, Act against Wait | 96.0 : 1.5 | 100 : 0 | 100 : 0 | Lead of 15 |
| N2, by second 15 | 100%, 79.8 a round, first at 3.3 s | 100%, 96.8 a round, first at 3.3 s | 100%, 88.3 a round, first at 3.3 s | 90% |
| N3 | 3 and 2 | Agreed by reading: lit door, sleeping cats, line; tin with ring, cats that get up | The same | One each |
| E2, turned by a press | 282 of 1000 | 410 of 1000 | 604 of 1000 | 100 |

E2 has a second side. After the changes the player who leads ten seconds before the end loses more often than not. The lead changes hands all the time, so the first 65 seconds may feel as if they do not count. This is a doubt for the first play.

## The table for Q5

"Act" is the plan "far" of `cats-rule.js`: it goes to the group of cats with the most worth for each second of the way, where a cat that lives with the rival counts three, a cat that follows the rival two and a free cat one; it counts the time until ears are up and the time left; it waits for a further cat that is about to come into reach; and it calls 0.3 to 0.4 seconds after a cat can be called. It beats a plan written after the designer's text by 98 to 2 of 100 rounds. "Act" changed twice in the search, the second time to a plan that weighs the way back less (`back` 0.2, 67 to 33 of 100 against the one before, after the changes). "Wait" loses every round in both forms; the one that answers is used.

### The pitch as written (Act with `back` 0.5)

| Row wins : column wins, percent of 200 | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 45.0 : 53.0 | 100 : 0 | 53.0 : 46.0 |
| Wait | 0 : 100 | not measured | not measured |
| Stay behind | 46.0 : 53.0 | not measured | not measured |
| By the clock, 1.2 s, plan a | **59.5 : 38.5** | not measured | not measured |
| By the clock, 2.5 s, plan b | 42.0 : 55.0 | not measured | not measured |
| By the clock, 5 s, plan b | 45.0 : 53.0 | not measured | not measured |

Condition 4 is missed: "Act" wins 49 against itself on average, and the row on the pause wins 59.5, which is 10.5 more. The designer's 23.0% for this row rests on an "Act" that looks less far ahead.

### After the changes (Act with `back` 0.2)

| Row wins : column wins, percent of 200 | Act | Wait | Stay behind |
|---|---|---|---|
| Act | 50.0 : 50.0 | 100 : 0 | 48.5 : 51.5 |
| Wait | 0 : 100 | 0 : 0, all draws | 1.0 : 96.0 |
| Stay behind | 52.0 : 47.5 | 94.5 : 2.0 | 48.0 : 43.0 |
| By the clock, 0.8 s, plan b (a: 4.0 : 94.5) | 50.5 : 49.5 | 100 : 0 | 51.0 : 49.0 |
| By the clock, 2.5 s, plan b (a: 0 : 100) | 52.0 : 48.0 | 100 : 0 | 51.0 : 49.0 |
| By the clock, 5 s, plan a, (b) changes no round | 0 : 100 | 43.5 : 44.5 | 0 : 100 |

1. Kept: 100 to 0. 2. Kept: two who wait win 0 rounds together, two who act win 100. 3. Kept: 52.0 against 50.0. 4. Kept: the highest row wins 52.0 against 50.0.

"Stay behind" is as good as "Act" within chance. The pitch has no help for the trailing player, and this again says that the last seconds decide most rounds.

### E1

Passed after the changes: 66 pairs of 11 plans, 100 rounds each, 6600 rounds with a winner or a draw, the longest 75.00 s. For the pitch as written E1 is not measured. By reading the rule, the clock of 75 s is the only end of a round, no state stops it, and the comparison of living cats, then of following cats, names a winner or a draw in every case. The tables above hold only rounds of 75 s.

The cells that read "not measured" for the pitch as written, and its numbers with `back` 0.2 as "Act", were open at the clock limit. The text as written is out by condition 4 already. The conditions with the earlier two plans as "Act" after the changes are also not measured.

No player ever loses anything in a round where nobody steers or presses, so the first mishap below five seconds cannot occur; the round ends in a draw at 2 : 2 cats.

## The odd plans (100 rounds each)

| Plan | As written | After the changes |
|---|---|---|
| Stand on the own mat, 100 px or 200 px in front of it, and press | 0 : 100 | 0 : 100 |
| Stand at the rival's mat and press, from second 0, 10, 60 or 70 | 0 : 100 | 0 : 100 |
| Undo, goes after each cat that was taken | 27 : 69 | 4 : 96 |
| Carry three before going back | 16 : 84 | 37 : 63 |

After the changes measured against the "Act" of `back` 0.5; as written against the first far plan (`robbery` 1, `chase` 0.5), and the 98 to 2 above as well. A plan with a big preparation does not exist in this pitch.

**A warning for tuning.** With a pause of 0.3 seconds a player who stands at the rival's mat from the first second and presses all the time ends 82 of 100 rounds at 0 : 0. The pause stays at 0.8 seconds.

## The press of a newcomer

| 200 rounds against Act | As written | After the changes |
|---|---|---|
| Rounds won | 0 | 0 |
| Presses | 63.0 | 94.0 |
| Presses that bring a cat | 1.1 | 1.0 |
| Presses that take a cat from the rival | 0.0 | 0.0 |
| Cats at the end | 0.0 : 9.0 | 0.0 : 9.0 |

The first press brings the free cat in front of the mat, so the first thing a stranger tries works. After that the rattles bring nothing: the own cats have been called away and are gone before their ears are up. The rule cancels no press; there is no cat in reach. The lesson that sends the player to the neighbour's door is therefore needed.

I tried a cover as well: a rattle on the own mat lays the ears of the two or three nearest own cats flat. With a pause of 0.3 seconds a player who stands 100 px in front of the mat and presses all the time then wins 63 to 35 of 100, so this rule stays out.

## Q1 to Q8

- **Q1, Q2, Q3, Q8:** a passer-by can describe the pictures, and the shout has a reason from second 3.3. With 88 to 97 cats a round changing doors, more than one a second, a bystander may lose count. The scarf of change 3 answers who called which cat.
- **Q4:** kept.
- **Q5:** the raid beats waiting, from second 3 to the end.
- **Q6: the pitch's worst value is too low.** The designer's 41 rattles are the mean of the presser (63) and the rival (about 20). As written, constant pressing gives 63 rattles of 1.2 s, which is the whole round, 100%; "Act" has 25.6 rattles, 31 s, 41%. After the changes: "Act" 35.8 rattles, 29 s, 38%; constant pressing again 100% by this way of counting, in stretches of at most 0.8 s in place of 1.2. No player is ever out, and steering works in every second, so the doubt that Q6 names does not apply. With 7.5 presses a second about one press in six rattles after the changes, and one in nine before.
- **Q7:** the danger lies away from the watched spot, and the call names a fact. The way from one yard to the other takes about 2.1 s, and the owner of the yard needs about the same time to come back. A call that comes after the rival has left the middle is late. The best answer changes with who carries cats, so the word is no order. Weak side: nobody can guard a yard, because the own rattle does nothing for cats at the own mat. The answer to the call is to steal them back.

## Tests against the cards

- **G-6:** speeds: cats 300, players 260, so a line always keeps up. From the rival's mat to the own ring takes about 2.3 to 2.5 s, and ears stay flat for 2.5 s: a thief who goes straight back cannot be robbed on the way. The robbed one can call again the moment after the cats lie down.
- **G-16:** no help for the trailing player. **G-18:** nobody is ever out.
- **G-20 to G-24:** answered under Q7. The seconds of the window are open until people play.
- **The owner's rule tricks (T3):** this pitch builds on none of the three.

## Where the model decides what the text leaves open

| Place | Value in my model |
|---|---|
| A free cat that strolls into a yard | It does not count and does not lie down. It happens for 0.1 to 0.2 cat-seconds a round. A person cannot see why it does not count: proposed line: a stroll turns round at the ring |
| Where a cat lies down | At the spot where it crosses the ring |
| Living cats, and who can call them | The ears of the last call go on running after it moved in; then the rival can call it |
| A cat that follows the rival | Can be called away once its ears are up |
| A cat that already follows the caller | Hears again when its ears are up, takes one of the three places, and its 5 seconds start again. For an empty tin it counts as a cat that hears |
| Own cats at the mat and an empty tin | They do not count as cats that hear |
| A line whose caller stands in the rival's ring | It does not move in there |
| The order inside one step | Players move, calls are read, then cats move |
| Edge for strolling cats | 20 px inside the field |
| A press that comes in the pause | Lost; it is not kept for later |

## Shares of the roles

They have no meaning here: both players have the same act from the first second, and no danger, turn or object belongs to one player at a time.

## Proposed cards (this file only)

- **A model of a rule with a free key measures "press whenever it is free" again after every stronger "Act".** Here that row read 23.0% against the first "Act" and 59.5% with a further-looking plan on both sides. The steering carried the win, and the press had no price. Agent model; hypothesis.
- **A price for an empty press lets the pause of the key be shorter.** Losing the line on an empty rattle took constant pressing from 59.5% to 4.0% while the pause went from 1.2 to 0.8 s. Agent model; hypothesis.
- **E2 can be too high.** At 604 turned rounds of 1000 the lead at ten seconds says nothing about the winner. The sheet has a lower limit only. Agent model; hypothesis.
- **A mean over exchanged seats is written for the plan and not for the seat.** A count of presses that mixes both players hid the worst case of Q6. Agent measurement.

## The question for a person's play

Does the lead before the last ten seconds matter to the two players, or do they feel that only the last raid counts?

# Lessons from play: "Bless You!"

Written by `game-master` on 26 December 2026. All play is automated demo QA: two cold plays by agents on the session build, and duels between bots. Nobody has played, so every statement about fun or understanding is a hypothesis. The cards are drafts, and the routine queue gives them their ids or drops them.

## What the play showed

| Seen | Reading |
|---|---|
| First play: 0 hits and a draw in round one; the goal stayed unknown until a result with a winner. Second play, after each result line stated the goal: guessed at 24 s from "+5 / -5", read at 85 s | The goal reached the player through an event and a result. The time before the first hit has to carry it too |
| At 24 s: "Is a high germ number good or bad?" The "+1" on both figures every 5 s puzzled one player | A counter that rises looks like a score. The line "Fewest germs wins!" stands on the title in `src/locales.js` now; neither play tested it |
| Both players used the verb from the title line "hold Space, let go" | One line with the key and the act was enough for two agents |
| Full sneezes at 224 and 239 px moved nothing, and neither player knew the reach | A full sneeze reaches 280 px, so the distance was within reach. By the rule, the direction (30 degrees to each side) or the 1.2 s of protection lost them. The notes do not say which, and the player was not told either |
| A breath bursts out by itself at 4.0 s and no text says so. "Spikes? Let go!" shows with no breath held | The one line about letting go comes at a moment when it cannot be followed |
| With early sneezes alone, 20 hits move 20 germs and the result says "Big sneezes 0, Hits 0" | The result counts full hits and calls them "Hits" |
| Words for the theme: "Sneeze", "Contagious"; "Sneezing, or having a cold", "Passing it on. Giving someone your cold." | The second pair holds "passing it on", which is close to Transmission. Gate 2 stays "not tested": it asks for a person |
| Bots, 200 rounds a cell: "Act" against "Walk in" 66.5 to 32.5 at 60 steps a second, 43 to 57 at 30. Between two "Act" 39% of the full sneezes miss | `play-scene.js` gives each frame's own length to `advanceRound`, so the frame rate of the laptop is the step length of the rule |

## Card drafts

| Draft | Lesson | Evidence | How to apply it | Status |
|---|---|---|---|---|
| L-1 | A counter whose good direction is down needs its goal in words before the first event, because a rising number looks like a score. | Agent measurement, automated demo QA: two cold plays of "Bless You!" on 26 December 2026, recorded in this file. One player asked at 24 s whether a high number is good; one knew no goal in a round without a hit. | Changes the title and the counter of `bless-you`, and the title text that `writer-localizer` writes for every jam game: the title names what wins ("Fewest germs wins!"), and the counter marks who leads. The cold player is asked for the goal before the first hit. | Hypothesis |
| L-2 | An act that costs seconds of preparation has to show why it moved nothing. Reach, direction and protection are three reasons, and a player who sees one picture for all of them learns none. | Agent measurement, automated demo QA: full sneezes at 224 and 239 px, inside the reach of 280 px, moved nothing, and neither player knew the reach. Agent measurement by `node tests/bot-duels.mjs`: 39% of the full sneezes miss between two "Act", so a miss is a usual event. | Changes the feedback of a miss in `bless-you`, for `gameplay-engineer` and `game-artist`: a sneeze at a protected figure gets its own sign at the ring, and the cloud keeps showing reach and direction. For every pitch with a prepared act, `game-designer` lists each reason for a miss with its sign. | Hypothesis |
| L-3 | A result table counts every act that moved the score. A player who scored through a small act and reads zero is told that the play did not count. | Agent measurement, automated demo QA: 20 hits by early sneezes moved 20 germs, and the result read "Big sneezes 0, Hits 0". In `src/locales.js` "Hits" takes `fullHits`. | Changes the result line of `bless-you`: "Hits" counts all hits, or the label reads "Big hits". For every game `playtester` plays one round with the small act alone and compares the result with the events. | Confirmed for this build by reading the code; hypothesis for what a player feels |
| L-4 | A rule for a duel is measured at the step length that the game runs, and at half that rate. When the leading plan changes, the rule runs on a fixed step before anyone tunes it. | Agent measurement: "Act" against "Walk in" 66.5 to 32.5 at 60 steps a second (`node tests/bot-duels.mjs`, run again at `3ca1695`) and 43 to 57 at 30 (the lead's record of the day). With 200 rounds a cell the 14 points at 30 are close to chance, and the change of 48 points between the two rates is far above it. The cause inside the rule is not known. | Changes `src/scenes/play-scene.js` of `bless-you`, and the starter's play scene if it does the same: `advanceRound` gets steps of 1/60 s and the scene carries the rest of a frame over. Models of a pitch use 1/60 s. This goes beside G-36, whose plans are measured with the same step. | Hypothesis for other rules; measured for this one |

## Hypotheses for the design record, in order

1. **People know the goal before the first hit.** With "Fewest germs wins!" on the title, both people at the table can say who is ahead when asked after the first round. When one of them cannot, the counter is the next thing to change. This comes first, because the choice between holding and sneezing has no meaning without the goal.
2. **People see a breath that is nearly full and get away in time.** Between 25% and 67% of the full sneezes miss, and the players can name why. A share inside that range with no reason named is chance, and L-2 is then the repair.
3. **Holding back for the big sneeze is what people choose and enjoy.** They make more full sneezes than early ones in round two. When a chain of early sneezes wins instead, the promise of the title is broken; the model gives that chain 67% against "Act".

## What to watch two people for

The watcher gives no explanation and writes the second and the player's own words.

| Watch | Write down |
|---|---|
| The goal | The second at which each person says or shows that fewer germs is better, and what they looked at. After round one: "Who was ahead, and why?" |
| The first sneeze | The second of each player's first full sneeze, and whether they let go early because of "Spikes? Let go!" |
| The burst at 4.0 s | Each time it happens: a laugh, a surprise, or "I did not press that" |
| A miss | Full sneezes and misses for each player. What the player says after a miss: too far, wrong way, or protected |
| Getting away | Whether a purple face makes the other one run, and who looks at the rival's face at all |
| Early sneezes in a row | The longest chain, who makes it, and whether the other one still laughs (G-35) |
| Calls (G-21, G-23, G-24) | Whether the player or a watcher calls out at a purple face, the seconds from purple to the call and to the answering press, and whether a name is in the call |
| Waiting (G-30) | What the first person does until the second one sits down |
| The end | Who asks for another round, and the word for the theme, asked last and with no hint |

Before they start, note the frame rate of that laptop, because of L-4.

**The one question for the owner's play:** when your friend's face turns purple, do you run, sneeze first, or not notice?

## A find that nobody asked for

The children's game of musical statues, from the team's general knowledge and with no source read: the music stops, and everyone holds still in the silence. The game already goes quiet while a face turns purple. What the team could do with it: ask the two players afterwards whether they heard the quiet, and whether it told them to run. A yes would make silence a warning sign that works without looking at the rival. A study item for `/learn`: one source read in full on the use of silence as a signal in playground games. It fits next because it bears on the window of G-21.

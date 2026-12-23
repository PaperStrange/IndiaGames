# Critic: what the 3D study lacks

Written on 23 December 2026, after reading in full `BRIEF.md`, the four ground sheets, the three directions and `judgement.md`.

Evidence classes: **[S]** source read in full; **[S, part]** named passages read; **[M]** measurement made for this file, in `critic-run/`; **[C]** calculation; **[I]** inference of this author. `docs/` is on `main` at `78ee434`. The items stand in order of weight.

## 1. The case that 3D is the wrong spend was never argued, so question 1 is open

- Question 1 of the brief asks where 3D would raise engagement and at what cost. The judgement writes that no source shows an effect and no person has played this game. It still books T4 to T8, and places the first players after version 0.4.0 is published. [S]
- No text sets 3D beside another use of the same work: the visible water of T2, a rewrite of the words, or a first human session. The judgement itself says that 3D answers none of the complaint about words. [S]
- The game's own cards put other work first. TN-17, the first human observations, is unbooked. TN-14, the choice of the game's core, stands at "no favorite selected". (`docs/games/toms-notebook/TODO.md` [S, part]) No direction and no judgement names either card.
- The total cost is missing. T1 to T8 name about 15 agent briefs [C]. The plan measures 1.0 to 1.7 points of a week for each brief (`docs/jam-readiness-2026-12-23/PLAN.md`, "Usage" [S, part]), which gives about 15 to 26 points, before any repair. [C]

**What to do:** put this case in front of the owner beside the sample. Make version 0.3.1 first. Ask the owner whether one or two people may play it cold for five minutes, for example after the sitting planned by 28 December, with one question on record: does the player start another page without being asked? T4 waits for that reading as well as for the owner's yes. State the cost in points next to the question.

## 2. The deciding question favours the furrow

- Three of the four answers in section 3 of the judgement continue with 3D; one ends it. "No difference" and "I would draw no second line in either" have no row. [S]
- The owner asked for 3D, sees the new view under its own name beside the old one, and gets five things to try, most of which exist only in the furrow: the leaf, the tipping, the light, the growth. The question then asks about a second line, which these extras influence. [I]
- One look on the first day measures novelty. The Furrow's own third risk says that "a lit pad can be admired once". No second look is planned. [S]

**What to do:** add the two missing answers, both ending the 3D work for this game. Give "Print" the same leaves and the same page turn button, so that only depth differs. Let the owner draw in "Print" first. Ask again two days later, and count which view the owner opens without being told. Keep the expected answer in the record and off the page.

## 3. The main reason for the ranking was accepted without a test, and it fits one page of three

- The Furrow leads because "one cross-section explains all three rules". The judgement marks this as inference and then rests the first place on it. [S]
- On page 1 the shape helps: water runs in a groove. On page 2 ash that slides or falls would fill a groove, and a rim of 7 units on a page of 840 is a low fence. On page 3 a flying moth has no reason to stop at a groove in the paper. There a standing wall, as in Raised Ink or Low Lamp, explains the rule better. [I]
- The live sample shows page 1 alone, the page where the claim is strongest. Pages 2 and 3 come in T6, after the owner's yes and after the scene module. [S]

**What to do:** put page 3 into the sample as well. Ask a person who has not seen the rule to say, before any test, what the groove does to water and what it does to the moth. If the second answer is "nothing", the ranking has to be made again.

## 4. The exit test "Light" passes on the build whose light does not answer to tipping

- The test asks that "at one place on a rim the shade differs between a tilt of 0 and of 25 degrees". The judgement found that the present probe leaves the tilt out of its light. [S]
- That same probe passes. In 11 of 12 line directions, at both page widths, between 6 and 29 samples of paper beside the line change their shade between the two tilts. The cause is the shifted view through the relief. [M, `node critic-run/rim.mjs object-run` and `judge-light`, tilt 0 and 25]
- The rule test has a related weakness: `design-object.md` builds the sample's rule "after `engine.ts`". If the lines are copied, equal verdicts are close to certain. It guards against copying errors only. [I]

**What to do:** test the light with the view held still: change the tilt in the light calculation alone, and require that the lit rim and the shaded rim move in opposite directions by a stated amount. The test must fail on `object-run/scene.js` as it is today, and this failure is recorded first.

## 5. The contrast 3.82 is the lower limit written into the shader, and the rim is thinner than the new limit on a telephone

- All 144 readings are the one value 3.82, in the author's run and in the judgement's second run. The shader clamps the shade at 0.5 of the paper value, and paper at that value gives about 3.8 to 1. [S `object-run/scene.js`; M from both result files] So the reading shows that one sample on each side reached the clamp. It cannot show how visible the edge is, and "Holds" in the judgement says more than was measured.
- The shade that one part of the relief throws on another stops at 0.62, which gives 2.6 to 1. [C]
- At 354 px width the band with at least 3 to 1 is only 0.63 CSS px wide on one side for lines at 60 and 120 degrees, and 0.84 px at 30, 90 and 150 degrees. The judgement's own limit is 1 px. The samples are 0.21 px apart. [M, `critic-run/rim.mjs`]
- The author's answer to a quieter pink widens the groove and narrows the rims, which makes this band thinner still. [I]

**What to do:** replace the claim with the measured width. Before T1 is built, settle groove and rim widths that pass at 354 px, including the wider groove of 18 units, or record that The Furrow fails there.

## 6. The growth test repeats the lines that shaped the rule, and the rule rewards a shaking hand

- "1, 1, 5 and 12 places for the four stored lines" are the results the rule gave when its author tried it on those lines. All four are formulas; none was drawn by a hand. [S `line-run/line-maths.mjs`]
- With a simulated shake of 3 page units, about 1.3 CSS px on a telephone page, the smooth arc gets a median of 5 places where it should get 1; with 4 units it gets 9. [M, `critic-run/bends.mjs`, 200 trials each; the form of the shake is an assumption]
- The stored line with two plain corners of 32 and 34 degrees gets no leaf at either corner. "Leaves stand at each bend" is untrue for it. [M]
- The judgement moves this part over because it answers the game's open question about expressive drawing. A reward for tremor would teach the player that growth is chance. [I]

**What to do:** record 20 strokes by a real finger and mouse, half meant to be smooth and half meant to be wavy, and require that the two groups separate. Keep these lines apart from the ones used to tune the rule. Smooth the line before reading its bends.

## 7. Player reviews behind "the complaint that players repeat" were read in part, from games unlike this one

- The judgement moves the reading aloud of all words up in the plan because of `ground-ai-reaction.md` finding 4, marked [S]. That finding rests on about nine reviewers of two Steam games about zombies and warfare. Neither is a drawing game or a free browser game. [S]
- Source A32 says that long reviews "were read around each mention of AI". The tool prints only matching reviews and cuts each at 1,000 characters (`ai-reaction-tools/top-reviews.py` [S]). The brief lets a source count only when all of it was read.
- The saved output holds nothing for Defilade, whose "3 of 10" is cited. For Slotbound it holds no negative review, only the count of zero mentions, while the text says that 10 of 10 speak of luck and lack of choice. [M, search of `ai-reaction-pages/top-reviews.txt`] The author may have read them elsewhere; the record does not show it.
- The advice to open with "Made with AI agents" rests partly on one review with 86 votes. The attacked word there was "parts". [S]

**What to do:** read the cited reviews in full and save them, or lower the class to "read in part". Write "two games, about nine reviewers" in the plan. The reading aloud may stay, since it costs minutes, with that weight.

## 8. Nobody compared this game with other games in which a drawn line is the level

- The project asks of every game why someone would play it in place of the alternatives (`CLAUDE.md` [S]). The craft sheet looks at ten games for their 3D or paper look. The study names no game in which the player draws the solution. [M, search of all study files for the titles below]
- Card TN-12 already lists Line Rider and Draw a Stickman, and both are still unplayed by the team. (`docs/games/toms-notebook/TODO.md` [S, part])
- So "the line you draw becomes the level" is called the one idea a player can repeat, and nobody checked whether players know it from elsewhere. If they do, 3D would have to carry the difference alone. [I]

**What to do:** before T4, finish the two open TN-12 journeys and answer one question for each: what makes a player draw a second line there? Compare the answer with what the furrow offers.

## Runs made for this file

From `/home/user/IndiaGames/.scratch/three-d/critic-run/`, with `TMPDIR` inside that folder: `node rim.mjs ../object-run`, `node rim.mjs ../judge-light`, `node bends.mjs`. No picture was looked at, and nothing in the checkouts changed.

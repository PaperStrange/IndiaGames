# Study for sound: one textured sound for the main action (condition C6)

Written by `audio-designer` on 29 December 2026.

**The owner's ear decides.** No agent can hear. An agent can read the code, reason from pitch, length and loudness, and measure a sound that the browser has computed. Whether a sound pleases, whether it reads as a blade or as rain, and whether it tires a player after 60 presses are open until a person listens. Every sentence below on how a sound is heard is a hypothesis, marked [H].

Evidence behind this file:

- The words of the owner and of one friend, 28 and 29 December 2026 (card G-49 in `docs/knowledge/game-design.md`).
- Reading of `src/sounds.js`, `src/events.js` and `src/tuning.js` of Same Potato at commit `6742fce`, of `src/sounds.js` of the starter on `main`, and of the sources of Tone.js 15.1.22, the version that both use.
- Automated measurement in Chromium, run on 29 December 2026 with `.scratch/genre-demos/sound-lab/measure.mjs`. It measures loudness the way the starter's `tests/sound-render.js` does: the loudest 0.1 second, weighted for the ear, in LKFS. A higher number is louder (-20 is louder than -30). All values are at the game's first volume level, 8 of 10.

The folder `sound-lab/` lies in the lead's working folder, `.scratch/genre-demos/`, which git leaves out. The recipes below hold every value that a team needs to write the sounds again.

## What makes a sound of Same Potato textured

All lines are in `same-potato/src/sounds.js` at `6742fce`.

| What the code does | Lines | What it gives |
|---|---|---|
| A trade plays a run of 2, 3 or 4 short coin sounds, 50 ms apart. | 37, 38, 183 to 189 | Several small events inside one press. This is what the file calls texture [H]. |
| Each coin has only the 1st, 4th and 9th overtone. | 100 to 105 (the overtones in 102) | A metal colour, because the overtones lie far apart. |
| Each coin starts within 1 ms and fades within 140 ms. | 103 | A click with a short ring. |
| Under the run lie two plain notes in the player's own voice, 60 ms apart. | 216 to 225 | They say who pressed, and whether it was a sale (up) or a grab (down). |
| A coin sound starts from a pitch that belongs to the player. | 24, 25, 171, 175 | Player 1 sounds two octaves lower than player 2. |
| The burst puts a drum, 0.6 seconds of noise and two gliding notes together, and the music goes silent and comes back in 1.2 seconds. | 43, 192 to 196, 229 to 236 | The rare event stands alone. |
| The squeak climbs by 0.75 semitone with each step of the price. | 29, 30, 178, 214 | A tension that both players hear. With no trade, a step comes about every 0.41 seconds (1.12 and 0.32 per second in `tuning.js`, lines 12 and 24). |

## What makes it a little different each time

| Source of the difference | Lines | How far it reaches |
|---|---|---|
| Every coin moves by a random amount of up to 0.3 semitone. | 40, 187, 188 | The only random part of the trade. |
| The number of coins follows the price paid: 2 coins, 3 from a price of 30, 4 from a price of 100. | 182, 183; `tuning.js` line 28 | The player causes this difference and can read its reason on the screen. |
| A sale runs up, and a grab runs down. | 184, 185 | Two shapes of the run. |
| Noise starts at a random place of a stored noise each time. | Inside Tone.js, `source/Noise.js`, `_start` | It changes the burst. Pitch, length and filter of the noise stay the same. |

The gaps between the coins, their loudness and their length are equal at every press.

Three facts from the measurement that a team should know before it copies this sound:

1. **The coins are quiet inside the trade.** The whole trade measures -23.3 LKFS for player 1 and -23.7 for player 2. The two plain notes alone measure -24.1 for both. The coins alone measure -30.2 for player 1 and -33.5 for player 2, and the music measures -31.8. The hypothesis that the friend heard the run of clicks therefore covers only the quieter part of the sound. The friend may have meant the whole trade, the burst, the squeak or the bell. One question settles it: "Which moment of the game made the sound that you liked?"
2. **Cheap trades can sound the same twice.** In a count of 200,000 random pairs, 9.3% of neighbouring trades with 2 coins differ by less than 0.1 semitone in every coin. With 3 coins it is 2.8%, and with 4 coins 0.9%. A rule for C6 has to forbid a repeat, because chance alone allows it.
3. **Every sound starts 0.1 seconds after the press.** `playSound` hands `Tone.now()` to the sound (line 290; line 208 in the starter). `Tone.now()` lies 0.1 seconds in the future, the look-ahead of Tone.js, and no file of either game changes it. The delay of the laptop comes on top. A cut that sounds 0.1 seconds late may feel loose in the hand [H]. `Tone.immediate()` gives the present moment. An engineer ran three quick rounds of the starter with it on the same day, without an error; `npm run check:quick` is the check that covers this change, because the starter's sound check hands its own start times to the sounds.

The starter's sample shows the other end. Its `dash` (line 147) is one burst of noise with one length and one filter, and `smash` (lines 150 to 153) plays the same notes at every press. Only `pickup` changes, with the combo.

## Rules for condition C6

The rules need one small design decision. The function that decides what a press sounds like is pure and stands apart from the instruments: `planPress(texture, previousVariation, strength, random)` returns the name of a variation and a list of grains, each with its layer, start, pitch, loudness and length. A second function plays that list with Tone.js. A unit test in Node can then read the list, with no stand-in for the audio device. `random` comes in as a parameter, as in the starter's rules, so a test can repeat a run exactly. The game keeps the previous variation for each player.

### Rules that a unit test checks

The test runs 1,000 presses for each strength with one fixed row of random numbers.

| Rule | Number |
|---|---|
| R1. One action of the game is named as the main action, in `tests/game.mjs` beside `LOUD_SOUNDS` and `PLAYER_SOUNDS`. | Exactly one |
| R2. The main action draws from several variations, and each of them comes up. | At least 3, each in at least 10% of the presses |
| R3. The same player never gets the same variation twice in a row. | 0 repeats |
| R4. Two neighbouring presses differ enough to notice. | At least one whole semitone in one grain, or another number, order or kind of grains |
| R5. No two presses of the whole run are equal in every number. | 1,000 different lists |
| R6. The sound is made of small events. | At least 2 grains, and at least one layer that is noise or a click |
| R7. The first grain starts on the press. | At 0 seconds, with a rise of 5 ms or less in the layer that answers the hand |
| R8. The run is short. | The last grain starts within 0.3 seconds and before the same player's next press can count (compare with the cooldown in `TUNING`) |
| R9. The strength follows a number that both players see, such as the price, the charge or the cells won. | More strength adds a grain or loudness. The list of details holds no hidden value |

### Rules that the browser's sound check measures

| Rule | Number |
|---|---|
| R10. Loudness above the music, in the middle of nine renderings. | 4 to 9 dB above |
| R11. Rare events (a win, a loss, the end of a round) above the main action. | At least 4 dB above |
| R12. The two players against each other. | At most 3 dB apart, and player 2 at least 1.5 times as high |
| R13. Length until the sound is 30 dB below its loudest moment. | At most 0.3 seconds; at most 0.7 seconds for a bell |
| R14. Both players pressing every 0.12 seconds for 3 seconds. | Peak at -1 dBFS or less, no error, no dropped note |

R10 places the main action above the music. The starter's sound check already stops when any sound is quieter than the music, and the trade that a friend's praise may refer to lies 8 dB above it. The order from quiet to loud is: music, interface, main action, rare events. When a demo wants its main action to stand out more, lower the music.

A test cannot check that a sound pleases. For that, the question of card G-49 stands: "Would you leave the sound on? Why, or why not?"

## Five textures

All five run as code in `sound-lab/`: `plans.js` holds the pure lists, `textures.js` the instruments, `plans.test.mjs` the rules R2 to R8, `measure.mjs` the measurement. The kind of each layer (R6), its rise (R7) and the comparison with a cooldown (R8) are left to the test of the game that uses a texture. The unit test passed for all five. A team can carry both files into its `src/`, keep one texture, and connect the layers to the starter's `limiter`.

The pitches below are those of player 2. Player 1 plays everything at half the pitch. "Strength" runs from 1 to 3.

| Texture | Player 1, loudness | Player 2, loudness | Above the music | Length, middle and longest |
|---|---|---|---|---|
| Blade through fruit | -25.8 LKFS | -26.4 LKFS | 5 to 6 dB | 150 and 185 ms |
| Rain | -25.5 LKFS | -25.3 LKFS | 6 to 7 dB | 275 and 290 ms |
| Bell in the wind | -24.7 LKFS | -24.9 LKFS | 7 dB | 545 and 650 ms |
| Run of clicks | -25.5 LKFS | -25.8 LKFS | 6 dB | 225 and 235 ms |
| Boot in fresh snow | -26.5 LKFS | -24.6 LKFS | 5 to 7 dB | 180 and 195 ms |

Each value is the middle of 16 presses at strength 2. With both players pressing every 0.12 seconds the highest peak was -7.3 dBFS, with no error and no dropped note. Single presses move by up to 3.5 dB around the middle, which is part of the variation.

### 1. A blade through fruit

Designed as four moments in 0.1 seconds: the blade in the air, the skin, the flesh, the board.

- **Air.** `NoiseSynth` with white noise through a bandpass `Filter` (Q 1.5) that slides from 2,600 to 6,200 Hz in 50 ms. Rise 4 ms.
- **Skin.** One to four bursts of white noise, 6 ms each, through a highpass near 3,800 Hz, the first 18 ms after the press and then 11 to 19 ms apart. This is the crisp part [H].
- **Flesh.** `NoiseSynth` with pink noise through a bandpass (Q 1.2) that slides down to less than half its pitch in 50 to 130 ms. This is the wet part [H].
- **Board.** `MembraneSynth`, a short low knock at 150 to 240 Hz, 50 to 65 ms after the flesh begins, quieter than the rest.
- **Variations.** Four fruits: a melon (one skin burst, low and long flesh), an orange, an apple (three or four skin bursts, short and high flesh), a cucumber. Each cut also moves by up to 1.5 semitones.
- **Turn this number.** Too sharp: lower the volume of `skin`. Too dull: raise it. Too long: shorten `fleshSeconds`. It sounds like a sword: lower the volume of `swish`.

### 2. Rain

- **Drops.** `PolySynth` of `MembraneSynth` with a sine wave and `octaves: 0.6`, so each drop slides up to its pitch in 14 ms and is gone after 30 ms. Same Potato uses the same slide for its rubber squeak (lines 32 and 87 to 96). Pitches lie anywhere within 9 semitones around 1,900 Hz.
- **Number.** Nine to fourteen drops within 0.26 seconds at strength 1, and two more for each further strength. The first drop comes with the press.
- **Hiss.** `NoiseSynth` with pink noise through a wide bandpass (Q 0.6) near 3,000 Hz, quiet, for 0.3 seconds.
- **Variations.** Four showers: even, most drops early, most drops late, thick.
- **For a key that is held.** Start one `Noise` with a rise of 50 ms and stop it with a release of 200 ms. Add drops at random moments, about 20 in each second for one player and 40 when both pour. This held form has not been built or measured.
- **Turn this number.** It sounds like bubbles: halve the 9 semitones. It sounds like a radio between stations: lower the volume of `hiss`.

### 3. A bell in the wind

- **Tube.** Three `PolySynth` voices with sine waves for each strike, at 1, 2.76 and 5.4 times the pitch, which are the first tones of a free metal bar as far as the author knows. The higher ones fade sooner (0.9, 0.4 and 0.14 seconds) and are 7 and 13 dB quieter.
- **Wind.** `NoiseSynth` with pink noise through a bandpass near 650 Hz that takes 0.12 seconds to swell and 0.4 to leave.
- **Pitches.** Five tubes: C6, D6, E6, G6 and A6. Any two of them sound together without a clash [H], so both players can press at will.
- **Variations.** Five gusts of one to three strikes. The first strike comes with the press and is the loudest; the others follow after 70 to 150 ms.
- **Where it fits.** An action that comes at most about twice a second for each player. Faster presses pile up ringing tones.
- **Turn this number.** It rings too long: shorten the 0.9 seconds. It sounds like a phone: lower the first tone, or raise the wind.

### 4. A run of clicks

- **Click.** The coin of Same Potato: `PolySynth` of `Synth` with the overtones 1, 4 and 9, rise 1 ms, fade 140 ms.
- **Contact.** A tick of white noise, 4 ms long, above 5,000 Hz, at the start of each click.
- **Run.** Three clicks at strength 1, four at 2 and five at 3, from E6, G6, B6, E7 and G7. The gaps move between 42 and 58 ms, the loudness between 75 and 100%, and each pitch by up to 0.3 semitone.
- **Variations.** Four orders of the first three clicks, so that even the shortest run has four shapes. With two clicks only two shapes exist, which is why the run starts at three.
- **Turn this number.** Too thin or too sharp: take out the 9th overtone. It sounds like a telephone: raise `CLICK_DETUNE_SEMITONES` to 0.5. Too busy: make the run start at strength 0 with two clicks and let only the price add more, and then rule R3 needs another source of variation, such as the pitch of the first click.

### 5. A boot in fresh snow (the designer's own)

The owner did not name this one. Like the blade it is made of tiny breaks close together, and it uses no pitch at all.

- **Crystals.** Ten to fourteen bursts of white noise, 4 to 9 ms each and 9 to 16 ms apart, each through a bandpass (Q 1) at its own random place, sinking from about 3,200 to 1,800 Hz.
- **Weight.** `NoiseSynth` with pink noise through a lowpass at 420 Hz for 90 ms, the body on the snow.
- **Variations.** A flat step, a step with heel and toe (two peaks), a slide, a deep step five semitones lower.
- **Strength.** One more crystal for each step of strength.
- **Turn this number.** It sounds like paper or like a broken loudspeaker: lower the 3,200 Hz to 2,200. It has no body: raise the volume of `weight`.

### Two traps of Tone.js that all five meet

- A `NoiseSynth` has one voice, and Tone.js stops with an error when a second start does not lie after the first. Each player and each noise layer therefore has a `NoiseSynth` of its own, and every start goes through a guard like `triggerNoise` in the starter (lines 109 to 119).
- A `PolySynth` drops notes beyond its limit, which is 32 unless the code says otherwise. Set `maxPolyphony: 64` as Same Potato does (lines 66 to 70), and let the sound check stop on the message "Max polyphony exceeded".

## Which texture carries the main action of each genre

All nine sentences are hypotheses. The texture that each demo takes stands in `BRIEFS.md`.

1. **Duel with counters:** the blade through fruit carries the strike, with one fruit for each of the three kinds of act, so that both players hear which kind was played; within a kind, at least three variations of its own keep rule R2.
2. **Day and night strategy:** the run of clicks carries the placing of a piece by day, with more clicks for a dearer piece, and rain lies under the night as a background that tells both players the mode has changed.
3. **Buff and one big hit:** the run of clicks carries the charging and grows by a click with each step, and the hit answers with the blade, louder and after the music has stopped for a moment.
4. **Race or chase:** the boot in fresh snow carries the steps, because it is the shortest texture without a pitch and can come several times a second from both players.
5. **Cooperation against the clock:** rain carries a held key that pours or fills, thicker when both players hold at the same time, so that they hear that they work together.
6. **Rhythm or timing:** the bell in the wind carries the counted press, because its loudest moment lies 10 ms after its start; here the wind stays quiet, the later strikes only follow a press that counted, and the delay of 0.1 seconds from the section above is repaired before anything else is tuned.
7. **Bluff and simultaneous choice:** the run of clicks carries the secret choice with the same strength for every option, because a sound that follows the choice would give it away, and the blade carries the common reveal.
8. **Territory or puzzle versus:** the boot in fresh snow carries the taking of a cell, with one more crystal for each cell won, so that a large gain sounds larger.
9. **Physics sport:** the bell in the wind carries the touch of the ball, with one strike at a light touch and three at a strong one, and with its fade cut from 0.9 to 0.35 seconds because touches come quickly.

When two demos of one evening share a texture, give the second one another set of pitches and variations. Otherwise a friend cannot say which game had the good sound.

## Listening checklist for the owner

For each demo, at the volume of the evening, with both players at the keys:

| Do this | It is designed to be | When it is wrong, change |
|---|---|---|
| Press the main key once. | The named texture: a cut, a patter, a chime, a run of coins, a step. Say the first word that comes to mind before reading this table. | The number named under "Turn this number" of that texture |
| Press it ten times in a row. | Ten sounds of one family, none exactly like the one before. | Too equal: widen the random range of pitch. Too different: remove one variation |
| Press and watch the figure. | Picture and sound arrive together. | The start time in `playSound` |
| Let both players press at will for 20 seconds. | You can tell who pressed with your eyes closed. | The pitch of player 1, which is half that of player 2 |
| Play seven rounds. | You would still leave the sound on. | Lower the volume of the brightest layer by 3 dB |
| Win and lose a round. | The end of the round is clearly the loudest moment. | Raise the rare event; keep the main action |

Then ask each friend two questions: "Which sound did you like, and at which moment did it come?" and "Would you leave the sound on? Why, or why not?"

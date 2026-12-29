# Findings of the build

Written by the lead, an agent. Each one is for the starter or for the way the team works; findings on the game itself stand in `COLD-PLAY.md` and `LOOK-PASS.md`.

| No. | Finding | What follows |
|---|---|---|
| F-1 | `triggerNoise` in the starter's `src/sounds.js` throws "Start time must be strictly greater than previous start time" on a busy machine. Tone.js moves a start in the past to the present time, so two noises of one sound get the same start (`Source.js`, line 128), and the error ends the step of the game. Seen in 3 of 4 runs of two suites. | The starter takes `startInOrder` of `src/sounds.js` for every instrument with one voice, and `tests/sound-stress-browser.mjs`, which blocks the page on purpose. |
| F-2 | Notes of the music that are too late are skipped. The comparison has to use `context.immediate()`: with `context.currentTime` every note is late while `Tone.Offline` renders, and the sound check measures silence. | The starter takes the callback of `startMusic` as it stands here. The sound check asserts that the music sounds. |
| F-3 | The model of the rule was written as the real `step(state, inputs, seconds)` ahead of any game code. The engineer moved the two files into `src/`, and the first playable round stood 13 minutes after the start of the row, by the time of its first commit. The browser and Node ended ten rounds in the same state. | A brief for a new game asks for the model as a pure rule with its tuning in one object. |
| F-4 | A person who draws and one who writes sound began in files of their own (`src/sign-figures.js`, `src/pane-sound.js`) while the names were still being made. | The wave card gives such rows a part A without names. |
| F-5 | The changed round first took the act of the title out of the game: a pair that never lifted won 89% of it in the model. The check asked what the best plan leaves unused. | The pitch sheet asks for the share of rounds won without the main act, in every named round. |

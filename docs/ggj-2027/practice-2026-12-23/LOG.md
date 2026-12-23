# Practice log, 23 December 2026

Evidence class: automated demo QA by agents.

## Clock

- 00:56:37 UTC reading: 5-hour 0.11 (reset 03:30 UTC), week 0.43, usageScopes "others" 0.46.
- 00:57:01 UTC hour 0. Draw command:
  `node -e "const t=['Roots','Duality','Lost and Found','Repair','Waves','Transmission','Ritual'];const i=require('crypto').randomInt(t.length);console.log('index',i,'theme',t[i])"`
  Output: `index 1 theme Duality`
- 00:57 game-designer launched by name, started.

- 01:15:23 designer reports: 18.4 min. Reading 01:15:23: 5-hour 0.41, week 0.47, others 0.50. Agent: 177,850 tokens, 75 tool calls, 1,090 s.
- 01:16 game-master launched by name, started.

- 01:35 the lead asks for three stage questions per pitch, and for a second `npm install` after the renaming of `package.json`. Commit the day started from: `295eed755c503faaaa9363582273160fe33a6661`.

- 01:37 usage rule of the lead up to 26 December 09:00 UTC: one agent at a time; reading before each launch; no launch at 75% of the 5-hour window or 80% of the week. Today: kickoff and first full round. After 03:30 UTC: the wave, then `/playtest`. 24 December: `/jam-night` and `/jam-ship`, each started only while the week reads below 70%. Readings of the lead at 01:36: 5-hour 0.69, week 0.51.
- 01:37:44 game master reports: 22.4 min (222,211 tokens, 97 tool calls). Reading: 5-hour 0.71, week 0.51. Pick at 01:38: pitch B, ranked first.
- 01:38:20 branch and scaffold; 01:38:50 to 01:42:03 full check of the fresh scaffold, 3 min 13 s, FAILED in the last suite: the title "LOVELY NEIGHBOURS" (17 characters) at 120 px reaches under the volume line (`tests/sound-browser.mjs` line 97; the size stands in `src/scenes/title-scene.js` line 31). Everything ahead of the sound suite passed.
- The engineer's brief waits for the reset at 03:30: the two briefs so far moved the window by about 30 points each with the other sessions' work in it, and 71 plus 25 passes 88.
- 01:44 game-designer (sonnet) fills DESIGN.md.
- 01:41 the lead cuts the day, closed on 25 December: checked pitches (done), the plain round, ONE wave of at most TWO rows, one cold play by `playtester`, one night of three items, the freeze to the package, the unzipped file played from its file address by real keys, and a fresh clone that passes the full check in the morning. On 25 December the lead opens a new session on the pushed branch with the restart note alone; the note is written for a reader who has nothing else. One table: minutes of each step with the usage reading beside each. After 26 December: second pitch drill 28 to 30 December (Roots, Waves, Lost and Found), brief on 27 December. Those three themes stay unpitched until then.
- Effect on the day: the four rows of the wave run one after another, so the wave's minutes are the sum of the rows.

## Text that could not be followed as written

1. `.claude/skills/jam-kickoff/SKILL.md` step 2 and `scripts/new-game.sh`: the script runs only on a branch named exactly like the slug. The brief names the branch `checkpoint/practice-run-<slug>-2026-12-23`. In its place: a local branch `<slug>`, pushed with `git push origin <slug>:checkpoint/practice-run-<slug>-2026-12-23`.
2. `.claude/skills/jam-wave/SKILL.md` steps 3 to 5: every git command names `origin/<slug>`. In its place: the checkpoint branch. Wording: "`<branch>` is the remote branch of the game, `<slug>` unless the lead of the day names another one".
3. `.claude/skills/jam-kickoff/SKILL.md` step 3 launches `art-director` for three stances; `docs/ggj-2027/REHEARSAL-2.md` row 3:15 shows the game in the two prepared looks and lists 13 briefs with no art director.
4. `.claude/skills/jam-kickoff/SKILL.md` step 1 lists the four pitch questions and names neither the five limits nor the six table questions of `docs/ggj-2027/sheets/pitch-table-questions.md`.
5. `docs/ggj-2027/SWARM.md` "Tiers", row judge: "a model that leaves the lead's weekly allowance alone". The usage event holds one weekly figure and names no model, so no such model can be identified. In its place: the session's own model (no model parameter).
6. `docs/ggj-2027/SWARM.md` "The cycle": "No wave and no routine of this file has run in a session."
7. `docs/ggj-2027/sheets/pitch-table-questions.md` line 28, "Wait": the number of answers is open. The designer allowed one. Wording: "one press per press of the rival; the stronger plan is the one that wins more against Act".
8. The same line, "last part": no length. Used 15 s (A, C) and 20 s (B). Wording: "the last 15 to 20 seconds".
10. The same sheet line 28, "Act" is "the best plan": no table can show that. Wording: "The game master writes a second Act that looks further ahead and takes the stronger of the two."
11. The same line, the pass rule: all three pitches pass as written although pressing by the clock wins in B and C. Wording: "The pitch passes only when Act pressed at the interval of each pause, protection or growth time in the rules also wins no more rounds against Act than Act wins against itself."
12. The same line: no number of rounds. Wording: "at least 200 rounds for each cell".
13. `.claude/agents/game-master.md` line 34: the report asks for cards, study item and question, more than a short report holds. Wording: "The report names the file; cards, study item and question stand there."
14. `docs/ggj-2027/SWARM.md` "Usage budget": 7 points for a brief in a wave. The first two judge briefs of today, each alone in this session, moved the shared window from 11 to 41 and from 41 to 71. The figure needs the share of the other sessions, and no reading separates it.
15. `templates/game-starter/src/scenes/title-scene.js` line 31 and `scripts/new-game.sh`: a title of 17 characters fails the full check of a fresh scaffold. Wording for the script's list: "a title longer than about 12 Latin letters needs a smaller size in src/scenes/title-scene.js", or a title that fits its width by itself.
9. The same file line 26, Q6 "worst case": no press rhythm. Wording: "at Act's rhythm and at 7.5 presses a second".

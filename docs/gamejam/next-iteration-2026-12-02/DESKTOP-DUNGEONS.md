# Desktop Dungeons — bounded assisted continuation

**Actor:** Codex agent. **Date:** December 2, 2026 UTC. **Edition:** official HTML5 conversion credited to Laurent Vaucher, fixed private snapshot from <https://www.desktopdungeons.net/HTML5/>. Not the later commercial Steam/mobile/Rewind edition. This record is not a human playtest and does not relabel historical records.

## Why this game, and what was missing

The [October 20 record](../competitor-plays-2026-10-22/records/desktop-dungeons--player-record-2026-10-20.md) stopped in the Wizard tutorial after unsuccessful glyph activation. It also described apparent inability to avoid the Warlock. This continuation targeted those specific gaps and how local information supports a changed decision. It does not add another shallow genre listing.

Other reviewed gaps stay open: [A Dark Room](../competitor-plays-2026-10-22/records/a-dark-room--player-replay-2026-10-12-partial.md) stopped before Dusty Path/ending; [Slice & Dice](../competitor-plays-2026-10-22/records/slice-and-dice--access-check-2026-10-20.md) was an access check, not browser play. This record does not fill them.

## Access, identity and assistance

| Item | Exact scope |
|---|---|
| Live entry | Normal Chromium navigation failed `NET::ERR_CERT_AUTHORITY_INVALID`; the same environment also rejected our GitHub Pages certificate. No live comparator gameplay occurred. [Failure capture](evidence/01-entry.png). |
| Safe fallback | Ordinary system `curl` with certificate validation downloaded 123 original files. A fixed local static server served them; no proxy, game-state injection, game-code edits, TLS bypass or persistent trust changes. Full game files remain private. |
| Identity | [123-file URL/date/byte/SHA256 inventory](evidence/desktop-dungeons-source-inventory.json). HTML SHA256 `6164edb48529b3402784a243a99340e2730155407d2732d7a2339e00ce5bcbba`; compiled JS `61f663b10f9db1127d32693164a7941f07aba253424246f70383cd4935bfe6c2`. |
| Setup failures | Initial asset discovery had missing files; seven fetches returned 503 and succeeded on normal verified retries. Early partial loading screenshots are setup failures, not gameplay. During/after loading there were audio request aborts; reload also produced an autoplay rejection. No audio judgment is made. |
| Environment | Headless Chromium 151.0.7922.173; mouse actions through Playwright. Actual play at 820×600, game surface about 560×400. One 390×844 **viewport-only** inspection, not physical-phone or touch play. |
| Prior knowledge | Read the October record first; knew exploration heals and that death can lead into Wizard. Search snippets mentioned fog as a resource. In-game tutorial text was read. Asset-loader source was inspected to retrieve the snapshot; its context included the glyph click listener. This is not blind play. |
| Additional assistance | Official tutorial/Steam/critic pages were opened during the run after the south route was found. They exposed general planning/leveling discussion, not this tutorial route or a spell walkthrough. Full PC Gamer text was read after the bounded endpoint. No game-rule source inspection or state editing guided the run. |
| Timing | Tutorial entered 06:07:51; first Wizard Goo killed 06:18:45; restart captured 06:19:25 UTC. Wall time includes tool calls, reading and captures; it is not a human completion-time estimate. |

The private command journal has 237 timestamped events and is hashed in [provenance](evidence/provenance.json). It records commands, notes and captures, not every returned body-text dump. Narrative values below come from visible UI readback/tool transcript and captures. The complete raw drivers, journal and snapshot remain private; they are not required dependencies for reading this record.

## Journey: predictions before actions, including errors

| Beat / goal | Prediction and action | Visible result | Learning / assistance / boundary |
|---|---|---|---|
| Enter | Select **Tutorial**, expect guidance rather than a normal dungeon. | Dwarf Fighter; opening movement instructions; 10HP, attack5. | Guided route, not spontaneous goal selection. |
| First Goblin | Hover adjacent Goblin: attack3, HP6, First strike, `SAFE`. Predict first click → player7HP/enemy1HP, second → player4HP and kill. Click twice. | Exactly those values; second forecast `VICTORY`; XP2/5. [Forecast](evidence/08-goblin-forecast.png). | Numbers and adjacent feedback supported a correct local prediction. |
| Test healing | After stepping into cleared space, HP7. Predict known floor will not heal, new floor will. Backtrack once, then reveal new floor. | Known floor: still7. New floor:10. [After comparison](evidence/12-known-versus-new-floor.png). | Confirms a rule already known from prior reading; **not unaided discovery**. |
| Zombie / mistaken model | Zombie attack3, HP9, no First strike shown. Predict first strike → player7/enemy4; infer second winning hit costs no HP. | First values correct; hovered `VICTORY` at enemy4/9 and player7/10. Next left click killed it but player ended4/10. | Prediction failed. `VICTORY` correctly predicted the kill. The agent incorrectly inferred cost-free victory; no demonstrated label bug. |
| Apparent Warlock barrier | Tutorial says ignore level2 Warlock. At (270,210), inspect visible south tile; predict walking south may reveal a weaker target. | South movement succeeds. [Visible turn](evidence/17-south-path.png); corridor reaches Meat man. | Current snapshot permits recovery. October bytes are not pinned: no claim of historical equivalence, no deletion of its confusion, no actor reclassification. |
| Weaker target | Meat man attack1, HP12 vs attack5. Predict three strikes; initial health10→9→8, then possible level-up recovery. | First two health values correct. Winning strike advances to level2, health20/20, attack10. [Level up](evidence/20-level-up-recovery.png). | Intermediate third-hit health not observed; do not invent it. Tutorial explicitly explained leveling. |
| Revisit same Warlock | Backtrack to same enemy at HP15/attack9. Now predict two hits: player20→11→2, kill. | Exactly11 then2; XP4/10, protection unused. Fresh floor afterwards restores health. | Changed stats plus corrected cost model support a different decision at a known encounter. This is not an independent discovery of an optimal strategy. |
| Instructed failure | Tutorial congratulates route completion, explicitly orders attack on level9 Goat to die and advance. Predict protection absorbs one lethal hit, second kills. | Health1 then0; death dialog; OK opens Gnome Wizard. [Explicit instruction](evidence/24-tutorial-endpoint.png). | Designed sacrifice **after** reaching this stage; separate from a perceived earlier dead end. Goat hover already said `DEATH` before protection, so outcome labels should not be generalized as exact exceptions-aware simulators. |
| Acquire Wizard spell | Predict stepping onto glyph automatically collects it. | Instead reveals **Pick up**; use that explicit button. Slot fills. | Another corrected assumption. Tutorial then says click, not drag, glyph and target. |
| Close the spell gap | Click glyph slot at (415,185), then adjacent Goo at (90,210). Predict mana10→5, enemy6→2, HP stays10. Reselect glyph and cast again, predict kill/mana0. | Both predictions confirmed; player10HP, mana0, XP1/5. [First cast](evidence/31-fireball-first-cast.png), [kill](evidence/32-fireball-complete.png). | This snapshot's procedure works. It does not establish what caused the October input difficulty. |
| Stop / narrow view | Stop at the planned first-spell-kill endpoint; inspect 390px viewport without changing game state. | Initial viewport excludes the right status/spell panel. [Capture](evidence/33-narrow-viewport.png). | Scope stop, not a human boredom/satisfaction judgment. No complete mobile interaction audit. |
| Immediate re-entry | Reload; predict menu or reset. Select Tutorial again. | Menu returns; Tutorial restarts opening Dwarf Fighter, not the in-progress Wizard. [Restart](evidence/35-reentry-tutorial-reset.png). | Same-day fresh context behavior only. No next-day return, save-profile or retention claim. |

**Missing:** normal dungeon/boss, full tutorial ending, broader classes, long-term progression, audio quality, keyboard/screen-reader audit, physical devices, fluent non-English play and human enjoyment. This bounded closure is useful without being a whole-game review.

## Public criticism and discussion: comparison, not votes

Accessed December 2. Selected English sources are a convenience sample, not representative market sentiment. Reviews concern different editions unless stated otherwise. No score is assigned to the played conversion.

| Source | Relevant reading (short paraphrase) | Agreement / tension with this run |
|---|---|---|
| [PC Gamer, Dan Griliopoulos, October 9, 2011](https://www.pcgamer.com/desktop-dungeons-review/) — 81/100 for paid browser version | Praises compact resource puzzles; fog provides recovery. Says attack forecasts can miss special powers; later progression can require grinding. | Local healing and revisited danger fit the resource reading. Forecast caveat cautions against “perfect information.” Progression/grind was not played here; commercial score is not this snapshot's score. |
| [Steam community, most-helpful reviews](https://steamcommunity.com/app/226620/reviews/?browsefilter=toprated) — IceHippo, June 12, 2017 | Values deliberate encounter order and predictable combat; also warns some challenges/puzzles punish errors and may put off newcomers. | Supports planning as a plausible appeal, while our failed prediction shows availability of numbers is not sufficient understanding. Experienced-reviewer claims do not establish novice experience. |
| [Same discussion page](https://steamcommunity.com/app/226620/reviews/?browsefilter=toprated) — melkathi, August 23, 2014 | Describes first noticing Goblin first strike, dying during an introduction, then buying later because the run felt unfinished. | A concrete human account of motivation after failure; it cannot establish our agent's emotions, Bell's return rate or an equivalent tutorial edition. |
| [Official “One for the beginners”](https://www.desktopdungeons.net/one-for-the-beginners/) | Developers discuss confusing early videos and a more open tutorial with less emphasis on text. | Contrary evidence against copying dense instruction dialogs as a universal onboarding solution. It is developer commentary on another development stage, not a controlled result. |

Reviews make causal learning and recoverable planning worth investigating; they do not prove people want Bell's particular fiction, establish demand, justify daily retention systems or replace fresh play of Bell 0.3.0.

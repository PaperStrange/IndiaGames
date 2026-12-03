# Rules and tuning notes

Version 0.1.0. The implementation follows `CONTRACT.md`; the notes below make numeric tuning and non-obvious behavior explicit.

## Economy

- Begin with 20 coins and 3 Moonleaf, 2 Heartwood, and 1 Old Relic in the bank. The bank survives defeat.
- Fair prices: Moonleaf 9, Heartwood 12, Old Relic 19, Sunbrew Tonic 27, Trail Provisions 33, Appraised Curio 34. Bargain is 80%, premium is 140%, rounded to whole coins.
- Demand rotates herb → supply → relic. Matching demand makes premium pricing acceptable; the last customer is generous and accepts a premium in their own category. Every customer has a visible budget and buys at most one unit.
- Listings reference bank stock; they never create or reserve copies. Rejected offers transfer nothing. A completed sale cannot repeat before advancing the visitor.
- Profession processing is once per day: 2 herb → 1 tonic, 2 timber → 1 provisions, or 1 relic → 1 treasure. The output can be sold later; tonic/provisions can also be carried into battle.
- Equipment costs 28–38 coins; buying equips it immediately. The 35-coin satchel upgrade increases capacity from six to eight. A purchased alternative can be equipped for free at home.
- A safe gathering choice exists at every ordinary stage. All three stages can be completed without combat. There is no rent, entry fee, or last-chance day.

## Battles and builds

Base attributes are 24 maximum HP, 5 attack, 5 guard and 2 AP per round. Basic attacks and guarding each cost 1 AP. Profession skills cost 2 AP and can be used once per round.

- Apothecary: 3 direct damage plus skill power; apply 4 poison plus poison bonus; heal 4 plus healing bonus. Poison ticks before enemies act and loses one strength afterward. Poison can prevent a lethal enemy action by defeating its source.
- Trailwarden: shield-bash for 3 plus skill power; gain twice the guard attribute plus skill power; counter for 3 plus skill power whenever an attack is absorbed by guard that round. A small bash ensures this build can make progress against enemies taking defensive turns.
- Relic Broker: 7 direct damage plus skill power; mark the surviving target for 4 plus skill power additional damage on the next basic strike. Using the mark and responding to threatening intentions are better than blindly repeating the skill.
- A weapon or blessing with poison strength also makes basic attacks apply 1 poison, allowing every background to use a poison build.
- Carried Moonleaf heals 6, tonic heals 12, and provisions grant 10 guard; gear and blessings can improve these. Supplies cost 1 AP and are consumed from the same pack as expedition finds.
- Basic and skill damage consume enemy shields; poison bypasses them. Guard is consumed by attacks and expires after the enemy turn. Defeated enemies never act. Skills, poison, guard and marked targets have visible state for the interface.

The guardian appears after the third stage from day three onward. Its repeating intentions are a 7-damage sweep, 5 shield, then an 11-damage crash. Preparation, healing or guarding matter; the game does not promise a win to an unprepared attack-only policy.

## Persistence and determinism

The current seed and Xorshift RNG value are both saved. Routes and blessing choices reproduce after save/resume. The action reducer is pure, returns a new state only for accepted commands, and rejects a stale `expectedRevision`. Rejected price offers are accepted commands with feedback but no resource transfer.

Every runtime enemy includes a shield count. Encounter metadata (`kind`, `resource`, `danger`, `counter`) and the reward's `guardian` flag are documented in [CONTRACT.md](CONTRACT.md). `validateState` checks known IDs, safe generated identifier syntax, and nested numeric bounds. Equipment is permanent shop-bought equipment in this slice; expedition rewards are sale goods and temporary blessings.

The rule tests demonstrate a legal day-three victory for each profession with selected loadouts, and the [browser report](verification/browser-report.json) records an Apothecary UI victory on day three. These establish reachability for the tested journeys. Human difficulty, the 15–20-minute duration, enjoyment and official-release approval remain unverified; [PLAYTEST.md](PLAYTEST.md) records the remaining acceptance gaps.

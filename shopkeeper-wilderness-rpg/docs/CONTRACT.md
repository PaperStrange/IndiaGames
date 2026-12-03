# Briar & Barter implementation contract — v1

Integration owner: root. Pure rules/content: systems agent. Art: art agent. Interface/CSS/storage: root. Tests: QA agent. Docs/research: research agent. Each owns separate files.

## Runtime modules

`content.js` exports keyed objects `ROLES`, `GOODS`, `GEAR`, `BOONS`, `ENEMIES`, `CUSTOMERS`; plus `PRICE_LEVELS` and `demandForDay(day)`.

- Roles: `apothecary`, `trailwarden`, `broker`. Each includes `id`, `name`, `subtitle`, `description`, `skillName`, `skillDescription`, `tradeName`, `tradeDescription`, `color`.
- Goods: `herb`, `timber`, `relic`, `tonic`, `provisions`, `treasure`. Fields `id,name,description,category,value`. Categories herb/supply/relic; processed items match their input category.
- Gear: six pieces, two for each slot `weapon`, `tool`, `charm`. Fields `id,name,description,slot,price,effects`. Engine owns numeric effects.
- Boons: six entries with `id,name,description,effects`. Enemy definitions include `id,name,description,hp,attack`; actual enemies expose their intentions and remaining shields.
- Customers: `healer`, `guard`, `collector`. Fields `id,name,title,description,category,request`. Demand: `{category,title,description}`.

`engine.js` exports `createGame(role, seed=...)`, `transition(state, action)`, `getStats(state)`, `getPrice(state,itemId,level)`, `getCapacity(state)`, `getLoad(state)`, `getCurrentCustomer(state)`, `validateState(state)`.

`transition` returns the unchanged state for invalid/stale actions; successful transitions clone and increment `revision`. Every UI action includes `expectedRevision` to prevent double execution. No DOM or storage calls. Seeded randomness is stored and resumed.

## State shape

`{version:1,revision,seed,rng,phase,role,day,gold,revenue,bank,haul,ownedGear,loadout,packLevel,hp,boons,route,battle,reward,displays,customers,customerIndex,lastSale,result,seedBanked,tradeUsed,stats,log,message}`.

- `phase`: morning / route / battle / reward / return / stock / shop / night / victory.
- `bank` and `haul`: all six good IDs mapped to nonnegative integers, including zero quantities. Gear is permanent and changed at home; expedition rewards are goods and temporary boons.
- `loadout`: `{weapon:null|id,tool:null|id,charm:null|id}`; `ownedGear` array.
- `route`: `{step,options}`. Option: `{id,name,description,type,danger,resource}`; type gather/battle/event/boss. Exactly one chosen option advances step. Three ordinary stages; guardian option becomes available day three after stage three. Retreat always possible between encounters. Repeatable safe gathering must support recovery.
- `battle`: null or `{enemies:[{id,instanceId,name,hp,maxHp,attack,poison,marked,shield,intent:{label,damage,type}}],ap,round,guard,skillUsed,counter,kind,resource,danger}`. Each ordinary encounter has at most two enemies. Target actions take `target` = enemy array index. `kind` is battle/boss; `resource` and `danger` determine loot; `counter` is the current round's retaliatory damage. Generated route IDs and enemy instance IDs use letters, digits, underscores and hyphens.
- `reward`: null or `{title,description,choices:[boonId],guardian:boolean}`. Award loot on victory, then choose a boon. Ordinary selection returns to the route; Guardian selection safely returns home and banks the seed.
- `displays`: three `{itemId:null|string,price:'bargain'|'fair'|'premium'}`. Goods stay in bank until sold; listing does not duplicate/reserve inventory.
- `customers`: six customer visits `{id,budget,mood}`; `getCurrentCustomer` returns the merged named definition plus visit data, or null.
- `lastSale`: null or `{success,itemId,price,text}`. A rejected offer can be retried; a successful sale closes that customer's transaction until NEXT_CUSTOMER.
- `result`: null or `{kind:'return'|'defeat'|'guardian',items,gold,text}` for return summary. `seedBanked` only set by safe guardian return.
- `stats`: `{trips,battles,sales,defeats}`. `log` is last eight strings. `message` is the latest action feedback.

## Actions

- Home phases morning/stock/night: `TRADE` uses the unique profession action (apothecary: 2 herbs→tonic; trailwarden: 2 timber→provisions; broker: 1 relic→treasure), once per day; `BUY_GEAR {id}` buys and immediately equips; `EQUIP {id}` changes an owned item for free; `UPGRADE_PACK` costs 35 coins for one +2 upgrade; `PACK_ITEM {itemId}` moves one bank consumable to haul, capacity checked; `UNPACK_ITEM {itemId}` reverses this.
- Morning: `DEPART` creates daily route, clears temporary boons and heals to max; carried supplies remain. `SKIP_TRIP` goes to stock.
- Route: `CHOOSE_ROUTE {id}`, `RETREAT`. Gathering and events award goods subject to capacity and advance route; battles wait until won/defeated. No duplicate route rewards.
- Battle: `ATTACK {target}` 1 AP; `GUARD` 1 AP; `SKILL {target}` 2 AP once per round; `USE_ITEM {itemId}` 1 AP for herb/tonic/provisions from haul; `END_TURN` resolves poison before surviving enemies' visible intentions, then resets AP to 2 if combat continues. Dead enemies do not act. Hero defeat immediately returns home, loses all haul and boons, preserves bank/equipment/gold. Role skills: poison/heal synergy, shield-bash/guard/counter, mark/burst respectively. Invalid actions spend nothing. Numeric effects are recorded in [ENGINE-NOTES.md](ENGINE-NOTES.md).
- Reward: `CHOOSE_BOON {id}` returns to route or safely returns with the seed after guardian victory.
- Return: `CONTINUE` enters stock without transferring items again. `RETREAT` and the Guardian's `CHOOSE_BOON` perform safe haul transfer and temporary-bonus clearing before the return/victory screen; defeat clears the haul without banking it.
- Stock/shop: `SET_DISPLAY {slot,itemId,price}`. Stock: `OPEN_SHOP` generates six visits. Shop: `SELL {slot}`, `NEXT_CUSTOMER`. Price feedback is clear; demand affects willingness. Last visit advances to night. Customer buys at most one unit.
- Night: `NEXT_DAY` increments day, resets daily trade flag and restores health, then morning.
- Victory triggers once seedBanked and revenue >=150. State keeps summary; new game is a separate explicit UI confirmation.

## Invariants and tuning goals

All resource costs are atomic; currency, quantities, AP and HP stay in bounds. Banked gear never becomes lost expedition loot. Six starting pack slots, eight after upgrade. Start with modest mixed stock and 20 coins, allowing selling even after early defeat. Base HP 24, attack 5, guard 5; role/gear/boons modify these through getStats returning `{maxHp,attack,guard,skillPower,poisonBonus,healBonus}`. Ordinary encounters target 3–5 rounds. Enemy intentions show damage before the player chooses. No rent clock or terminal economy failure. Gameplay is entirely turn-based.

Save payloads are validated at the storage boundary. `validateState` returns boolean and checks meaningful nested bounds/content IDs, not only version. Rendering text never interprets player input as markup. No external runtime assets or analytics.

import { ROLES, GOODS, GEAR, BOONS, ENEMIES, CUSTOMERS, PRICE_LEVELS, demandForDay } from './content.js';

const GOOD_IDS = Object.keys(GOODS);
const PHASES = ['morning', 'route', 'battle', 'reward', 'return', 'stock', 'shop', 'night', 'victory'];
const HOME = ['morning', 'stock', 'night'];
const SLOTS = ['weapon', 'tool', 'charm'];
const CONSUMABLES = ['herb', 'tonic', 'provisions'];
const MAX_NUMBER = 1_000_000_000;
const emptyItems = () => Object.fromEntries(GOOD_IDS.map(id => [id, 0]));
const integer = (n, min = 0, max = MAX_NUMBER) => Number.isSafeInteger(n) && n >= min && n <= max;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const shortText = (value, max = 1000) => typeof value === 'string' && value.length <= max;
const known = (catalog, id) => typeof id === 'string' && Object.hasOwn(catalog, id);
const safeId = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value);

function seedNumber(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) return (Math.floor(seed) >>> 0) || 1;
  let hash = 2166136261;
  for (const char of String(seed)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) || 1;
}

function random(s) {
  let x = s.rng;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  s.rng = x >>> 0;
  return s.rng / 4294967296;
}

function note(s, message) {
  s.message = message;
  s.log = [...s.log, message].slice(-8);
}

function home(s) { return HOME.includes(s.phase); }
function sumItems(items) { return GOOD_IDS.reduce((sum, id) => sum + (items[id] || 0), 0); }
function alive(s) { return s.battle.enemies.filter(e => e.hp > 0); }
function isTarget(s, target) { return integer(target, 0, s.battle.enemies.length - 1) && s.battle.enemies[target].hp > 0; }

export function getStats(state) {
  const stats = { maxHp: 24, attack: 5, guard: 5, skillPower: 0, poisonBonus: 0, healBonus: 0 };
  for (const id of [...Object.values(state.loadout), ...state.boons]) {
    const effects = GEAR[id]?.effects || BOONS[id]?.effects;
    if (effects) for (const [key, value] of Object.entries(effects)) stats[key] += value;
  }
  return stats;
}

export function getCapacity(state) { return 6 + state.packLevel * 2; }
export function getLoad(state) { return sumItems(state.haul); }

export function getPrice(state, itemId, level = 'fair') {
  if (!known(GOODS, itemId) || !known(PRICE_LEVELS, level)) return 0;
  return Math.max(1, Math.round(GOODS[itemId].value * PRICE_LEVELS[level].multiplier));
}

export function getCurrentCustomer(state) {
  const visit = state.customers[state.customerIndex];
  return visit ? { ...CUSTOMERS[visit.id], ...visit } : null;
}

export function createGame(role = 'apothecary', seed = 20261203) {
  if (!known(ROLES, role)) throw new RangeError('Choose a known merchant background.');
  const normalized = seedNumber(seed);
  return {
    version: 1, revision: 0, seed: normalized, rng: normalized,
    phase: 'morning', role, day: 1, gold: 20, revenue: 0,
    bank: { ...emptyItems(), herb: 3, timber: 2, relic: 1 }, haul: emptyItems(),
    ownedGear: [], loadout: { weapon: null, tool: null, charm: null }, packLevel: 0,
    hp: 24, boons: [], route: { step: 0, options: [] }, battle: null, reward: null,
    displays: [{ itemId: 'herb', price: 'fair' }, { itemId: 'timber', price: 'fair' }, { itemId: 'relic', price: 'fair' }],
    customers: [], customerIndex: 0, lastSale: null, result: null,
    seedBanked: false, tradeUsed: false,
    stats: { trips: 0, battles: 0, sales: 0, defeats: 0 },
    log: ['A new sign above the door. A new path beyond the village.'],
    message: 'Welcome to Briar & Barter. Check today’s demand, pack a healing herb, then take the forest path.',
  };
}

function routes(s) {
  const step = s.route.step;
  if (step >= 3) {
    s.route.options = s.day >= 3 && !s.seedBanked ? [{
      id: `d${s.day}-guardian`, name: 'The Heart of the Briar', type: 'boss', danger: 3, resource: 'relic',
      description: 'Face the guardian for the rare seed. Bank your haul first if you are not ready—this trail returns tomorrow.',
    }] : [];
    return;
  }
  const demand = demandForDay(s.day).category;
  const favored = { herb: 'herb', supply: 'timber', relic: 'relic' }[demand];
  const other = ['herb', 'timber', 'relic'][Math.floor(random(s) * 3)];
  const names = {
    herb: ['Moonleaf Meadow', 'The Dewlit Hollow', 'Silverleaf Bend'],
    timber: ['Old Orchard Track', 'The Fallen Oak', 'Heartwood Glade'],
    relic: ['The Forgotten Well', 'Tumbledown Shrine', 'The Sunken Arch'],
  };
  s.route.options = [
    { id: `d${s.day}-s${step}-gather`, name: names[favored][step], description: `A quiet path. Gather ${GOODS[favored].name.toLowerCase()} safely, then choose whether to continue.`, type: 'gather', danger: 0, resource: favored },
    { id: `d${s.day}-s${step}-battle`, name: ['Bramble Crossing', 'Lanternwood Trail', 'The Wildwood Gate'][step], description: `Guarded finds and a forest blessing. Expect ${step === 0 ? 'one creature' : 'two creatures'} and richer ${GOODS[other].name.toLowerCase()} rewards.`, type: 'battle', danger: step + 1, resource: other },
  ];
  if (step === 1) s.route.options.push({ id: `d${s.day}-s${step}-event`, name: 'The Kind Stranger', description: 'A travelling gardener offers a small remedy and something from their basket.', type: 'event', danger: 0, resource: 'herb' });
}

function addLoot(s, items) {
  const gained = emptyItems();
  let missed = 0;
  for (const id of GOOD_IDS) {
    const count = items[id] || 0;
    const take = Math.min(count, Math.max(0, getCapacity(s) - getLoad(s)));
    s.haul[id] += take; gained[id] = take; missed += count - take;
  }
  const names = GOOD_IDS.filter(id => gained[id]).map(id => `${gained[id]} ${GOODS[id].name}`).join(', ');
  return `${names ? `Packed ${names}.` : 'Your pack is full.'}${missed ? ` Left ${missed} ${missed === 1 ? 'find' : 'finds'} behind—make room or return home.` : ''}`;
}

function heal(s, amount) { s.hp = Math.min(getStats(s).maxHp, s.hp + amount); }

function returnHome(s, kind = 'return') {
  const items = { ...s.haul };
  if (kind !== 'defeat') {
    for (const id of GOOD_IDS) s.bank[id] += s.haul[id];
    if (kind === 'guardian') s.seedBanked = true;
  } else s.stats.defeats += 1;
  s.haul = emptyItems(); s.boons = []; s.battle = null; s.reward = null;
  s.route.options = []; s.hp = Math.min(s.hp, getStats(s).maxHp);
  s.phase = 'return';
  const text = kind === 'defeat'
    ? 'The village lanterns guide you home. Your carried finds are lost; your shop, savings, and equipment are safe.'
    : kind === 'guardian'
      ? 'The guardian bows. You bring the rare seed home, along with every find in your pack.'
      : 'Home before the lanterns dim. Every find in your pack is now safe in the shop.';
  s.result = { kind, items, gold: 0, text };
  note(s, text);
}

function intention(enemy, round) {
  if (enemy.id === 'mossboar') return round % 2 === 1
    ? { label: 'Gathering speed', damage: 0, type: 'charge' }
    : { label: `Gore · ${enemy.attack} damage`, damage: enemy.attack, type: 'attack' };
  if (enemy.id === 'thornling' && round % 3 === 2) return { label: 'Thorn guard · 3 shield', damage: 0, type: 'guard' };
  if (enemy.id === 'guardian') {
    if (round % 3 === 2) return { label: 'Briar armor · 5 shield', damage: 0, type: 'guard' };
    const damage = round % 3 === 0 ? 11 : 7;
    return { label: `${round % 3 === 0 ? 'Briar crash' : 'Root sweep'} · ${damage} damage`, damage, type: 'attack' };
  }
  const damage = enemy.id === 'wisp' && round % 2 === 0 ? enemy.attack + 2 : enemy.attack;
  return { label: `${enemy.id === 'wisp' ? 'Spark' : 'Swipe'} · ${damage} damage`, damage, type: 'attack' };
}

function beginBattle(s, option) {
  const kinds = option.type === 'boss' ? ['guardian'] : option.danger === 1 ? ['thornling'] : option.danger === 2 ? ['wisp', 'thornling'] : ['mossboar', 'wisp'];
  s.battle = {
    enemies: kinds.map((id, i) => {
      const spec = ENEMIES[id];
      const e = { id, instanceId: `${option.id}-${i}`, name: spec.name, hp: spec.hp, maxHp: spec.hp, attack: spec.attack, poison: 0, marked: 0, shield: 0 };
      return { ...e, intent: intention(e, 1) };
    }),
    ap: 2, round: 1, guard: 0, skillUsed: false, counter: 0,
    kind: option.type, resource: option.resource, danger: option.danger,
  };
  s.phase = 'battle';
  note(s, option.type === 'boss' ? 'The Briar Guardian stirs. Read its intention before committing your actions.' : 'The path is guarded. You have 2 action points; watch what each creature plans to do.');
}

function damageEnemy(enemy, damage, useMark = false) {
  let amount = damage + (useMark ? enemy.marked : 0);
  if (useMark) enemy.marked = 0;
  const absorbed = Math.min(enemy.shield || 0, amount);
  enemy.shield = (enemy.shield || 0) - absorbed; amount -= absorbed;
  enemy.hp = Math.max(0, enemy.hp - amount);
  return amount;
}

function winBattle(s) {
  const encounter = s.battle;
  s.stats.battles += 1;
  const loot = encounter.kind === 'boss' ? { relic: 2 } : { [encounter.resource || 'herb']: (encounter.danger || 1) === 1 ? 2 : 3 };
  const lootText = addLoot(s, loot);
  const available = Object.keys(BOONS).filter(id => !s.boons.includes(id));
  const first = Math.floor(random(s) * available.length);
  const choices = [available[first], available[(first + 1 + Math.floor(random(s) * Math.max(1, available.length - 1))) % available.length]].filter((id, i, arr) => id && arr.indexOf(id) === i);
  s.reward = { title: encounter.kind === 'boss' ? 'A gift from the old forest' : 'The forest remembers', description: `${lootText} Choose a blessing for the rest of this expedition.`, choices, guardian: encounter.kind === 'boss' };
  s.battle = null; s.phase = 'reward';
  note(s, `${encounter.kind === 'boss' ? 'The guardian is at peace.' : 'The path is clear.'} ${lootText}`);
}

function battleFinished(s) {
  if (s.hp <= 0) { returnHome(s, 'defeat'); return true; }
  if (alive(s).length === 0) { winBattle(s); return true; }
  return false;
}

function makeCustomers(s) {
  const favored = { herb: 'healer', supply: 'guard', relic: 'collector' }[demandForDay(s.day).category];
  const others = Object.keys(CUSTOMERS).filter(id => id !== favored);
  const sequence = [favored, others[0], favored, others[1], others[0], others[1]];
  s.customers = sequence.map((id, i) => ({ id, budget: i === 5 ? 70 : 50, mood: i === 5 ? 'generous' : 'careful' }));
  s.customerIndex = 0; s.lastSale = null;
}

/** Legal commands are atomic. A stale expectedRevision never produces a second charge. */
export function transition(state, action) {
  if (!object(action) || !shortText(action.type, 40) || !state || state.phase === 'victory') return state;
  if (action.expectedRevision !== undefined && action.expectedRevision !== state.revision) return state;
  const s = structuredClone(state);
  const stats = getStats(s);
  const target = action.target === undefined ? s.battle?.enemies.findIndex(e => e.hp > 0) : action.target;
  switch (action.type) {
    case 'TRADE': {
      if (!home(s) || s.tradeUsed) return state;
      const recipe = s.role === 'apothecary' ? ['herb', 2, 'tonic'] : s.role === 'trailwarden' ? ['timber', 2, 'provisions'] : ['relic', 1, 'treasure'];
      if (s.bank[recipe[0]] < recipe[1]) return state;
      s.bank[recipe[0]] -= recipe[1]; s.bank[recipe[2]] += 1; s.tradeUsed = true;
      note(s, `${ROLES[s.role].tradeName}: ${recipe[1]} ${GOODS[recipe[0]].name} became 1 ${GOODS[recipe[2]].name}. Sell it or save it for later.`);
      break;
    }
    case 'BUY_GEAR': {
      const gear = known(GEAR, action.id) ? GEAR[action.id] : null;
      if (!home(s) || !gear || s.ownedGear.includes(gear.id) || s.gold < gear.price) return state;
      s.gold -= gear.price; s.ownedGear.push(gear.id); s.loadout[gear.slot] = gear.id;
      s.hp = Math.min(s.hp, getStats(s).maxHp);
      note(s, `${gear.name} purchased and equipped. ${gear.description}`);
      break;
    }
    case 'EQUIP': {
      const gear = known(GEAR, action.id) ? GEAR[action.id] : null;
      if (!home(s) || !gear || !s.ownedGear.includes(gear.id) || s.loadout[gear.slot] === gear.id) return state;
      s.loadout[gear.slot] = gear.id; s.hp = Math.min(s.hp, getStats(s).maxHp);
      note(s, `${gear.name} is ready for the trail.`); break;
    }
    case 'UPGRADE_PACK':
      if (!home(s) || s.packLevel !== 0 || s.gold < 35) return state;
      s.gold -= 35; s.packLevel = 1;
      note(s, 'A roomier satchel! You can now carry 8 finds and supplies.'); break;
    case 'PACK_ITEM':
      if (!home(s) || !CONSUMABLES.includes(action.itemId) || s.bank[action.itemId] < 1 || getLoad(s) >= getCapacity(s)) return state;
      s.bank[action.itemId] -= 1; s.haul[action.itemId] += 1;
      note(s, `Packed 1 ${GOODS[action.itemId].name}. Supplies share space with your finds.`); break;
    case 'UNPACK_ITEM':
      if (!home(s) || !CONSUMABLES.includes(action.itemId) || s.haul[action.itemId] < 1) return state;
      s.haul[action.itemId] -= 1; s.bank[action.itemId] += 1;
      note(s, `${GOODS[action.itemId].name} returned to the stockroom.`); break;
    case 'DEPART':
      if (s.phase !== 'morning') return state;
      s.boons = []; s.hp = getStats(s).maxHp; s.route = { step: 0, options: [] };
      s.phase = 'route'; s.result = null; s.stats.trips += 1; routes(s);
      note(s, 'Choose a path. Quiet trails guarantee useful stock; guarded trails offer blessings and richer finds.'); break;
    case 'SKIP_TRIP':
      if (s.phase !== 'morning') return state;
      for (const id of GOOD_IDS) { s.bank[id] += s.haul[id]; s.haul[id] = 0; }
      s.phase = 'stock'; note(s, 'A day at the counter. Choose what to display and set your prices.'); break;
    case 'CHOOSE_ROUTE': {
      if (s.phase !== 'route') return state;
      const option = s.route.options.find(o => o.id === action.id);
      if (!option) return state;
      s.route.step += 1; s.route.options = [];
      if (option.type === 'battle' || option.type === 'boss') beginBattle(s, option);
      else {
        if (option.type === 'event') heal(s, 6 + stats.healBonus);
        const loot = { [option.resource]: option.type === 'event' ? 1 : 2 };
        const text = addLoot(s, loot);
        note(s, `${option.type === 'event' ? 'The gardener shares a remedy. Restore up to 6 health. ' : ''}${text}`);
        routes(s);
      }
      break;
    }
    case 'RETREAT':
      if (s.phase !== 'route') return state;
      returnHome(s); break;
    case 'ATTACK': {
      if (s.phase !== 'battle' || s.battle.ap < 1 || !isTarget(s, target)) return state;
      const e = s.battle.enemies[target]; s.battle.ap -= 1;
      const amount = damageEnemy(e, stats.attack, true);
      if (stats.poisonBonus > 0 && e.hp > 0) e.poison = Math.min(50, e.poison + 1);
      note(s, `You strike ${e.name} for ${amount}${e.hp === 0 ? ' and clear the way' : ''}.`);
      battleFinished(s); break;
    }
    case 'GUARD':
      if (s.phase !== 'battle' || s.battle.ap < 1) return state;
      s.battle.ap -= 1; s.battle.guard += stats.guard;
      note(s, `You gain ${stats.guard} guard for the coming enemy turn.`); break;
    case 'SKILL': {
      if (s.phase !== 'battle' || s.battle.ap < 2 || s.battle.skillUsed || !isTarget(s, target)) return state;
      s.battle.ap -= 2; s.battle.skillUsed = true;
      if (s.role === 'apothecary') {
        const e = s.battle.enemies[target];
        const amount = damageEnemy(e, 3 + stats.skillPower);
        if (e.hp > 0) e.poison = Math.min(50, e.poison + 4 + stats.poisonBonus);
        heal(s, 4 + stats.healBonus);
        note(s, `Venom & Vigor: ${amount} damage, ${4 + stats.poisonBonus} poison, and up to ${4 + stats.healBonus} health restored.`);
      } else if (s.role === 'trailwarden') {
        const amount = damageEnemy(s.battle.enemies[target], 3 + stats.skillPower);
        const guard = stats.guard * 2 + stats.skillPower;
        s.battle.guard += guard; s.battle.counter = 3 + stats.skillPower;
        note(s, `Hold the Line: ${amount} shield-bash damage and ${guard} guard. Counter for ${s.battle.counter} when an enemy hits your guard this round.`);
      } else {
        const e = s.battle.enemies[target];
        const amount = damageEnemy(e, 7 + stats.skillPower);
        if (e.hp > 0) e.marked = 4 + stats.skillPower;
        note(s, `Reveal Weakness: ${amount} damage. Your next basic strike against ${e.name} gains ${4 + stats.skillPower} damage.`);
      }
      battleFinished(s); break;
    }
    case 'USE_ITEM': {
      if (s.phase !== 'battle' || s.battle.ap < 1 || !CONSUMABLES.includes(action.itemId) || s.haul[action.itemId] < 1) return state;
      if (action.itemId !== 'provisions' && s.hp >= stats.maxHp) return state;
      s.haul[action.itemId] -= 1; s.battle.ap -= 1;
      if (action.itemId === 'provisions') {
        s.battle.guard += 10 + stats.guard - 5;
        note(s, `Trail Provisions grant ${10 + stats.guard - 5} guard. One fewer bundle to sell, a safer journey home.`);
      } else {
        const amount = (action.itemId === 'tonic' ? 12 : 6) + stats.healBonus;
        heal(s, amount); note(s, `${GOODS[action.itemId].name} restores up to ${amount} health. Your pack has a little more room.`);
      }
      break;
    }
    case 'END_TURN': {
      if (s.phase !== 'battle') return state;
      const battle = s.battle;
      for (const e of battle.enemies) if (e.hp > 0 && e.poison > 0) {
        e.hp = Math.max(0, e.hp - e.poison); e.poison -= 1;
      }
      if (battleFinished(s)) break;
      let damage = 0;
      for (const e of battle.enemies) {
        if (e.hp <= 0) continue;
        if (e.intent.type === 'guard') e.shield = e.id === 'guardian' ? 5 : 3;
        else if (e.intent.type === 'attack') {
          const blocked = Math.min(battle.guard, e.intent.damage);
          battle.guard -= blocked;
          const hit = e.intent.damage - blocked; s.hp = Math.max(0, s.hp - hit); damage += hit;
          if (blocked > 0 && battle.counter > 0) damageEnemy(e, battle.counter);
          if (s.hp <= 0) break;
        }
      }
      if (battleFinished(s)) break;
      battle.round += 1; battle.ap = 2; battle.guard = 0; battle.counter = 0; battle.skillUsed = false;
      for (const e of battle.enemies) e.intent = intention(e, battle.round);
      note(s, `${damage ? `You take ${damage} damage. ` : 'You weather the enemy turn. '}Round ${battle.round}: two fresh action points.`);
      break;
    }
    case 'CHOOSE_BOON':
      if (s.phase !== 'reward' || !s.reward.choices.includes(action.id)) return state;
      s.boons.push(action.id);
      if (action.id === 'moss') heal(s, 5);
      if (s.reward.guardian) returnHome(s, 'guardian');
      else {
        s.reward = null; s.phase = 'route'; routes(s);
        note(s, `${BOONS[action.id].name}: ${BOONS[action.id].description}`);
      }
      break;
    case 'CONTINUE':
      if (s.phase !== 'return') return state;
      s.phase = 'stock'; note(s, 'Your finds are in the stockroom. Fill the displays and choose a price for each.'); break;
    case 'SET_DISPLAY': {
      if (!['stock', 'shop'].includes(s.phase) || !integer(action.slot, 0, 2) || (action.itemId !== null && !known(GOODS, action.itemId)) || !known(PRICE_LEVELS, action.price)) return state;
      const old = s.displays[action.slot];
      if (old.itemId === action.itemId && old.price === action.price) return state;
      s.displays[action.slot] = { itemId: action.itemId, price: action.price };
      note(s, action.itemId ? `${GOODS[action.itemId].name} displayed at ${getPrice(s, action.itemId, action.price)} coins each.` : 'The display is cleared.'); break;
    }
    case 'OPEN_SHOP':
      if (s.phase !== 'stock') return state;
      makeCustomers(s); s.phase = 'shop';
      note(s, 'The bell above the door rings. Match the customer’s need to a display; you can adjust prices between offers.'); break;
    case 'SELL': {
      if (s.phase !== 'shop' || !integer(action.slot, 0, 2) || s.lastSale?.success) return state;
      const listing = s.displays[action.slot]; const customer = getCurrentCustomer(s);
      if (!customer || !listing.itemId || s.bank[listing.itemId] < 1) return state;
      const good = GOODS[listing.itemId]; const price = getPrice(s, good.id, listing.price);
      const inDemand = good.category === demandForDay(s.day).category;
      const willing = listing.price !== 'premium' || inDemand || customer.mood === 'generous';
      let failure = '';
      if (good.category !== customer.category) failure = `${customer.name} needs ${customer.category === 'herb' ? 'herbs or a tonic' : customer.category === 'supply' ? 'timber or provisions' : 'a relic or an appraised curio'} today.`;
      else if (price > customer.budget) failure = `${customer.name} has only ${customer.budget} coins to spend. Try a lower price.`;
      else if (!willing) failure = `${customer.name} finds the premium too steep. A fair or bargain price would suit them.`;
      if (failure) { s.lastSale = { success: false, itemId: good.id, price, text: failure }; note(s, failure); }
      else {
        s.bank[good.id] -= 1; s.gold += price; s.revenue += price; s.stats.sales += 1;
        const text = `${customer.name} buys ${good.name} for ${price} coins. ${listing.price === 'bargain' ? '“That is very kind of you.”' : inDemand && listing.price === 'premium' ? '“Just what the village needs!”' : '“A fair deal. Thank you.”'}`;
        s.lastSale = { success: true, itemId: good.id, price, text }; note(s, text);
      }
      break;
    }
    case 'NEXT_CUSTOMER':
      if (s.phase !== 'shop') return state;
      s.customerIndex += 1; s.lastSale = null;
      if (s.customerIndex >= s.customers.length) { s.phase = 'night'; note(s, 'The last customer heads home. Invest in tomorrow, then turn the sign for a new day.'); }
      else note(s, `${getCurrentCustomer(s).name} steps up to the counter.`);
      break;
    case 'NEXT_DAY':
      if (s.phase !== 'night') return state;
      s.day += 1; s.tradeUsed = false; s.hp = getStats(s).maxHp;
      s.customers = []; s.customerIndex = 0; s.lastSale = null; s.result = null;
      s.phase = 'morning'; s.route = { step: 0, options: [] };
      note(s, `Day ${s.day}. ${demandForDay(s.day).description}`); break;
    default: return state;
  }
  s.revision = state.revision + 1;
  if (s.seedBanked && s.revenue >= 150) {
    s.phase = 'victory';
    note(s, 'A shop worth coming home to. The rare seed is safe, and your first 150 coins of trade have helped the village bloom.');
  }
  return s;
}

function validItems(items) {
  return object(items) && Object.keys(items).length === GOOD_IDS.length && GOOD_IDS.every(id => integer(items[id]));
}

function validEnemy(e) {
  return object(e) && known(ENEMIES, e.id) && safeId(e.instanceId) && shortText(e.name, 100)
    && integer(e.maxHp, 1, 1000) && integer(e.hp, 0, e.maxHp) && integer(e.attack, 0, 100)
    && integer(e.poison, 0, 50) && integer(e.marked, 0, 50) && integer(e.shield ?? 0, 0, 100)
    && object(e.intent) && shortText(e.intent.label, 100) && integer(e.intent.damage, 0, 100)
    && ['attack', 'guard', 'charge'].includes(e.intent.type);
}

/** Storage boundary: reject malformed, inconsistent, or unrecognized save payloads. */
export function validateState(s) {
  try {
    if (!object(s) || s.version !== 1 || !integer(s.revision) || !integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295)
      || !PHASES.includes(s.phase) || !known(ROLES, s.role) || !integer(s.day, 1, 10000)
      || !integer(s.gold) || !integer(s.revenue) || !validItems(s.bank) || !validItems(s.haul)
      || !integer(s.packLevel, 0, 1) || !Array.isArray(s.ownedGear) || new Set(s.ownedGear).size !== s.ownedGear.length
      || s.ownedGear.some(id => !known(GEAR, id)) || !object(s.loadout)
      || Object.keys(s.loadout).length !== 3 || !SLOTS.every(slot => s.loadout[slot] === null || (GEAR[s.loadout[slot]]?.slot === slot && s.ownedGear.includes(s.loadout[slot])))
      || !Array.isArray(s.boons) || new Set(s.boons).size !== s.boons.length || s.boons.some(id => !known(BOONS, id))
      || !integer(s.hp, 0, getStats(s).maxHp) || getLoad(s) > getCapacity(s)
      || typeof s.seedBanked !== 'boolean' || typeof s.tradeUsed !== 'boolean'
      || !object(s.stats) || !['trips', 'battles', 'sales', 'defeats'].every(k => integer(s.stats[k]))
      || !Array.isArray(s.log) || s.log.length > 8 || !s.log.every(x => shortText(x)) || !shortText(s.message)
      || !object(s.route) || !integer(s.route.step, 0, 4) || !Array.isArray(s.route.options) || s.route.options.length > 3) return false;
    if (!s.route.options.every(o => object(o) && safeId(o.id) && shortText(o.name, 100) && shortText(o.description)
      && ['gather', 'battle', 'event', 'boss'].includes(o.type) && integer(o.danger, 0, 3) && known(GOODS, o.resource))
      || new Set(s.route.options.map(o => o.id)).size !== s.route.options.length) return false;
    if (!Array.isArray(s.displays) || s.displays.length !== 3 || !s.displays.every(d => object(d) && (d.itemId === null || known(GOODS, d.itemId)) && known(PRICE_LEVELS, d.price))) return false;
    if (!Array.isArray(s.customers) || s.customers.length > 6 || !s.customers.every(c => object(c) && known(CUSTOMERS, c.id) && integer(c.budget, 0, 1000) && ['careful', 'generous'].includes(c.mood)) || !integer(s.customerIndex, 0, s.customers.length)) return false;
    if (s.lastSale !== null && (!object(s.lastSale) || typeof s.lastSale.success !== 'boolean' || !known(GOODS, s.lastSale.itemId) || !integer(s.lastSale.price) || !shortText(s.lastSale.text))) return false;
    if (s.result !== null && (!object(s.result) || !['return', 'defeat', 'guardian'].includes(s.result.kind) || !validItems(s.result.items) || !integer(s.result.gold) || !shortText(s.result.text))) return false;
    if (s.battle !== null && (!object(s.battle) || !Array.isArray(s.battle.enemies) || s.battle.enemies.length < 1 || s.battle.enemies.length > 2 || !s.battle.enemies.every(validEnemy)
      || !integer(s.battle.ap, 0, 2) || !integer(s.battle.round, 1, 10000) || !integer(s.battle.guard, 0, 1000) || typeof s.battle.skillUsed !== 'boolean'
      || !integer(s.battle.counter ?? 0, 0, 100) || (s.battle.kind !== undefined && !['battle', 'boss'].includes(s.battle.kind)) || (s.battle.resource !== undefined && !known(GOODS, s.battle.resource)) || (s.battle.danger !== undefined && !integer(s.battle.danger, 1, 3)))) return false;
    if (s.reward !== null && (!object(s.reward) || !shortText(s.reward.title, 100) || !shortText(s.reward.description) || typeof s.reward.guardian !== 'boolean' || !Array.isArray(s.reward.choices)
      || s.reward.choices.length < 1 || s.reward.choices.length > 2 || !s.reward.choices.every(id => known(BOONS, id) && !s.boons.includes(id)) || new Set(s.reward.choices).size !== s.reward.choices.length)) return false;
    if ((s.phase === 'battle') !== (s.battle !== null) || (s.phase === 'reward') !== (s.reward !== null)) return false;
    if (s.phase === 'battle' && (s.hp <= 0 || !s.battle.enemies.some(e => e.hp > 0))) return false;
    if (s.phase === 'shop' && (s.customers.length !== 6 || s.customerIndex >= 6)) return false;
    if (s.phase === 'return' && s.result === null) return false;
    if (s.phase === 'victory' && (!s.seedBanked || s.revenue < 150)) return false;
    if (!['route', 'battle', 'reward'].includes(s.phase) && s.boons.length) return false;
    return true;
  } catch { return false; }
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame, transition, getStats, getPrice, getCapacity, getLoad,
  getCurrentCustomer, validateState,
} from '../src/engine.js';
import { ROLES, GOODS, GEAR, BOONS } from '../src/content.js';

const roles = ['apothecary', 'trailwarden', 'broker'];
const copy = value => structuredClone(value);
const act = (state, type, data = {}) => transition(state, { type, ...data, expectedRevision: state.revision });
const count = (state, key) => Object.values(state[key]).reduce((sum, n) => sum + n, 0);

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    for (const item of Object.values(value)) deepFreeze(item);
  }
  return value;
}

function battleFixture(role = 'apothecary') {
  const route = act(createGame(role, 2301), 'DEPART');
  const option = route.route.options.find(option => option.type === 'battle');
  const state = act(route, 'CHOOSE_ROUTE', { id: option.id });
  Object.assign(state.battle.enemies[0], {
    hp: 60, maxHp: 60, attack: 7, intent: { label: 'Strike · 7', damage: 7, type: 'attack' },
  });
  assert.ok(validateState(state), 'Focused battle fixture must satisfy the save contract');
  return state;
}

function assertResources(state) {
  assert.ok(validateState(state), `Invalid state in ${state.phase}: ${state.message}`);
  for (const key of ['bank', 'haul']) for (const [id, n] of Object.entries(state[key])) {
    assert.ok(id in GOODS, `Unknown item ${id}`);
    assert.ok(Number.isInteger(n) && n >= 0, `${key}.${id} must be a nonnegative integer`);
  }
  assert.ok(getLoad(state) <= getCapacity(state));
  assert.ok(Number.isFinite(state.gold) && state.gold >= 0);
  assert.ok(Number.isFinite(state.revenue) && state.revenue >= 0);
  assert.ok(state.hp >= 0 && state.hp <= getStats(state).maxHp);
}

function sellDay(start) {
  let state = start;
  if (state.phase === 'return') state = act(state, 'CONTINUE');
  assert.equal(state.phase, 'stock');
  state = act(state, 'OPEN_SHOP');
  let visits = 0;
  while (state.phase === 'shop' && visits++ < 8) {
    const customer = getCurrentCustomer(state);
    assert.ok(customer);
    const available = Object.keys(GOODS).filter(id => state.bank[id] > 0)
      .sort((a, b) => (GOODS[b].category === customer.category) - (GOODS[a].category === customer.category)
        || GOODS[b].value - GOODS[a].value);
    outer: for (const id of available) for (const price of ['premium', 'fair', 'bargain']) {
      state = act(state, 'SET_DISPLAY', { slot: 0, itemId: id, price });
      state = act(state, 'SELL', { slot: 0 });
      if (state.lastSale?.success || state.phase === 'victory') break outer;
    }
    assertResources(state);
    if (state.phase === 'shop') state = act(state, 'NEXT_CUSTOMER');
  }
  assert.ok(['night', 'victory'].includes(state.phase), `Shop did not finish: ${state.phase}`);
  return state;
}

function resolveBattle(start) {
  let state = start;
  let steps = 0;
  while (state.phase === 'battle' && steps++ < 120) {
    const target = state.battle.enemies.findIndex(enemy => enemy.hp > 0);
    assert.ok(target >= 0, 'A completed battle must leave battle phase');
    const maxHp = getStats(state).maxHp;
    const incoming = state.battle.enemies.filter(e => e.hp > 0).reduce((sum, e) => sum + e.intent.damage, 0);
    if (state.battle.ap > 0 && state.hp <= maxHp - 6 && ['tonic', 'herb'].some(id => state.haul[id] > 0)) {
      const itemId = ['tonic', 'herb'].find(id => state.haul[id] > 0);
      state = act(state, 'USE_ITEM', { itemId });
    } else if (state.battle.ap > 0 && incoming - state.battle.guard >= state.hp) {
      state = act(state, 'GUARD');
    } else if (state.battle.ap === 2 && !state.battle.skillUsed
      && !(state.role === 'broker' && state.battle.enemies[target].marked > 0)) {
      state = act(state, 'SKILL', { target });
    } else if (state.battle.ap > 0) {
      state = act(state, 'ATTACK', { target });
    } else {
      state = act(state, 'END_TURN');
    }
    assertResources(state);
  }
  assert.ok(steps < 120, 'Battle action loop stalled');
  return state;
}

test('every role starts with a valid independent state and a six-slot pack', () => {
  for (const role of roles) {
    const state = createGame(role, 42);
    assert.equal(state.role, role);
    assert.equal(state.gold, 20);
    assert.equal(state.phase, 'morning');
    assert.equal(getCapacity(state), 6);
    assertResources(state);
    const second = createGame(role, 42);
    state.bank.herb += 1;
    assert.notDeepEqual(state.bank, second.bank);
  }
});

test('transitions do not mutate their input and stale repeated actions spend once', () => {
  const initial = deepFreeze(createGame('apothecary', 77));
  const action = { type: 'DEPART', expectedRevision: initial.revision };
  const next = transition(initial, action);
  assert.equal(initial.phase, 'morning');
  assert.equal(next.phase, 'route');
  assert.equal(next.revision, initial.revision + 1);
  assert.strictEqual(transition(next, action), next);
  assert.strictEqual(act(next, 'BUY_GEAR', { id: 'missing' }), next);
  assert.strictEqual(act(next, 'UNKNOWN'), next);
});

test('seed and resumed RNG reproduce the same route choices and rewards', () => {
  let left = act(createGame('broker', 9001), 'DEPART');
  let right = act(createGame('broker', 9001), 'DEPART');
  assert.deepEqual(left, right);
  for (let i = 0; i < 3; i++) {
    const option = left.route.options.find(option => option.type === 'gather');
    assert.ok(option, 'Each stage needs a safe gathering recovery path');
    left = act(left, 'CHOOSE_ROUTE', { id: option.id });
    right = act(JSON.parse(JSON.stringify(right)), 'CHOOSE_ROUTE', { id: option.id });
    assert.deepEqual(left, right);
    assertResources(left);
  }
});

test('route rewards are bounded, have a safe choice, and cannot replay a stale selection', () => {
  for (let seed = 1; seed <= 30; seed++) {
    let state = act(createGame('trailwarden', seed), 'DEPART');
    for (let stage = 0; stage < 3; stage++) {
      const options = state.route.options;
      assert.equal(new Set(options.map(option => option.id)).size, options.length);
      const safe = options.find(option => option.type === 'gather');
      assert.ok(safe, `Seed ${seed}, stage ${stage} has no recovery route`);
      assert.ok(!options.some(option => option.type === 'boss'), 'Guardian is gated until day three');
      const stale = { type: 'CHOOSE_ROUTE', id: safe.id, expectedRevision: state.revision };
      const previousStep = state.route.step;
      state = transition(state, stale);
      assert.equal(state.route.step, previousStep + 1);
      assert.strictEqual(transition(state, stale), state);
      assertResources(state);
    }
  }
});

test('packing transfers ownership, enforces capacity and never duplicates items', () => {
  let state = createGame('apothecary', 17);
  state.bank.herb = 12;
  const original = state.bank.herb;
  for (let i = 0; i < 6; i++) state = act(state, 'PACK_ITEM', { itemId: 'herb' });
  assert.equal(getLoad(state), 6);
  assert.equal(state.bank.herb + state.haul.herb, original);
  assert.strictEqual(act(state, 'PACK_ITEM', { itemId: 'herb' }), state);
  state = act(state, 'UNPACK_ITEM', { itemId: 'herb' });
  assert.equal(getLoad(state), 5);
  assert.equal(state.bank.herb + state.haul.herb, original);
  assert.strictEqual(act(state, 'PACK_ITEM', { itemId: 'not-a-good' }), state);
  const command = { type: 'PACK_ITEM', itemId: 'herb', expectedRevision: state.revision };
  const packed = transition(state, command);
  assert.equal(getLoad(packed), 6);
  assert.strictEqual(transition(packed, command), packed);
});

test('profession conversions spend their actual inputs and run at most once a day', () => {
  const conversions = { apothecary: ['herb', 2, 'tonic'], trailwarden: ['timber', 2, 'provisions'], broker: ['relic', 1, 'treasure'] };
  for (const role of roles) {
    const [input, cost, output] = conversions[role];
    const before = createGame(role, 21);
    before.bank[input] = cost + 2;
    const next = act(before, 'TRADE');
    assert.equal(next.bank[input], before.bank[input] - cost);
    assert.equal(next.bank[output], (before.bank[output] || 0) + 1);
    assert.equal(next.tradeUsed, true);
    assert.strictEqual(act(next, 'TRADE'), next);
    const poor = copy(before);
    poor.bank[input] = cost - 1;
    assert.strictEqual(act(poor, 'TRADE'), poor);
  }
});

test('AP and valid targets constrain attacks and skills', () => {
  let state = battleFixture();
  assert.strictEqual(act(state, 'ATTACK', { target: -1 }), state);
  assert.strictEqual(act(state, 'ATTACK', { target: 9 }), state);
  assert.strictEqual(act(state, 'SKILL', { target: 9 }), state);
  state = act(state, 'ATTACK', { target: 0 });
  assert.equal(state.battle.ap, 1);
  assert.strictEqual(act(state, 'SKILL', { target: 0 }), state);
  state = act(state, 'ATTACK', { target: 0 });
  assert.equal(state.battle.ap, 0);
  assert.strictEqual(act(state, 'ATTACK', { target: 0 }), state);
  assert.strictEqual(act(state, 'GUARD'), state);
});

test('defeated enemies do not deal their telegraphed damage', () => {
  const before = battleFixture('broker');
  before.battle.enemies[0].hp = 1;
  before.battle.enemies.push({ ...copy(before.battle.enemies[0]), instanceId: 'survivor', hp: 40, maxHp: 40,
    attack: 3, intent: { label: 'Peck · 3', damage: 3, type: 'attack' } });
  const killed = act(before, 'ATTACK', { target: 0 });
  const after = act(killed, 'END_TURN');
  assert.equal(after.hp, before.hp - 3);
});

test('using field supplies spends one actual item and AP; phantom supplies cannot heal', () => {
  const before = battleFixture('apothecary');
  before.hp -= 9;
  before.haul.herb = 1;
  const after = act(before, 'USE_ITEM', { itemId: 'herb' });
  assert.equal(after.haul.herb || 0, 0);
  assert.equal(after.battle.ap, before.battle.ap - 1);
  assert.ok(after.hp > before.hp && after.hp <= getStats(after).maxHp);
  assert.strictEqual(act(after, 'USE_ITEM', { itemId: 'herb' }), after);
  assert.strictEqual(act(after, 'USE_ITEM', { itemId: 'relic' }), after);
});

test('apothecary poison, trailwarden protection and broker mark produce distinct battle effects', () => {
  const apo = battleFixture('apothecary');
  apo.hp -= 8;
  const poisoned = act(apo, 'SKILL', { target: 0 });
  assert.ok(poisoned.battle.enemies[0].poison > 0);
  assert.ok(poisoned.hp > apo.hp, 'Apothecary skill should also restore health');
  const ward = battleFixture('trailwarden');
  const protectedState = act(ward, 'SKILL', { target: 0 });
  assert.ok(protectedState.battle.guard > ward.battle.guard);
  const afterEnemy = act(protectedState, 'END_TURN');
  assert.ok(afterEnemy.hp > ward.hp - ward.battle.enemies[0].intent.damage);
  const broker = battleFixture('broker');
  const marked = act(broker, 'SKILL', { target: 0 });
  assert.ok(marked.battle.enemies[0].marked > 0 || marked.battle.enemies[0].hp < broker.battle.enemies[0].hp - getStats(broker).attack,
    'Broker skill must mark or deal its distinct burst damage');
  for (const state of [poisoned, protectedState, marked]) {
    assert.equal(state.battle.ap, 0);
    assert.equal(state.battle.skillUsed, true);
    assert.strictEqual(act(state, 'SKILL', { target: 0 }), state);
  }
});

test('poison resolves before enemy actions, counter lands, and a mark strengthens only one strike', () => {
  const apo = battleFixture('apothecary');
  apo.battle.enemies[0].hp = 7;
  const poisoned = act(apo, 'SKILL', { target: 0 });
  assert.equal(poisoned.phase, 'battle');
  const poisonWin = act(poisoned, 'END_TURN');
  assert.equal(poisonWin.phase, 'reward');
  assert.equal(poisonWin.hp, apo.hp, 'Lethal poison prevents the announced strike');

  const ward = act(battleFixture('trailwarden'), 'SKILL', { target: 0 });
  const countered = act(ward, 'END_TURN');
  assert.ok(countered.battle.enemies[0].hp < ward.battle.enemies[0].hp);
  assert.equal(countered.hp, ward.hp);
  assert.equal(countered.battle.ap, 2);
  assert.equal(countered.battle.skillUsed, false);
  assert.equal(countered.battle.guard, 0);

  const marked = act(battleFixture('broker'), 'SKILL', { target: 0 });
  const ready = act(marked, 'END_TURN');
  const mark = ready.battle.enemies[0].marked;
  const first = act(ready, 'ATTACK', { target: 0 });
  assert.equal(ready.battle.enemies[0].hp - first.battle.enemies[0].hp, getStats(ready).attack + mark);
  assert.equal(first.battle.enemies[0].marked, 0);
  const second = act(first, 'ATTACK', { target: 0 });
  assert.equal(first.battle.enemies[0].hp - second.battle.enemies[0].hp, getStats(first).attack);
});

test('defeat removes only expedition goods and preserves bank, gear and earned money', () => {
  const before = battleFixture('broker');
  before.hp = 1;
  before.haul.herb = 2;
  before.haul.relic = 2;
  const weapon = Object.values(GEAR).find(g => g.slot === 'weapon');
  before.ownedGear = [weapon.id];
  before.loadout.weapon = weapon.id;
  before.boons = [Object.keys(BOONS)[0]];
  before.gold = 91;
  before.revenue = 71;
  assert.ok(validateState(before));
  const after = act(before, 'END_TURN');
  assert.equal(after.phase, 'return');
  assert.equal(after.result.kind, 'defeat');
  assert.equal(count(after, 'haul'), 0);
  assert.deepEqual(after.bank, before.bank);
  assert.deepEqual(after.ownedGear, before.ownedGear);
  assert.deepEqual(after.loadout, before.loadout);
  assert.equal(after.gold, before.gold);
  assert.equal(after.seedBanked, false);
  assert.deepEqual(after.boons, []);
  assert.equal(after.stats.defeats, before.stats.defeats + 1);
  let recovered = act(act(after, 'CONTINUE'), 'OPEN_SHOP');
  for (let i = 0; i < 6; i++) recovered = act(recovered, 'NEXT_CUSTOMER');
  recovered = act(recovered, 'NEXT_DAY');
  assert.equal(recovered.hp, getStats(recovered).maxHp);
  recovered = act(recovered, 'DEPART');
  const safe = recovered.route.options.find(option => option.type === 'gather');
  recovered = act(recovered, 'CHOOSE_ROUTE', { id: safe.id });
  assert.ok(getLoad(recovered) > 0, 'Safe gathering keeps a defeated merchant in business');
});

test('safe return banks haul exactly once, including after save/resume', () => {
  let state = act(createGame('trailwarden', 60), 'DEPART');
  const option = state.route.options.find(option => option.type === 'gather');
  state = act(state, 'CHOOSE_ROUTE', { id: option.id });
  const total = count(state, 'bank') + count(state, 'haul');
  state = act(state, 'RETREAT');
  state = act(JSON.parse(JSON.stringify(state)), 'CONTINUE');
  assert.equal(state.phase, 'stock');
  assert.equal(count(state, 'bank'), total);
  assert.equal(count(state, 'haul'), 0);
  assert.strictEqual(act(state, 'CONTINUE'), state);
});

test('duplicated display listings cannot duplicate stock or sell twice to one customer', () => {
  let state = act(createGame('broker', 80), 'SKIP_TRIP');
  state = act(state, 'OPEN_SHOP');
  const customer = getCurrentCustomer(state);
  const id = Object.keys(GOODS).find(id => GOODS[id].category === customer.category);
  state.bank[id] = 1;
  state = act(state, 'SET_DISPLAY', { slot: 0, itemId: id, price: 'bargain' });
  state = act(state, 'SET_DISPLAY', { slot: 1, itemId: id, price: 'bargain' });
  assert.equal(state.bank[id], 1, 'Listing is not a stock operation');
  const gold = state.gold;
  const price = getPrice(state, id, 'bargain');
  const command = { type: 'SELL', slot: 0, expectedRevision: state.revision };
  const sold = transition(state, command);
  assert.equal(sold.lastSale.success, true);
  assert.equal(sold.bank[id] || 0, 0);
  assert.equal(sold.gold, gold + price);
  assert.strictEqual(transition(sold, command), sold);
  assert.strictEqual(act(sold, 'SELL', { slot: 1 }), sold);
  const following = act(sold, 'NEXT_CUSTOMER');
  const rejected = act(following, 'SELL', { slot: 1 });
  assert.equal(rejected.gold, following.gold);
  assert.equal(rejected.bank[id] || 0, 0);
});

test('gear purchase, ownership and pack upgrade cannot be charged twice', () => {
  let state = createGame('trailwarden', 101);
  state.gold = 1000;
  const gear = Object.values(GEAR).find(item => !state.ownedGear.includes(item.id));
  const purchase = act(state, 'BUY_GEAR', { id: gear.id });
  assert.equal(purchase.gold, state.gold - gear.price);
  assert.ok(purchase.ownedGear.includes(gear.id));
  assert.strictEqual(act(purchase, 'BUY_GEAR', { id: gear.id }), purchase);
  const equipped = act(purchase, 'EQUIP', { id: gear.id });
  assert.equal(equipped.loadout[gear.slot], gear.id);
  assert.strictEqual(act(equipped, 'EQUIP', { id: 'unowned-imaginary-item' }), equipped);
  const upgraded = act(equipped, 'UPGRADE_PACK');
  assert.equal(getCapacity(upgraded), 8);
  assert.ok(upgraded.gold < equipped.gold);
  assert.strictEqual(act(upgraded, 'UPGRADE_PACK'), upgraded);
});

test('save validation rejects malformed nested data instead of accepting version alone', () => {
  const initial = createGame('apothecary', 12);
  const invalid = [null, {}, [], { version: 1 }];
  const mutations = [
    s => { s.bank.herb = -1; }, s => { s.bank.herb = 0.5; },
    s => { s.bank.unknown = 1; }, s => { s.haul.herb = 100; },
    s => { s.role = 'nonexistent'; }, s => { s.phase = 'not-a-phase'; },
    s => { s.gold = -1; }, s => { s.gold = Infinity; },
    s => { s.day = 0; }, s => { s.hp = getStats(s).maxHp + 1; },
    s => { s.revision = -1; }, s => { s.rng = 'bad'; },
    s => { s.loadout.weapon = 'missing'; }, s => { s.ownedGear = ['missing']; },
    s => { s.displays[0].itemId = 'missing'; }, s => { s.displays[0].price = 'free'; },
    s => { s.customers = [{ id: 'missing', budget: 1, mood: 1 }]; },
    s => { s.boons = ['missing']; }, s => { s.stats.sales = -1; },
  ];
  for (const mutate of mutations) { const value = copy(initial); mutate(value); invalid.push(value); }
  for (const value of invalid) assert.equal(validateState(value), false, `Accepted malformed state: ${JSON.stringify(value)}`);
  assert.equal(validateState(JSON.parse(JSON.stringify(initial))), true);
});

test('active route, battle, reward and customer saves round-trip and reject corrupt nested data', () => {
  const route = act(createGame('broker', 88), 'DEPART');
  const battle = battleFixture('broker');
  const almostWon = copy(battle);
  almostWon.battle.enemies[0].hp = 1;
  const reward = act(almostWon, 'ATTACK', { target: 0 });
  const shop = act(act(createGame('broker', 88), 'SKIP_TRIP'), 'OPEN_SHOP');
  for (const state of [route, battle, reward, shop]) {
    const restored = JSON.parse(JSON.stringify(state));
    assert.equal(validateState(restored), true, `Valid ${state.phase} save rejected`);
    assert.deepEqual(restored, state);
  }
  const resumed = act(JSON.parse(JSON.stringify(battle)), 'ATTACK', { target: 0 });
  assert.deepEqual(resumed, act(battle, 'ATTACK', { target: 0 }));
  const cases = [
    [route, s => { s.route.options[0].resource = 'unknown'; }],
    [route, s => { s.route.options[0].danger = -1; }],
    [route, s => { s.route.options[1].id = s.route.options[0].id; }],
    [battle, s => { s.battle.ap = 3; }],
    [battle, s => { s.battle.enemies[0].intent.damage = -1; }],
    [battle, s => { s.battle.enemies[0].intent.type = 'unhandled'; }],
    [battle, s => { s.battle.enemies[0].hp = Infinity; }],
    [battle, s => { s.battle = null; }],
    [battle, s => { s.phase = 'morning'; }],
    [reward, s => { s.reward.choices = ['unknown']; }],
    [reward, s => { s.reward.choices = []; }],
    [reward, s => { s.reward = null; }],
    [shop, s => { s.customerIndex = 6; }],
    [shop, s => { s.customers[0].budget = -1; }],
    [shop, s => { s.customers[0].mood = 'unhandled'; }],
    [shop, s => { s.loadout.weapon = Object.keys(GEAR)[0]; }],
  ];
  for (const [valid, mutate] of cases) {
    const corrupt = copy(valid);
    mutate(corrupt);
    assert.equal(validateState(corrupt), false, `Accepted damaged ${valid.phase} payload`);
  }
});

for (const role of roles) test(`${ROLES[role].name}: legal decisions can reach victory by day three`, () => {
  let state = createGame(role, 4242);
  for (let day = 1; day <= 3 && state.phase !== 'victory'; day++) {
    assert.equal(state.day, day);
    state = act(state, 'TRADE');
    if (day === 3) for (const id of ['tonic', 'herb']) {
      while (state.bank[id] > 0 && getLoad(state) < 2) state = act(state, 'PACK_ITEM', { itemId: id });
    }
    // One deliberate loadout per calling, bought only with coins earned by legal sales.
    const loadout = {
      apothecary: ['emberwand', 'fieldkit', 'mooncharm'],
      trailwarden: ['thornblade', 'wardshield', 'sunstone'],
      broker: ['thornblade', 'fieldkit', 'sunstone'],
    }[role];
    for (const id of loadout) {
      const gear = GEAR[id];
      if (day > 1 && !state.ownedGear.includes(id) && gear.price <= state.gold) {
        state = act(state, 'BUY_GEAR', { id: gear.id });
        state = act(state, 'EQUIP', { id: gear.id });
      }
    }
    state = act(state, 'DEPART');
    let stages = 0;
    while (state.phase === 'route' && stages++ < 5) {
      const guardian = day === 3 && state.route.options.find(option => option.type === 'boss');
      const safe = state.route.options.find(option => option.type === 'gather');
      const option = guardian || safe;
      if (!option || (!guardian && state.route.step >= 3)) { state = act(state, 'RETREAT'); break; }
      state = act(state, 'CHOOSE_ROUTE', { id: option.id });
      if (state.phase === 'battle') state = resolveBattle(state);
      if (state.phase === 'reward') state = act(state, 'CHOOSE_BOON', { id: state.reward.choices[0] });
      assert.notEqual(state.result?.kind, 'defeat', `${role} lost the scripted fair-path encounter`);
      assertResources(state);
    }
    if (state.phase === 'route') state = act(state, 'RETREAT');
    if (state.phase !== 'victory') state = sellDay(state);
    if (day < 3 && state.phase !== 'victory') state = act(state, 'NEXT_DAY');
  }
  assert.equal(state.seedBanked, true);
  assert.ok(state.revenue >= 150, `${role} earned ${state.revenue}, below the three-day target`);
  assert.equal(state.phase, 'victory');
  assert.ok(state.stats.sales > 0);
  assert.ok(state.stats.battles > 0);
});

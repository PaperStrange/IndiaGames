// 一个星期的规则，以及由 week-model.mjs 量出的条件。模型的结果是 agent model，不代表人的感受。
import assert from 'node:assert/strict';
import test from 'node:test';
import { NIGHTS, createNightRules, nightById, nightOrder } from '../src/nights.js';
import { TUNING } from '../src/tuning.js';
import { canBuy, closeNight, createLedger, isWeekOver, nextNight, openShop, rentOf, toolsForSale } from '../src/week.js';
import { averageIncome, averageWeek, createRandom, PLANS } from './week-model.mjs';

const HAND_IDS = ['practised', 'newcomer'];
const NIGHTS_PER_CELL = 200;
const WEEKS_PER_CELL = 60;
const LEAD = 1.15;
const PLAN_LEAD = 1.1;
const [BEST_PLAN, ...OTHER_PLANS] = Object.keys(PLANS);

const night = (coins, changes = {}) => ({ coins, servedWays: ['wild'], lostCount: 0, told: [], ...changes });

for (const hand of HAND_IDS) {
  test(`${hand} hand: each sign leads by 15% or more on at least two of the nights 2 to 6`, () => {
    const leads = { wild: 0, sealed: 0 };
    for (const { id, better } of NIGHTS.slice(1, 6)) {
      const income = { wild: averageIncome({ hand, nightId: id, sign: 'wild' }, NIGHTS_PER_CELL), sealed: averageIncome({ hand, nightId: id, sign: 'sealed' }, NIGHTS_PER_CELL) };
      const [leader, other] = income.wild > income.sealed ? ['wild', 'sealed'] : ['sealed', 'wild'];
      assert.equal(leader, better, `${id}: ${income.wild.toFixed(0)} under WILD, ${income.sealed.toFixed(0)} under SEALED`);
      if (income[leader] >= income[other] * LEAD) leads[leader] += 1;
    }
    assert.ok(leads.wild >= 2 && leads.sealed >= 2, JSON.stringify(leads));
  });

  test(`${hand} hand: the plan that reads the news and the own shop ends the week 10% above every other plan`, () => {
    const best = averageWeek({ plan: BEST_PLAN, hand }, WEEKS_PER_CELL).coins;
    for (const plan of OTHER_PLANS) {
      const { coins } = averageWeek({ plan, hand }, WEEKS_PER_CELL);
      assert.ok(best >= coins * PLAN_LEAD, `"${BEST_PLAN}" ends with ${best.toFixed(0)}, "${plan}" with ${coins.toFixed(0)}`);
    }
  });

  test(`${hand} hand: two gifts of the neighbours decide the better sign of the last night`, () => {
    const lead = (gifts, sign, other) => {
      const [first, second] = [sign, other].map((way) => averageIncome({ hand, nightId: 'lights-out', sign: way, gifts }, NIGHTS_PER_CELL));
      assert.ok(first >= second, `${gifts.join(' and ')}: ${sign} ${first.toFixed(0)}, ${other} ${second.toFixed(0)}`);
      return first / second;
    };
    assert.ok(lead(['roof-box', 'warning-bell'], 'wild', 'sealed') >= PLAN_LEAD);
    assert.ok(lead(['cutting-hand', 'rival-stall'], 'sealed', 'wild') >= LEAD);
  });
}

test('turning away from the search light earns more on the last night', () => {
  const [away, on] = [true, false].map((dodgesCheck) => averageIncome({ nightId: 'lights-out', sign: 'wild', options: { dodgesCheck } }, NIGHTS_PER_CELL));
  assert.ok(away > on, `turning away ${away.toFixed(0)}, cutting on ${on.toFixed(0)}`);
});

test('a night changes only its own copy of the rules', () => {
  const before = structuredClone(TUNING);
  for (const { id } of NIGHTS) createNightRules(TUNING, { nightId: id, sign: 'wild', tools: ['second-blade'], gifts: ['rival-stall', 'warning-bell'] });
  assert.deepEqual(TUNING, before);
});

test('the first week has its fixed order; later weeks shuffle the nights 3 to 6 and never turn every night', () => {
  const first = nightOrder(1, createRandom(1));
  assert.deepEqual(first, NIGHTS.map(({ id }) => id));
  const seen = new Set();
  for (let seed = 1; seed <= 100; seed += 1) {
    const order = nightOrder(2, createRandom(seed));
    seen.add(order.join());
    assert.deepEqual([...order].sort(), [...first].sort());
    assert.deepEqual([order[0], order[1], order[6]], [first[0], first[1], first[6]]);
    const better = order.map((id) => nightById(id).better).filter((way) => way !== null);
    assert.ok(better.some((way, index) => index > 0 && way === better[index - 1]), order.join());
  }
  assert.ok(seen.size > 5);
});

test('one tool a morning from night 2 on, paid at the opening, and two on the counter at most', () => {
  const ledger = createLedger(TUNING, createRandom(1));
  const { week } = ledger;
  assert.deepEqual(toolsForSale(TUNING, week), []);
  const second = { ...week, nightNumber: 2, coins: TUNING.tools.maker.price };
  assert.ok(canBuy(TUNING, second, 'maker'));
  assert.ok(!canBuy(TUNING, second, 'second-blade'));
  const opened = openShop(TUNING, second, 'sealed', 'maker');
  assert.deepEqual([opened.coins, opened.sign, opened.tools], [0, 'sealed', ['maker']]);
  const closed = closeNight(TUNING, { ...ledger, week: opened }, night(20)).lines.at(-1);
  assert.deepEqual([closed.spent, closed.income, closed.coins], [TUNING.tools.maker.price, 20, 20], 'the price of a tool has its own number in the ledger');
  assert.throws(() => openShop(TUNING, opened, 'wild', 'basket'), /cannot be bought/);
  assert.deepEqual(toolsForSale(TUNING, { ...opened, coins: 500, tools: ['maker', 'basket'] }), []);
});

test('the ledger gains a line a night, its last sum is the till, and the shop closes when the rent is missing', () => {
  let ledger = createLedger(TUNING, createRandom(1));
  for (let number = 1; number <= 3; number += 1) {
    ledger = closeNight(TUNING, ledger, night(ledger.week.coins + 100));
    assert.equal(ledger.lines.length, number);
    assert.equal(ledger.lines.at(-1).coins, ledger.week.coins);
    assert.equal(ledger.lines.at(-1).income, 100);
    assert.equal(isWeekOver(ledger), false);
    ledger = nextNight(TUNING, ledger, createRandom(1));
  }
  const closed = closeNight(TUNING, ledger, night(rentOf(ledger.week) - 1));
  assert.equal(closed.lines.at(-1).reason, 'shopClosed');
  assert.equal(isWeekOver(closed), true);
  assert.equal(closed.bestCoins, null);
  const fresh = nextNight(TUNING, closed, createRandom(1));
  assert.deepEqual([fresh.week.number, fresh.week.nightNumber, fresh.week.coins, fresh.lines.length], [2, 1, TUNING.startCoins, 0]);
});

test('the best week and the endings stay, and a rich week raises the next rent', () => {
  let ledger = createLedger(TUNING, createRandom(1));
  const told = [{ story: 'hand', beat: 'ask', answer: 'wild' }, { story: 'hand', beat: 'turn', answer: 'sealed' }, { story: 'hand', beat: 'end', answer: null }];
  for (let number = 1; number <= 7; number += 1) {
    ledger = closeNight(TUNING, ledger, night(ledger.week.coins + 200, { told: number <= 3 ? [told[number - 1]] : [] }));
    if (number < 7) ledger = nextNight(TUNING, ledger, createRandom(1));
  }
  const { coins } = ledger.week;
  assert.ok(coins >= TUNING.higherRent.fromCoins);
  const next = nextNight(TUNING, ledger, createRandom(1));
  assert.equal(next.bestCoins, coins);
  assert.deepEqual(next.endings, ['hand-sealed']);
  assert.deepEqual(next.week.rents, TUNING.rents.map((rent) => Math.ceil(rent * TUNING.higherRent.factor)));
  assert.equal(next.isRentHigher, true);
});

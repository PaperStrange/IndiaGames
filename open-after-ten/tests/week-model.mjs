// 用 build 自己的规则与 bot 玩很多夜、很多个星期，算出每一种打算的平均结果。
// week.test.mjs 在 npm test 里使用它，measure-week.mjs 用它写出完整的表格。结果是 agent model，不代表人的感受。
import { createPlayer, HANDS } from '../src/bots.js';
import { createNightRules, nightById } from '../src/nights.js';
import { advanceRound, answerVisit, createRoundState, isNightOver, pressKnife, turnBy } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { canBuy, closeNight, createLedger, isWeekOver, nextNight, openShop, rulesOfNight } from '../src/week.js';

const SECONDS_PER_DECISION = 0.05;

// 固定的随机序列（mulberry32），同一个 seed 每次得到同样的数
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// 玩一夜，返回结束时的 round。happened 收到每一件发生的事与它的时刻
export function playNight(rules, coins, player, random, happened = () => {}) {
  let round = createRoundState(rules, coins);
  const apply = (result) => {
    round = result.round;
    for (const happening of result.happenings) happened(happening, round);
  };
  while (!isNightOver(round)) {
    const { x, y, act } = player(round, rules);
    if (x !== 0) apply(turnBy(round, x));
    if (y !== 0) apply(answerVisit(round, y < 0 ? 0 : 1, rules));
    if (act) apply(pressKnife(round, rules, random));
    apply(advanceRound(round, SECONDS_PER_DECISION, rules, random));
  }
  return round;
}

const mean = (numbers) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

// 一夜的平均收入。settings 是 createNightRules 的第二个参数，再加上 hand 与给 bot 的 options
export function averageIncome({ hand = 'practised', options = {}, tuning = TUNING, ...settings }, count) {
  const incomes = [];
  for (let seed = 1; seed <= count; seed += 1) {
    const rules = createNightRules(tuning, settings);
    // 从 100 开始，所以失去的钱不会碰到 0
    const round = playNight(rules, 100, createPlayer(HANDS[hand], createRandom(seed + 5000), options), createRandom(seed));
    incomes.push(round.coins - 100);
  }
  return mean(incomes);
}

// 选招牌的打算。每一项是 (week) => 'wild' 或 'sealed'
const nightOf = (week) => nightById(week.order[week.nightNumber - 1]);
const MONEY_LINE = { opening: 'wild', 'moth-week': 'sealed', 'weak-power': 'wild', 'swarm-night': 'wild', 'pay-day': 'sealed', rain: 'sealed', 'lights-out': 'wild' };
const OTHER_LINE = { opening: 'wild', 'moth-week': 'sealed', 'weak-power': 'wild', 'swarm-night': 'sealed', 'pay-day': 'wild', rain: 'wild', 'lights-out': 'sealed' };
const opposite = { wild: 'sealed', sealed: 'wild' };
// 最后一夜两块招牌差不多，故事留下的东西决定哪一块更好
const lastNightSign = (week) => (week.stories.hand.turn === 'wild' ? 'sealed' : 'wild');
const bestSign = (week) => nightOf(week).better ?? (nightOf(week).id === 'lights-out' ? lastNightSign(week) : 'sealed');
export const PLANS = {
  'reads both lines and the own shop': bestSign,
  'follows the money line': (week) => MONEY_LINE[nightOf(week).id],
  'follows the other line': (week) => OTHER_LINE[nightOf(week).id],
  'always wild': () => 'wild',
  'always sealed': () => 'sealed',
  'turns every night, sealed first': (week) => (week.nightNumber % 2 === 1 ? 'sealed' : 'wild'),
  'turns every night, wild first': (week) => (week.nightNumber % 2 === 1 ? 'wild' : 'sealed'),
  'the wrong sign every night': (week) => opposite[bestSign(week)],
};

// 一个星期：返回 { coins, isOpen }。tools 是按次序想买的工具，钱在付完工具之后至少留下 spareCoins
export function playWeek({ plan, hand = 'practised', tools = [], options = {}, tuning = TUNING, spareCoins = 0 }, seed) {
  const random = createRandom(seed);
  const player = createPlayer(HANDS[hand], createRandom(seed + 5000), options);
  let ledger = createLedger(tuning, random);
  for (;;) {
    const { week } = ledger;
    // 第一夜从 WILD 开始，招牌不能选
    const sign = week.nightNumber === 1 ? 'wild' : PLANS[plan](week);
    const wanted = tools.find((id) => !week.tools.includes(id));
    const toolId = wanted !== undefined && canBuy(tuning, week, wanted) && week.coins - tuning.tools[wanted].price >= spareCoins ? wanted : null;
    ledger = { ...ledger, week: openShop(tuning, week, sign, toolId) };
    const round = playNight(rulesOfNight(tuning, ledger.week), ledger.week.coins, player, random);
    ledger = closeNight(tuning, ledger, round);
    if (isWeekOver(ledger)) return { coins: ledger.week.coins, isOpen: ledger.lines.at(-1).reason === 'rentPaid', nightCount: ledger.lines.length };
    ledger = nextNight(tuning, ledger, random);
  }
}

// 很多个星期的平均：coins 是没有关门的星期结束时的钱（关门的算 0），openShare 是没有关门的比例
export function averageWeek(settings, count) {
  const weeks = Array.from({ length: count }, (unused, index) => playWeek(settings, index + 1));
  return { coins: mean(weeks.map(({ coins, isOpen }) => (isOpen ? coins : 0))), openShare: mean(weeks.map(({ isOpen }) => (isOpen ? 1 : 0))) };
}

// 用 build 自己的规则与 bot 玩很多天、很多个星期，算出每一种打法的平均结果。
// week.test.mjs 在 npm test 里使用它，measure-week.mjs 用它写出完整的表格。结果是 agent model，不代表人的感受。
import { createBlindPlayer, createPlayer, HANDS } from '../src/bots.js';
import { DAYS, dayOf } from '../src/days.js';
import { closeDay, createLedger, isWeekOver, nextDay, roundSettings } from '../src/ledger.js';
import { advanceRound, chip, createRoundState, isDayOver, swingHammer } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP_SECONDS = 1 / 60;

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

// 做出玩家的一个决定，返回 { round, happenings }
export function performDecision(round, decision, tuning, random) {
  if (decision === null) return { round, happenings: [] };
  return decision === 'swing' ? swingHammer(round, tuning) : chip(round, decision === 'left' ? -1 : 1, tuning, random);
}

// 玩一天，返回结束时的 round。happened 收到每一件发生的事
export function playDay(settings, player, random, { tuning = TUNING, happened = () => {} } = {}) {
  let round = createRoundState({ mode: 'solo', hasKeepsake: false, ...settings }, tuning, random);
  const apply = (result) => {
    round = result.round;
    for (const happening of result.happenings) happened(happening, round);
  };
  while (!isDayOver(round)) {
    apply(performDecision(round, player(round), tuning, random));
    apply(advanceRound(round, STEP_SECONDS, tuning, random));
  }
  return round;
}

const mean = (numbers) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

// 一天的平均：earned 是得到的砖减去付给屋顶的砖。从 1000 块开始，所以屋顶的费用总能付清
function averageDay(dayNumber, createBot, count, tuning) {
  const days = Array.from({ length: count }, (unused, index) => playDay({ dayNumber, bricks: 1000 }, createBot(createRandom(index + 5000)), createRandom(index + 1), { tuning }));
  return {
    earned: mean(days.map(({ bricks }) => bricks - 1000)),
    wallCount: mean(days.map(({ wallCount }) => wallCount)),
    roofCount: mean(days.map(({ roofCount }) => roofCount)),
    keepsakeShare: mean(days.map(({ foundKeepsake }) => (foundKeepsake ? 1 : 0))),
  };
}

export const averageWay = (dayNumber, hand, way, count, tuning = TUNING) => averageDay(dayNumber, (random) => createPlayer(HANDS[hand], way, random, tuning), count, tuning);

// 两种凿满八块的打法里更好的一种
export function averageFull(dayNumber, hand, count, tuning = TUNING) {
  const [early, stubborn] = ['full', 'stubborn'].map((way) => averageWay(dayNumber, hand, way, count, tuning));
  return early.earned >= stubborn.earned ? early : stubborn;
}

// 闭着眼睛按节拍的打法：三种节拍，三种砖数，看一眼或者完全不看
export const BLIND_PLANS = [true, false].flatMap((looksOnce) =>
  [0.5, 0.7, 1].flatMap((beatSeconds) => [3, 5, 8].map((target) => ({ beatSeconds, target, looksOnce }))),
);
export const averageBlind = (dayNumber, plan, count, tuning = TUNING) => averageDay(dayNumber, () => createBlindPlayer(plan, tuning), count, tuning);

export function bestBlind(dayNumber, count, tuning = TUNING) {
  return BLIND_PLANS.map((plan) => ({ plan, ...averageBlind(dayNumber, plan, count, tuning) })).reduce((best, next) => (next.earned > best.earned ? next : best));
}

// 一个星期的打算，每一项是 (day) => way。八块全松有报酬的一天，凿满八块的玩家不提前打
const fullWayOf = ({ fullPay }) => (fullPay > 0 ? 'stubborn' : 'full');
export const WEEK_PLANS = {
  'picks the better way each day': (day) => (day.better === 'full' ? fullWayOf(day) : 'quick'),
  'always full': fullWayOf,
  'always quick': () => 'quick',
  'the wrong way each day': (day) => (day.better === 'full' ? 'quick' : fullWayOf(day)),
};

export function playWeek({ plan, hand }, seed, tuning = TUNING) {
  const random = createRandom(seed);
  const botRandom = createRandom(seed + 5000);
  let ledger = createLedger(tuning);
  for (;;) {
    const player = createPlayer(HANDS[hand], WEEK_PLANS[plan](dayOf(ledger.dayNumber)), botRandom, tuning);
    ledger = closeDay(tuning, ledger, playDay(roundSettings(ledger, 'solo'), player, random, { tuning }));
    if (isWeekOver(ledger)) return ledger;
    ledger = nextDay(tuning, ledger);
  }
}

// 很多个星期的平均：house 是走完的星期的砖（没有走完的算 0），wholeShare 是走完的比例
export function averageWeek(settings, count, tuning = TUNING) {
  const weeks = Array.from({ length: count }, (unused, index) => playWeek(settings, index + 1, tuning));
  const isWhole = ({ lines }) => lines.length === DAYS.length && lines.at(-1).reason === 'crewPaid';
  return {
    house: mean(weeks.map((ledger) => (isWhole(ledger) ? ledger.bricks : 0))),
    wholeShare: mean(weeks.map((ledger) => (isWhole(ledger) ? 1 : 0))),
    keepsakeCount: mean(weeks.map(({ keepsakes }) => keepsakes.length)),
  };
}

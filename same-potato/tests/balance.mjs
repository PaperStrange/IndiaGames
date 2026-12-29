// 用游戏自己的规则（src/rules.js）与自动操作的玩家（src/bots.js）比较计划：npm run balance
// 一个计划是两个价格：低于 grabBelow 就买，从 sellFrom 开始卖。
// 打印两张表：第一个版本的 highestLimit 与现在的 highestLimit。两张表使用同样的计划与同样的随机序列。
import { createTrader } from '../src/bots.js';
import { advanceRound, canTrade, createRoundState, pressKey, roundResult } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const FIRST_VERSION_HIGHEST_LIMIT = 1000;
const STEP_SECONDS = 1 / 60;
const SEARCH_ROUNDS = 100;
const FINAL_ROUNDS = 600;
const REACTION_SECONDS = 0.4;
const BUY_PRICES = [20, 40, 60, 90, 120, 170, 250, 400];
const SELL_PRICES = [40, 60, 90, 120, 150, 190, 250, 320, 430, 600, 800];
const OLD_BEST = { grabBelow: 250, sellFrom: 430 };
// 从不按键的玩家：不买，也不卖
const NEVER_PRESS = { grabBelow: 0, sellFrom: Infinity };

// mulberry32：同一个 seed 总是给出同样的序列
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function playRound(bots, tuning, seed) {
  const random = createRandom(seed);
  let round = createRoundState('duo', tuning, random);
  while (round.endReason === null) {
    ({ round } = advanceRound(round, STEP_SECONDS, tuning, random));
    // 先看的玩家逐局轮换，两个人在同一刻按键时没有固定的一方占先
    for (const index of seed % 4 < 2 ? [0, 1] : [1, 0]) {
      const { potato, secondsLeft, players } = round;
      if (bots[index]({ canTrade: canTrade(round), secondsLeft, potato, players }, index).act) ({ round } = pressKey(round, index, tuning));
    }
  }
  return roundResult(round).leader;
}

// first 的计划对 second 的计划：各自赢下的局数占的百分比，每一局之后两个人交换座位
function compare(first, second, tuning, rounds) {
  const bots = [first, second].map((plan) => createTrader({ ...plan, reactionSeconds: REACTION_SECONDS }));
  const wins = [0, 0];
  for (let seed = 0; seed < rounds; seed += 1) {
    const isSwapped = seed % 2 === 1;
    const leader = playRound(isSwapped ? [bots[1], bots[0]] : bots, tuning, seed);
    if (leader !== null) wins[isSwapped ? 1 - leader : leader] += 1;
  }
  return wins.map((count) => (100 * count) / rounds);
}

const nameOf = ({ grabBelow, sellFrom }) => (sellFrom === Infinity ? 'never press' : `buy < ${grabBelow}, sell from ${sellFrom}`);
const show = ([won, lost]) => `${won.toFixed(1)} : ${lost.toFixed(1)}`;

const PLANS = BUY_PRICES.flatMap((grabBelow) => SELL_PRICES.filter((sellFrom) => sellFrom > grabBelow).map((sellFrom) => ({ grabBelow, sellFrom })));

// 对 plan 赢得最多的计划
function bestAnswer(plan, tuning) {
  const scored = PLANS.map((answer) => {
    const [won, lost] = compare(answer, plan, tuning, SEARCH_ROUNDS);
    return { answer, lead: won - lost };
  });
  return scored.reduce((best, candidate) => (candidate.lead > best.lead ? candidate : best)).answer;
}

for (const highestLimit of [FIRST_VERSION_HIGHEST_LIMIT, TUNING.potato.highestLimit]) {
  const tuning = { ...TUNING, potato: { ...TUNING.potato, highestLimit } };
  const answer = bestAnswer(OLD_BEST, tuning);
  const answerToAnswer = bestAnswer(answer, tuning);
  const rows = [OLD_BEST, answer, answerToAnswer, { grabBelow: 60, sellFrom: 90 }, { grabBelow: 170, sellFrom: 320 }, NEVER_PRESS]
    .filter((plan, index, plans) => plans.findIndex((other) => nameOf(other) === nameOf(plan)) === index);
  console.log(`\n## Hidden limit ${tuning.potato.lowestLimit} to ${highestLimit}\n`);
  console.log(`Best answer to "${nameOf(OLD_BEST)}" among ${PLANS.length} plans: "${nameOf(answer)}". Best answer to that one: "${nameOf(answerToAnswer)}".\n`);
  console.log(`| Row won : column won, % of ${FINAL_ROUNDS} rounds | ${rows.map(nameOf).join(' | ')} |`);
  console.log(`|---|${rows.map(() => '---').join('|')}|`);
  for (const row of rows) {
    console.log(`| ${nameOf(row)} | ${rows.map((column) => (row === column ? 'same' : show(compare(row, column, tuning, FINAL_ROUNDS)))).join(' | ')} |`);
  }
}

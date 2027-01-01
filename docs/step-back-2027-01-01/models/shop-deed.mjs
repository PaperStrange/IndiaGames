// Open After Ten 的提议："店铺可以一部分一部分地买下来"。用 build 自己的一夜的规则与 bot，只换掉房租与早上的决定。
// 用法：node models/shop-deed.mjs [每一格的店铺数] > models/shop-deed.txt
// 结果是 agent model：它说明第几夜能买到什么，不说明人的感受。build 的文件只被读取。
import { createPlayer, HANDS } from '../src/open-after-ten/src/bots.js';
import { nightById, nightOrder } from '../src/open-after-ten/src/nights.js';
import { advanceRound, answerVisit, createRoundState, isNightOver, pressKnife, turnBy } from '../src/open-after-ten/src/rules.js';
import { TUNING } from '../src/open-after-ten/src/tuning.js';
import { createLedger, openShop, rulesOfNight } from '../src/open-after-ten/src/week.js';
import { advanceStories } from '../src/open-after-ten/src/stories.js';

const SECONDS_PER_DECISION = 0.05;
const LONGEST_NIGHTS = 40;

// prices：六个部分的价格，按买下的次序。rents：第几夜的整间店的房租，之后的每一夜都是最后一个数。
// 每买下一部分，房租少六分之一
export const DEED = {
  parts: 6,
  prices: [50, 75, 100, 125, 150, 200],
  rents: [40, 60, 75, 90, 105, 120, 135],
};
export const rentOf = (night, owned) => Math.round((DEED.rents[Math.min(night, DEED.rents.length) - 1] * (DEED.parts - owned)) / DEED.parts);

// 固定的随机序列（mulberry32），同一个 seed 每次得到同样的数
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function playNight(rules, coins, player, random) {
  let round = createRoundState(rules, coins);
  const apply = (result) => {
    round = result.round;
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

const MONEY_LINE = { opening: 'wild', 'meter-week': 'sealed', 'weak-power': 'wild', inspection: 'wild', 'pay-day': 'sealed', rain: 'sealed', 'lights-out': 'wild' };
const SIGNS = {
  'reads the news': (id) => nightById(id).better ?? 'sealed',
  'follows the money line': (id) => MONEY_LINE[id],
  'always wild': () => 'wild',
};

// 一间店从第一夜到买下全部。spare 是买下一部分之后至少留下的钱
function playShop({ sign, hand, spare }, seed) {
  const random = createRandom(seed);
  const player = createPlayer(HANDS[hand], createRandom(seed + 5000));
  let week = createLedger(TUNING, random).week;
  let owned = 0;
  let takenBack = 0;
  const boughtOn = [];
  for (let night = 1; night <= LONGEST_NIGHTS; night += 1) {
    const place = (night - 1) % 7;
    if (place === 0 && night > 1) week = { ...week, number: week.number + 1, order: nightOrder(week.number + 1, random) };
    week = { ...week, nightNumber: place + 1 };
    // 早上：钱够的时候买一部分，一个早上最多一部分
    if (owned < DEED.parts && night > 1 && week.coins >= DEED.prices[owned] + spare) {
      week = { ...week, coins: week.coins - DEED.prices[owned] };
      owned += 1;
      boughtOn.push(night);
      if (owned === DEED.parts) return { boughtOn, ownedOn: night, takenBack, isLost: false };
    }
    week = openShop(TUNING, week, night === 1 ? 'wild' : SIGNS[sign](week.order[place]), null);
    const round = playNight(rulesOfNight(TUNING, week), week.coins, player, random);
    week = { ...week, coins: round.coins, stories: advanceStories(week.stories, round.told) };
    const rent = rentOf(night, owned);
    if (week.coins >= rent) week = { ...week, coins: week.coins - rent };
    // 付不起房租：房东收回最后买下的一部分；什么也没有的时候店铺关门
    else if (owned > 0) {
      owned -= 1;
      boughtOn.pop();
      takenBack += 1;
      week = { ...week, coins: 0 };
    } else return { boughtOn, ownedOn: null, takenBack, isLost: true, lostOn: night };
  }
  return { boughtOn, ownedOn: null, takenBack, isLost: false };
}

const count = Number(process.argv[2] ?? 200);
const middle = (values) => values.toSorted((first, second) => first - second)[Math.floor(values.length / 2)];
console.log(`Shops a cell: ${count}. ${JSON.stringify(DEED)}. Sum of the prices: ${DEED.prices.reduce((sum, price) => sum + price, 0)}. No tools are bought.\n`);
console.log('| Hand | Sign | Coins kept back | Shops closed for good | First part owned by the morning of night 3 | Parts owned on the morning of night 7, middle shop | Whole shop owned: morning of night, middle shop (10% to 90%) | Owned before night 7 | Parts taken back a shop |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const hand of ['practised', 'newcomer']) {
  for (const sign of Object.keys(SIGNS)) {
    for (const spare of [0, 40]) {
      const shops = Array.from({ length: count }, (unused, index) => playShop({ sign, hand, spare }, index + 1));
      const percent = (isWanted) => `${((100 * shops.filter(isWanted).length) / count).toFixed(0)}%`;
      const owned = shops.flatMap(({ ownedOn }) => (ownedOn === null ? [] : [ownedOn])).toSorted((first, second) => first - second);
      const at = (share) => owned[Math.floor((owned.length - 1) * share)] ?? 'none';
      const partsBy7 = middle(shops.map(({ boughtOn }) => boughtOn.filter((night) => night <= 7).length));
      console.log(
        `| ${hand} | ${sign} | ${spare} | ${percent(({ isLost }) => isLost)} | ${percent(({ boughtOn }) => boughtOn[0] <= 3)} | ${partsBy7} | ${at(0.5)} (${at(0.1)} to ${at(0.9)}) | ${percent(({ ownedOn }) => ownedOn !== null && ownedOn < 7)} | ${(shops.reduce((sum, { takenBack }) => sum + takenBack, 0) / count).toFixed(1)} |`,
      );
    }
  }
}

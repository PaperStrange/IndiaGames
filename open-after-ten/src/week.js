// 一个星期与整场游玩的账本。纯函数，不依赖 Phaser。账本放在 Phaser 游戏的 registry 里，页面重新载入之后从头开始。
import { createNightRules, nightOrder } from './nights.js';
import { advanceStories, createProgress, endingsOf, giftsOf, visitsOfNight } from './stories.js';

// week 的形状：
//   number, nightNumber   第几个星期、第几夜，从 1 开始
//   order                 七夜的 id
//   rents                 七夜的房租
//   coins, sign           店里的钱，门上的招牌
//   tools, stories        买了的工具的 id，故事的进度
//   spent                 今天早上买工具用掉的钱
function createWeek(tuning, number, rents, random) {
  return {
    number,
    nightNumber: 1,
    order: nightOrder(number, random),
    rents,
    coins: tuning.startCoins,
    sign: 'wild',
    tools: [],
    spent: 0,
    stories: createProgress(),
  };
}

// ledger 的形状：
//   week       正在进行的星期
//   lines      这个星期每一夜一行：{ nightNumber, sign, spent, income, rent, coins, servedWays, lostCount, told, reason }。
//              前一行的 coins 减去 spent，加上 income，付得起的时候再减去 rent，就是这一行的 coins
//   bestCoins  这场游玩里最好的一个星期付完最后一次房租之后的钱，没有的时候是 null
//   endings    这场游玩里看见过的结局
//   isRentHigher  这个星期的房租比平时高
export function createLedger(tuning, random) {
  return { week: createWeek(tuning, 1, tuning.rents, random), lines: [], bestCoins: null, endings: [], isRentHigher: false };
}

export const isWeekOver = ({ week, lines }) => {
  const last = lines.at(-1);
  return last !== undefined && (last.reason === 'shopClosed' || last.nightNumber === week.order.length);
};

export const rentOf = ({ rents, nightNumber }) => rents[nightNumber - 1];

// 这一夜的规则，sign 是门上的招牌
export function rulesOfNight(tuning, week, sign = week.sign) {
  return createNightRules(tuning, {
    nightId: week.order[week.nightNumber - 1],
    sign,
    tools: week.tools,
    gifts: giftsOf(week.stories),
    visits: visitsOfNight(week.stories, week.nightNumber, tuning),
  });
}

// 早上能够买的工具：还没有买，并且柜台上还有位置
export const toolsForSale = (tuning, { tools, nightNumber }) =>
  nightNumber === 1 || tools.length >= tuning.toolPlaces ? [] : Object.keys(tuning.tools).filter((id) => !tools.includes(id));

export const canBuy = (tuning, week, toolId) => toolsForSale(tuning, week).includes(toolId) && week.coins >= tuning.tools[toolId].price;

// 开门：招牌定下来，买下标出的工具（toolId 为 null 时什么也不买）
export function openShop(tuning, week, sign, toolId) {
  if (toolId === null) return { ...week, sign };
  if (!canBuy(tuning, week, toolId)) throw new Error(`The tool "${toolId}" cannot be bought on night ${week.nightNumber} with ${week.coins} coins`);
  const { price } = tuning.tools[toolId];
  return { ...week, sign, coins: week.coins - price, spent: price, tools: [...week.tools, toolId] };
}

// 一夜结束：付房租，账本多一行。round 是 rules.js 的 round，它的 coins 是付房租之前的钱
export function closeNight(tuning, ledger, round) {
  const { week } = ledger;
  const rent = rentOf(week);
  const isPaid = round.coins >= rent;
  const coins = isPaid ? round.coins - rent : round.coins;
  const stories = advanceStories(week.stories, round.told);
  const line = {
    nightNumber: week.nightNumber,
    sign: week.sign,
    spent: week.spent,
    income: round.coins - week.coins,
    rent,
    coins,
    servedWays: round.servedWays,
    lostCount: round.lostCount,
    told: round.told,
    reason: isPaid ? 'rentPaid' : 'shopClosed',
  };
  const isLastNight = week.nightNumber === week.order.length;
  return {
    ...ledger,
    week: { ...week, coins, stories },
    lines: [...ledger.lines, line],
    bestCoins: isPaid && isLastNight ? Math.max(coins, ledger.bestCoins ?? 0) : ledger.bestCoins,
    endings: [...new Set([...ledger.endings, ...endingsOf(stories)])],
  };
}

// 下一夜，或者在星期结束之后开始新的星期。最好的星期与看见过的结局留下来
export function nextNight(tuning, ledger, random) {
  const { week } = ledger;
  if (!isWeekOver(ledger)) return { ...ledger, week: { ...week, nightNumber: week.nightNumber + 1, spent: 0 } };
  const { fromCoins, factor } = tuning.higherRent;
  const isRentHigher = ledger.lines.at(-1).reason === 'rentPaid' && week.coins >= fromCoins;
  const rents = isRentHigher ? tuning.rents.map((rent) => Math.ceil(rent * factor)) : tuning.rents;
  return { ...ledger, week: createWeek(tuning, week.number + 1, rents, random), lines: [], isRentHigher };
}

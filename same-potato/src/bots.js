// 自动操作的玩家，纯函数：看到桌面，返回这一刻的操作，不依赖 Phaser。tests/quick.mjs 用它们玩一局。
//
// table 是某一刻的桌面，里面只有玩家看得到的内容：
//   { canTrade, secondsLeft, potato: { price, holder, heldSeconds }, players: [{ coins }] }
// canTrade 表示 potato 在一只手里，按键现在有作用；heldSeconds 是它在这只手里停留的时间。
// 返回的操作是 { act }：act 为 true 时按一次自己的键。
import { pressFee, writtenPrice } from './rules.js';
import { TUNING } from './tuning.js';

const REST = { act: false };
const PRESS = { act: true };
// 铃响的时候 potato 一定爆开，所以最后这几秒只卖不买
const LAST_SECONDS = 5;

// 低于 grabBelow 的 potato 从对方手里买来，自己手里的涨到 sellFrom 就卖掉。
// 看到 potato 之后过 reactionSeconds 才按键；付完会没有 coin 的时候不买
export const createTrader = ({ grabBelow, sellFrom, reactionSeconds }) => (table, index) => {
  const { canTrade, secondsLeft, potato, players } = table;
  if (!canTrade || potato.heldSeconds < reactionSeconds) return REST;
  const isLast = secondsLeft <= LAST_SECONDS;
  if (potato.holder === index) return isLast || potato.price >= sellFrom ? PRESS : REST;
  const cost = writtenPrice(potato.price) + pressFee(potato.price, TUNING);
  return !isLast && potato.price < grabBelow && players[index].coins > cost ? PRESS : REST;
};

// 有计划的玩家：便宜的时候买，留到价格明显上涨之后卖
export const tradeByPlan = createTrader({ grabBelow: 40, sellFrom: 60, reactionSeconds: 0.4 });

// 大胆的玩家：贵的也买，留到更高的价格
export const tradeBoldly = createTrader({ grabBelow: 60, sellFrom: 90, reactionSeconds: 0.55 });

// 花光 coin 的玩家：只要按键有作用就按，每一次都让给对方一部分；拿到贵的 potato 之后一直留到它爆开。
// 检查用它看一个玩家没有 coin 之后的样子
const DEAR_PRICE = 120;
export function tradeWithoutRest({ canTrade, potato }, index) {
  const keeps = potato.holder === index && potato.price >= DEAR_PRICE;
  return canTrade && !keeps ? PRESS : REST;
}

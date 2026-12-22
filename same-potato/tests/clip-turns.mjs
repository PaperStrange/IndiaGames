// 录短片时代替两个人玩的 player module，由 scripts/capture-play.mjs 的 --player 使用：takeTurn(page, mode) 在一局里被反复调用。
// 两个玩家只看画面上的内容：价格、两个钱包、时钟，以及哪只手拿着 potato。每个新的 potato 他们各自重新想好两个价格：
// 低于 grabBelow 时从对方手里买来，自己手里的涨到 sellFrom 时卖掉。看到之后过一小段反应时间才按键。
import { TUNING } from '../src/tuning.js';
import { PLAYER_KEYS, PLAYER_TEXTURES } from './game.mjs';

const TURN_MILLISECONDS = 40;
// 铃响的时候 potato 一定爆开，所以最后这几秒只卖不买
const LAST_SECONDS = 5;
const REACTION_MILLISECONDS = { shortest: 250, longest: 450 };
// 每个玩家想价格的范围：玩家 1 留得久一点，玩家 2 买得贵一点
const PRICE_HABITS = [
  { grabBelow: { shortest: 70, longest: 100 }, sellFrom: { shortest: 210, longest: 280 } },
  { grabBelow: { shortest: 80, longest: 140 }, sellFrom: { shortest: 170, longest: 260 } },
];
// 买一次付写着的价格与让给对方的部分
const COST_SHARE = 1 + TUNING.potato.feeShare;

const between = ({ shortest, longest }) => shortest + Math.random() * (longest - shortest);

// minds[index] 是玩家 index 此刻的想法：{ grabBelow, sellFrom, pressAt }，pressAt 是决定按键的时刻，没有决定时是 null
let minds = null;
let lastPrice = Infinity;

const readTable = (page) =>
  page.evaluate((holdingTextures) => {
    const play = window.game.scene.getScene('play');
    return {
      price: Number(play.priceText.text),
      secondsLeft: Number(play.timeText.text),
      coins: play.purseTexts.map(({ text }) => Number(text)),
      holder: play.hands.findIndex(({ texture }, index) => texture.key === holdingTextures[index]),
    };
  }, PLAYER_TEXTURES.map(({ holding }) => holding));

function wantsPress({ price, secondsLeft, coins, holder }, index, { grabBelow, sellFrom }) {
  if (holder === -1) return false;
  const isLast = secondsLeft <= LAST_SECONDS;
  if (holder === index) return isLast || price >= sellFrom;
  return !isLast && price < grabBelow && coins[index] > price * COST_SHARE * 1.2;
}

export default async function takeTurn(page, mode) {
  const table = await readTable(page);
  // 价格变低，说明这是一个新的 potato
  if (table.price < lastPrice) {
    minds = PRICE_HABITS.map(({ grabBelow, sellFrom }) => ({ grabBelow: between(grabBelow), sellFrom: between(sellFrom), pressAt: null }));
  }
  lastPrice = table.price;

  for (const [index, mind] of minds.entries()) {
    if (!wantsPress(table, index, mind)) mind.pressAt = null;
    else if (mind.pressAt === null) mind.pressAt = Date.now() + between(REACTION_MILLISECONDS);
    else if (Date.now() >= mind.pressAt) {
      await page.keyboard.press(PLAYER_KEYS[mode][index].act);
      mind.pressAt = null;
    }
  }
  await page.waitForTimeout(TURN_MILLISECONDS);
}

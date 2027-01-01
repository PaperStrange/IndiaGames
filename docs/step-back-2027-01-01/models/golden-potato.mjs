// Same Potato 的提议："输的人知道哪一个 potato 是金的"。用 build 自己的规则，只换掉每个 potato 的上限。
// 用法：node models/golden-potato.mjs [每一格的局数] > models/golden-potato.txt
// 结果是 agent model：它说明知道秘密的人赢多少，不说明人的感受。build 的文件只被读取。
import { advanceRound, canTrade, createRoundState, pressFee, pressKey, roundResult, writtenPrice } from '../src/same-potato/src/rules.js';
import { TUNING } from '../src/same-potato/src/tuning.js';

const STEP_SECONDS = 1 / 60;
const REACTION_SECONDS = 0.4;
const LAST_SECONDS = 5;
// 前 places 个 potato 里有一个是金的，它的上限在这两个价格之间，按对数均匀分布
export const GOLDEN = { places: 5, lowestLimit: 250, highestLimit: 400 };

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

// 一个计划：低于 grabBelow 买，从 sellFrom 卖。golden 是它认为这个 potato 是金的时候使用的两个价格
const PLAIN = { grabBelow: 40, sellFrom: 60 };
const LATER = { grabBelow: 60, sellFrom: 90 };
const GOLDEN_PRICES = { grabBelow: 170, sellFrom: 240 };
// 每个玩家：isGolden(view) 返回他此刻是否相信这个 potato 是金的
const PLAYERS = {
  'does not know, plays on': { prices: PLAIN, isGolden: () => false },
  'does not know, later prices': { prices: LATER, isGolden: () => false },
  // 看见对手买下贵的 potato，就把它买回来，再在更早的价格卖掉
  'does not know, reads the rival': { prices: LATER, isGolden: ({ hasRivalShown }) => hasRivalShown, goldenPrices: { grabBelow: 150, sellFrom: 190 } },
  'knows': { prices: LATER, isGolden: ({ number, golden }) => number === golden },
  'knows, and bluffs once': { prices: LATER, isGolden: ({ number, golden, bluff }) => number === golden || number === bluff, isBluffing: true },
};

// hasRivalShown：对手拿着 potato 过了 SHOWN_PRICE 还不卖
const SHOWN_PRICE = 100;

function playRound(names, seed) {
  const random = createRandom(seed);
  const choose = createRandom(seed + 9001);
  const golden = 1 + Math.floor(choose() * GOLDEN.places);
  const bluff = 1 + ((golden + Math.floor(choose() * (GOLDEN.places - 1))) % GOLDEN.places);
  const goldenLimit = GOLDEN.lowestLimit * (GOLDEN.highestLimit / GOLDEN.lowestLimit) ** choose();
  let number = 1;
  let shown = [false, false];
  let round = createRoundState('duo', TUNING, random);
  const makeGolden = () => {
    if (number === golden) round = { ...round, potato: { ...round.potato, limit: goldenLimit } };
  };
  makeGolden();
  while (round.endReason === null) {
    const result = advanceRound(round, STEP_SECONDS, TUNING, random);
    round = result.round;
    if (result.happenings.includes('appear')) {
      number += 1;
      shown = [false, false];
      makeGolden();
    }
    for (const index of seed % 4 < 2 ? [0, 1] : [1, 0]) {
      const { potato, players, secondsLeft } = round;
      if (!canTrade(round)) continue;
      if (potato.holder === index && potato.price > SHOWN_PRICE) shown[index] = true;
      if (potato.heldSeconds < REACTION_SECONDS) continue;
      const player = PLAYERS[names[index]];
      const isGolden = player.isGolden({ number, golden, bluff, hasRivalShown: shown[1 - index] });
      // 假装：拿着一个普通的 potato 过了 SHOWN_PRICE，然后卖掉
      const isBluff = player.isBluffing === true && number === bluff && number !== golden;
      const prices = isBluff ? { grabBelow: 60, sellFrom: 110 } : isGolden ? (player.goldenPrices ?? GOLDEN_PRICES) : player.prices;
      const isLast = secondsLeft <= LAST_SECONDS;
      const cost = writtenPrice(potato.price) + pressFee(potato.price, TUNING);
      const isPressing = potato.holder === index ? isLast || potato.price >= prices.sellFrom : !isLast && potato.price < prices.grabBelow && players[index].coins > cost;
      if (isPressing) ({ round } = pressKey(round, index, TUNING));
    }
  }
  return { leader: roundResult(round).leader, count: number };
}

const rounds = Number(process.argv[2] ?? 600);
function compare(first, second) {
  const wins = [0, 0];
  let potatoes = 0;
  for (let seed = 0; seed < rounds; seed += 1) {
    const isSwapped = seed % 2 === 1;
    const { leader, count } = playRound(isSwapped ? [second, first] : [first, second], seed);
    potatoes += count;
    if (leader !== null) wins[isSwapped ? 1 - leader : leader] += 1;
  }
  return { won: (100 * wins[0]) / rounds, lost: (100 * wins[1]) / rounds, potatoes: potatoes / rounds };
}

console.log(`Rounds a cell: ${rounds}. ${JSON.stringify(GOLDEN)}. Golden prices of a player who believes: ${JSON.stringify(GOLDEN_PRICES)}\n`);
const names = Object.keys(PLAYERS);
console.log(`| Row won : column won, % | ${names.join(' | ')} |\n|---|${names.map(() => '---').join('|')}|`);
for (const row of names) {
  console.log(`| ${row} | ${names.map((column) => (row === column ? 'same' : `${compare(row, column).won.toFixed(0)} : ${compare(row, column).lost.toFixed(0)}`)).join(' | ')} |`);
}
console.log(`\nPotatoes in a round, two players who do not know: ${compare(names[0], names[1]).potatoes.toFixed(1)}`);

// 一个晚上：先赢 wins 局的人得到金的 potato。loserShare 是输了上一局的人赢下一局的比例，strong 是更会玩的人在平等的一局里赢的比例
function playEvening(target, loserLead, strong, random) {
  const wins = [0, 0];
  let loser = null;
  let count = 0;
  while (Math.max(...wins) < target) {
    const base = strong + (loser === null ? 0 : loser === 0 ? loserLead : -loserLead);
    const winner = random() < base ? 0 : 1;
    wins[winner] += 1;
    loser = 1 - winner;
    count += 1;
  }
  return { count, winner: wins[0] === target ? 0 : 1 };
}
console.log('\n| First to 5 wins | Rounds of an evening, mean | The stronger player takes the evening |\n|---|---|---|');
for (const strong of [0.5, 0.65]) {
  for (const lead of [0, 0.1, 0.15]) {
    const random = createRandom(77);
    const evenings = Array.from({ length: 20000 }, () => playEvening(5, lead, strong, random));
    const mean = evenings.reduce((sum, { count }) => sum + count, 0) / evenings.length;
    console.log(`| equal round ${strong * 100}%, the secret is worth ${lead * 100} points | ${mean.toFixed(1)} | ${((100 * evenings.filter(({ winner }) => winner === 0).length) / evenings.length).toFixed(0)}% |`);
  }
}

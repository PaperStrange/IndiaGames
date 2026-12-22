// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
// random 是返回 0 到 1 之间小数（不含 1）的函数，同样的 random 序列得到同样的一局。
import { MODE_PLAYER_COUNTS } from './modes.js';

function createPlayerState(tuning) {
  return {
    coins: tuning.player.coins,
    // presses 是按键的次数，trades 是其中让 potato 换手的次数，bursts 是 potato 在这个玩家手里爆开的次数
    presses: 0,
    trades: 0,
    bursts: 0,
    pressSecondsLeft: 0,
  };
}

// share 从 0 到 1（不含 1），在对数刻度上均匀地对应到 lowestLimit 与 highestLimit 之间
export function hiddenLimit(share, { potato: { lowestLimit, highestLimit } }) {
  return lowestLimit * (highestLimit / lowestLimit) ** share;
}

// holder 是拿着它的玩家编号；飞行期间已经是买下它的那个玩家。
// price 带有小数，画面与付款使用 writtenPrice。limit 是看不见的上限，任何画面与声音都不能从它得到。
// holderPaid 是 holder 为它付出的 coin；它直接出现在 holder 手里时是 0。
// isBurst 为 true 时它已经爆开，restSecondsLeft 之后出现下一个
function createPotato(holder, tuning, random) {
  return {
    holder,
    holderPaid: 0,
    price: tuning.potato.startPrice,
    limit: hiddenLimit(random(), tuning),
    flightSecondsLeft: 0,
    heldSeconds: 0,
    isBurst: false,
    restSecondsLeft: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1。
// openingSecondsLeft 大于 0 的时候一局刚开始，按键不成交。
// endReason 在一局进行期间是 null，结束之后是 'bell'（时间用完）或 'broke'（一个玩家没有 coin 了）
export function createRoundState(mode, tuning, random) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  return {
    mode,
    players: Array.from({ length: playerCount }, () => createPlayerState(tuning)),
    potato: createPotato(Math.floor(random() * playerCount), tuning, random),
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    openingSecondsLeft: tuning.opening.safeSeconds,
    endReason: null,
  };
}

function changePlayer(round, index, changes) {
  return { ...round, players: round.players.map((player, position) => (position === index ? { ...player, ...changes } : player)) };
}

// 写在 potato 上的价格，也是买的人付的价格
export const writtenPrice = (price) => Math.round(price);

// 按键的玩家让给对方的 coin
export const pressFee = (price, tuning) => Math.round(writtenPrice(price) * tuning.potato.feeShare);

// 价格从 startPrice 开始涨了几级
export const priceStep = (price, tuning) => Math.floor(Math.log(price / tuning.potato.startPrice) / Math.log(tuning.step.ratio) + 1e-9);

// 价格的三个范围，决定底色
export function priceHeat(price, { heat: { dearPrice, absurdPrice } }) {
  if (price >= absurdPrice) return 'absurd';
  return price >= dearPrice ? 'dear' : 'cheap';
}

// 图形的半径随着级数均匀地变大
export function potatoRadius(price, tuning) {
  const { smallestRadius, largestRadius } = tuning.size;
  const share = priceStep(price, tuning) / priceStep(tuning.potato.highestLimit, tuning);
  return smallestRadius + share * (largestRadius - smallestRadius);
}

// 一局的开头已经过去，potato 在一只手里，按键能让它换手
export function canTrade(round) {
  return round.endReason === null && round.openingSecondsLeft === 0 && !round.potato.isBurst && round.potato.flightSecondsLeft === 0;
}

function burst(round, tuning) {
  const { potato, players } = round;
  const burnt = changePlayer(round, potato.holder, { bursts: players[potato.holder].bursts + 1 });
  return { ...burnt, potato: { ...potato, isBurst: true, flightSecondsLeft: 0, restSecondsLeft: tuning.potato.restSeconds } };
}

// 时间前进 seconds 秒。happenings 是这一步里发生的事，按顺序排列：
//   'step'    价格涨到了新的一级
//   'burst'   potato 在 holder 手里爆开。价格在飞行途中超过上限时，它到达那只手的那一刻才爆开
//   'appear'  新的 potato 出现在刚才爆开的那只手里，不要钱
//   'bell'    时间用完，一局结束；还没有爆开的 potato 同时爆开
// 一局结束之后不再发生任何事：时钟、价格与钱包静止，正在飞的 potato 飞到买家手里，按下的手恢复平时的样子
export function advanceRound(round, seconds, tuning, random) {
  const happenings = [];
  const players = round.players.map((player) => ({ ...player, pressSecondsLeft: Math.max(0, player.pressSecondsLeft - seconds) }));
  if (round.endReason !== null) {
    const flightSecondsLeft = Math.max(0, round.potato.flightSecondsLeft - seconds);
    return { round: { ...round, players, potato: { ...round.potato, flightSecondsLeft } }, happenings };
  }
  let next = {
    ...round,
    players,
    elapsedSeconds: round.elapsedSeconds + seconds,
    openingSecondsLeft: Math.max(0, round.openingSecondsLeft - seconds),
    secondsLeft: Math.max(0, round.secondsLeft - seconds),
  };
  const isBell = next.secondsLeft === 0;

  const { potato } = round;
  if (potato.isBurst) {
    const restSecondsLeft = Math.max(0, potato.restSecondsLeft - seconds);
    if (restSecondsLeft === 0 && !isBell) {
      next.potato = createPotato(potato.holder, tuning, random);
      happenings.push('appear');
    } else {
      next.potato = { ...potato, restSecondsLeft };
    }
  } else {
    const price = potato.price * (1 + tuning.potato.growthPerSecond) ** seconds;
    const flightSecondsLeft = Math.max(0, potato.flightSecondsLeft - seconds);
    const heldSeconds = flightSecondsLeft === 0 ? potato.heldSeconds + seconds : 0;
    next.potato = { ...potato, price, flightSecondsLeft, heldSeconds };
    if (isBell || (flightSecondsLeft === 0 && price >= potato.limit)) {
      next = burst(next, tuning);
      happenings.push('burst');
    } else if (priceStep(price, tuning) > priceStep(potato.price, tuning)) {
      happenings.push('step');
    }
  }

  if (isBell) {
    next.endReason = 'bell';
    happenings.push('bell');
  }
  return { round: next, happenings };
}

// 玩家 index 按下自己的键。outcome：
//   'sell'     他拿着 potato，对方买下它
//   'grab'     potato 在对方手里，他买下它
//   'refused'  一局刚开始，potato 正在飞，或者已经爆开，这次按键没有作用
//   'none'     一局已经结束
// 买家付写着的价格，按键的玩家让给对方 pressFee。paid 是买家最后付出的 coin。
// 买家付不起写着的价格时付出全部的 coin；一个玩家没有 coin 的时候，一局立刻结束
export function pressKey(round, index, tuning) {
  if (round.endReason !== null) return { round, outcome: 'none', paid: 0 };
  const { potato, players } = round;
  const pressed = changePlayer(round, index, { presses: players[index].presses + 1, pressSecondsLeft: tuning.press.showSeconds });
  if (!canTrade(round)) return { round: pressed, outcome: 'refused', paid: 0 };

  const seller = potato.holder;
  const buyer = 1 - seller;
  const outcome = index === seller ? 'sell' : 'grab';
  const fee = pressFee(potato.price, tuning);
  const price = writtenPrice(potato.price);
  const purse = players[buyer].coins;
  const paid = purse < price ? purse : Math.min(purse, outcome === 'grab' ? price + fee : price - fee);
  const counted = changePlayer(pressed, index, { trades: players[index].trades + 1 });
  const charged = changePlayer(counted, buyer, { coins: purse - paid });
  const settled = changePlayer(charged, seller, { coins: players[seller].coins + paid });
  return {
    round: {
      ...settled,
      potato: {
        ...potato,
        holder: buyer,
        holderPaid: paid,
        price: potato.price * (1 + tuning.potato.saleJump),
        flightSecondsLeft: tuning.potato.flightSeconds,
        heldSeconds: 0,
      },
      endReason: settled.players[buyer].coins === 0 ? 'broke' : null,
    },
    outcome,
    paid,
  };
}

// 结算：每个玩家的成绩，以及 coin 最多的玩家编号（从 0 开始）；coin 相同时 leader 为 null
export function roundResult(round) {
  const players = round.players.map(({ coins, trades, bursts }) => ({ coins, trades, bursts }));
  const most = Math.max(...players.map(({ coins }) => coins));
  const leaders = players.flatMap(({ coins }, index) => (coins === most ? [index] : []));
  return { reason: round.endReason, mode: round.mode, players, leader: leaders.length === 1 ? leaders[0] : null };
}

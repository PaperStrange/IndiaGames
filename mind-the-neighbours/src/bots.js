// 自动操作的玩家，不依赖 Phaser：看到一天的状态（round，形状见 rules.js），返回这一刻的操作：
// 'left' 或 'right' 凿一侧，'swing' 挥锤子，null 什么也不做。
import { chipAnswer, looseCount } from './rules.js';
import { TUNING } from './tuning.js';

// 两种手，数值都是猜测。
//   reactionSeconds  看见的墙是这么久以前的样子
//   lookSeconds      一面新的墙立好之后，凿第一下之前的时间
//   leanError        读倾斜角度的误差（度），speedError 是读速度的误差（度每秒），都是标准差
//   slipShare        凿错一侧的比例
export const HANDS = {
  practised: { reactionSeconds: 0.2, lookSeconds: 0.45, leanError: 0.6, speedError: 1.5, slipShare: 0.02 },
  newcomer: { reactionSeconds: 0.4, lookSeconds: 1.1, leanError: 1.5, speedError: 4, slipShare: 0.08 },
};

// 两个均匀的随机数变成一个标准正态的随机数（Box-Muller）
const normal = (random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

// way 是打法：'quick' 三块就打；'full' 凿满八块，快要倒的时候提前打；'stubborn' 凿满八块，从不提前。
// random 只属于这个玩家。它记得看见过的墙，所以每一天创建一个新的
export function createPlayer(hand, way, random, tuning = TUNING) {
  // 过去 reactionSeconds 里的墙，每一项是 { second, lean, speed }
  let seen = [];
  let wallNumber = 0;
  let readyAt = 0;
  let error = { lean: 0, speed: 0 };
  let readCount = -1;

  return (round) => {
    if (round.phase !== 'stand') return null;
    const { wall } = round;
    // 开始之前时钟不走，所以用读过的次数之外的时间：newsSeconds 减去剩下的
    const second = round.elapsedSeconds + tuning.newsSeconds - round.newsSecondsLeft;
    if (wall.number !== wallNumber) {
      wallNumber = wall.number;
      readyAt = second + hand.lookSeconds;
      seen = [];
    }
    seen.push({ second, lean: wall.lean, speed: wall.speed });
    while (seen.length > 1 && seen[1].second <= second - hand.reactionSeconds) seen.shift();
    if (second < readyAt) return null;

    const loose = looseCount(wall);
    // 每凿一下重新看一次，误差在两次之间不变
    if (loose !== readCount) {
      readCount = loose;
      error = { lean: normal(random) * hand.leanError, speed: normal(random) * hand.speedError };
    }
    const lean = seen[0].lean + (loose === 0 ? 0 : error.lean);
    const speed = seen[0].speed + (loose === 0 ? 0 : error.speed);

    const target = way === 'quick' ? tuning.hammer.leastLoose : tuning.chip.mostLoose;
    if (loose >= target) return 'swing';
    // 照现在的速度，锤子落下之前墙会到哪里
    const reachedLean = lean + speed * (hand.reactionSeconds + tuning.hammer.swingSeconds + 0.2);
    const isNearlyLost = Math.abs(reachedLean) > tuning.wall.fallLean && Math.sign(reachedLean) === Math.sign(speed);
    if (way === 'full' && loose >= tuning.hammer.leastLoose && isNearlyLost && chipAnswer(round, tuning) !== 'ok') return 'swing';
    if (chipAnswer(round, tuning) !== 'ok') return null;

    // 不稳定的墙往哪里去：角度加上速度除以它的增长率。凿一下之后这个数最好接近 0
    const growth = Math.sqrt(tuning.wall.tiltGain[wall.height] * (loose + 1));
    const heading = lean + (speed + round.gust * 0.3) / growth;
    const pushed = tuning.chip.push / growth;
    // 离直立太近的时候凿一下会把墙推得更远，所以等它走远一点；第一下不等
    if (loose > 0 && Math.abs(heading) < pushed * 0.3 && Math.abs(lean) < tuning.wall.fallLean * 0.5) return null;
    const isSlipping = random() < hand.slipShare;
    return heading > 0 !== isSlipping ? 'left' : 'right';
  };
}

// 什么也不做的玩家
export const createIdlePlayer = () => () => null;

// 看一眼倾斜的方向，然后闭上眼睛按节拍凿：先凿倾斜的反面，再左右交替，凿到 target 块就打
export function createBlindPlayer({ beatSeconds, target, looksOnce }, tuning = TUNING) {
  let wallNumber = 0;
  let firstSide = -1;
  let nextAt = 0;
  return (round) => {
    if (round.phase !== 'stand') return null;
    const second = round.elapsedSeconds + tuning.newsSeconds - round.newsSecondsLeft;
    if (round.wall.number !== wallNumber) {
      wallNumber = round.wall.number;
      firstSide = looksOnce ? -Math.sign(round.wall.lean) : -1;
      nextAt = second + (looksOnce ? 0.45 : 0.1);
    }
    if (second < nextAt) return null;
    const loose = looseCount(round.wall);
    if (loose >= target) return 'swing';
    if (chipAnswer(round, tuning) !== 'ok') return null;
    nextAt = second + beatSeconds;
    return firstSide * (loose % 2 === 0 ? 1 : -1) < 0 ? 'left' : 'right';
  };
}

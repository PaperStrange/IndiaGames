// 一次坐下来连续玩的几局，纯函数。sitting 是：
//   { roundNumber: 第几局，从 0 开始, streetWins, pairWins, lossesInRow: 最近连续输掉的局数,
//     panesDelivered: 全部局里送到的玻璃, learned: [玩家 1 做到的教学 id, 玩家 2 的] }
// 与人一起玩、与电脑一起玩各有自己的 sitting。game.registry 的 'sittings' 是 { person, computer }，
// 从结算画面回到标题画面之后它们仍然在那里，标题画面的 N 键让两个都从头开始。
import { nextRandom } from './rules.js';
import { HELP, ROUND_ORDER } from './tuning.js';

// 一次坐下来玩的街，按次序
export const SITTING_ROUNDS = ROUND_ORDER;

export const createSitting = () => ({ roundNumber: 0, streetWins: 0, pairWins: 0, lossesInRow: 0, panesDelivered: 0, learned: [[], []] });

export const createSittings = () => ({ person: createSitting(), computer: createSitting() });

// 全部街道玩过一遍之后，从第二条街重新开始
export function roundNameAt(roundNumber, roundNames = SITTING_ROUNDS) {
  if (roundNumber < roundNames.length) return roundNames[roundNumber];
  const repeated = roundNames.length > 1 ? roundNames.slice(1) : roundNames;
  return repeated[(roundNumber - roundNames.length) % repeated.length];
}

// 两个人一次坐下来的第一局，第一条车道先关着，见 rules.js 的 advanceClosedLane。电脑搭档从不先拉，与它一起玩时车道一直开着
export const startsClosedIn = ({ roundNumber }, partner) => roundNumber === 0 && partner === 'person';

// 连续输了几局的两个人，从下一局起少送几块，直到他们赢一局
export const panesGivenIn = ({ lossesInRow }) => (lossesInRow >= HELP.lossesInRow ? HELP.panesGiven : 0);

export function afterRound(sitting, { won, delivered, learned }) {
  return {
    roundNumber: sitting.roundNumber + 1,
    streetWins: sitting.streetWins + (won ? 0 : 1),
    pairWins: sitting.pairWins + (won ? 1 : 0),
    lossesInRow: won ? 0 : sitting.lossesInRow + 1,
    panesDelivered: sitting.panesDelivered + delivered,
    learned,
  };
}

export const seedAfter = (seed) => Math.floor(nextRandom(seed).value * 2 ** 32);

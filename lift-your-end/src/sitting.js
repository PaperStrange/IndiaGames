// 一次坐下来连续玩的几局，纯函数。sitting 在 scene 之间传递：
//   { roundNumber: 第几局，从 0 开始, streetWins, pairWins, learned: [玩家 1 做到的教学 id, 玩家 2 的] }
import { nextRandom } from './rules.js';
import { ROUND_ORDER } from './tuning.js';

// 现在玩的街，按次序。ROUND_ORDER 的其余街道做好之后，在这里加入
export const SITTING_ROUNDS = ROUND_ORDER.slice(0, 1);

export const createSitting = () => ({ roundNumber: 0, streetWins: 0, pairWins: 0, learned: [[], []] });

// 全部街道玩过一遍之后，从第二条街重新开始
export function roundNameAt(roundNumber, roundNames = SITTING_ROUNDS) {
  if (roundNumber < roundNames.length) return roundNames[roundNumber];
  const repeated = roundNames.length > 1 ? roundNames.slice(1) : roundNames;
  return repeated[(roundNumber - roundNames.length) % repeated.length];
}

export function afterRound(sitting, won, learned) {
  return {
    roundNumber: sitting.roundNumber + 1,
    streetWins: sitting.streetWins + (won ? 0 : 1),
    pairWins: sitting.pairWins + (won ? 1 : 0),
    learned,
  };
}

export const seedAfter = (seed) => Math.floor(nextRandom(seed).value * 2 ** 32);

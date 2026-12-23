// 打印每一对打法赢下的局数的比例（百分比）。它是真实的规则函数上的模拟，说明不了游戏好不好玩。
// 用法：npm run bots，或者 npm run bots -- 500（seed 的数量，没有写时是 200）
import { act, actOnClock, neverPress, stayBehind, wait } from '../src/bots.js';
import { playRound } from './simulate.mjs';

const seedCount = Number(process.argv[2] ?? 200);
const PAIRS = [
  { name: 'Act against Act', plans: [act, act] },
  { name: 'Act against Never presses', plans: [act, neverPress] },
  { name: 'Act against Wait', plans: [act, wait] },
  { name: 'Act against Stay behind', plans: [act, stayBehind] },
  { name: 'Act against Act plus a press every 1.2 s', plans: [act, actOnClock] },
];
const COUNTED = ['score', 'hung', 'snatched', 'caught', 'lunges', 'presses'];

const startedAt = performance.now();
for (const { name, plans } of PAIRS) {
  const wins = [0, 0];
  const sums = plans.map(() => Object.fromEntries(COUNTED.map((key) => [key, 0])));
  for (let seed = 1; seed <= seedCount; seed += 1) {
    // 奇数的 seed 交换两侧，左右位置的差别因此抵消
    const isSwapped = seed % 2 === 1;
    const { players } = playRound(isSwapped ? plans.toReversed() : plans, seed).round;
    const [row, column] = isSwapped ? players.toReversed() : players;
    if (row.score !== column.score) wins[row.score > column.score ? 0 : 1] += 1;
    for (const [position, player] of [row, column].entries()) for (const key of COUNTED) sums[position][key] += player[key];
  }
  const percent = (count) => ((100 * count) / seedCount).toFixed(1);
  console.log(`${name}, ${seedCount} seeds: first wins ${percent(wins[0])}, second wins ${percent(wins[1])}, ties ${percent(seedCount - wins[0] - wins[1])}`);
  for (const [position, sum] of sums.entries()) {
    console.log(`  ${position === 0 ? 'first ' : 'second'} per round: ${COUNTED.map((key) => `${key} ${(sum[key] / seedCount).toFixed(1)}`).join(', ')}`);
  }
}

// 这一行不交换两侧：左边是玩家 1，右边是玩家 2，和两个人坐下时一样
const seatWins = [0, 0];
for (let seed = 1; seed <= seedCount; seed += 1) {
  const [left, right] = playRound([act, act], seed).round.players;
  if (left.score !== right.score) seatWins[left.score > right.score ? 0 : 1] += 1;
}
const seatPercent = (count) => ((100 * count) / seedCount).toFixed(1);
console.log(`Act against Act, sides as seated, ${seedCount} seeds: left wins ${seatPercent(seatWins[0])}, right wins ${seatPercent(seatWins[1])}, ties ${seatPercent(seedCount - seatWins[0] - seatWins[1])}`);
console.log(`${((performance.now() - startedAt) / 1000).toFixed(1)} s`);

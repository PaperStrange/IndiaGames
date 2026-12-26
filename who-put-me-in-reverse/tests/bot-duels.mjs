// 比较两种打法。用法：node tests/bot-duels.mjs [打法 打法 [局数]]，打法是 src/bots.js 里 PLANS 的 id。
// 没有写打法时比较 act 与 act、act 与 wait，每一对 200 局。两种打法在每个第二局交换位置。
import { playDuel } from './duel.mjs';

const [first, second, rounds = '200'] = process.argv.slice(2);
const pairs = first === undefined ? [['act', 'act'], ['act', 'wait']] : [[first, second]];
const mean = (values) => (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1);

for (const pair of pairs) {
  const wins = [0, 0];
  const results = [];
  for (let seed = 1; seed <= Number(rounds); seed += 1) {
    const isSwapped = seed % 2 === 0;
    const result = playDuel(isSwapped ? pair.toReversed() : pair, seed);
    if (result.winner !== null) wins[isSwapped ? 1 - result.winner : result.winner] += 1;
    results.push({ ...result, players: isSwapped ? result.players.toReversed() : result.players });
  }
  const [firstShare, secondShare] = wins.map((count) => ((100 * count) / results.length).toFixed(1));
  const draws = results.length - wins[0] - wins[1];
  const pointsOf = (index) => mean(results.map(({ players }) => players[index].points));
  const pullsOf = (index) => mean(results.map(({ players }) => players[index].pulls));
  const idle = mean(results.map(({ idleSeconds }) => Math.max(...idleSeconds)));
  console.log(
    `${pair.join(' against ')}, ${results.length} rounds: ${firstShare}% to ${secondShare}%, ${draws} draws; mean points ${pointsOf(0)} to ${pointsOf(1)}, mean pulls ${pullsOf(0)} to ${pullsOf(1)}; decided by pulls ${results.filter(({ decidedBy }) => decidedBy === 'pulls').length}; key without effect ${idle} s for the worse player`,
  );
}
